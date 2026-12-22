    // ---- (4.0, 3.2) The Tags list in steamy34's look ----
    // rule34's table of tags (posts, name, type) becomes a calm list: the type
    // as a coloured chip, the post count with a small bar, and on every row a
    // bell (follow - artists, and characters / series when that's on), ⊘
    // (blacklist) and ✎ (rule34's edit). Tabs on top show one type of this page
    // only, chips sort the whole list (rule34's own Sort, as an address). rule34's
    // rows stay its rows - texts and links are kept, only rearranged.
    // Setting sitePages.
    const TGP_TYPES = [['artist', 'Artist'], ['character', 'Character'], ['copyright', 'Series'], ['general', 'General'], ['metadata', 'Metadata']];
    function setupTagsPage() {
        if (!CONFIG.sitePages || params.get('page') !== 'tags' || (params.get('s') || 'list') !== 'list' || document.querySelector('.s34-tgp-bar')) return;
        const table = document.querySelector('#content table.highlightable');
        if (!table) return;
        const rows = Array.from(table.querySelectorAll('tr')).filter(r => !r.classList.contains('tableheader') && r.cells.length >= 3 && r.querySelector('span[class*="tag-type-"] a'));
        if (!rows.length) return;
        document.documentElement.classList.add('s34-tgp');
        table.classList.add('s34-tgp-table');
        const num = r => parseInt(String(r.cells[0].textContent).replace(/[^0-9]/g, ''), 10) || 0;
        const max = Math.max(1, ...rows.map(num));
        const following = CONFIG.followButtons ? getFollowing() : null;
        const counts = {};
        rows.forEach(r => {
            const span = r.cells[1].querySelector('span[class*="tag-type-"]');
            const a = span.querySelector('a');
            const type = ((span.className.match(/tag-type-(\w+)/) || [])[1] || 'general').toLowerCase();
            const tag = decodeURIComponent((a.getAttribute('href').match(/[?&]tags=([^&]*)/) || [])[1] || a.textContent.trim()).replace(/\+/g, ' ').trim();
            r.dataset.s34Type = type;
            counts[type] = (counts[type] || 0) + 1;
            // posts: the number with a bar (log scale - a few huge tags would flatten the rest)
            const n = num(r);
            const bar = document.createElement('span');
            bar.className = 's34-tgp-bar-n';
            bar.style.setProperty('--p', Math.max(4, Math.round(Math.log10(n + 1) / Math.log10(max + 1) * 100)) + '%');
            r.cells[0].appendChild(bar);
            // the type: rule34's words as a chip ("Artist" big, "ambiguous" small), its edit link → ✎
            const cell = r.cells[2];
            const edit = cell.querySelector('a[href*="s=edit"]');
            const words = cell.textContent.replace(/\(\s*edit\s*\)/i, '').replace(/[()]/g, '').trim();
            const [main, ...more] = words.split(',').map(x => x.trim()).filter(Boolean);
            const chip = document.createElement('span');
            chip.className = 's34-tgp-type tag-type-' + type;
            chip.textContent = main || type;
            const note = document.createElement('small');
            note.textContent = more.join(', ');
            cell.replaceChildren(chip, note);
            // actions on the row
            const acts = document.createElement('span');
            acts.className = 's34-tgp-acts';
            if (following && (type === 'artist' || ((type === 'character' || type === 'copyright') && CONFIG.followMore))) {
                acts.appendChild(makeFollowButton(tag, 's34-chip-follow s34-tgp-bell', following, type));
            }
            const bl = document.createElement('button');
            bl.type = 'button';
            bl.className = 's34-tgp-bl';
            const styleBl = on => { bl.textContent = on ? '↺' : '⊘'; bl.title = on ? 'Blacklisted – click to take it off the blacklist' : 'Add to the blacklist'; r.classList.toggle('s34-tgp-blocked', on); };
            styleBl(isBlocked(tag));
            bl.addEventListener('click', () => styleBl(toggleBlock(tag)));
            acts.appendChild(bl);
            if (edit) {
                edit.textContent = '✎';
                edit.title = 'Edit this tag on rule34';
                edit.className = 's34-tgp-edit';
                acts.appendChild(edit);
            }
            r.cells[1].appendChild(acts);
        });

        // Tabs (this page) and sort chips (the whole list)
        const bar = document.createElement('div');
        bar.className = 's34-tgp-bar';
        const tabs = document.createElement('div');
        tabs.className = 's34-tgp-tabs';
        tabs.setAttribute('role', 'tablist');
        const tab = (key, label, n) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.dataset.type = key;
            b.className = 's34-tgp-tab' + (key ? ' tag-type-' + key : '') + (key === '' ? ' s34-on' : '');
            b.innerHTML = '<span></span><small></small>';
            b.querySelector('span').textContent = label;
            b.querySelector('small').textContent = n;
            b.addEventListener('click', () => {
                tabs.querySelectorAll('.s34-tgp-tab').forEach(x => x.classList.toggle('s34-on', x === b));
                rows.forEach(r => { r.style.display = !key || r.dataset.s34Type === key ? '' : 'none'; });
            });
            tabs.appendChild(b);
        };
        tab('', 'All', rows.length);
        TGP_TYPES.forEach(([k, label]) => { if (counts[k]) tab(k, label, counts[k]); });
        const sorts = document.createElement('div');
        sorts.className = 's34-tgp-sorts';
        const here = new URL(location.href);
        const cur = here.searchParams.get('order_by') || 'updated', curDir = here.searchParams.get('sort') || '';
        [['index_count', 'Most posts', 'desc'], ['updated', 'Newest', 'desc'], ['tag', 'A–Z', 'asc'], ['type', 'Type', 'asc']].forEach(([by, label, dir]) => {
            const u = new URL(here.href);
            u.searchParams.set('page', 'tags');
            u.searchParams.set('s', 'list');
            u.searchParams.set('order_by', by);
            u.searchParams.set('sort', dir);
            u.searchParams.delete('pid');
            const a = document.createElement('a');
            a.href = u.pathname.replace(/^.*\//, '') + u.search;
            a.textContent = label;
            if (cur === by && (!curDir || curDir === dir)) a.className = 's34-on';
            sorts.appendChild(a);
        });
        bar.append(tabs, sorts);
        table.before(bar);
    }
    onReady(() => setTimeout(() => { try { setupTagsPage(); } catch (e) { console.warn('[steamy34] Tags page:', e); } }, 0));

    const TGP_CSS = `
        /* (4.0, 3.2) Tags list */
        html.s34-tgp #content > div:first-child form table.form { margin-bottom: 4px; }
        html.s34-tgp .s34-tgp-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 16px; margin: 12px 0 8px; max-width: 1100px; }
        html.s34-tgp .s34-tgp-tabs, html.s34-tgp .s34-tgp-sorts { display: flex; flex-wrap: wrap; gap: 6px; }
        html.s34-tgp .s34-tgp-tab, html.s34-tgp .s34-tgp-sorts a {
            display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px !important; border-radius: 99px; cursor: pointer;
            font: 600 13px system-ui, sans-serif; text-decoration: none !important;
            background-color: var(--s34-panel, #1c1c20) !important; border: 1px solid var(--s34-border, #33333b) !important; color: var(--s34-fg, #dcdce0) !important;
        }
        html.s34-tgp .s34-tgp-tab small { opacity: .6; font-weight: 500; }
        html.s34-tgp .s34-tgp-tab.s34-on, html.s34-tgp .s34-tgp-sorts a.s34-on { background-color: var(--s34-panel-2, #26262c) !important; border-color: currentColor !important; }
        html.s34-tgp .s34-tgp-tab.tag-type-artist span { color: var(--s34-t-artist, #ff8a80) !important; }
        html.s34-tgp .s34-tgp-tab.tag-type-character span { color: var(--s34-t-char, #7ee07e) !important; }
        html.s34-tgp .s34-tgp-tab.tag-type-copyright span { color: var(--s34-t-copy, #d68cff) !important; }
        html.s34-tgp .s34-tgp-tab.tag-type-metadata span { color: var(--s34-t-meta, #ffb86b) !important; }
        html.s34-tgp .s34-tgp-sorts a { color: var(--s34-muted, #9a9aa3) !important; }
        html.s34-tgp table.s34-tgp-table { border-collapse: separate !important; border-spacing: 0 5px !important; max-width: 1100px; }
        html.s34-tgp table.s34-tgp-table tr.tableheader th { text-align: left; padding: 4px 14px !important; font: 600 11px/1.2 system-ui, sans-serif; text-transform: uppercase; letter-spacing: 1px; color: var(--s34-muted, #9a9aa3) !important; background: none !important; border: 0 !important; }
        html.s34-tgp table.s34-tgp-table tr:not(.tableheader) td { padding: 8px 14px !important; vertical-align: middle; background-color: var(--s34-panel, #1c1c20) !important; border-top: 1px solid var(--s34-border, #33333b) !important; border-bottom: 1px solid var(--s34-border, #33333b) !important; }
        html.s34-tgp table.s34-tgp-table tr:not(.tableheader) td:first-child { border-left: 1px solid var(--s34-border, #33333b) !important; border-radius: 10px 0 0 10px; font-variant-numeric: tabular-nums; font-weight: 700; min-width: 70px; }
        html.s34-tgp table.s34-tgp-table tr:not(.tableheader) td:last-child { border-right: 1px solid var(--s34-border, #33333b) !important; border-radius: 0 10px 10px 0; }
        html.s34-tgp table.s34-tgp-table tr:not(.tableheader):hover td { background-color: var(--s34-panel-2, #26262c) !important; }
        html.s34-tgp .s34-tgp-bar-n { display: block; height: 4px; margin-top: 5px; width: var(--p, 0%); border-radius: 99px; background: linear-gradient(90deg, #ff5f8f, #8b3dff); }
        html.s34-tgp table.s34-tgp-table td:nth-child(2) { position: relative; }
        html.s34-tgp table.s34-tgp-table td:nth-child(2) > span[class*="tag-type-"] a { font-size: 14.5px; font-weight: 700; text-decoration: none !important; }
        html.s34-tgp tr.s34-tgp-blocked td:nth-child(2) > span[class*="tag-type-"] a { text-decoration: line-through !important; opacity: .55; }
        html.s34-tgp .s34-tgp-acts { display: inline-flex; align-items: center; gap: 4px; margin-left: 12px; vertical-align: middle; opacity: 0; transition: opacity .12s ease; }
        html.s34-tgp tr:hover .s34-tgp-acts, html.s34-tgp .s34-tgp-acts:focus-within, html.s34-tgp tr.s34-tgp-blocked .s34-tgp-acts, html.s34-tgp .s34-tgp-acts:has(.s34-following) { opacity: 1; }
        html.s34-tgp .s34-tgp-acts > button, html.s34-tgp .s34-tgp-acts > a {
            display: inline-flex; align-items: center; justify-content: center; min-width: 26px; height: 26px; padding: 0 6px !important; border-radius: 8px; cursor: pointer;
            font-size: 13px; text-decoration: none !important; background: none !important; border: 1px solid var(--s34-border, #33333b) !important; color: var(--s34-muted, #9a9aa3) !important;
        }
        html.s34-tgp .s34-tgp-acts > button:hover, html.s34-tgp .s34-tgp-acts > a:hover { color: var(--s34-fg, #dcdce0) !important; background-color: var(--s34-panel-2, #26262c) !important; }
        html.s34-tgp .s34-tgp-type { display: inline-block; padding: 2px 10px; border-radius: 99px; font: 600 12px system-ui, sans-serif; border: 1px solid currentColor; }
        html.s34-tgp .s34-tgp-type.tag-type-artist { color: var(--s34-t-artist, #ff8a80) !important; }
        html.s34-tgp .s34-tgp-type.tag-type-character { color: var(--s34-t-char, #7ee07e) !important; }
        html.s34-tgp .s34-tgp-type.tag-type-copyright { color: var(--s34-t-copy, #d68cff) !important; }
        html.s34-tgp .s34-tgp-type.tag-type-general { color: var(--s34-t-gen, #8ab4f8) !important; }
        html.s34-tgp .s34-tgp-type.tag-type-metadata { color: var(--s34-t-meta, #ffb86b) !important; }
        html.s34-tgp .s34-tgp-type + small { margin-left: 8px; font-size: 11.5px; color: var(--s34-muted, #9a9aa3) !important; }
        @media (hover: none) { html.s34-tgp .s34-tgp-acts { opacity: 1; } }
        @media (max-width: 760px), (pointer: coarse) and (max-width: 1000px) {
            html.s34-tgp table.s34-tgp-table tr.tableheader th:last-child, html.s34-tgp table.s34-tgp-table td:last-child small { display: none; }
            html.s34-tgp table.s34-tgp-table tr:not(.tableheader) td { padding: 8px 8px !important; }
            html.s34-tgp .s34-tgp-acts { display: flex; margin: 6px 0 0; }
            html.s34-tgp .s34-tgp-acts > button, html.s34-tgp .s34-tgp-acts > a { min-width: 34px; height: 34px; }
            html.s34-tgp table.s34-tgp-table td:nth-child(2) > span[class*="tag-type-"] a { overflow-wrap: anywhere; }
        }
            /* (4.0) White: the tag colours dark enough for a light page */
`;
    if (CONFIG.sitePages && params.get('page') === 'tags' && (params.get('s') || 'list') === 'list') {
        const st = document.createElement('style');
        st.id = 's34-tags-page';
        st.textContent = TGP_CSS;
        (document.head || document.documentElement).appendChild(st);
    }
