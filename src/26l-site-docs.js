    // ---- (4.0) The rest of rule34's pages in steamy34's look ----
    // Text pages (Help and its topics, About, TOS, Other Sites): rule34's own
    // text in a readable column - a card, calm headings, comfortable lines; long
    // ones get "On this page" chips that jump to each heading. Help's topic list
    // becomes tiles. Form pages (Upload, Upload video, Edit tag, Add alias / artist,
    // New wiki page, New pool): the form as a card with full-width fields.
    // Always rule34's live page - its words, links and forms (with Cloudflare
    // boxes) stay where they are, only restyled; a changed TOS shows as changed.
    // Setting sitePages.
    function sitePageKind() {
        const page = (params.get('page') || '').toLowerCase(), s = (params.get('s') || '').toLowerCase();
        if (/link\.php$/i.test(location.pathname)) return 'doc';
        if (page === 'help' || page === 'about' || page === 'tos') return 'doc';
        if ((page === 'post' && (s === 'add' || s === 'addvideo')) || (page === 'tags' && s === 'edit') || (page === 'alias' && s === 'add')
            || (page === 'artist' && s === 'create') || (page === 'wiki' && (s === 'add' || s === 'create')) || (page === 'pool' && s === 'add')
            || (page === 'account' && (s === 'login' || s === 'reg'))) return 'form';
        if (page === 'wiki' && s === 'view') return 'wiki';
        return '';
    }
    function setupSiteDocs() {
        const kind = sitePageKind();
        if (!CONFIG.sitePages || !kind) return;
        document.documentElement.classList.add('s34-' + kind + 'pg');
        if (kind !== 'doc') return;
        if ((params.get('page') || '') === 'help' && !params.get('topic')) document.documentElement.classList.add('s34-docpg-index');
        // "On this page": the headings of a long text, as chips that jump there
        const root = document.querySelector('#content .help, #content > div[style*="width"], body > div[align="center"] > div[style*="width"], #content .content');
        if (!root || root.querySelector('.s34-doc-toc')) return;
        const heads = Array.from(root.querySelectorAll('.section > h4, .section > h6, h4, h3')).filter((h, i, a) => a.indexOf(h) === i && h.textContent.trim().length > 1);
        if (heads.length < 4) return;
        const toc = document.createElement('nav');
        toc.className = 's34-doc-toc';
        toc.setAttribute('aria-label', 'On this page');
        toc.innerHTML = '<b>On this page</b>';
        heads.forEach((h, i) => {
            if (!h.id) h.id = 's34-doc-' + (i + 1);
            const a = document.createElement('a');
            a.href = '#' + h.id;
            a.textContent = h.textContent.replace(/\s+/g, ' ').trim().slice(0, 60);
            toc.appendChild(a);
        });
        const h1 = root.querySelector('h1');
        if (h1) h1.after(toc); else root.prepend(toc);
    }
    onReady(() => setTimeout(() => { try { setupSiteDocs(); } catch (e) { console.warn('[steamy34] Page look:', e); } }, 0));

    const DOC_CSS = `
        /* (4.0) Text pages: a readable column */
        html.s34-docpg :is(#content .help, #content > div[style*="width"], body > div[align="center"] > div[style*="width"], #content > .content, #content #static-more) {
            width: auto !important; max-width: 860px; margin: 10px auto 30px !important; padding: 26px 32px !important; box-sizing: border-box; text-align: left;
            background-color: var(--s34-panel, #1c1c20) !important; border: 1px solid var(--s34-border, #33333b) !important; border-radius: 18px;
            line-height: 1.65; font-size: 14.5px;
        }
        html.s34-docpg h1 { font-size: 26px !important; font-weight: 800; margin: 0 0 14px !important; }
        html.s34-docpg :is(.section h4, .section h6, #static-more h4) { margin: 22px 0 8px !important; font-size: 16px !important; font-weight: 800; }
        html.s34-docpg .section { padding-top: 6px; border-top: 1px solid var(--s34-border, #33333b); margin-top: 12px; }
        html.s34-docpg .section:first-of-type { border-top: 0; }
        html.s34-docpg :is(.help, .content, #static-more, div[style*="width"]) p { margin: 0 0 10px !important; }
        html.s34-docpg :is(.help, .content, div[style*="width"]) ul { padding-left: 20px !important; }
        html.s34-docpg :is(.help, .content, div[style*="width"]) li { list-style: disc !important; margin: 3px 0; }
        html.s34-docpg :is(code, pre, kbd) { padding: 1px 6px; border-radius: 6px; background-color: var(--s34-panel-2, #26262c) !important; font-size: 13px; }
        html.s34-docpg pre { padding: 10px 14px; overflow-x: auto; }
        html.s34-docpg table { max-width: 100%; }
        html.s34-docpg :is(.help, .content, div[style*="width"]) img { max-width: 100%; height: auto; }
        html.s34-docpg .s34-doc-toc { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 4px 0 18px; padding-bottom: 14px; border-bottom: 1px solid var(--s34-border, #33333b); }
        html.s34-docpg .s34-doc-toc b { font: 700 10.5px system-ui, sans-serif; text-transform: uppercase; letter-spacing: 1px; color: var(--s34-muted, #9a9aa3) !important; margin-right: 4px; }
        html.s34-docpg .s34-doc-toc a { padding: 3px 11px; border-radius: 99px; font-size: 12.5px; text-decoration: none !important; border: 1px solid var(--s34-border, #33333b); }
        html.s34-docpg .s34-doc-toc a:hover { background-color: var(--s34-panel-2, #26262c) !important; }
        html.s34-docpg :is(h1, h3, h4, h6)[id^="s34-doc-"] { scroll-margin-top: 16px; }
        /* Help: the topics as tiles */
        html.s34-docpg-index #static-more ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 8px; padding: 0 !important; margin: 0 0 6px !important; }
        html.s34-docpg-index #static-more li { list-style: none !important; margin: 0 !important; }
        html.s34-docpg-index #static-more li a { display: block; padding: 10px 14px; border-radius: 12px; font-weight: 600; text-decoration: none !important;
            background-color: var(--s34-panel-2, #26262c) !important; border: 1px solid var(--s34-border, #33333b) !important; }
        html.s34-docpg-index #static-more li a:hover { border-color: #8b3dff !important; }

        /* (4.0) Form pages: the form as a card */
        html.s34-formpg :is(#upload-form, #artist-create, #content > form, #content > div > form, #wiki-create, #pool-create, #user-login) {
            max-width: 760px; margin: 10px 0 30px !important; padding: 22px 26px !important; box-sizing: border-box;
            background-color: var(--s34-panel, #1c1c20) !important; border: 1px solid var(--s34-border, #33333b) !important; border-radius: 18px; line-height: 1.55;
        }
        html.s34-formpg :is(#upload-form, #user-login) form { background: none !important; border: 0 !important; padding: 0 !important; margin: 0 !important; }
        html.s34-formpg #user-login { max-width: 440px; }
        html.s34-formpg #user-login h4 { font-size: 22px !important; font-weight: 800; margin: 0 0 8px !important; }
        html.s34-formpg #content > div[style*="width"]:has(> form) { width: auto !important; }

        /* (4.0) A wiki article: the text as a card, rule34's info boxes rounded */
        html.s34-wikipg #content > .flexi { gap: 18px; align-items: flex-start; }
        html.s34-wikipg #content > .flexi > div:first-child { padding: 22px 26px !important; box-sizing: border-box; line-height: 1.65; font-size: 14.5px; text-align: left !important;
            background-color: var(--s34-panel, #1c1c20) !important; border: 1px solid var(--s34-border, #33333b) !important; border-radius: 18px; }
        html.s34-wikipg #content > .flexi h2 { display: block !important; font-size: 22px !important; font-weight: 800; margin: 0 0 6px !important; overflow-wrap: anywhere; }
        html.s34-wikipg #content .lighter-background { border-radius: 12px; margin: 6px 0; font-size: 12.5px; background-color: var(--s34-panel-2, #26262c) !important; }
        html.s34-wikipg #content > .flexi > div:last-child .thumb img { border-radius: 10px; }
        html.s34-formpg #content h2 { font-size: 22px !important; font-weight: 800; margin: 0 0 14px !important; }
        html.s34-formpg #content table { width: 100%; border-collapse: collapse; }
        html.s34-formpg #content table th { text-align: left; vertical-align: top; padding: 10px 12px 4px 0 !important; font-weight: 600; white-space: nowrap; background: none !important; }
        html.s34-formpg #content table td { padding: 6px 0 !important; background: none !important; }
        html.s34-formpg #content :is(input[type="text"], input[type="url"], input[type="email"], input:not([type]), textarea, select) {
            width: 100%; max-width: 560px; box-sizing: border-box; padding: 8px 11px !important; border-radius: 10px; font-size: 14px;
        }
        html.s34-formpg #content textarea { min-height: 110px; line-height: 1.5; }
        html.s34-formpg #content input[type="submit"] { padding: 9px 22px !important; border-radius: 12px; font-weight: 700; cursor: pointer;
            background: linear-gradient(135deg, #ff5f8f, #8b3dff) !important; border: 0 !important; color: #fff !important; }
    `;
    if (CONFIG.sitePages && sitePageKind()) {
        const st = document.createElement('style');
        st.id = 's34-site-docs';
        st.textContent = DOC_CSS;
        (document.head || document.documentElement).appendChild(st);
    }
