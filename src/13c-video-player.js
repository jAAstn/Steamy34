    // =====================================================================
    //  2c. VIDEO CONTROLS IN STEAMY'S LOOK (3.19, #19)
    //  The popup's videos and the post page's (instead of Fluid Player's bar):
    //  play, a seek bar (with what's loaded), time, volume, speed, loop and
    //  full screen. The bar fades while a video plays and you don't move the
    //  mouse. Keys: Space or K play / pause, J and . jump 5 s back / on.
    //  Settings → Popup & post page → Video controls: steamy34's or the
    //  browser's own.
    // =====================================================================

    const VP_SVG = {
        play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>',
        pause: '<rect x="6.5" y="5" width="3.8" height="14" rx="1" fill="currentColor" stroke="none"/><rect x="13.7" y="5" width="3.8" height="14" rx="1" fill="currentColor" stroke="none"/>',
        vol: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="none"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a7.5 7.5 0 0 1 0 11"/>',
        mute: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="none"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
        loop: '<path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12"/><path d="M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/>',
        full: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
        unfull: '<path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>'
    };
    const vpIcon = k => '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + VP_SVG[k] + '</svg>';
    const VP_RATES = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2];

    function vpTime(s) {
        if (!isFinite(s) || s < 0) s = 0;
        s = Math.floor(s);
        const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, sec = s % 60;
        return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(sec).padStart(2, '0');
    }

    const useSteamyControls = () => CONFIG.videoControls !== 'browser';

    // host: the element the bar sits in (it is positioned over the video's box)
    function attachVideoControls(video, host) {
        if (!video || !host || video._s34Vp) return video && video._s34Vp;
        if (!useSteamyControls()) { video.controls = true; return null; }
        video.controls = false;
        document.documentElement.classList.add('s34-vp-on');
        if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
        host.classList.add('s34-vp-host');

        const bar = document.createElement('div');
        bar.className = 's34-vp';
        bar.innerHTML = `
            <div class="s34-vp-seek" role="slider" tabindex="0" aria-label="Seek" aria-valuemin="0">
                <div class="s34-vp-track"><div class="s34-vp-buf"></div><div class="s34-vp-done"></div></div>
                <div class="s34-vp-knob"></div>
                <div class="s34-vp-tip"></div>
            </div>
            <div class="s34-vp-row">
                <span class="s34-vp-btn s34-vp-play" role="button" tabindex="0"></span>
                <span class="s34-vp-vol">
                    <span class="s34-vp-btn s34-vp-mute" role="button" tabindex="0"></span>
                    <input type="range" class="s34-vp-volrange" min="0" max="1" step="0.02" aria-label="Volume">
                </span>
                <span class="s34-vp-time">0:00 / 0:00</span>
                <span class="s34-vp-gap"></span>
                <span class="s34-vp-btn s34-vp-rate" role="button" tabindex="0" title="Speed – click: faster, Shift + click: slower"></span>
                <span class="s34-vp-btn s34-vp-loop" role="button" tabindex="0"></span>
                <span class="s34-vp-btn s34-vp-full" role="button" tabindex="0"></span>
            </div>`;
        const big = document.createElement('span');
        big.className = 's34-vp-big';
        big.setAttribute('aria-hidden', 'true');
        big.innerHTML = vpIcon('play');
        host.appendChild(big);
        host.appendChild(bar);
        const $ = s => bar.querySelector(s);
        const seek = $('.s34-vp-seek'), buf = $('.s34-vp-buf'), done = $('.s34-vp-done'), knob = $('.s34-vp-knob'), tip = $('.s34-vp-tip');
        const playBtn = $('.s34-vp-play'), muteBtn = $('.s34-vp-mute'), volRange = $('.s34-vp-volrange');
        const timeEl = $('.s34-vp-time'), rateBtn = $('.s34-vp-rate'), loopBtn = $('.s34-vp-loop'), fullBtn = $('.s34-vp-full');

        // ---- sits on the video's box (the video is fitted inside its host) ----
        function place() {
            if (!bar.isConnected) { if (video._s34Vp) video._s34Vp.destroy(); return; }
            const h = host.getBoundingClientRect(), v = video.getBoundingClientRect();
            let { left, top, width, height } = { left: v.left - h.left, top: v.top - h.top, width: v.width, height: v.height };
            // the picture inside the video box (object-fit: contain)
            const vw = video.videoWidth, vh = video.videoHeight;
            if (vw && vh && width && height) {
                const s = Math.min(width / vw, height / vh);
                const pw = vw * s, ph = vh * s;
                left += (width - pw) / 2; top += (height - ph) / 2; width = pw; height = ph;
            }
            left += host.scrollLeft; top += host.scrollTop;
            Object.assign(bar.style, { left: left + 'px', top: (top + height) + 'px', width: Math.max(0, width) + 'px' });
            Object.assign(big.style, { left: (left + width / 2) + 'px', top: (top + height / 2) + 'px' });
            bar.classList.toggle('s34-vp-narrow', width < 380);
        }
        let ro = null;
        try { ro = new ResizeObserver(place); ro.observe(video); ro.observe(host); } catch (e) {}
        window.addEventListener('resize', place);

        // ---- state → bar ----
        function showPlay() {
            const p = video.paused || video.ended;
            playBtn.innerHTML = vpIcon(p ? 'play' : 'pause');
            playBtn.title = (p ? 'Play' : 'Pause') + ' (Space or K)';
            host.classList.toggle('s34-vp-paused', p);
        }
        function showTime() {
            const d = video.duration, t = video.currentTime;
            const f = isFinite(d) && d > 0 ? Math.min(1, t / d) : 0;
            done.style.width = (f * 100) + '%';
            knob.style.left = (f * 100) + '%';
            timeEl.textContent = vpTime(t) + ' / ' + vpTime(d);
            seek.setAttribute('aria-valuemax', String(Math.floor(d || 0)));
            seek.setAttribute('aria-valuenow', String(Math.floor(t || 0)));
            let b = 0;
            try { for (let i = 0; i < video.buffered.length; i++) if (video.buffered.start(i) <= t + 0.5) b = Math.max(b, video.buffered.end(i)); } catch (e) {}
            buf.style.width = (isFinite(d) && d > 0 ? Math.min(100, b / d * 100) : 0) + '%';
        }
        function showVol() {
            const m = video.muted || video.volume === 0;
            muteBtn.innerHTML = vpIcon(m ? 'mute' : 'vol');
            muteBtn.title = m ? 'Sound on' : 'Mute';
            volRange.value = String(video.muted ? 0 : video.volume);
            volRange.style.setProperty('--s34-vp-v', (video.muted ? 0 : video.volume) * 100 + '%');
        }
        function showRate() { rateBtn.textContent = (video.playbackRate || 1) + '×'; rateBtn.classList.toggle('s34-on', video.playbackRate !== 1); }
        function showLoop() {
            loopBtn.innerHTML = vpIcon('loop');
            loopBtn.classList.toggle('s34-on', video.loop);
            loopBtn.title = video.loop ? 'Loop: on' : 'Loop: off';
        }
        function isFull() { return document.fullscreenElement === host; }
        function showFull() { fullBtn.innerHTML = vpIcon(isFull() ? 'unfull' : 'full'); fullBtn.title = isFull() ? 'Leave full screen' : 'Full screen (double click)'; }
        ['play', 'pause', 'ended'].forEach(ev => video.addEventListener(ev, () => { showPlay(); wake(); }));
        ['timeupdate', 'durationchange', 'progress', 'loadedmetadata', 'seeked'].forEach(ev => video.addEventListener(ev, showTime));
        video.addEventListener('loadedmetadata', place);
        video.addEventListener('volumechange', showVol);
        video.addEventListener('ratechange', showRate);
        const onFullChange = () => { showFull(); place(); };
        document.addEventListener('fullscreenchange', onFullChange); // (taken off in destroy - 3.28.3, Fable FC25)

        // ---- actions ----
        function togglePlay() { if (video.paused || video.ended) { const p = video.play(); if (p && p.catch) p.catch(() => {}); } else video.pause(); }
        function jump(s) { if (isFinite(video.duration)) video.currentTime = Math.min(Math.max(0, video.currentTime + s), video.duration); wake(); }
        const act = (el, fn) => {
            el.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); fn(e); wake(); });
            el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); fn(e); } });
        };
        act(playBtn, togglePlay);
        act(muteBtn, () => { if (video.muted || video.volume === 0) { video.muted = false; if (video.volume === 0) video.volume = 0.5; } else video.muted = true; });
        volRange.addEventListener('input', () => { const v = parseFloat(volRange.value); video.volume = v; video.muted = v === 0; });
        act(rateBtn, e => {
            const i = VP_RATES.indexOf(video.playbackRate);
            const n = VP_RATES[Math.min(VP_RATES.length - 1, Math.max(0, (i < 0 ? 3 : i) + (e.shiftKey ? -1 : 1)))];
            const next = n === video.playbackRate && !e.shiftKey ? VP_RATES[0] : n; // after 2×: back to the slowest
            video.playbackRate = next; video.defaultPlaybackRate = next;
            try { setVideoPrefs({ rate: next }); } catch (x) {}
        });
        act(loopBtn, () => { video.loop = !video.loop; try { setVideoPrefs({ loop: video.loop }); } catch (x) {} showLoop(); });
        act(fullBtn, toggleFull);
        function toggleFull() {
            if (isFull()) { document.exitFullscreen().catch(() => {}); return; }
            if (host.requestFullscreen) host.requestFullscreen().catch(() => {});
        }

        // seek bar: click / drag, a time above the mouse
        const fracAt = x => { const r = seek.getBoundingClientRect(); return Math.min(1, Math.max(0, (x - r.left) / Math.max(1, r.width))); };
        let dragging = false, wasPlaying = false;
        seek.addEventListener('pointerdown', e => {
            if (e.button !== 0 || !isFinite(video.duration)) return;
            e.preventDefault(); e.stopPropagation();
            dragging = true; wasPlaying = !video.paused;
            try { seek.setPointerCapture(e.pointerId); } catch (x) {}
            video.currentTime = fracAt(e.clientX) * video.duration;
            seek.classList.add('s34-vp-dragging');
        });
        seek.addEventListener('pointermove', e => {
            const f = fracAt(e.clientX);
            tip.textContent = vpTime(f * (video.duration || 0));
            tip.style.left = (f * 100) + '%';
            if (dragging) { video.currentTime = f * video.duration; showTime(); }
        });
        const endDrag = () => { if (!dragging) return; dragging = false; seek.classList.remove('s34-vp-dragging'); if (wasPlaying && video.paused) video.play().catch(() => {}); };
        seek.addEventListener('pointerup', endDrag);
        seek.addEventListener('pointercancel', endDrag);
        seek.addEventListener('keydown', e => {
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); jump(e.key === 'ArrowLeft' ? -5 : 5); }
        });
        bar.addEventListener('click', e => e.stopPropagation());
        bar.addEventListener('mousedown', e => e.stopPropagation());
        bar.addEventListener('dblclick', e => e.stopPropagation());

        // a click on the video: play / pause (a tap on a phone first shows the bar)
        let lastPointer = 'mouse';
        video.addEventListener('pointerdown', e => { lastPointer = e.pointerType; });
        video.addEventListener('click', e => {
            if (besideMedia(e)) return; // ((3.19) beside the video in the popup: that closes it)
            if (lastPointer === 'touch' && host.classList.contains('s34-vp-idle')) { wake(); return; }
            // (Fluid Player on post pages plays / pauses on a click itself - then we don't)
            const before = video.paused;
            setTimeout(() => { if (video.paused === before) togglePlay(); wake(); }, 60);
        });
        video.addEventListener('dblclick', e => { e.preventDefault(); toggleFull(); });

        // ---- the bar fades while playing and the mouse rests ----
        let idleTimer = 0;
        function wake() {
            host.classList.remove('s34-vp-idle');
            clearTimeout(idleTimer);
            idleTimer = setTimeout(() => {
                if (!video.paused && !dragging && !bar.matches(':hover') && !bar.contains(document.activeElement)) host.classList.add('s34-vp-idle');
            }, 2200);
        }
        host.addEventListener('pointermove', wake);
        host.addEventListener('pointerleave', () => { if (!video.paused) { clearTimeout(idleTimer); idleTimer = setTimeout(() => host.classList.add('s34-vp-idle'), 600); } });

        showPlay(); showTime(); showVol(); showRate(); showLoop(); showFull(); place(); wake();
        const ctl = { video, host, bar, place, togglePlay, jump,
            destroy() { try { ro && ro.disconnect(); } catch (e) {} window.removeEventListener('resize', place); document.removeEventListener('fullscreenchange', onFullChange); bar.remove(); big.remove(); host.classList.remove('s34-vp-host', 's34-vp-idle', 's34-vp-paused'); } };
        video._s34Vp = ctl;
        setTimeout(place, 50); setTimeout(place, 400);
        return ctl;
    }

    // The keys: for the popup's video when it's open, else the post page's
    function activeVideoControls() {
        const pv = document.querySelector('.s34-pv-overlay video.s34-pv-media');
        if (document.documentElement.classList.contains('s34-pv-open')) return pv && pv._s34Vp || null;
        const v = document.querySelector('#gelcomVideoPlayer, #content video');
        return v && v._s34Vp || null;
    }
    document.addEventListener('keydown', e => {
        if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
        const t = e.target;
        if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
        if (t && t.closest && t.closest('.s34-vp') && (e.key === ' ' || e.key === 'Enter')) return; // the bar's own buttons
        if (e.code !== 'Space' && e.code !== 'KeyK' && e.code !== 'KeyJ' && e.code !== 'Period') return;
        if ([CONFIG.downloadKey, CONFIG.favKey, CONFIG.collectKey, CONFIG.theaterKey, CONFIG.followKey, CONFIG.markViewedKey, CONFIG.markDlKey].includes(e.code)) return; // your own keys win
        const c = activeVideoControls();
        if (!c) return;
        e.preventDefault();
        e.stopPropagation();
        if (e.code === 'Space' || e.code === 'KeyK') c.togglePlay();
        else c.jump(e.code === 'KeyJ' ? -5 : 5);
    }, true);

    // Post page: Fluid Player's bar → ours (Fluid stays for everything else)
    function setupPostVideoControls() {
        if (!useSteamyControls()) return;
        const video = document.querySelector('#gelcomVideoPlayer, #content video');
        if (!video || video.tagName !== 'VIDEO') return;
        const go = () => {
            const host = video.closest('.fluid_video_wrapper') || video.parentElement;
            if (host.classList.contains('fluid_video_wrapper')) host.classList.add('s34-vp-fluid');
            attachVideoControls(video, host);
        };
        // Fluid Player builds its wrapper right after the page loads
        if (video.closest('.fluid_video_wrapper') || !document.querySelector('script[src*="fluidplayer"]')) go();
        else { let n = 0; const t = setInterval(() => { if (video.closest('.fluid_video_wrapper') || ++n > 20) { clearInterval(t); go(); } }, 150); }
    }
