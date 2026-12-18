    // ======================================================================
    //  (3.28, a Discord wish) Phones: the Feed - one post per screen, swipe
    //  up for the next, like TikTok / Shorts
    //  - "▶ Feed" (bottom right on a posts page) opens it at the first post
    //    on screen; the page's posts, and the next pages load as you go.
    //  - Videos play on their own (sound: the speaker button, remembered),
    //    a tap pauses. Double tap = ♥ favourite.
    //  - On the side: ♥, download, collection, and ⓘ = the normal popup.
    //  - Only the post on screen and the next two load; far ones let go of
    //    their picture / video again. Back or ✕ closes it.
    // ======================================================================
    const FEED_SOUND_KEY = 'steamy34_feed_sound';
    let feedState = null;

    function feedListOk() { return params.get('page') === 'post' && params.get('s') === 'list' || params.get('page') === 'favorites'; }

    function setupPhoneFeed() {
        if (!CONFIG.phoneFeed || !isPhoneLayout() || !feedListOk() || isPostView) return;
        if (!document.querySelector('.image-list') || document.querySelector('.s34-feed-fab')) return;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 's34-feed-fab';
        b.innerHTML = '<span aria-hidden="true">▶</span> Feed';
        b.setAttribute('aria-label', 'Feed: one post per screen, swipe up for the next');
        b.addEventListener('click', () => openPhoneFeed());
        document.body.appendChild(b);
    }

    function feedThumbs() { return PAGE_LIST.thumbs(); }
    function feedStartThumb() {
        const all = feedThumbs();
        return all.find(t => { const r = t.getBoundingClientRect(); return r.bottom > 60 && r.top < innerHeight; }) || all[0];
    }

    function openPhoneFeed(startThumb) {
        if (feedState) return;
        const thumbs = feedThumbs();
        if (!thumbs.length) { showToast('No posts on this page'); return; }
        if (popupState) closePopup();
        const ov = document.createElement('div');
        ov.className = 's34-feed';
        ov.setAttribute('role', 'dialog');
        ov.setAttribute('aria-label', 'Feed');
        ov.innerHTML = `<div class="s34-feed-list"></div>
            <button type="button" class="s34-feed-x" data-fd="close" aria-label="Close">✕</button>
            <button type="button" class="s34-feed-sound" data-fd="sound" aria-label="Sound"></button>`;
        document.body.appendChild(ov);
        document.documentElement.classList.add('s34-feed-open');
        const st = feedState = { ov, list: ov.querySelector('.s34-feed-list'), ids: new Set(), items: [], active: -1, sound: GM_getValue(FEED_SOUND_KEY, false) === true, poll: null, pushed: false, asked: 0 };
        feedSoundBtn();
        thumbs.forEach(feedAdd);
        const start = startThumb || feedStartThumb();
        const i = Math.max(0, st.items.findIndex(x => x.thumb === start));
        st.obs = new IntersectionObserver(es => {
            es.forEach(e => { if (e.isIntersecting && e.intersectionRatio >= 0.6) feedActivate(st.items.findIndex(x => x.el === e.target)); });
        }, { root: st.list, threshold: [0.6] });
        st.items.forEach(x => st.obs.observe(x.el));
        st.list.scrollTop = st.items[i] ? st.items[i].el.offsetTop : 0;
        feedActivate(i);
        // new posts on the page (the next page came in) join the feed
        st.poll = setInterval(() => { if (feedState === st) feedThumbs().forEach(t => { const x = feedAdd(t); if (x) st.obs.observe(x.el); }); }, 900);
        ov.addEventListener('click', feedClick);
        ov.addEventListener('dblclick', e => { const it = e.target.closest('.s34-feed-media'); if (it) feedFav(it.closest('.s34-feed-item'), true); });
        try { history.pushState({ s34feed: true }, ''); st.pushed = true; } catch (e) {}
    }

    function closePhoneFeed(byBack) {
        const st = feedState;
        if (!st) return;
        feedState = null;
        clearInterval(st.poll);
        try { st.obs.disconnect(); } catch (e) {}
        st.items.forEach(feedUnload);
        st.ov.remove();
        document.documentElement.classList.remove('s34-feed-open');
        // back on the page at the post you got to
        const cur = st.items[st.active];
        if (cur && cur.thumb.isConnected) { try { cur.thumb.scrollIntoView({ block: 'center' }); } catch (e) {} }
        if (st.pushed && byBack !== true) { try { if (history.state && history.state.s34feed) history.back(); } catch (e) {} }
    }
    window.addEventListener('popstate', () => {
        if (!feedState || !feedState.pushed) return;
        if (history.state && history.state.s34feed) return;
        closePhoneFeed(true);
    });
    document.addEventListener('keydown', e => {
        if (!feedState) return;
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closePhoneFeed(); }
        else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); feedGo(e.key === 'ArrowDown' ? 1 : -1); }
    }, true);

    function feedGo(dir) {
        const st = feedState, x = st && st.items[st.active + dir];
        if (x) st.list.scrollTo({ top: x.el.offsetTop, behavior: 'smooth' });
    }

    // One post as one screen
    function feedAdd(thumb) {
        const st = feedState;
        const id = String(thumbPostId(thumb) || '');
        if (!id || st.ids.has(id)) return null;
        st.ids.add(id);
        const img = thumb.querySelector('img');
        const el = document.createElement('section');
        el.className = 's34-feed-item';
        el.dataset.id = id;
        const pic = img ? (img.getAttribute('src') || img.dataset.s34Src || '') : '';
        const vid = !!img && isVideoThumb(img);
        el.innerHTML = `<div class="s34-feed-media"><div class="s34-feed-ph"></div></div>
            <div class="s34-feed-side">
                <button type="button" class="s34-feed-btn s34-feed-fav" data-fd="fav" aria-label="Favourite"><b>♥</b><span>Fav</span></button>
                <button type="button" class="s34-feed-btn" data-fd="dl" aria-label="Download"><b>⬇</b><span>Save</span></button>
                <button type="button" class="s34-feed-btn" data-fd="coll" aria-label="Collection"><b>＋</b><span>Collect</span></button>
                <button type="button" class="s34-feed-btn" data-fd="info" aria-label="Open in the popup"><b>ⓘ</b><span>More</span></button>
            </div>
            <div class="s34-feed-info"><b class="s34-feed-who"></b><span class="s34-feed-sub"></span></div>`;
        if (pic) el.querySelector('.s34-feed-ph').style.backgroundImage = 'url("' + pic.replace(/"/g, '%22') + '")';
        const tags = img ? thumbTagList(thumb) : [];
        const who = tags.filter(t => tagTypes.get(t) === 'artist');
        el.querySelector('.s34-feed-who').textContent = who.length ? who.slice(0, 2).map(prettyTag).join(', ') : '#' + id;
        const sub = ['#' + id];
        if (vid) sub.push('▶ video' + (typeof videoLengthOf === 'function' && videoLengthOf(id) ? ' ' + videoLengthText(videoLengthOf(id)) : ''));
        const n = thumbTagCount(thumb);
        if (n) sub.push('🏷 ' + n);
        el.querySelector('.s34-feed-sub').textContent = sub.join(' · ');
        el.querySelector('.s34-feed-fav').classList.toggle('s34-on', isFav(id));
        const x = { id, thumb, el, vid, media: null, loading: null };
        st.items.push(x);
        st.list.appendChild(el);
        return x;
    }

    function feedActivate(i) {
        const st = feedState;
        if (!st || i < 0 || i === st.active) return;
        st.active = i;
        st.items.forEach((x, k) => {
            const d = k - i;
            if (d >= -1 && d <= 2) feedLoad(x);
            else if (Math.abs(d) > 4) feedUnload(x);
            const v = x.el.querySelector('video');
            if (v && k !== i) { try { v.pause(); } catch (e) {} }
        });
        const cur = st.items[i];
        feedPlay(cur);
        try { rememberView(cur.id); setThumbViewed(cur.id, true); } catch (e) {}
        // near the end: the next page
        if (i >= st.items.length - 3 && PAGE_LIST.state() === 'more' && Date.now() - st.asked > 1500) { st.asked = Date.now(); PAGE_LIST.more(); }
    }

    function feedLoad(x) {
        if (x.media || x.loading) return;
        x.loading = getPostMedia(postPageUrl(x.id), 'popup').then(m => {
            x.loading = null;
            if (!feedState || !x.el.isConnected || !m) return;
            const box = x.el.querySelector('.s34-feed-media');
            let el;
            if (m.video) {
                el = document.createElement('video');
                el.src = m.video;
                el.loop = true; el.playsInline = true; el.preload = 'auto';
                el.muted = !feedState.sound;
                el.disablePictureInPicture = true;
                el.setAttribute('controlsList', 'nodownload nofullscreen noremoteplayback');
            } else if (m.image) {
                el = document.createElement('div');
                el.className = 's34-feed-pic';
                el.style.backgroundImage = 'url("' + m.image.replace(/"/g, '%22') + '")';
            }
            if (!el) return;
            el.classList.add('s34-feed-real');
            box.appendChild(el);
            x.media = el;
            if (feedState.items[feedState.active] === x) feedPlay(x);
        }).catch(() => { x.loading = null; });
    }
    function feedUnload(x) {
        if (!x.media) return;
        if (x.media.tagName === 'VIDEO') { try { x.media.pause(); x.media.removeAttribute('src'); x.media.load(); } catch (e) {} }
        x.media.remove();
        x.media = null;
    }
    function feedPlay(x) {
        const v = x && x.media && x.media.tagName === 'VIDEO' ? x.media : null;
        if (!v) return;
        v.muted = !feedState.sound;
        const p = v.play();
        if (p && p.catch) p.catch(() => { v.muted = true; v.play().catch(() => {}); }); // (sound needs a tap first)
    }
    function feedSoundBtn() {
        const b = feedState.ov.querySelector('.s34-feed-sound');
        b.textContent = feedState.sound ? '🔊' : '🔇';
        b.setAttribute('aria-pressed', String(feedState.sound));
    }

    async function feedFav(item, onlyAdd) {
        const x = item && feedState.items.find(y => y.el === item);
        if (!x) return;
        const btn = item.querySelector('.s34-feed-fav');
        if (onlyAdd && isFav(x.id)) { feedHeart(item); return; }
        if (onlyAdd) feedHeart(item);
        await toggleFavourite(x.id, null);
        btn.classList.toggle('s34-on', isFav(x.id));
    }
    function feedHeart(item) {
        const h = document.createElement('span');
        h.className = 's34-feed-heart';
        h.textContent = '♥';
        item.appendChild(h);
        setTimeout(() => h.remove(), 800);
    }

    function feedClick(e) {
        const st = feedState;
        if (!st) return;
        const b = e.target.closest('[data-fd]');
        const item = e.target.closest('.s34-feed-item');
        const x = item && st.items.find(y => y.el === item);
        if (!b) {
            // a tap on a video: pause / play
            const v = x && x.media && x.media.tagName === 'VIDEO' && e.target.closest('.s34-feed-media') ? x.media : null;
            if (v) { if (v.paused) feedPlay(x); else v.pause(); }
            return;
        }
        const what = b.dataset.fd;
        if (what === 'close') closePhoneFeed();
        else if (what === 'sound') {
            st.sound = !st.sound;
            try { GM_setValue(FEED_SOUND_KEY, st.sound); } catch (err) {}
            feedSoundBtn();
            const cur = st.items[st.active];
            if (cur && cur.media && cur.media.tagName === 'VIDEO') { cur.media.muted = !st.sound; if (st.sound) feedPlay(cur); }
        }
        else if (!x) return;
        else if (what === 'fav') feedFav(item, false);
        else if (what === 'dl') { if (x.thumb.isConnected) thumbDownload(x.thumb, b); }
        else if (what === 'coll') {
            const img = x.thumb.querySelector('img');
            openCollectMenu(b, [{ id: x.id, thumb: img ? img.getAttribute('src') : '', tags: img ? thumbTags(img).trim() : '' }]);
        }
        else if (what === 'info') {
            const t = x.thumb;
            closePhoneFeed();
            if (t.isConnected) openPopup(t);
        }
    }

    const FEED_CSS = `
        .s34-feed-fab { position: fixed; right: 14px; bottom: calc(16px + env(safe-area-inset-bottom)); z-index: 99980; display: inline-flex; align-items: center; gap: 6px;
            padding: 10px 16px; border-radius: 99px; border: 0 !important; cursor: pointer; font: 700 14px system-ui, -apple-system, sans-serif;
            color: #fff !important; background: #ff5f8f !important; box-shadow: 0 4px 16px rgba(0,0,0,.45); }
        html.s34-pv-open .s34-feed-fab, html.s34-fw-open .s34-feed-fab, html.s34-feed-open .s34-feed-fab { display: none; }
        html.s34-feed-open, html.s34-feed-open body { overflow: hidden !important; }
        .s34-feed { position: fixed; inset: 0; z-index: 2147483000; background: #000 !important; color: #f2f2f5 !important; -webkit-user-select: none; user-select: none; }
        .s34-feed-list { position: absolute; inset: 0; overflow-y: auto; overflow-x: hidden; scroll-snap-type: y mandatory; overscroll-behavior: contain; scrollbar-width: none; }
        .s34-feed-list::-webkit-scrollbar { display: none; }
        .s34-feed-item { position: relative; height: 100%; scroll-snap-align: start; scroll-snap-stop: always; overflow: hidden; }
        .s34-feed-media { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
        .s34-feed-ph, .s34-feed-pic { position: absolute; inset: 0; background: center / contain no-repeat; }
        .s34-feed-ph { filter: blur(2px); opacity: .7; }
        .s34-feed-media video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; background: transparent; }
        .s34-feed-media:has(.s34-feed-real) .s34-feed-ph { opacity: 0; transition: opacity .3s; }
        .s34-feed-side { position: absolute; right: 8px; bottom: calc(86px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 14px; }
        .s34-feed-btn { all: unset; display: flex; flex-direction: column; align-items: center; gap: 2px; width: 52px; cursor: pointer; font: 600 11px system-ui, sans-serif; color: #f2f2f5 !important; text-shadow: 0 1px 3px rgba(0,0,0,.8); }
        .s34-feed-btn b { display: flex; align-items: center; justify-content: center; width: 46px; height: 46px; border-radius: 50%; font-size: 21px; background: rgba(20,20,24,.55) !important; }
        .s34-feed-btn:focus-visible b { outline: 2px solid #ff5f8f; }
        .s34-feed-fav.s34-on b { color: #ff5f8f !important; }
        .s34-feed-info { position: absolute; left: 0; right: 70px; bottom: 0; padding: 40px 14px calc(18px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 3px;
            background: linear-gradient(transparent, rgba(0,0,0,.75)) !important; pointer-events: none; }
        .s34-feed-who { font: 700 15px system-ui, sans-serif; color: #f2f2f5 !important; }
        .s34-feed-sub { font: 500 12.5px system-ui, sans-serif; color: #c8c8d0 !important; }
        .s34-feed-x, .s34-feed-sound { position: absolute; top: calc(10px + env(safe-area-inset-top)); z-index: 2; width: 40px; height: 40px; border-radius: 50%; border: 0 !important; cursor: pointer;
            font-size: 18px; color: #f2f2f5 !important; background: rgba(20,20,24,.55) !important; }
        .s34-feed-x { right: 10px; }
        .s34-feed-sound { right: 58px; }
        .s34-feed-heart { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); font-size: 96px; color: #ff5f8f !important; pointer-events: none;
            animation: s34-feed-heart .8s ease-out forwards; }
        @keyframes s34-feed-heart { 0% { opacity: 0; transform: translate(-50%, -50%) scale(.5); } 25% { opacity: 1; transform: translate(-50%, -50%) scale(1.1); } 100% { opacity: 0; transform: translate(-50%, -60%) scale(1); } }
        html.s34-sfw .s34-feed-media { filter: blur(24px); }
        html.s34-feed-open .s34-toasts { z-index: 2147483100 !important; }
        html.s34-feed-open .s34-overlay { z-index: 2147483200 !important; }
    `;
    { const st = document.createElement('style'); st.id = 's34-phone-feed'; st.textContent = FEED_CSS; (document.head || document.documentElement).appendChild(st); }
    onReady(() => setTimeout(() => { try { setupPhoneFeed(); } catch (e) { console.warn('[steamy34] Feed:', e); } }, 60));
