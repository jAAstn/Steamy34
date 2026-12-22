    // ======================================================================
    //  (3.28, a Discord wish; redone after the user's "looks very beginner
    //  like … so much on the screen") Phones: the Feed - one post per screen
    //  - "▶ Feed" (bottom right on a posts page) opens it at the first post
    //    on screen; the page's posts, and the next pages load as you go.
    //  - The screen shows only the post: a small ✕, the sound button on
    //    videos and a thin bar to jump in a video. They fade after a moment.
    //  - Swipe up / down: next / back. Swipe left: the details (fav, save,
    //    collect, follow, look-alikes, tags). Swipe right: details away.
    //    Leaving is ✕ or Back, never a swipe.
    //  - Tap: pause a video / show the buttons. Double tap: ♥. Hold: 2×.
    //  - Full screen (the browser's bar goes away), the blurred picture fills
    //    the space around posts that don't fit the phone.
    //  - Only the post on screen and the next two load; far ones let go of
    //    their picture / video again. Back or ✕ closes it.
    // ======================================================================
    const FEED_SOUND_KEY = 'steamy34_feed_sound';
    const FEED_HINT_KEY = 'steamy34_feed_hint';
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
            <div class="s34-feed-chrome">
                <button type="button" class="s34-feed-x" data-fd="close" aria-label="Close">✕</button>
                <button type="button" class="s34-feed-sound" data-fd="sound" aria-label="Sound"></button>
                <div class="s34-feed-bar" aria-label="Jump in the video"><i></i><b></b><span class="s34-feed-time"></span></div>
            </div>
            <div class="s34-feed-fast">2×</div>
            <div class="s34-feed-dim" data-fd="sheet-off"></div>
            <aside class="s34-feed-sheet" aria-label="Details"></aside>`;
        document.body.appendChild(ov);
        document.documentElement.classList.add('s34-feed-open');
        const st = feedState = { ov, list: ov.querySelector('.s34-feed-list'), sheet: ov.querySelector('.s34-feed-sheet'), ids: new Set(), items: [], active: -1,
            sound: GM_getValue(FEED_SOUND_KEY, false) === true, poll: null, pushed: false, asked: 0, calm: null, tap: null, hold: null, held: false, touch: null, raf: 0 };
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
        ov.addEventListener('touchstart', feedTouchStart, { passive: true });
        ov.addEventListener('touchmove', feedTouchMove, { passive: true });
        ov.addEventListener('touchend', feedTouchEnd, { passive: true });
        ov.addEventListener('pointerdown', feedHoldStart);
        ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => ov.addEventListener(n, feedHoldEnd));
        ov.addEventListener('contextmenu', e => e.preventDefault());
        feedBarSetup();
        feedWake();
        feedHint();
        // real full screen: the browser's own bar goes away too - only on a real phone
        // (on a computer's phone preview it blew the page up to the whole monitor)
        if (feedRealPhone()) try { const r = document.documentElement.requestFullscreen && document.documentElement.requestFullscreen({ navigationUI: 'hide' }); if (r && r.catch) r.catch(() => {}); } catch (e) {}
        // (its own number: after a reload the page can still carry an old feed's mark)
        st.token = Date.now();
        try { history.pushState({ s34feed: st.token }, ''); st.pushed = true; } catch (e) {}
    }
    const feedStateIs = token => { try { return !!history.state && history.state.s34feed === token; } catch (e) { return false; } };
    // Back on a phone first ends the full screen and does nothing else: that means "leave the feed".
    // (Not right after one of our buttons - a download can end the full screen too.)
    document.addEventListener('fullscreenchange', () => {
        const st = feedState;
        if (!st) return;
        if (document.fullscreenElement) { st.wasFull = true; return; }
        if (!st.wasFull) return;
        st.wasFull = false;
        // ((3.28.3, a Fable note) a download still running - its save can end the full screen late - never closes it)
        if (document.visibilityState === 'visible' && Date.now() - (st.acted || 0) > 5000 && !dlBusy.size) closePhoneFeed();
    });

    function feedRealPhone() {
        try { return matchMedia('(pointer: coarse)').matches && (window.outerWidth || 0) <= innerWidth * 1.3 + 40 && (window.outerHeight || 0) <= innerHeight * 1.6 + 120; } catch (e) { return false; }
    }

    // Resolves once the page is really back (its step in the browser's history undone):
    // whatever opens next must wait for it, or that step back closes it again
    function closePhoneFeed(byBack) {
        const st = feedState;
        if (!st) return Promise.resolve();
        feedState = null;
        clearInterval(st.poll);
        clearTimeout(st.calm); clearTimeout(st.tap); clearTimeout(st.hold);
        cancelAnimationFrame(st.raf);
        try { st.obs.disconnect(); } catch (e) {}
        st.items.forEach(feedUnload);
        st.ov.remove();
        document.documentElement.classList.remove('s34-feed-open');
        try { if (document.fullscreenElement) { const r = document.exitFullscreen(); if (r && r.catch) r.catch(() => {}); } } catch (e) {}
        // back on the page at the post you got to
        const cur = st.items[st.active];
        if (cur && cur.thumb.isConnected) { try { cur.thumb.scrollIntoView({ block: 'center' }); } catch (e) {} }
        if (!st.pushed || byBack === true || !feedStateIs(st.token)) return Promise.resolve();
        return new Promise(done => {
            const t = setTimeout(done, 700);
            window.addEventListener('popstate', () => { clearTimeout(t); setTimeout(done, 0); }, { once: true });
            try { history.back(); } catch (e) { done(); }
        });
    }
    window.addEventListener('popstate', () => {
        if (!feedState || !feedState.pushed) return;
        if (feedStateIs(feedState.token)) return;
        closePhoneFeed(true);
    });
    document.addEventListener('keydown', e => {
        if (!feedState || document.querySelector('.s34-overlay')) return;
        const k = e.key;
        if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); if (feedSheetOpen()) feedSheet(false); else closePhoneFeed(); }
        else if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); feedGo(k === 'ArrowDown' ? 1 : -1); }
        else if (k === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); feedSwipe(-1); }
        else if (k === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); feedSwipe(1); }
    }, true);

    function feedGo(dir) {
        const st = feedState, x = st && st.items[st.active + dir];
        if (x) st.list.scrollTo({ top: x.el.offsetTop, behavior: 'smooth' });
    }
    const feedCur = () => feedState && feedState.items[feedState.active];
    const feedVideo = x => x && x.media && x.media.tagName === 'VIDEO' ? x.media : null;

    // One post as one screen: the post, and its own picture blurred behind it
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
        el.innerHTML = '<div class="s34-feed-bg"></div><div class="s34-feed-media"><div class="s34-feed-ph"></div></div><div class="s34-feed-paused" aria-hidden="true">▶</div>';
        if (pic) { const u = 'url("' + pic.replace(/"/g, '%22') + '")'; el.querySelector('.s34-feed-ph').style.backgroundImage = u; el.querySelector('.s34-feed-bg').style.backgroundImage = u; }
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
            const v = feedVideo(x);
            if (v && k !== i) { try { v.pause(); v.playbackRate = 1; } catch (e) {} }
        });
        const cur = st.items[i];
        feedPlay(cur);
        st.ov.classList.toggle('s34-feed-isvid', !!cur.vid);
        if (feedSheetOpen()) feedFillSheet(cur);
        try { rememberView(cur.id); setThumbViewed(cur.id, true); } catch (e) {}
        // near the end: the next page
        if (i >= st.items.length - 3 && PAGE_LIST.state() === 'more' && Date.now() - st.asked > 1500) { st.asked = Date.now(); PAGE_LIST.more(); }
    }

    function feedLoad(x) {
        if (x.media || x.loading) return;
        x.loading = getPostMedia(postPageUrl(x.id), 'popup').then(m => {
            x.loading = null;
            if (!feedState || !x.el.isConnected) return;
            if (!m) { feedRetry(x); return; }
            const box = x.el.querySelector('.s34-feed-media');
            let el;
            if (m.video) {
                el = document.createElement('video');
                el.src = m.video;
                el.loop = true; el.playsInline = true; el.preload = 'auto';
                el.muted = !feedState.sound;
                el.disablePictureInPicture = true;
                el.setAttribute('controlsList', 'nodownload nofullscreen noremoteplayback');
                el.addEventListener('play', () => x.el.classList.remove('s34-paused'));
                el.addEventListener('pause', () => { if (feedCur() === x) x.el.classList.add('s34-paused'); });
                x.vid = true;
                if (feedCur() === x) feedState.ov.classList.add('s34-feed-isvid');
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
        }).catch(() => { x.loading = null; feedRetry(x); });
    }
    // (3.28.3, Fable FC8) a post that didn't load (a network blip, a Cloudflare
    // check) is tried again, and again once the check is solved
    function feedRetry(x) {
        x.fails = (x.fails || 0) + 1;
        if (x.fails > 2) return;
        setTimeout(() => { if (feedState && x.el.isConnected && !x.media) feedLoad(x); }, 2000 * x.fails);
    }
    window.addEventListener('s34-cf-passed', () => {
        if (!feedState) return;
        feedState.items.forEach(x => { if (x.fails && !x.media && !x.loading && x.el.isConnected) { x.fails = 0; feedLoad(x); } });
    });
    function feedUnload(x) {
        if (!x.media) return;
        if (x.media.tagName === 'VIDEO') { try { x.media.pause(); x.media.removeAttribute('src'); x.media.load(); } catch (e) {} }
        x.media.remove();
        x.media = null;
    }
    function feedPlay(x) {
        const v = feedVideo(x);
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

    // The few buttons fade after a moment; any touch brings them back
    function feedWake() {
        const st = feedState;
        if (!st) return;
        st.ov.classList.remove('s34-feed-calm');
        clearTimeout(st.calm);
        st.calm = setTimeout(() => { if (feedState === st && !st.dragging) st.ov.classList.add('s34-feed-calm'); }, 2600);
    }
    // The first few times: how to get to the details
    function feedHint() {
        let n = 0;
        try { n = GM_getValue(FEED_HINT_KEY, 0) || 0; } catch (e) {}
        if (n >= 3) return;
        try { GM_setValue(FEED_HINT_KEY, n + 1); } catch (e) {}
        const h = document.createElement('div');
        h.className = 's34-feed-hint';
        h.innerHTML = '<b>←</b> Swipe left for details';
        feedState.ov.appendChild(h);
        setTimeout(() => h.remove(), 3600);
    }

    // ---- swipes: up / down is the list itself; left / right are ours ----
    function feedTouchStart(e) {
        const t = e.touches[0];
        feedState.touch = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, at: Date.now(), inSheet: !!e.target.closest('.s34-feed-sheet'), bar: !!e.target.closest('.s34-feed-bar') } : null;
        feedWake();
    }
    function feedTouchMove(e) {
        const s = feedState.touch, t = e.touches[0];
        if (!s || !t) return;
        if (Math.abs(t.clientX - s.x) > 12 || Math.abs(t.clientY - s.y) > 12) feedHoldEnd();
    }
    function feedTouchEnd(e) {
        const st = feedState, s = st && st.touch, t = e.changedTouches[0];
        if (!s || !t || s.bar) return;
        st.touch = null;
        const dx = t.clientX - s.x, dy = t.clientY - s.y;
        if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.6 || Date.now() - s.at > 800) return;
        if (s.inSheet && dx < 0) return;
        st.swiped = Date.now();
        feedSwipe(dx < 0 ? -1 : 1);
    }
    // (left = the details; right = put them away. Leaving the feed is ✕ or Back only, never a swipe:
    //  the user, 2026-12-19, a swipe "just goes back to posts page")
    function feedSwipe(dir) {
        if (dir < 0) { if (!feedSheetOpen()) feedSheet(true); }
        else if (feedSheetOpen()) feedSheet(false);
    }

    // ---- hold a video: 2× while held ----
    function feedHoldStart(e) {
        const st = feedState;
        if (!st || e.button > 0 || !e.target.closest('.s34-feed-media')) return;
        clearTimeout(st.hold);
        st.held = false;
        st.hold = setTimeout(() => {
            const v = feedVideo(feedCur());
            if (!v || v.paused) return;
            st.held = true;
            v.playbackRate = 2;
            st.ov.classList.add('s34-feed-2x');
        }, 380);
    }
    function feedHoldEnd() {
        const st = feedState;
        if (!st) return;
        clearTimeout(st.hold);
        if (!st.ov.classList.contains('s34-feed-2x')) return;
        st.ov.classList.remove('s34-feed-2x');
        const v = feedVideo(feedCur());
        if (v) v.playbackRate = 1;
    }

    // ---- the thin bar: where the video is, drag to jump ----
    function feedBarSetup() {
        const st = feedState, bar = st.ov.querySelector('.s34-feed-bar'), fill = bar.querySelector('i'), knob = bar.querySelector('b'), time = bar.querySelector('.s34-feed-time');
        const tick = () => {
            if (feedState !== st) return;
            const v = feedVideo(feedCur());
            const f = v && v.duration ? v.currentTime / v.duration : 0;
            fill.style.width = (f * 100) + '%';
            knob.style.left = (f * 100) + '%';
            if (st.dragging && v && v.duration) time.textContent = (videoLengthText(v.currentTime) || '0:00') + ' / ' + videoLengthText(v.duration);
            st.raf = requestAnimationFrame(tick);
        };
        st.raf = requestAnimationFrame(tick);
        const seek = e => {
            const v = feedVideo(feedCur());
            if (!v || !v.duration) return;
            const r = bar.getBoundingClientRect();
            v.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * v.duration;
        };
        bar.addEventListener('pointerdown', e => { e.stopPropagation(); st.dragging = true; bar.classList.add('s34-on'); try { bar.setPointerCapture(e.pointerId); } catch (err) {} seek(e); feedWake(); });
        bar.addEventListener('pointermove', e => { if (st.dragging) seek(e); });
        const end = () => { if (!st.dragging) return; st.dragging = false; bar.classList.remove('s34-on'); time.textContent = ''; feedWake(); };
        bar.addEventListener('pointerup', end);
        bar.addEventListener('pointercancel', end);
    }

    // ---- the details: everything that isn't the post ----
    const feedSheetOpen = () => !!feedState && feedState.ov.classList.contains('s34-feed-sheet-on');
    function feedSheet(on) {
        const st = feedState;
        if (!st) return;
        if (on) feedFillSheet(feedCur());
        st.ov.classList.toggle('s34-feed-sheet-on', !!on);
        feedWake();
    }
    function feedFillSheet(x) {
        const sh = feedState.sheet;
        sh.replaceChildren();
        if (!x) return;
        sh.dataset.id = x.id;
        const img = x.thumb.querySelector('img');
        const tags = img ? thumbTagList(x.thumb) : [];
        const typeOf = t => { try { return tagTypes.get(t) || 'general'; } catch (e) { return 'general'; } };
        const who = tags.filter(t => typeOf(t) === 'artist');
        const add = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

        // who made it + follow
        const head = sh.appendChild(add('div', 's34-fs-head'));
        head.appendChild(add('b', 's34-fs-who', who.length ? who.slice(0, 3).map(prettyTag).join(' & ') : 'Post #' + x.id));
        if (who.length && typeof toggleFollow === 'function') {
            const f = head.appendChild(add('button', 's34-fs-follow'));
            f.type = 'button'; f.dataset.fd = 'follow'; f.dataset.tag = who[0];
            const on = isFollowed(who[0], getFollowing());
            f.textContent = on ? 'Following' : 'Follow';
            f.classList.toggle('s34-on', on);
        }
        // the facts (what the page knows now; score, rating and size come in a moment)
        const facts = sh.appendChild(add('div', 's34-fs-facts'));
        const fact = t => facts.appendChild(add('span', '', t));
        fact('#' + x.id);
        if (x.vid) fact('▶ ' + (typeof videoLengthOf === 'function' && videoLengthOf(x.id) ? videoLengthText(videoLengthOf(x.id)) : 'video'));
        if (typeof laDetailsOf === 'function') laDetailsOf(x.id).then(f => {
            if (!f || sh.dataset.id !== x.id) return;
            if (f.score != null) fact('▲ ' + f.score);
            if (f.rating) fact(f.rating);
            if (f.size) fact(f.size);
        });

        // the actions
        const acts = sh.appendChild(add('div', 's34-fs-acts'));
        const act = (fd, icon, label, on) => { const b = acts.appendChild(add('button', 's34-fs-act' + (on ? ' s34-on' : ''))); b.type = 'button'; b.dataset.fd = fd; b.append(add('b', '', icon), add('span', '', label)); return b; };
        act('fav', '♥', isFav(x.id) ? 'Faved' : 'Fav', isFav(x.id));
        act('dl', '⬇', typeof isDownloaded === 'function' && isDownloaded(x.id) ? 'Saved' : 'Save', typeof isDownloaded === 'function' && isDownloaded(x.id));
        act('coll', '＋', 'Collect');
        act('info', '⤢', 'Open');

        // look-alikes
        const la = typeof laMatchesOf === 'function' && CONFIG.lookAlikeMarks ? laMatchesOf(x.id) : [];
        if (la.length) { const b = sh.appendChild(add('button', 's34-fs-la', '≈ ' + la.length + ' look-alike' + (la.length === 1 ? '' : 's'))); b.type = 'button'; b.dataset.fd = 'la'; }

        // the tags, by kind; a tap searches for it
        const groups = [['artist', 'Artists'], ['character', 'Characters'], ['copyright', 'From'], ['general', 'Tags'], ['metadata', 'Meta']];
        groups.forEach(([type, name]) => {
            const list = tags.filter(t => typeOf(t) === type || (type === 'general' && !['artist', 'character', 'copyright', 'metadata'].includes(typeOf(t))));
            if (!list.length) return;
            sh.appendChild(add('h4', '', name));
            const box = sh.appendChild(add('div', 's34-fs-tags'));
            const many = type === 'general' && list.length > 40;
            (many ? list.slice(0, 40) : list).forEach(t => { const c = box.appendChild(add('button', 's34-fs-tag s34-fs-' + type, prettyTag(t))); c.type = 'button'; c.dataset.fd = 'tag'; c.dataset.tag = t; });
            if (many) { const m = box.appendChild(add('button', 's34-fs-tag s34-fs-more', '+' + (list.length - 40))); m.type = 'button'; m.dataset.fd = 'alltags'; }
        });
        if (!tags.length) sh.appendChild(add('p', 's34-fs-none', 'No tags on this post.'));
        sh.scrollTop = 0;
    }

    async function feedFav(x, onlyAdd) {
        if (!x) return;
        if (onlyAdd) feedHeart(x.el);
        if (onlyAdd && isFav(x.id)) return;
        await toggleFavourite(x.id, null);
        if (feedSheetOpen() && feedCur() === x) feedFillSheet(x);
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
        feedWake();
        if (st.swiped && Date.now() - st.swiped < 400) return;
        const b = e.target.closest('[data-fd]');
        const x = feedCur();
        if (!b) {
            if (!e.target.closest('.s34-feed-media, .s34-feed-bg, .s34-feed-paused')) return;
            if (st.held) { st.held = false; return; }
            // one tap: pause / play (a picture: the buttons come back); two taps: ♥
            if (st.tap) { clearTimeout(st.tap); st.tap = null; feedFav(x, true); return; }
            st.tap = setTimeout(() => {
                st.tap = null;
                const v = feedVideo(x);
                if (v) { if (v.paused) feedPlay(x); else v.pause(); }
            }, 260);
            return;
        }
        const what = b.dataset.fd;
        st.acted = Date.now();
        if (what === 'close') closePhoneFeed();
        else if (what === 'sheet-off') feedSheet(false);
        else if (what === 'sound') {
            st.sound = !st.sound;
            try { GM_setValue(FEED_SOUND_KEY, st.sound); } catch (err) {}
            feedSoundBtn();
            const v = feedVideo(x);
            if (v) { v.muted = !st.sound; if (st.sound) feedPlay(x); }
        }
        else if (!x) return;
        // (3.28.3, Fable FC10) its page was tidied away by infinite scroll: put it back first
        if (x && x.thumb && !x.thumb.isConnected && unparkPages && !['close', 'sheet-off', 'sound'].includes(what)) unparkPages(f => f.contains(x.thumb));
        if (what === 'fav') feedFav(x, false);
        else if (what === 'dl') { if (x.thumb.isConnected) thumbDownload(x.thumb, b); }
        else if (what === 'coll') {
            const img = x.thumb.querySelector('img');
            openCollectMenu(b, [{ id: x.id, thumb: img ? img.getAttribute('src') : '', tags: img ? thumbTags(img).trim() : '' }]);
        }
        else if (what === 'follow') { toggleFollow(b.dataset.tag); feedFillSheet(x); }
        else if (what === 'la') openLookAlikesOf(x.id);
        else if (what === 'alltags') { b.parentNode.replaceChildren(); feedShowAllTags(x); }
        else if (what === 'tag') { const t = b.dataset.tag; closePhoneFeed().then(() => { location.href = tagListUrl(t); }); }
        else if (what === 'info') {
            const t = x.thumb;
            closePhoneFeed().then(() => { if (t.isConnected) openPopup(t); });
        }
    }
    function feedShowAllTags(x) {
        const box = feedState.sheet.querySelectorAll('.s34-fs-tags');
        const img = x.thumb.querySelector('img');
        const typeOf = t => { try { return tagTypes.get(t) || 'general'; } catch (e) { return 'general'; } };
        const list = (img ? thumbTagList(x.thumb) : []).filter(t => !['artist', 'character', 'copyright', 'metadata'].includes(typeOf(t)));
        const target = Array.from(box).find(b => !b.children.length);
        if (!target) return;
        list.forEach(t => { const c = document.createElement('button'); c.type = 'button'; c.className = 's34-fs-tag s34-fs-general'; c.dataset.fd = 'tag'; c.dataset.tag = t; c.textContent = prettyTag(t); target.appendChild(c); });
    }

    const FEED_CSS = `
        .s34-feed-fab { position: fixed; right: 14px; bottom: calc(16px + env(safe-area-inset-bottom)); z-index: 99980; display: inline-flex; align-items: center; gap: 6px;
            padding: 10px 16px; border-radius: 99px; border: 0 !important; cursor: pointer; font: 700 14px system-ui, -apple-system, sans-serif;
            color: #fff !important; background: #ff5f8f !important; box-shadow: 0 4px 16px rgba(0,0,0,.45); }
        html.s34-pv-open .s34-feed-fab, html.s34-fw-open .s34-feed-fab, html.s34-feed-open .s34-feed-fab { display: none; }
        html.s34-feed-open, html.s34-feed-open body { overflow: hidden !important; overscroll-behavior: none !important; }
        .s34-feed { position: fixed; inset: 0; z-index: 2147483000; overscroll-behavior: none; touch-action: pan-y; background: #000 !important; color: #f2f2f5 !important; -webkit-user-select: none; user-select: none;
            -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; font-family: system-ui, -apple-system, sans-serif; }
        .s34-feed button { -webkit-tap-highlight-color: transparent; }
        .s34-feed-list { position: absolute; inset: 0; overflow-y: auto; overflow-x: hidden; scroll-snap-type: y mandatory; overscroll-behavior: contain; scrollbar-width: none; touch-action: pan-y; }
        .s34-feed-list::-webkit-scrollbar { display: none; }
        .s34-feed-item { position: relative; height: 100%; scroll-snap-align: start; scroll-snap-stop: always; overflow: hidden; content-visibility: auto; contain-intrinsic-size: auto 100vh; } /* (3.28.3, Fable FC9: posts far off screen cost nothing to draw) */
        /* the post's own picture, blurred, fills the space around it: no black bars */
        .s34-feed-bg { position: absolute; inset: -40px; background: center / cover no-repeat; filter: blur(28px) brightness(.45) saturate(1.2); transform: translateZ(0); }
        .s34-feed-media { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
        .s34-feed-ph, .s34-feed-pic { position: absolute; inset: 0; background: center / contain no-repeat; }
        .s34-feed-ph { filter: blur(2px); opacity: .75; }
        .s34-feed-media video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; background: transparent; }
        .s34-feed-media:has(.s34-feed-real) .s34-feed-ph { opacity: 0; transition: opacity .3s; }
        .s34-feed-paused { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 76px; height: 76px; border-radius: 50%; display: none; align-items: center; justify-content: center;
            font-size: 34px; padding-left: 6px; box-sizing: border-box; color: #fff !important; background: rgba(0,0,0,.35) !important; backdrop-filter: blur(6px); pointer-events: none; }
        .s34-feed-item.s34-paused .s34-feed-paused { display: flex; }

        /* the few things on the screen */
        .s34-feed-chrome { position: absolute; inset: 0; pointer-events: none; transition: opacity .5s; }
        /* ((3.28.2) .s34-feed in front: 'all: unset' on the buttons switched this off again - ✕ and sound couldn't be tapped) */
        .s34-feed .s34-feed-chrome > * { pointer-events: auto; }
        .s34-feed.s34-feed-calm .s34-feed-chrome { opacity: .35; }
        .s34-feed.s34-feed-calm .s34-feed-x, .s34-feed.s34-feed-calm .s34-feed-sound { opacity: .55; }
        .s34-feed-x, .s34-feed-sound { all: unset; position: absolute; top: calc(10px + env(safe-area-inset-top)); width: 38px; height: 38px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
            cursor: pointer; font-size: 16px; color: #fff !important; background: rgba(0,0,0,.28) !important; backdrop-filter: blur(8px); text-shadow: 0 1px 3px rgba(0,0,0,.6); }
        .s34-feed-x { left: 10px; }
        .s34-feed-sound { right: 10px; display: none; }
        .s34-feed.s34-feed-isvid .s34-feed-sound { display: flex; }
        .s34-feed-bar { position: absolute; left: 0; right: 0; bottom: 0; height: calc(22px + env(safe-area-inset-bottom)); display: none; cursor: pointer; touch-action: none; }
        .s34-feed.s34-feed-isvid .s34-feed-bar { display: block; }
        .s34-feed-bar::before { content: ""; position: absolute; left: 0; right: 0; bottom: calc(6px + env(safe-area-inset-bottom)); height: 2px; background: rgba(255,255,255,.25); }
        .s34-feed-bar i { position: absolute; left: 0; bottom: calc(6px + env(safe-area-inset-bottom)); height: 2px; width: 0; background: #fff !important; }
        .s34-feed-bar b { position: absolute; bottom: calc(3px + env(safe-area-inset-bottom)); width: 8px; height: 8px; margin-left: -4px; border-radius: 50%; background: #fff !important; opacity: 0; transition: opacity .2s, transform .2s; }
        .s34-feed-bar.s34-on::before, .s34-feed-bar.s34-on i { height: 4px; }
        .s34-feed-bar.s34-on b { opacity: 1; transform: scale(1.6); }
        .s34-feed-time { position: absolute; left: 50%; bottom: calc(26px + env(safe-area-inset-bottom)); transform: translateX(-50%); font: 700 15px system-ui, sans-serif; color: #fff !important; text-shadow: 0 1px 4px #000; white-space: nowrap; }
        .s34-feed-fast { position: absolute; top: calc(14px + env(safe-area-inset-top)); left: 50%; transform: translateX(-50%); padding: 4px 12px; border-radius: 99px; font: 700 13px system-ui, sans-serif;
            color: #fff !important; background: rgba(0,0,0,.45) !important; display: none; pointer-events: none; }
        .s34-feed.s34-feed-2x .s34-feed-fast { display: block; }
        .s34-feed-hint { position: absolute; right: 14px; top: 50%; transform: translateY(-50%); padding: 9px 14px; border-radius: 99px; font: 700 14px system-ui, sans-serif; color: #fff !important;
            background: rgba(0,0,0,.5) !important; backdrop-filter: blur(8px); pointer-events: none; animation: s34-feed-hint 3.6s ease-in-out forwards; }
        .s34-feed-hint b { display: inline-block; animation: s34-feed-nudge 1s ease-in-out infinite; }
        @keyframes s34-feed-hint { 0% { opacity: 0; } 12%, 80% { opacity: 1; } 100% { opacity: 0; } }
        @keyframes s34-feed-nudge { 50% { transform: translateX(-6px); } }

        /* the details, from the right */
        .s34-feed-dim { position: absolute; inset: 0; background: rgba(0,0,0,.35) !important; opacity: 0; pointer-events: none; transition: opacity .25s; }
        .s34-feed.s34-feed-sheet-on .s34-feed-dim { opacity: 1; pointer-events: auto; }
        .s34-feed-sheet { position: absolute; top: 0; right: 0; bottom: 0; width: min(86%, 420px); box-sizing: border-box; overflow-y: auto; overscroll-behavior: contain;
            padding: calc(18px + env(safe-area-inset-top)) 16px calc(24px + env(safe-area-inset-bottom)); background: rgba(18,18,23,.94) !important; backdrop-filter: blur(18px);
            border-left: 1px solid rgba(255,255,255,.08); transform: translateX(102%); transition: transform .28s cubic-bezier(.2,.8,.2,1); }
        .s34-feed.s34-feed-sheet-on .s34-feed-sheet { transform: none; }
        .s34-fs-head { display: flex; align-items: center; gap: 10px; }
        .s34-fs-who { flex: 1; font: 800 19px system-ui, sans-serif; color: #fff !important; overflow-wrap: anywhere; }
        .s34-fs-follow { all: unset; cursor: pointer; padding: 7px 14px; border-radius: 99px; font: 700 13px system-ui, sans-serif; color: #fff !important; background: #ff5f8f !important; }
        .s34-fs-follow.s34-on { background: rgba(255,255,255,.12) !important; color: #c8c8d0 !important; }
        .s34-fs-facts { display: flex; flex-wrap: wrap; gap: 4px 12px; margin: 6px 0 16px; font: 500 13px system-ui, sans-serif; color: #a4a4b0 !important; }
        .s34-fs-acts { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 14px; }
        .s34-fs-act { all: unset; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 10px 0 8px; border-radius: 14px;
            background: rgba(255,255,255,.07) !important; font: 600 12px system-ui, sans-serif; color: #e8e8ee !important; }
        .s34-fs-act b { font-size: 21px; line-height: 1; }
        .s34-fs-act.s34-on { color: #ff8fae !important; background: rgba(255,95,143,.15) !important; }
        .s34-fs-la { all: unset; cursor: pointer; display: block; margin-bottom: 14px; padding: 9px 12px; border-radius: 12px; font: 600 13.5px system-ui, sans-serif; color: #c9b4ff !important; background: rgba(139,61,255,.16) !important; }
        .s34-feed-sheet h4 { margin: 12px 0 7px; font: 700 11px system-ui, sans-serif; letter-spacing: 1px; text-transform: uppercase; color: #8a8a96 !important; }
        .s34-fs-tags { display: flex; flex-wrap: wrap; gap: 5px; }
        .s34-fs-tag { all: unset; cursor: pointer; padding: 5px 10px; border-radius: 99px; font: 500 13px system-ui, sans-serif; color: #dcdce2 !important; background: rgba(255,255,255,.08) !important; }
        .s34-fs-artist { color: #ff9ab8 !important; } .s34-fs-character { color: #ffd27a !important; } .s34-fs-copyright { color: #b99bff !important; } .s34-fs-metadata { color: #9a9aa6 !important; }
        .s34-fs-more { color: #fff !important; background: rgba(255,255,255,.16) !important; font-weight: 700; }
        .s34-fs-none { color: #8a8a96 !important; font-size: 13px; }

        .s34-feed-heart { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); font-size: 96px; color: #ff5f8f !important; pointer-events: none; text-shadow: 0 4px 20px rgba(0,0,0,.4);
            animation: s34-feed-heart .8s ease-out forwards; }
        @keyframes s34-feed-heart { 0% { opacity: 0; transform: translate(-50%, -50%) scale(.5); } 25% { opacity: 1; transform: translate(-50%, -50%) scale(1.1); } 100% { opacity: 0; transform: translate(-50%, -60%) scale(1); } }
        html.s34-sfw .s34-feed-media, html.s34-sfw .s34-feed-bg { filter: blur(24px); }
        html.s34-feed-open .s34-toasts { z-index: 2147483100 !important; }
        html.s34-feed-open .s34-overlay, html.s34-feed-open .s34-cmenu { z-index: 2147483200 !important; }
    `;
    { const st = document.createElement('style'); st.id = 's34-phone-feed'; st.textContent = FEED_CSS; (document.head || document.documentElement).appendChild(st); }
    onReady(() => setTimeout(() => { try { setupPhoneFeed(); } catch (e) { console.warn('[steamy34] Feed:', e); } }, 60));
