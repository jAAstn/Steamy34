    // ======================================================================
    //  (3.28, from the user) Look-alikes: variants aren't the same picture
    //  The fingerprint (23e) is a rough 8 × 8 light / dark pattern, so a futa
    //  version or other clothes - the same drawing, changed in one part - came
    //  out "the same". Two posts that look alike now get a second, finer look:
    //  a 12 × 12 grid of colours. Re-uploads differ nowhere (only compression);
    //  a variant differs clearly in a few spots. Videos: frames taken at the
    //  same moment are compared, most of them decide.
    //  The answer per pair is kept (steamy34_la_var: 1 same, 0 variant).
    // ======================================================================
    const LA_DET_KEY = 'steamy34_la_detail';   // post → colour grid of its thumbnail (only posts that had a look-alike)
    const LA_VAR_KEY = 'steamy34_la_var';      // "a|b" → 1 same picture, 0 a variant
    const VP_DET_KEY = 'steamy34_videodetail'; // video → colour grids of its frames (lined up with its frame times)
    const LA_DET_MAX = 3;                      // grid cells that may differ for "the same picture"
    const laStores = {};
    function laStore(key) {
        if (!laStores[key]) { let v = {}; try { v = GM_getValue(key, {}) || {}; } catch (e) {} laStores[key] = { v: v && typeof v === 'object' ? v : {}, timer: null }; }
        return laStores[key].v;
    }
    function laStoreSave(key, limit) {
        const s = laStores[key];
        if (!s) return;
        clearTimeout(s.timer);
        s.timer = setTimeout(() => {
            const ks = Object.keys(s.v);
            if (ks.length > limit) ks.slice(0, ks.length - limit).forEach(k => delete s.v[k]); // (the oldest first)
            try { GM_setValue(key, s.v); } catch (e) {}
        }, 900);
    }
    const laVarLoad = () => laStore(LA_VAR_KEY);
    const vpDetLoad = () => laStore(VP_DET_KEY);
    function vpDetSet(id, grids) { vpDetLoad()[id] = grids; laStoreSave(VP_DET_KEY, 1500); }

    // A picture (blob) or a video's current frame → 12 × 12 cells, R G B as one hex digit each
    async function laDetailBlob(src) {
        let bmp;
        try { bmp = await createImageBitmap(src); } catch (e) { return null; }
        const c = document.createElement('canvas');
        c.width = 48; c.height = 48;
        const g = c.getContext('2d', { willReadFrequently: true });
        g.imageSmoothingEnabled = true;
        try { g.imageSmoothingQuality = 'high'; } catch (e) {}
        g.drawImage(bmp, 0, 0, 48, 48);
        try { bmp.close(); } catch (e) {}
        let d;
        try { d = g.getImageData(0, 0, 48, 48).data; } catch (e) { return null; }
        const sum = new Float64Array(144 * 3);
        for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
            const i = (y * 48 + x) * 4, cell = ((y >> 2) * 12 + (x >> 2)) * 3;
            sum[cell] += d[i]; sum[cell + 1] += d[i + 1]; sum[cell + 2] += d[i + 2];
        }
        let out = '';
        for (let k = 0; k < sum.length; k++) out += Math.min(15, Math.round(sum[k] / 16 / 16)).toString(16);
        return out;
    }
    // How many cells clearly differ (all three colours together, in 16 steps each)
    function laDetDiff(a, b) {
        if (!a || !b || a.length !== b.length) return 999;
        let n = 0;
        for (let i = 0; i < a.length; i += 3) {
            const s = Math.abs(parseInt(a[i], 16) - parseInt(b[i], 16)) + Math.abs(parseInt(a[i + 1], 16) - parseInt(b[i + 1], 16)) + Math.abs(parseInt(a[i + 2], 16) - parseInt(b[i + 2], 16));
            if (s >= 4) n++;
        }
        return n;
    }

    // The colour grid of a post's thumbnail (loaded again only for posts that had a look-alike)
    const laDetWait = new Map();
    function laPicDetail(id, hint) {
        const d = laStore(LA_DET_KEY);
        if (d[id]) return Promise.resolve(d[id]);
        if (laDetWait.has(id)) return laDetWait.get(id);
        const p = (async () => {
            const url = laThumbUrl(hint || laThumbsLoad()[id] || '');
            if (!url) return null;
            const blob = await laFetch(url, 15000);
            const g = blob && await laDetailBlob(blob);
            if (g) { d[id] = g; laStoreSave(LA_DET_KEY, 4000); }
            return g || null;
        })().catch(() => null).finally(() => laDetWait.delete(id));
        laDetWait.set(id, p);
        return p;
    }
    // Everything to compare of a post: its thumbnail, and a video's frames (with their moment)
    async function laEntries(id, hint) {
        const out = [], rec = typeof vpLoad === 'function' ? vpLoad()[id] : null, grids = vpDetLoad()[id];
        if (rec && rec.ft && grids) rec.ft.forEach((t, i) => { if (grids[i]) out.push({ t, g: grids[i], h: laParse(rec.f[i]) }); });
        const p = await laPicDetail(id, hint);
        if (p) out.push({ t: 'p', g: p, h: laParse(laLoad()[id]) });
        return out;
    }

    // Same picture (1), a variant (0), or can't tell (null - then the rough match stands)
    async function laVerdict(a, b, hints) {
        a = String(a); b = String(b);
        const key = laPairKey(a, b), m = laVarLoad();
        if (key in m) return m[key];
        const [ea, eb] = await Promise.all([laEntries(a, hints && hints[a]), laEntries(b, hints && hints[b])]);
        if (!ea.length || !eb.length) return null;
        let same = 0, vari = 0;
        const fa = ea.filter(e => e.t !== 'p'), fb = eb.filter(e => e.t !== 'p');
        // two videos: the frames of the same moment (only those that show the same scene)
        fa.forEach(x => {
            const y = fb.find(z => z.t === x.t);
            if (!y || !x.h || !y.h || laSame(x.h, y.h, LA_GROUP) < 0) return;
            if (laDetDiff(x.g, y.g) <= LA_DET_MAX) same++; else vari++;
        });
        if (!same && !vari) {
            // pictures, or a picture and a video: the closest pair decides
            let best = Infinity;
            ea.forEach(x => eb.forEach(y => { if (x.h && y.h && laSame(x.h, y.h, LA_GROUP) < 0) return; best = Math.min(best, laDetDiff(x.g, y.g)); }));
            if (best === Infinity) return null;
            if (best <= LA_DET_MAX) same = 1; else vari = 1;
        }
        const v = vari > same ? 0 : 1;
        m[key] = v;
        laStoreSave(LA_VAR_KEY, 20000);
        return v;
    }

    // Pairs the marks are waiting on: checked in the background, two at a time
    const laVarTried = new Set(), laVarQueue = [], laVarQueued = new Set();
    let laVarWorkers = 0;
    function laPairKnown(a, b) {
        const key = laPairKey(String(a), String(b)), m = laVarLoad();
        if (key in m) return m[key] === 1;
        if (laVarTried.has(key)) return true; // couldn't tell: the rough match stands
        if (!laVarQueued.has(key)) { laVarQueued.add(key); laVarQueue.push([String(a), String(b)]); while (laVarWorkers < 2 && laVarQueue.length) laVarWork(); }
        return null;
    }
    async function laVarWork() {
        laVarWorkers++;
        try {
            while (laVarQueue.length) {
                while (typeof cloudflarePaused === 'function' && cloudflarePaused()) await new Promise(r => setTimeout(r, 2000));
                const [a, b] = laVarQueue.shift();
                let v = null;
                try { v = await laVerdict(a, b); } catch (e) {}
                if (v == null) laVarTried.add(laPairKey(a, b));
                if (typeof laRepaintSoon === 'function') laRepaintSoon();
                await new Promise(r => setTimeout(r, 40));
            }
        } finally { laVarWorkers--; }
    }
    // Wait for the answers of these pairs (Following counts, the download question, collections)
    async function laVerdictsFor(pairs, hints, stop) {
        for (const [a, b] of pairs) {
            if (stop && stop()) return;
            const key = laPairKey(String(a), String(b));
            if (key in laVarLoad() || laVarTried.has(key)) continue;
            let v = null;
            try { v = await laVerdict(a, b, hints); } catch (e) {}
            if (v == null) laVarTried.add(key);
        }
    }
