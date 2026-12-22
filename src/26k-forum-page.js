    // ---- (4.0, 3.4) The Forum in steamy34's look ----
    // Topic list: each topic a calm row - the title big, "Sticky" / "Locked" /
    // unread as small marks, who started it under it, the replies as a pill and
    // the last reply (when, by whom) on the right. The search and "New topic"
    // form as cards. A topic: every post a card, quotes as quotes, the reply box
    // tidy. rule34's table, texts and forms stay its own (restyled, words only
    // wrapped), so its links, the new-topic toggle and Cloudflare boxes work as
    // before. Setting sitePages.
    function setupForumList() {
        if (!CONFIG.sitePages || params.get('page') !== 'forum' || (params.get('s') || 'list') !== 'list') return;
        const table = document.querySelector('#forum table.highlightable');
        if (!table || table.classList.contains('s34-frl-table')) return;
        table.classList.add('s34-frl-table');
        document.documentElement.classList.add('s34-frl');
        table.querySelectorAll('tbody tr').forEach(r => {
            if (r.cells.length < 5) return;
            r.classList.add('s34-frl-row');
            const topic = r.cells[0].querySelector('.forum-topic');
            if (topic) {
                // "Sticky: " (rule34's word) → a small mark
                const first = topic.firstChild;
                if (first && first.nodeType === 3 && /^\s*sticky\s*:\s*$/i.test(first.textContent)) {
                    const m = document.createElement('span');
                    m.className = 's34-frl-mark s34-frl-sticky';
                    m.textContent = first.textContent.replace(/:\s*$/, '').trim();
                    first.replaceWith(m);
                    r.classList.add('s34-frl-pinned');
                }
                if (topic.classList.contains('unread-topic')) r.classList.add('s34-frl-unread');
            }
            const locked = r.cells[0].querySelector('.locked-topic');
            if (locked) { locked.classList.add('s34-frl-mark'); locked.textContent = locked.textContent.replace(/[()]/g, '').trim(); }
            r.cells[1].classList.add('s34-frl-by');
            r.cells[2].classList.add('s34-frl-when');
            r.cells[3].classList.add('s34-frl-lastby');
            r.cells[4].classList.add('s34-frl-replies');
        });
    }
    onReady(() => setTimeout(() => { try { setupForumList(); } catch (e) { console.warn('[steamy34] Forum:', e); } }, 0));

    const FR_CSS = `
        /* (4.0, 3.4) Forum - topic list */
        html.s34-frl #forum { max-width: 1100px; }
        html.s34-frl #forum #search form { display: flex; gap: 8px; }
        html.s34-frl #forum #search input[type="text"] { width: min(460px, 100%) !important; box-sizing: border-box; padding: 9px 14px !important; border-radius: 12px; font-size: 14px; }
        html.s34-frl #forum #search input[type="submit"], html.s34-frl #new_topic input[type="submit"] { padding: 8px 18px !important; border-radius: 12px; font-weight: 700; cursor: pointer; }
        html.s34-frl table.s34-frl-table thead { display: none; }
        html.s34-frl table.s34-frl-table, html.s34-frl table.s34-frl-table tbody { display: block; width: 100% !important; }
        html.s34-frl table.s34-frl-table tbody { display: flex; flex-direction: column; gap: 6px; }
        html.s34-frl tr.s34-frl-row {
            display: grid; grid-template-columns: minmax(0, 1fr) auto 190px; grid-template-areas: "title replies when" "by replies lastby";
            align-items: center; column-gap: 16px; row-gap: 2px; padding: 10px 16px; border-radius: 12px;
            background-color: var(--s34-panel, #1c1c20) !important; border: 1px solid var(--s34-border, #33333b) !important;
        }
        html.s34-frl tr.s34-frl-row:hover { background-color: var(--s34-panel-2, #26262c) !important; }
        html.s34-frl tr.s34-frl-row td { display: block; padding: 0 !important; border: 0 !important; background: none !important; width: auto !important; min-width: 0; }
        html.s34-frl tr.s34-frl-row td:first-child { grid-area: title; font-size: 14.5px; }
        html.s34-frl tr.s34-frl-row td:first-child a { font-weight: 700; text-decoration: none !important; }
        html.s34-frl tr.s34-frl-unread td:first-child a::before { content: ''; display: inline-block; width: 8px; height: 8px; margin-right: 8px; border-radius: 50%; vertical-align: 2px; background: #ff5f8f; }
        html.s34-frl td.s34-frl-by { grid-area: by; font-size: 12px; color: var(--s34-muted, #9a9aa3) !important; }
        html.s34-frl td.s34-frl-by::before { content: 'started by '; opacity: .7; }
        html.s34-frl td.s34-frl-when { grid-area: when; font-size: 12.5px; text-align: right; }
        html.s34-frl td.s34-frl-lastby { grid-area: lastby; font-size: 12px; text-align: right; color: var(--s34-muted, #9a9aa3) !important; }
        html.s34-frl td.s34-frl-lastby::before { content: 'last: '; opacity: .7; }
        html.s34-frl td.s34-frl-replies { grid-area: replies; align-self: center; min-width: 44px; text-align: center; padding: 4px 10px !important; border-radius: 99px !important;
            font: 700 12.5px system-ui, sans-serif; background-color: var(--s34-panel-2, #26262c) !important; }
        html.s34-frl td.s34-frl-replies::after { content: ' 💬'; font-size: 11px; }
        html.s34-frl .s34-frl-mark { display: inline-block; margin: 0 6px 0 0; padding: 1px 8px; border-radius: 99px; font: 700 10.5px/1.6 system-ui, sans-serif; text-transform: uppercase; letter-spacing: .5px; vertical-align: 2px;
            border: 1px solid var(--s34-border, #33333b); color: var(--s34-muted, #9a9aa3) !important; }
        html.s34-frl .s34-frl-sticky { border-color: rgba(255,95,143,.55); color: var(--s34-t-sticky, #ff8fb0) !important; }
        html.s34-frl .locked-topic.s34-frl-mark { margin: 0 0 0 6px; }
        html.s34-frl tr.s34-frl-pinned { border-left: 3px solid #ff5f8f !important; }
        html.s34-frl #new_topic { max-width: 640px; margin: 14px 0; padding: 18px 22px; border-radius: 16px; background-color: var(--s34-panel, #1c1c20) !important; border: 1px solid var(--s34-border, #33333b) !important; }
        html.s34-frl #new_topic input[type="text"], html.s34-frl #new_topic textarea { width: 100%; box-sizing: border-box; margin: 4px 0 10px; padding: 9px 12px !important; border-radius: 10px; font-size: 14px; }
        @media (max-width: 760px), (pointer: coarse) and (max-width: 1000px) {
            html.s34-frl tr.s34-frl-row { grid-template-columns: minmax(0, 1fr) auto; grid-template-areas: "title replies" "by replies" "when when"; padding: 10px 12px; }
            html.s34-frl td.s34-frl-when { text-align: left; font-size: 11.5px; color: var(--s34-muted, #9a9aa3) !important; }
            html.s34-frl td.s34-frl-lastby { display: none !important; }
        }

        /* (4.0, 3.4) Forum - a topic: posts as cards, quotes, the reply box */
        html.s34-frv #forum .post, html.s34-frv .response-list > .post {
            display: grid !important; grid-template-columns: 150px minmax(0, 1fr); gap: 16px; margin: 0 0 10px !important; padding: 14px 16px !important; box-sizing: border-box;
            background-color: var(--s34-panel, #1c1c20) !important; border: 1px solid var(--s34-border, #33333b) !important; border-radius: 14px; float: none !important; width: auto !important;
        }
        html.s34-frv #forum .post .author, html.s34-frv .response-list > .post .author { float: none !important; width: auto !important; margin: 0 !important; overflow-wrap: anywhere; font-size: 12px; color: var(--s34-muted, #9a9aa3) !important; }
        html.s34-frv #forum .post .author h6, html.s34-frv .response-list > .post .author h6 { margin: 0 0 4px !important; font-size: 14px; }
        html.s34-frv #forum .post .content, html.s34-frv .response-list > .post .content { float: none !important; width: auto !important; margin: 0 !important; min-width: 0; }
        html.s34-frv #forum .post .body, html.s34-frv .response-list > .post .body { line-height: 1.6; overflow-wrap: anywhere; }
        html.s34-frv #forum .post .footer, html.s34-frv .response-list > .post .footer { margin-top: 8px; font-size: 12px; opacity: .6; }
        html.s34-frv #forum .post:hover .footer, html.s34-frv .response-list > .post:hover .footer { opacity: 1; }
        html.s34-frv :is(.quote, blockquote) { margin: 8px 0 !important; padding: 8px 12px !important; border-left: 3px solid #8b3dff !important; border-radius: 0 10px 10px 0;
            background-color: var(--s34-panel-2, #26262c) !important; color: var(--s34-muted, #9a9aa3) !important; font-size: 13px; }
        html.s34-frv form textarea { width: 100%; max-width: 760px; box-sizing: border-box; min-height: 140px; padding: 10px 12px !important; border-radius: 12px; font-size: 14px; line-height: 1.5; }
        html.s34-frv form input[type="submit"] { padding: 8px 20px !important; border-radius: 12px; font-weight: 700; cursor: pointer; }
        @media (max-width: 760px), (pointer: coarse) and (max-width: 1000px) {
            html.s34-frv #forum .post, html.s34-frv .response-list > .post { grid-template-columns: 1fr; gap: 6px; padding: 12px !important; }
        }
            /* (4.0) White: the tag colours dark enough for a light page */
`;
    if (CONFIG.sitePages && params.get('page') === 'forum') {
        const view = params.get('s') === 'view';
        if (view) document.documentElement.classList.add('s34-frv');
        const st = document.createElement('style');
        st.id = 's34-forum-page';
        st.textContent = FR_CSS;
        (document.head || document.documentElement).appendChild(st);
    }
