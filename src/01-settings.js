    // =====================================================================
    //  SETTINGS
    //  These are the DEFAULTS. Use the gear button on the site to change
    //  them - your choices are saved by Tampermonkey and survive updates.
    // =====================================================================
    const DEFAULTS = {
        // Download (B)
        fileNameStyle: 'brackets', // 'brackets' -> [character] [series] [artist].jpg
                                   // 'classic'  -> Character_Copyright_Artist_Resolution.jpg
        groupSeparator: '_',     // between copyright / character / artist / filename
        tagJoiner: '+',          // between multiple tags in the same group
        fileNamePostId: true,    // bracket style: add " #1234567" (the post number) - the post can be found again later
        fileNamePattern: 'rule34_{id}', // fileNameStyle 'custom': your own pattern - {id} {artist} {character} {series} {tags} {size} {date} {hash} (Beta 3.14)
        maxTagsPerGroup: 3,      // e.g. 12 characters -> "a+b+c+etc"
        maxFilenameLength: 200,  // keep well below Windows' 255 limit
        wrapInBrackets: false,   // true -> [Copyright]_[Character]_[Artist]_file.jpg
        downloadKey: 'KeyB',     // hotkey (change it in the settings menu)
        browseKeys: 'arrows',    // popup: previous / next post with 'arrows' (← →), 'wasd' (A D) or 'both'
        favKey: 'KeyF',          // popup: favourite the post
        collectKey: 'KeyC',      // popup: add the post to a collection
        theaterKey: 'KeyT',      // popup: theater mode on / off
        followKey: 'KeyL',       // popup: follow / unfollow the post's artist
        showDownloadButton: true,// clickable "Download" button on single post pages
        trackDownloads: true,    // remember downloaded posts and mark them with ✓
        trackViewed: true,       // remember opened posts and mark them with 👁
        confirmRedownload: true, // ask before downloading a post you already downloaded
        lookAlikeWarn: true,     // (3.25) ask before downloading the same picture under another post number
        lookAlikeMarks: true,    // (3.26) posts page / Following: find look-alikes of the posts shown (a ≈ mark, View look-alikes)
        dimLookAlikes: false,    // (3.26) the View switch: grey out look-alikes (never hidden - it can be wrong)
        tagSort: 'az',           // (3.26) tags in each kind: 'az' = A–Z, 'count' = most posts first
        batchDelay: 1200,        // ms between files when downloading several posts at once
        hideViewed: false,       // posts page: hide posts you already viewed (sidebar switch)
        hideDownloaded: false,   // posts page: hide posts you already downloaded (sidebar switch)
        hideInCollections: false, // posts page: hide posts that are in one of your collections (sidebar switch, Beta 3.13)
        hideStyle: 'hide',       // the Hide switches: 'hide' = gone, 'dim' = greyed out in place (3.19)
        selectKey: 'KeyQ',       // posts page: batch select on / off (Beta 3.13)
        markViewedKey: 'KeyV',   // popup: viewed on / off (Beta 3.13)
        markDlKey: 'KeyM',       // popup: mark as downloaded on / off - no file (Beta 3.13)
        savedSearchOpen: 'ask', // a saved search in the sidebar: 'ask', 'page' (this posts page) or 'window' (the Following window) (Beta 3.16)
        collectOneClick: 'one',  // collection button: 'one' = adds straight away when you have one collection, 'last' = always to the one used last, 'off' = always the list
        hoverInfo: true,         // score and resolution on thumbnails while hovering
        collectionsSync: false,  // collections on all devices: their posts are favourited too (opt-in)
        thumbHeart: true,        // the ♥ on thumbnails (favButtons switches all ♥ - popup too)
        thumbDlButton: true,     // download button on thumbnails (hover)
        thumbSeenButton: true,   // "viewed" button on thumbnails (hover)
        thumbCollButton: true,   // collection button on thumbnails (hover; lit when in a collection)
        groupVariants: true,     // versions of one picture (parent / child) as one thumbnail - needs the API key
        verAll: false,           // (3.21) versions your search or filters hide also join "+N versions" - needs the API key
        phoneFeed: true,         // (3.28) phones: the ▶ Feed button (one post per screen, swipe up)
        videoLength: 'always',   // (3.28) video length on the ▶ VID label: 'always' / 'hover' / 'off' (read from the start of the file, once per video)
        tagCount: 'always',      // (3.22) tag counter: 'always' / 'hover' / 'off' - on thumbnails, the post page and the popup           // (3.21) versions: also the ones your search / filters leave out (looked up per group, API key)
        verStrip: true,          // (3.21) the versions strip in the popup - its › hides it, the small tab brings it back
        dlArtistFolders: false,  // own download folder: a subfolder per artist
        thumbMarks: true,        // viewed / downloaded marks on thumbnails (tracking goes on either way)
        favButtons: true,        // ♥ favourite button on thumbnails and in the popup
        popupPreload: true,      // popup: load the next post in advance (once you stay on a post for a moment)
        popupBesideCloses: true, // popup: a click on the empty bands beside the picture closes it, like Esc (3.19)

        // Fit to viewport
        padding: 10,             // px gap kept to the window edges
        fitToScreen: true,       // single post pages: fit the picture to the window (click it for its real size)
        allowUpscale: true,      // false -> only shrink, never enlarge
        useOriginalImage: true,  // swap the resized "sample" for the full-res original
        scrollToMedia: true,     // scroll so the media sits at the top of the window

        // Autoplay
        autoplay: true,
        muteIfBlocked: true,     // if autoplay with sound is blocked, retry muted

        // Blocklist buttons
        blocklistButtons: true,
        postTagChips: true,      // single post page: tags shown as chips like on thumbnails
        addToSearchButtons: true, // "+" next to tags on posts adds them to the current search
        tagClick: 'search',      // a click on a tag: 'search' it, or open the tag 'menu' (right click always does, 3.19)
        reloadAfterBlock: false, // true -> reload the page so the change applies at once


        // Look
        theme: 'steamy',         // colour mode: 'white', 'dark' (graphite since 3.17.1), 'steamy' (the default since 3.16) or 'classicdark' (rule34's dark look with mint, 3.17 - it replaced the light Classic)
        darkMode: true,          // (old setting - "off" becomes the White theme)
        thumbGrid: true,
        thumbLayout: 'justified',// 'justified' = rows of equal height, original ratios, no gaps
                                 // 'grid'      = uniform square tiles
        thumbRowHeight: 220,     // px - target row height for 'justified'
        thumbRowHeightPhone: 220, // the same on phones - their own setting, so the Size slider in the ☰ Menu can change it apart from the computer's (Beta 3.7.1: back to 220, the user's wish - 320 was too big)
        thumbMinWidthPhone: 200, // square tiles on phones (as on computers)
        thumbMinWidth: 200,      // px - minimum tile width for 'grid'
        thumbGap: 6,             // px between tiles
        thumbFit: 'cover',       // 'grid' only: 'cover' crops to squares, 'contain' shows whole image
        thumbBadges: true,       // show a VIDEO / GIF label on animated posts
        thumbExtras: 'hover',    // tags, labels and buttons on thumbnails: 'on' the picture,
                                 // only on 'hover', or in a strip 'below' the picture
        roundCorners: false,     // false -> square corners everywhere (thumbnails, sidebar, chips, windows)
        homePage: true,          // rule34's start page as steamy34's home (Beta 3.6): search, continue, recent, following
        accountPages: true,      // My Account and Options in steamy34's look (Beta 3.7)
        topMenu: true,           // (4.0) the top menu in one row, each section opens its pages (26f-topnav.js)
        randomLink: 'popup',     // (4.0) the menu's Random and Video: 'popup' = the posts (random order / videos) with the first one in the popup; 'classic' = rule34's own pages
        sitePages: true,         // Artists, Wiki, Aliases, iCame Top 100 in steamy34's look (Beta 3.9.3)
        matchSiteTheme: true,    // keep rule34's own Light / Dark theme in step with the colour mode (no white flash)
        videoServer: 'default',  // rule34's 'Preferred CDN location': default, eu, cusa, eusa, wusa, api
        siteSuggestions: false,  // rule34's own tag suggestion list (steamy34 has its own in the search box)
        censorComments: true,    // Censored mode (X) also blurs comment texts and names

        // Following
        followingKey: 'KeyG',    // opens / closes the Following window (Beta 3.6)
        followOrder: 'new',      // your artists: 'new' (new posts first) or 'own' (your order - drag them in the sidebar) (3.19)
        followButtons: true,     // bell (follow) next to artists (popup, post pages)
        followMore: true,        // the bell on characters and series too (3.20, 5.2)
        perfWatch: true,         // say so when a page gets heavy (memory, elements, stalls) (3.20, #9)
        checkFollowing: true,    // count new posts for followed artists & searches (in the background)
        tabBadge: true,          // "(12) rule34" in the browser tab while there are new posts

        // Hover preview on the posts page
        hoverPreview: true,      // play videos when hovering their thumbnail
        videoControls: 'steamy', // video controls: 'steamy' (steamy34's bar) or 'browser' (3.19)
        hoverDelay: 250,         // ms to hover before loading (avoids loading while just moving the mouse past)
        hoverVideoDelay: 500,    // ms for videos - they're bigger, so a quick mouse pass never starts one
        hoverMuted: true,        // browsers block sound until you click the page, so muted is most reliable
        hoverHighRes: true,      // show the full-quality image when hovering an image thumbnail
        thumbTagBar: true,       // artist & character tags at the bottom of each thumbnail
        tagBarLookup: true,      // load post pages in the background to find missing artist/character tags
        tagBarMax: 2,            // max tags shown per type (rest as "+N")

        // Search box
        searchChips: true,       // modern search: tags as chips, filter menus, recent searches
        searchMultiline: true,   // (only when searchChips is off) search box wraps and grows
        searchSuggestions: true, // tag suggestions while typing
        searchSpaces: 'bubble',  // (3.24) 'bubble': Space makes a bubble · 'words': type normally, Space = _, comma / Enter makes the bubble
        suggestionCount: 10,

        // Infinite scrolling on the posts page
        hideListTags: true,         // hide the tag list under the search on the posts page
        infiniteScroll: true,
        resumeOffer: true,          // back on a search you scrolled deep into: "Continue at page N"
        infiniteScrollMargin: 1200, // px before the bottom at which the next page starts loading
        pageDividers: true,         // show a small "Page N" line between loaded pages
        cleanupFarPages: true,      // unload pages you've scrolled far away from (saves memory)
        cleanupDistance: 4000       // px outside the window before a page is unloaded
    };

    const SETTINGS_KEY = 'steamy34_settings';

    function loadSaved() {
        try {
            const saved = GM_getValue(SETTINGS_KEY, {});
            // Only keep keys that still exist, with the right type
            const clean = {};
            for (const k in saved) {
                if (!(k in DEFAULTS) || typeof saved[k] !== typeof DEFAULTS[k]) continue;
                // (3.28.3, Fable FC3) a key setting is a key name, nothing else -
                // a backup or sync code from elsewhere can't put HTML in the page this way
                if (/Key$/.test(k) && typeof saved[k] === 'string' && !/^[A-Za-z0-9]{1,24}$/.test(saved[k])) continue;
                clean[k] = saved[k];
            }
            return clean;
        } catch (e) {
            return {};
        }
    }

    const CONFIG = Object.assign({}, DEFAULTS, loadSaved());

    // Colour mode. All of them are built from the dark design (each is
    // converted from it - see recolorCss). "darkMode" is only read to
    // move people over from the old on/off switch.
    {
        const saved = loadSaved();
        if (saved.darkMode === false && !saved.theme) CONFIG.theme = 'white'; // old "dark mode off"
        if (CONFIG.theme === 'classic') CONFIG.theme = 'white';   // (Classic, 3.16, was taken out in 3.17 - its nearest: White)
        if (CONFIG.theme === 'oled') CONFIG.theme = 'steamy';     // (OLED was taken out in 3.17.1 - Steamy is black too)
        if (!['white', 'dark', 'steamy', 'classicdark'].includes(CONFIG.theme)) CONFIG.theme = 'steamy';
        document.documentElement.classList.add('s34-theme-' + CONFIG.theme);
        // Thumbnail extras ("below" needs the modern layout - without it, they stay on the picture)
        if (!['on', 'hover', 'below'].includes(CONFIG.thumbExtras)) CONFIG.thumbExtras = 'hover';
        if (CONFIG.thumbExtras === 'below' && !CONFIG.thumbGrid) CONFIG.thumbExtras = 'on';
        document.documentElement.classList.add('s34-tx-' + CONFIG.thumbExtras);
        if (!CONFIG.roundCorners) document.documentElement.classList.add('s34-square');
    }

    // Save one or more settings right away (used by the quick controls in
    // the sidebar - the settings menu saves everything at once instead)
    function saveSettingsNow(changes) {
        Object.assign(CONFIG, changes);
        const saved = loadSaved();
        for (const k in changes) {
            if (changes[k] === DEFAULTS[k]) delete saved[k];
            else saved[k] = changes[k];
        }
        GM_setValue(SETTINGS_KEY, saved);
    }


    // What the settings window shows, section by section.
    // Row: [key, label, extra]; extra: options / min / max / unit / text /
    // hotkey, hint (small grey line under the label), adv (under "Show advanced").
    const SETTINGS_UI = [
        { id: 'look', title: 'Look & feel', icon: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1.3" fill="currentColor"/><circle cx="12" cy="7.5" r="1.3" fill="currentColor"/><circle cx="15.5" cy="10" r="1.3" fill="currentColor"/><path d="M12 21a3 3 0 0 1 0-6h2"/></svg>', rows: [
            ['theme', 'Colour mode', { options: { steamy: 'Steamy', dark: 'Dark (graphite)', white: 'White', classicdark: 'Classic Dark (rule34\'s dark look, mint)' } }],
            ['sitePages', 'steamy34 look for rule34\'s other pages', { hint: 'Comments as cards with speech bubbles, Tags with type tabs and one-click follow / blacklist, Pools as a grid of covers, the Forum as a tidy topic list, Help / TOS / About in a readable column, Upload and the other forms as cards – plus Artists, Wiki, Aliases and iCame Top 100. Always rule34\'s own live page, only restyled' }],
            ['topMenu', 'steamy34 top menu', { hint: 'rule34\'s menu in one row: point at a section and its pages open (Posts → Video, Random, Upload …). Links that do nothing are left out; Other Sites, Discord, X and My Account sit on the right. Off: rule34\'s two rows. Computers – phones have the ☰ Menu' }],
            ['randomLink', 'Random and Video in the menu open…', { options: { popup: 'The posts with the first one in the popup', classic: 'rule34\'s own pages' }, hint: 'Posts → Random: posts in random order, Posts → Video: the videos – each with the first post already in the popup; ← / → go on from there. rule34\'s own: its Random page (one post) and the plain video search' }],
            ['accountPages', 'steamy34 look for My Account and Options', { hint: 'My Account as one page: the same list (Overview, Profile, Mail, your Favorites, Options, Password, E-Mail, Two-factor) beside every account page. Tiles on the overview, and rule34\'s Options sorted into groups – with tag bubbles for the blacklist. Off: the site\'s own pages' }],
            ['matchSiteTheme', 'Match rule34\'s own theme', { adv: true, hint: 'Sets rule34\'s Light / Dark theme (in its Options) to fit your colour mode, so pages don\'t flash white while they load' }],
            ['homePage', 'steamy34 start page', { hint: 'rule34\'s start page with your search, where you left off, your recent searches and the newest posts from who you follow – off: the site\'s own start page' }],
            ['thumbGrid', 'Modern thumbnail layout', { hint: 'Clean rows of thumbnails without gaps' }],
            ['thumbLayout', 'Thumbnail shape', { options: { justified: 'Original ratios (rows)', grid: 'Square tiles' } }],
            ['thumbBadges', 'VID / GIF labels on thumbnails', { hint: 'Small labels in the corner of animated posts' }],
            ['roundCorners', 'Rounded corners', { hint: 'Off: square corners everywhere – thumbnails, sidebar, tag bubbles, buttons and windows' }],
            ['thumbExtras', 'Tags & buttons on thumbnails', { options: { on: 'On the picture', hover: 'Only on hover', below: 'Below the picture' }, hint: 'Keep the pictures free. "Only on hover" still shows VID / GIF, viewed / downloaded marks and favourited ♥ – and on phones, where you can\'t hover, everything stays visible. "Below" needs the modern thumbnail layout' }],
            ['thumbRowHeight', 'Row height (original ratios)', { min: 80, max: 600, unit: 'px', adv: true, hint: 'Also changed by the Size slider in the sidebar' }],
            ['thumbMinWidth', 'Tile size (square tiles)', { min: 80, max: 600, unit: 'px', adv: true }],
            ['thumbRowHeightPhone', 'Row height on phones', { min: 80, max: 600, unit: 'px', adv: true, hint: 'Phones have their own size – the Size slider in the ☰ Menu changes this one' }],
            ['thumbMinWidthPhone', 'Tile size on phones', { min: 80, max: 600, unit: 'px', adv: true }],
            ['thumbFit', 'Square tiles show', { options: { cover: 'Cropped to fill', contain: 'Whole image' }, adv: true }],
            ['thumbGap', 'Gap between thumbnails', { min: 0, max: 40, unit: 'px', adv: true }]
        ] },
        { id: 'posts', title: 'Posts page', icon: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>', rows: [
            ['hoverPreview', 'Play videos on hover'],
            ['hoverHighRes', 'Full-quality image on hover'],
            ['hoverInfo', 'Score & resolution on hover'],
            ['thumbTagBar', 'Artist & character tags on thumbnails'],
            ['favButtons', '♥ Favourite buttons', { hint: 'On thumbnails and in the popup – needs a rule34 login' }],
            ['thumbHeart', '♥ on thumbnails', { hint: 'Your favourites page keeps it – it\'s how posts are removed there' }],
            ['thumbDlButton', 'Download button on thumbnails', { hint: 'While hovering, next to the ♥. Computers only' }],
            ['thumbSeenButton', '"Viewed" button on thumbnails', { hint: 'While hovering: mark a post as viewed / not viewed. Computers only' }],
            ['groupVariants', 'Group versions of the same picture', { hint: 'Posts that are versions of each other (parent / child) show as one thumbnail with "+N versions". Needs your API key (Settings → API key) – rule34 only says which posts belong together there' }],
            ['tagCount', 'Tag counter', { options: { always: 'Always on thumbnails', hover: 'On thumbnails while hovering', off: 'Off' }, hint: 'How well tagged a post is: "🏷 42" in the corner of thumbnails (amber under 10 tags, green from 25), and "42 tags" with the types on top of the tag list on the post page and in the popup – pick the best-tagged of several dupes or versions at a glance' }],
            ['phoneFeed', 'Phones: the ▶ Feed button', { hint: 'Bottom right on a posts page: one post per screen, swipe up for the next – videos play on their own, double tap = ♥ favourite. The next pages load as you go' }],
            ['videoLength', 'Video length on thumbnails', { options: { always: 'Always', hover: 'While hovering', off: 'Off' }, hint: 'The length next to ▶ VID ("▶ VID 0:42"). rule34 doesn\'t list it, so steamy34 reads the start of each video on screen once – a small part of the file, never the whole video – and remembers it on this device' }],
            ['verAll', 'Versions: also the ones your filters hide', { hint: 'A post that has versions your search or filters leave out (score, size, type …) still gets "+N versions" – the fan and the popup strip show the hidden ones too, marked "filtered out". One quiet lookup per group. Needs your API key; blacklisted versions stay out' }],
            ['thumbCollButton', 'Collection button on thumbnails', { hint: 'While hovering: save the post to a collection. Lit (and always there) when it\'s in one. Computers only' }],
            ['thumbMarks', 'Show viewed / downloaded without hovering', { hint: 'The green download and blue eye stay on thumbnails you downloaded or viewed (on phones: a small corner icon). Off: only while hovering. steamy34 keeps remembering either way' }],
            ['infiniteScroll', 'Infinite scrolling', { hint: 'The next page loads when you reach the bottom' }],
            ['resumeOffer', 'Offer to continue where you left off', { hint: 'Back on a search you had scrolled deep into? A small "Continue at page N" button takes you back there' }],
            ['pageDividers', '"Page N" dividers'],
            ['hideListTags', 'Hide the tag list under the search'],
            ['hoverDelay', 'Hover delay for pictures', { min: 0, max: 2000, unit: 'ms', adv: true }],
            ['hoverVideoDelay', 'Hover delay for videos', { min: 0, max: 3000, unit: 'ms', adv: true, hint: 'Videos are big – a short pause means passing the mouse over them never starts a download' }],
            ['hoverMuted', 'Hover previews muted', { adv: true }],
            ['tagBarLookup', 'Look up missing tags in the background', { adv: true }],
            ['tagBarMax', 'Tags shown per type', { min: 1, max: 6, adv: true }],
            ['infiniteScrollMargin', 'Start loading the next page', { min: 0, max: 5000, unit: 'px early', adv: true }],
            ['cleanupFarPages', 'Unload far-away pages', { adv: true, hint: 'Saves memory on very long scrolls' }],
            ['cleanupDistance', 'Unload distance', { min: 1000, max: 20000, unit: 'px', adv: true }]
        ] },
        { id: 'viewing', title: 'Viewing posts', icon: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 16l5-5 4 4 3-3 6 6" stroke-linecap="round"/></svg>', rows: [
            ['browseKeys', 'Keys for previous / next post', { options: { arrows: 'Arrow keys  ← →', wasd: 'WASD  A D', both: 'Both' }, hint: 'With WASD, W / S also scroll to the comments and back' }],
            ['favKey', 'Favourite key', { hotkey: true, hint: 'In the popup – click the box, then press a key' }],
            ['collectKey', 'Add to collection key', { hotkey: true }],
            ['theaterKey', 'Theater mode key', { hotkey: true }],
            ['followKey', 'Follow key', { hotkey: true, hint: 'Follows (or unfollows) the post\'s artist' }],
            ['markViewedKey', 'Viewed key', { hotkey: true, hint: 'In the popup: marks the post as viewed – or not viewed' }],
            ['markDlKey', 'Mark as downloaded key', { hotkey: true, hint: 'In the popup: marks the post as downloaded without downloading it – or takes the mark off' }],
            ['popupBesideCloses', 'A click beside the picture closes the popup', { hint: 'Like Esc. A click on the picture itself still zooms' }],
            ['popupPreload', 'Load the next post in advance', { hint: 'Once you stay on a post for a moment, the next one is ready when you get there. Off on phones by default (saves mobile data)' }],
            ['autoplay', 'Autoplay videos'],
            ['videoControls', 'Video controls', { options: { steamy: 'steamy34\'s (in its look)', browser: 'The browser\'s own' }, hint: 'In the popup and on post pages. Space or K plays / pauses, J and . jump 5 seconds, a double click is full screen' }],
            ['fitToScreen', 'Fit pictures to the screen', { hint: 'On single post pages. Off: pictures open at their real size. Either way, a click on the picture switches between the two' }],
            ['allowUpscale', 'Enlarge small pictures to fit the screen'],
            ['videoServer', 'Video server', { options: { default: 'Default (rule34 picks)', eu: 'EU', cusa: 'Central USA', eusa: 'East USA', wusa: 'West USA', api: 'API-CDN' }, hint: 'Videos stall or won\'t start? Try another server. The same as \"Preferred CDN location\" in rule34\'s Options' }],
            ['useOriginalImage', 'Show the full-resolution picture', { hint: 'On single post pages, instead of the smaller sample' }],
            ['muteIfBlocked', 'Play muted if sound is blocked', { adv: true }],
            ['scrollToMedia', 'Scroll to the picture on post pages', { adv: true }],
            ['padding', 'Gap to the window edges', { min: 0, max: 100, unit: 'px', adv: true }]
        ] },
        { id: 'following', title: 'Following', icon: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8.5a6 6 0 0 0-12 0c0 6.5-3 8.5-3 8.5h18s-3-2-3-8.5"/><path d="M13.7 20.5a2 2 0 0 1-3.4 0"/></svg>', rows: [
            ['selectKey', 'Batch select key', { hotkey: true, hint: 'On the posts page and on favourites pages: picking posts ("⬇ Batch download", "Select…") on and off' }],
            ['savedSearchOpen', 'A saved search opens…', { options: { ask: 'Ask each time', page: 'Here, as the posts page', window: 'In the Following window' }, hint: 'When you click a saved search in the sidebar. Ctrl + click always opens the posts page in a new tab' }],
            ['followingKey', 'Following window key', { hotkey: true, hint: 'Opens and closes the Following window – your artists\' newest posts in a grid' }],
            ['followOrder', 'Order of your artists', { options: { new: 'New posts first', own: 'Your own order' }, hint: 'In the sidebar and the Following window. Drag an artist in the sidebar\'s Following list to sort them – that switches to your own order' }],
            ['followButtons', 'Follow buttons (bell) on artists', { hint: 'Next to artists in the popup and on post pages' }],
            ['followMore', 'Bells on characters and series too', { hint: 'Follow a character or a series like an artist: their new posts show up in the sidebar and the Following window' }],
            ['checkFollowing', 'Count new posts', { hint: 'For your followed artists – checked quietly in the background, at most every 20 minutes' }],
            ['tabBadge', 'New posts in the browser tab', { hint: 'The tab shows "(12) rule34" while there are new posts – handy when rule34 sits in a background tab' }]
        ] },
        { id: 'search', title: 'Search', icon: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>', rows: [
            ['searchChips', 'Modern search box', { hint: 'Tag bubbles, filters, favourite tags, and recent searches' }],
            ['searchSpaces', 'Space in the search box…', { options: { bubble: 'Makes a bubble (one word per tag)', words: 'Is a normal space – comma or Enter makes the bubble' }, hint: 'Type normally: "lara croft, tomb raider" becomes the bubbles lara_croft and tomb_raider – spaces turn into _ for you' }],
            ['searchSuggestions', 'Tag suggestions while typing'],
            ['siteSuggestions', 'rule34\'s own suggestion list', { adv: true, hint: 'The site\'s list under tag boxes, e.g. when you edit a post\'s tags. Off by default – steamy34 has its own suggestions in the search box and in the tag box when you edit a post\'s tags' }],
            ['suggestionCount', 'Number of suggestions', { min: 3, max: 30, adv: true }],
            ['searchMultiline', 'Simple multi-line box (when the modern one is off)', { adv: true }]
        ] },
        { id: 'downloads', title: 'Downloads', icon: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="M7.5 10.5L12 15l4.5-4.5"/><path d="M5 20h14"/></svg>', rows: [
            ['downloadKey', 'Download hotkey', { hotkey: true, hint: 'Click the box, then press a key' }],
            ['dlArtistFolders', 'A subfolder per artist', { hint: 'Only with your own download folder: files go into folder / artist / … (posts without an artist: "unknown artist")' }],
            ['dlFolder', 'Download folder', { folder: true, hint: 'Save straight into any folder you pick. The browser asks once per session whether steamy34 may write there' }],
            ['showDownloadButton', 'Show the Download button'],
            ['trackDownloads', 'Remember downloaded posts', { hint: 'Download mark on thumbnails, green Download button' }],
            ['trackViewed', 'Remember viewed posts', { hint: 'Small eye on thumbnails' }],
            ['hideStyle', 'The Hide switches in the sidebar', { options: { hide: 'Hide those posts', dim: 'Grey them out (they stay in place)' }, hint: 'For Hide viewed / downloaded / collected. Posts you open on this page never jump away – they grey out with "Viewed" or "Downloaded" on them' }],
            ['confirmRedownload', 'Ask before downloading a post again'],
            ['lookAlikeMarks', 'Find look-alikes of the posts you see', { hint: 'The same picture uploaded again under another number: those get a ≈ mark (click it: View look-alikes), "Grey out look-alikes" in the View panel greys them out, and the Following window doesn\'t count them as new. steamy34 compares the thumbnails, and for videos a few frames from their first seconds too – only on this device' }],
            ['lookAlikeWarn', 'Ask before downloading a look-alike', { hint: 'The same picture uploaded again under another post number, and you downloaded the other one. steamy34 compares the thumbnails – only on this device. Works for what you download from now on' }],
            ['collectOneClick', 'Collection button: add right away', { options: { one: 'When you have just one collection', last: 'Always to the collection used last', off: 'No – always show the list' }, hint: 'Shift + click (or right click) on the button still shows all your collections' }],
            ['collectionsSync', 'Collections on all your devices', { hint: 'Posts you put into a collection are favourited too, so they\'re on your phone as well (favourites page). Un-favourite one anywhere and it leaves its collections. Needs a rule34 login' }],
            ['fileNameStyle', 'File names', { options: { brackets: '[character] [series] [artist]', classic: 'Character_Series_Artist_Resolution', custom: 'Your own pattern' }, hint: 'Readable names with spaces – handy for sorting in picture libraries' }],
            ['fileNamePattern', 'Your file name pattern', { pattern: true, hint: 'Click a placeholder to add it. The file type (.jpg, .mp4 …) is added by itself' }],
            ['fileNamePostId', 'Add the post number to file names', { hint: 'e.g. "[tracer] [overwatch] [someartist] #1234567.jpg" – so you can always find the post again. Bracket style only' }],
            ['batchDelay', 'Pause between batch downloads', { min: 300, max: 10000, unit: 'ms', adv: true }],
            ['maxTagsPerGroup', 'Max tags per group in file names', { min: 1, max: 20, adv: true }],
            ['wrapInBrackets', 'Wrap groups in [brackets]', { adv: true, hint: 'Classic style only' }],
            ['groupSeparator', 'Group separator', { text: true, adv: true, hint: 'Classic style only' }],
            ['tagJoiner', 'Tag joiner', { text: true, adv: true, hint: 'Classic style only' }],
            ['maxFilenameLength', 'Max file name length', { min: 60, max: 250, adv: true }]
        ] },
        { id: 'tags', title: 'Tags & blacklist', icon: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4" fill="currentColor"/></svg>', rows: [
            ['blocklistButtons', 'Blacklist buttons (⊘) next to tags'],
            ['addToSearchButtons', '+ / − next to tags', { hint: 'Add a tag to your search or take it out' }],
            ['tagClick', 'Clicking a tag', { options: { search: 'Searches for it', menu: 'Opens the tag menu' }, hint: 'Right click on a tag (on phones: hold it) always opens the menu – search, add / exclude, follow, favourite, blacklist, hide for a while, blur, copy, wiki. Shift + right click: the browser\'s own menu' }],
            ['postTagChips', 'Tags as bubbles on single posts'],
            ['reloadAfterBlock', 'Reload the page after blocking', { adv: true }]
        ] },
        // (Beta 3.16.1, #21) tools for screenshots - Censored mode moved here from the sidebar
        { id: 'dev', title: 'Developer tools', icon: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14"/></svg>', rows: [
            ['censoredMode', 'Censored mode', { instant: true, hint: 'Blurs every picture and video – the bigger it is on screen, the stronger – so screenshots are safe to share. Works right away, no saving needed. Key: X' }],
            ['censorComments', 'Censored mode also blurs comments', { hint: 'Comment texts and names too' }],
            ['perfWatch', 'Tell me when a page gets heavy', { hint: 'After a long scroll (thousands of posts) a page can get slow. steamy34 then says so once, with a Reload button – "Continue at page N" brings you back. The numbers are also in "Copy info for a bug report"' }]
        ] }
    ];

    const params = new URLSearchParams(location.search);
    const isPostView = params.get('page') === 'post' && params.get('s') === 'view';

    // Where people find steamy34 and talk to steamycorner
    const SLEAZY_URL = 'https://sleazyfork.org/en/scripts/606445-steamy34';
    const DISCORD_URL = 'https://discord.gg/Udg9sNTBHb';
    // Discord's logo (for the invite button in Settings)
    const DISCORD_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M20.32 4.37a19.8 19.8 0 0 0-4.89-1.52.07.07 0 0 0-.08.04c-.21.38-.44.87-.61 1.25a18.3 18.3 0 0 0-5.49 0 12.6 12.6 0 0 0-.62-1.25.08.08 0 0 0-.08-.04 19.7 19.7 0 0 0-4.88 1.52.07.07 0 0 0-.03.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.06 19.9 19.9 0 0 0 5.99 3.03.08.08 0 0 0 .09-.03c.46-.63.87-1.3 1.22-1.99a.08.08 0 0 0-.04-.11 13.1 13.1 0 0 1-1.87-.89.08.08 0 0 1 0-.13l.37-.29a.07.07 0 0 1 .08-.01c3.93 1.79 8.18 1.79 12.06 0a.07.07 0 0 1 .08.01l.37.29a.08.08 0 0 1 0 .13c-.6.35-1.22.64-1.87.89a.08.08 0 0 0-.04.11c.36.7.77 1.36 1.22 1.99a.08.08 0 0 0 .09.03 19.8 19.8 0 0 0 6-3.03.08.08 0 0 0 .03-.06c.5-5.18-.84-9.67-3.55-13.66a.06.06 0 0 0-.03-.03zM8.02 15.33c-1.18 0-2.16-1.09-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.33-.96 2.42-2.16 2.42zm7.97 0c-1.18 0-2.15-1.09-2.15-2.42 0-1.33.95-2.42 2.15-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.33-.95 2.42-2.16 2.42z"/></svg>';

    // Phones: no mouse to hover with, and a narrow screen
    const NO_HOVER = (() => { try { return matchMedia('(hover: none)').matches; } catch (e) { return false; } })();
    const PHONE_MQ = '(max-width: 760px), (pointer: coarse) and (max-width: 1000px)';
    const isPhoneLayout = () => { try { return matchMedia(PHONE_MQ).matches; } catch (e) { return false; } };

    // Thumbnail size as CSS variables, so the sidebar slider can change it live.
    // Phones have their own sizes (the slider there changes those)
    const thumbSizeKeys = () => (isPhoneLayout() ? ['thumbRowHeightPhone', 'thumbMinWidthPhone'] : ['thumbRowHeight', 'thumbMinWidth']);
    function applyThumbSize() {
        const [row, tile] = thumbSizeKeys();
        document.documentElement.style.setProperty('--s34-row', CONFIG[row] + 'px');
        document.documentElement.style.setProperty('--s34-tile', CONFIG[tile] + 'px');
    }
    applyThumbSize();
    try { matchMedia(PHONE_MQ).addEventListener('change', applyThumbSize); } catch (e) {}

    // Phones: loading the next / previous post in advance costs mobile data,
    // so it's off there unless you switched it on yourself
    if (isPhoneLayout() && !('popupPreload' in loadSaved())) CONFIG.popupPreload = false;

    function onReady(fn) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', fn);
        } else {
            fn();
        }
    }

