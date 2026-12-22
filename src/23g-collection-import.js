    // ---- (3.26, a Discord wish) Import saved posts into a collection ----
    // A list of saved posts from another app or site - a JSON export (with
    // each post's site, number, tags, score, thumbnail and save date) or plain
    // text with one link or post number per line - becomes a new collection.
    // Only rule34.xxx posts: other sites' numbers aren't rule34 posts, they're
    // skipped and counted. The file is read here, nothing is sent anywhere;
    // posts aren't favourited (even with "Collections on all your devices").

    // text → { posts: [{ id, thumb, tags, time }], other, bad }
    function parseImportText(text) {
        const out = new Map();
        let other = 0, bad = 0;
        const isR34 = s => /(^|\.)rule34\.xxx$/i.test(String(s || '').replace(/^https?:\/\//, '').split('/')[0]);
        let data = null;
        try { data = JSON.parse(text); } catch (e) { data = null; }
        const list = data && (Array.isArray(data) ? data : Array.isArray(data.posts) ? data.posts : null);
        if (list) {
            list.forEach(p => {
                if (!p || typeof p !== 'object') { bad++; return; }
                const url = p.original_post_url || p.post_url || p.url || '';
                const domain = p.original_domain || p.domain || (url ? url : 'rule34.xxx');
                if (!isR34(domain)) { other++; return; }
                const id = String(parseInt(p.original_id || p.id || (String(url).match(/[?&]id=(\d+)/) || [])[1], 10) || '');
                if (!id || id === 'NaN') { bad++; return; }
                const f = p.files || {};
                const thumb = (f.preview && f.preview.url) || p.preview_url || p.thumb || '';
                let tags = '';
                if (p.tags && typeof p.tags === 'object' && !Array.isArray(p.tags)) tags = [].concat(...Object.values(p.tags).filter(Array.isArray)).join(' ');
                else if (Array.isArray(p.tags)) tags = p.tags.join(' ');
                else if (typeof p.tags === 'string') tags = p.tags;
                if (p.score != null && !/\bscore:/.test(tags)) tags = (tags + ' score:' + p.score).trim();
                const t = Date.parse(String(p.saved_at || p.created_at || '').replace(' ', 'T')) || 0;
                if (!out.has(id)) out.set(id, { id, thumb: /^https:\/\/([a-z0-9-]+\.)*rule34\.xxx\//i.test(thumb) ? thumb : '' /* (3.28.3, FC24) rule34.xxx or its own subdomains only */, tags: tags.slice(0, 1500), time: t });
            });
        } else {
            String(text || '').split(/[\r\n]+/).map(l => l.trim()).filter(Boolean).forEach(l => {
                const m = l.match(/^https?:\/\/([^/\s]+)\/\S*?[?&]id=(\d+)/i);
                if (m) { if (isR34(m[1])) { if (!out.has(m[2])) out.set(m[2], { id: m[2], thumb: '', tags: '', time: 0 }); } else other++; return; }
                if (/^\d{1,9}$/.test(l)) { if (!out.has(l)) out.set(l, { id: l, thumb: '', tags: '', time: 0 }); return; }
                bad++;
            });
        }
        return { posts: Array.from(out.values()), other, bad };
    }

    // Writes the new collection. Resolves its id (null = nothing to import).
    function importIntoNewCollection(name, found) {
        if (!found.posts.length) return null;
        const c = createCollection(name);
        const all = getCollections();
        const col = all.find(x => x.id === c.id);
        const now = Date.now();
        // (newest saved first in the collection, like posts you add by hand)
        // (3.28.3) favTried: "Collections on all your devices" doesn't favourite them all later
        col.posts = found.posts.map((p, i) => Object.assign({ id: p.id, thumb: p.thumb || '', time: p.time || now - i, favTried: true }, p.tags ? { tags: p.tags } : {}))
            .sort((a, b) => b.time - a.time);
        saveCollections(all);
        try { markCollectionThumbs(); } catch (e) {}
        return c.id;
    }

    function pickImportFile(done) {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json,.txt,.csv,application/json,text/plain';
        input.style.display = 'none';
        input.addEventListener('change', () => {
            const f = input.files && input.files[0];
            input.remove();
            if (!f) return;
            if (f.size > 60 * 1024 * 1024) { showToast('That file is too big to import (over 60 MB).'); return; }
            const r = new FileReader();
            r.onload = () => {
                const found = parseImportText(String(r.result || ''));
                if (!found.posts.length) {
                    showToast('No rule34.xxx posts found in that file' + (found.other ? ` (${found.other} from other sites).` : '.'));
                    return;
                }
                const base = f.name.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').trim().slice(0, 40) || 'Imported';
                const id = importIntoNewCollection('Imported – ' + base, found);
                const skipped = [found.other ? `${found.other} from other sites skipped` : '', found.bad ? `${found.bad} line${found.bad === 1 ? '' : 's'} not understood` : ''].filter(Boolean).join(', ');
                showToast(`Imported ${found.posts.length} post${found.posts.length === 1 ? '' : 's'} into a new collection` + (skipped ? ` (${skipped}).` : '.'), 'Undo', () => {
                    saveCollections(getCollections().filter(c => c.id !== id));
                    if (done) done(null);
                }, 12000);
                if (done) done(id);
            };
            r.onerror = () => showToast('Couldn\'t read that file.');
            r.readAsText(f);
        });
        document.body.appendChild(input);
        input.click();
    }
