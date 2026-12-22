    // ---- (4.0, 3.1) The Comments page in steamy34's look ----
    // rule34's list of the newest comments: every post with its comments under
    // it. steamy34 makes each post a card (bigger picture, user / date / score as
    // chips, only artist / character / series tags - "+N tags" shows the rest)
    // and the comments speech bubbles with a letter avatar; Report and "Reply on
    // the post" show while you point at one. A switch on top: "Only posts I
    // follow" (artists, characters and series you follow). Everything stays
    // rule34's own markup - restyled and added to, never copied - so its vote
    // and report links keep working, and the blacklist hiding (17) still works.
    // Setting sitePages (rule34's other pages in steamy34's look).
    const CMP_FOLLOW_KEY = 'steamy34_cmp_following';
    function commentPostTags(post) {
        const sc = Array.from(post.querySelectorAll('script')).map(s => s.textContent).join(' ');
        const m = sc.match(/posts\.tags\[\d+\]\s*=\s*'((?:\\.|[^'\\])*)'/);
        if (m) return m[1].replace(/\\(.)/g, '$1').toLowerCase().split(/\s+/).filter(Boolean);
        // (the picture's tooltip - steamy34 keeps it in data-s34-tags - or the tag links)
        const img = post.querySelector('.col1 img');
        const t = img && (img.dataset.s34Tags || img.getAttribute('title'));
        if (t) return t.toLowerCase().split(/\s+/).filter(Boolean);
        return Array.from(post.querySelectorAll('.col2 .tags a')).map(a => a.textContent.trim().toLowerCase().replace(/\s+/g, '_')).filter(Boolean);
    }
    function setupCommentsPage() {
        if (!CONFIG.sitePages || params.get('page') !== 'comment' || document.querySelector('.s34-cmp-bar')) return;
        const list = document.querySelector('#comment-list');
        if (!list) return;
        const posts = Array.from(list.querySelectorAll(':scope > div.post[id^="p"]'));
        if (!posts.length) return;
        document.documentElement.classList.add('s34-cmp');

        const followed = new Set((getFollowing().artists || []).map(a => String(a.tag).toLowerCase()));
        posts.forEach(post => {
            const id = post.id.slice(1);
            post.classList.add('s34-cmp-card');
            post.dataset.s34Follow = commentPostTags(post).some(t => followed.has(t)) ? '1' : '';
            // tags: the important ones show, the rest behind "+N tags"
            const tags = post.querySelector('.col2 .tags');
            if (tags) {
                tags.removeAttribute('style'); // (rule34's fixed 700px)
                const rest = tags.querySelectorAll('.tag-type-general, .tag-type-metadata').length;
                if (rest) {
                    const more = document.createElement('button');
                    more.type = 'button';
                    more.className = 's34-cmp-more';
                    more.textContent = '+' + rest + ' tags';
                    more.addEventListener('click', () => {
                        const open = post.classList.toggle('s34-cmp-alltags');
                        more.textContent = open ? 'Fewer tags' : '+' + rest + ' tags';
                    });
                    tags.appendChild(more);
                }
            }
            // "Reply on the post" in the header (rule34's list has no reply box)
            const head = post.querySelector('.col2 .header > div');
            if (head && !head.querySelector('.s34-cmp-reply')) {
                const a = document.createElement('a');
                a.className = 's34-cmp-reply';
                a.href = 'index.php?page=post&s=view&id=' + id + '#comments';
                a.textContent = '↩ Reply on the post';
                head.appendChild(a);
            }
            // comments: a letter avatar before the name
            post.querySelectorAll('.response-list > div.post[id^="c"]').forEach(c => {
                const name = c.querySelector('.author h6');
                if (!name || c.querySelector('.s34-cmp-av')) return;
                const t = name.textContent.trim();
                const av = document.createElement('span');
                av.className = 's34-cmp-av';
                av.textContent = (t[0] || '?').toUpperCase();
                // the same colour for the same name, every time
                let h = 0;
                for (const ch of t) h = (h * 31 + ch.charCodeAt(0)) % 360;
                av.style.setProperty('--h', h);
                name.before(av);
            });
        });

        // The bar on top: how many posts, "Only posts I follow"
        const bar = document.createElement('div');
        bar.className = 's34-cmp-bar';
        bar.innerHTML = '<b>Newest comments</b><span class="s34-cmp-count"></span><label class="s34-cmp-switch"><input type="checkbox"><span>Only posts I follow</span></label>';
        const box = bar.querySelector('input');
        const count = bar.querySelector('.s34-cmp-count');
        const apply = () => {
            let on = false;
            try { on = !!GM_getValue(CMP_FOLLOW_KEY, false); } catch (e) {}
            box.checked = on;
            document.documentElement.classList.toggle('s34-cmp-onlyfollow', on);
            const shown = on ? posts.filter(p => p.dataset.s34Follow).length : posts.length;
            count.textContent = shown + (shown === 1 ? ' post' : ' posts') + (on && !shown ? ' – none of them from who you follow on this page' : '');
        };
        box.addEventListener('change', () => { try { GM_setValue(CMP_FOLLOW_KEY, box.checked); } catch (e) {} apply(); });
        if (!followed.size) { box.disabled = true; bar.querySelector('.s34-cmp-switch').title = 'Follow an artist, character or series first (the bell next to it)'; }
        list.prepend(bar);
        apply();
    }
    onReady(() => setTimeout(() => { try { setupCommentsPage(); } catch (e) { console.warn('[steamy34] Comments page:', e); } }, 0));

    const CMP_CSS = `
        /* (4.0, 3.1) Comments page */
        html.s34-cmp #comment-list { max-width: 1060px; }
        html.s34-cmp .s34-cmp-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; margin: 4px 0 16px; padding: 12px 16px; border-radius: 14px;
            background-color: var(--s34-panel, #1c1c20) !important; border: 1px solid var(--s34-border, #33333b) !important; }
        html.s34-cmp .s34-cmp-bar b { font-size: 16px; font-weight: 800; }
        html.s34-cmp .s34-cmp-count { color: var(--s34-muted, #9a9aa3) !important; font-size: 13px; }
        html.s34-cmp .s34-cmp-switch { margin-left: auto; display: inline-flex; align-items: center; gap: 8px; cursor: pointer; font: 600 13px system-ui, sans-serif; }
        html.s34-cmp .s34-cmp-switch input { width: 16px; height: 16px; accent-color: #ff5f8f; }
        html.s34-cmp .s34-cmp-switch:has(input:disabled) { opacity: .5; cursor: default; }
        html.s34-cmp.s34-cmp-onlyfollow div.post.s34-cmp-card:not([data-s34-follow="1"]) { display: none !important; }
        /* (the card's display: flex must never show a post the blacklist hides - 17-infinite-scroll) */
        html.s34-cmp:not(.s34-bl-posts-shown) div.post.s34-cmp-card.s34-bl-post { display: none !important; }
        html.s34-cmp div.post.s34-cmp-card {
            display: flex !important; gap: 18px; align-items: flex-start; margin: 0 0 14px !important; padding: 14px !important; box-sizing: border-box;
            background-color: var(--s34-panel, #1c1c20) !important; border: 1px solid var(--s34-border, #33333b) !important; border-radius: 16px; overflow: visible;
        }
        html.s34-cmp div.post.s34-cmp-card > .col1 { flex: none; width: 170px !important; float: none !important; margin: 0 !important; text-align: center; }
        html.s34-cmp div.post.s34-cmp-card > .col1 img { max-width: 170px; max-height: 220px; width: auto; height: auto; border-radius: 10px; display: block; margin: 0 auto; }
        html.s34-cmp div.post.s34-cmp-card > .col2 { flex: 1; min-width: 0; float: none !important; width: auto !important; margin: 0 !important; }
        html.s34-cmp .s34-cmp-card .header > div:first-child { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 12.5px; color: var(--s34-muted, #9a9aa3) !important; }
        html.s34-cmp .s34-cmp-card .header .info { display: inline-flex; gap: 5px; align-items: center; padding: 3px 10px; border-radius: 99px; margin: 0 !important;
            background-color: var(--s34-panel-2, #26262c) !important; border: 1px solid var(--s34-border, #33333b) !important; }
        html.s34-cmp .s34-cmp-card .header .info strong { font-weight: 600; color: var(--s34-muted, #9a9aa3) !important; }
        html.s34-cmp .s34-cmp-card .s34-cmp-reply { margin-left: auto; font-weight: 600; opacity: 0; transition: opacity .15s ease; text-decoration: none !important; }
        html.s34-cmp .s34-cmp-card:hover .s34-cmp-reply, html.s34-cmp .s34-cmp-reply:focus-visible { opacity: 1; }
        html.s34-cmp .s34-cmp-card .tags { display: flex; flex-wrap: wrap; gap: 5px; margin: 10px 0 4px; width: auto !important; font-size: 12.5px; }
        html.s34-cmp .s34-cmp-card .tags > strong { display: none; }
        html.s34-cmp .s34-cmp-card .tags > span { padding: 2px 9px; border-radius: 99px; border: 1px solid var(--s34-border, #33333b) !important; }
        html.s34-cmp .s34-cmp-card .tags > span a { text-decoration: none !important; }
        html.s34-cmp .s34-cmp-card:not(.s34-cmp-alltags) .tags > span:is(.tag-type-general, .tag-type-metadata) { display: none; }
        html.s34-cmp .s34-cmp-card .tags > span.tag-type-artist a { color: var(--s34-t-artist, #ff8a80) !important; }
        html.s34-cmp .s34-cmp-card .tags > span.tag-type-character a { color: var(--s34-t-char, #7ee07e) !important; }
        html.s34-cmp .s34-cmp-card .tags > span.tag-type-copyright a { color: var(--s34-t-copy, #d68cff) !important; }
        html.s34-cmp .s34-cmp-more { padding: 2px 10px !important; border-radius: 99px; font-size: 12px; cursor: pointer; background: none !important; color: var(--s34-muted, #9a9aa3) !important; border: 1px dashed var(--s34-border, #33333b) !important; }
        /* comments: speech bubbles */
        html.s34-cmp .s34-cmp-card .response-list { display: flex; flex-direction: column; gap: 10px; margin-top: 12px; }
        html.s34-cmp .s34-cmp-card .response-list > div.post { display: grid !important; grid-template-columns: 34px 1fr; column-gap: 10px; margin: 0 !important; padding: 0 !important;
            background: none !important; border: 0 !important; float: none !important; width: auto !important; }
        html.s34-cmp .response-list .author { grid-column: 1 / -1; display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 8px; width: auto !important; float: none !important; margin: 0 0 3px !important; padding: 0 !important; }
        html.s34-cmp .response-list .author br { display: none; }
        html.s34-cmp .response-list .author h6 { margin: 0 !important; font-size: 13px; }
        html.s34-cmp .response-list .author .date { font-size: 11.5px; color: var(--s34-muted, #9a9aa3) !important; }
        html.s34-cmp .s34-cmp-av { align-self: center; width: 26px; height: 26px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; margin-right: 2px;
            font: 800 12px/1 system-ui, sans-serif; color: #fff !important; background-color: hsl(var(--h, 300), 55%, 33%) !important; }
        html.s34-cmp .response-list .content { grid-column: 1 / -1; position: relative; margin: 0 0 0 34px !important; padding: 10px 14px !important; float: none !important; width: auto !important;
            border-radius: 4px 14px 14px 14px; background-color: var(--s34-panel-2, #26262c) !important; border: 1px solid var(--s34-border, #33333b) !important; }
        html.s34-cmp .response-list .content .body { line-height: 1.5; overflow-wrap: anywhere; }
        html.s34-cmp .response-list .content .footer { position: absolute; right: 10px; top: -22px; font-size: 11.5px; opacity: 0; transition: opacity .15s ease; }
        html.s34-cmp .response-list > div.post:hover .content .footer, html.s34-cmp .response-list .content .footer:focus-within { opacity: 1; }
        html.s34-cmp .response-list .content .footer a { color: var(--s34-muted, #9a9aa3) !important; }
        html.s34-cmp #paginator { margin: 18px 0; }
        @media (max-width: 760px), (pointer: coarse) and (max-width: 1000px) {
            html.s34-cmp div.post.s34-cmp-card { flex-direction: column; gap: 10px; padding: 12px !important; }
            html.s34-cmp div.post.s34-cmp-card > .col1 { width: 100% !important; }
            html.s34-cmp div.post.s34-cmp-card > .col1 img { max-width: 100%; max-height: 260px; }
            html.s34-cmp .s34-cmp-card .s34-cmp-reply, html.s34-cmp .response-list .content .footer { opacity: 1; }
            html.s34-cmp .response-list .content .footer { position: static; margin-top: 6px; }
            html.s34-cmp .s34-cmp-switch { margin-left: 0; }
        }
            /* (4.0) White: the tag colours dark enough for a light page */
`;
    if (CONFIG.sitePages && params.get('page') === 'comment') {
        const st = document.createElement('style');
        st.id = 's34-comments-page';
        st.textContent = CMP_CSS;
        (document.head || document.documentElement).appendChild(st);
    }
