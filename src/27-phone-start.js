    // ---- Phones: one Menu button instead of the site's two ☰ ----
    // The site splits its phone menu in two (main pages / this section).
    // steamy34 shows one clear button that opens a side panel with:
    //  - "steamy34": its own tools (switches, Collections · Stats, Blacklist,
    //    Settings, tips) - on a phone they'd otherwise sit below the posts,
    //    out of reach because infinite scroll keeps loading more,
    //  - the site's pages, built from its own links.
    // If the site's links can't be found, its own ☰ buttons stay.
    const MENU_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';

    function setupPhoneMenu() {
        if (!isPhoneLayout() || document.querySelector('.s34-menu-btn')) return;
        const read = sel => {
            const seen = new Set();
            return Array.from(document.querySelectorAll(sel)).map(a => ({
                text: a.textContent.replace(/\s+/g, ' ').trim(),
                href: a.getAttribute('href') || '',
                current: !!a.closest('li.current-page, li[class*="current"]')
            })).filter(l => l.text && l.href && !/^\s*(#|javascript:)/i.test(l.href) && !seen.has(l.href) && seen.add(l.href));
        };
        const siteMenu = !!document.querySelector('label.tlabel');
        const main = siteMenu ? read('#navbar a') : [];
        const sub = siteMenu ? read('#subnavbar a') : [];

        // steamy34's own tools on the posts page (the gear is the anchor the
        // other tools are placed around, so they all end up in here)
        const gear = !isPostView && document.querySelector('.s34-gear.s34-inline');
        if (!main.length && !sub.length && !gear) return;

        let tools = null;
        if (gear) {
            tools = document.createElement('div');
            tools.className = 's34-menu-tools';
            document.body.appendChild(tools); // hidden until the menu opens
            tools.appendChild(gear);
        }

        const header = document.getElementById('header');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 's34-menu-btn' + (header ? '' : ' s34-menu-btn-fixed');
        btn.title = 'Menu';
        btn.setAttribute('aria-label', 'Menu');
        btn.innerHTML = MENU_SVG;
        (header || document.body).appendChild(btn);
        if (main.length || sub.length) document.documentElement.classList.add('s34-phone-menu');

        btn.addEventListener('click', () => {
            if (document.querySelector('.s34-menu-overlay')) return;
            const overlay = document.createElement('div');
            overlay.className = 's34-menu-overlay';
            overlay.innerHTML = `
                <nav class="s34-menu" aria-label="Menu">
                    <div class="s34-menu-head"><b>Menu</b><button type="button" class="s34-menu-x" aria-label="Close">✕</button></div>
                </nav>`;
            const panel = overlay.querySelector('.s34-menu');
            const label = text => {
                const h = document.createElement('div');
                h.className = 's34-menu-label';
                h.textContent = text;
                panel.appendChild(h);
            };
            const section = (title, links) => {
                if (!links.length) return;
                label(title);
                const list = document.createElement('div');
                list.className = 's34-menu-list';
                links.forEach(l => {
                    const a = document.createElement('a');
                    a.href = l.href;
                    a.textContent = l.text;
                    if (l.current) a.classList.add('s34-on');
                    list.appendChild(a);
                });
                panel.appendChild(list);
            };
            if (tools) {
                label('steamy34');
                panel.appendChild(tools); // moved in while the menu is open
            }
            // (4.0) rule34's sections like the top menu on computers: a ▾ on a
            // section shows its pages (the one you're on is open already)
            const groups = CONFIG.topMenu && typeof topNavGroups === 'function' ? topNavGroups().sort((x, y) => (TOPNAV_ORDER[x.kind] || 20) - (TOPNAV_ORDER[y.kind] || 20)) : [];
            if (groups.length >= 4) {
                label('rule34');
                const list = document.createElement('div');
                list.className = 's34-menu-list s34-menu-groups';
                groups.forEach(g => {
                    const cell = document.createElement('div');
                    cell.className = 's34-menu-cell';
                    const a = document.createElement('a');
                    a.href = g.href;
                    a.textContent = g.text;
                    if (g.current) a.classList.add('s34-on');
                    cell.appendChild(a);
                    list.appendChild(cell);
                    if (!g.subs.length) return;
                    const more = document.createElement('button');
                    more.type = 'button';
                    more.className = 's34-menu-more';
                    more.setAttribute('aria-label', g.text + ': its pages');
                    const subs = document.createElement('div');
                    subs.className = 's34-menu-subs';
                    g.subs.forEach(s => {
                        const sa = document.createElement('a');
                        sa.href = s.href;
                        sa.textContent = s.text;
                        if (topNavIsHere(s.href)) sa.classList.add('s34-on');
                        if (s.logout || s.newTopic || s.el) sa.addEventListener('click', e => { topNavAct(s, e); if (e.defaultPrevented) close(); });
                        subs.appendChild(sa);
                    });
                    const show = on => { subs.hidden = !on; more.setAttribute('aria-expanded', String(on)); cell.classList.toggle('s34-open', on); };
                    show(g.current);
                    more.addEventListener('click', () => {
                        const on = subs.hidden;
                        list.querySelectorAll('.s34-menu-cell.s34-open > .s34-menu-more').forEach(b => { if (b !== more) b.click(); });
                        show(on);
                    });
                    cell.appendChild(more);
                    list.appendChild(subs);
                });
                panel.appendChild(list);
            } else {
                const here = main.find(l => l.current);
                section('rule34', main);
                section(here ? here.text : 'This section', sub);
            }

            function close() {
                document.removeEventListener('keydown', onKey, true);
                overlay.classList.remove('s34-show');
                setTimeout(() => {
                    if (tools) document.body.appendChild(tools); // back into hiding
                    overlay.remove();
                }, 200);
            }
            function onKey(e) {
                if (e.key !== 'Escape' || document.querySelector('.s34-overlay')) return;
                e.preventDefault();
                e.stopPropagation();
                close();
            }
            overlay.addEventListener('click', e => {
                if (e.target === overlay || e.target.closest('.s34-menu-x')) { close(); return; }
                // A tool that opens a window (or select mode): the menu steps
                // aside so the window is on top. Switches & sliders keep it open.
                if (e.target.closest('.s34-menu-tools .s34-gear, .s34-menu-tools .s34-blbtn, .s34-menu-tools .s34-follow-box a[data-fb]:not([data-fb="more"]), .s34-menu-tools .s34-follow-box a[data-fs], .s34-menu-tools .s34-saved-box a[data-ss], .s34-menu-tools .s34-hub button, .s34-menu-tools .s34-tipslink button, .s34-menu-tools .s34-q-select')) close();
            }, true); // (checked before the tool reacts: opening the Following window
                      // redraws the Following list, and the tapped row would be gone)
            document.addEventListener('keydown', onKey, true);
            document.body.appendChild(overlay);
            requestAnimationFrame(() => overlay.classList.add('s34-show'));
        });
    }

    // Clickable Download button on single post pages, showing the hotkey
    function addDownloadButton() {
        if (!getOriginalUrl()) return;
        const btn = document.createElement('div');
        btn.className = 's34-dl-btn';
        btn.title = 'Download the original file with tags in the filename';
        btn.innerHTML = downloadButtonHtml();
        btn.querySelector('kbd').textContent = keyLabel(CONFIG.downloadKey);
        btn.addEventListener('click', downloadOriginal);
        makeKeyClickable(btn, 'Download the original file');

        const slot = getPostSidebarSlot();
        if (slot) {
            btn.classList.add('s34-inline');
            slot.prepend(btn);
        } else {
            document.body.appendChild(btn);
        }
        if (CONFIG.trackDownloads) styleDownloadButton(btn, isDownloaded(params.get('id')));
    }

    onReady(() => {
        // (3.28.3, Fable FC7) each step on its own: one that breaks (rule34 changed a
        // page, an odd stored value) no longer stops every step after it
        const step = fn => { try { fn(); } catch (e) { console.warn('[steamy34] a start-up step failed:', e); } };
        step(() => { if (isPostView && CONFIG.showDownloadButton) addDownloadButton(); });
        step(() => { if (isPostView) setupPageNotes(); }); // your private notes on the picture (3.18)
        step(() => {
            if (CONFIG.hideListTags && !isPostView) {
                hideListTagsHeading();
                hideSidebarImagesBelowTags();
                // Banners are sometimes inserted late - check again
                window.addEventListener('load', hideSidebarImagesBelowTags);
                setTimeout(hideSidebarImagesBelowTags, 2000);
            }
        });
        step(() => { addSettingsButton(); });
        step(() => { setupPhoneMenu(); });      // phones: one Menu button instead of the site's two ☰
        step(() => { showFlashMessage(); });    // e.g. "Backup imported" after the reload
        step(() => { if (!isPostView && CONFIG.infiniteScroll) setupInfiniteScroll(); });
        step(() => { removeTagTooltips(); });
        step(() => { moveFollowedSearchesToRecent(); }); // followed / saved searches -> Recent (once, Beta 3.6: Following is for artists)
        step(() => {
            if (CONFIG.searchChips) setupChipSearch();
            else if (CONFIG.searchMultiline) setupMultilineSearch();
        });
        step(() => { setupTagBoxSuggestions(); }); // the tag box when you edit a post's tags (3.18)
        step(() => { setupQuickPanel(); });     // hide viewed / downloaded, size slider, select mode
        step(() => { addBlacklistButton(); });  // opens the blacklist window
        step(() => { addHub(); });              // Collections · Stats
        step(() => { addFollowBox(); });        // "Following": artists with "N new" each (above Collections · Stats)
        step(() => { addSavedBox(); });         // "Saved searches" under it (only once something is saved)
        // an old Following page address opens the Following window; a normal
        // search for a followed artist / search counts as a visit (NEW marks)
        step(() => { if (!openFollowFromAddress()) { setupFeedPage(); setupSavedSearchPage(); } });
        step(() => {
            if (isPostView) addFollowButtonsToRows(); // bell next to artists
            else addArtistSearchFollow();             // an artist's search: name + bell above the posts (3.17.2)
        });
        step(() => { setupHome(); });           // rule34's start page as a small home (search, continue, recent, following)
        step(() => { setupAccountHome(); });    // My Account as tiles (rule34 · steamy34 · Security)
        step(() => { setupOptionsPage(); });    // Options in groups, the blacklist as tag bubbles
        step(() => { setTimeout(() => checkFollowing(), 6000); }); // quiet "N new" count
        step(() => { trimDlHistory(); });
        step(() => { addPostCollectButton(); }); // single posts: "Save to collection"
        step(() => { addTipsLink(); });         // "? Shortcuts & tips" under the settings button
        step(() => { arrangeSidebarTools(); }); // Following above View; Collections · Stats · Blacklist · Settings as one 2×2 block
        step(() => { maybeShowQuickTips(); });  // once: the most important keys & clicks
        step(() => { setupScreenshotMode(); }); // Censored mode: X blurs every picture (safe screenshots)
        step(() => { checkSiteShape(); });      // rule34 changed its layout? a calm note instead of half-working features
        step(() => { maybeAskForRating(); });   // once ever, after a week of use
        step(() => { maybeAskForFeedback(); }); // once ever, after ~3 days: a small note bottom right (3.17.2)
        step(() => { setupResume(); });         // "Continue at page N" + remembers where you are
        step(() => { updateTabBadge(); });      // "(12) rule34" while there are new posts
        step(() => { if (isPostView) setupPostVideoOptions(); });
        step(() => { if (isPostView) setupPostVideoControls(); }); // (3.19) steamy34's video bar
        step(() => { if (isPostView) openEditFromHash(); }); // (3.19) "Edit the post's tags" from the tag menu
        step(() => { if ((CONFIG.hoverPreview || CONFIG.hoverHighRes) && !isPostView) setupHoverPreview(); });
        step(() => { if (CONFIG.blocklistButtons) addBlocklistButtons(); });
        step(() => { rememberSearch(); });
        step(() => { if (isPostView && CONFIG.addToSearchButtons) addSearchButtons(); });
        step(() => { if (CONFIG.thumbGrid && CONFIG.thumbLayout === 'justified') setThumbRatios(); });
        step(() => { if (CONFIG.thumbGrid && CONFIG.thumbBadges) addThumbBadges(); });
        step(() => { if (isPostView) rememberView(params.get('id')); }); // opening a post = viewed
        step(() => { showDownloadedState(); }); // ✓ / 👁 on posts you already downloaded / viewed
        step(() => { addFavButtons(); });
        step(() => { setupFavouritesPage(); }); // your favourites page: every ♥ filled, ♥ removes (the site's Remove links step aside)
        step(() => { setupCollectionsSync(); }); // collections on all devices (opt-in): "Favourites & Collections", background checks
        step(() => { setupThumbLongPress(); });  // phones: hold a thumbnail for its buttons (Beta 3.9.4)
        step(() => { setupHoverInfo(); });
        step(() => { learnTagTypes(document); }); // remember tag types from this page's tag list
        step(() => { setupTagSort(); });          // (3.26) post page: tags A–Z or most posts first
        step(() => {
            if (isPostView) setupPostLookAlikes(); // (3.26) "View look-alikes" on the post page
            else { scanPageLookAlikes(); scanVideoThumbs(); } // (3.26) ≈ marks on posts that look the same as another · (3.28) video length
        });
        step(() => {
            if (isPostView) {
                // Remember which server holds the media, for hover previews later
                const orig = getOriginalUrl();
                if (orig) rememberMediaHost(/\.(mp4|webm)(\?|$)/i.test(orig) ? 'video' : 'image', orig);
            }
        });
        step(() => { if (!isPostView && CONFIG.thumbTagBar) setupTagBars(); });
        step(() => { if (!isPostView) foldEmptyAdColumn(); }); // empty ad column (ad blocker on) - checked right away
    });

    console.log('[steamy34] ' + CURRENT_VERSION + ' loaded (steamycorner - https://linktr.ee/steamycorner).' +
        (isPostView ? ` Press ${keyLabel(CONFIG.downloadKey)} to download.` : ''));

    // steamy34 icon: the steaming cup (mark C3 since 3.20.1), embedded so no extra download is needed
    function logoData() {
        const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><rect width="64" height="64" fill="#050407"/><g transform="translate(-0.9 0)"><g fill="none" stroke="#39f3ff" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round"><path d="M16 30h28v8a12 12 0 0 1-12 12h-4a12 12 0 0 1-12-12z"/><path d="M44 33h3a5 5 0 0 1 0 10h-3"/><path d="M26 24c-2.6-2.6 2.6-4.6 0-7.2s2.6-4.4 0-6.8"/><path d="M35 24c-2.6-2.6 2.6-4.6 0-7.2s2.6-4.4 0-6.8"/></g></g><g transform="translate(0.9 0.27)"><g fill="none" stroke="#ff3df2" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round"><path d="M16 30h28v8a12 12 0 0 1-12 12h-4a12 12 0 0 1-12-12z"/><path d="M44 33h3a5 5 0 0 1 0 10h-3"/><path d="M26 24c-2.6-2.6 2.6-4.6 0-7.2s2.6-4.4 0-6.8"/><path d="M35 24c-2.6-2.6 2.6-4.6 0-7.2s2.6-4.4 0-6.8"/></g></g><g fill="none" stroke="#ffffff" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round"><path d="M16 30h28v8a12 12 0 0 1-12 12h-4a12 12 0 0 1-12-12z"/><path d="M44 33h3a5 5 0 0 1 0 10h-3"/><path d="M26 24c-2.6-2.6 2.6-4.6 0-7.2s2.6-4.4 0-6.8"/><path d="M35 24c-2.6-2.6 2.6-4.6 0-7.2s2.6-4.4 0-6.8"/></g></svg>';
        return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }
})();
