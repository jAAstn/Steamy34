    // ======================================================================
    //  (3.28, F19 + F20 + F21 from Marie) Compare two posts
    //  - Slider: both on top of each other, a handle to drag across - left of
    //    it the first post, right of it the second. Or side by side.
    //  - Videos play together (one time bar for both); the sound comes from
    //    one of them, your pick.
    //  - Sound waveforms: both videos' sound as two lines, and where they
    //    differ (another voice actor, other music …). Loads the whole video
    //    files once, only when you ask.
    //  - Your answer, which teaches the look-alike check (23j): same picture /
    //    alternative version / not a look-alike.
    //  Opened from "View look-alikes" (⇆ Compare on a card).
    // ======================================================================
    // (3.28.3, a Fable cleanup) two whole videos are held in memory for the waveforms:
    // phones get a lower limit, so a big pair can't crash the tab
    const LA_CMP_MAX_MB = isPhoneLayout() ? 60 : 200;

    function openCompare(a, b) {
        a = String(a); b = String(b);
        document.querySelectorAll('.s34-cmp-overlay').forEach(o => o.remove());
        const w = openWindow({ cls: 's34-cmp-overlay', icon: LA_ICON, title: 'Compare', width: 1180 });
        w.setSub('#' + a + '  ⇆  #' + b);
        const st = { a, b, mode: 'slider', at: 50, media: {}, vids: [], sound: 'a', raf: 0, waves: null, closed: false };
        // the window underneath waits (Esc closes this one first)
        const under = Array.from(document.querySelectorAll('.s34-la-overlay')).filter(o => o !== w.overlay && !o.classList.contains('s34-under-popup'));
        under.forEach(o => o.classList.add('s34-under-popup'));
        w.onClose = () => { st.closed = true; cancelAnimationFrame(st.raf); st.vids.forEach(v => { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {} }); under.forEach(o => o.classList.remove('s34-under-popup')); };

        const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
        const btn = (cls, text, fn) => { const x = el('button', 's34-cmp-btn ' + (cls || ''), text); x.type = 'button'; x.addEventListener('click', fn); return x; };

        // the bar on top
        const bar = el('div', 's34-cmp-bar');
        const modeSlider = btn('s34-on', '◧ Slider', () => setMode('slider')), modeSide = btn('', '◫ Side by side', () => setMode('side'));
        const swap = btn('', '⇄ Swap', () => { w.close(); openCompare(b, a); });
        const play = btn('s34-cmp-play', '▶', () => { const m = st.vids[0]; if (!m) return; if (m.paused) st.vids.forEach(v => v.play().catch(() => {})); else st.vids.forEach(v => v.pause()); });
        const sound = btn('s34-cmp-sound', '🔇', () => { st.sound = st.sound === 'a' ? 'b' : st.sound === 'b' ? 'off' : 'a'; applySound(); });
        const waveBtn = btn('s34-cmp-wavebtn', '〰 Sound waveforms', () => loadWaves());
        bar.append(modeSlider, modeSide, swap, el('span', 's34-cmp-gap'), play, sound, waveBtn);

        const stage = el('div', 's34-cmp-stage s34-cmp-slider');
        const paneA = el('div', 's34-cmp-pane s34-cmp-a'), paneB = el('div', 's34-cmp-pane s34-cmp-b');
        const tagA = el('span', 's34-cmp-tag s34-cmp-tag-a', '#' + a), tagB = el('span', 's34-cmp-tag s34-cmp-tag-b', '#' + b);
        const handle = el('div', 's34-cmp-handle'); handle.appendChild(el('b', '', '⇆'));
        stage.append(paneA, paneB, tagA, tagB, handle);
        const loading = el('div', 's34-cmp-loading', 'Loading both…');
        stage.appendChild(loading);

        const time = el('div', 's34-cmp-time');
        const track = el('div', 's34-cmp-track'); track.appendChild(el('i'));
        const clock = el('span', 's34-cmp-clock', '');
        time.append(track, clock);

        const waves = el('div', 's34-cmp-waves');
        const facts = el('div', 's34-cmp-facts');

        // your answer
        const ans = el('div', 's34-cmp-answer');
        ans.appendChild(el('span', 's34-cmp-q', 'These two are…'));
        const mark = (same, note) => { laMarkPair(a, b, same); if (same === false && note === 'not') laMarkNotSame(a, b); showToast(note === 'same' ? 'Noted: the same picture.' : note === 'not' ? 'Noted: not a look-alike.' : 'Noted: an alternative version – not marked as the same any more.'); if (typeof laRepaint === 'function') laRepaint(); refreshAnswer(); document.querySelectorAll('.s34-la-of-overlay').forEach(o => o.dispatchEvent(new CustomEvent('s34-la-redo'))); };
        const aSame = btn('', '✓ The same picture', () => mark(true, 'same'));
        const aVer = btn('', '◐ Alternative version', () => mark(false, 'version'));
        const aNot = btn('', '✕ Not a look-alike', () => mark(false, 'not'));
        ans.append(aSame, aVer, aNot);
        function refreshAnswer() {
            const key = laPairKey(a, b), u = laUserLoad()[key], not = laNotLoad()[key];
            aSame.classList.toggle('s34-on', u === 1);
            aVer.classList.toggle('s34-on', u === 0 && !not);
            aNot.classList.toggle('s34-on', !!not);
        }
        refreshAnswer();

        w.body.append(bar, stage, time, waves, facts, ans);

        function setMode(m) {
            st.mode = m;
            stage.classList.toggle('s34-cmp-slider', m === 'slider');
            stage.classList.toggle('s34-cmp-side', m === 'side');
            modeSlider.classList.toggle('s34-on', m === 'slider');
            modeSide.classList.toggle('s34-on', m === 'side');
            place();
        }
        function place() {
            paneB.style.clipPath = st.mode === 'slider' ? `inset(0 0 0 ${st.at}%)` : '';
            handle.style.left = st.at + '%';
        }
        place();
        // drag anywhere on the picture to move the handle
        let drag = false;
        const moveTo = e => { const r = stage.getBoundingClientRect(); st.at = Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100)); place(); };
        stage.addEventListener('pointerdown', e => { if (st.mode !== 'slider') return; drag = true; try { stage.setPointerCapture(e.pointerId); } catch (x) {} moveTo(e); e.preventDefault(); });
        stage.addEventListener('pointermove', e => { if (drag) moveTo(e); });
        ['pointerup', 'pointercancel'].forEach(n => stage.addEventListener(n, () => { drag = false; }));
        stage.addEventListener('contextmenu', e => e.preventDefault());

        // the two posts
        Promise.all([a, b].map(id => getPostMedia(postPageUrl(id), 'popup').catch(() => null))).then(([ma, mb]) => {
            if (st.closed) return;
            loading.remove();
            st.media = { a: ma, b: mb };
            [[paneA, ma, a], [paneB, mb, b]].forEach(([pane, m, id]) => {
                if (!m || !(m.video || m.image)) { pane.appendChild(el('div', 's34-cmp-none', '#' + id + ' didn\'t load')); return; }
                if (m.video) {
                    const v = document.createElement('video');
                    v.src = m.video; v.loop = true; v.muted = true; v.playsInline = true; v.preload = 'auto';
                    v.disablePictureInPicture = true;
                    v.setAttribute('controlsList', 'nodownload nofullscreen noremoteplayback');
                    pane.appendChild(v);
                    st.vids.push(v);
                    v.addEventListener('loadedmetadata', () => fitStage());
                } else {
                    const p = el('div', 's34-cmp-pic');
                    p.style.backgroundImage = 'url("' + m.image.replace(/"/g, '%22') + '")';
                    pane.appendChild(p);
                    const probe = new Image(); probe.onload = () => { pane.dataset.w = probe.naturalWidth; pane.dataset.h = probe.naturalHeight; fitStage(); }; probe.src = m.image;
                }
            });
            const hasVid = st.vids.length > 0;
            w.overlay.classList.toggle('s34-cmp-hasvid', hasVid);
            if (hasVid) { applySound(); st.vids.forEach(v => v.play().catch(() => {})); tick(); }
            fitStage();
        });
        // the stage takes the first post's shape (the second is fitted into it)
        function fitStage() {
            const m = paneA.querySelector('video'), wa = m ? m.videoWidth : +paneA.dataset.w, ha = m ? m.videoHeight : +paneA.dataset.h;
            if (wa && ha) { const r = (st.mode === 'side' ? 2 : 1) * wa / ha; stage.style.aspectRatio = String(r); stage.style.width = `min(100%, calc((100vh - 300px) * ${r.toFixed(4)}))`; }
            const mb = paneB.querySelector('video'), wb = mb ? mb.videoWidth : +paneB.dataset.w, hb = mb ? mb.videoHeight : +paneB.dataset.h;
            facts.textContent = wa && wb ? (Math.abs(wa / ha - wb / hb) > 0.02 ? `Different shapes (${wa}×${ha} and ${wb}×${hb}) – both are fitted into the same box.` : `${wa}×${ha} and ${wb}×${hb}`) : '';
        }
        modeSide.addEventListener('click', fitStage);
        modeSlider.addEventListener('click', fitStage);

        function applySound() {
            const [va, vb] = [paneA.querySelector('video'), paneB.querySelector('video')];
            if (va) va.muted = st.sound !== 'a';
            if (vb) vb.muted = st.sound !== 'b';
            sound.textContent = st.sound === 'off' ? '🔇 Sound off' : '🔊 Sound: #' + (st.sound === 'a' ? a : b);
        }
        // one clock for both: the second follows the first
        function tick() {
            if (st.closed) return;
            const [va, vb] = [paneA.querySelector('video'), paneB.querySelector('video')];
            const lead = va || vb;
            if (va && vb && !va.paused && Math.abs(vb.currentTime - va.currentTime) > 0.12 && vb.duration > va.currentTime) vb.currentTime = va.currentTime;
            if (lead && lead.duration) {
                track.firstChild.style.width = (lead.currentTime / lead.duration * 100) + '%';
                clock.textContent = (videoLengthText(lead.currentTime) || '0:00') + ' / ' + videoLengthText(lead.duration);
                play.textContent = lead.paused ? '▶' : '⏸';
                if (st.waves) st.waves.forEach(c => c.mark(lead.currentTime / lead.duration));
            }
            st.raf = requestAnimationFrame(tick);
        }
        const seek = f => st.vids.forEach(v => { if (v.duration) v.currentTime = Math.max(0, Math.min(v.duration - 0.05, f * (st.vids[0].duration || v.duration))); });
        track.addEventListener('pointerdown', e => { const r = track.getBoundingClientRect(); seek((e.clientX - r.left) / r.width); });

        // ---- F20: the sound, as waveforms ----
        async function loadWaves() {
            const ids = [['a', a], ['b', b]].filter(([k]) => st.media[k] && st.media[k].video);
            if (!ids.length) { showToast('Only videos have sound.'); return; }
            waveBtn.disabled = true;
            waves.replaceChildren();
            const rows = ids.map(([k, id]) => { const r = el('div', 's34-cmp-wrow s34-cmp-w' + k); r.append(el('span', 's34-cmp-wlab', '#' + id), el('span', 's34-cmp-wnote', 'loading the sound…')); waves.appendChild(r); return { k, id, r }; });
            const peaks = await Promise.all(rows.map(async row => {
                const note = row.r.querySelector('.s34-cmp-wnote');
                const buf = await cmpFetchAll(st.media[row.k].video, n => { note.textContent = 'loading the sound… ' + (n / 1048576).toFixed(1) + ' MB'; });
                if (st.closed) return null;
                if (!buf) { note.textContent = buf === false ? `too big (over ${LA_CMP_MAX_MB} MB)` : 'didn\'t load'; return null; }
                note.textContent = 'reading the sound…';
                const p = await cmpPeaks(buf, 900);
                if (!p) { note.textContent = 'no sound in this video'; return null; }
                note.remove();
                return p;
            }));
            if (st.closed) return;
            st.waves = [];
            rows.forEach((row, i) => { if (peaks[i]) st.waves.push(cmpDraw(row.r, peaks[i], row.k === 'a' ? '#ff5f8f' : '#6fb7ff', f => seek(f))); });
            if (peaks[0] && peaks[1]) {
                // where they differ: the louder the bar, the more they differ there
                const diff = peaks[0].map((v, i) => Math.abs(v - (peaks[1][i] || 0)));
                const r = el('div', 's34-cmp-wrow s34-cmp-wdiff'); r.appendChild(el('span', 's34-cmp-wlab', 'Difference'));
                waves.appendChild(r);
                st.waves.push(cmpDraw(r, diff, '#ffb347', f => seek(f)));
                const avg = diff.reduce((s, v) => s + v, 0) / diff.length;
                r.appendChild(el('span', 's34-cmp-wsum', avg < 0.04 ? 'about the same sound' : avg < 0.12 ? 'a bit different' : 'clearly different sound'));
            }
            waveBtn.disabled = false;
        }
        return w;
    }

    // A whole video file (for its sound), with how much came so far
    function cmpFetchAll(url, onProgress) {
        return new Promise(resolve => {
            let req = null, done = false;
            const end = r => { if (!done) { done = true; resolve(r); } };
            try {
                req = GM_xmlhttpRequest({
                    method: 'GET', url, responseType: 'arraybuffer', timeout: 180000,
                    headers: { Referer: location.origin + '/' },
                    onprogress: e => { if (!e) return; if (e.loaded > LA_CMP_MAX_MB * 1048576) { try { req && req.abort && req.abort(); } catch (x) {} end(false); return; } try { onProgress(e.loaded); } catch (x) {} },
                    onload: async r => {
                        try {
                            let buf = r.response;
                            if (buf instanceof Blob) buf = await buf.arrayBuffer();
                            end(r.status >= 200 && r.status < 300 && buf instanceof ArrayBuffer && buf.byteLength > 64 ? buf : null);
                        } catch (e) { end(null); }
                    },
                    onerror: () => end(null), ontimeout: () => end(null), onabort: () => end(null)
                });
            } catch (e) { end(null); }
        });
    }
    // The sound → n loudness values (0 … 1)
    async function cmpPeaks(buf, n) {
        let ctx;
        try {
            ctx = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 44100, 44100);
            const audio = await ctx.decodeAudioData(buf.slice(0));
            const chans = [];
            for (let c = 0; c < audio.numberOfChannels; c++) chans.push(audio.getChannelData(c));
            const len = audio.length, step = Math.max(1, Math.floor(len / n)), out = new Array(n).fill(0);
            let top = 0;
            for (let i = 0; i < n; i++) {
                let m = 0;
                const from = i * step, to = Math.min(len, from + step);
                for (let j = from; j < to; j += 4) for (const ch of chans) { const v = Math.abs(ch[j]); if (v > m) m = v; }
                out[i] = m; if (m > top) top = m;
            }
            if (top < 0.002) return null;
            return out.map(v => v / top);
        } catch (e) { return null; }
    }
    // One waveform row; click to jump; .mark(f) moves the line that shows where you are
    function cmpDraw(row, peaks, colour, onSeek) {
        const c = document.createElement('canvas');
        c.className = 's34-cmp-wave';
        row.appendChild(c);
        const draw = at => {
            const W = c.clientWidth || 800, H = c.clientHeight || 54, dpr = window.devicePixelRatio || 1;
            if (c.width !== Math.round(W * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
            const g = c.getContext('2d');
            g.setTransform(dpr, 0, 0, dpr, 0, 0);
            g.clearRect(0, 0, W, H);
            const bw = W / peaks.length;
            for (let i = 0; i < peaks.length; i++) {
                const h = Math.max(1, peaks[i] * (H - 4));
                g.fillStyle = (i / peaks.length) <= at ? colour : colour + '66';
                g.fillRect(i * bw, (H - h) / 2, Math.max(1, bw - 0.4), h);
            }
            g.fillStyle = '#fff';
            g.fillRect(Math.round(at * W), 0, 1.5, H);
        };
        let last = -1;
        draw(0);
        c.addEventListener('pointerdown', e => { const r = c.getBoundingClientRect(); onSeek((e.clientX - r.left) / r.width); });
        return { mark: f => { if (Math.abs(f - last) < 0.002) return; last = f; draw(f); } };
    }

    const LA_CMP_CSS = `
        .s34-cmp-overlay .s34-win { max-height: calc(100vh - 24px); }
        .s34-cmp-bar { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-bottom: 10px; }
        .s34-cmp-gap { flex: 1; }
        .s34-cmp-btn { all: unset; cursor: pointer; padding: 6px 12px; border-radius: 99px; font: 600 13px system-ui, sans-serif; color: #dcdce2 !important; background: rgba(255,255,255,.08) !important; }
        .s34-cmp-btn:hover { background: rgba(255,255,255,.15) !important; }
        .s34-cmp-btn.s34-on { color: #fff !important; background: #ff5f8f !important; }
        .s34-cmp-btn[disabled] { opacity: .5; pointer-events: none; }
        .s34-cmp-play, .s34-cmp-sound, .s34-cmp-wavebtn { display: none; }
        .s34-cmp-hasvid .s34-cmp-play, .s34-cmp-hasvid .s34-cmp-sound, .s34-cmp-hasvid .s34-cmp-wavebtn { display: inline-block; }
        .s34-cmp-stage { position: relative; width: min(100%, calc((100vh - 300px) * 1.7778)); aspect-ratio: 16 / 9; margin: 0 auto; background: #000 !important; border-radius: 10px; overflow: hidden;
            touch-action: none; -webkit-user-select: none; user-select: none; }
        .s34-cmp-pane { position: absolute; inset: 0; }
        .s34-cmp-pane video, .s34-cmp-pic { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; background: center / contain no-repeat; }
        .s34-cmp-slider { cursor: ew-resize; }
        .s34-cmp-side .s34-cmp-a { right: 50%; } .s34-cmp-side .s34-cmp-b { left: 50%; }
        .s34-cmp-side .s34-cmp-handle { display: none; }
        .s34-cmp-handle { position: absolute; top: 0; bottom: 0; width: 2px; margin-left: -1px; background: #fff !important; box-shadow: 0 0 8px rgba(0,0,0,.6); pointer-events: none; }
        .s34-cmp-handle b { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 34px; height: 34px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
            font: 700 15px system-ui, sans-serif; color: #111 !important; background: #fff !important; box-shadow: 0 2px 10px rgba(0,0,0,.5); }
        .s34-cmp-tag { position: absolute; top: 8px; padding: 3px 9px; border-radius: 99px; font: 700 12px system-ui, sans-serif; color: #fff !important; pointer-events: none; }
        .s34-cmp-tag-a { left: 8px; background: rgba(255,95,143,.9) !important; } .s34-cmp-tag-b { right: 8px; background: rgba(60,140,255,.9) !important; }
        .s34-cmp-loading, .s34-cmp-none { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font: 600 14px system-ui, sans-serif; color: #aaa !important; }
        .s34-cmp-time { display: none; align-items: center; gap: 10px; margin-top: 8px; }
        .s34-cmp-hasvid .s34-cmp-time { display: flex; }
        .s34-cmp-track { flex: 1; height: 6px; border-radius: 6px; background: rgba(255,255,255,.15) !important; cursor: pointer; position: relative; }
        .s34-cmp-track i { position: absolute; left: 0; top: 0; bottom: 0; width: 0; border-radius: 6px; background: #ff5f8f !important; }
        .s34-cmp-clock { font: 600 12px system-ui, sans-serif; color: #aaa !important; min-width: 84px; text-align: right; }
        .s34-cmp-waves:not(:empty) { margin-top: 10px; display: flex; flex-direction: column; gap: 6px; }
        .s34-cmp-wrow { display: flex; align-items: center; gap: 10px; }
        .s34-cmp-wlab { width: 92px; flex: none; font: 700 12px system-ui, sans-serif; color: #c8c8d0 !important; }
        .s34-cmp-wa .s34-cmp-wlab { color: #ff8fae !important; } .s34-cmp-wb .s34-cmp-wlab { color: #8ec3ff !important; } .s34-cmp-wdiff .s34-cmp-wlab { color: #ffc77a !important; }
        .s34-cmp-wnote, .s34-cmp-wsum { font: 500 12px system-ui, sans-serif; color: #9a9aa6 !important; white-space: nowrap; }
        .s34-cmp-wave { flex: 1; height: 54px; min-width: 0; cursor: pointer; }
        .s34-cmp-facts { margin-top: 8px; font: 500 12.5px system-ui, sans-serif; color: #9a9aa6 !important; }
        .s34-cmp-answer { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-top: 12px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,.08); }
        .s34-cmp-q { font: 600 13px system-ui, sans-serif; color: #c8c8d0 !important; margin-right: 4px; }
        html.s34-sfw .s34-cmp-pane { filter: blur(24px); }
    `;
    if (location.hostname === 'localhost') window.__s34Peaks = cmpPeaks; // (for the checks only)
    { const s = document.createElement('style'); s.id = 's34-compare'; s.textContent = LA_CMP_CSS; (document.head || document.documentElement).appendChild(s); }
