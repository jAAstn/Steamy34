    // ---- (4.0) My Account as one page ----
    // rule34 spreads your account over many pages (My Account, My Profile, My
    // Mail, Options, Change Password, Change E-Mail, Two-factor). steamy34 gives
    // them one frame: the same list on the left on each of them, the page you're
    // on lit, and rule34's own page beside it. Nothing of rule34's page is moved
    // or copied - its texts, forms and Cloudflare boxes stay exactly as sent
    // (a moved Cloudflare box would reload). Setting accountPages; computers get
    // the list on the left.
    const ACCP_ITEMS = [
        { key: 'home', title: 'Overview', icon: 'user', href: 'index.php?page=account&s=home' },
        { key: 'profile', title: 'My Profile', icon: 'user', href: 'profile' },
        { key: 'mail', title: 'My Mail', icon: 'mail', href: 'index.php?page=gmail&s=list' },
        { key: 'fav', title: 'My Favorites', icon: 'heart', href: 'fav' },
        { key: 'options', title: 'Options', icon: 'sliders', href: 'index.php?page=account&s=options' },
        { key: 'password', title: 'Change Password', icon: 'key', href: 'index.php?page=account&s=change_password', group: 'Security' },
        { key: 'email', title: 'Change E-Mail', icon: 'at', href: 'index.php?page=account&s=change_email', group: 'Security' },
        { key: 'security', title: 'Two-factor authentication', icon: 'shield', href: 'index.php?page=account&s=security', group: 'Security' }
    ];
    // Which account page this is ('' = not one)
    function accountPageKey() {
        const page = (params.get('page') || '').toLowerCase(), s = (params.get('s') || '').toLowerCase();
        if (page === 'gmail') return 'mail';
        if (page === 'favorites' && s === 'view') return 'fav'; // ((4.0) yours only - checked once the page is there)
        if (page !== 'account') return '';
        // (a profile: whether it's yours is decided once the page is there - isOwnProfile)
        if (s === 'profile') return 'profile';
        return ({ home: 'home', '': 'home', options: 'options', change_password: 'password', change_email: 'email', security: 'security' })[s] || '';
    }
    // Your own profile: its "Favorites" link (or the address) carries your user number.
    // (rule34's profile links come with ?id= or ?uname= - the page itself tells)
    function isOwnProfile() {
        const id = myUserId();
        if (!id) return false;
        if (params.get('id') === id) return true;
        const fav = document.querySelector('#content a[href*="page=favorites"][href*="s=view"][href*="id="]');
        return !!fav && (fav.getAttribute('href').match(/[?&]id=(\d+)/) || [])[1] === id;
    }
    function setupAccountOnePage() {
        if (!CONFIG.accountPages || document.querySelector('.s34-accnav')) return;
        const key = accountPageKey();
        if (!key || (key === 'profile' && !isOwnProfile()) || (key === 'fav' && (!myUserId() || params.get('id') !== myUserId()))) return;
        // (logged out: rule34 shows its log-in form - no frame around it)
        const own = document.querySelector('#user-index form[action*="code=01"], #user-edit, #user-security, #pminbox, input[name="oldpw"], form[action*="change_email"]');
        if (!own && key !== 'profile' && key !== 'fav') return;
        const header = document.querySelector('#header');
        if (!header) return;
        const id = myUserId();

        const nav = document.createElement('nav');
        nav.className = 's34-accnav';
        nav.setAttribute('aria-label', 'My Account');
        nav.innerHTML = '<div class="s34-accnav-head"><span class="s34-acc-avatar">' + accIcon('user') + '</span><b>My Account</b></div>';
        let group = '';
        ACCP_ITEMS.forEach(it => {
            let href = it.href;
            if (href === 'fav') { if (!id) return; href = 'index.php?page=favorites&s=view&id=' + id; }
            if (href === 'profile') { if (!id) return; href = 'index.php?page=account&s=profile&id=' + id; }
            if ((it.group || '') !== group) {
                group = it.group || '';
                const l = document.createElement('div');
                l.className = 's34-accnav-label';
                l.textContent = group;
                nav.appendChild(l);
            }
            const a = document.createElement('a');
            a.href = href;
            a.className = 's34-accnav-item' + (it.key === key ? ' s34-on' : '');
            if (it.key === key) a.setAttribute('aria-current', 'page');
            a.dataset.acc = it.key;
            a.innerHTML = accIcon(it.icon) + '<span></span>' + (it.away ? '<i aria-hidden="true">↗</i>' : '');
            a.querySelector('span').textContent = it.title;
            nav.appendChild(a);
        });
        // Log out: rule34's own form (a POST) - on the overview its own button
        const out = document.createElement('button');
        out.type = 'button';
        out.className = 's34-accnav-item s34-accnav-out';
        out.innerHTML = accIcon('out') + '<span>Log out</span>';
        out.addEventListener('click', e => {
            const own = document.querySelector('#user-index form[action*="code=01"] button, #user-index form[action*="code=01"] input[type="submit"]');
            if (own) { own.click(); return; }
            topNavAct({ logout: true, href: 'index.php?page=account&s=login&code=01' }, e);
        });
        nav.appendChild(out);

        header.after(nav);
        document.documentElement.classList.add('s34-accp', 's34-accp-' + key);
        // (the list sits right under the header - the header's height differs per page and mode)
        const place = () => { try { nav.style.top = Math.round(header.getBoundingClientRect().bottom + window.scrollY + 14) + 'px'; } catch (e) {} };
        place();
        window.addEventListener('resize', place);
        window.addEventListener('load', place);
        if (typeof ResizeObserver === 'function') new ResizeObserver(place).observe(header);
    }
    onReady(() => { try { setupAccountOnePage(); } catch (e) { console.warn('[steamy34] My Account:', e); } });

    const ACCP_CSS = `
        /* (4.0) My Account as one page */
        html.s34-accp body { padding-left: 276px !important; box-sizing: border-box; }
        html.s34-accp #header { margin-left: -276px !important; }
        .s34-accnav {
            position: absolute; left: 16px; top: 120px; width: 240px; z-index: 5; box-sizing: border-box;
            display: flex; flex-direction: column; gap: 2px; padding: 12px;
            background-color: var(--s34-panel, #1c1c20) !important; border: 1px solid var(--s34-border, #33333b) !important; border-radius: 16px;
        }
        .s34-accnav-head { display: flex; align-items: center; gap: 10px; padding: 4px 6px 10px; margin-bottom: 4px; border-bottom: 1px solid var(--s34-border, #33333b); }
        .s34-accnav-head b { font-size: 16px; font-weight: 800; }
        .s34-accnav-head .s34-acc-avatar { width: 34px; height: 34px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #ff5f8f, #8b3dff) !important; color: #fff !important; }
        .s34-accnav-label { margin: 12px 8px 4px; font: 700 10.5px/1 system-ui, sans-serif; letter-spacing: 1px; text-transform: uppercase; color: var(--s34-muted, #9a9aa3) !important; }
        .s34-accnav-label:empty { display: none; }
        .s34-accnav .s34-accnav-item {
            display: flex; align-items: center; gap: 10px; width: 100%; box-sizing: border-box;
            padding: 8px 10px !important; border-radius: 10px; border: 1px solid transparent !important;
            font: 600 13.5px/1.25 system-ui, sans-serif; text-align: left; text-decoration: none !important; cursor: pointer;
            background: none !important; color: var(--s34-fg, #dcdce0) !important;
        }
        .s34-accnav .s34-accnav-item svg { flex: none; opacity: .75; }
        .s34-accnav .s34-accnav-item span { flex: 1; min-width: 0; }
        .s34-accnav .s34-accnav-item i { font-style: normal; opacity: .5; }
        .s34-accnav .s34-accnav-item:hover { background-color: var(--s34-panel-2, #26262c) !important; }
        .s34-accnav .s34-accnav-item.s34-on { background-color: var(--s34-panel-2, #26262c) !important; border-color: var(--s34-border, #33333b) !important; box-shadow: inset 3px 0 0 #2f5fbf; }
        .s34-accnav .s34-accnav-item.s34-on svg { opacity: 1; }
        .s34-accnav .s34-accnav-out { margin-top: 10px; color: var(--s34-muted, #9a9aa3) !important; }
        /* the overview's own Log out and the tiles that repeat the list: the list has them */
        html.s34-accp .s34-acc-headbtns { display: none; }
        /* rule34's plain forms (password, e-mail, two-factor) as a calm card */
        html.s34-accp-password body > div[style*="padding-left"], html.s34-accp-email body > div[style*="padding-left"],
        html.s34-accp-security #user-security {
            max-width: 560px; margin-top: 8px; padding: 22px 26px !important; box-sizing: border-box;
            background-color: var(--s34-panel, #1c1c20) !important; border: 1px solid var(--s34-border, #33333b) !important; border-radius: 16px;
        }
        html.s34-accp-password body > div[style*="padding-left"] input:not([type="submit"]):not([type="hidden"]),
        html.s34-accp-email body > div[style*="padding-left"] input:not([type="submit"]):not([type="hidden"]),
        html.s34-accp-security #user-security input:not([type="submit"]):not([type="hidden"]) {
            width: 100%; max-width: 360px; box-sizing: border-box; margin: 4px 0 12px; padding: 8px 10px !important; border-radius: 9px; font-size: 14px;
        }
        html.s34-accp-password body > div[style*="padding-left"] input[type="submit"],
        html.s34-accp-email body > div[style*="padding-left"] input[type="submit"],
        html.s34-accp-security #user-security input[type="submit"] {
            padding: 8px 20px !important; border-radius: 10px; font-weight: 700; cursor: pointer;
            background: linear-gradient(135deg, #ff5f8f, #8b3dff) !important; border: 0 !important; color: #fff !important;
        }
        html.s34-accp-password body > div[style*="padding-left"] table, html.s34-accp-email body > div[style*="padding-left"] table,
        html.s34-accp-security #user-security table { width: 100%; }
        /* your profile: rule34's facts as a card, the recent favourites in a row */
        html.s34-accp-profile #content > h2 { font-size: 24px !important; font-weight: 800; margin: 4px 0 12px !important; }
        html.s34-accp-profile #content > div > table.highlightable { width: 100% !important; max-width: 620px !important; border-collapse: separate !important; border-spacing: 0; overflow: hidden;
            background-color: var(--s34-panel, #1c1c20) !important; border: 1px solid var(--s34-border, #33333b) !important; border-radius: 16px; }
        html.s34-accp-profile #content > div > table.highlightable td { padding: 8px 16px !important; border: 0 !important; border-bottom: 1px solid var(--s34-border, #33333b) !important; background: none !important; font-size: 13.5px; }
        html.s34-accp-profile #content > div > table.highlightable tr:last-child td { border-bottom: 0 !important; }
        html.s34-accp-profile #content > div > table.highlightable td:first-child { width: 38%; color: var(--s34-muted, #9a9aa3) !important; }
        html.s34-accp-profile #content > div > table.highlightable td:first-child strong { font-weight: 600; color: inherit !important; }
        html.s34-accp-profile #content > div[style*="float"] { float: none !important; margin-top: 22px !important; }
        html.s34-accp-profile #content > div[style*="float"] h4 { font-size: 16px !important; font-weight: 800; margin: 0 0 10px !important; }
        html.s34-accp-email body > div[style*="padding-left"] > p { line-height: 1.55; margin: 0 0 14px !important; padding: 0 !important; color: var(--s34-muted, #9a9aa3) !important; }
    `;
    if (CONFIG.accountPages && accountPageKey()) {
        const st = document.createElement('style');
        st.id = 's34-account-one';
        st.textContent = ACCP_CSS;
        (document.head || document.documentElement).appendChild(st);
    }
