    // ---- (3.21, #4) Versions: they fan out like playing cards, and a strip in the popup ----
    // On the posts page "+N versions" (grouped with the API key) fans the
    // versions out over the grid - pick one and it opens in the popup ("Show
    // them in the grid" still unfolds them in place). In the popup, a post with
    // versions gets a strip on the right (phones: under the picture) - from the
    // page's groups, or from the post page's parent / child notice, which works
    // without the API key too. Its › hides it (remembered), a small tab brings it back.

    // [first, ...the others] of a grouped thumbnail on the page, or null
    function versionGroupOf(t) {
        const first = t && (t._s34Var ? t : t._s34VarFirst);
        return first && first._s34Var ? [first].concat(first._s34Var.rest, first._s34Var.extra || []) : null;
    }

    let vfanClose = null, vfanFirst = null;
    function closeVersionFan() { if (vfanClose) vfanClose(); }
    function openVersionFan(first) {
        closeVersionFan();
        const all = versionGroupOf(first);
        if (!all) return;
        const phone = isPhoneLayout();
        const fan = document.createElement('div');
        fan.className = 's34-vfan' + (phone ? ' s34-vfan-phone' : '');
        fan.setAttribute('role', 'dialog');
        fan.setAttribute('aria-label', 'Versions of this picture');
        fan.innerHTML = '<div class="s34-vfan-cards"></div><div class="s34-vfan-foot"><b></b><button type="button" data-act="grid"></button><button type="button" data-act="close" aria-label="Close" title="Close (Esc)">✕</button></div>';
        fan.querySelector('b').textContent = all.length + ' versions – pick one';
        fan.querySelector('[data-act="grid"]').textContent = first.classList.contains('s34-var-open') ? 'Fold back' : 'Show them in the grid';
        // (only filtered-out ones: nothing to unfold in the grid)
        if (!first._s34Var.rest.length) fan.querySelector('[data-act="grid"]').remove();
        const cards = fan.querySelector('.s34-vfan-cards');
        const n = all.length, mid = (n - 1) / 2;
        const step = Math.min(9, 44 / Math.max(1, n - 1));   // degrees between two cards
        const gap = Math.min(78, 520 / Math.max(1, n));      // px between two cards
        all.forEach((t, i) => {
            const img = t.querySelector('img');
            const b = document.createElement('button');
            b.type = 'button';
            const filtered = t.classList.contains('s34-var-extra');
            b.className = 's34-vfan-card' + (i === 0 ? ' s34-first' : '') + (filtered ? ' s34-filtered' : '');
            b.title = 'Post #' + thumbPostId(t) + (i === 0 ? ' – the first one' : '') + (filtered ? ' – hidden by your search / filters' : '');
            b.style.setProperty('--r', ((i - mid) * step).toFixed(2) + 'deg');
            b.style.setProperty('--x', ((i - mid) * gap).toFixed(1) + 'px');
            b.style.setProperty('--y', ((i - mid) * (i - mid) * 1.6).toFixed(1) + 'px');
            b.style.setProperty('--d', (i * 25) + 'ms');
            b.style.zIndex = String(i + 1);
            if (img) { const im = new Image(); im.src = img.getAttribute('src'); im.alt = ''; b.appendChild(im); }
            if (CONFIG.tagCount && CONFIG.tagCount !== 'off') { const n = thumbTagCount(t); if (n) { const c = document.createElement('span'); c.className = 's34-tc s34-tc-' + tagTier(n); c.innerHTML = TC_ICON; c.append(String(n)); c.title = tagCountTitle(n); b.appendChild(c); } }
            if (filtered) { const tag = document.createElement('span'); tag.className = 's34-vfan-tag'; tag.textContent = 'filtered out'; b.appendChild(tag); }
            b.addEventListener('click', e => { e.stopPropagation(); close(); openPopup(t); });
            cards.appendChild(b);
        });
        if (!phone) {
            const r = first.getBoundingClientRect();
            const w = Math.max(320, Math.round((n - 1) * gap + 200));
            fan.style.width = w + 'px';
            fan.style.left = Math.round(Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - w - 8)) + 'px';
            fan.style.top = Math.round(Math.min(Math.max(8, r.top + r.height / 2 - 150), window.innerHeight - 310)) + 'px';
        }
        document.body.appendChild(fan);
        requestAnimationFrame(() => requestAnimationFrame(() => fan.classList.add('s34-open')));
        setTimeout(() => fan.classList.add('s34-open'), 120); // (no animation frames in a background tab)
        const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } };
        const onDown = e => { if (!fan.contains(e.target) && !(e.target.closest && e.target.closest('.s34-var-badge'))) close(); };
        const onScroll = () => { if (!phone) close(); };
        function close() {
            if (!fan.isConnected) return;
            fan.remove();
            vfanClose = vfanFirst = null;
            document.removeEventListener('keydown', onKey, true);
            document.removeEventListener('pointerdown', onDown, true);
            window.removeEventListener('scroll', onScroll);
        }
        vfanClose = close;
        vfanFirst = first;
        document.addEventListener('keydown', onKey, true);
        document.addEventListener('pointerdown', onDown, true);
        setTimeout(() => { if (fan.isConnected) window.addEventListener('scroll', onScroll, { passive: true }); }, 300);
        fan.addEventListener('click', e => {
            e.stopPropagation();
            const act = e.target.closest('[data-act]');
            if (!act) return;
            close();
            if (act.dataset.act === 'grid' && first._s34Var) first._s34Var.toggle();
        });
    }

    // ---- the strip in the popup ----
    const verCache = new Map(); // parent post number -> its versions (thumbnails, read from a search)

    // The parent's number from the post page: "This post has child posts" links
    // to the search parent:N, "This post belongs to a parent post" to the parent
    function versionsParentFrom(doc) {
        for (const a of doc.querySelectorAll('.status-notice a[href]')) {
            const h = a.getAttribute('href') || '';
            let m = /tags=parent(?::|%3a)(\d+)/i.exec(h);
            if (m) return m[1];
            m = /[?&](?:amp;)?id=(\d+)/.exec(h);
            if (m && /s=view/.test(h) && /parent/i.test(a.closest('.status-notice').textContent)) return m[1];
        }
        return null;
    }

    async function loadVersions(parentId) {
        if (verCache.has(parentId)) return verCache.get(parentId);
        const get = async q => {
            const r = await loadPage('index.php?page=post&s=list&tags=' + encodeURIComponent(q), 'popup');
            if (!r || !r.ok) throw new Error('versions page did not load'); // (3.28.3, a Fable cleanup: an error page isn't "no versions")
            const doc = new DOMParser().parseFromString(r.html, 'text/html');
            return Array.from(doc.querySelectorAll('.image-list span.thumb')).map(t => document.adoptNode(t));
        };
        let thumbs = await get('parent:' + parentId);
        if (!thumbs.some(t => thumbPostId(t) === String(parentId))) thumbs = (await get('id:' + parentId)).concat(thumbs);
        hideBlocklisted(thumbs);
        // (a post that's on the page anyway: that one - so ← / → know where you are)
        thumbs = thumbs.filter(t => !t.classList.contains('s34-bl-hidden') && !t.classList.contains('s34-bl-soft'))
            .map(t => document.querySelector('.image-list span.thumb#s' + thumbPostId(t)) || t);
        const pid = String(parentId);
        thumbs.sort((a, b) => (thumbPostId(a) === pid ? -1 : thumbPostId(b) === pid ? 1 : parseInt(thumbPostId(a), 10) - parseInt(thumbPostId(b), 10)));
        if (thumbs.length) verCache.set(parentId, thumbs); // (an empty answer is asked again next time)
        return thumbs;
    }

    function versionsForPopup() {
        const st = popupState;
        if (!st) return null;
        const g = versionGroupOf(st.thumb);
        if (g) return g;
        const id = postIdFrom(st.postUrl);
        for (const list of verCache.values()) if (list.some(t => thumbPostId(t) === id)) return list;
        return null;
    }

    function renderVersionStrip(list) {
        const st = popupState;
        if (!st) return;
        const ov = st.overlay;
        let strip = ov.querySelector('.s34-pv-verstrip');
        list = list || versionsForPopup();
        if (!list || list.length < 2) { if (strip) strip.remove(); return; }
        const id = postIdFrom(st.postUrl);
        if (!strip) {
            strip = document.createElement('div');
            strip.className = 's34-pv-verstrip';
            strip.addEventListener('click', e => e.stopPropagation());
            strip.addEventListener('mousedown', e => e.stopPropagation());
            strip.addEventListener('wheel', e => e.stopPropagation(), { passive: true }); // (the wheel scrolls the strip)
            ov.appendChild(strip);
        }
        strip.classList.toggle('s34-closed', !CONFIG.verStrip);
        const key = list.map(thumbPostId).join();
        if (strip._key !== key) {
            strip._key = key;
            strip.innerHTML = '<button type="button" class="s34-pv-ver-tab" title="Show the versions of this picture"></button>'
                + '<div class="s34-pv-ver-head"><b></b><button type="button" class="s34-pv-ver-hide" aria-label="Hide" title="Hide the versions (the small tab brings them back)">›</button></div>'
                + '<div class="s34-pv-ver-list"></div>';
            strip.querySelector('.s34-pv-ver-tab').textContent = '⧉ ' + list.length + ' versions';
            strip.querySelector('.s34-pv-ver-head b').textContent = list.length + ' versions';
            strip.querySelector('.s34-pv-ver-tab').addEventListener('click', () => { saveSettingsNow({ verStrip: true }); strip.classList.remove('s34-closed'); });
            strip.querySelector('.s34-pv-ver-hide').addEventListener('click', () => { saveSettingsNow({ verStrip: false }); strip.classList.add('s34-closed'); });
            const box = strip.querySelector('.s34-pv-ver-list');
            list.forEach(t => {
                const img = t.querySelector('img');
                if (!img) return;
                const b = document.createElement('button');
                b.type = 'button';
                b.className = 's34-pv-ver-item' + (t.classList.contains('s34-var-extra') ? ' s34-filtered' : '');
                b.dataset.id = thumbPostId(t);
                b.title = 'Post #' + b.dataset.id + (t.classList.contains('s34-var-extra') ? ' – hidden by your search / filters' : '');
                const im = new Image();
                im.src = img.getAttribute('src');
                im.alt = '';
                b.appendChild(im);
                b.addEventListener('click', () => {
                    if (!popupState || postIdFrom(popupState.postUrl) === b.dataset.id) return;
                    openPopup(t);
                    if (isPhoneLayout() && popupState) { try { popupState.overlay.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {} }
                });
                box.appendChild(b);
            });
        }
        strip.querySelectorAll('.s34-pv-ver-item').forEach(b => b.classList.toggle('s34-on', b.dataset.id === id));
        const on = strip.querySelector('.s34-pv-ver-item.s34-on'), box = strip.querySelector('.s34-pv-ver-list');
        if (on && box) { // (into view inside the strip only - never scroll the popup)
            if (box.scrollHeight > box.clientHeight) box.scrollTop = on.offsetTop - box.offsetTop - (box.clientHeight - on.offsetHeight) / 2;
            if (box.scrollWidth > box.clientWidth) box.scrollLeft = on.offsetLeft - box.offsetLeft - (box.clientWidth - on.offsetWidth) / 2;
        }
    }

    // After the post page is read: versions from its parent / child notice
    async function versionsFromPostDoc(doc, myId) {
        if (!popupState || versionGroupOf(popupState.thumb)) return;
        const p = versionsParentFrom(doc);
        if (!p) return;
        let list;
        try { list = await loadVersions(p); } catch (e) { return; }
        if (!popupState || popupState.id !== myId) return;
        renderVersionStrip(list);
    }
