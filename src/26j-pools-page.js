    // ---- (4.0, 3.3) The Pools list as a grid of cards ----
    // rule34's table (name, creator, posts, public) becomes cards: a cover (the
    // pool's first post - fetched quietly in the background line, one pool at a
    // time and only for cards you can see, then remembered), the name, the
    // creator, the number of posts and an "open to all" mark (rule34's Public: anyone may add posts). A box on top filters the
    // pools of this page. The table stays rule34's table (CSS turns its rows into
    // cards), so every link is its own. Setting sitePages.
    const POOL_COVER_KEY = 'steamy34_pool_covers';
    function poolCovers() { try { return GM_getValue(POOL_COVER_KEY, {}) || {}; } catch (e) { return {}; } }
    function savePoolCover(id, src) {
        const all = poolCovers();
        all[id] = { src, at: Date.now() };
        const ids = Object.keys(all);
        if (ids.length > 600) ids.sort((a, b) => all[a].at - all[b].at).slice(0, ids.length - 600).forEach(k => delete all[k]);
        try { GM_setValue(POOL_COVER_KEY, all); } catch (e) {}
    }
    async function loadPoolCover(id) {
        const r = await loadPage('index.php?page=pool&s=show&id=' + encodeURIComponent(id), 'lookup');
        if (!r || !r.ok || !r.html) return '';
        const doc = new DOMParser().parseFromString(r.html, 'text/html');
        const img = doc.querySelector('#pool-show span.thumb img, span.thumb img, .thumb img.preview, img.preview');
        const src = img && img.getAttribute('src');
        return src ? new URL(src, location.href).href : '';
    }
    function setupPoolsPage() {
        if (!CONFIG.sitePages || params.get('page') !== 'pool' || (params.get('s') || 'list') !== 'list' || document.querySelector('.s34-plp-bar')) return;
        const table = document.querySelector('#pool-index table.highlightable, #content table.highlightable');
        if (!table) return;
        const rows = Array.from(table.querySelectorAll('tbody tr')).filter(r => !r.classList.contains('tableheader') && r.querySelector('a[href*="s=show"]'));
        if (!rows.length) return;
        document.documentElement.classList.add('s34-plp');
        table.classList.add('s34-plp-grid');
        const covers = poolCovers();
        const want = [];
        rows.forEach(r => {
            const link = r.querySelector('a[href*="s=show"]');
            const id = (link.getAttribute('href').match(/[?&]id=(\d+)/) || [])[1];
            r.classList.add('s34-plp-card');
            r.dataset.s34Name = (r.textContent || '').toLowerCase().replace(/\s+/g, ' ');
            const cells = r.cells;
            if (cells[2]) cells[2].classList.add('s34-plp-count');
            if (cells[3]) { cells[3].classList.add('s34-plp-public'); if (/^\s*yes\s*$/i.test(cells[3].textContent)) { const b = document.createElement('span'); b.className = 's34-plp-badge'; b.textContent = '✎ open to all'; b.title = 'Public: anyone can add posts to this pool'; cells[0].appendChild(b); } }
            if (cells[1]) cells[1].classList.add('s34-plp-creator');
            // the cover: a link to the pool around a picture (or a placeholder)
            const cover = document.createElement('a');
            cover.className = 's34-plp-cover';
            cover.href = link.href;
            cover.tabIndex = -1;
            cover.setAttribute('aria-hidden', 'true');
            const known = id && covers[id] && covers[id].src;
            if (known) cover.style.backgroundImage = 'url("' + known.replace(/"/g, '%22') + '")';
            else if (id) { cover.classList.add('s34-plp-wait'); want.push({ id, cover }); }
            cells[0].prepend(cover);
        });
        // covers for the cards you can see, one after the other
        if (want.length && typeof IntersectionObserver === 'function') {
            let busy = false;
            const line = [];
            const next = async () => {
                if (busy || !line.length) return;
                busy = true;
                const { id, cover } = line.shift();
                try {
                    const src = await loadPoolCover(id);
                    if (src) { savePoolCover(id, src); cover.style.backgroundImage = 'url("' + src.replace(/"/g, '%22') + '")'; }
                } catch (e) {}
                cover.classList.remove('s34-plp-wait');
                busy = false;
                next();
            };
            const io = new IntersectionObserver(entries => entries.forEach(en => {
                if (!en.isIntersecting) return;
                io.unobserve(en.target);
                const w = want.find(x => x.cover === en.target);
                if (w) { line.push(w); next(); }
            }), { rootMargin: '200px' });
            want.forEach(w => io.observe(w.cover));
        }
        // filter this page
        const bar = document.createElement('div');
        bar.className = 's34-plp-bar';
        bar.innerHTML = '<input type="search" class="s34-plp-filter" placeholder="Filter these pools – name or creator" aria-label="Filter these pools"><span class="s34-plp-n"></span>';
        const box = bar.querySelector('input'), n = bar.querySelector('.s34-plp-n');
        const apply = () => {
            const q = box.value.trim().toLowerCase();
            let shown = 0;
            rows.forEach(r => { const on = !q || r.dataset.s34Name.includes(q); r.style.display = on ? '' : 'none'; if (on) shown++; });
            n.textContent = shown + (shown === 1 ? ' pool' : ' pools') + (q ? ' match' : ' on this page');
        };
        box.addEventListener('input', apply);
        table.before(bar);
        apply();
    }
    onReady(() => setTimeout(() => { try { setupPoolsPage(); } catch (e) { console.warn('[steamy34] Pools page:', e); } }, 0));

    const PLP_CSS = `
        /* (4.0, 3.3) Pools as cards */
        html.s34-plp .s34-plp-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 14px; margin: 6px 0 14px; }
        html.s34-plp .s34-plp-filter { width: min(420px, 100%); box-sizing: border-box; padding: 9px 14px !important; border-radius: 12px; font-size: 14px; }
        html.s34-plp .s34-plp-n { color: var(--s34-muted, #9a9aa3) !important; font-size: 13px; }
        html.s34-plp table.s34-plp-grid, html.s34-plp table.s34-plp-grid tbody { display: block; width: 100% !important; }
        html.s34-plp table.s34-plp-grid thead { display: none; }
        html.s34-plp table.s34-plp-grid tbody { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 14px; }
        html.s34-plp tr.s34-plp-card {
            display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; padding: 0 0 12px; overflow: hidden; position: relative;
            background-color: var(--s34-panel, #1c1c20) !important; border: 1px solid var(--s34-border, #33333b) !important; border-radius: 14px;
            transition: border-color .15s ease, transform .15s ease;
        }
        html.s34-plp tr.s34-plp-card:hover { border-color: #8b3dff !important; transform: translateY(-2px); }
        html.s34-plp tr.s34-plp-card td { display: block; padding: 0 12px !important; border: 0 !important; background: none !important; width: auto !important; }
        html.s34-plp tr.s34-plp-card td:first-child { flex: 1 1 100%; padding: 0 !important; }
        html.s34-plp tr.s34-plp-card td:first-child > a:not(.s34-plp-cover) { display: block; padding: 10px 12px 2px; font-weight: 700; font-size: 14px; line-height: 1.3; text-decoration: none !important; overflow-wrap: anywhere; }
        html.s34-plp .s34-plp-cover { display: block; aspect-ratio: 4 / 3; background: var(--s34-panel-2, #26262c) center / cover no-repeat; }
        html.s34-plp .s34-plp-cover.s34-plp-wait { background-image: linear-gradient(110deg, transparent 30%, rgba(255,255,255,.05) 50%, transparent 70%) !important; background-size: 200% 100% !important; animation: s34-plp-shine 1.4s linear infinite; }
        @keyframes s34-plp-shine { from { background-position: 100% 0; } to { background-position: -100% 0; } }
        html.s34-plp td.s34-plp-creator { font-size: 12.5px; }
        html.s34-plp td.s34-plp-creator a { color: var(--s34-muted, #9a9aa3) !important; text-decoration: none !important; }
        html.s34-plp td.s34-plp-count { margin-left: auto; padding: 2px 10px !important; border-radius: 99px !important; font: 700 12px system-ui, sans-serif; background-color: var(--s34-panel-2, #26262c) !important; margin-right: 12px; }
        html.s34-plp td.s34-plp-count::after { content: ' posts'; font-weight: 500; opacity: .7; }
        html.s34-plp td.s34-plp-public { display: none !important; }
        html.s34-plp .s34-plp-badge { position: absolute; top: 8px; right: 8px; padding: 2px 8px; border-radius: 99px; font: 600 11px system-ui, sans-serif; background-color: rgba(0,0,0,.7) !important; color: #fff !important; }
    `;
    if (CONFIG.sitePages && params.get('page') === 'pool' && (params.get('s') || 'list') === 'list') {
        const st = document.createElement('style');
        st.id = 's34-pools-page';
        st.textContent = PLP_CSS;
        (document.head || document.documentElement).appendChild(st);
    }
