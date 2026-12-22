    // ======================================================================
    //  (3.25, a Discord wish) Look-alikes - the same picture uploaded more
    //  than once. Each thumbnail gets a small fingerprint (a "difference
    //  hash": 64 bits of "is this spot brighter than the one to its right",
    //  from a 9 × 8 grey copy). Two uploads of one picture give nearly the
    //  same 64 bits even when one is bigger, re-saved or slightly cropped.
    //  - Collections: "Find look-alikes" groups them, with each one's tag
    //    count and score, the best-tagged one marked - keep it, take the
    //    rest out (Undo).
    //  - Downloads: before downloading, a look-alike of a post you already
    //    downloaded under another number asks first.
    //  The thumbnails are loaded like downloads (GM, the page itself can't
    //  read rule34's pictures); only the fingerprints are kept, on this
    //  device. Nothing is sent anywhere.
    // ======================================================================
    const LA_KEY = 'steamy34_lookalikes';
    const LA_LIMIT = 30000;     // fingerprints kept (16 characters each)
    const LA_GROUP = 6;         // at most this many of the 64 bits differ: the same picture
    const LA_WARN = 5;          // a bit stricter for the download question
    const LA_ICON = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="11" height="13" rx="2"/><path d="M8 6V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-5"/></svg>';
    let laHashes = null, laSaveTimer = null;

    function laLoad() {
        if (!laHashes) {
            try { const v = GM_getValue(LA_KEY, {}); laHashes = v && typeof v === 'object' ? v : {}; } catch (e) { laHashes = {}; }
        }
        return laHashes;
    }
    function laSave() {
        clearTimeout(laSaveTimer);
        laSaveTimer = setTimeout(() => {
            const h = laLoad();
            const ids = Object.keys(h);
            if (ids.length > LA_LIMIT) ids.slice(0, ids.length - LA_LIMIT).forEach(k => delete h[k]);
            try { GM_setValue(LA_KEY, h); } catch (e) {}
        }, 500);
    }

    // A post page's picture or sample → its thumbnail (much smaller to load)
    function laThumbUrl(src) {
        if (!src || /^data:/.test(src)) return '';
        let u;
        try { u = new URL(src, location.href); } catch (e) { return ''; }
        const m = u.pathname.match(/\/\/?(?:images|samples)\/(\d+)\/(?:sample_)?([0-9a-f]{16,})\.\w+$/i);
        if (m) return u.origin + '/thumbnails/' + m[1] + '/thumbnail_' + m[2] + '.jpg';
        return u.href;
    }

    function laFetch(url, timeout) {
        return new Promise(resolve => {
            try {
                GM_xmlhttpRequest({
                    method: 'GET', url, responseType: 'blob', timeout: timeout || 15000,
                    headers: { Referer: location.origin + '/' },
                    onload: r => resolve(r.status >= 200 && r.status < 300 && r.response ? r.response : null),
                    onerror: () => resolve(null), ontimeout: () => resolve(null)
                });
            } catch (e) { resolve(null); }
        });
    }

    // The fingerprint of one picture: 16 hex characters, '-' for a plain one
    // (one colour all over - those would all look alike)
    async function laHashBlob(blob) {
        let bmp;
        try { bmp = await createImageBitmap(blob); } catch (e) { return null; }
        // first 72 × 64 (smooth), then each 8 × 8 block averaged → 9 × 8
        const c = document.createElement('canvas');
        c.width = 72; c.height = 64;
        const g = c.getContext('2d', { willReadFrequently: true });
        g.imageSmoothingEnabled = true;
        try { g.imageSmoothingQuality = 'high'; } catch (e) {}
        g.drawImage(bmp, 0, 0, 72, 64);
        try { bmp.close(); } catch (e) {}
        let d;
        try { d = g.getImageData(0, 0, 72, 64).data; } catch (e) { return null; }
        const lum = new Float64Array(72);
        for (let y = 0; y < 64; y++) for (let x = 0; x < 72; x++) {
            const i = (y * 72 + x) * 4;
            lum[(y >> 3) * 9 + (x >> 3)] += d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
        }
        let hi = 0, lo = 0, ones = 0, spread = 0;
        for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
            const a = lum[y * 9 + x], b = lum[y * 9 + x + 1];
            spread = Math.max(spread, Math.abs(a - b) / 64);
            if (a > b) { const n = y * 8 + x; ones++; if (n < 32) hi |= 1 << n; else lo |= 1 << (n - 32); }
        }
        if (spread < 2) return '-';
        return (hi >>> 0).toString(16).padStart(8, '0') + (lo >>> 0).toString(16).padStart(8, '0');
    }

    // The fingerprint of a post (kept), loading its thumbnail when it's new
    async function laHashOf(id, thumb, timeout) {
        const h = laLoad();
        if (id && h[id]) return h[id];
        const url = laThumbUrl(thumb);
        if (!url) return null;
        const blob = await laFetch(url, timeout);
        if (!blob) return null;
        const v = await laHashBlob(blob);
        if (v && id) { h[id] = v; laSave(); }
        return v;
    }

    function laBits(v) {
        let n = v >>> 0;
        n = n - ((n >>> 1) & 0x55555555);
        n = (n & 0x33333333) + ((n >>> 2) & 0x33333333);
        return (((n + (n >>> 4)) & 0x0F0F0F0F) * 0x01010101) >>> 24;
    }
    function laParse(hex) {
        if (!hex || hex === '-') return null;
        const p = [parseInt(hex.slice(0, 8), 16) >>> 0, parseInt(hex.slice(8), 16) >>> 0];
        const ones = laBits(p[0]) + laBits(p[1]);
        p.weak = ones < 8 || ones > 56; // (a mostly plain picture - white background, a sketch: few bits say anything)
        return p;
    }
    function laDist(a, b) { return laBits(a[0] ^ b[0]) + laBits(a[1] ^ b[1]); }
    // the same picture? Plain ones have to match much closer
    function laSame(a, b, max) { const d = laDist(a, b); return d <= (a.weak || b.weak ? Math.min(2, max) : max) ? d : -1; }

    // items: [{ id, hash }] → groups (lists of items) of look-alikes, biggest first
    function laGroups(items, max) {
        const list = items.map(it => ({ it, p: laParse(it.hash) })).filter(x => x.p);
        const parent = list.map((_, i) => i);
        const find = i => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; };
        for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
            if (laSame(list[i].p, list[j].p, max) >= 0 && laVarOf(laPairKey(String(list[i].it.id), String(list[j].it.id))) !== 0) { const a = find(i), b = find(j); if (a !== b) parent[b] = a; } // ((3.28) not a variant)
        }
        const by = new Map();
        list.forEach((x, i) => { const r = find(i); if (!by.has(r)) by.set(r, []); by.get(r).push(x); });
        return Array.from(by.values()).filter(g => g.length > 1).map(g => {
            let far = 0;
            g.forEach(a => g.forEach(b => { far = Math.max(far, laDist(a.p, b.p)); }));
            const out = g.map(x => x.it);
            out.far = far;
            return out;
        }).sort((a, b) => b.length - a.length);
    }

    // Tag count and score from the tags a post was saved with
    function laTagCount(tags) { return tags ? String(tags).trim().split(/\s+/).filter(t => t && !TC_META.test(t)).length : null; }
    function laScore(tags) { const m = String(tags || '').match(/(?:^|\s)score:(-?\d+)/); return m ? parseInt(m[1], 10) : null; }

    // ---- The window -------------------------------------------------------
    // scope: { collection: id } one collection · { all: true } every collection
    function openLookAlikes(scope) {
        if (document.querySelector('.s34-la-overlay')) return;
        const w = openWindow({ cls: 's34-la-overlay', icon: LA_ICON, title: 'Look-alikes', width: 860 });
        const job = { stop: false };
        const under = document.querySelector('.s34-coll-overlay');
        if (under) under.classList.add('s34-under-popup'); // (Esc closes this one first, then the collections are back)
        w.onClose = () => { job.stop = true; if (under) under.classList.remove('s34-under-popup'); if (typeof w.onChange === 'function') w.onChange(); };
        const cols = () => getCollections().filter(c => scope.all || c.id === scope.collection);
        const scopeName = () => scope.all ? 'all your collections' : '"' + ((cols()[0] || {}).name || '') + '"';

        // every post once (a post in several collections: once, with each name)
        function gather() {
            const byId = new Map();
            cols().forEach(c => c.posts.forEach(p => {
                const k = String(p.id);
                if (!byId.has(k)) byId.set(k, { id: k, thumb: p.thumb || '', tags: p.tags || '', cols: [] });
                const it = byId.get(k);
                it.cols.push(c.name);
                if (!it.thumb && p.thumb) it.thumb = p.thumb;
                if (!it.tags && p.tags) it.tags = p.tags;
            }));
            return Array.from(byId.values());
        }

        async function scan() {
            const posts = gather();
            w.setSub(`In ${scopeName()} · ${posts.length} post${posts.length === 1 ? '' : 's'}`);
            w.body.replaceChildren();
            const prog = document.createElement('div');
            prog.className = 's34-la-prog';
            prog.innerHTML = '<div class="s34-la-prog-text"></div><div class="s34-la-bar"><i></i></div><button type="button" class="s34-btn">Stop</button>';
            prog.querySelector('button').addEventListener('click', () => { job.stop = true; });
            w.body.appendChild(prog);
            const text = prog.querySelector('.s34-la-prog-text'), fill = prog.querySelector('.s34-la-bar i');
            const h = laLoad();
            const todo = posts.filter(p => !h[p.id] && p.thumb);
            let done = 0, failed = 0;
            const show = () => {
                text.textContent = todo.length ? `Looking at the pictures… ${done} / ${todo.length} new` + (failed ? ` · ${failed} didn't load` : '') : 'Comparing…';
                fill.style.width = (todo.length ? Math.round(done / todo.length * 100) : 100) + '%';
            };
            show();
            let next = 0;
            const worker = async () => {
                while (!job.stop && next < todo.length) {
                    const p = todo[next++];
                    while (typeof cloudflarePaused === 'function' && cloudflarePaused() && !job.stop) await new Promise(r => setTimeout(r, 1500));
                    const v = await laHashOf(p.id, p.thumb);
                    if (!v) failed++;
                    done++;
                    show();
                    await new Promise(r => setTimeout(r, 40));
                }
            };
            await Promise.all([worker(), worker(), worker(), worker()]);
            if (!w.overlay.isConnected) return;
            posts.forEach(p => { p.hash = h[p.id] || ''; });
            // (3.28) the finer check for each pair that looks alike: a variant isn't the same picture
            const parsed = posts.map(p => laParse(p.hash)), pairs = [], hints = {};
            posts.forEach(p => { if (p.thumb) hints[String(p.id)] = p.thumb; });
            for (let i = 0; i < posts.length; i++) for (let j = i + 1; j < posts.length; j++)
                if (parsed[i] && parsed[j] && laSame(parsed[i], parsed[j], LA_GROUP) >= 0) pairs.push([String(posts[i].id), String(posts[j].id)]);
            if (pairs.length) { text.textContent = 'Checking the details…'; await laVerdictsFor(pairs, hints, () => job.stop || !w.overlay.isConnected); }
            if (!w.overlay.isConnected) return;
            render(posts, { stopped: job.stop, failed, noThumb: posts.filter(p => !p.thumb && !h[p.id]).length });
        }

        function render(posts, info) {
            w.body.replaceChildren();
            const groups = laGroups(posts, LA_GROUP);
            const head = document.createElement('div');
            head.className = 's34-la-head';
            const looked = posts.filter(p => p.hash).length;
            const extra = [info.stopped ? 'stopped early – the rest next time' : '', info.failed ? `${info.failed} picture${info.failed === 1 ? '' : 's'} didn't load` : '',
                info.noThumb ? `${info.noThumb} without a picture` : ''].filter(Boolean).join(' · ');
            head.textContent = groups.length
                ? `${groups.length} picture${groups.length === 1 ? '' : 's'} saved more than once – ${groups.reduce((n, g) => n + g.length, 0)} posts. ★ = the best tagged.`
                : `No look-alikes among ${looked} post${looked === 1 ? '' : 's'}.`;
            if (extra) { const s = document.createElement('small'); s.textContent = ' (' + extra + ')'; head.appendChild(s); }
            w.body.appendChild(head);
            groups.forEach(g => w.body.appendChild(groupEl(g)));
            if (groups.length) {
                const note = document.createElement('div');
                note.className = 's34-win-note';
                note.textContent = 'Compared by their thumbnails, only on this device. Click a picture to open the post.';
                w.body.appendChild(note);
            }
            fillScores(groups);
        }

        function bestOf(g) {
            return g.slice().sort((a, b) => (laTagCount(b.tags) || 0) - (laTagCount(a.tags) || 0) || (laScore(b.tags) || 0) - (laScore(a.tags) || 0) || b.id - a.id)[0];
        }

        function groupEl(g) {
            const box = document.createElement('div');
            box.className = 's34-la-group';
            const best = bestOf(g);
            const top = document.createElement('div');
            top.className = 's34-la-gtop';
            const t = document.createElement('b');
            t.textContent = `${g.length} uploads` + (g.far <= 2 ? ' of the same picture' : ' that look the same');
            const keep = document.createElement('button');
            keep.type = 'button';
            keep.className = 's34-btn s34-la-keep';
            keep.textContent = 'Keep ★, take the others out';
            keep.title = 'Takes the other ' + (g.length - 1) + ' out of ' + scopeName() + ' – Undo brings them back';
            keep.addEventListener('click', () => takeOut(g.filter(x => x !== best).map(x => x.id)));
            top.append(t, keep);
            const row = document.createElement('div');
            row.className = 's34-la-row';
            g.slice().sort((a, b) => (a === best ? -1 : b === best ? 1 : 0)).forEach(p => {
                const card = document.createElement('div');
                card.className = 's34-la-card' + (p === best ? ' s34-la-best' : '');
                card.dataset.id = p.id;
                const link = document.createElement('a');
                link.href = postPageUrl(p.id);
                link.target = '_blank';
                link.rel = 'noopener';
                link.appendChild(thumbOrPlaceholder(p.thumb, p.id));
                const n = laTagCount(p.tags), sc = laScore(p.tags);
                const meta = document.createElement('div');
                meta.className = 's34-la-meta';
                meta.innerHTML = '<span class="s34-la-id"></span><span class="s34-la-tags"></span><span class="s34-la-score"></span>';
                meta.querySelector('.s34-la-id').textContent = (p === best ? '★ ' : '') + '#' + p.id + (isDownloaded(p.id) ? ' · ⬇' : '');
                meta.querySelector('.s34-la-tags').textContent = n == null ? '🏷 ?' : '🏷 ' + n + ' tag' + (n === 1 ? '' : 's');
                meta.querySelector('.s34-la-score').textContent = sc == null ? '' : '▲ ' + sc;
                if (scope.all) { const cn = document.createElement('span'); cn.className = 's34-la-cols'; cn.textContent = p.cols.join(', '); meta.appendChild(cn); }
                const out = document.createElement('button');
                out.type = 'button';
                out.className = 's34-la-out';
                out.textContent = '✕';
                out.title = 'Take this one out of ' + scopeName();
                out.addEventListener('click', () => takeOut([p.id]));
                card.append(link, meta, out);
                row.appendChild(card);
            });
            box.append(top, row);
            return box;
        }

        // posts saved without their tags: tag count + score from the API, if there's a key
        async function fillScores(groups) {
            if (typeof hasApiKey !== 'function' || !hasApiKey()) return;
            const missing = groups.flat().filter(p => !p.tags).slice(0, 40);
            for (const p of missing) {
                if (job.stop || !w.overlay.isConnected) return;
                try {
                    const r = (await apiPosts('id:' + p.id, 1))[0];
                    if (!r) continue;
                    p.tags = r.tags + (r.score != null ? ' score:' + r.score : '');
                    const card = w.body.querySelector(`.s34-la-card[data-id="${p.id}"]`);
                    if (card) {
                        const n = laTagCount(p.tags), sc = laScore(p.tags);
                        card.querySelector('.s34-la-tags').textContent = '🏷 ' + n + ' tag' + (n === 1 ? '' : 's');
                        card.querySelector('.s34-la-score').textContent = sc == null ? '' : '▲ ' + sc;
                    }
                } catch (e) {}
            }
        }

        function takeOut(ids) {
            const set = new Set(ids.map(String));
            const all = getCollections();
            // (3.28.3) Undo puts back only what was taken out - it used to write
            // back a copy of every collection, losing what was added meanwhile
            const gone = [];
            let n = 0;
            all.forEach(c => {
                if (!scope.all && c.id !== scope.collection) return;
                c.posts.forEach((p, i) => { if (set.has(String(p.id))) gone.push({ col: c.id, name: c.name, entry: p, index: i }); });
                const k = c.posts.length;
                c.posts = c.posts.filter(p => !set.has(String(p.id)));
                n += k - c.posts.length;
            });
            saveCollections(all);
            ids.forEach(id => { const card = w.body.querySelector(`.s34-la-card[data-id="${id}"]`); if (card) card.classList.add('s34-la-gone'); });
            w.body.querySelectorAll('.s34-la-group').forEach(gr => { if (gr.querySelectorAll('.s34-la-card:not(.s34-la-gone)').length < 2) gr.classList.add('s34-la-settled'); });
            showToast(`Took ${n} post${n === 1 ? '' : 's'} out.`, 'Undo', () => {
                restoreToCollections(gone);
                if (w.overlay.isConnected) scan();
                if (typeof w.onChange === 'function') w.onChange();
            }, 9000);
        }

        scan();
        return w;
    }

    // ---- Before a download: a look-alike you already have? ----------------
    // Resolves { id, dist, thumb } of the closest downloaded look-alike, or null.
    // Waits at most ~2.5 s for this post's picture; slower: no question.
    async function lookAlikeDownloaded(id, thumbSrc) {
        if (!CONFIG.lookAlikeWarn || !CONFIG.trackDownloads || !thumbSrc) return null;
        const h = laLoad();
        const dl = (downloaded || loadDownloaded());
        const have = Object.keys(dl).filter(k => k !== String(id) && h[k] && h[k] !== '-');
        if (!have.length) return null;
        const mine = laParse(await Promise.race([laHashOf(id, thumbSrc, 2500), new Promise(r => setTimeout(() => r(null), 2600))]));
        if (!mine) return null;
        let best = null;
        const near = [];
        have.forEach(k => { const d = laSame(mine, laParse(h[k]), LA_WARN); if (d >= 0) near.push({ id: k, dist: d }); });
        near.sort((a, b) => a.dist - b.dist);
        // (3.28) a variant of what you have (futa version, other clothes …) doesn't ask
        for (const c of near.slice(0, 3)) {
            const v = await Promise.race([laVerdict(id, c.id, { [String(id)]: thumbSrc }), new Promise(r => setTimeout(() => r(null), 2500))]);
            if (v !== 0) { best = c; break; }
        }
        if (best) { try { best.thumb = getDlThumbs()[best.id] || ''; } catch (e) { best.thumb = ''; } }
        return best;
    }

    // A new download: keep its fingerprint for the question next time
    function rememberLookAlike(id, thumb) {
        if (!CONFIG.lookAlikeWarn || !id || !thumb || laLoad()[id]) return;
        laHashOf(id, thumb).catch(() => {});
    }

    function confirmLookAlike(match, thumbSrc) {
        return new Promise(resolve => {
            const overlay = document.createElement('div');
            overlay.className = 's34-overlay s34-confirm-overlay s34-la-confirm';
            overlay.innerHTML = `
                <div class="s34-confirm" role="dialog" aria-modal="true">
                    <div class="s34-confirm-icon">${LA_ICON}</div>
                    <div class="s34-confirm-title">You have this picture already</div>
                    <div class="s34-confirm-text">It looks the same as <b></b>, which you downloaded before. Download this one too?</div>
                    <div class="s34-la-pair"><figure><figcaption>This one</figcaption></figure><figure><figcaption>Downloaded</figcaption></figure></div>
                    <label class="s34-confirm-check"><input type="checkbox"> Don't ask about look-alikes again</label>
                    <div class="s34-confirm-foot">
                        <button type="button" class="s34-btn" data-act="no">Cancel</button>
                        <button type="button" class="s34-btn s34-primary" data-act="yes">Download anyway</button>
                    </div>
                </div>`;
            overlay.querySelector('.s34-confirm-text b').textContent = 'post #' + match.id;
            const figs = overlay.querySelectorAll('.s34-la-pair figure');
            figs[0].prepend(thumbOrPlaceholder(laThumbUrl(thumbSrc), ''));
            figs[1].prepend(thumbOrPlaceholder(match.thumb, match.id));
            const check = overlay.querySelector('input[type="checkbox"]');
            let done = false;
            function finish(ok) {
                if (done) return;
                done = true;
                document.removeEventListener('keydown', onKey, true);
                overlay.remove();
                if (check.checked) {
                    saveSettingsNow({ lookAlikeWarn: false });
                    showToast('Won\'t ask about look-alikes again – turn it back on in Settings → Download.');
                }
                resolve(ok);
            }
            function onKey(e) {
                if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(false); }
                else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); const f = document.activeElement && overlay.contains(document.activeElement) && document.activeElement.closest('[data-act]'); finish(f ? f.dataset.act === 'yes' : true); } // (3.28.3, FC14) Enter does what the focused button says
                else if (e.code === CONFIG.downloadKey) { e.preventDefault(); e.stopPropagation(); }
            }
            overlay.addEventListener('click', e => {
                const act = e.target.closest('[data-act]');
                if (act) finish(act.dataset.act === 'yes');
                else if (e.target === overlay) finish(false);
            });
            document.addEventListener('keydown', onKey, true);
            document.body.appendChild(overlay);
            overlay.querySelector('[data-act="yes"]').focus();
        });
    }

    // Both together: true = go on with the download
    async function lookAlikeOk(id, thumbSrc) {
        if (document.querySelector('.s34-la-confirm')) return false;
        let m = null;
        try { m = await lookAlikeDownloaded(id, thumbSrc); } catch (e) { m = null; }
        return m ? confirmLookAlike(m, thumbSrc) : true;
    }

    const LA_CSS = `
        .s34-la-prog { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; padding: 14px 4px; }
        .s34-la-prog-text { font-size: 13px; min-width: 240px; }
        .s34-la-bar { flex: 1 1 160px; height: 6px; border-radius: 3px; overflow: hidden; background-color: rgba(127,127,127,.25) !important; }
        .s34-la-bar i { display: block; height: 100%; width: 0; background: linear-gradient(90deg, #ff5f8f, #8b3dff) !important; transition: width .2s; }
        .s34-la-head { font-size: 13.5px; margin: 2px 0 12px; }
        .s34-la-head small { opacity: .7; }
        .s34-la-group { margin: 0 0 14px; padding: 10px 12px 12px; border-radius: 12px; background-color: var(--s34-panel-2, #26262c) !important; border: 1px solid var(--s34-border, rgba(255,255,255,.1)); }
        .s34-la-group.s34-la-settled { opacity: .45; }
        .s34-la-gtop { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; font-size: 13px; }
        .s34-la-gtop b { flex: 1; }
        .s34-la-keep { font-size: 12px !important; padding: 5px 10px !important; }
        .s34-la-row { display: flex; gap: 10px; overflow-x: auto; padding-bottom: 2px; }
        .s34-la-card { position: relative; flex: 0 0 150px; display: flex; flex-direction: column; gap: 5px; border-radius: 9px; padding: 5px; }
        html body .s34-la-card { border: 2px solid transparent !important; }
        html body .s34-la-card.s34-la-best { border-color: #ff5f8f !important; }
        html body .s34-la-best .s34-la-id { color: #ff5f8f !important; }
        .s34-la-card.s34-la-gone { opacity: .3; pointer-events: none; }
        .s34-la-card .s34-tile-img { height: 150px; display: flex; align-items: center; justify-content: center; border-radius: 6px; overflow: hidden; background-color: rgba(0,0,0,.25) !important; font-size: 12px; }
        .s34-la-card .s34-tile-img img { max-width: 100%; max-height: 100%; object-fit: contain; }
        .s34-la-meta { display: flex; flex-wrap: wrap; gap: 2px 8px; font-size: 11.5px; line-height: 1.35; }
        .s34-la-id { width: 100%; font-weight: 600; }
        .s34-la-cols { width: 100%; opacity: .65; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .s34-la-out { position: absolute; top: 9px; right: 9px; width: 24px; height: 24px; border-radius: 50%; border: 0; cursor: pointer; font-size: 12px; line-height: 24px; padding: 0;
            color: #fff !important; background-color: rgba(0,0,0,.6) !important; opacity: 0; transition: opacity .15s; }
        .s34-la-card:hover .s34-la-out, .s34-la-out:focus-visible { opacity: 1; }
        @media (hover: none) { .s34-la-out { opacity: .85; } }
        .s34-la-pair { display: flex; gap: 12px; justify-content: center; margin: 4px 0 10px; }
        .s34-la-pair figure { margin: 0; text-align: center; font-size: 11.5px; opacity: .9; }
        .s34-la-pair .s34-tile-img { width: 120px; height: 120px; display: flex; align-items: center; justify-content: center; border-radius: 8px; overflow: hidden; background-color: rgba(0,0,0,.25) !important; }
        .s34-la-pair .s34-tile-img img { max-width: 100%; max-height: 100%; object-fit: contain; }
        .s34-la-pair figcaption { margin-top: 4px; }
        .s34-coll-la { margin: 4px 0 10px; }
        .s34-coll-import { margin-left: 8px; }
    `;
    { const st = document.createElement('style'); st.id = 's34-look-alikes'; st.textContent = LA_CSS; (document.head || document.documentElement).appendChild(st); }
