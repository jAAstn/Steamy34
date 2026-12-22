    // Clickable Download button on single post pages
    function addDownloadButton() {
        if (!getOriginalUrl()) return;
        const btn = document.createElement('div');
        btn.className = 's34-dl-btn';
        btn.title = 'Download the original file with tags in the filename';
        btn.innerHTML = downloadButtonHtml();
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
        if (isPostView && CONFIG.showDownloadButton) addDownloadButton();
        if (isPostView) setupPageNotes(); // your private notes on the picture (3.18)
        if (CONFIG.hideListTags && !isPostView) {
            hideListTagsHeading();
            hideSidebarImagesBelowTags();
            // Banners are sometimes inserted late - check again
            window.addEventListener('load', hideSidebarImagesBelowTags);
            setTimeout(hideSidebarImagesBelowTags, 2000);
        }
        addSettingsButton();
        showFlashMessage();    // e.g. "Backup imported" after the reload
        if (!isPostView && CONFIG.infiniteScroll) setupInfiniteScroll();
        removeTagTooltips();
        moveFollowedSearchesToRecent(); // followed / saved searches -> Recent (once, Beta 3.6: Following is for artists)
        if (CONFIG.searchChips) setupChipSearch();
        else if (CONFIG.searchMultiline) setupMultilineSearch();
        setupTagBoxSuggestions(); // the tag box when you edit a post's tags (3.18)
        setupQuickPanel();     // hide viewed / downloaded, size slider, select mode
        addBlacklistButton();  // opens the blacklist window
        addHub();              // Collections · Stats
        addFollowBox();        // "Following": artists with "N new" each (above Collections · Stats)
        addSavedBox();         // "Saved searches" under it (only once something is saved)
        // an old Following page address opens the Following window; a normal
        // search for a followed artist / search counts as a visit (NEW marks)
        if (!openFollowFromAddress()) { setupFeedPage(); setupSavedSearchPage(); }
        if (isPostView) addFollowButtonsToRows(); // bell next to artists
        else addArtistSearchFollow();             // an artist's search: name + bell above the posts (3.17.2)
        setupHome();           // rule34's start page as a small home (search, continue, recent, following)
        setupAccountHome();    // My Account as tiles (rule34 · steamy34 · Security)
        setupOptionsPage();    // Options in groups, the blacklist as tag bubbles
        setTimeout(() => checkFollowing(), 6000); // quiet "N new" count
        trimDlHistory();
        addPostCollectButton(); // single posts: "Save to collection"
        addTipsLink();         // "? Quick tips" under the settings button
        arrangeSidebarTools(); // Following above View; Collections · Stats · Blacklist · Settings as one 2×2 block
        maybeShowQuickTips();  // once: the most important keys & clicks
        setupScreenshotMode(); // Censored mode: X blurs every picture (safe screenshots)
        checkSiteShape();      // rule34 changed its layout? a calm note instead of half-working features
        maybeAskForRating();   // once ever, after a week of use
        maybeAskForFeedback(); // once ever, after ~3 days: a small note bottom right (3.17.2)
        setupResume();         // "Continue at page N" + remembers where you are
        updateTabBadge();      // "(12) rule34" while there are new posts
        if (isPostView) setupPostVideoOptions();
        if (isPostView) setupPostVideoControls(); // (3.19) steamy34's video bar
        if (isPostView) openEditFromHash(); // (3.19) "Edit the post's tags" from the tag menu
        if ((CONFIG.hoverPreview || CONFIG.hoverHighRes) && !isPostView) setupHoverPreview();
        if (CONFIG.blocklistButtons) addBlocklistButtons();
        rememberSearch();
        if (isPostView && CONFIG.addToSearchButtons) addSearchButtons();
        if (CONFIG.thumbGrid && CONFIG.thumbLayout === 'justified') setThumbRatios();
        if (CONFIG.thumbGrid && CONFIG.thumbBadges) addThumbBadges();
        if (isPostView) rememberView(params.get('id')); // opening a post = viewed
        showDownloadedState(); // ✓ / 👁 on posts you already downloaded / viewed
        addFavButtons();
        setupFavouritesPage(); // your favourites page: every ♥ filled, ♥ removes (the site's Remove links step aside)
        setupCollectionsSync(); // collections on all devices (opt-in): "Favourites & Collections", background checks
        setupHoverInfo();
        learnTagTypes(document); // remember tag types from this page's tag list
        setupTagSort();          // (3.26) post page: tags A–Z or most posts first
        if (isPostView) setupPostLookAlikes(); // (3.26) "View look-alikes" on the post page
        else { scanPageLookAlikes(); scanVideoThumbs(); } // (3.26) ≈ marks on posts that look the same as another · (3.28) video length
        if (isPostView) {
            // Remember which server holds the media, for hover previews later
            const orig = getOriginalUrl();
            if (orig) rememberMediaHost(/\.(mp4|webm)(\?|$)/i.test(orig) ? 'video' : 'image', orig);
        }
        if (!isPostView && CONFIG.thumbTagBar) setupTagBars();
        if (!isPostView) foldEmptyAdColumn(); // empty ad column (ad blocker on) - checked right away
    });

    console.log('[steamy34] ' + CURRENT_VERSION + ' loaded (steamycorner - https://linktr.ee/steamycorner).');

    // steamy34 icon: the steaming cup (mark C3 since 3.20.1), embedded so no extra download is needed
    function logoData() {
        const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><rect width="64" height="64" fill="#050407"/><g transform="translate(-0.9 0)"><g fill="none" stroke="#39f3ff" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round"><path d="M16 30h28v8a12 12 0 0 1-12 12h-4a12 12 0 0 1-12-12z"/><path d="M44 33h3a5 5 0 0 1 0 10h-3"/><path d="M26 24c-2.6-2.6 2.6-4.6 0-7.2s2.6-4.4 0-6.8"/><path d="M35 24c-2.6-2.6 2.6-4.6 0-7.2s2.6-4.4 0-6.8"/></g></g><g transform="translate(0.9 0.27)"><g fill="none" stroke="#ff3df2" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round"><path d="M16 30h28v8a12 12 0 0 1-12 12h-4a12 12 0 0 1-12-12z"/><path d="M44 33h3a5 5 0 0 1 0 10h-3"/><path d="M26 24c-2.6-2.6 2.6-4.6 0-7.2s2.6-4.4 0-6.8"/><path d="M35 24c-2.6-2.6 2.6-4.6 0-7.2s2.6-4.4 0-6.8"/></g></g><g fill="none" stroke="#ffffff" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round"><path d="M16 30h28v8a12 12 0 0 1-12 12h-4a12 12 0 0 1-12-12z"/><path d="M44 33h3a5 5 0 0 1 0 10h-3"/><path d="M26 24c-2.6-2.6 2.6-4.6 0-7.2s2.6-4.4 0-6.8"/><path d="M35 24c-2.6-2.6 2.6-4.6 0-7.2s2.6-4.4 0-6.8"/></g></svg>';
        return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }
})();
