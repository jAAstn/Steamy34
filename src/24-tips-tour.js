    // ---- Quick tips: the most important keys & clicks at a glance ----
    // Shown once after installing (or updating to a version with new tips);
    // reopen it any time with the "?" in the popup or in the settings.
    const TIPS_KEY = 'steamy34_tips_seen';
    const TIPS_VERSION = 17; // raise this when the tips get new entries -> shown once more

    const MOUSE_MIDDLE = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="6" y="3" width="12" height="18" rx="6"/><path d="M12 3v6" /><rect x="10.6" y="5.5" width="2.8" height="4.5" rx="1.4" fill="currentColor" stroke="none"/></svg>';

    function openQuickTips() {
        if (document.querySelector('.s34-tips-overlay')) return;
        const key = keyLabel(CONFIG.downloadKey);
        const k = t => `<kbd>${t}</kbd>`;
        // A small example of a tag in the search box (crossed out = excluded)
        const pill = (t, ex) => `<span class="s34-tips-pill${ex ? ' s34-tips-pill-ex' : ''}">${t}<i>×</i></span>`;
        // Small "NEW" label for the latest additions
        const nu = '<span class="s34-tips-new">NEW</span>';
        const EYE = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
        const MOUSE = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="3" width="12" height="18" rx="6"/><path d="M12 3v6"/></svg>';
        const PHONE = PHONE_SVG.replace('width="22" height="22"', 'width="15" height="15"');
        const icon = id => ((SETTINGS_UI.find(s => s.id === id) || {}).icon || '');
        const SLIDERS = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>';

        // Same on computer and phone
        const searchGroup = ['Search box', icon('search'), [
            [`${k('Space')} or ${k('Enter')}`, `Turn what you typed into a tag bubble: ${pill('lara croft')}`],
            [`${k('Enter')} on an empty box`, 'Search'],
            [`Tap / click a tag bubble`, `Exclude it ${pill('lara croft', true)} – again to include it`],
            [`${k('×')} on a tag bubble`, 'Remove it from the search'],
            [`${k('Pin')} next to a filter`, 'Keep that filter (Score, Size, Sort, Type, Rating, Shape) for every new search'],
            [`a ${k('~')} b`, `${nu}Either one – one bubble "a or b"`],
            [`${k('More filters')}`, `${nu}Posted before / from a month, uploaded by, source site, versions of a post, md5 – and the search tricks`],
            [`${k('★ Tags')}`, 'Your favourite tags – one tap puts one in the search'],
            [`${k('Recent')}`, 'Run your earlier searches again'],
            [`${k(DISK_SVG.replace('width="16" height="16"', 'width="13" height="13"'))} next to Search`, 'Save the search with its filters – it shows up under Saved searches, with its new posts']
        ]];
        const sidebarGroup = ['Sidebar', SLIDERS, [
            [`${k('Steamy')} ${k('Dark')} ${k('White')}`, 'Colour mode – in Settings → Look (also Classic Dark)'],
            [`${k('Hide viewed')} / ${k('Hide downloaded')}`, `${nu}Only show posts you haven't seen / saved yet – ones you open now grey out instead of vanishing. Settings → Downloads can grey them all out instead of hiding`],
            [`${k('Size')} slider`, 'Make the thumbnails bigger or smaller'],
            [`${k('⬇ Batch download')}`, 'Tick posts (or "Select all new"), then download them – a panel shows progress with Pause / Cancel – or add them to a collection'],
            [`${k('Collections')} · ${k('Stats')}`, `Your own folders · your top artists, characters & series. ${nu}⋯ → "Find look-alikes": the same picture saved twice, keep the best-tagged one`],
            [`${k(BELL_SVG.replace('width="16" height="16"', 'width="13" height="13"') + ' Following')}`, `${nu}Everything you follow, each with a count of its new posts – click one for their newest posts in the Following window. The bell next to an artist in a post follows them`],
            [`${k('Blacklist')}`, 'See, sort and edit everything you blacklisted – click a tag to blur its posts instead of hiding them'],
            [`${k('Solve')}`, `${nu}A Cloudflare check came up (the pulsing notice at the bottom): Solve, tick the box – nothing new loads until it's done`],
            [`${k('⚙ Settings')}`, 'Every option, plus backup and what is stored on your device'],
            [`${k('Choose folder…')}`, `${nu}Settings → Downloads: save straight into any folder you pick (computer)`]
        ]];

        const MODES = {
            computer: [
                ['Popup viewer', icon('viewing'), [
                    [`${k(MOUSE_MIDDLE + ' Middle click')}`, 'Close the post – anywhere in the popup'],
                    [`${k('Esc')}`, 'Close the post (or any steamy34 window)'],
                    [CONFIG.browseKeys === 'wasd' ? `${k('A')} ${k('D')}` : CONFIG.browseKeys === 'both' ? `${k('←')} ${k('→')} / ${k('A')} ${k('D')}` : `${k('←')} ${k('→')}`,
                        `${nu}Previous / next post – arrow keys or WASD in Settings → Viewing posts`],
                    [`${k(key)}`, 'Download the original in maximum resolution'],
                    [`${k(keyLabel(CONFIG.favKey))} ${k(keyLabel(CONFIG.collectKey))} ${k(keyLabel(CONFIG.theaterKey))}`, 'Favourite (again: remove) · add to a collection · theater mode (keys changeable in Settings → Viewing posts)'],
                    [`${k(keyLabel(CONFIG.followKey))}`, `${nu}Follow (or unfollow) the post's artist`],
                    ...(CONFIG.browseKeys !== 'arrows' ? [[`${k('W')} ${k('S')}`, `${nu}Scroll to the comments and back`]] : []),
                    [`${k('Click')} the picture`, 'Full size – drag to move around, click again to fit'],
                    [`${k('Click')} beside the picture`, `${nu}Closes the popup, like ${k('Esc')}`],
                    [`${k('Ctrl')} + ${k('Scroll')} on a picture`, `${nu}Zoom in / out where the mouse is – ${k('Ctrl')} ${k('0')} goes back`],
                    [`${k('Ctrl')} + ${k('Scroll')} on a comic strip`, `${nu}Wider / narrower reading column (remembered) – ${k('Ctrl')} ${k('0')} goes back`],
                    [`${k('Space')} / ${k('K')} · ${k('J')} ${k('.')}`, `${nu}Videos: play / pause · 5 seconds back / on – double click: full screen`],
                    [`${k('▶ Auto next')}`, 'Slideshow – the slider sets the seconds per post; videos play to the end first'],
                    [`${k('Scroll')} down`, 'Read the comments below the picture'],
                    [`${k(THEATER_SVG + ' Theater')}`, 'Hide the sidebar – the picture uses the whole screen'],
                    [`${k(FOLDER_SVG + ' Collection')}`, 'Save the post in one of your own folders'],
                    [`${k('♥')} / ${k('▲')}`, 'Add to your favourites / vote up (needs a rule34 login)'],
                    [`${k('✎ Note')} under More`, `${nu}A private note on the picture – click a spot, type, save: a numbered pin. Hover it to read, click to edit; ${k('N')} hides / shows notes. Only you see them`],
                    [`${k('Ctrl')} + ${k('Click')} a thumbnail`, 'Open the full post page instead (new tab)']
                ]],
                ['Browsing', icon('posts'), [
                    [`${k(keyLabel(CONFIG.followingKey))}`, `${nu}The Following window: your artists' newest posts in a grid – ← / → switch artists, Esc closes`],
                    [`${k('Hover')} a thumbnail`, 'Videos play, images load in full quality, score & size show up'],
                    ...(isPhoneLayout() ? [] : [[`${k('Point at')} a menu item`, `${nu}The top menu opens that section's pages – Posts → Video, Random, Upload …; My Account at the top right`]]),
                    [`${k('+N versions')}`, `${nu}The versions fan out like cards – pick one, it opens in the popup. There they stay as a strip on the right (${k('›')} hides it)`],
                    [`${k('Right click')} a tag`, `${nu}The tag menu: search just it, add / exclude, new tab, follow, favourite, blacklist, hide for a while, blur, edit the post's tags, copy, wiki`],
                    [`${k('+')} / ${k('⊘')} on a tag`, 'Add the tag to your search / blacklist it'],
                    [`${k('Shift')} + ${k('+')}`, 'Exclude the tag from your search (-tag)'],
                    [`${k('⬇')} / ${k(EYE)} in a corner`, 'You already downloaded / viewed this post'],
                    [`${k('X')}`, `${nu}Censored mode: blurs every picture and video (and comments) – safe for screenshots; X again to turn it off`],
                    [`"Quick check needed" at the bottom`, `${nu}Cloudflare wants a robot check – click "Solve"; nothing new loads until then`]
                ]],
                searchGroup, sidebarGroup
            ],
            phone: [
                ['Popup viewer', icon('viewing'), [
                    [`${k('Tap')} a thumbnail`, 'Open the post – picture on top, everything else below'],
                    [`${k('Swipe ←')} ${k('Swipe →')}`, `${nu}Next / previous post – swipe on the picture`],
                    [`${k('Swipe ↓')} on the picture`, `${nu}Close the post (when you're at the top)`],
                    [`${k('Back')} or ${k('✕')}`, `${nu}Close the post – your phone's Back button works too`],
                    [`${k('Scroll')} down`, 'Download, ♥, info, tags – and the comments at the very bottom'],
                    [`${k('Tap')} the picture`, 'Full size – move around with your finger, tap again to fit'],
                    [`${k('▶ Auto next')}`, 'Slideshow – the slider sets the seconds per post; videos play to the end first'],
                    [`${k('✎ Note')} under More`, `${nu}A private note on the picture – tap a spot, type, save: a numbered pin; tap it to edit. Only you see them`],
                    [`${k('Long-press')} a thumbnail`, 'Your browser\'s menu – e.g. open the full post in a new tab']
                ]],
                ['Browsing', icon('posts'), [
                    [`${k(MENU_SVG.replace('width="20" height="20"', 'width="13" height="13"') + ' Menu')} top right`, `${nu}steamy34's tools (switches, Settings, Blacklist, tips) and all of rule34's pages`],
                    [`${k('+')} / ${k('⊘')} on a tag`, `${nu}Add the tag to your search / blacklist it – always shown on phones`],
                    [`Following in the ${k('Menu')}`, `${nu}Your artists' newest posts in a full-screen grid – tap a circle to switch, Back closes`],
                    [`${k('♥')} on a thumbnail`, 'Add the post to your favourites (needs a rule34 login)'],
                    [`${k('⬇')} / ${k(EYE)} in a corner`, 'You already downloaded / viewed this post'],
                    [`"Quick check needed" at the bottom`, `${nu}Cloudflare wants a robot check – tap "Solve"`],
                    [`Hover previews`, 'Need a mouse – on a phone, just open the post']
                ]],
                searchGroup, sidebarGroup
            ]
        };
        let mode = isPhoneLayout() || onTouchDevice() ? 'phone' : 'computer';

        const overlay = document.createElement('div');
        overlay.className = 's34-overlay s34-tips-overlay';
        overlay.innerHTML = `
            <div class="s34-tips" role="dialog" aria-modal="true">
                <div class="s34-tips-head">
                    <img src="${logoData()}" alt="">
                    <div>
                        <div class="s34-tips-title">Quick tips</div>
                        <div class="s34-tips-sub">The handiest keys, clicks &amp; gestures in steamy34</div>
                    </div>
                    <button type="button" class="s34-tips-close" title="Close (Esc)">✕</button>
                </div>
                <div class="s34-tips-modes" role="tablist">
                    <button type="button" data-mode="computer" role="tab">${MOUSE} Computer</button>
                    <button type="button" data-mode="phone" role="tab">${PHONE} Phone</button>
                </div>
                <div class="s34-tips-body"></div>
                <div class="s34-tips-foot">
                    <span>Open this again with <span class="s34-qmark">?</span> in the popup or under the ⚙ Settings button – on phones in the ☰ Menu.
                        <small class="s34-tips-hobby">steamy34 is a free fan-made hobby project by steamycorner – never monetized.</small></span>
                    <button type="button" class="s34-tips-ok">Got it</button>
                </div>
            </div>`;

        const body = overlay.querySelector('.s34-tips-body');
        function render() {
            overlay.querySelectorAll('.s34-tips-modes button').forEach(b => {
                const on = b.dataset.mode === mode;
                b.classList.toggle('s34-on', on);
                b.setAttribute('aria-selected', on ? 'true' : 'false');
            });
            body.innerHTML = MODES[mode].map(([title, ic, rows]) => `
                <section class="s34-tips-group">
                    <div class="s34-tips-label">${ic}<span>${title}</span></div>
                    <div class="s34-tips-card">
                        ${rows.map(([keys, what]) => `
                            <div class="s34-tips-row">
                                <div class="s34-tips-keys">${keys}</div>
                                <div class="s34-tips-what">${what}</div>
                            </div>`).join('')}
                    </div>
                </section>`).join('');
            body.scrollTop = 0;
        }
        overlay.querySelectorAll('.s34-tips-modes button').forEach(b =>
            b.addEventListener('click', () => { mode = b.dataset.mode; render(); }));
        render();

        function close() {
            GM_setValue(TIPS_KEY, TIPS_VERSION);
            document.removeEventListener('keydown', onKey, true);
            overlay.remove();
        }
        function onKey(e) {
            if (e.key === 'Escape' || e.key === 'Enter') {
                e.preventDefault();
                e.stopPropagation();
                close();
            }
        }
        overlay.querySelector('.s34-tips-close').addEventListener('click', close);
        overlay.querySelector('.s34-tips-ok').addEventListener('click', close);
        overlay.addEventListener('mousedown', e => { if (e.target === overlay) close(); });
        document.addEventListener('keydown', onKey, true);
        document.body.appendChild(overlay);
        overlay.querySelector('.s34-tips-ok').focus({ preventScroll: true });
    }

    // Small "? Shortcuts & tips" link right under the steamy34 Settings button
    // (posts page and single posts)
    function addTipsLink() {
        if (document.querySelector('.s34-tipslink')) return;
        const gear = document.querySelector('.s34-gear.s34-inline');
        if (!gear) return;
        // "? Shortcuts & tips · ✨ What's new"
        const row = document.createElement('div');
        row.className = 's34-tipslink';
        const link = document.createElement('button');
        link.type = 'button';
        link.innerHTML = '<span class="s34-qmark">?</span> Shortcuts &amp; tips';
        link.title = 'The most important keys & clicks';
        link.addEventListener('click', openQuickTips);
        const news = document.createElement('button');
        news.type = 'button';
        news.innerHTML = SPARKLE_SVG + ' What\'s new';
        news.title = 'Changelog – what changed in each version';
        news.addEventListener('click', () => openChangelog(null));
        row.append(link, news);
        gear.after(row);
        // Logo + installed version, small and quiet under the links
        const brand = document.createElement('div');
        brand.className = 's34-brand';
        brand.title = 'steamy34 ' + CURRENT_VERSION;
        brand.innerHTML = `<img src="${logoData()}" alt=""><span>steamy34</span><small class="s34-brand-ver"></small>`;
        brand.querySelector('small').textContent = CURRENT_VERSION;
        row.after(brand);
    }

    // ---- Changelog ("What's new") ----
    // Newest first. notify: true = a notable update - the window opens once
    // after it. Small fixes (notify: false) are only listed, quietly.
    // ADDING A VERSION: put it on top here and update @version + the
    // console line at the end of the file.
    const CHANGELOG = [
        { v: 'Beta 3.28.3', date: '2026-12-22', notify: false, items: [
            'Fix: pasting a sync code (or loading a backup) no longer replaces this device\'s pinned filters.',
            'Fix: a tag you take off your blacklist here no longer comes back when you open rule34\'s Options page.',
            'Fix: "Collections on all your devices" no longer trusts a half-read favourites list – ♥ marks and collection posts stay put.',
            'Fix: imported saved posts are no longer all favourited by themselves.',
            'Fix: downloaded marks are kept when two tabs save at the same moment (as viewed marks since 3.28.1). Also kept: up to 150,000 downloaded posts (was 50,000).',
            'Fix: Undo after taking posts out of a collection puts back just those posts, and keeps what you added in the meantime.',
            'Fix: your look-alike answers (Same / Version / Not alike) are saved at once and no longer lost between tabs. Stats opens again with very many marks.',
            'Fix: a viewed or downloaded mark you take off stays off, also with other tabs open.',
            'Fix: with infinite scroll, a selection now downloads / favourites / collects every ticked post, also on pages far up.',
            'Fix: a blacklist tag removed on your account from another device goes away here too (when you open Options).',
            'Backups and sync codes now carry your look-alike answers and muted tags; the Privacy list shows everything steamy34 keeps.',
            'Safer: settings from a backup or sync code are checked before they are used.',
            'Tidier: keyboard users see a focus ring on steamy34\'s buttons again; posts you have already seen no longer get a NEW mark; a vote only counts when rule34 took it; folder import reads only steamy34\'s own " #1234567" as a post number; Data saver on means no video frames for look-alikes; a muted tag with "&" can be un-muted.',
            'Steadier: one part that breaks after a rule34 change no longer stops the rest; the phone feed tries a post again when it didn\'t load; only one tab checks Following at a time.',
            'Smaller fixes: Enter in the download questions does what the focused button says; Settings asks before throwing away changes; faster look-alike marks with a big history; "What\'s new" is only ticked off once shown.'
        ] },
        { v: 'Beta 3.28.2', date: '2026-12-21', notify: false, items: [
            'Fix: the phone feed can be closed again. ✕ and the sound button didn\'t react to a tap, and "⤢ Open" in the details left the feed without opening the post.',
            'Back leaves the phone feed in one press, also from full screen.'
        ] },
        { v: 'Beta 3.28.1', date: '2026-12-21', notify: true, items: [
            'Fix: viewed posts sometimes lost their 👁 again – when two tabs saved at the same moment, one could wipe the other\'s new marks. Now each tab puts them back. Also kept: up to 150,000 viewed posts (was 30,000).',
            'Fix: NEW (Following, saved searches) goes away as soon as you have seen a post – viewed or downloaded – and those posts no longer count as new.',
            'The phone feed is redone: full screen with nothing but the post. Swipe left for the details (♥, download, collection, follow, look-alikes, tags), swipe right puts them away, ✕ or Back leaves. Videos: a tap pauses, hold for 2×, double tap = ♥ favourite.',
            'Compare two posts: in View look-alikes, "⇆ Compare" puts them on top of each other with a handle to drag across (or side by side). Videos play together, and "〰 Sound waveforms" shows where their sound differs.',
            'Wrong look-alike? "◐ Version" (another outfit, a futa version …) or "✕ Not alike" says so – and the check learns from your answers.'
        ] },
        { v: 'Beta 3.28', date: '2026-12-18', notify: true, items: [
            'Phones: "▶ Feed" on a posts page shows one post per screen – swipe up for the next, like TikTok or Shorts. Videos play on their own, a tap pauses, double tap = ♥ favourite. Download, collection and the popup are on the side, and the next pages load as you go.',
            'Videos show their length on the ▶ VID label ("▶ VID 0:42"). Settings → Posts page: always, while hovering, or off.',
            'Look-alikes now work for videos too: besides the thumbnail, steamy34 compares a few frames from the start of each video, so a re-upload of a video, or a still from it, is found.',
            'Look-alikes are stricter: a variant – the same drawing with one part changed, like another outfit – no longer counts as the same picture. steamy34 takes a second, finer look at the colours of every pair that looks alike.',
            'View look-alikes: each upload shows its tags, score, rating, size and whether it is a video – the one with the most tags and the biggest one are marked.',
            'The Following window has two tabs: who you follow, and your saved searches – each with its new posts.'
        ] },
        { v: 'Beta 3.27.3', date: '2026-12-13', notify: false, items: [
            'Batch select works on other people\'s favourites pages too: "Select…" above the posts (or the Q key), then download them, put them into a collection or add them to your own favourites. The Hide switches are there as well.',
            'Q also works on your own favourites page now.'
        ] },
        { v: 'Beta 3.27.2', date: '2026-12-13', notify: false, items: [
            'Your favourites page: Search shows what it finds right on the page too, no window. Results follow your typing, "🔀 Shuffle" mixes just what you found, and you can sort by post number. "↩ Back to the list" brings your page back.'
        ] },
        { v: 'Beta 3.27.1', date: '2026-12-13', notify: false, items: [
            'Your favourites page: "🔀 Shuffle" now mixes the page itself instead of opening a window – all your favourites, also the ones on the other pages. Scroll on for more, ← / → in the popup follow the mix, and "↩ Back to the list" brings the normal order back.'
        ] },
        { v: 'Beta 3.27', date: '2026-12-12', notify: true, items: [
            'Search your collections: type tags or a post number – in one collection, or in all of them at once on the Collections page. "-tag" leaves out, * and "a ~ b" work too.',
            'Search your favourites: rule34 has no search for them, so steamy34 reads your favourites list once (gently, page by page – a long list takes a few minutes the first time), remembers it on this device, and later only reads what\'s new. You find it on your favourites page.',
            'Shuffle: "🔀 Shuffle" shows a collection or all your favourites in random order, and the popup goes through them in that order. Your own order in a collection stays as it is – pick "My order" to go back.',
            'While you search in a collection, the download button takes only the posts you found.'
        ] },
        { v: 'Beta 3.26', date: '2026-12-11', notify: true, items: [
            'Look-alikes everywhere: a post that looks the same as another one you\'ve seen gets a ≈ mark on its thumbnail – click it for "View look-alikes": every upload of that picture, oldest first. The popup and the post page have the button too. A wrong match? ✕ says "not the same".',
            'View panel → "Grey out look-alikes": re-uploads of older posts, and look-alikes of posts you downloaded or collected, are greyed out – never hidden, since a match can be wrong.',
            'Following and saved searches: an old picture uploaded again doesn\'t count as new any more – it says REPOST instead of NEW.',
            'Sort tags: a small switch above the tags (post page and popup) puts the tags of each kind with the most posts first, instead of A–Z.',
            'Collections → "Import saved posts…": a list of saved posts from another app or site (a .json export, or one link or post number per line) becomes a new collection, with tags and thumbnails when the file has them. Only rule34.xxx posts – the others are skipped and counted.',
            'Your favourites page has the Hide viewed / downloaded / collected switches too – before, a switch you\'d turned on elsewhere hid posts there with no way to turn it off.',
            'Also from 3.25.3: the tag counter card shows the post number and the score on top.'
        ] },
        { v: 'Beta 3.25.3', date: '2026-12-07', notify: false, items: [
            'The tag counter card on the post page (and in the popup) shows the post number and the score on top: click the number to copy it, ▲ votes up.'
        ] },
        { v: 'Beta 3.25.2', date: '2026-12-06', notify: false, items: [
            'Settings → Help is tidier: the "steamy34 on other sites?" card is gone – steamy34 is made for rule34.xxx.'
        ] },
        { v: 'Beta 3.25.1', date: '2026-12-06', notify: false, items: [
            'When rule34 asks for its Cloudflare check again (the CAPTCHA page), steamy34 now sees it: background loading pauses and the corner note says to open rule34 once – instead of empty results while scrolling.',
            'Video previews try the most reliable video servers first.'
        ] },
        { v: 'Beta 3.25', date: '2026-12-05', notify: true, items: [
            'Look-alikes: the same picture saved more than once – also when it was uploaded again under another post number. In a collection: ⋯ → "Find look-alikes", or "Find look-alikes in all collections" on the Collections page. Each look-alike shows its tag count and score, ★ marks the best-tagged one – "Keep ★, take the others out" tidies up (with Undo).',
            'Downloading a picture you already have under another post number? steamy34 asks first and shows both (Settings → Download → "Ask before downloading a look-alike"). It works for what you download from now on.',
            'steamy34 compares the thumbnails on your computer only – nothing is sent anywhere.'
        ] },
        { v: 'Beta 3.24', date: '2026-12-01', notify: true, items: [
            'Type tags normally: Settings → Search → "Space in the search box…" → "Is a normal space". Then "lara croft, tomb raider" becomes the bubbles lara_croft and tomb_raider – spaces turn into _ for you, a comma or Enter makes the bubble. Suggestions work the same way.',
            'The start page has "steamy34 Settings" at the right end of its top bar, like every other page.',
            'Keys like → showed by their name ("More ArrowRight") – now as the arrow.'
        ] },
        { v: 'Beta 3.23', date: '2026-11-30', notify: true, items: [
            'Mark a folder as downloaded: posts you saved before steamy34 (or with another tool) get the ⬇ mark too. Downloads window → "Mark a folder as downloaded" → pick the folder (subfolders count). steamy34 reads only the file names – "rule34.xxx-1234567.jpg" or steamy34\'s own "… #1234567.jpg" – shows how many it found, and marks them with the files\' dates. Other names (other sites\' numbers too) are skipped, nothing is uploaded, and Undo takes it back.'
        ] },
        { v: 'Beta 3.22', date: '2026-11-30', notify: true, items: [
            'Tag counter: how well tagged a post is, at a glance. "🏷 42" in the corner of every thumbnail – amber under 10 tags, green from 25 – and on the cards of the versions fan. On the post page and in the popup, "42 tags" with a bar and how many artists, characters, series … sits on top of the tag list. Several dupes or versions of a picture? Save the best-tagged one. Settings → Posts page → Tag counter (always, only while hovering, or off).'
        ] },
        { v: 'Beta 3.21.1', date: '2026-11-30', items: [
            'Following window: with a filter on (Score, Size …) it said "1 new" while no new post was there – the new one didn\'t match the filter. Now it says "0 new · 1 more not shown with these filters".'
        ] },
        { v: 'Beta 3.21', date: '2026-11-29', notify: true, items: [
            'Posts → Random now opens the posts page in random order with the first post already in the popup – ← / → go through more, "Shuffle again" mixes anew. Posts → Video does the same with the videos. rule34\'s own pages are still there: Settings → Look & feel → "Random and Video in the menu open…".',
            'Pools: a pool shows all its posts again even with "Hide viewed / downloaded" on – a pool you had seen could look completely empty. The marks still show.',
            'The log-in and sign-up pages as cards, a wiki article as a readable card.',
            'iCame Top 100 as a leaderboard: a podium for places 1–3, calm rows with bars below, numbers with thousands separators, a bell to follow a character.',
            'Your profile belongs to the My Account page too – also when you open it by name.',
            'My Account is one page now: every account page (Overview, My Profile, My Mail, My Favorites, Options, Change Password, Change E-Mail, Two-factor) has the same list on the left, the one you\'re on lit, Log out at the bottom. Phones: a row of buttons at the top.',
            'rule34\'s other pages in the new look (Settings → Look & feel → "steamy34 look for rule34\'s other pages"): Comments as cards with speech bubbles and an "Only posts I follow" switch · Tags with type tabs, count bars and follow / ⊘ / ✎ on every row · Pools as a grid of covers with a filter box · the Forum as a tidy topic list (Sticky / Locked marks, replies, last reply) · Help, TOS, About and Other Sites in a readable column with "On this page" · Upload, Edit tag and the other forms as cards. Always rule34\'s live page – a changed TOS shows as changed.',
            'White mode: the tag bubbles on post pages are light now (their numbers were hard to read), and the Download button has white text.',
            'A new top menu: rule34\'s sections in one row, and each one opens its pages when you point at it – Posts → Video, Random, My Favorites, Upload …; Help → About, TOS, Contact Us. Links that did nothing are gone. Other Sites, Discord, X, My Account (with all its pages and Log out) and steamy34 Settings sit in a small row at the top right. Phones: the ☰ Menu has the same sections – ▾ shows their pages. (Settings → Look & feel → "steamy34 top menu" brings rule34\'s two rows back.)',
            'Versions, the new way: "+N versions" fans them out like playing cards – pick one and it opens in the popup. "Show them in the grid" still unfolds them in place.',
            '💬 New option: Settings → Posts page → "Versions: also the ones your filters hide". A post whose other versions your search or filters leave out (score, size, type …) still gets "+N versions" – the fan and the popup strip show the hidden ones too, marked "filtered out". Needs your API key.',
            'In the popup, a post with versions gets a strip on the right with all of them (phones: under the picture) – also without the API key, from the post\'s parent / child note. Its › hides it, the small tab brings it back.',
            'Phones: dragging the video timeline in the popup no longer jumps to the next post.',
            'Post pages no longer scroll sideways on a 1280 px wide screen – the picture stops at rule34\'s ad column.',
            'Phones: the Terms of Service and Other Sites pages fit the screen – their text was cut off at the right edge.',
            'Phones (and "Tags & buttons: On the picture"): the ✎ note mark on thumbnails sits at the top left now – it covered the tags.',
            'A new steamy34 icon: the steaming cup in white on black, with a touch of cyan and magenta – the steamycorner look.'
        ] },
        { v: 'Beta 3.20', date: '2026-11-29', notify: true, items: [
            'Follow characters and series, not only artists: the bell is on them too – in the popup, on post pages, on their search page and in the tag menu. Their new posts show up in the sidebar (in their tag colour) and the Following window, like an artist\'s. Don\'t want the extra bells? Settings → Following.',
            'The Following window has Score, Size and Sort (every sort the posts page has) now – next to "Open as a search", for an artist, character, series or All. Pin them and that artist, character or series (or All) always opens with them – each has its own pins, apart from the posts page pins.',
            'A page that gets heavy after a long scroll (thousands of posts) now says so once, with a Reload button – "Continue at page N" brings you back. The numbers are in "Copy info for a bug report" too. (Settings → Developer tools can switch the message off.)',
            'Fixed: "Copy the tag" in the tag menu said "Copied" even when the browser didn\'t allow copying.',
            'All of rule34\'s search tricks, made easy: type "a ~ b" for either one – one bubble "a or b". The special words read like words ("uploaded by bob", "source pixiv.net", "versions of #1234"). Every sort, both ways – Lowest score, Widest, Tallest, Recently changed, Uploader A–Z … – and a new Shape filter (16:9, 9:16, square, 21:9 …).',
            'Fix: "+N versions" sometimes showed nothing – the versions opened where rule34 had them, often out of sight. Now they sit right behind the first one, and versions on later pages join the group.',
            'Search by date: More filters (under the filters) → Posted before / from a month – e.g. everything up to Feb 2018. steamy34 finds that month\'s first post once with a few lookups, then remembers it. More filters also has Uploaded by, Source site, Versions of a post and File md5, plus a list of the search tricks.',
            '💬 Sync code: copy a code on one device, paste it on the other – no file needed. Settings → Privacy & data → Copy sync code; you pick what goes in (e.g. just Watch later and your collections, for "download this when I\'m at the computer"). On the other device: Paste sync code – it\'s added, nothing is removed. Nothing goes anywhere but your clipboard.'
        ] },
        { v: 'Beta 3.19', date: '2026-11-29', notify: true, items: [
            'A menu for every tag: right click a tag (on phones: hold it) – search just it, add or exclude it, open it in a new tab, follow, favourite tag, blacklist, hide for 24 hours or 7 days, blur instead of hiding, edit the post\'s tags, copy, wiki. Settings → Tags & blacklist can make a normal click open it too.',
            'Video controls in steamy34\'s look – in the popup and on post pages: a seek bar that shows what\'s loaded, time, volume, speed, loop and full screen; the bar fades while a video plays. Space or K plays / pauses, J and . jump 5 seconds. Prefer the browser\'s own? Settings → Viewing posts.',
            'Long comic strips open in a reading column instead of filling a wide screen – Ctrl + scroll (or pinch on a touchpad) makes them wider or narrower, and steamy34 remembers it. Ctrl + 0 goes back.',
            'Ctrl + scroll (or a touchpad pinch) zooms any picture – in the popup and on post pages – right where the mouse is. Ctrl + 0 or a click goes back to fitted.',
            'Hide viewed / downloaded / collected, better: a post you open while one is on doesn\'t jump away any more – it greys out in place, blurry, with "Viewed" or "Downloaded" on it (hover to see it clearly).',
            'New in Settings → Downloads: "The Hide switches in the sidebar" – hide those posts (as before) or grey them all out and keep them in place.',
            'In the popup, a click beside the picture (the empty space left and right of it) closes the popup, like Esc – a click on the picture itself still zooms. Settings → Viewing posts can turn it off.',
            'The Download button shows it\'s working: "Downloading… 42 %", filling up as the file loads – then ✓ Downloaded.',
            'Fixed: a post opened in a new tab (middle click) no longer lands far down the page.',
            'Fixed: on post pages, the "pinned" next to a pinned Score / Size sat on top of its name.',
            'Following: drag your artists in the sidebar into your own order – then artists with new posts stay where you put them (Settings → Following → "Order of your artists").',
            'Batch select: the ♥, 👁 and ⬇ on the thumbnails are back (while hovering) and work again. On a ticked post they act on every ticked post – favourite them all, mark them all viewed (with Undo), download the selection; on an unticked one just that post.'
        ] },
        { v: 'Beta 3.18', date: '2026-11-28', notify: true, items: [
            'Private notes: ✎ Note in the popup (and under the download button on the post page) – click a spot of the picture and type – it shows as a numbered pin. Only you see them: kept in steamy34 and your backup, nothing goes to rule34. Hover a pin to read, click it to edit; N hides or shows them. Thumbnails of posts with your notes get a small ✎ mark.',
            'Fixed: the box where you edit a post\'s tags had no suggestions while rule34\'s own list was off (steamy34\'s default). It gets steamy34\'s suggestions now.',
            'A new icon: the steaming cup from the Steamy family look – in Tampermonkey, the settings and the guide.'
        ] },
        { v: 'Beta 3.17.5', date: '2026-11-28', items: [
            'Fixed: 3.17.4 took normal rule34 pages for a Cloudflare check (they carry the same tick box for comments), so the check window showed the post instead of the check.'
        ] },
        { v: 'Beta 3.17.4', date: '2026-11-28', items: [
            'Fixed: when rule34 showed its Cloudflare check in your browser\'s language (not English), steamy34 didn\'t recognise it – it kept saying "Site is busy… retrying" instead of asking you to solve the check. Now the check is recognised in any language.'
        ] },
        { v: 'Beta 3.17.3', date: '2026-11-28', items: [
            'Fixed: sometimes rule34 turned down only steamy34\'s background loading, while the same page opened normally – there was nothing to solve, but the Cloudflare notice and window came up anyway. Now steamy34 then loads pages the way the browser does for a while, and no notice shows. Only a real check brings it up.'
        ] },
        { v: 'Beta 3.17.2', date: '2026-11-28', items: [
            'The Cloudflare notice gets louder the longer it waits, and R opens the check (the notice says so).',
            'On an artist\'s search: a bar with the name and a bell above the posts – follow right there.',
            'Fixed: the Cloudflare window no longer flashes a post and closes before the real check shows.',
            'Fixed: suggestions in Favourite tags were cut off after the first line; in the sidebar search they no longer slide the whole sidebar to the left.',
            'Fixed: the viewed / downloaded strip on narrow (tall) thumbnails opens downwards instead of being cut off.',
            'No "Continue at page N" for searches sorted by Random – the pages are different every time.',
            'After a few days of use: a small, one-time note asking for feedback.'
        ] },
        { v: 'Beta 3.17.1', date: '2026-11-28', notify: true, items: [
            'Dark is graphite now – a step lighter, clearly between Steamy (black) and White – with the same magenta accent as Steamy.',
            'The OLED colour mode is gone: Steamy is black too. If you used OLED, you\'re on Steamy now.'
        ] },
        { v: 'Beta 3.17', date: '2026-11-28', notify: true, items: [
            'New colour mode: Classic Dark – rule34\'s older dark look with mint green (an idea from the Discord). Settings → Look & feel. It replaces the light Classic mode (if you used it, you\'re on White now).',
            'My Account → Options: the Save bar at the bottom is calm now – no dark fade over the settings.',
            'Censored mode blurs explicit tag words too, and big pictures harder – plus the switch is in Settings → Developer tools now.',
            'Batch select: a clean view – only the picture, VID / GIF and the score on the thumbnails; the collection button and "Add to collection" follow your collection setting.',
            'Fixed: your own download folder works from the popup again, and thumbnails no longer break when you put a post into a collection.'
        ] },
        { v: 'Beta 3.16.4', date: '2026-11-29', items: [
            'Fixed: with your own download folder, files from the popup often landed in Downloads anyway – the browser\'s "allow?" question came too late after the key press. It\'s asked right away now, and the "Allow folder" note comes back if it\'s still needed.',
            'Batch select: the thumbnails show only the picture, VID / GIF and the score – the tick box moved to the right corner.',
            'Censored mode measures big pictures more reliably, so their blur is always the stronger one.'
        ] },
        { v: 'Beta 3.16.3', date: '2026-11-29', items: [
            'Censored mode now also blurs tag words that could be explicit: general tags (and tags whose type isn\'t known yet) in the popup, on post pages, in the blacklist, in your searches, recent and saved searches and on the start page. Artist, character, series and meta tags stay readable.'
        ] },
        { v: 'Beta 3.16.2', date: '2026-11-29', items: [
            'Fixed: putting a post into a collection from its thumbnail (Watch later too) no longer turns the thumbnail\'s buttons into coloured boxes.',
            'Batch select: a thumbnail\'s collection button now saves all selected posts (that one too) – it used to just unselect the post.',
            'Batch select: "Add to collection" follows your collection setting – with one collection, or "the one used last", the posts go straight in. Shift + click shows the list.'
        ] },
        { v: 'Beta 3.16.1', date: '2026-11-29', notify: true, items: [
            'Censored mode hides big pictures better: the blur grows with the size on screen, so the popup and post pages are blurred as well as the thumbnails.',
            'The Censored mode switch moved from the sidebar to Settings → Developer tools (X still turns it on and off).'
        ] },
        { v: 'Beta 3.16', date: '2026-11-29', notify: true, items: [
            'Steamy is the colour mode for everyone now (you can still pick another one in Settings → Look).',
            'New colour mode: Classic – rule34\'s own green, navy links and tag colours, done tidily.',
            'A saved search in the sidebar asks where to open: here as the posts page, or in the Following window. Tick "Always do this" – or set it in Settings → Following.',
            'Collections, tidied up: one calm toolbar (order, "Out once downloaded", ⋯ for Rename / Remove downloaded / Delete, Download all), a quiet note line, an "Empty" placeholder and a simple "+ New collection".',
            'The popup\'s Viewed / Downloaded buttons: always one short word, lit when on – and they follow a real download right away.'
        ] },
        { v: 'Beta 3.15', date: '2026-11-28', notify: true, items: [
            'Saved searches in the Following window: each one gets a circle next to your artists, with its newest posts in the grid and NEW on the ones since your last look. A saved search in the sidebar opens it there (Ctrl + click: the normal search).',
            'Rename a saved search: "✎ Rename" in the Following window gives it a name of its own – e.g. "Silver" instead of "deadlock silver score:>=100".'
        ] },
        { v: 'Beta 3.14', date: '2026-11-28', notify: true, items: [
            'Your own file names: Settings → Downloads → File names → "Your own pattern". Placeholders like {id}, {artist}, {character}, {series}, {tags}, {size}, {date} – e.g. "rule34_{id}" or just "{id}" for tools that read the post number. A live example shows what you get.'
        ] },
        { v: 'Beta 3.13', date: '2026-11-28', notify: true, items: [
            '"Hide collected" – a new switch in the sidebar, under "Hide downloaded": hides posts that are in one of your collections.',
            'Viewed and Downloaded right in the popup: two buttons under the Download button, and the keys V and M. "Downloaded" only sets the mark – nothing is downloaded.',
            'Q switches batch select on and off on the posts page.',
            'Just one collection? The collection button (and C) now adds straight to it – Shift + click, right click or Shift + C shows them all. Settings → Downloads can also make it "always the collection used last".',
            'Collections can let go of posts once you download them: tick "Out once downloaded" in a collection – great for a "Download later" list. "Remove the N downloaded" clears old ones.',
            'When Tampermonkey blocks a download, steamy34 now says exactly which setting to change.'
        ] },
        { v: 'Beta 3.12', date: '2026-11-27', notify: true, items: [
            'New colour mode: Steamy – clean and black, with the magenta of the Steamycorner logo as the accent. Settings → Look → Colour mode, or in the welcome guide.',
            'The end of a search is a proper card now – "End of results", how many posts you saw, Save this search, Back to the top.'
        ] },
        { v: 'Beta 3.11.1', date: '2026-11-24', items: [
            'Blacklist: muted tags, rating:e and tags with an apostrophe no longer come back on screen when you blacklist another tag with ⊘.',
            'Long sessions stay light: the popup no longer leaves a timer running for every post you open, and only the most recent post pages are kept in memory.',
            'Backups now carry your "blur instead of hide" tags and each collection\'s note, cover and order. Combining a backup no longer changes this device\'s video options, Auto next timer or theater mode (only with "Also use the backup\'s settings").',
            'Downloads window: a post downloaded from the popup keeps its own picture, even if you moved on before the file arrived.',
            'Collections on all devices: when adding favourites fails (not logged in, a Cloudflare check), it waits a few hours instead of trying – and telling you – on every page.'
        ] },
        { v: 'Beta 3.11', date: '2026-11-24', notify: true, items: [
            'A new, much bigger welcome guide: every feature in chapters (popup, search, thumbnails, following, downloads, collections, blacklist …), switchable between Computer and Phone.',
            'Controls chapter: a keyboard with your keys lit up – press any key to see what it does – and drawings of every tap, hold and swipe on phones.',
            'Open it any time: Settings → Help → ✨ Welcome guide.'
        ] },
        { v: 'Beta 3.10.1', date: '2026-11-24', items: [
            'Phones: the Similar strip now shows right under the picture (it was out of sight), and a tap on one of its posts goes back up to the picture.',
            'Phones: arrange a collection with your finger – hold a post for a moment, then drag it.',
            'Similar no longer gets mixed up with long comic strips (the picture could vanish when both were open).',
            'Phones: the ★ and × on a collection\'s cover post are always there (they waited for a mouse hover).'
        ] },
        { v: 'Beta 3.10', date: '2026-11-23', notify: true, items: [
            'Blacklist: blur instead of hide, per tag. Click a tag in the Blacklist window → "Blur them, with Show". Its posts show blurred with the tag named and a Show button; a post with any other blacklisted tag still stays hidden.',
            'Collections: choose a cover (★ on a post), sort the posts (your own order, date added or post number), drag them to arrange, and add a note to each collection.'
        ] },
        { v: 'Beta 3.9.6', date: '2026-11-23', items: [
            'Collection button: clicking it again (or pressing C again) closes the little collections list.'
        ] },
        { v: 'Beta 3.9.5', date: '2026-11-23', items: [
            'Similar strip: stays open while you browse and fills with each post\'s similar ones. Shift + ← / → go through the strip, ← / → stay on the page (also from a strip post), the mouse wheel scrolls it sideways.'
        ] },
        { v: 'Beta 3.9.4', date: '2026-11-23', items: [
            'Popup → More → Similar: a filmstrip of posts with the same artist and character along the bottom – click one to see it, ← / → go through the strip.',
            'Phones: hold a thumbnail for a moment – favourite, download, viewed, collection and Watch later come up as a sheet.',
            'With your API key: versions of the same picture (parent / child) show as one thumbnail with "+N versions" – click to unfold them.'
        ] },
        { v: 'Beta 3.9.3', date: '2026-11-23', items: [
            'Popup: a "More" row – Find source (SauceNAO), Similar (iqdb) and Upscale (Waifu2x) open in a new tab with the post, and Report sends rule34\'s own report with a reason.',
            'Videos: frame by frame (⏮ ⏭ or the , and . keys) and A–B – loop just a part of a video.',
            'Artists, Wiki, Aliases and iCame Top 100 in steamy34\'s look: calmer tables, a follow bell next to every artist, a leaderboard with medals and bars for iCame (Settings → Look & feel to switch it off).'
        ] },
        { v: 'Beta 3.9.2', date: '2026-11-23', items: [
            'Thumbnails: a collection button next to ♥ / 👁 / ⬇ – amber and always there when the post is in a collection (own switch in Settings → Posts page).',
            'Popup: when, who and where from as chips – "3 years ago", the uploader, and the source as a button with the site\'s name ("Twitter ↗").',
            'Popup: an iCame button (rule34\'s own counter, once every 24 hours) and "Later" – your Watch later list, kept in Collections.',
            'Your favourites page keeps the Posts menu row (My Favorites highlighted) instead of jumping to My Account.',
            'Downloads: a subfolder per artist (own download folder, Settings → Downloads), and a filter in the Downloads window – artist, character, series or #number.',
            'Random sort: a "Shuffle again" button, and no post shows up twice while you scroll on.'
        ] },
        { v: 'Beta 3.9.1', date: '2026-11-23', items: [
            'Blocked stays blocked – the last gaps: posts with a blacklisted tag are hidden on the comments page too ("Show them" if you want), and covered in your Collections and the Downloads window – "Show" on one post, or "Show blacklisted (N)" for all of them, since you saved those yourself.',
            'Mute a tag for a while: in the Blacklist, pick "Mute 24 hours" or "Mute 7 days" next to Add – the tag is hidden until then and comes back by itself.'
        ] },
        { v: 'Beta 3.9', date: '2026-11-23', notify: true, items: [
            'Backups combine now: importing adds everything from the file (follows, saved searches, collections, viewed / downloaded marks, blacklist) to what you have – nothing is removed, and this device keeps its own settings unless you choose to take them over. Export and import now and then, both ways, and two devices stay in step.',
            'steamy34 keeps its data in each browser – it works best on one device. Settings → Privacy & data explains how to bring a second one along.',
            'Blacklist: "Save to account" right in the Options blacklist, one click – your other devices take the tags over when they open Options.',
            'Cloudflare checks explained: the welcome tour, the quick tips and the phone guide say what to do – and the first time a check comes up, the notice explains itself. (Solve, tick the box, done – until then rule34 loads nothing new.)',
            'An empty posts page ("Nobody here but us chickens!") now says what\'s going on – e.g. rule34 sends empty pages for a while after a Cloudflare check – with a Reload button.'
        ] },
        { v: 'Beta 3.8.5', date: '2026-11-23', items: [
            'Fixed: on post pages the box with search, Download and the tools stayed at the top while scrolling and covered the tags. It scrolls with the page now (B still downloads from anywhere).'
        ] },
        { v: 'Beta 3.8.4', date: '2026-11-23', items: [
            'Fixed: Options kept saying some tags were "not on your account yet" even after Save – tags with an apostrophe that were blacklisted before 3.8.1 were stored in a coded form. They\'re cleaned up by themselves now.'
        ] },
        { v: 'Beta 3.8.3', date: '2026-11-23', items: [
            'Fixed: searches could suddenly come back empty ("Nobody here but us chickens!") – rule34 now uses your blacklist cookie inside every search, and a damaged cookie (seen after reloading during a Cloudflare check) broke them. steamy34 now checks the cookie on every page and writes it fresh when needed.'
        ] },
        { v: 'Beta 3.8.2', date: '2026-11-22', items: [
            'After a small update like this one, a short note says so once: "steamy34 updated to …" with a What\'s new button. Big updates still open the What\'s new window.'
        ] },
        { v: 'Beta 3.8.1', date: '2026-11-22', items: [
            'Blacklist: tags with an apostrophe (like five_nights_at_freddy\'s) now hide their posts – rule34 writes the apostrophe in a coded form that never matched. Their names show properly too, without "&#039;".',
            'Blacklisted posts are now hidden by steamy34 as well, not only by rule34 – a post with a blacklisted tag could still show up. rule34\'s "Hidden" link still shows them on request.',
            'Blocked stays blocked: a post with a blacklisted tag that you open anyway (a link, a post page) is covered – "Show anyway" if you really want to see it. Also hidden on other pages (pools…), short ratings like rating:e work, and posts you blacklist while they\'re on screen are blurred completely.'
        ] },
        { v: 'Beta 3.8', date: '2026-11-22', notify: true, items: [
            'Settings moved into rule34\'s top menu – "steamy34 Settings", on every page. Its place in the sidebar is now Downloads: every post you downloaded, newest first (older downloads show their number – with an API key, their picture too).',
            'Your favourites page has buttons now: mark all favourites as viewed or as downloaded (only the mark – nothing downloads), and Select… to download, put into a collection or unfavourite several at once.',
            'Collections on all your devices (optional): steamy34 can also favourite every post you put into a collection – rule34 keeps favourites on your account, so they\'re on your phone too. Your favourites page becomes "Favourites & Collections" and shows which collection each post is in. Take a post out of your favourites anywhere and it leaves its collections too. You\'re asked once when you open Collections; Settings → Downloads to change it.',
            'Thumbnails: next to the ♥ there are now a download button and a "viewed" button while you hover – download a post without opening it, or mark it as viewed / not viewed. They show what you did: green = downloaded, blue = viewed – and stay there without hovering. Hover the eye for a small menu: mark a post as viewed, or as downloaded without downloading it. Settings → Posts page has a switch for each thing on a thumbnail: ♥, download, viewed, the viewed / downloaded marks and the tags.'
        ] },
        { v: 'Beta 3.7.3', date: '2026-11-22', items: [
            'Long comic strips are readable now: on post pages and in the popup they fit the width and start at the top – scroll down to read. Click for the whole strip or its real size, as before.',
            'The Cloudflare check window mentions the optional API key, which makes these checks come up less often – with a button to its page in Settings.'
        ] },
        { v: 'Beta 3.7.2', date: '2026-11-22', items: [
            'Single post pages: click the picture to see it at its real size, click again to fit it to the window. With "Fit pictures to the screen" off (steamy34 Settings → Viewing posts), pictures open at their real size.'
        ] },
        { v: 'Beta 3.7.1', date: '2026-11-22', items: [
            'Phones: thumbnails are back to their earlier size (as on computers). The Size slider in the ☰ Menu still changes them on their own.'
        ] },
        { v: 'Beta 3.7', date: '2026-11-21', notify: true, items: [
            'My Account in steamy34\'s look: rule34\'s own links as clean tiles – its pages on top, password, two-factor and e-mail below.',
            'Blacklists as long as you like: rule34 keeps the blacklist in one browser cookie, which holds about 4,000 characters – longer lists used to get lost in the browser. steamy34 now keeps the whole list and hides the tags that don\'t fit itself, everywhere.',
            'Options is sorted into four groups with a small menu: Filtering, Display, Video server, Account & API.',
            'One blacklist: the Blacklist window and the Filtering part of Options are the same panel (types, sorting, filter, recent tags) and edit the same list – changes apply right away. Your account keeps a copy: tags not on it yet get a dashed amber outline, and Save on Options puts the list there (the window links to it). Opening Options takes over every tag already on your account.',
            'Video server ("Preferred CDN location") is now also in steamy34 Settings → Viewing posts – for when videos stall or won\'t start.',
            'rule34\'s own theme now follows steamy34\'s colour mode, so pages don\'t flash white while they load. rule34\'s own tag suggestion list is off (steamy34\'s search box has its own) – both can be changed in Settings.',
            'Saved searches are back – with filters: the square disk button next to Search saves what the search box holds (tags, score, size, sort, type, rating). They sit under Following in the sidebar, each with its new posts – a click opens that search, with NEW on what came out since your last visit. Click the disk again to remove one.',
            'Optional: your rule34 API key (Settings → API key). rule34\'s API sends plain data instead of whole pages – with your key, steamy34 uses it for new-post counts and hover previews, so Cloudflare checks come less often. The page explains what it does and what steamy34 promises: the key only goes to rule34\'s own API, stays in this browser, isn\'t in backups. Without it, everything works as before.',
            'White and OLED have depth now: in White, cards and panels sit lighter on a soft grey page, with darker borders and real shadows; in OLED the page stays true black while panels keep visible steps above it. (Dark stays as it was.)',
            'Fixed: "N new" for followed artists also counted posts with blacklisted tags – which the Following window (rightly) hides. The counts now match the NEW marks.',
            'Favourites both ways: ♥ (or F in the popup) on a post that\'s already a favourite removes it – with Undo. On your favourites page every ♥ is filled and removes the post right there, and the posts sit in the normal grid.',
            'On pages without the sidebar (your favourites, My Account, Options…), steamy34 is an item in rule34\'s top menu now, instead of a button in the corner. And a list that fits on one page no longer shows a lone page number.',
            'The API key field in Options stays folded away – steamy34 never reads it.'
        ] },
        { v: 'Beta 3.6', date: '2026-11-21', notify: true, items: [
            'New Following window: everything you follow in one window on top of the page you\'re on. Your artists sit in a row of circles at the top (a coloured ring = new posts), their newest posts in a grid below, with NEW on the ones since your last visit.',
            'Click a post and it opens in the popup as usual – ← / → go through that artist\'s posts and load more at the end. Close it and you\'re back in the grid; close the window and you\'re back on your page.',
            'Open it with the sidebar\'s Following box or the G key (changeable in Settings → Following). ← / → switch between artists, Esc closes. "Bigger" in its bottom right corner makes it nearly as big as the screen. On phones it fills the screen and Back closes it.',
            'New start page: rule34\'s start page becomes a small home. Your search, "Continue" where you left off, your recent searches and favourite tags on the left (the post count as plain text), the newest posts from who you follow on the right – click a circle to see just that artist. New to steamy34? It shows three first steps instead. Settings → Look & feel brings back the site\'s own.',
            'Collections: a post opens in the popup viewer on top of the collection – ← / → go through the collection, Esc brings you back. (Ctrl + click still opens the post page in a new tab.)',
            'Video previews on hover no longer turn the thumbnail dark: they start a little into the clip and only appear once the first picture is there.',
            'Settings has a Discord button – ideas, bugs and news in the steamycorner Discord.',
            'Following is for artists only now – "All artists" means exactly that. Searches you followed moved into your Recent searches, so none is lost.',
            'Followed artists are always newest first now: the score and type filters per artist are gone. "Open as a search" in the window takes you to the normal search, with every filter and sort.',
            'Sidebar: Recent and Tags open as small menus right next to the sidebar, instead of long lists inside it – on phones as a sheet that slides up from the bottom (swipe it down, tap the page or press Back to close). And when the sidebar is taller than the window, it scrolls on its own with the mouse wheel – Settings and the tips below it are always in reach.',
            'With an ad blocker on, the empty ad space above "Page 1" folds away too, like the right column. Without an ad blocker every ad stays exactly as rule34 shows it.',
            'The Cloudflare check can\'t be missed any more (3.6.3): a big notice at the bottom of the screen that keeps pulsing until it\'s solved. The ? on it explains why it matters – without the check, rule34 loads nothing new.',
            'Phones (3.6.3): bigger thumbnails with their own size (about two posts to a row – the Size slider in the ☰ Menu changes it), and tapping an artist under Following in the menu closes the menu and opens the Following window.',
            'The little tip bubbles are gone (3.6.1) – the welcome tour and the quick tips (?) still explain everything when you want them.'
        ] },
        { v: 'Beta 3.5.1', date: '2026-11-21', items: [
            'The popup no longer stops at the last loaded post: → loads the next page and goes on (it already starts loading 3 posts before the end).',
            'Popup comments: the count shows all of them (rule34 sends 10 at a time), and "More comments" loads the rest right in the popup.',
            'Popup: the site\'s own "< previous · Tag search · next >" bar no longer shows up as if it were a note about the post.',
            'Sidebar: "Shortcuts & tips" and "What\'s new" no longer stick out of the site\'s narrow sidebar.'
        ] },
        { v: 'Beta 3.5', date: '2026-11-21', notify: true, items: [
            'Far fewer Cloudflare checks: everything steamy34 loads from rule34 now waits in one line and is spaced out – what you asked for (the popup, scrolling) goes first, the extras after it. After a check, it all runs slower for a while.',
            'Fewer page loads: the popup loads only the next post in advance (its picture straight from the image server), the size on hover waits a full second, and the Following check waits until you stop clicking around.',
            'When a check does come, it no longer covers the top of the page: a small glowing "Quick check needed" sits in the corner, and "Solve check" shows up right where something stopped – at the end of the list or in the popup\'s tags.',
            '"Copy info for a bug report" now says what set off the last check, so we can find out what causes them.'
        ] },
        { v: 'Beta 3.4.2', date: '2026-11-21', items: [
            'On a followed artist\'s page (and "All artists"), the search box now stays on that page: a filter like Size 1440p+ or an extra tag only narrows that artist\'s posts instead of starting a new search over everything. "✕ Remove filters" in the bar at the top brings the full page back, and "Search all posts instead" in the sidebar searches everything.'
        ] },
        { v: 'Beta 3.4.1', date: '2026-11-20', items: [
            'New license: CC BY-NC-SA 4.0 – steamy34 stays free to share and change, with credit to steamycorner, never commercially, and changed versions under the same license.'
        ] },
        { v: 'Beta 3.4', date: '2026-11-20', notify: true, items: [
            'Continue where you left off: back on a search you had scrolled deep into, a small message offers "Continue at page N".',
            'The browser tab shows "(12) rule34" (and a dot on its icon) while the artists and searches you follow have new posts.',
            'L in the popup follows (or unfollows) the post\'s artist – with several artists, a small menu lets you pick with 1, 2, 3… Each followed artist can now have its own filter (Following → Manage), e.g. "Everything" for one and "Score ≥ 100" for another.',
            'Screenshot mode is now "Censored mode" (still X) – and it blurs comment texts and names too, so screenshots are safe to share.',
            'Settings → Help → "Copy info for a bug report": shows what would be shared, then copies it for #feedback on Discord. Video previews wait a moment longer before loading, and the settings are tidier (new "Following" section).'
        ] },
        { v: 'Beta 3.3.5', date: '2026-11-20', items: [
            'With an ad blocker on, the ad column on the right is now always folded away – also when an ad slipped through your blocker (that happened mostly on the first visit). Without an ad blocker nothing changes.'
        ] },
        { v: 'Beta 3.3.4', date: '2026-11-20', items: [
            'steamy34 has its own channels on steamycorner\'s Discord: #feedback and #new-ideas – the link is in Settings → Help and in the welcome tour.'
        ] },
        { v: 'Beta 3.3.3', date: '2026-11-20', items: [
            'steamy34 now has its own page on Sleazy Fork – the script\'s homepage and feedback links (Tampermonkey dashboard) point there.'
        ] },
        { v: 'Beta 3.3.2', date: '2026-11-20', items: [
            'Phones: with "Only on hover", the tags and ♥ on thumbnails are now always shown – there\'s no hovering on a touch screen.',
            '"pinned" / "paused" now sits right next to the pin icon of a filter.',
            'Followed searches read nicer: "height:>=1080 width:>=1080" shows as "1080p+", and the bar on top is tidier on phones.'
        ] },
        { v: 'Beta 3.3.1', date: '2026-11-20', items: [
            'The bar on top of an artist\'s (or a followed search\'s) page is calmer: one line, with "Following" and "Manage" side by side on the right.',
            'Sidebar labels are no longer cut off ("Collec…", "Rec…") – in rule34\'s narrow sidebar the four tools show their icon above the name.'
        ] },
        { v: 'Beta 3.3', date: '2026-11-20', notify: true, items: [
            'A calmer sidebar: four clear groups instead of nine boxes. Under the search box: Recent, ★ Tags (your favourite tags) and the bell to follow the search – one list opens at a time. Then Following, then "View" (switches, size, batch download), then Collections, Stats, Blacklist and Settings in one small block.',
            'The White / Dark / OLED picker moved to Settings → Look – you usually set it once.'
        ] },
        { v: 'Beta 3.2', date: '2026-11-20', notify: true, items: [
            'New: screenshot mode. Press X (or the "Blur pictures" switch in the sidebar) and every picture and video is blurred – thumbnails, the popup, post pages – so you can share a screenshot safely. X again shows everything; downloads are never affected.',
            'On the pages of your followed artists and searches, a short note now explains why your pinned filters show "Any": they are paused there so you see everything new. Your pins stay as they are for every other search.'
        ] },
        { v: 'Beta 3.1.1', date: '2026-11-20', items: [
            'Fairer to rule34.xxx: your ad blocker always acts first. steamy34 no longer hides the right-hand ad column early – only once the page has loaded and the column stayed empty, and it comes back the moment anything loads in it. Ad spaces in the sidebar are never tidied away.'
        ] },
        { v: 'Beta 3.1', date: '2026-11-20', notify: true, items: [
            'Saved searches and followed artists are now one thing: "Following" in the sidebar. The bell under the search box follows any search (e.g. a character with a score filter) – it gets its own "N new" count and NEW on its new posts, just like an artist.',
            'Your saved searches moved over automatically, with their counts. "Recent & saved" is now simply "Recent".'
        ] },
        { v: 'Beta 3.0.2', date: '2026-11-20', items: [
            'Your viewed and downloaded posts are even safer: if the storage ever hiccups while reading them, steamy34 no longer saves over your history.',
            'Followed artists → Manage: "Mark everything as seen" is now "Clear new counts", and only shows up when there is something new.'
        ] },
        { v: 'Beta 3.0.1', date: '2026-11-20', items: [
            'A cleaner Blacklist button in the sidebar: a slim line icon like the Settings button, with the number of tags small next to it.'
        ] },
        { v: 'Beta 3.0', date: '2026-11-20', notify: true, items: [
            'New: follow artists. Click the bell 🔔 next to an artist in a post (popup or post page). The sidebar lists your followed artists, each with a count of their new posts – click one to see their posts, with NEW on the ones since your last visit.',
            '"All artists" at the top mixes everyone. New posts are counted quietly in the background (at most every 20 minutes); "Manage" adds artists by name and has a filter (score, type, rating).',
            'White mode: clearer colours in the popup (the + / ⊘ on tags, the score, the "child posts" note and the line under Download).'
        ] },
        { v: 'Beta 2.5', date: '2026-11-20', notify: true, items: [
            'Calmer by default: clean thumbnails (tags and ♥ appear while you hover) and square corners. Prefer the old look? Settings → Look → "Tags & buttons on thumbnails" and "Rounded corners".',
            'A shorter welcome tour: the essentials in four slides – "Show me more" for the rest.',
            'Little tips at the right moment: a small bubble the first time you open a post, search, pick a filter or download. Each one only once – "No more tips" switches them off.'
        ] },
        { v: 'Beta 2.4', date: '2026-11-20', items: [
            'Behind the scenes: steamy34 is now built from 36 tidy parts instead of one giant file – easier to fix and safer to change. Old leftover styles were removed. Nothing changes for you.',
            'Clearer hints for the file name settings.'
        ] },
        { v: 'Beta 2.3', date: '2026-11-20', notify: true, items: [
            'A tidier sidebar: a slim "⚙ Settings" button, and steamy34\'s logo with the installed version in a small line below it.'
        ] },
        { v: 'Beta 2.2.5', date: '2026-11-19', items: [
            '♥, viewed and downloaded icons on the thumbnails are all the same size now.',
            'With "Only on hover", the VID / GIF labels always stay visible too.',
            'The score pill while hovering is shorter again – just score and size.',
            'With "Only on hover", the viewed / downloaded marks and favourited hearts now always stay visible.',
            'The labels on video / GIF thumbnails now say VID / GIF (switch them off in Settings → Look). While you hover, the score pill takes their place instead of covering them.'
        ] },
        { v: 'Beta 2.2', date: '2026-11-19', notify: true, items: [
            'Not a fan of round corners? Settings → Look → "Rounded corners" off makes everything square – thumbnails, sidebar, tag bubbles, buttons and windows.',
            'The welcome tour has a new Thumbnails slide where you can try the three thumbnail styles and the corners. Watch it again any time with the ✨ Welcome tour button at the bottom of Settings.'
        ] },
        { v: 'Beta 2.1', date: '2026-11-19', notify: true, items: [
            'Clean thumbnails: Settings → Look → "Tags & buttons on thumbnails" puts the tags, labels, ♥ and marks in a strip below the picture, or shows them only while you hover.',
            'Favourited hearts are a soft red now.'
        ] },
        { v: 'Beta 2.0.2', date: '2026-11-19', items: [
            'The "steamy34 Settings" button shows which version is running.',
            'Tidier sidebar: no stray bullet left by the AI filter switch, no leftover "(Supports wildcard *)" note.',
            'Videos always get their ▶ VIDEO label, even when a post is missing the "video" tag.'
        ] },
        { v: 'Beta 2.0',date: '2026-11-19', notify: true, items: [
            'Welcome to Beta 2.0! 🎉 New: a welcome tour that shows the best of steamy34 in under a minute – popup viewer, search, downloads, organising and your colour mode. It opens by itself the first time you use steamy34; you can take it any time with the "Welcome tour" button below or in Settings → Help.',
            'Beta 2.0 is a calm, steady version – time to enjoy it for a while. Found something odd? Tell steamycorner (Settings → Help).'
        ] },
        { v: 'Beta 1.9', date: '2026-11-19', notify: true, items: [
            'Search the settings: type a word ("folder", "keys", "backup" …) at the top of Settings and jump straight to the option.',
            'More popup keys: F favourite, C add to a collection, T theater mode – each changeable in Settings → Viewing posts. With WASD, W / S scroll to the comments and back.',
            'Batch and collection downloads show a small panel with progress ("12 / 40") and Pause / Resume / Cancel.'
        ] },
        { v: 'Beta 1.8', date: '2026-11-19', items: [
            'Phones: the search box has a Search button again (the site\'s phone layout has none).'
        ] },
        { v: 'Beta 1.7', date: '2026-11-19', notify: true, items: [
            'Tidier file names: costume and fan versions ("lifeguard pharah" next to "pharah"), repeats like "lara croft (survivor)", company names ("blizzard entertainment") and overlapping series ("call of duty warzone" next to "call of duty") are left out.',
            'File names end with the post number, e.g. "[tracer] [overwatch] [someartist] #1234567.jpg" – so you can always find the post again. Switch it off under Settings → Downloads → "Add the post number to file names".'
        ] },
        { v: 'Beta 1.6', date: '2026-11-19', notify: true, items: [
            'Own download folder: Settings → Downloads → "Choose folder…" – pick any folder and downloads are written straight into it, with their names. Works in Chrome, Edge and Brave on computers (Brave: turn on brave://flags/#file-system-access-api first). The browser asks once per session whether steamy34 may write there.',
            'The download folder attempt of Beta 1.4 / 1.5 (via Tampermonkey\'s downloader) is gone – it lost the file names.'
        ] },
        { v: 'Beta 1.4', date: '2026-11-19', notify: true, items: [
            'Browse posts with WASD: Settings → Viewing posts → "Keys for previous / next post" – arrow keys, A / D, or both.'
        ] },
        { v: 'Beta 1.3', date: '2026-11-19', notify: true, items: [
            'New file names: [character] [series] [artist] – e.g. "[judy alvarez, panam palmer] [cyberpunk 2077] [someartist].jpg". Readable, with spaces, and easy to sort.',
            'Prefer the old names? Settings → Downloads → File names → Character_Series_Artist_Resolution.'
        ] },
        { v: 'Beta 1.2', date: '2026-11-18', items: [
            'The Android guide shows how to install steamy34 on the phone: Tampermonkey dashboard → Utilities → Import from file.'
        ] },
        { v: 'Beta 1.0', date: '2026-11-18', notify: true, items: [
            'steamy34 is now in beta! Everything before this was the alpha – thanks for testing. From here on it\'s about polish and fixes.',
            'Settings texts always wrap instead of running past the switches.',
            'Tidier under the hood: leftovers removed and styles sorted. Fixed: with "Modern thumbnail layout" switched off, the popup and messages lost their look.',
            'Backups now also include your votes, the auto-next timer and theater mode, and Settings → Privacy & data lists every stored item.'
        ] },
        { v: 'Alpha 15.5', date: '2026-11-18', notify: true, items: [
            'New file names: Character_Copyright_Artist_Resolution – e.g. "amelie_lacroix_overwatch_someartist_1920x1080.jpg". Works for single downloads, the popup, batch downloads and collections.',
            'White mode: messages at the bottom and the phone ☰ Menu button are light now too.'
        ] },
        { v: 'Alpha 15.4', date: '2026-11-18', notify: true, items: [
            'steamy34 on your phone: the popup shows the picture on top – swipe left / right to browse, swipe down or press Back to close.',
            'One ☰ Menu on phones with steamy34\'s tools (switches, Collections · Stats, Blacklist, Settings, tips) and all of rule34\'s pages, in your colour mode.',
            'Touch-friendly: tag buttons and ♥ are always visible, no hover previews, the sidebar doesn\'t stick, "Recent & saved" starts folded and the next post isn\'t preloaded (saves mobile data).',
            'Redesigned quick tips with a Computer / Phone switch.',
            'Downloads give up after a while and offer Retry instead of hanging; long file names wrap in messages.',
            'Popup buttons, Settings, Blacklist and Download work with the keyboard (Tab, Enter).',
            'steamy34 is a free fan-made hobby project – it will never be monetized (Settings → Help → About).'
        ] },
        { v: 'Alpha 14.3', date: '2026-11-18', items: [
            'A step-by-step guide for Android (Settings → Help → "On your phone").',
            'With an ad blocker on, the empty ad column on the right is gone – the posts use the full width. Without one, nothing changes.'
        ] },
        { v: 'Alpha 13.9', date: '2026-11-18', items: [
            'Icons are drawn instead of emoji, so they never show up as empty boxes.',
            'Messages stack (up to 3), so an "Undo" no longer disappears too early.',
            'The same search in a different order is only listed once under Recent.',
            '"Hide viewed / downloaded" keeps infinite scroll loading; Esc while setting the download key only cancels that.',
            'The Cloudflare check window is bigger, so the tick box is in view; the popup no longer shows the site\'s unclickable "image has been resized" notice.',
            'Ready for publishing: own namespace and a CC0 license – free to change and share.'
        ] },
        { v: 'Alpha 12.9', date: '2026-11-18', notify: true, items: [
            'Colour modes: White, Dark and OLED (true black) – in the sidebar or Settings → Look.',
            'Cleaner settings: sections on the left, switches, technical options under "Show advanced".',
            'Collections (your own folders), theater mode in the popup, a rating filter and your stats.',
            'This "What\'s new" window – it only shows up after notable updates.',
            'A calm Cloudflare notice, the site\'s AI filter as a matching switch, and no page jump when closing a post.'
        ] },
        { v: 'Alpha 11.5', date: '2026-11-18', notify: true, items: [
            'Posts always open in the popup – scroll down for the comments.',
            '"▶ Auto next" slideshow with a timer; pinned search filters that stay for every new search.',
            'Quick tips window with the most important keys and clicks.'
        ] },
        { v: 'Alpha 10.4', date: '2026-11-17', items: [
            'Blacklist window: tag types are looked up automatically, or set them yourself.',
            'Loading circles on ♥ and ▲, and much faster long pages.'
        ] },
        { v: 'Alpha 9.7', date: '2026-11-17', items: [
            'Batch download, hide viewed / downloaded, size slider, "+N new" for saved searches, favourite tags, popup zoom, preload, video options and favourites.',
            'Blacklist window with recent tags and sorting, "Privacy & data" in the settings, backup & restore, and a question before downloading a post again.'
        ] }
    ];
    const CURRENT_VERSION = CHANGELOG[0].v;
    const CHANGELOG_SEEN_KEY = 'steamy34_changelog_seen';
    const SPARKLE_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 2l1.9 5.6L19.5 9.5l-5.6 1.9L12 17l-1.9-5.6L4.5 9.5l5.6-1.9z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z" opacity=".7"/></svg>';

    // Versions are "Alpha 15.5", "Beta 1.0", … - every Beta comes after every
    // Alpha (a plain number, as stored by older versions, counts as Alpha)
    const VERSION_STAGES = ['alpha', 'beta', 'release'];
    function parseVersion(v) {
        const m = String(v || '0').trim().match(/^(alpha|beta|release)?\s*v?([\d.]+)/i) || [];
        const stage = VERSION_STAGES.indexOf((m[1] || 'alpha').toLowerCase());
        return [stage].concat(String(m[2] || '0').split('.').map(n => parseInt(n, 10) || 0));
    }
    function compareVersions(a, b) {
        const pa = parseVersion(a), pb = parseVersion(b);
        for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
            const d = (pa[i] || 0) - (pb[i] || 0);
            if (d) return d;
        }
        return 0;
    }

    function openChangelog(sinceVersion) {
        if (document.querySelector('.s34-cl-overlay')) return;
        const w = openWindow({ cls: 's34-cl-overlay', icon: SPARKLE_SVG, title: 'What\'s new in steamy34', width: 600 });
        w.setSub(CURRENT_VERSION);
        const list = document.createElement('div');
        list.className = 's34-cl-list';
        // What's new for you plus the latest few; older ones folded away
        const older = document.createElement('div');
        older.className = 's34-cl-list';
        older.hidden = true;
        const recentCount = Math.max(3, CHANGELOG.filter(e => sinceVersion && compareVersions(e.v, sinceVersion) > 0).length);
        CHANGELOG.forEach((entry, idx) => {
            const isNew = sinceVersion && compareVersions(entry.v, sinceVersion) > 0;
            const block = document.createElement('div');
            block.className = 's34-cl-entry' + (isNew ? ' s34-cl-new' : '');
            const head = document.createElement('div');
            head.className = 's34-cl-head';
            head.innerHTML = `<b></b><span></span>${isNew ? '<em>NEW</em>' : ''}`;
            head.querySelector('b').textContent = entry.v;
            head.querySelector('span').textContent = new Date(entry.date + 'T12:00:00').toLocaleDateString();
            const ul = document.createElement('ul');
            entry.items.forEach(t => {
                const li = document.createElement('li');
                li.textContent = t;
                ul.appendChild(li);
            });
            block.append(head, ul);
            (idx < recentCount ? list : older).appendChild(block);
        });
        const foot = document.createElement('div');
        foot.className = 's34-cl-foot';
        foot.innerHTML = '<button type="button" class="s34-cl-tips"><span class="s34-qmark">?</span> Quick tips</button><button type="button" class="s34-cl-tips s34-cl-tour">✨ Welcome guide</button><button type="button" class="s34-cl-ok">Got it</button>';
        foot.querySelector('.s34-cl-ok').addEventListener('click', () => w.close());
        foot.querySelector('.s34-cl-tips').addEventListener('click', () => { w.close(); openQuickTips(); });
        foot.querySelector('.s34-cl-tour').addEventListener('click', () => { w.close(); openWelcome(0); });
        w.body.append(list);
        if (older.childElementCount) {
            const more = document.createElement('button');
            more.type = 'button';
            more.className = 's34-win-more s34-cl-more';
            more.textContent = `▸ Earlier versions (${older.childElementCount})`;
            more.addEventListener('click', () => {
                older.hidden = !older.hidden;
                more.textContent = (older.hidden ? '▸' : '▾') + ` Earlier versions (${older.childElementCount})`;
            });
            w.body.append(more, older);
        }
        w.body.append(foot);
        w.onClose = () => GM_setValue(CHANGELOG_SEEN_KEY, CURRENT_VERSION);
        foot.querySelector('.s34-cl-ok').focus({ preventScroll: true }); // start at the newest version
        w.body.scrollTop = 0;
    }

    // ---- Announcement: "steamy34 on your phone" + Android guide ----
    // Shown once to people using steamy34 on a computer; reopen it from
    // Settings → Help. Raise MOBILE_ANNOUNCE_VERSION to show it once more.
    const MOBILE_ANNOUNCE_KEY = 'steamy34_mobile_seen';
    const MOBILE_ANNOUNCE_VERSION = 1;
    const PHONE_SVG = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg>';
    // Phone with the steamy34 cup on its screen
    const PHONE_ART = '<svg class="s34-mob-phone" viewBox="0 0 80 140" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="74" height="134" rx="14" fill="#16151c" stroke="#fff" stroke-opacity=".85" stroke-width="3"/><rect x="9" y="14" width="62" height="108" rx="6" fill="#1f1d27"/><rect x="31" y="7" width="18" height="3" rx="1.5" fill="#fff" opacity=".5"/><g transform="translate(22 46) scale(.56)"><rect width="64" height="64" rx="15" fill="#ff5f8f"/><g fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"><path d="M22 26c-3.2-3 3.2-5.6 0-8.6s3.2-5.6 0-8.4"/><path d="M31 26c-3.2-3 3.2-5.6 0-8.6s3.2-5.6 0-8.4"/><path d="M40 26c-3.2-3 3.2-5.6 0-8.6s3.2-5.6 0-8.4"/></g><path d="M14 31h34v7a13 13 0 0 1-13 13h-8a13 13 0 0 1-13-13z" fill="#fff"/><path d="M47.5 34.5h2.5a5.5 5.5 0 0 1 0 11h-4" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></g><rect x="17" y="94" width="46" height="5" rx="2.5" fill="#fff" opacity=".22"/><rect x="23" y="104" width="34" height="5" rx="2.5" fill="#fff" opacity=".14"/><rect x="32" y="128" width="16" height="3" rx="1.5" fill="#fff" opacity=".5"/></svg>';

    const onTouchDevice = () => {
        try { return matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches; } catch (e) { return false; }
    };

    function openMobileGuide() {
        if (document.querySelector('.s34-mob-overlay')) return;
        const w = openWindow({ cls: 's34-mob-overlay', icon: PHONE_SVG, title: 'steamy34 on Android', width: 600 });
        w.setSub('Take your setup with you – step by step');
        w.body.innerHTML = `
            <div class="s34-mob-hero">
                ${PHONE_ART}
                <div class="s34-mob-hero-text">
                    <span class="s34-mob-badge">New · Beta</span>
                    <h3>steamy34, now in your pocket</h3>
                    <p>Popup viewer, smart search, collections and tag-named downloads – on your Android phone too.
                       Setup takes about two minutes.</p>
                </div>
            </div>
            <div class="s34-mob-steps">
                <div class="s34-mob-step"><div>
                    <b>Get Firefox</b>
                    <span>Install <em>Firefox</em> from the Play Store. (Chrome on Android can't run add-ons, so it won't work there.)</span>
                </div></div>
                <div class="s34-mob-step"><div>
                    <b>Add Tampermonkey</b>
                    <span>In Firefox tap <em>⋮</em> → <em>Extensions</em> (or <em>Add-ons</em>) → find <em>Tampermonkey</em>
                          → <em>Add</em>. Violentmonkey works too.</span>
                </div></div>
                <div class="s34-mob-step"><div>
                    <b>Install steamy34</b>
                    <span>Put the steamy34 file (<em>Steamy34_….user.js</em>) on your phone – e.g. send it to yourself
                          and download it. Then open the <em>Tampermonkey dashboard</em> → <em>Utilities</em> tab →
                          <em>Import from file</em> → <em>Browse…</em>, pick the file and confirm the install.</span>
                </div></div>
                <div class="s34-mob-step s34-mob-optional"><div>
                    <b>Bring your stuff along <span class="s34-mob-opt">optional</span></b>
                    <span>Here on the computer: <em>Export backup</em> (button below). Send the file to your phone
                          (e.g. e-mail it to yourself). On the phone: <em>☰ Menu</em> → <em>⚙ Settings</em> → <em>Privacy &amp; data</em>
                          → <em>Import backup</em>. Searches, favourite tags, collections and marks come along.
                          steamy34 keeps its data per browser – importing <em>combines</em>, so do it again now and then (both ways) to keep the two in step.
                          <em>No file?</em> Settings → Privacy &amp; data → <em>Copy sync code</em> here, send it to yourself, and <em>Paste sync code</em> on the phone.</span>
                </div></div>
                <div class="s34-mob-step"><div>
                    <b>Open rule34.xxx in Firefox</b>
                    <span>That's it – steamy34 starts by itself.</span>
                </div></div>
            </div>
            <div class="s34-mob-note">
                <b>Good to know – steamy34 is in beta.</b> It was made for mouse and keyboard first, so on a phone:
                <ul>
                    <li>Tap a post to open it – swipe left / right on the picture to browse, swipe down or press <b>Back</b> to close.</li>
                    <li>steamy34's switches, Settings, Blacklist and the quick tips (with a <b>Phone</b> tab for all gestures) are in the <b>☰ Menu</b> at the top right.</li>
                    <li>Hover previews need a mouse, so they're off on phones.</li>
                    <li><b>Now and then rule34 asks for a quick Cloudflare check</b> – a pulsing notice at the bottom. Tap <b>Solve</b>, tick the box, and everything carries on. Until then nothing new loads.</li>
                    <li>Something awkward or broken? Tell steamycorner in #feedback on the <a href="${DISCORD_URL}" target="_blank" rel="noopener noreferrer">Discord</a> – it helps make the touch version better.</li>
                </ul>
            </div>
            <div class="s34-mob-foot">
                <button type="button" class="s34-mob-backup">⬇ Export backup</button>
                <button type="button" class="s34-mob-ok">Got it</button>
            </div>`;
        w.body.querySelector('.s34-mob-backup').addEventListener('click', exportBackup);
        w.body.querySelector('.s34-mob-ok').addEventListener('click', () => w.close());
        w.onClose = () => GM_setValue(MOBILE_ANNOUNCE_KEY, MOBILE_ANNOUNCE_VERSION);
        w.body.querySelector('.s34-mob-ok').focus({ preventScroll: true });
        w.body.scrollTop = 0;
    }

    // ---- Welcome guide: everything steamy34 can do, chapter by chapter ----
    // Opens by itself on the very first start (instead of the quick tips);
    // later from Settings → Help → Welcome tour or the "What's new" window.
    // Picking a colour mode reloads the page - the tour then comes back on
    // the same slide (TOUR_RESUME_KEY in sessionStorage).
    const WELCOME_KEY = 'steamy34_welcome_seen';
    const TOUR_RESUME_KEY = 's34_tour_resume';

    // Small drawings for the tour's thumbnail pickers (fixed colours, so they
    // look the same in every colour mode)
    function thumbStyleArt(style) {
        const pic = (h, r) => `<rect x="1" y="1" width="62" height="${h}" rx="${r}" fill="#7b8fb8"/><circle cx="20" cy="14" r="5" fill="#c7d3ee"/><path d="M1 ${h - 6} L22 ${h - 22} L36 ${h - 10} L46 ${h - 18} L63 ${h - 4} V${h - 1 + 2} H1 Z" fill="#5a6d96"/>`;
        const chips = y => `<rect x="5" y="${y}" width="17" height="6" rx="3" fill="#ff8a80"/><rect x="24" y="${y}" width="14" height="6" rx="3" fill="#7ee07e"/><circle cx="56" cy="${y + 3}" r="3.5" fill="#ff6b7a"/>`;
        let body;
        if (style === 'below') body = pic(30, 4) + `<rect x="1" y="33" width="62" height="10" rx="2" fill="#2a2a31"/>` + chips(35);
        else if (style === 'hover') body = pic(42, 4) + `<path d="M44 20 l0 13 l3.2-3 l2.4 5 l2.2-1 l-2.4-5 l4.4-.2 z" fill="#fff" stroke="#222" stroke-width="1"/>`;
        else body = pic(42, 4) + `<rect x="1" y="30" width="62" height="13" fill="rgba(0,0,0,0.35)"/>` + chips(34);
        return `<svg viewBox="0 0 64 44" width="64" height="44" aria-hidden="true">${body}</svg>`;
    }
    function cornerArt(round) {
        const r = round ? 7 : 0;
        return `<svg viewBox="0 0 64 44" width="64" height="44" aria-hidden="true"><rect x="2" y="2" width="28" height="40" rx="${r}" fill="#7b8fb8"/><rect x="34" y="2" width="28" height="18" rx="${r}" fill="#5a6d96"/><rect x="34" y="24" width="28" height="18" rx="${r}" fill="#9aa9c9"/></svg>`;
    }

    // (Beta 3.11) The welcome guide: one big window with chapters on the left,
    // Computer / Phone at the top (each chapter says what to press or tap
    // there) and a Controls chapter: a keyboard with your keys lit up, or the
    // finger gestures on a phone.
    const KEYS_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2.5"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/></svg>';
    const HAND_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10m0-1.5a1.5 1.5 0 0 1 3 0V11m0-1a1.5 1.5 0 0 1 3 0v4.5a6.5 6.5 0 0 1-6.5 6.5h-.6a6 6 0 0 1-4.7-2.3L4.3 15.3a1.6 1.6 0 0 1 2.4-2.1L9 15"/></svg>';
    const WEL_HELP_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M9.5 9.3a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.3-2.5 3.8M12 17.2h.01"/></svg>';
    const GRID_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.8"/></svg>';

    // A drawn finger gesture for the phone controls (fixed colours)
    function gestureArt(kind) {
        const dot = (x, y, o = 1) => `<circle cx="${x}" cy="${y}" r="9" fill="#ff5f8f" opacity="${o}"/><circle cx="${x}" cy="${y}" r="9" fill="none" stroke="#fff" stroke-width="2" opacity="${o}"/>`;
        const screen = '<rect x="14" y="4" width="44" height="64" rx="8" fill="#1d1c24" stroke="#4a4858" stroke-width="2"/>';
        const arrow = (d, head) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 5" opacity=".75"/><path d="${head}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
        let g = screen;
        if (kind === 'tap') g += `<circle cx="36" cy="36" r="17" fill="none" stroke="#ff5f8f" stroke-width="2" opacity=".45"/>` + dot(36, 36);
        else if (kind === 'hold') g += `<circle cx="36" cy="36" r="16" fill="none" stroke="#4a4858" stroke-width="3"/><path d="M36 20a16 16 0 1 1-15.2 21" fill="none" stroke="#ff5f8f" stroke-width="3" stroke-linecap="round"/>` + dot(36, 36);
        else if (kind === 'left') g += arrow('M50 36H26', 'M31 30l-6 6 6 6') + dot(52, 36);
        else if (kind === 'right') g += arrow('M22 36h24', 'M41 30l6 6-6 6') + dot(20, 36);
        else if (kind === 'down') g += arrow('M36 18v28', 'M30 41l6 6 6-6') + dot(36, 16);
        else if (kind === 'sideways') g += `<rect x="18" y="44" width="36" height="14" rx="3" fill="#2c2a36"/><rect x="20" y="46" width="10" height="10" rx="2" fill="#7b8fb8"/><rect x="32" y="46" width="10" height="10" rx="2" fill="#5a6d96"/><rect x="44" y="46" width="10" height="10" rx="2" fill="#9aa9c9"/>` + arrow('M48 30H26', 'M31 24l-6 6 6 6') + dot(50, 30);
        else if (kind === 'drag') g += `<rect x="20" y="12" width="14" height="14" rx="3" fill="#7b8fb8"/><rect x="38" y="12" width="14" height="14" rx="3" fill="#5a6d96" opacity=".5"/><rect x="38" y="44" width="14" height="14" rx="3" fill="#9aa9c9" stroke="#ff5f8f" stroke-width="2"/>` + arrow('M28 22c0 18 6 26 14 28', 'M36 51l6-1-2-6') + dot(27, 22);
        else if (kind === 'back') g += `<rect x="20" y="52" width="32" height="10" rx="5" fill="#2c2a36"/><path d="M31 57l5-3.5v7z" fill="#fff"/>` + dot(33, 57, .9);
        else if (kind === 'menu') g += `<path d="M40 13h12M40 17h12M40 21h12" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>` + dot(46, 17, .9);
        return `<svg viewBox="0 0 72 72" width="72" height="72" aria-hidden="true">${g}</svg>`;
    }

    // Every key steamy34 uses (with your own keys from the settings), in groups
    function controlGroups(dev) {
        const k = t => `<kbd>${t}</kbd>`;
        const wasd = CONFIG.browseKeys !== 'arrows', arrows = CONFIG.browseKeys !== 'wasd';
        const L = code => keyLabel(code);
        const ownKeys = [CONFIG.downloadKey, CONFIG.favKey, CONFIG.collectKey, CONFIG.theaterKey, CONFIG.followKey, CONFIG.followingKey];
        if (dev === 'phone') {
            return [
                ['Posts', '#ff5f8f', [
                    ['tap', 'Tap a thumbnail', 'Opens the post in the popup – picture on top, everything else below.'],
                    ['hold', 'Hold a thumbnail', 'Its buttons slide up: ♥ favourite, ⬇ download, 👁 viewed, 📁 collection, 🕒 Watch later.'],
                    ['menu', '☰ Menu, top right', 'steamy34\'s switches, Settings, Blacklist, Following, tips – and all of rule34\'s pages.']
                ]],
                ['In the popup', '#a77bff', [
                    ['left', 'Swipe left', 'The next post (at the end of the list, more load by themselves).'],
                    ['right', 'Swipe right', 'The previous post.'],
                    ['down', 'Swipe down', 'Closes the post – when you\'re at the top of it.'],
                    ['tap', 'Tap the picture', 'Full size – move around with your finger, tap again to fit.'],
                    ['sideways', 'Similar strip', 'More → Similar: swipe the strip under the picture sideways, tap a post to see it.'],
                    ['back', 'Back button', 'Your phone\'s Back closes the post, sheets and windows.']
                ]],
                ['Everywhere else', '#4fa3ff', [
                    ['drag', 'Hold, then drag', 'Collections → "My order": hold a post for a moment, then drag it to its new place.'],
                    ['tap', 'Tap a tag bubble', 'In the search: excludes the tag, tap again to bring it back.'],
                    ['hold', 'Hold a picture in a list', 'Never your browser\'s menu on thumbnails – steamy34\'s buttons instead.']
                ]]
            ];
        }
        const prevNext = arrows && wasd ? `${k('←')} ${k('→')} or ${k('A')} ${k('D')}` : wasd ? `${k('A')} ${k('D')}` : `${k('←')} ${k('→')}`;
        const prevCodes = (arrows ? ['ArrowLeft', 'ArrowRight'] : []).concat(wasd ? ['KeyA', 'KeyD'] : []);
        return [
            ['In the popup', '#ff5f8f', [
                [prevNext, 'Previous / next post', prevCodes, '◀ ▶'],
                [`${k('Esc')} · ${k(MOUSE_MIDDLE + ' Middle click')}`, 'Close the post', ['Escape'], 'Close'],
                [k(L(CONFIG.downloadKey)), 'Download the original, full resolution', [CONFIG.downloadKey], 'Save'],
                [k(L(CONFIG.favKey)), 'Favourite – again to remove it', [CONFIG.favKey], 'Fav'],
                [k(L(CONFIG.collectKey)), 'Put it into a collection (again: close the list)', [CONFIG.collectKey], 'Coll.'],
                [k(L(CONFIG.theaterKey)), 'Theater mode – only the picture', [CONFIG.theaterKey], 'Theater'],
                [k(L(CONFIG.followKey)), 'Follow / unfollow the artist', [CONFIG.followKey], 'Follow'],
                [k(L(CONFIG.markViewedKey)), 'Viewed on / off', [CONFIG.markViewedKey], 'Viewed'],
                [k(L(CONFIG.markDlKey)), 'Mark as downloaded (no file) on / off', [CONFIG.markDlKey], 'Mark ⬇'],
                [`${k('Shift')} + ${k(L(CONFIG.collectKey))}`, 'All your collections (when the key adds straight away)', [], ''],
                ...(wasd ? [[`${k('W')} ${k('S')}`, 'Scroll to the comments and back', ['KeyW', 'KeyS'], 'Scroll']] : []),
                [`${k('Shift')} + ${arrows ? `${k('←')} ${k('→')}` : `${k('A')} ${k('D')}`}`, 'Go through the Similar strip (More → Similar)', ['ShiftLeft'], 'Similar'],
                [`${k(',')} ${k('.')}`, 'Video paused: one frame back / forward', ['Comma', 'Period'], 'Frame']
            ]],
            ['Anywhere', '#a77bff', [
                [k(L(CONFIG.followingKey)), 'The Following window – your artists\' newest posts', [CONFIG.followingKey], 'Follow­ing'],
                [k(L(CONFIG.selectKey)), 'Posts page and favourites pages: batch select on / off – pick posts, download them all', [CONFIG.selectKey], 'Select'],
                ...(ownKeys.includes('KeyX') ? [] : [[k('X'), 'Censored mode – blurs every picture and video (safe screenshots)', ['KeyX'], 'Censor']]),
                [k('Esc'), 'Close any steamy34 window', ['Escape'], 'Close'],
                [`${k('Ctrl')} + click`, 'A thumbnail: the post page in a new tab instead of the popup', ['ControlLeft'], 'New tab']
            ]],
            ['Search box', '#4fa3ff', [
                [`${k('Space')} or ${k('Enter')}`, 'Turn the word you typed into a tag bubble', ['Space', 'Enter'], 'Bubble'],
                [`${k('Enter')} on an empty box`, 'Search', ['Enter'], ''],
                [`click a bubble`, 'Exclude the tag – click again to bring it back', [], '']
            ]],
            ['Mouse', '#f5b301', [
                ['Hover a thumbnail', 'Videos play, pictures load sharp, score and size show up', [], ''],
                ['Click the picture', 'Full size – drag to look around, click again to fit', [], ''],
                ['Wheel over the Similar strip', 'Scrolls it sideways', [], '']
            ]]
        ];
    }

    // The keyboard drawing: your keys lit up in their group's colour
    function keyboardArt(groups) {
        const lit = {};
        groups.forEach(([, color, rows]) => rows.forEach(([, what, codes, short]) => (codes || []).forEach(c => {
            if (!lit[c]) lit[c] = { color, short: short || '', what: [] };
            lit[c].what.push(what);
        })));
        const key = (code, label, cls = '') => {
            const l = lit[code];
            const t = l ? ` title="${l.what.join(' · ').replace(/"/g, '&quot;')}"` : '';
            return `<span class="s34-kb-key ${cls}${l ? ' s34-kb-lit' : ''}" data-code="${code}"${l ? ` style="--kc:${l.color}"` : ''}${t}><b>${label}</b>${l && l.short ? `<i>${l.short}</i>` : ''}</span>`;
        };
        const row = (codes, extra = '') => `<div class="s34-kb-row">${extra}${codes.map(c => key('Key' + c, c)).join('')}</div>`;
        return `<div class="s34-kb" aria-hidden="true">
            <div class="s34-kb-main">
                <div class="s34-kb-row">${key('Escape', 'Esc', 's34-kb-wide')}</div>
                ${row('QWERTYUIOP'.split(''))}
                ${row('ASDFGHJKL'.split(''), '<span class="s34-kb-pad"></span>').replace('</div>', key('Enter', 'Enter', 's34-kb-wide') + '</div>')}
                <div class="s34-kb-row">${key('ShiftLeft', 'Shift', 's34-kb-wider')}${'ZXCVBNM'.split('').map(c => key('Key' + c, c)).join('')}${key('Comma', ',')}${key('Period', '.')}</div>
                <div class="s34-kb-row">${key('ControlLeft', 'Ctrl', 's34-kb-wide')}${key('Space', 'Space', 's34-kb-space')}</div>
            </div>
            <div class="s34-kb-arrows">
                <div class="s34-kb-row">${key('ArrowUp', '↑')}</div>
                <div class="s34-kb-row">${key('ArrowLeft', '←')}${key('ArrowDown', '↓')}${key('ArrowRight', '→')}</div>
            </div>
        </div>`;
    }

    function welcomeChapters(dev) {
        const phone = dev === 'phone';
        const k = t => `<kbd>${t}</kbd>`;
        const dl = keyLabel(CONFIG.downloadKey);
        const prevNext = CONFIG.browseKeys === 'wasd' ? `${k('A')} ${k('D')}` : CONFIG.browseKeys === 'both' ? `${k('←')} ${k('→')} or ${k('A')} ${k('D')}` : `${k('←')} ${k('→')}`;
        const ic = id => (SETTINGS_UI.find(s => s.id === id) || {}).icon || '';
        const tap = phone ? 'Tap' : 'Click', tapl = phone ? 'tap' : 'click';
        const chapters = [
            {
                id: 'welcome', nav: 'Welcome', art: `<img src="${logoData()}" alt="">`, step: 'Welcome',
                title: 'Hi! This is steamy34',
                text: 'rule34.xxx, upgraded. A cleaner look, a popup viewer, a much easier search, artists you follow, tidy downloads, collections and a blacklist that really keeps things away – ' + (phone ? 'made for your phone too.' : 'on your computer and your phone.') + ' This guide shows everything, chapter by chapter – jump around as you like.',
                promise: ['🎁 Free, always', '🚫 No ads, no tracking', '🔒 Everything stays on your device', '💜 A fan-made hobby project'],
                overview: true,
                note: 'steamy34 isn\'t made by or connected to rule34.xxx.'
            },
            {
                id: 'controls', nav: phone ? 'Touch controls' : 'Keys & mouse', art: phone ? HAND_SVG : KEYS_SVG, step: phone ? 'Controls · Phone' : 'Controls · Computer',
                title: phone ? 'Everything is a tap, a hold or a swipe' : 'Your keyboard, explained',
                text: phone ? 'No keys needed – these are all the gestures steamy34 knows.'
                    : 'The lit keys do something in steamy34 (yours, as set in Settings → Viewing posts). Hover one, or press it now to see what it does.',
                controls: true
            },
            {
                id: 'popup', nav: 'Popup viewer', art: ic('viewing'), step: 'Viewing posts',
                title: 'Posts open right here',
                text: tap + ' a post and it opens in a big viewer on top of the list – no new tabs, and you never lose your place.',
                cards: [
                    ['↔', 'Browse', (phone ? 'Swipe left / right on the picture.' : `${prevNext} for the previous / next post.`) + ' At the end of the list the next page loads by itself.'],
                    ['✕', 'Close', phone ? 'Swipe down or press Back.' : `${k('Esc')} or a middle click anywhere.`],
                    ['🔍', 'Full size', phone ? 'Tap the picture, move around with your finger.' : 'Click the picture, drag to look around.'],
                    ['◫', 'Similar', 'More → Similar: a strip of posts with the same artist and character' + (phone ? ' under the picture – swipe it.' : ` – ${k('Shift')} + ${k('←')} ${k('→')} go through it.`)],
                    ['▶', 'Auto next', 'A slideshow with your own timer – videos play to the end first.'],
                    ...(phone ? [] : [[THEATER_SVG, 'Theater mode', `Only the picture, using the whole screen – ${k(keyLabel(CONFIG.theaterKey))}.`]]),
                    ['💬', 'Everything inside', 'Tags, info chips, votes, favourites, pools and comments.'],
                    [CLOCK_SVG, 'Watch later', 'Keep a post for later – it waits in Collections.'],
                    [SPLASH_SVG, 'iCame', 'rule34\'s own iCame counter, one ' + tapl + '.'],
                    ['⋯', 'More', 'Find source, Upscale and Report – they open in a new tab.'],
                    ['🎬', 'Video tools', 'Speed, loop a part (A–B)' + (phone ? '.' : ` and frame by frame with ${k(',')} ${k('.')}.`)]
                ]
            },
            {
                id: 'search', nav: 'Search', art: ic('search'), step: 'Search',
                title: 'Search without typing tags_like_this',
                text: 'Tags become bubbles you can add, remove or exclude with one ' + tapl + '.',
                cards: [
                    ['🏷️', 'Tag bubbles', phone ? 'Type a tag and pick a suggestion.' : `${k('Space')} or ${k('Enter')} turns a word into a bubble – with suggestions while you type.`],
                    ['⊘', 'Exclude', tap + ' a bubble to exclude it, again to bring it back.'],
                    ['🎚️', 'Filters', 'Score, size, sort, type, rating and shape – pin one to keep it for every search. More filters: a date, the uploader, the source site.'],
                    ['★', 'Favourite tags', 'Your go-to tags, one ' + tapl + ' away.'],
                    ['🕘', 'Recent searches', tap + ' Recent – one ' + tapl + ' runs an earlier search again.'],
                    [DISK_SVG, 'Saved searches', 'Save a search with its filters – it shows its new posts.'],
                    ['🔀', 'Random', 'Sort: Random – "Shuffle again" for a new mix, no repeats while scrolling.']
                ]
            },
            {
                id: 'browse', nav: 'Thumbnails', art: ic('posts'), step: 'Browsing',
                title: 'More from every thumbnail',
                text: 'The posts page keeps loading as you scroll, and every thumbnail tells you what you need to know.',
                cards: [
                    phone ? ['✋', 'Hold a thumbnail', 'Its buttons slide up: ♥, ⬇, 👁 viewed, 📁 collection, 🕒 Watch later.']
                          : ['🖱️', 'Hover', 'Videos play, pictures load sharp, score and size show – ♥ ⬇ 👁 📁 buttons in the corner.'],
                    ['👁', 'Viewed & downloaded', 'Small marks on the thumbnails – or hide those posts completely.'],
                    ['+', 'Tags on the picture', '+ adds a tag to the search, ⊘ blacklists it' + (phone ? ' – always shown on phones.' : ' – Shift + + excludes it.')],
                    ['⧉', 'Versions', 'Versions of one picture show as one thumbnail with "+N versions" – they fan out like cards (needs your API key). The popup shows them as a strip.'],
                    ...(phone ? [] : [['🙈', 'Censored mode', `${k('X')} (or Settings → Developer tools) blurs every picture and video – safe for screenshots.`]]),
                    ['↕', 'Size', 'The Size slider makes the thumbnails bigger or smaller.']
                ]
            },
            {
                id: 'following', nav: 'Following', art: ic('following'), step: 'Following',
                title: 'Your artists, newest first',
                text: tap + ' the bell next to an artist in a post to follow them. Their newest posts wait for you in the Following window.',
                cards: [
                    ['◎', 'A circle each', 'Everyone you follow sits in a row at the top – a coloured ring means new posts.'],
                    ['NEW', 'Since your last visit', 'Their newest posts in a grid – NEW on the ones you haven\'t seen.'],
                    ['↔', 'Browse right there', tap + ' a post and it opens in the popup – ' + (phone ? 'swipe' : prevNext) + ' through that artist.'],
                    [BELL_SVG, 'Open it', phone ? 'Following in the ☰ Menu – Back closes it.' : `${k(keyLabel(CONFIG.followingKey))} or a name in the sidebar's Following box.`]
                ]
            },
            {
                id: 'downloads', nav: 'Downloads', art: ic('downloads'), step: 'Downloads',
                title: 'One ' + (phone ? 'tap' : 'key') + ', a perfectly named file',
                text: phone ? 'Tap Download for the original file in full resolution.' : `Press ${k(dl)} on any post for the original file in full resolution.`,
                cards: [
                    ['📄', 'Named for you', '[character] [series] [artist] – no more 8f3a9c…c2.jpg.'],
                    ['⬇', 'Batch download', 'Tick posts or take a whole collection – with progress, Pause and Cancel.'],
                    ...(phone ? [] : [['📁', 'Your own folder', 'Settings → Downloads → Choose folder… – even a subfolder per artist.']]),
                    ['🗂️', 'Downloads window', 'Everything you saved – filter by artist, character or post number.'],
                    ['✓', 'Never twice', 'Downloaded posts get a mark, and steamy34 asks before saving one again.']
                ]
            },
            {
                id: 'collections', nav: 'Collections', art: FOLDER_SVG, step: 'Organise',
                title: 'Your own folders of posts',
                text: 'Collect posts in folders of your own' + (phone ? ' – 📁 in the popup or by holding a thumbnail.' : ` – ${k(keyLabel(CONFIG.collectKey))} in the popup or 📁 on a thumbnail.`),
                cards: [
                    ['★', 'Cover', 'Pick the post that shows on the collection\'s card.'],
                    ['⇅', 'Your order', phone ? 'Sort by date or post number, shuffle – or hold a post and drag it.' : 'Sort by date or post number, shuffle – or drag posts into your own order.'],
                    ['🔎', 'Search', 'Find a post by its tags or number – in one collection, in all of them, and in your favourites (on your favourites page).'],
                    ['✎', 'A note', 'Write down what a collection is for.'],
                    [CLOCK_SVG, 'Watch later', 'A ready-made list for posts you want to see again.'],
                    ['🔄', 'On all devices', 'Optional: collections live in your rule34 favourites, so your phone has them too.'],
                    ['📊', 'Stats', 'Your top artists, characters and series.']
                ]
            },
            {
                id: 'blacklist', nav: 'Blacklist', art: BLOCK_SVG, step: 'Blacklist',
                title: 'Blocked stays blocked',
                text: 'steamy34 checks every post against your whole blacklist itself – on every list, while scrolling, in the popup, in Collections and Downloads.',
                cards: [
                    ['∞', 'As long as you like', 'rule34 only keeps about 4,000 characters – steamy34 keeps the whole list.'],
                    ['⊘', 'One ' + tapl, '⊘ next to any tag blacklists it – posts already on screen go grey, with Undo.'],
                    ['◐', 'Blur instead of hide', 'Per tag: its posts show blurred with a Show button. Any other blacklisted tag still hides them.'],
                    ['⏱', 'Mute for a while', 'Hide a tag for 24 hours or 7 days – it comes back by itself.'],
                    ['🛡', 'Opened anyway?', 'A blacklisted post you open by a link is covered – "Show anyway" if you really want to.'],
                    ['☁', 'On your account', 'Save to account keeps a copy on rule34 for your other devices.']
                ]
            },
            {
                id: 'goodtoknow', nav: 'Good to know', art: CF_SHIELD_SVG, step: 'Good to know',
                title: 'Now and then: a quick check',
                text: 'rule34 is protected by Cloudflare, which now and then asks you to confirm you\'re a person. A pulsing notice appears at the bottom – ' + tapl + ' Solve, tick the box, and everything carries on.',
                cards: [
                    ['⏸', 'Until then, nothing new loads', 'No new pages, previews or post info. steamy34 pauses meanwhile, so it doesn\'t make things worse.'],
                    ['✓', 'Solve it right there', 'The check opens where you are – steamy34 continues where it stopped.'],
                    ['🔑', 'Fewer checks', 'Optional: your rule34 API key makes them come up less often (Settings → API key).'],
                    ['💻', 'One device works best', 'Everything is kept in this browser. Using two? A backup combines them (Settings → Privacy & data).']
                ]
            },
            {
                id: 'look', nav: 'Your look', art: ic('look'), step: 'Make it yours',
                title: 'Pick your look',
                text: 'Choose a colour mode and how thumbnails show their extras – you can change all of it any time in Settings → Look.',
                picks: [
                    { key: 'theme', label: 'Colour mode', options: [
                        ['steamy', '<i style="background:linear-gradient(135deg,#050407 62%,#ff3df2 62%,#9b3bff 100%) !important;border-color:#2a2730 !important"></i>', 'Steamy'],
                        ['white', '<i style="background:linear-gradient(135deg,#ffffff 50%,#e9e9ee 50%) !important;border-color:#cfcfd6 !important"></i>', 'White'],
                        ['dark', '<i style="background:linear-gradient(135deg,#303038 50%,#1c1c21 50%) !important;border-color:#4a4a55 !important"></i>', 'Dark'],
                        ['classicdark', '<i style="background:linear-gradient(135deg,#1b1b1f 62%,#45d396 62%) !important;border-color:#3a3a44 !important"></i>', 'Classic Dark']
                    ] },
                    { key: 'thumbExtras', label: 'Tags, labels and buttons on thumbnails', options: [
                        ['on', thumbStyleArt('on'), 'On the picture'],
                        ['hover', thumbStyleArt('hover'), phone ? 'Clean' : 'Only on hover'],
                        ['below', thumbStyleArt('below'), 'Below']
                    ] },
                    { key: 'roundCorners', label: 'Corners', options: [
                        [true, cornerArt(true), 'Rounded'],
                        [false, cornerArt(false), 'Square']
                    ] }
                ]
            },
            {
                id: 'help', nav: 'Help & more', art: WEL_HELP_SVG, step: 'Help & more',
                title: 'Whenever you need it',
                text: 'Every option, this guide and what changed in each version are always one ' + tapl + ' away.',
                cards: [
                    ['⚙', 'Settings', 'Every option in one place, with a search field' + (phone ? ' – in the ☰ Menu.' : ' – the ⚙ button in the sidebar.')],
                    ['?', 'Shortcuts & tips', 'A compact list of every key and gesture – ? in the popup or under Settings.'],
                    ['✨', 'What\'s new', 'Each update, in plain words – and this guide again: Settings → Help → Welcome guide.'],
                    phone ? ['☰', 'The Menu', 'steamy34\'s switches, Settings and tips are in the ☰ Menu at the top right.']
                          : [PHONE_SVG, 'On your phone too', 'Works on Android with Firefox – Settings → Help → On your phone.'],
                    ['💌', 'Say hi', `Ideas or bugs? Come to the <a href="${DISCORD_URL}" target="_blank" rel="noopener noreferrer">steamy34 Discord channels</a> – every report helps.`],
                    ['💜', 'A hobby project', 'Made for fun by steamycorner – free, and never monetized.']
                ]
            }
        ];
        return chapters;
    }

    function openWelcome(startAt) {
        if (document.querySelector('.s34-wel-overlay')) return;
        let dev = isPhoneLayout() || onTouchDevice() ? 'phone' : 'computer';
        let chapters = welcomeChapters(dev);
        const w = openWindow({ cls: 's34-wel-overlay s34-wel-big', icon: SPARKLE_SVG, title: 'Welcome to steamy34', width: 1120 });
        w.setSub(CURRENT_VERSION + ' · everything it can do');
        let idx = Math.min(Math.max(parseInt(startAt, 10) || 0, 0), chapters.length - 1);

        const MOUSE_I = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="3" width="12" height="18" rx="6"/><path d="M12 3v6"/></svg>';
        const PHONE_I = PHONE_SVG.replace('width="22" height="22"', 'width="15" height="15"');
        const shell = document.createElement('div');
        shell.className = 's34-wel-shell';
        shell.innerHTML = `
            <nav class="s34-wel-nav"></nav>
            <div class="s34-wel-main">
                <div class="s34-wel-topbar">
                    <div class="s34-wel-devices" role="tablist">
                        <button type="button" data-dev="computer" role="tab">${MOUSE_I} Computer</button>
                        <button type="button" data-dev="phone" role="tab">${PHONE_I} Phone</button>
                    </div>
                    <span class="s34-wel-count"></span>
                </div>
                <div class="s34-wel-scroll"></div>
            </div>`;
        const nav = shell.querySelector('.s34-wel-nav');
        const scroller = shell.querySelector('.s34-wel-scroll');
        const foot = document.createElement('div');
        foot.className = 's34-wel-foot';
        foot.innerHTML = `
            <button type="button" class="s34-wel-skip">Skip</button>
            <span class="s34-wel-progress"><i></i></span>
            <button type="button" class="s34-wel-btn s34-wel-prev">Back</button>
            <button type="button" class="s34-wel-next">Next</button>`;
        w.body.append(shell, foot);

        const ico = i => (/^\s*</.test(i) ? i : `<span>${i}</span>`);
        function renderNav() {
            nav.innerHTML = chapters.map((c, i) => `<button type="button" data-i="${i}"${i === idx ? ' class="s34-on" aria-current="step"' : ''}><span class="s34-wel-navico">${ico(c.art.startsWith('<img') ? GRID_SVG : c.art)}</span><span>${c.nav}</span></button>`).join('');
            shell.querySelectorAll('.s34-wel-devices button').forEach(b => {
                const on = b.dataset.dev === dev;
                b.classList.toggle('s34-on', on);
                b.setAttribute('aria-selected', on ? 'true' : 'false');
            });
            const on = nav.querySelector('.s34-on');
            if (on) try { on.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
        }
        function controlsHtml() {
            const groups = controlGroups(dev);
            if (dev === 'phone') {
                return `<div class="s34-wel-gestures">${groups.map(([title, color, rows]) => `
                    <section class="s34-wel-cgroup" style="--gc:${color}">
                        <div class="s34-wel-cgtitle">${title}</div>
                        <div class="s34-wel-gcards">${rows.map(([kind, name, what]) => `
                            <div class="s34-wel-gcard">${gestureArt(kind)}<div><b>${name}</b><span>${what}</span></div></div>`).join('')}</div>
                    </section>`).join('')}</div>`;
            }
            return `${keyboardArt(groups)}
                <div class="s34-kb-try"><span>Press a key…</span></div>
                <div class="s34-wel-legend">${groups.map(([title, color, rows]) => `
                    <section class="s34-wel-cgroup" style="--gc:${color}">
                        <div class="s34-wel-cgtitle">${title}</div>
                        ${rows.map(([keys, what, codes]) => `<div class="s34-wel-crow" data-codes="${(codes || []).join(' ')}"><div class="s34-wel-ckeys">${keys}</div><div class="s34-wel-cwhat">${what}</div></div>`).join('')}
                    </section>`).join('')}</div>`;
        }
        function render(dir) {
            const s = chapters[idx];
            const last = idx === chapters.length - 1;
            const stage = document.createElement('div');
            stage.className = 's34-wel-stage' + (dir < 0 ? ' s34-wel-back' : '');
            stage.dataset.chapter = s.id;
            stage.innerHTML = `
                <div class="s34-wel-hero">
                    <div class="s34-wel-art">${s.art}</div>
                    <div class="s34-wel-hero-text">
                        <span class="s34-wel-step">${s.step}</span>
                        <h3></h3>
                        <p>${s.text}</p>
                    </div>
                </div>
                ${s.promise ? `<div class="s34-wel-promise">${s.promise.map(p => `<span>${p}</span>`).join('')}</div>` : ''}
                ${s.overview ? `<div class="s34-wel-overview">${chapters.slice(1).map((c, i) => `
                    <button type="button" class="s34-wel-otile" data-go="${i + 1}"><span class="s34-wel-ico">${ico(c.art)}</span><b>${c.nav}</b><span>${c.title}</span></button>`).join('')}</div>` : ''}
                ${s.controls ? controlsHtml() : ''}
                ${(s.picks || []).map((p, pi) => `${p.label ? `<div class="s34-wel-picklabel">${p.label}</div>` : ''}<div class="s34-wel-themes" data-pick="${pi}">${p.options.map(([, art, label], oi) => `<button type="button" data-o="${oi}">${art}${label}</button>`).join('')}</div>`).join('')}
                ${s.cards ? `<div class="s34-wel-cards">${s.cards.map(([i, b, t]) => `
                    <div class="s34-wel-card"><div class="s34-wel-ico">${ico(i)}</div><div><b>${b}</b><span>${t}</span></div></div>`).join('')}</div>` : ''}
                ${s.note ? `<p class="s34-wel-note">${s.note}</p>` : ''}`;
            stage.querySelector('h3').textContent = s.title;
            stage.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => go(+b.dataset.go)));
            // Pickers: saved at once, then the page reloads (the look is set up
            // while it loads) and the guide comes back on this chapter
            stage.querySelectorAll('.s34-wel-themes[data-pick]').forEach(row => {
                const p = s.picks[+row.dataset.pick];
                row.querySelectorAll('button').forEach(b => {
                    const v = p.options[+b.dataset.o][0];
                    b.classList.toggle('s34-on', CONFIG[p.key] === v);
                    b.addEventListener('click', () => {
                        if (CONFIG[p.key] === v) return;
                        saveSettingsNow({ [p.key]: v });
                        try { sessionStorage.setItem(TOUR_RESUME_KEY, String(idx)); } catch (e) {}
                        location.reload();
                    });
                });
            });
            // Keyboard: a row of the list lights its keys up, and the other way round
            stage.querySelectorAll('.s34-wel-crow[data-codes]').forEach(r => {
                const codes = r.dataset.codes.split(' ').filter(Boolean);
                r.addEventListener('mouseenter', () => codes.forEach(c => stage.querySelectorAll(`.s34-kb-key[data-code="${c}"]`).forEach(x => x.classList.add('s34-kb-hot'))));
                r.addEventListener('mouseleave', () => stage.querySelectorAll('.s34-kb-hot').forEach(x => x.classList.remove('s34-kb-hot')));
            });
            scroller.replaceChildren(stage);
            scroller.scrollTop = 0;
            renderNav();
            shell.querySelector('.s34-wel-count').textContent = `${idx + 1} / ${chapters.length}`;
            foot.querySelector('.s34-wel-progress i').style.width = Math.round((idx + 1) / chapters.length * 100) + '%';
            foot.querySelector('.s34-wel-prev').hidden = idx === 0;
            foot.querySelector('.s34-wel-skip').hidden = last;
            foot.querySelector('.s34-wel-next').textContent = idx === 0 ? 'Show me' : last ? 'Let\'s go!' : 'Next: ' + chapters[idx + 1].nav;
        }
        function go(to) {
            if (to < 0) return;
            if (to >= chapters.length) { w.close(); return; }
            const dir = to < idx ? -1 : 1;
            idx = to;
            render(dir);
        }
        nav.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) go(+b.dataset.i); });
        shell.querySelector('.s34-wel-devices').addEventListener('click', e => {
            const b = e.target.closest('[data-dev]');
            if (!b || b.dataset.dev === dev) return;
            dev = b.dataset.dev;
            chapters = welcomeChapters(dev);
            render(0);
        });
        foot.addEventListener('click', e => {
            const b = e.target.closest('button');
            if (!b) return;
            if (b.classList.contains('s34-wel-next')) go(idx + 1);
            else if (b.classList.contains('s34-wel-prev')) go(idx - 1);
            else if (b.classList.contains('s34-wel-skip')) w.close();
        });
        // ← / → step through the chapters. On the keyboard chapter, any other
        // key lights up and says what it does.
        let tryTimer = null;
        function onKey(e) {
            if (e.ctrlKey || e.metaKey || e.altKey || !w.overlay.isConnected) return;
            if (document.querySelector('.s34-tips-overlay')) return;
            const t = e.target;
            if (t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName))) return;
            if (e.key === 'Escape') return; // (the window closes itself)
            // (3.28.3, Fable FC28) Tab, and Enter / Space on a button, still work here
            if (e.key === 'Tab' || ((e.key === 'Enter' || e.key === ' ') && t && t.closest && t.closest('button, a, [role="button"]'))) return;
            const stage = scroller.querySelector('.s34-wel-stage[data-chapter="controls"]');
            if (stage && e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') {
                const keyEl = stage.querySelector(`.s34-kb-key[data-code="${e.code}"]`);
                const out = stage.querySelector('.s34-kb-try');
                if (!keyEl || !out) return;
                e.preventDefault(); e.stopImmediatePropagation();
                stage.querySelectorAll('.s34-kb-press').forEach(x => x.classList.remove('s34-kb-press'));
                keyEl.classList.add('s34-kb-press');
                const label = keyEl.querySelector('b').textContent;
                out.innerHTML = keyEl.classList.contains('s34-kb-lit')
                    ? `<kbd></kbd><span></span>` : `<kbd></kbd><span class="s34-kb-none">does nothing in steamy34 – rule34 and your browser keep it</span>`;
                out.querySelector('kbd').textContent = label;
                if (keyEl.classList.contains('s34-kb-lit')) out.querySelector('span').textContent = keyEl.title;
                clearTimeout(tryTimer);
                tryTimer = setTimeout(() => keyEl.classList.remove('s34-kb-press'), 900);
                return;
            }
            if (e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); go(idx + 1); }
            else if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); go(idx - 1); }
        }
        window.addEventListener('keydown', onKey, true);
        // Phones: swipe through the chapters
        let touchX = null, touchY = null;
        scroller.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; touchY = e.touches[0].clientY; }, { passive: true });
        scroller.addEventListener('touchend', e => {
            if (touchX == null) return;
            const dx = e.changedTouches[0].clientX - touchX, dy = e.changedTouches[0].clientY - touchY;
            touchX = null;
            if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5 && !e.target.closest('.s34-wel-themes')) go(idx + (dx < 0 ? 1 : -1));
        });
        w.onClose = () => {
            window.removeEventListener('keydown', onKey, true);
            try {
                GM_setValue(WELCOME_KEY, 1);
                // The guide covers these – no extra windows right after it
                if (GM_getValue(TIPS_KEY, 0) < TIPS_VERSION) GM_setValue(TIPS_KEY, TIPS_VERSION);
                GM_setValue(CHANGELOG_SEEN_KEY, CURRENT_VERSION);
                GM_setValue(MOBILE_ANNOUNCE_KEY, MOBILE_ANNOUNCE_VERSION);
            } catch (e) {}
        };
        render(0);
        foot.querySelector('.s34-wel-next').focus({ preventScroll: true });
    }

    // Once after installing or updating (posts page only, never two windows):
    // - first install: the quick tips
    // - after a notable update: the changelog (small fixes stay quiet)
    function maybeShowQuickTips() {
        if (isPostView || !document.querySelector('.image-list')) return;
        let tipsSeen = 0, clSeen = null;
        try {
            tipsSeen = GM_getValue(TIPS_KEY, 0);
            clSeen = GM_getValue(CHANGELOG_SEEN_KEY, null);
        } catch (e) {}

        // Coming back from picking a colour mode in the welcome tour
        let resume = null;
        try { resume = sessionStorage.getItem(TOUR_RESUME_KEY); sessionStorage.removeItem(TOUR_RESUME_KEY); } catch (e) {}
        if (resume !== null) {
            setTimeout(() => { if (!document.querySelector('.s34-overlay')) openWelcome(resume); }, 300);
            return;
        }

        let show = null;
        if (!tipsSeen) {
            show = () => openWelcome(0);               // brand new: the welcome tour
            GM_setValue(CHANGELOG_SEEN_KEY, CURRENT_VERSION);
        } else {
            const since = clSeen || '12.2';            // used steamy34 before the changelog existed
            const unseen = CHANGELOG.filter(e => compareVersions(e.v, since) > 0);
            if (unseen.some(e => e.notify)) {
                show = () => openChangelog(since);
                GM_setValue(TIPS_KEY, TIPS_VERSION);   // the changelog covers it - no tips on top
            } else {
                if (compareVersions(CURRENT_VERSION, since) > 0) {
                    // (Beta 3.8.2) A small update: no window, but a short note
                    // once, so you know something changed. (3.28.3, Fable FC27)
                    // ticked off when the note really shows, not before
                    setTimeout(() => {
                        if (document.hidden) return; // (next time)
                        GM_setValue(CHANGELOG_SEEN_KEY, CURRENT_VERSION);
                        showToast(`steamy34 updated to ${CURRENT_VERSION}`, 'What\'s new', () => openChangelog(since), 9000);
                    }, 1200);
                }
                if (tipsSeen < TIPS_VERSION) show = () => openQuickTips();
            }
        }
        // Nothing else to show: the "on your phone" announcement, once
        // (not on a phone itself - you're already there)
        if (!show && tipsSeen) {
            let seen = 0;
            try { seen = GM_getValue(MOBILE_ANNOUNCE_KEY, 0); } catch (e) {}
            if (seen < MOBILE_ANNOUNCE_VERSION) {
                if (onTouchDevice()) GM_setValue(MOBILE_ANNOUNCE_KEY, MOBILE_ANNOUNCE_VERSION);
                else show = () => openMobileGuide();
            }
        }
        if (!show) return;
        setTimeout(() => {
            if (!document.querySelector('.s34-overlay')) show();
        }, 1200);
    }

