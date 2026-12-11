    // ---- (3.26, a Discord wish) Tags in each kind: A–Z or most posts first ----
    // rule34 lists the tags of each kind (Copyright, Character, Artist,
    // General, Meta) A–Z. A small switch above the tags - on post pages and in
    // the popup - sorts them by how many posts use each tag instead. Kept in
    // the setting tagSort ('az' / 'count'); the first order is remembered, so
    // A–Z is always exactly rule34's own.

    const TAG_SORT_LABEL = { az: 'A–Z', count: 'Most posts' };
    function tagCountNum(v) { const n = parseInt(String(v || '').replace(/\D/g, ''), 10); return isNaN(n) ? -1 : n; }

    // a popup list [{ tag, count }] in the order the setting wants (a copy)
    function sortTagList(list) {
        if (CONFIG.tagSort !== 'count') return list;
        return list.map((x, i) => ({ x, i })).sort((a, b) => tagCountNum(b.x.count) - tagCountNum(a.x.count) || a.i - b.i).map(o => o.x);
    }

    function makeTagSortButton(onChange) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 's34-tagsort';
        const show = () => {
            b.innerHTML = '<span>Sort tags</span><b></b>';
            b.querySelector('b').textContent = TAG_SORT_LABEL[CONFIG.tagSort === 'count' ? 'count' : 'az'];
            b.title = CONFIG.tagSort === 'count' ? 'Most posts first – click for A–Z' : 'A–Z – click to put the tags with the most posts first';
        };
        show();
        b.addEventListener('click', e => {
            e.preventDefault();
            e.stopPropagation();
            saveSettingsNow({ tagSort: CONFIG.tagSort === 'count' ? 'az' : 'count' });
            document.querySelectorAll('.s34-tagsort').forEach(o => { if (o._s34Show) o._s34Show(); });
            onChange();
        });
        b._s34Show = show;
        return b;
    }

    // The post page's tag list: each run of tags under a heading sorted
    function sortTagSidebar() {
        const ul = document.getElementById('tag-sidebar');
        if (!ul) return;
        const rows = Array.from(ul.children);
        rows.forEach((li, i) => { if (li.dataset.s34Ord == null) li.dataset.s34Ord = i; });
        let run = [];
        const flush = () => {
            if (run.length > 1) {
                const anchor = run[run.length - 1].nextSibling;
                const sorted = run.slice().sort(CONFIG.tagSort === 'count'
                    ? (a, b) => tagCountNum((b.querySelector('.tag-count') || {}).textContent) - tagCountNum((a.querySelector('.tag-count') || {}).textContent) || a.dataset.s34Ord - b.dataset.s34Ord
                    : (a, b) => a.dataset.s34Ord - b.dataset.s34Ord);
                sorted.forEach(li => ul.insertBefore(li, anchor));
            }
            run = [];
        };
        Array.from(ul.children).forEach(li => {
            if (/\btag-type-/.test(li.className)) run.push(li); else flush();
        });
        flush();
    }

    function setupTagSort() {
        if (!isPostView) return;
        const ul = document.getElementById('tag-sidebar');
        if (!ul || document.querySelector('.s34-tagsort-post')) return;
        const b = makeTagSortButton(sortTagSidebar);
        b.classList.add('s34-tagsort-post');
        ul.before(b);
        sortTagSidebar();
    }

    const TAG_SORT_CSS = `
        .s34-tagsort { display: inline-flex; align-items: center; gap: 6px; margin: 2px 0 8px; padding: 3px 10px; border-radius: 999px; cursor: pointer;
            font: 600 11.5px/1.5 system-ui, -apple-system, Segoe UI, sans-serif; color: inherit !important;
            background-color: rgba(127,127,127,.12) !important; border: 1px solid rgba(127,127,127,.3) !important; }
        .s34-tagsort span { opacity: .7; font-weight: 500; }
        .s34-tagsort:hover { border-color: #ff5f8f !important; }
        .s34-pv-tags .s34-tagsort { margin: 0 0 4px; }
    `;
    { const st = document.createElement('style'); st.id = 's34-tag-sort'; st.textContent = TAG_SORT_CSS; (document.head || document.documentElement).appendChild(st); }
