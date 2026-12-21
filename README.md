# steamy34 – a free userscript for rule34.xxx

**steamy34 is a free, all-in-one userscript for rule34.xxx.** It adds colour modes (Steamy, Dark, White and Classic Dark), a popup viewer, a much easier tag search, downloads named after the post's tags, artist following and saved searches with new-post counts, and blacklists of any length. It also has a touch-friendly phone layout for Android. It runs in Tampermonkey or Violentmonkey.

By **steamycorner** · written with AI · License: CC BY-NC-SA 4.0 · Beta

> ### ⬇ Install from Sleazy Fork: [sleazyfork.org/scripts/606445-steamy34](https://sleazyfork.org/en/scripts/606445-steamy34)
> One click on **Install this script**, and Tampermonkey **keeps steamy34 up to date by itself** from there – nothing else to do.
> This GitHub page is the **source code**, the README and the FAQ. Please install from Sleazy Fork, not from the files here.

> **A fan-made hobby project.** steamy34 is free and will never be monetized: no ads, no paid features, no data collection. It isn't made by or connected to rule34.xxx.

> **About the code.** steamy34 is designed by steamycorner, a designer (web design, corporate identity, 3D) rather than a programmer. The code is written with AI (Claude), and bug fixes are made the same way, so mistakes are possible. Each version is tested before release. Problems can be reported on Discord or in the Feedback tab.

