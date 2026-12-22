    // ======================================================================
    //  (3.26, Discord wishes) Look-alikes of the posts you see
    //  - Every post on a results page (and in the Following window) gets its
    //    fingerprint (23e) - quietly, two at a time, kept on this device.
    //  - A post that looks the same as another known post gets a "≈ N" mark;
    //    click it: "View look-alikes" - every upload of that picture, oldest
    //    first, with "Not the same" for a wrong match. The popup and the post
    //    page have the button too.
    //  - "Grey out look-alikes" (View panel): newer uploads of an older post,
    //    and look-alikes of posts you downloaded or collected, are greyed out -
    //    never hidden, since a match can be wrong.
    //  - Following / saved searches: a new post that's a re-upload of an older
    //    one isn't counted as new, and says REPOST instead of NEW.
    // ======================================================================
    const LA_THUMB_KEY = 'steamy34_la_thumbs';   // post → its thumbnail address (for the window)
    const LA_NOT_KEY = 'steamy34_la_not';        // "a|b" pairs you said aren't the same
    let laThumbs = null, laThumbTimer = null, laNot = null;
    const LA_PAGE_ON = () => CONFIG.lookAlikeMarks && params.get('page') !== 'pool';

    function laThumbsLoad() {
        if (!laThumbs) { try { const v = GM_getValue(LA_THUMB_KEY, {}); laThumbs = v && typeof v === 'object' ? v : {}; } catch (e) { laThumbs = {}; } }
        return laThumbs;
    }
    function laRememberThumb(id, url) {
        if (!id || !url) return;
        const m = laThumbsLoad();
        if (m[id] === url) return;
        m[id] = url;
        clearTimeout(laThumbTimer);
        laThumbTimer = setTimeout(() => {
            const ids = Object.keys(m);
            if (ids.length > LA_LIMIT) ids.slice(0, ids.length - LA_LIMIT).forEach(k => delete m[k]);
            try { GM_setValue(LA_THUMB_KEY, m); } catch (e) {}
        }, 800);
    }
    function laNotLoad() {
        if (!laNot) { try { const v = GM_getValue(LA_NOT_KEY, {}); laNot = v && typeof v === 'object' ? v : {}; } catch (e) { laNot = {}; } }
        return laNot;
    }
    const laPairKey = (a, b) => (+a < +b ? a + '|' + b : b + '|' + a);
    // (3.28.3) a fresh copy before each change, so another tab's answers stay
    function laNotFresh() {
        try { const v = GM_getValue(LA_NOT_KEY, {}); laNot = v && typeof v === 'object' ? v : {}; } catch (e) { laNotLoad(); }
        return laNot;
    }
    function laMarkNotSame(a, b) { laNotFresh()[laPairKey(a, b)] = 1; try { GM_setValue(LA_NOT_KEY, laNot); } catch (e) {} }

    // Every known fingerprint, parsed once (grows as new ones come in)
    const laIdx = { ids: [], p: [], seen: new Set() };
    function laIndex() {
        const h = laLoad();
        for (const k in h) {
            if (laIdx.seen.has(k)) continue;
            laIdx.seen.add(k);
            const p = laParse(h[k]);
            if (p) { laIdx.ids.push(k); laIdx.p.push(p); }
        }
        // (3.28) videos: a few frames each (23i), any of them can match
        const v = typeof vpLoad === 'function' ? vpLoad() : {};
        for (const k in v) {
            const f = v[k] && v[k].f;
            if (!f || !f.length || laIdx.seen.has('v' + k)) continue;
            laIdx.seen.add('v' + k);
            f.forEach(x => { const p = laParse(x); if (p) { laIdx.ids.push(k); laIdx.p.push(p); } });
        }
        return laIdx;
    }
    // A post's own fingerprints: its thumbnail, plus a video's frames
    function laOwnPrints(id) {
        return [laLoad()[id]].concat(typeof videoFramesOf === 'function' ? videoFramesOf(id) : []).map(laParse).filter(Boolean);
    }

    // The other known posts that look the same as this one: [{ id, dist }], oldest first
    function laMatchesOf(id, raw) {
        id = String(id);
        const mine = laOwnPrints(id);
        if (!mine.length) return [];
        const idx = laIndex(), not = laNotLoad(), best = new Map();
        for (let i = 0; i < idx.ids.length; i++) {
            const k = idx.ids[i];
            if (k === id) continue;
            // (3.28.3, Fable FC11) compare first, look the "not the same" answer up
            // only for a hit - building a pair key for every stored print was slow
            for (const p of mine) {
                const d = laSame(p, idx.p[i], LA_GROUP);
                if (d >= 0 && (!best.has(k) || d < best.get(k)) && !not[laPairKey(id, k)]) best.set(k, d);
            }
        }
        // (3.28) a variant (futa version, other clothes …) isn't the same picture:
        // the finer colour check (23j) decides; until it has, no mark
        const list = Array.from(best, ([k, d]) => ({ id: k, dist: d }));
        return (raw ? list : list.filter(x => laPairKnown(id, x.id) === true)).sort((a, b) => a.id - b.id);
    }

    // Posts you have: downloaded, or in a collection
    function laHaveSet() {
        const s = new Set();
        try { Object.keys(downloaded || loadDownloaded()).forEach(k => s.add(String(k))); } catch (e) {}
        try { getCollections().forEach(c => c.posts.forEach(p => s.add(String(p.id)))); } catch (e) {}
        return s;
    }

    // A thumbnail's ≈ mark, grey-out class and REPOST label
    function laMarkThumb(t, have) {
        const id = String(t._s34Id || thumbPostId(t) || '');
        if (!id) return;
        const m = laMatchesOf(id);
        let badge = t.querySelector(':scope > .s34-la-badge');
        const older = m.filter(x => +x.id < +id), mine = m.filter(x => have.has(x.id));
        const repost = older.length > 0 || mine.length > 0;
        t.classList.toggle('s34-la-repost', repost);
        t._s34La = m;
        if (!m.length) { if (badge) badge.remove(); return; }
        if (!badge) {
            badge = document.createElement('button');
            badge.type = 'button';
            badge.className = 's34-la-badge';
            badge.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); openLookAlikesOf(id); });
            badge.addEventListener('mousedown', e => e.stopPropagation());
            t.appendChild(badge);
        }
        badge.textContent = '≈ ' + m.length;
        badge.title = (older.length ? 'The same picture was uploaded before, as #' + older[0].id : 'Uploaded again later, as #' + m[m.length - 1].id)
            + (mine.length ? ' · you have it as #' + mine[0].id : '') + ' – click: View look-alikes';
        const nb = t.querySelector('.s34-new-badge');
        if (nb && older.length && !nb.classList.contains('s34-new-repost')) {
            nb.textContent = 'REPOST';
            nb.classList.add('s34-new-repost');
            nb.title = 'The same picture as the older #' + older[0].id + ' – not counted as new';
        }
    }

    let laRepaintTimer = null;
    function laRepaint() {
        if (!CONFIG.lookAlikeMarks) return;
        const have = laHaveSet();
        document.querySelectorAll('.image-list span.thumb, .s34-fw-grid span.thumb').forEach(t => laMarkThumb(t, have));
        laRefreshButtons();
    }
    function laRepaintSoon() { clearTimeout(laRepaintTimer); laRepaintTimer = setTimeout(laRepaint, 400); }

    // ---- Fingerprints for the posts on the page: quietly, two at a time ----
    const laQueue = [], laQueued = new Set();
    let laWorkers = 0;
    function scanPageLookAlikes(thumbs) {
        if (!LA_PAGE_ON()) return;
        if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', () => scanPageLookAlikes(thumbs), { once: true }); return; }
        const list = Array.from(thumbs || document.querySelectorAll('.image-list span.thumb'));
        const h = laLoad();
        list.forEach(t => {
            const id = String(t._s34Id || thumbPostId(t) || '');
            const pic = thumbPicOf(t);
            if (!id || !pic) return;
            laRememberThumb(id, laThumbUrl(pic));
            if (h[id] || laQueued.has(id)) return;
            laQueued.add(id);
            laQueue.push({ id, pic });
        });
        laRepaintSoon();
        while (laWorkers < 2 && laQueue.length) laWorker();
    }
    async function laWorker() {
        laWorkers++;
        try {
            while (laQueue.length) {
                while (typeof cloudflarePaused === 'function' && cloudflarePaused()) await new Promise(r => setTimeout(r, 2000));
                const j = laQueue.shift();
                try { await laHashOf(j.id, j.pic); } catch (e) {}
                laRepaintSoon();
                await new Promise(r => setTimeout(r, 60));
            }
        } finally { laWorkers--; }
    }

    // ---- Following / saved searches: which new posts are re-uploads ----
    // fresh: the new posts [{ id, pic }], all: every post the check read (older
    // ones too - the first upload is often among them). Resolves a Set of ids.
    async function laRepostIds(fresh, all) {
        const out = new Set();
        if (!CONFIG.lookAlikeMarks || !fresh.length) return out;
        const h = laLoad();
        for (const p of all) {
            if (!p.id || !p.pic) continue;
            const id = String(p.id);
            laRememberThumb(id, laThumbUrl(p.pic));
            if (h[id]) continue;
            if (typeof cloudflarePaused === 'function' && cloudflarePaused()) break;
            try { await laHashOf(id, p.pic, 10000); } catch (e) {}
            await new Promise(r => setTimeout(r, 80));
        }
        const hints = {};
        all.forEach(p => { if (p.id && p.pic) hints[String(p.id)] = p.pic; });
        const pairs = [];
        fresh.forEach(p => laMatchesOf(p.id, true).forEach(x => pairs.push([String(p.id), x.id])));
        await laVerdictsFor(pairs, hints, () => typeof cloudflarePaused === 'function' && cloudflarePaused());
        const have = laHaveSet();
        fresh.forEach(p => { const m = laMatchesOf(p.id); if (m.some(x => +x.id < +p.id || have.has(x.id))) out.add(+p.id); });
        return out;
    }

    // After a Following / saved-search round: the new posts that are re-uploads
    // come off the count (one after another, in the background - the count
    // itself shows right away)
    let laFixChain = Promise.resolve();
    function laFixCountLater(kind, key, fresh, all) {
        if (!CONFIG.lookAlikeMarks || !fresh.length) return;
        laFixChain = laFixChain.then(async () => {
            const reps = await laRepostIds(fresh, all);
            if (!reps.size) return;
            if (kind === 'artist') {
                const d = getFollowing(), a = findArtist(key, d);
                if (!a || !a.seen) return;
                a.count = fresh.filter(p => p.id > a.seen && !reps.has(+p.id) && postUnseen(p.id)).length;
                a.reposts = fresh.filter(p => p.id > a.seen && reps.has(+p.id)).length;
                if (!a.count) a.more = false;
                saveFollowing(d);
                renderFollowBox(d);
                try { fwRefresh(); } catch (e) {}
            } else {
                const list = getSavedSearches(), s = findSavedSearch(key, list);
                if (!s || !s.seen) return;
                s.count = fresh.filter(p => p.id > s.seen && !reps.has(+p.id) && postUnseen(p.id)).length;
                if (!s.count) s.more = false;
                saveSavedSearches(list);
                renderSavedBox();
            }
            try { updateTabBadge(); } catch (e) {}
        }).catch(() => {});
    }

    // (3.28, F15 - a Discord wish) What each upload is, to pick the one to
    // keep: tags, score, rating, size, picture or video. The API with a key,
    // else the post page (read gently, kept while the page is open)
    const laDetailCache = new Map();
    const laRatingName = r => { r = String(r || '').trim(); return r ? r.charAt(0).toUpperCase() + r.slice(1).toLowerCase() : ''; };
    function laDetailsOf(id) {
        id = String(id);
        if (laDetailCache.has(id)) return laDetailCache.get(id);
        const p = (async () => {
            if (typeof hasApiKey === 'function' && hasApiKey()) {
                try {
                    const r = (await apiPosts('id:' + id, 1))[0];
                    if (r) return { tags: laTagCount(r.tags), score: r.score, rating: laRatingName(r.rating), size: r.width && r.height ? r.width + '×' + r.height : '', px: r.width * r.height, video: /\.(mp4|webm)(\?|$)/i.test(r.file) };
                } catch (e) {}
            }
            const doc = await fetchPostDoc(postPageUrl(id), 'popup');
            if (!doc) return null;
            const info = readPostInfo(doc), counts = postPageTagCounts(doc);
            const m = String(info.size || '').match(/(\d+)\D+(\d+)/);
            return { tags: Object.values(counts).reduce((a, b) => a + b, 0), score: info.score != null ? parseInt(info.score, 10) : null, rating: laRatingName(info.rating),
                size: info.size || '', px: m ? m[1] * m[2] : 0, video: !!doc.querySelector('#gelcomVideoPlayer, video') };
        })().catch(() => null);
        laDetailCache.set(id, p);
        p.then(v => { if (!v) laDetailCache.delete(id); });
        return p;
    }
    function laFillFacts(el, f) {
        el.replaceChildren();
        if (!f) { el.textContent = 'details not available'; return; }
        const part = (cls, text, title) => { const s = document.createElement('span'); s.className = cls; s.textContent = text; if (title) s.title = title; el.appendChild(s); return s; };
        part('s34-la-f-tags s34-tc-' + tagTier(f.tags), '🏷 ' + f.tags + ' tag' + (f.tags === 1 ? '' : 's'));
        if (f.score != null) part('s34-la-f-score', '▲ ' + f.score, 'Score');
        if (f.rating) part('s34-la-f-rating', f.rating, 'Rating');
        if (f.size) part('s34-la-f-size', f.size, 'Size in pixels');
        if (f.video) part('s34-la-f-video', '▶ video' + (f.dur ? ' ' + f.dur : ''));
    }
    // the most tags and the biggest size among the uploads get a mark
    function laMarkTops(row, facts) {
        const best = key => { let top = 0; facts.forEach(f => { if (f && f[key] > top) top = f[key]; }); return top; };
        const tags = best('tags'), px = best('px'), several = facts.filter(Boolean).length > 1;
        row.querySelectorAll('.s34-la-card').forEach((card, i) => {
            const f = facts[i];
            if (!several || !f) return;
            const t = card.querySelector('.s34-la-f-tags'), s = card.querySelector('.s34-la-f-size');
            if (t && f.tags === tags && tags) { t.classList.add('s34-la-top'); t.title = 'The most tags'; }
            if (s && f.px === px && px) { s.classList.add('s34-la-top'); s.title = 'The biggest'; }
        });
    }

    // ---- "View look-alikes" ----
    function openLookAlikesOf(id) {
        id = String(id);
        document.querySelectorAll('.s34-la-of-overlay').forEach(o => o.remove());
        const w = openWindow({ cls: 's34-la-overlay s34-la-of-overlay', icon: LA_ICON, title: 'Look-alikes', width: 760 });
        const under = document.querySelector('.s34-pv-overlay');
        if (under) under.classList.add('s34-under-popup');
        w.onClose = () => { if (under) under.classList.remove('s34-under-popup'); };
        function render() {
            const m = laMatchesOf(id);
            const all = [id].concat(m.map(x => x.id)).sort((a, b) => a - b);
            const have = laHaveSet(), thumbs = laThumbsLoad();
            w.setSub(all.length > 1 ? `${all.length} uploads of the same picture · oldest first` : 'No look-alikes left');
            w.body.replaceChildren();
            const row = document.createElement('div');
            row.className = 's34-la-row s34-la-of-row';
            all.forEach((k, i) => {
                const card = document.createElement('div');
                card.className = 's34-la-card' + (k === id ? ' s34-la-best' : '');
                card.dataset.id = k;
                const link = document.createElement('a');
                link.href = postPageUrl(k);
                link.target = '_blank';
                link.rel = 'noopener';
                link.appendChild(thumbOrPlaceholder(thumbs[k] || '', k));
                const meta = document.createElement('div');
                meta.className = 's34-la-meta';
                const idEl = document.createElement('span');
                idEl.className = 's34-la-id';
                idEl.textContent = '#' + k + (k === id ? ' · this one' : '');
                const what = document.createElement('span');
                what.textContent = [i === 0 ? 'first upload' : '', isDownloaded(k) ? '⬇ downloaded' : '', have.has(k) && !isDownloaded(k) ? 'collected' : ''].filter(Boolean).join(' · ');
                const facts = document.createElement('span');
                facts.className = 's34-la-facts';
                facts.textContent = '…';
                meta.append(idEl, what, facts);
                card.append(link, meta);
                if (k !== id) {
                    // (3.28, F19 + F21 from Marie) compare with this one, and your answer
                    const acts = document.createElement('div');
                    acts.className = 's34-la-acts';
                    const act = (text, label, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 's34-la-act'; b.textContent = text; b.setAttribute('aria-label', label); b.addEventListener('click', fn); acts.appendChild(b); return b; };
                    act('⇆ Compare', 'Compare with #' + id, () => openCompare(id, k));
                    act('◐ Version', 'An alternative version – not the same picture', () => { laMarkPair(id, k, false); showToast('Noted: an alternative version.'); render(); laRepaint(); });
                    act('✕ Not alike', 'Not a look-alike', () => { laMarkPair(id, k, false); laMarkNotSame(id, k); render(); laRepaint(); });
                    card.appendChild(acts);
                }
                row.appendChild(card);
            });
            w.body.appendChild(row);
            const got = [];
            Promise.all(all.map((k, i) => laDetailsOf(k).then(f => {
                const card = row.querySelector(`.s34-la-card[data-id="${k}"]`);
                if (f && f.video && typeof videoLengthOf === 'function') f.dur = videoLengthText(videoLengthOf(k));
                if (card) laFillFacts(card.querySelector('.s34-la-facts'), f);
                got[i] = f;
            }))).then(() => { if (row.isConnected) laMarkTops(row, got); });
            const note = document.createElement('div');
            note.className = 's34-win-note';
            note.textContent = 'Compared by their pictures, only on this device – it can be wrong: "◐ Version" (another outfit, a futa version …) or "✕ Not alike" says so, and teaches the check. "⇆ Compare" puts the two on top of each other. Click a picture to open the post.';
            w.body.appendChild(note);
        }
        render();
        w.overlay.addEventListener('s34-la-redo', () => render());
        return w;
    }

    // The button in the popup and on the post page
    function makeLookAlikeButton(id) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 's34-tagsort s34-la-view';
        b.dataset.id = id;
        b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); openLookAlikesOf(id); });
        laShowButton(b);
        return b;
    }
    function laShowButton(b) {
        const n = CONFIG.lookAlikeMarks ? laMatchesOf(b.dataset.id).length : 0;
        b.hidden = !n;
        b.innerHTML = LA_ICON + '<b></b>';
        b.querySelector('b').textContent = 'View look-alikes (' + n + ')';
        b.title = 'The same picture uploaded under other post numbers';
    }
    function laRefreshButtons() { document.querySelectorAll('.s34-la-view').forEach(laShowButton); }

    // Popup: its post's fingerprint (when it's new), then the button
    function laForPopup(box, st) {
        if (!CONFIG.lookAlikeMarks || !st) return;
        const id = String(postIdFrom(st.postUrl) || '');
        if (!id) return;
        box.appendChild(makeLookAlikeButton(id));
        if (!laLoad()[id]) {
            const pic = st.thumb ? thumbPicOf(st.thumb) : '';
            if (pic) laHashOf(id, pic).then(() => laRepaintSoon()).catch(() => {});
        }
    }

    // Post page: this post's fingerprint, then the button under "Sort tags"
    function setupPostLookAlikes() {
        if (!isPostView || !CONFIG.lookAlikeMarks) return;
        const id = String(params.get('id') || '');
        const ul = document.getElementById('tag-sidebar');
        if (!id || !ul || document.querySelector('.s34-la-view-post')) return;
        const b = makeLookAlikeButton(id);
        b.classList.add('s34-la-view-post');
        ul.before(b);
        const media = document.querySelector('#image, #gelcomVideoPlayer source, video source, video');
        const src = media && (media.getAttribute('src') || media.getAttribute('poster') || '');
        if (!laLoad()[id] && src) laHashOf(id, src).then(() => laShowButton(b)).catch(() => {});
    }

    const LA_MARK_CSS = `
        .s34-la-badge { position: absolute; left: 6px; bottom: 6px; z-index: 5; padding: 2px 8px; border-radius: 99px; border: none !important; cursor: pointer;
            background: rgba(139,61,255,.92) !important; color: #fff !important; font: 700 11px/1.35 system-ui, sans-serif; }
        .s34-la-badge:hover { background: #ff5f8f !important; }
        span.thumb:has(.s34-tagbar) .s34-la-badge { bottom: auto; top: 34px; }
        span.thumb:has(.s34-var-badge) .s34-la-badge { left: auto; right: 6px; }
        html.s34-tx-on span.thumb:has(.s34-tagbar):has(.s34-note-mark) .s34-la-badge { top: 58px; }
        html.s34-dim-la:not(.s34-sfw) span.thumb.s34-la-repost img { filter: grayscale(1) brightness(.45) !important; transition: filter .2s; }
        html.s34-dim-la:not(.s34-sfw) span.thumb.s34-la-repost:hover img { filter: grayscale(.5) brightness(.85) !important; }
        html.s34-dim-la span.thumb.s34-la-repost .s34-la-badge { background: #ff5f8f !important; }
        .s34-new-badge.s34-new-repost { background: #6b6b78 !important; }
        .s34-la-view { margin: 0 0 8px 6px; }
        .s34-la-view svg { width: 14px; height: 14px; }
        .s34-la-view[hidden] { display: none !important; }
        .s34-la-of-row { flex-wrap: wrap; }
        .s34-la-acts { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px; }
        .s34-la-act { all: unset; cursor: pointer; padding: 3px 8px; border-radius: 99px; font: 600 11.5px system-ui, sans-serif; color: #dcdce2 !important; background: rgba(255,255,255,.08) !important; }
        .s34-la-act:hover { background: #ff5f8f !important; color: #fff !important; }
        .s34-la-facts { width: 100%; display: flex; flex-wrap: wrap; gap: 1px 8px; color: #8e8e9a !important; }
        .s34-la-facts span { white-space: nowrap; }
        .s34-la-facts .s34-tc-low { color: #ffb347 !important; }
        .s34-la-facts .s34-la-top { color: #7ee2a8 !important; font-weight: 700; }
    `;
    { const st = document.createElement('style'); st.id = 's34-look-alike-marks'; st.textContent = LA_MARK_CSS; (document.head || document.documentElement).appendChild(st); }
