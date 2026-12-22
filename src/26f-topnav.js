    // ---- (4.0) The new top menu ----
    // rule34 has two rows: the sections, and below them the pages of the
    // section you're on only. steamy34 makes it one row: every section opens
    // its pages when you point at it (or tab to it), links that do nothing are
    // left out, Other Sites / Discord / X and My Account sit on the right.
    // rule34's own menu stays in the page and is only rearranged (order, CSS):
    // its links and texts stay live - a section rule34 adds shows up by itself.
    const TOPNAV_SUBS = {
        posts: [
            ['Video', 'video'],
            ['Random', 'random'],
            ['My Favorites', 'fav'],
            ['Upload', 'index.php?page=post&s=add'],
            ['Upload Video', 'index.php?page=post&s=addVideo']
        ],
        aliases: [['Add', 'index.php?page=alias&s=add']],
        artists: [['Add artist', 'index.php?page=artist&s=create']],
        tags: [['Edit', 'index.php?page=tags&s=edit']],
        pools: [['New', 'index.php?page=pool&s=add'], ['Help', 'index.php?page=help&topic=pool']],
        forum: [['New topic', 'newtopic'], ['Help', 'index.php?page=help&topic=forum']],
        help: [
            ['Posts', 'index.php?page=help&topic=post'],
            ['Search cheatsheet', 'index.php?page=help&topic=cheatsheet'],
            ['About', 'index.php?page=about'],
            ['TOS', 'index.php?page=tos'],
            ['Contact Us', 'mailto:staff@booru.org'],
            ['DMCA', 'mailto:dmca@booru.org']
        ],
        account: [
            ['My Profile', 'profile'],
            ['My Mail', 'index.php?page=gmail&s=list'],
            ['My Favorites', 'fav'],
            ['Options', 'index.php?page=account&s=options'],
            ['Change Password', 'index.php?page=account&s=change_password'],
            ['Change E-Mail', 'index.php?page=account&s=change_email'],
            ['Two-factor authentication', 'index.php?page=account&s=security'],
            ['Log out', 'logout']
        ]
    };
    // A section of rule34's menu, from its link
    function topNavKind(a) {
        const href = (a && a.getAttribute('href')) || '';
        let u;
        try { u = new URL(href, location.href); } catch (e) { return 'other'; }
        if (/discord\./i.test(u.hostname)) return 'discord';
        if (/(^|\.)(x|twitter)\.com$/i.test(u.hostname)) return 'x';
        if (u.hostname && u.hostname !== location.hostname) return 'other';
        if (/link\.php$/i.test(u.pathname)) return 'sites';
        const page = u.searchParams.get('page');
        return ({ account: 'account', post: 'posts', comment: 'comments', wiki: 'wiki', alias: 'aliases', artist: 'artists', tags: 'tags', pool: 'pools', forum: 'forum', icame: 'icame', help: 'help' })[page] || 'other';
    }
    // (rule34's log-in cookie; the password cookie may be hidden from scripts)
    const TOPNAV_RANDOM_URL = 'index.php?page=post&s=list&tags=sort%3Arandom#s34-random';
    const TOPNAV_VIDEO_URL = 'index.php?page=post&s=list&tags=video';
    // (the posts page from the menu's Random: open the first post in the popup)
    function openRandomInPopup() {
        if (!/^#s34-(random|first)$/.test(location.hash) || params.get('page') !== 'post' || params.get('s') !== 'list') return;
        try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
        let tries = 0;
        const go = () => {
            const thumb = Array.from(document.querySelectorAll('.image-list span.thumb')).find(t => t.offsetParent !== null && t.querySelector('a[href*="s=view"]'));
            if (thumb) { openPopup(thumb); return; }
            if (++tries < 20) setTimeout(go, 250);
        };
        setTimeout(go, 400);
    }
    const topNavLoggedIn = () => !!readSiteCookie('user_id');
    // The pages of one section: rule34's own second row when it's this
    // section (live), plus the known ones; without the ones that do nothing
    function topNavSubs(kind, mainHref, liveRow) {
        const out = [], seen = new Set();
        // (one key per address: the same page with its parts in another order is the same)
        const norm = h => { try { const u = new URL(h, location.href); return u.protocol === 'mailto:' ? u.href.toLowerCase() : (u.pathname.replace(/^.*\//, '') + '?' + Array.from(u.searchParams).sort().map(p => p.join('=')).join('&')).toLowerCase(); } catch (e) { return h; } };
        const main = norm(mainHref || '');
        const id = myUserId();
        const add = (text, href, extra) => {
            const k = extra && extra.newTopic ? 'newtopic' : norm(href);
            const t = 'text:' + String(text).toLowerCase();
            if (!href || seen.has(k) || seen.has(t) || k === main) return;
            seen.add(k);
            seen.add(t);
            out.push(Object.assign({ text, href }, extra || {}));
        };
        (TOPNAV_SUBS[kind] || []).forEach(([text, href]) => {
            if (href === 'fav') { if (id) add(text, 'index.php?page=favorites&s=view&id=' + id); return; }
            if (href === 'profile') { if (id) add(text, 'index.php?page=account&s=profile&id=' + id); return; }
            if (href === 'logout') { if (topNavLoggedIn()) add(text, 'index.php?page=account&s=login&code=01', { logout: true }); return; }
            if (href === 'newtopic') { add(text, 'index.php?page=forum&s=list#s34-newtopic', { newTopic: true }); return; }
            if (href === 'video') {
                // (4.0) like Random: the videos with the first one in the popup - or the plain search
                const own = liveRow.find(l => /[?&]tags=video(&|$)/.test(l.href));
                add(own ? own.text : text, TOPNAV_VIDEO_URL + (CONFIG.randomLink === 'classic' ? '' : '#s34-first'));
                if (own) seen.add(norm(own.href));
                return;
            }
            if (href === 'random') {
                // (4.0) posts in random order with the first one in the popup - or rule34's own Random page
                const own = liveRow.find(l => /s=random\b/.test(l.href));
                add(own ? own.text : text, CONFIG.randomLink === 'classic' ? 'index.php?page=post&s=random' : TOPNAV_RANDOM_URL);
                if (own) seen.add(norm(own.href)); // (rule34's own Random link isn't added a second time)
                return;
            }
            // (rule34's own link wins when it has the same address or name - it's live)
            const live = liveRow.find(l => norm(l.href) === norm(href)) || liveRow.find(l => !l.onclick && l.text.toLowerCase() === text.toLowerCase());
            add(live ? live.text : text, live ? live.href : href);
        });
        if (kind === 'account' && !topNavLoggedIn()) add('Log in', 'index.php?page=account&s=login&code=00');
        // rule34's own links of this section that steamy34 doesn't know yet
        liveRow.forEach(l => {
            if (/#$/.test(l.href) && !l.onclick) return;           // "Help" that does nothing
            if (l.newTopic) return;                                  // (already in)
            if (kind === 'account' && /s=home/.test(l.href)) return; // "Home" = My Account itself
            if (kind === 'wiki' && /s=create/.test(l.href)) return;  // not allowed for normal accounts
            if (kind === 'posts' && (/page=(about|tos|help)\b|^mailto:/i.test(l.href) || /^(about|tos|help|contact us|dmca)$/i.test(l.text))) return; // (under Help now)
            add(l.text, l.href, l.onclick ? { el: l.el } : null);
        });
        return out;
    }
    // The menu as groups: each section with its pages
    function topNavGroups() {
        const nav = document.querySelector('#navbar');
        if (!nav) return [];
        const sub = document.querySelector('#subnavbar');
        const liveRow = sub ? Array.from(sub.querySelectorAll('a[href]')).map(a => ({
            text: a.textContent.replace(/\s+/g, ' ').trim(), href: a.getAttribute('href'),
            onclick: a.hasAttribute('onclick'), newTopic: /toggleNewTopicForm/.test(a.getAttribute('onclick') || ''), el: a
        })).filter(l => l.text) : [];
        const groups = [];
        nav.querySelectorAll(':scope > li').forEach(li => {
            const a = li.querySelector(':scope > a');
            if (!a || li.classList.contains('s34-nav-steamy')) return;
            const kind = topNavKind(a);
            const current = li.classList.contains('current-page') || /current/.test(li.className);
            groups.push({ li, a, kind, current, text: a.textContent.replace(/\s+/g, ' ').trim(), href: a.getAttribute('href'),
                subs: topNavSubs(kind, a.getAttribute('href'), current ? liveRow : []) });
        });
        return groups;
    }
    // Where the page you're on sits in a section's list
    function topNavIsHere(href) {
        let u;
        // ((4.0) "…&id=5#" - a link that only does something on click, e.g. a pool's
        // Delete - is not "the page you're on", even though its address is)
        if (/#/.test(String(href))) return false;
        try { u = new URL(href, location.href); } catch (e) { return false; }
        if (u.origin !== location.origin || u.hash) return false;
        const here = new URLSearchParams(location.search);
        for (const [k, v] of u.searchParams) if ((here.get(k) || '').toLowerCase() !== v.toLowerCase()) return false;
        return u.searchParams.has('page');
    }
    // A sub link that does something on click: Log out (rule34's own form, a
    // POST) and New topic (rule34's toggle on the forum page, else go there)
    function topNavAct(s, e) {
        // rule34's own link that acts on click: click that one (its own script runs)
        if (s.el && s.el.isConnected) { e.preventDefault(); s.el.click(); return; }
        if (s.logout) {
            e.preventDefault();
            const f = document.createElement('form');
            f.method = 'post';
            f.action = s.href;
            f.style.display = 'none';
            document.body.appendChild(f);
            f.submit();
            return;
        }
        if (s.newTopic) {
            const own = document.querySelector('#subnavbar a[onclick*="toggleNewTopicForm"]');
            if (own) { e.preventDefault(); own.click(); }
        }
    }
    // (on the forum page from another page's "New topic": open the form)
    function topNavOpenNewTopic() {
        if (location.hash !== '#s34-newtopic') return;
        const own = document.querySelector('#subnavbar a[onclick*="toggleNewTopicForm"]');
        if (own) setTimeout(() => { try { own.click(); history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }, 300);
    }

    const TOPNAV_X_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3zm-1.08 16.2h1.7L7.4 4.73H5.58L16.67 19.2z"/></svg>';
    const TOPNAV_ORDER = { posts: 1, comments: 2, wiki: 3, aliases: 4, artists: 5, tags: 6, pools: 7, forum: 8, icame: 9, help: 10, other: 21, sites: 22, discord: 23, x: 24, account: 25 };
    function buildTopNav() {
        if (!CONFIG.topMenu) return;
        const nav = document.querySelector('#navbar');
        if (!nav || nav.querySelector('.s34-nav-drop')) return;
        const groups = topNavGroups();
        if (groups.length < 4) return; // (not rule34's menu)
        // (the header gets lower - rule34's second row folds away. A post page
        // already scrolled to its picture stays there: the page moves back down)
        const header = document.querySelector('#header') || nav;
        const bottomBefore = header.getBoundingClientRect().bottom;
        groups.forEach(g => {
            g.li.classList.add('s34-nav-' + g.kind);
            g.li.style.order = TOPNAV_ORDER[g.kind] || 20;
            // Discord and X as small icons (their names stay as the tooltip)
            if ((g.kind === 'discord' || g.kind === 'x') && !g.a.querySelector('svg')) {
                g.a.title = g.text;
                g.a.setAttribute('aria-label', g.text);
                const label = document.createElement('span');
                label.className = 's34-nav-label';
                label.append(...g.a.childNodes);
                g.a.innerHTML = g.kind === 'discord' ? DISCORD_SVG : TOPNAV_X_SVG;
                g.a.appendChild(label);
            }
            if (!g.subs.length) return;
            g.li.classList.add('s34-has-drop');
            g.a.setAttribute('aria-haspopup', 'true');
            const drop = document.createElement('ul');
            drop.className = 's34-nav-drop';
            if (g.kind === 'account' || g.kind === 'help') drop.classList.add('s34-nav-drop-end');
            g.subs.forEach(s => {
                const li = document.createElement('li');
                const a = document.createElement('a');
                a.href = s.href;
                a.textContent = s.text;
                if (s.logout) li.className = 's34-nav-sep';
                if (/^mailto:/i.test(s.href)) a.title = s.href.slice(7);
                if (topNavIsHere(s.href)) li.classList.add('s34-sub-current');
                if (s.logout || s.newTopic || s.el) a.addEventListener('click', e => topNavAct(s, e));
                li.appendChild(a);
                drop.appendChild(li);
            });
            g.li.appendChild(drop);
        });
        // The small row at the top right: Other Sites, Discord, X (and what else
        // rule34 links to outside its own pages), My Account, steamy34
        const util = document.createElement('ul');
        util.className = 's34-nav-util';
        util.setAttribute('aria-label', 'Account and links');
        groups.filter(g => TOPNAV_ORDER[g.kind] > 20 || !TOPNAV_ORDER[g.kind]).sort((x, y) => (TOPNAV_ORDER[x.kind] || 20) - (TOPNAV_ORDER[y.kind] || 20)).forEach(g => { g.li.style.order = ''; util.appendChild(g.li); });
        const gear = nav.querySelector('li.s34-nav-steamy');
        if (gear) util.appendChild(gear);
        const title = document.querySelector('#site-title');
        (title || nav).after(util);
        // Esc closes a menu you opened with the keyboard
        [nav, util].forEach(nav => nav.addEventListener('keydown', e => {
            if (e.key !== 'Escape') return;
            const li = e.target.closest && e.target.closest('li.s34-has-drop');
            if (li) { li.querySelector(':scope > a').focus(); li.classList.add('s34-drop-shut'); }
        }));
        [nav, util].forEach(nav => {
            nav.addEventListener('focusout', e => { const li = e.target.closest && e.target.closest('li.s34-has-drop'); if (li && !li.contains(e.relatedTarget)) li.classList.remove('s34-drop-shut'); });
            nav.addEventListener('mouseleave', () => nav.querySelectorAll('.s34-drop-shut').forEach(li => li.classList.remove('s34-drop-shut')));
        });
        document.documentElement.classList.add('s34-topnav');
        const moved = header.getBoundingClientRect().bottom - bottomBefore;
        if (moved && window.scrollY > 0) window.scrollBy(0, moved);
    }
    onReady(() => {
        try { buildTopNav(); } catch (e) { console.warn('[steamy34] Top menu:', e); }
        try { topNavOpenNewTopic(); } catch (e) {}
        try { openRandomInPopup(); } catch (e) {}
    });