Questions, bugs or ideas: join the **steamy34 channels (#feedback, #new-ideas) on the [steamycorner Discord](https://discord.gg/Udg9sNTBHb)**, or write in the [Feedback tab on Sleazy Fork](https://sleazyfork.org/en/scripts/606445-steamy34/feedback).

---

## Screenshots

*All pictures are blurred with steamy34's own Censored mode (press X) – explicit tag words too. More screenshots [further down](#more-screenshots).*

| | |
|---|---|
| ![Posts page with the steamy34 sidebar: tag search with pinned filters, Following, saved searches, view switches](images/posts.png) | ![Popup viewer with download, collection, auto next, video controls, post info and tags](images/popup.png) |
| **Posts page** – tag search with pinned filters, Following, saved searches, view switches | **Popup viewer** – download, collections, auto next, video controls, post info and tags |
| ![Following window: followed artists and saved searches as circles, their newest posts](images/following.png) | ![Start page with the search, Continue, recent searches, favourite tags and new posts from who you follow](images/start.png) |
| **Following window** (G) – your artists and saved searches, their newest posts | **Start page** – your search, Continue, recent searches, new posts from who you follow |

---

## Features

**Look**
- Four colour modes for rule34.xxx: **Steamy** (clean black with the logo's magenta – the default), **Dark** (graphite), White and **Classic Dark** (rule34's older dark look, with mint) – rule34's own theme follows along, so pages don't flash white while they load
- Modern thumbnail layout (original ratios or square tiles) with a size slider
- VID / GIF labels and artist / character tags on the thumbnails – or clean thumbnails, with tags only on hover or in a strip below
- Square or rounded corners
- A start page that's a small home: your search, "Continue" where you left off, recent searches, favourite tags and the newest posts from who you follow
- **A new top menu** (new in 3.21): rule34's sections in one row, each opens its pages when you point at it (Posts → Video, Random, My Favorites, Upload …), without the links that do nothing; Other Sites, Discord, X, My Account and steamy34 Settings in a small row at the top right. On phones the ☰ Menu has the same sections
- **rule34's other pages in the new look** (new in 3.21): Comments as cards with speech bubbles and "Only posts I follow", Tags with type tabs, count bars and follow / blacklist on every row, Pools as a grid of covers, the Forum as a tidy topic list, Help / TOS / About in a readable column, Upload and the other forms as cards – always rule34's live page, only restyled
- **My Account as one page** (new in 3.21): the same list beside every account page – Overview, Profile, Mail, your Favorites, Options, Password, E-Mail, Two-factor
- **Random and Video, better** (new in 3.21): Posts → Random opens the posts in random order, Posts → Video the videos – each with the first one in the popup (rule34's own pages are a setting away)
- iCame Top 100 as a leaderboard with a podium for places 1–3
- My Account as clean tiles (rule34's pages on top, security below) and Options in tidy groups, with the API field folded away

**Viewing posts**
- Popup viewer: posts open on top of the list, no new tabs. A click beside the picture closes it, like Esc (new in 3.19)
- Browse with ← / → or A / D, close with Esc or a middle click – at the end of the list the next page loads by itself
- Comments (all of them – "More comments" loads the rest), votes, favourites, post info and parent / child / pool links inside the popup
- ♥ favourites both ways: on thumbnails and in the popup, ♥ again removes a favourite (with Undo) – also right on your favourites page
- **Viewed / Downloaded** buttons in the popup (keys V and M) – Downloaded follows a real download right away; while a file loads, the Download button shows "Downloading… 42 %" (new in 3.19)
- Slideshow ("Auto next") with a timer, theater mode, click-to-zoom
- **Video controls in steamy34's look** (new in 3.19) – popup and post pages: a seek bar showing what's loaded, time, volume, speed, loop, full screen; the bar fades while playing. Space / K play or pause, J and . jump 5 seconds. Plus skip and A–B repeat under the video. (The browser's own controls: one switch in Settings)
- Hover previews: videos play and score / resolution show when you hover a thumbnail
- **Search your collections and favourites** (new in 3.27): type tags or a post number – in one collection, in all of them at once (Collections page), or in your favourites (on your favourites page). `-tag` leaves out, `*` and `a ~ b` work too. rule34 has no search for favourites, so steamy34 reads your list once – gently, page by page, a long list takes a few minutes the first time – and remembers it on your device; after that it only reads what's new
- **Shuffle** (new in 3.27): "🔀 Shuffle" shows a collection or all your favourites in random order, and the popup goes through them in that order. On your favourites page, search and shuffle work right on the page (since 3.27.2) and go together: "🔀 Shuffle" mixes just what you found, "↩ Back to the list" brings the normal page back. Your own order in a collection stays as it is
- **Videos: length and look-alikes** (new in 3.28): the ▶ VID label shows how long a video is ("▶ VID 0:42" – always, while hovering or off). rule34 doesn't list it, so steamy34 reads the start of each video on screen once – a small part of the file, never the whole video. Look-alikes now find videos too: besides the thumbnail, a few frames from the start of the video are compared, so a re-upload of a video, or a still from it, gets its ≈ mark. **View look-alikes** shows each upload's tags, score, rating, size and whether it's a video, and marks the one with the most tags and the biggest. And look-alikes are stricter: a variant – the same drawing with one part changed, like another outfit – isn't counted as the same picture (steamy34 takes a second, finer look at the colours)
- **Compare two posts** (new in 3.28.1): in View look-alikes, "⇆ Compare" puts two uploads on top of each other with a handle to drag across – or side by side. Videos play together, and "〰 Sound waveforms" shows both videos' sound and where it differs (another voice actor, other music). Wrong match? "◐ Version" (another outfit, a futa version …) or "✕ Not alike" says so – the look-alike check learns from your answers, on your device only
- **Look-alikes while you browse** (new in 3.26): a post that looks the same as another one you've seen gets a ≈ mark – click it for "View look-alikes", every upload of that picture, oldest first (also in the popup and on the post page). A wrong match? ✕ says "not the same". View panel → **"Grey out look-alikes"** greys out re-uploads and look-alikes of posts you have – never hidden, since a match can be wrong. In Following and saved searches, an old picture uploaded again says REPOST and doesn't count as new
- **Sort tags** (new in 3.26): a small switch above the tags (post page and popup) puts each kind's tags with the most posts first, instead of A–Z
- **Import saved posts** (new in 3.26): Collections → "Import saved posts…" turns a list of saved posts from another app or site (a .json export, or one link or post number per line) into a new collection – only rule34.xxx posts, the others are skipped and counted
- **Look-alikes** (new in 3.25): the same picture saved more than once – also uploaded again under another post number. A collection's ⋯ → "Find look-alikes" (or all collections at once) shows each one's tag count and score and marks the best-tagged one with ★; "Keep ★, take the others out" tidies up, with Undo. Downloading a picture you already have under another number asks first. steamy34 compares the thumbnails on your computer – nothing is sent anywhere
- **Type tags normally** (new in 3.24): Settings → Search → "Space in the search box…" → "Is a normal space" – then "lara croft, tomb raider" becomes the bubbles lara_croft and tomb_raider. Spaces turn into _ for you, a comma or Enter makes the bubble, and the suggestions understand it too
- **Mark a folder as downloaded** (new in 3.23): posts you saved before get the ⬇ mark too – pick the folder in the Downloads window, steamy34 reads the file names ("rule34.xxx-1234567.jpg" or "… #1234567.jpg") and marks those posts. Only the names are read, nothing is uploaded
- **Tag counter** (new in 3.22): "🏷 42" in the corner of every thumbnail – amber when barely tagged, green when well tagged – and "42 tags" with the types on top of the tag list on the post page and in the popup. Several dupes or versions? Save the best-tagged one at a glance · since 3.25.3 the card also shows the post number (click to copy) and the score, with ▲ to vote
- Post pages: a click on the picture shows it at its real size (or turn "Fit pictures to the screen" off); long comic strips open in a reading column from the top – Ctrl + scroll (or a touchpad pinch) makes it wider or narrower, remembered (new in 3.19)

**Search**
- Tags as bubbles: add, remove or exclude a tag with one click
- **Versions fan out like cards** (new in 3.21): "+N versions" spreads them out – pick one and it opens in the popup, where they stay as a strip on the right (phones: under the picture; also without the API key). Its › hides it. Optional: also the versions your filters hide, marked "filtered out"
- **All of rule34's search tricks, made easy** (new in 3.20): `a ~ b` for either one (one bubble "a or b"), wildcards `ta*`, similar spelling `night~` – the special words read like words ("uploaded by bob", "source pixiv.net", "versions of #1234")
- Filter menus for score, size, sort, type, rating and **shape** (16:9, 9:16, square …) – every sort rule34 has, both ways
- **More filters** (new in 3.20): **posted before / from a month** (e.g. everything up to Feb 2018 – found once with a few lookups, then remembered), uploaded by, source site, versions of a post, file md5
- Pinned filters that stay on for every new search
- Recent searches and favourite tags, one click away – small menus next to the sidebar (on phones: a sheet from the bottom)

**Follow artists, characters & series – and save searches**
- Click the bell next to an artist in a post to follow them – characters and series have one too (new in 3.20)
- The sidebar lists everyone you follow, each with a count of their new posts – new ones first, or drag them into your own order (new in 3.19)
- **Following window** (click one, or press G): two tabs (new in 3.28) – who you follow, and your saved searches, each with its new posts. Your artists as a row of circles – a coloured ring means new posts – and their newest posts in a grid, with NEW on the ones since your last visit, each post in its own shape. It opens on top of the page you're on – "Bigger" makes it nearly full screen
- Click a post to open it in the popup: ← / → go through that artist's posts and load more at the end. "All" mixes every followed artist
- **Score, Size and Sort** (every sort the posts page has) in the Following window (new in 3.20), pinnable per artist, character or series – apart from the posts page pins
- Always newest first – "Open as a search" takes you to the normal search with every filter and sort
- **Saved searches:** the disk button next to Search saves a search with all its filters. They sit under Following in the sidebar and in the Following window, each with its new posts and a name of its own – a click asks whether to open it as the posts page or in the Following window (or set it once in Settings)
- The browser tab shows "(12) rule34" while there are new posts; L in the popup follows the artist

**Downloads**
- Press **B** on a post to download the original in full resolution (the key can be changed) – or the ⬇ on a thumbnail, without opening the post
- Files are named after the tags: `[character] [series] [artist] #post.jpg`, the classic `Character_Series_Artist_Resolution` style – or **your own pattern**, like `rule34_{id}` or just `{id}`
- A clear message (with what to do) when Tampermonkey blocks downloads
- Optional own download folder (Chrome, Edge, Brave)
- Batch downloads of ticked posts or whole collections, with Pause / Cancel
- Asks before downloading a post a second time

**Blacklist**
- One Blacklist panel – in the sidebar and on rule34's Options page – with tag types, sorting, a filter and your recent tags
- ⊘ next to any tag blacklists it; posts already on screen are greyed out, with Undo
- **A menu for every tag** (new in 3.19): right click a tag (on phones: hold it) – search just it, add / exclude, open in a new tab, follow, favourite tag, blacklist, hide for 24 hours / 7 days, blur, edit the post's tags (rule34's own form, opened with the tag selected), copy, wiki. A normal click can open it too (Settings)
- **As long as you like:** rule34 keeps the blacklist in one browser cookie of about 4,000 characters, so longer lists get lost. steamy34 keeps the whole list and hides the rest itself, everywhere
- Your account keeps a copy: tags not on it yet are marked, and Save on Options puts the list there
- **Blocked stays blocked:** steamy34 checks every post against your whole blacklist itself – on every list, while scrolling, in the popup and the Following window. A blacklisted post you open anyway (a link, a post page) is covered, with "Show anyway" if you really want to see it
- **Mute for a while:** hide a tag for 24 hours or 7 days – it comes back by itself
- **Blur instead of hide**, per tag: its posts show blurred with the tag named and a Show button (any other blacklisted tag still hides the post)

**Organising**
- Download and viewed buttons on the thumbnails: green = downloaded, blue = viewed. Hover the eye to mark a post as viewed – or as downloaded without downloading it. Every thumbnail item (♥, download, viewed, marks, tags) has its own switch
- Hides viewed, downloaded or **collected** posts if you like – or greys them out in place (new in 3.19). Posts you open meanwhile grey out with "Viewed" / "Downloaded" on them instead of jumping away
- Collections (your own folders of posts) – with one collection (or "the one used last") the collection button saves straight away, no list. **Watch later** is ready-made, and **"Out once downloaded"** takes posts out of a collection when you download them. Collections – **optionally on all your devices**: their posts are favourited too, so they're on your phone, and your favourites page becomes "Favourites & Collections". Un-favourite a post anywhere and it leaves its collections
- Collection tools: search, shuffle, pick a cover, sort the posts or drag them into your own order, add a note
- **Private notes** (new in 3.18): click a spot of the picture and type – in the popup (More → ✎ Note) and on post pages. A numbered pin on the picture, hover to read, N hides them. Posts with your notes get a small ✎ mark on their thumbnail. Only you see them: kept in steamy34 and your backup, nothing goes to rule34
- **Batch select** (Q, or the button in the sidebar): tick posts, then download them, put them into a collection or – on your favourites page – unfavourite them in one go. Works on other people's favourites pages too (new in 3.27.3): download, collect or add them to your own favourites. The ♥ / 👁 / ⬇ on a ticked thumbnail work for every ticked post (new in 3.19)
- A Downloads window with every post you downloaded, newest first
- Stats: your top artists, characters and series

**Phone (Android)**
- **▶ Feed** (new in 3.28, redone in 3.28.1): one post per screen, swipe up for the next – like TikTok or Shorts. Full screen with nothing but the post: swipe left for the details (♥, download, collection, follow, look-alikes, tags), swipe right puts them away, ✕ or Back leaves. Videos play on their own (the speaker turns the sound on), a tap pauses, hold for 2×, double tap = ♥ favourite. The next pages load as you go
- Picture on top in the popup, info and comments below
- Swipe left / right to browse, swipe down or press Back to close
- One ☰ Menu with all of steamy34's tools (Collections, Stats, Blacklist, Downloads, Settings)
- Thumbnail size of their own on phones (the Size slider in the menu changes it)
- The Following window fills the screen; Back closes it

**More**
- Infinite scrolling with "Page N" dividers – and "Continue at page N" when you come back to a search. At the end of a search, an "End of results" card with "Save this search"
- "Copy info for a bug report" in Settings → Help – with memory and stalls, and a page that gets heavy after a long scroll says so once, with Reload (new in 3.20)
- With an ad blocker on, no empty ad spaces next to or above the posts – without one, every ad stays exactly as rule34 shows it
- Gentle on the site: background page loads wait in one line and are spaced out, so Cloudflare checks come much less often. When one does come, a clear, pulsing notice at the bottom of the screen asks you to solve it (the *?* explains why: without it rule34 loads nothing new). The check window also points to the optional API key, which makes checks rarer
- steamy34 Settings at the top right of every page
- A welcome guide with every feature in chapters (Computer and Phone), a keyboard map of all keys and drawings of every touch gesture – plus a quick tips window
- Censored mode (X, or Settings → Developer tools): blurs every picture, video and comment – the bigger a picture is on screen, the stronger the blur. Safe for screenshots or in public
- Settings with a search box
- Backup and restore of all settings and data
- **Sync code** (new in 3.20): copy a code on one device, paste it on the other – no file needed. You pick what goes in (e.g. just Watch later and your collections); it's added there, nothing is removed. Nothing goes anywhere but your clipboard
- **Optional: your rule34 API key** (Settings → API key). With it, new-post counts and hover previews use rule34's API – plain data instead of whole pages, so fewer Cloudflare checks. The key only goes to rule34's own API, stays in this browser and is never in a backup. Without it, everything works the same

---

## More screenshots

| | |
|---|---|
| ![Comments in the popup viewer](images/comments.png) | ![Your favourites page with collections, Mark all as viewed / downloaded and Select](images/favourites.png) |
| **Comments** – right in the popup, all of them | **Favourites & Collections** – mark all, select, open a collection |
| ![Batch select: ticked posts and the bar at the bottom](images/batch.png) | ![A collection: own order, note, Out once downloaded, Download all](images/collection.png) |
| **Batch select** (Q) – download or collect many posts at once | **A collection** – your own order, a note, Download all |
| ![Recent searches menu next to the sidebar](images/recent.png) | ![Downloads window with every downloaded post](images/downloads.png) |
| **Recent searches**, one click away | **Downloads** – everything you downloaded, newest first |
| ![Your stats: downloads, views, top artists, characters and series](images/stats.png) | ![Settings window with sections, a search box and the colour modes](images/settings.png) |
| **Your stats** – kept only on your computer | **Settings** – sections, a search box, four colour modes |

---

## Install

1. Install a userscript manager: **Tampermonkey** or **Violentmonkey** (Chrome, Firefox, Edge, Brave and others).
2. Open the [steamy34 page on Sleazy Fork](https://sleazyfork.org/en/scripts/606445-steamy34) and click **Install this script**.
3. Open rule34.xxx. The welcome guide shows everything, including all keys and touch gestures.

**Updates:** automatic. Tampermonkey checks Sleazy Fork for new versions and installs them for you – your settings, history and followed artists always stay. (`Steamy34.user.js` in this repository is the file Sleazy Fork takes its updates from; you don't need to download it.)

**On Android:** install **Firefox** from the Play Store, add **Tampermonkey** (Firefox ⋮ → Extensions), then install steamy34. It switches to its phone layout by itself.

---

## Keyboard shortcuts (in the popup viewer)

| Key | What it does |
|---|---|
| ← / → (or A / D) | Previous / next post |
| B | Download the original, named after its tags |
| F | Add to your rule34 favourites (again: remove it) |
| C | Add to one of your collections |
| V / M | Mark as viewed / downloaded (nothing is downloaded) |
| T | Theater mode (only the picture) |
| W / S | Scroll to the comments and back (when A / D browsing is on) |
| Esc or middle click | Close the post |
| L | Follow (or unfollow) the post's artist |
| X | Censored mode: blur every picture, video and comment (anywhere, not just the popup) |
| G | Open / close the Following window (anywhere; ← / → switch artists there) |
| Q | Batch select on / off (on the posts page and favourites pages) |
| Space or K · J / . | Videos: play / pause · 5 seconds back / on |
| Ctrl + scroll | Zoom a picture where the mouse is; long comic strips: wider / narrower (Ctrl + 0 goes back) |

All keys can be changed in *Settings → Viewing posts*, *Settings → Following* and *Settings → Downloads*.

---

## FAQ

### What's the Cloudflare check – and what do I do?
rule34.xxx is protected by Cloudflare, which now and then asks you to confirm you're a person. With steamy34 a **pulsing notice appears at the bottom of the screen**: click **Solve**, tick the box, and everything carries on. **Until it's solved, rule34 loads nothing new** – no new pages, previews or post info – so it's worth doing right away. steamy34 pauses its own loading meanwhile and spaces out its page loads, so checks come up much less often; an optional API key (Settings → API key) makes them rarer still.

### Is steamy34 safe?
Here's what you can check yourself, without having to trust anyone:
- **It can only talk to rule34.xxx.** The script header allows connections to `rule34.xxx` and its subdomains – nothing else. Tampermonkey enforces that and shows it on the install screen.
- **It only runs on rule34.xxx**, nowhere else in your browser.
- **The code is readable and public** – here on GitHub and under "Code" on Sleazy Fork. Nothing is scrambled (Sleazy Fork doesn't allow that).
- **Nothing is collected.** There's no server behind steamy34; everything it remembers stays in your browser (Settings → Privacy & data shows all of it).
- **It's written with AI help** by a designer, not a programmer – said openly, and every version is tested before release.

Unsure about something? Ask in the [Discord](https://discord.gg/Udg9sNTBHb) or the Feedback tab.

### Does steamy34 work across my devices?
It works best on **one device**. Each browser keeps its own steamy34 data – viewed / downloaded marks, followed artists, saved searches, collections, settings and the full blacklist – and nothing syncs by itself. What does carry over:
- **Favourites** – they're on your rule34 account anyway (and with "Collections on all your devices", collection posts too).
- **The blacklist** – Options → *Save to account* on one device; opening Options on the other takes the tags over.
- **Everything else** – Settings → Privacy & data → *Export backup*, then *Import backup* on the other device – or, without a file, *Copy sync code* and *Paste sync code*. Importing **combines**: nothing is removed and each device keeps its own settings, so you can go back and forth to keep both in step.

### What is steamy34?
A free userscript that upgrades rule34.xxx: dark mode, popup viewer, easier tag search, tag-named downloads, artist following and a phone layout. It runs in your browser through Tampermonkey or Violentmonkey.

### Is there a dark mode for rule34.xxx?
Yes. steamy34 has four colour modes: Steamy (clean black with the magenta of the Steamycorner logo – the default), Dark (graphite), White and Classic Dark (rule34's older dark look, with mint). Pick one in the welcome guide or in Settings → Look & feel.

### Can I blacklist more tags than rule34 allows?
Yes. rule34 keeps your blacklist in a single browser cookie, which holds about 4,000 characters – tags beyond that are silently lost in the browser. steamy34 keeps the whole list and hides the rest itself. Open My Account → Options once and it takes over every tag on your account.

### What does the API key do – and is it safe?
It's optional. rule34's API sends the same posts as plain data instead of whole web pages. If you paste your key in Settings → API key, steamy34 uses it for new-post counts and hover previews, which means far less for rule34 to send and fewer Cloudflare checks. The key is only ever sent to rule34's own API (api.rule34.xxx), stays in your browser, isn't in backups or bug reports, and "Remove key" deletes it. steamy34 never reads it from your Options page. Not sure? Ask on the [Discord](https://discord.gg/Udg9sNTBHb).

### Videos stall or won't start. What can I do?
Try another video server: Settings → Viewing posts → *Video server* (the same as "Preferred CDN location" in rule34's Options).

### How do I download from rule34.xxx with the tags in the file name?
Install steamy34 and press **B** on any post (or click Download in the popup). The file is saved in full resolution and named like `[character] [series] [artist] #12345.jpg`. In Settings → Downloads you can switch to the classic `Character_Series_Artist_Resolution` style or type your own pattern (for example `rule34_{id}`).

### Can I download many rule34 posts at once?
Yes. Press Q (or "Batch download" in the sidebar), tick the posts you want (or "Select all new") and start. A panel shows the progress with Pause and Cancel. You can also download a whole collection.

### Can I save rule34 downloads to a specific folder?
Yes, in Chrome, Edge and Brave: Settings → Downloads → *Choose folder…*. In Brave, first turn on `brave://flags/#file-system-access-api`. Firefox and phones save to the normal Downloads folder.

### How do I follow an artist on rule34.xxx and see their new posts?
Open a post and click the bell next to the artist's name. The artist then appears in the sidebar under "Following", with a count of their new posts. Click the artist (or press G) to see their newest posts in the Following window – the ones since your last visit are marked NEW.

### Is there a popup viewer for rule34.xxx?
Yes. With steamy34, every post opens in a large viewer on top of the list, with tags, comments, votes and favourites. Browse with the arrow keys (or A / D), close with Esc or a middle click.

### Does steamy34 work on phones?
Yes, on Android with Firefox and Tampermonkey. It uses a touch-friendly layout: swipe to browse, swipe down or press Back to close a post, and one ☰ Menu for all tools. steamy34 is made and tested for Android; iPhones and iPads aren't tested.

### Does steamy34 collect any data?
No. It only talks to rule34.xxx itself. Everything it remembers (settings, searches, collections, viewed and downloaded posts, followed artists, your blacklist) stays in your browser. Settings → Privacy & data shows all of it and lets you delete it.

### Do I need a rule34.xxx account?
No. Only favourites, voting and comments need a rule34.xxx login. Everything else works without one.

### Is steamy34 free? Is it official?
It's free and will never be monetized. It's a fan-made hobby project by steamycorner, not made by or connected to rule34.xxx.

### Can I use my steamy34 collections on my phone too?
Yes, if you turn on "Collections on all your devices" (you're asked once when you open Collections, or Settings → Downloads). steamy34 then also favourites every post you put into a collection – rule34 keeps favourites on your account, so they show up on your phone on the favourites page ("Favourites & Collections"). The folder names stay on the device that made them. It needs a rule34.xxx login.

### Can I move my settings to another browser or my phone?
Yes. Settings → Privacy & data → *Export backup* saves everything to a file; *Import backup* on the other device **combines** it with what's there – nothing is removed, and you choose whether the settings come along too. No file at hand? *Copy sync code* gives the same as one line of text (you pick the parts) – send it to yourself and use *Paste sync code* on the other device.

### Which browsers are supported?
Any browser with Tampermonkey or Violentmonkey: Chrome, Firefox, Edge, Brave, Waterfox, Opera and others. On Android: Firefox.

### How do I install and update steamy34?
Install it from its [Sleazy Fork page](https://sleazyfork.org/en/scripts/606445-steamy34) with one click. Updates come automatically: Tampermonkey checks Sleazy Fork regularly (or right away via Tampermonkey → Utilities → "Check for userscript updates"). Your settings and data are kept with every update.

### Something doesn't work. Where do I report it?
Post it in #feedback on the [steamycorner Discord](https://discord.gg/Udg9sNTBHb) or in the Feedback tab on the Sleazy Fork page. A short description of what you did and what happened helps most.

---

## License

[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/): you may share and change steamy34 – as long as you **credit steamycorner** (with a link to the original), **don't use it commercially** (no selling, no paywalls, no ads) and **share changed versions under the same license**. See [LICENSE](LICENSE).

*(Versions up to Beta 3.4 were released under CC0 1.0.)*
