    // ======================================================================
    //  (3.28, Discord: a wish and a bug) Videos: their length on thumbnails,
    //  and look-alikes that work for videos too
    //  - rule34's thumbnail of a video is one frame it picked, so two uploads
    //    of the same video (or a still from it) rarely share it - look-alikes
    //    never found videos.
    //  - steamy34 now reads the start of the video file itself: one request
    //    for a part of it, never the whole video. The length comes from the
    //    file's header; with "Find look-alikes" on, a few frames from the
    //    first seconds get a fingerprint too, and a match on any of them counts.
    //  - Only videos that are on screen, one at a time, once per video (kept
    //    on this device). Setting videoLength: 'always' | 'hover' | 'off'.
    // ======================================================================
    const VP_KEY = 'steamy34_videoinfo';   // { id: { d: seconds, f: ['hex', …], t: when, x: 1 = couldn't read } }
    const VP_LIMIT = 20000;
    const VP_HEAD = 384 * 1024;            // enough for the header (length) of most videos
    const VP_FRAMES = 3 * 1024 * 1024;     // a few seconds of video, for the frames
    const VP_TIMES = [0.5, 1.5, 3, 5, 8, 12, 18, 25]; // seconds from the start (the same in every upload of a video)
    let vpData = null, vpSaveTimer = null;
    function vpLoad() {
        if (!vpData) { try { const v = GM_getValue(VP_KEY, {}); vpData = v && typeof v === 'object' ? v : {}; } catch (e) { vpData = {}; } }
        return vpData;
    }
    function vpSave() {
        clearTimeout(vpSaveTimer);
        vpSaveTimer = setTimeout(() => {
            const d = vpLoad(), ks = Object.keys(d);
            if (ks.length > VP_LIMIT) ks.sort((a, b) => (d[a].t || 0) - (d[b].t || 0)).slice(0, ks.length - VP_LIMIT).forEach(k => delete d[k]);
            try { GM_setValue(VP_KEY, d); } catch (e) {}
        }, 800);
    }
    function videoLengthOf(id) { const v = vpLoad()[String(id)]; return v && v.d > 0 ? v.d : 0; }
    function videoFramesOf(id) { const v = vpLoad()[String(id)]; return v && Array.isArray(v.f) ? v.f : []; }
    function videoLengthText(s) {
        if (!s) return '';
        s = Math.max(1, Math.round(s));
        const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
        return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0');
    }

    // The length in an mp4's header ("mvhd": time scale and duration) - 0 if not in this part
    function mp4Duration(buf) {
        const v = new DataView(buf), n = buf.byteLength;
        for (let i = 4; i + 32 <= n; i++) {
            if (v.getUint8(i) !== 0x6d || v.getUint8(i + 1) !== 0x76 || v.getUint8(i + 2) !== 0x68 || v.getUint8(i + 3) !== 0x64) continue; // "mvhd"
            const s = i + 4, ver = v.getUint8(s);
            let scale, dur;
            if (ver === 1) { if (s + 32 > n) return 0; scale = v.getUint32(s + 20); dur = v.getUint32(s + 24) * 4294967296 + v.getUint32(s + 28); }
            else if (ver === 0) { scale = v.getUint32(s + 12); dur = v.getUint32(s + 16); }
            else continue;
            const sec = scale ? dur / scale : 0;
            if (sec > 0 && sec < 86400) return sec;
        }
        return 0;
    }
    const vpKind = buf => {
        const b = new Uint8Array(buf, 0, Math.min(12, buf.byteLength));
        if (b.length >= 8 && String.fromCharCode(b[4], b[5], b[6], b[7]) === 'ftyp') return 'video/mp4';
        if (b.length >= 4 && b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return 'video/webm';
        return '';
    };

    // A part of a file: range = 'bytes=0-N' (the start) or 'bytes=-N' (the end).
    // Gives up when the server sends far more than asked (it ignored the range).
    function vpGet(url, range, most) {
        return new Promise(resolve => {
            let req = null, done = false;
            const end = r => { if (!done) { done = true; resolve(r); } };
            try {
                req = GM_xmlhttpRequest({
                    method: 'GET', url, responseType: 'arraybuffer', timeout: 25000,
                    headers: { Referer: location.origin + '/', Range: range },
                    onprogress: e => { if (e && e.loaded > most * 1.5) { try { req && req.abort && req.abort(); } catch (x) {} end(null); } },
                    onload: async r => {
                        try {
                            if (!(r.status === 206 || r.status === 200) || !r.response) return end(null);
                            let buf = r.response;
                            if (buf instanceof Blob) buf = await buf.arrayBuffer();
                            if (!(buf instanceof ArrayBuffer) || buf.byteLength < 16) return end(null);
                            const m = /content-range:\s*bytes\s+\d+-\d+\/(\d+)/i.exec(r.responseHeaders || '');
                            end({ buf, total: m ? +m[1] : r.status === 200 ? buf.byteLength : 0, whole: r.status === 200 });
                        } catch (e) { end(null); }
                    },
                    onerror: () => end(null), ontimeout: () => end(null), onabort: () => end(null)
                });
            } catch (e) { end(null); }
        });
    }

    // Fingerprints of a few frames of the part we have (a video element on a
    // blob of it - the page's own canvas may read those)
    async function vpFrames(buf, type, playable) {
        const url = URL.createObjectURL(new Blob([buf], { type }));
        const v = document.createElement('video');
        v.muted = true; v.playsInline = true; v.preload = 'auto';
        const once = (ev, ms) => new Promise(r => {
            const t = setTimeout(() => r(false), ms);
            const ok = () => { clearTimeout(t); v.removeEventListener('error', bad); r(true); };
            const bad = () => { clearTimeout(t); v.removeEventListener(ev, ok); r(false); };
            v.addEventListener(ev, ok, { once: true });
            v.addEventListener('error', bad, { once: true });
        });
        const out = { f: [], ft: [], g: [] };
        try {
            v.src = url;
            if (!(await once('loadeddata', 8000))) return out;
            let until = playable;
            if (!until) { try { const b = v.buffered; until = b.length ? b.end(b.length - 1) : 0; } catch (e) {} }
            if (!until && isFinite(v.duration)) until = v.duration;
            const times = VP_TIMES.filter(t => t < until - 0.05);
            if (!times.length) times.push(0);
            for (const t of times) {
                if (Math.abs(v.currentTime - t) > 0.01) { v.currentTime = t; if (!(await once('seeked', 4000))) break; }
                const h = await laHashBlob(v);
                if (h && h !== '-' && !out.f.includes(h)) { out.f.push(h); out.ft.push(t); out.g.push(await laDetailBlob(v) || ''); }
            }
        } catch (e) {} finally {
            try { v.removeAttribute('src'); v.load(); } catch (e) {}
            URL.revokeObjectURL(url);
        }
        return out;
    }

    // (3.28.3, a Fable cleanup) "Data saver" on (phones, metered connections): only the
    // small start of each video for its length - no frames (3 MB each)
    const vpSaveData = () => { try { return !!(navigator.connection && navigator.connection.saveData); } catch (e) { return false; } };
    // (3.28.3, a Fable cleanup) a video whose frame grids were trimmed away is read again
    const vpGridsGone = id => { try { return !vpDetLoad()[id]; } catch (e) { return false; } };
    // Read one video: its length (and frames when look-alikes are on) - kept
    async function vpProbe(id, img) {
        const known = vpLoad()[id] || {};
        const wantFrames = CONFIG.lookAlikeMarks && (!known.ft || vpGridsGone(id)) && !vpSaveData(); // ((3.28) ft: frames with their moments + colour grids)
        const most = wantFrames ? VP_FRAMES : VP_HEAD;
        let got = null, url = '';
        for (const u of mediaCandidates(img, true)) {
            if (typeof cloudflarePaused === 'function' && cloudflarePaused()) return false;
            const r = await vpGet(u, 'bytes=0-' + (most - 1), most);
            if (r && vpKind(r.buf)) { got = r; url = u; break; }
        }
        const rec = Object.assign({}, known, { t: Date.now() });
        if (!got) { rec.x = 1; vpLoad()[id] = rec; vpSave(); return false; }
        try { rememberMediaHost('video', url); } catch (e) {}
        const type = vpKind(got.buf);
        let d = known.d || mp4Duration(got.buf);
        // the header can sit at the end of the file: read the end too
        if (!d && type === 'video/mp4' && !got.whole) {
            const tail = await vpGet(url, 'bytes=-' + VP_HEAD, VP_HEAD);
            if (tail) d = mp4Duration(tail.buf);
        }
        if (wantFrames) {
            const part = got.whole ? 1 : got.total ? got.buf.byteLength / got.total : 0;
            const playable = d && part ? d * Math.min(1, part) * (part < 1 ? 0.85 : 1) : 0;
            const fr = await vpFrames(got.buf, type, playable);
            rec.f = fr.f; rec.ft = fr.ft;
            vpDetSet(id, fr.g);
        }
        if (d) rec.d = Math.round(d * 10) / 10;
        delete rec.x;
        vpLoad()[id] = rec;
        vpSave();
        return true;
    }

    // ---- The length on the ▶ VID label ----
    function vpPaint(t) {
        const id = String(t._s34Id || thumbPostId(t) || ''), d = videoLengthOf(id);
        const badge = t.querySelector(':scope > .s34-badge.s34-video');
        if (!badge || !d || CONFIG.videoLength === 'off') return;
        let s = badge.querySelector('.s34-vlen');
        if (!s) { s = document.createElement('span'); s.className = 's34-vlen'; badge.appendChild(s); }
        s.textContent = ' ' + videoLengthText(d);
        badge.title = 'Video, ' + videoLengthText(d) + ' long';
    }

    // ---- Which videos to read: the ones on screen, one at a time ----
    const vpQueue = [], vpQueued = new Set();
    let vpBusy = false, vpSeen = null;
    const vpWanted = id => {
        const v = vpLoad()[id];
        if (!v) return true;
        if (v.x) return Date.now() - (v.t || 0) > 7 * 864e5; // couldn't read it: try again in a week
        return (CONFIG.videoLength !== 'off' && !v.d) || (CONFIG.lookAlikeMarks && (!v.ft || vpGridsGone(id)) && !vpSaveData());
    };
    function scanVideoThumbs(thumbs) {
        if (CONFIG.videoLength === 'off' && !CONFIG.lookAlikeMarks) return;
        if (params.get('page') === 'pool') return;
        if (!vpSeen && 'IntersectionObserver' in window) {
            vpSeen = new IntersectionObserver(es => es.forEach(e => {
                if (!e.isIntersecting) return;
                vpSeen.unobserve(e.target);
                const t = e.target, id = String(t._s34Id || thumbPostId(t) || '');
                if (!id || vpQueued.has(id) || !vpWanted(id)) return;
                vpQueued.add(id);
                vpQueue.push(t);
                vpRun();
            }), { rootMargin: '300px 0px' });
        }
        Array.from(thumbs || document.querySelectorAll('.image-list span.thumb')).forEach(t => {
            const img = t.querySelector('img');
            if (!img || !isVideoThumb(img)) return;
            const id = String(t._s34Id || thumbPostId(t) || '');
            if (!id) return;
            vpPaint(t);
            if (vpWanted(id) && vpSeen) vpSeen.observe(t);
        });
    }
    async function vpRun() {
        if (vpBusy) return;
        vpBusy = true;
        try {
            while (vpQueue.length) {
                while (typeof cloudflarePaused === 'function' && cloudflarePaused()) await new Promise(r => setTimeout(r, 3000));
                const t = vpQueue.shift(), img = t.querySelector('img');
                const id = String(t._s34Id || thumbPostId(t) || '');
                if (!img || !id) continue;
                let ok = false;
                try { ok = await vpProbe(id, img); } catch (e) {}
                document.querySelectorAll(`span.thumb#s${id}`).forEach(vpPaint);
                vpPaint(t);
                if (ok && CONFIG.lookAlikeMarks && typeof laRepaintSoon === 'function') laRepaintSoon();
                await new Promise(r => setTimeout(r, 300));
            }
        } finally { vpBusy = false; }
    }

    const VP_CSS = `
        .s34-badge.s34-video .s34-vlen { margin-left: 1px; font-variant-numeric: tabular-nums; }
        html.s34-vlen-hover span.thumb .s34-vlen { display: none; }
        html.s34-vlen-hover span.thumb:hover .s34-vlen { display: inline; }
        @media (hover: none) { html.s34-vlen-hover span.thumb .s34-vlen { display: inline; } }
    `;
    { const st = document.createElement('style'); st.id = 's34-video-probe'; st.textContent = VP_CSS; (document.head || document.documentElement).appendChild(st); }
    if (CONFIG.videoLength === 'hover') document.documentElement.classList.add('s34-vlen-hover');
