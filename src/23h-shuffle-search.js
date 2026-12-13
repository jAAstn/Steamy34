    // =====================================================================
    //  SHUFFLE + SEARCH for collections and your favourites (3.27, a wish
    //  from a Sleazy Fork review)
    //  - The search runs on this device, over the tags saved with each post:
    //    every word has to match, "-word" leaves out, * and "( a ~ b )" work
    //    like in rule34's search, a number finds the post number.
    //  - Shuffle is only a way to look at a list: your own order in a
    //    collection is never touched. ← / → in the popup follow the mix.
    //  - rule34's cheat sheet knows no search for favourites, but its
    //    favourites pages carry every post's tags: steamy34 reads your list
    //    once, page after page with a pause in between, remembers it
    //    (steamy34_favindex) and later only reads what's new.
    // =====================================================================

    // ---- What you typed → a test for a post ----
    // A word matches where a word inside a tag starts: "croft" finds
    // lara_croft, "girl" finds 1girl, "man" doesn't find woman.
    function wordTest(word) {
        const w = word.replace(/^#/, '');
        if (!w) return null;
        const re = new RegExp('(^|[^\\p{L}])' + w.split('*').map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\S*'), 'u');
        const num = /^\d+$/.test(w);
        return (tags, id) => (num && String(id).startsWith(w)) || (word[0] !== '#' && re.test(tags));
    }
    function postSearch(query) {
        const terms = splitQuery(String(query || '').toLowerCase().replace(/,/g, ' ')).map(t => {
            const not = /^-./.test(t);
            const any = orGroupTags(not ? t.slice(1) : t).filter(x => /[\p{L}\p{N}]/u.test(x)).map(wordTest).filter(Boolean);
            return any.length ? { not, any } : null;
        }).filter(Boolean);
        if (!terms.length) return null; // nothing to look for = everything
        return (tags, id) => {
            const text = ' ' + String(tags || '').toLowerCase() + ' ';
            return terms.every(t => t.any.some(f => f(text, id)) !== t.not);
        };
    }

    // ---- The mix: each post keeps its place until you shuffle again ----
    // (a removed post or a new cover must not deal the cards anew)
    const shuffleRanks = new Map(); // list key → Map(post id → place)
    function newShuffle(key) { shuffleRanks.delete(key); }
    function shuffledPosts(posts, key) {
        let ranks = shuffleRanks.get(key);
        if (!ranks) shuffleRanks.set(key, ranks = new Map());
        const from = ranks.size; // posts that come in later go behind the ones you see already
        posts.forEach(p => { const id = String(p.id); if (!ranks.has(id)) ranks.set(id, from + Math.random()); });
        return posts.slice().sort((a, b) => ranks.get(String(a.id)) - ranks.get(String(b.id)));
    }

    // ---- The row with the search field (and Shuffle) in a window ----
    // onSearch may build the window anew: the typing goes on in the new field
    function buildFindRow({ value, placeholder, onSearch, shuffled, onShuffle }) {
        const row = document.createElement('div');
        row.className = 's34-win-tools s34-find';
        const input = document.createElement('input');
        input.type = 'search';
        input.className = 's34-dlw-filter s34-find-in';
        input.placeholder = placeholder;
        input.autocomplete = 'off';
        input.spellcheck = false;
        input.value = value || '';
        input.setAttribute('aria-label', placeholder);
        let timer = null, last = input.value;
        input.addEventListener('keydown', e => e.stopPropagation());
        input.addEventListener('input', e => {
            if (e.isComposing) return;
            clearTimeout(timer);
            timer = setTimeout(() => {
                if (!input.isConnected || input.value === last) return;
                last = input.value;
                const root = input.closest('.s34-win-body');
                const had = document.activeElement === input, at = input.selectionStart;
                onSearch(input.value);
                const now = root && root.querySelector('.s34-find-in');
                if (had && now && now !== input) { now.focus(); try { now.setSelectionRange(at, at); } catch (err) {} }
            }, 250);
        });
        row.appendChild(input);
        if (onShuffle) {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 's34-find-shuffle';
            b.textContent = shuffled ? '🔀 Shuffle again' : '🔀 Shuffle';
            b.title = shuffled ? 'A new mix' : 'Show the posts in random order – the popup follows it, your own order stays as it is';
            b.addEventListener('click', onShuffle);
            row.appendChild(b);
        }
        return row;
    }

    // ---- Tiles for a list of posts, a part at a time ----
    // posts: { id, thumb, tags, video } – the popup goes through all of them
    const FIND_PART = 60;
    function buildPostTiles(w, posts, { caption, covered }) {
        const box = document.createElement('div');
        box.className = 's34-find-res';
        const tiles = document.createElement('div');
        tiles.className = 's34-tiles';
        const more = document.createElement('button');
        more.type = 'button';
        more.className = 's34-win-more';
        box.append(tiles, more);
        const proxies = [];
        const popupPosts = { thumbs: () => proxies, state: () => (proxies.length < posts.length ? 'more' : 'done'), more: () => add() };
        const blSet = blockedTagSet();
        function add() {
            posts.slice(proxies.length, proxies.length + FIND_PART).forEach(p => {
                const s = document.createElement('span');
                s.className = 'thumb';
                s.innerHTML = '<a></a>';
                s.firstChild.href = postPageUrl(p.id);
                const im = new Image();
                im.alt = '';
                if (p.thumb) im.src = p.thumb;
                if (p.tags) im.dataset.s34Tags = p.tags;
                if (typeof p.video === 'boolean') { if (p.video) im.className = 'webm-thumb'; }
                else s.dataset.s34TypeUnknown = '1';
                s.firstChild.appendChild(im);
                proxies.push(s);

                const tile = document.createElement('div');
                tile.className = 's34-tile';
                const link = document.createElement('a');
                link.href = postPageUrl(p.id);
                link.target = '_blank';
                link.rel = 'noopener';
                link.title = 'Open the post (Ctrl + click: the post page in a new tab)';
                link.addEventListener('click', e => {
                    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    w.overlay.classList.add('s34-under-popup');
                    openPopup(s, popupPosts);
                });
                link.appendChild(thumbOrPlaceholder(p.thumb, p.id));
                const cap = document.createElement('div');
                cap.className = 's34-tile-cap';
                cap.innerHTML = '<div class="s34-tile-title"></div><div class="s34-tile-sub"></div>';
                cap.firstChild.textContent = '#' + p.id;
                cap.lastChild.textContent = caption ? caption(p) : '';
                tile.append(link, cap);
                const id = String(p.id);
                const hit = p.tags ? blockedTagsOf(p.tags, blSet) : [];
                if (hit.length && !covered.all && !covered.shown.has(id)) coverBlockedTile(tile, link, hit, () => { covered.shown.add(id); uncoverTile(tile); });
                tiles.appendChild(tile);
            });
            more.hidden = proxies.length >= posts.length;
            more.textContent = `Show more (${posts.length - proxies.length} left)`;
        }
        more.addEventListener('click', add);
        add();
        return box;
    }
    function findNothing(query) {
        const e = document.createElement('div');
        e.className = 's34-win-empty';
        e.textContent = 'Nothing matches "' + query.trim() + '".';
        return e;
    }
    // Posts saved without tags (e.g. imported links) can't be found by a word
    function noTagsNote(n) {
        const e = document.createElement('div');
        e.className = 's34-win-note s34-find-notags';
        e.textContent = `${n} post${n === 1 ? ' was' : 's were'} saved without tags – only the post number finds ${n === 1 ? 'it' : 'them'}.`;
        return e;
    }

    // ---- Search in all collections (the Collections page) ----
    function collectionResults(w, query, covered, tagsOf) {
        const test = postSearch(query);
        const found = new Map();
        let noTags = 0;
        getCollections().forEach(c => c.posts.forEach(p => {
            const id = String(p.id);
            const have = found.get(id);
            if (have) { if (!have.cols.includes(c.name)) have.cols.push(c.name); return; }
            const tags = tagsOf(p);
            if (!tags) noTags++;
            found.set(id, { id: p.id, thumb: p.thumb, tags, video: p.video, cols: [c.name] });
        }));
        const posts = Array.from(found.values()).filter(p => !test || test(p.tags, p.id));
        const box = posts.length ? buildPostTiles(w, posts, { caption: p => p.cols.join(', '), covered }) : findNothing(query);
        return { n: posts.length, box, noTags };
    }

    // ---- Your favourites, remembered with their tags ----
    const FAVINDEX_KEY = 'steamy34_favindex';
    const FAVINDEX_MAX_PAGES = 200; // (in one go - the next time it goes on)
    // { uid, at, full, posts: [[id, tags, thumb, video 0/1], …] } in the list's own order
    function getFavIndex(uid) {
        let v = null;
        try { v = GM_getValue(FAVINDEX_KEY, null); } catch (e) {}
        return v && Array.isArray(v.posts) && (!uid || String(v.uid) === String(uid)) ? v : null;
    }
    const favIndexPost = a => ({ id: a[0], tags: a[1], thumb: a[2], video: !!a[3] });
    // Un-favourited here: out of the remembered list too
    function favIndexDrop(id) {
        const v = getFavIndex();
        if (!v) return;
        const posts = v.posts.filter(a => String(a[0]) !== String(id));
        if (posts.length !== v.posts.length) GM_setValue(FAVINDEX_KEY, Object.assign({}, v, { posts }));
    }
    // Tags of your favourites, for collection posts saved without any
    function favIndexTags() {
        const map = {};
        const v = getFavIndex();
        if (v) v.posts.forEach(a => { map[a[0]] = a[1]; });
        return map;
    }
    function readFavPage(html) {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        return Array.from(doc.querySelectorAll('span.thumb')).map(t => {
            const id = thumbPostId(t), img = t.querySelector('img');
            if (!id || !img) return null;
            return [String(id), thumbTags(img).trim(), img.getAttribute('src') || '', isVideoThumb(img) ? 1 : 0];
        }).filter(Boolean);
    }
    // (♥ shows filled on posts favourited on another device)
    function markFavs(ids) {
        const favs = getFavs();
        const miss = ids.filter(id => !favs[id]);
        if (!miss.length) return;
        miss.forEach(id => { favs[id] = Date.now(); });
        GM_setValue(FAVS_KEY, favs);
    }

    // Reads the list: the first time all of it, later from the top down to the
    // posts it knows (or goes on where it was stopped). whole: all of it again.
    // onPosts(list so far) after every page. Resolves { posts, full }.
    async function readFavourites(uid, { whole, onPosts, stopped }) {
        const old = getFavIndex(uid);
        let keep = whole || !old ? [] : old.posts.slice();
        const known = new Set(keep.map(a => a[0]));
        const seen = new Set();
        const at = Date.now();
        const head = [], tail = [];
        let jumped = false, full = false, pid = 0, pageSize = 0, all = whole || !old;
        const list = () => head.concat(keep.filter(a => !seen.has(a[0])), tail);
        // (a half-read list never replaces a better one)
        const save = () => { if (full || jumped || !old) GM_setValue(FAVINDEX_KEY, { uid: String(uid), at, full, posts: list() }); };
        for (let n = 0; n < FAVINDEX_MAX_PAGES && !stopped(); n++) {
            let r;
            try { r = await loadPage(`index.php?page=favorites&s=view&id=${uid}&pid=${pid}`, 'batch', { wanted: () => !stopped() }); }
            catch (e) { if (e.cancelled) break; save(); throw e; }
            if (!r.ok) { save(); throw new Error('HTTP ' + r.status); }
            if (/[?&]s=login\b/.test(r.url || '')) throw new Error('not logged in');
            const page = readFavPage(r.html);
            if (!n) pageSize = page.length;
            const fresh = page.filter(a => !seen.has(a[0]));
            fresh.forEach(a => { seen.add(a[0]); (jumped ? tail : head).push(a); });
            markFavs(fresh.map(a => a[0]));
            if (!page.length || !fresh.length || page.length < pageSize) {
                // (an empty first page is never trusted over a list you had)
                if (!page.length && !n && known.size) break;
                full = true;
                if (!jumped) keep = []; // read from top to end: what wasn't there is gone
                break;
            }
            // (new ones are on top: the page ends with one we know = the rest is known)
            if (!all && !jumped && known.has(page[page.length - 1][0])) {
                // a ♥ from here that should be in the list but isn't: don't trust it, read on
                const favs = getFavs();
                if (Object.keys(favs).some(id => favs[id] > old.at && !known.has(id) && !seen.has(id))) all = true;
                else if (old.full) {
                    // up to the last post just read nothing can be missing - unless it's gone
                    const last = keep.findIndex(a => a[0] === page[page.length - 1][0]);
                    keep = keep.filter((a, i) => i > last || seen.has(a[0]));
                    full = true;
                    break;
                } else {
                    jumped = true;
                    pid = Math.max(pid + pageSize, (Math.floor(list().length / pageSize) - 1) * pageSize);
                    continue;
                }
            }
            pid += pageSize;
            onPosts(list());
            if (n % 5 === 4) save();
        }
        save();
        const posts = list();
        onPosts(posts);
        return { posts, full };
    }

    // ---- The window: your favourites, searchable and shuffled ----
    function openFavouritesWindow({ query = '', shuffle = false } = {}) {
        if (document.querySelector('.s34-favw-overlay')) return;
        const uid = (onOwnFavourites() && params.get('id')) || myUserId();
        if (!uid) { showToast('Log in to rule34.xxx to see your favourites.'); return; }
        const w = openWindow({ cls: 's34-favw-overlay', icon: HEART_SVG, title: 'Your favourites', width: 820 });
        const covered = { all: false, shown: new Set() };
        let order = shuffle ? 'shuffle' : 'list';
        let posts = ((getFavIndex(uid) || {}).posts || []).map(favIndexPost);
        let run = null; // { stop } while the list is being read
        let note = '', shownIds = null;
        if (shuffle) newShuffle('favs');

        const top = document.createElement('div');
        top.className = 's34-favw-top';
        const status = document.createElement('div');
        status.className = 's34-favw-status';
        const results = document.createElement('div');
        w.body.append(top, status, results);

        function renderTop() {
            const field = top.querySelector('.s34-find-in');
            const had = field && document.activeElement === field;
            if (field) query = field.value; // (typed a moment ago)
            const bar = document.createElement('div');
            bar.className = 's34-win-tools';
            bar.innerHTML = `<select class="s34-coll-sort" title="Order of the posts">
                    <option value="list">As in your favourites</option>
                    <option value="shuffle">Shuffled</option>
                    <option value="idhi">Post number, high → low</option>
                    <option value="idlo">Post number, low → high</option>
                </select><span class="s34-grow"></span>`;
            const sel = bar.querySelector('select');
            sel.value = order;
            sel.addEventListener('change', () => { order = sel.value; if (order === 'shuffle') newShuffle('favs'); renderTop(); renderPosts(true); });
            const blSet = blockedTagSet();
            blacklistToggle(bar, posts.filter(p => p.tags && blockedTagsOf(p.tags, blSet).length).length, covered.all, v => { covered.all = v; renderTop(); renderPosts(true); });
            const row = buildFindRow({
                value: query, placeholder: 'Search your favourites: tags or a post number', shuffled: order === 'shuffle',
                onSearch: v => { query = v; renderPosts(true); },
                onShuffle: () => { order = 'shuffle'; newShuffle('favs'); renderTop(); renderPosts(true); w.body.scrollTop = 0; }
            });
            top.replaceChildren(row, bar);
            if (had) row.querySelector('input').focus();
        }

        function renderPosts(force) {
            const test = postSearch(query);
            let list = test ? posts.filter(p => test(p.tags, p.id)) : posts.slice();
            if (order === 'shuffle') list = shuffledPosts(list, 'favs');
            else if (order === 'idhi') list.sort((a, b) => b.id - a.id);
            else if (order === 'idlo') list.sort((a, b) => a.id - b.id);
            w.setSub(test ? `${list.length} of ${posts.length} favourites match` : `${posts.length} favourite${posts.length === 1 ? '' : 's'}`);
            const ids = list.map(p => p.id).join();
            if (!force && ids === shownIds) return; // (nothing new: what's under your mouse stays put)
            shownIds = ids;
            if (list.length) results.replaceChildren(buildPostTiles(w, list, { caption: p => collectionNamesOf(p.id).join(', '), covered }));
            else if (test && posts.length) results.replaceChildren(findNothing(query));
            else results.replaceChildren();
        }

        function renderStatus() {
            const text = document.createElement('span');
            text.textContent = run ? `Reading your favourites… ${posts.length} so far. You can search already.` : note;
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 's34-favw-act';
            b.textContent = run ? 'Stop' : '↻ Read the list again';
            b.title = run ? 'The rest follows next time' : 'All pages once more – e.g. after removing favourites on another device';
            b.addEventListener('click', () => { if (run) run.stop = true; else read(true); });
            status.replaceChildren(text, b);
        }

        async function read(whole) {
            if (run) return;
            const job = run = { stop: false };
            const first = !posts.length;
            const had = posts.length;
            renderStatus();
            try {
                const res = await readFavourites(uid, {
                    whole, stopped: () => job.stop || !w.overlay.isConnected,
                    onPosts: l => {
                        if (!w.overlay.isConnected) return;
                        // (reading everything again: the list you had stays until the new one is through)
                        if (whole && l.length < had) return;
                        posts = l.map(favIndexPost);
                        renderPosts(); renderStatus();
                    }
                });
                if (whole && res.full) posts = res.posts.map(favIndexPost);
                note = res.full ? (posts.length ? 'Read from rule34, searched on this device.' : 'No favourites yet – ♥ a post and it shows up here.')
                    : 'Not all pages are read yet – the rest follows next time you open this.';
            } catch (e) {
                note = e.cloudflare || e.paused ? 'rule34 wants a quick check first (see the note in the corner) – then read again.'
                    : 'Couldn\'t read the whole list (' + (e.message || e) + ').';
            }
            run = null;
            if (!w.overlay.isConnected) return;
            // the first read is through: mix all of them, not page by page (unless you're in the middle of it)
            if (first && order === 'shuffle' && w.body.scrollTop < 40 && !w.overlay.classList.contains('s34-under-popup')) newShuffle('favs');
            renderTop(); renderPosts(); renderStatus();
        }

        w.onClose = () => { if (run) run.stop = true; };
        renderTop(); renderPosts(true);
        read(false);
    }

    // The search field and Shuffle on your favourites page
    function buildFavFind() {
        const form = document.createElement('form');
        form.className = 's34-favcoll-find';
        form.innerHTML = `<input type="search" class="s34-dlw-filter" placeholder="Search your favourites: tags or a post number" aria-label="Search your favourites" autocomplete="off" spellcheck="false">
            <button type="submit">Search</button><button type="button" data-find="shuffle" title="All your favourites in random order">🔀 Shuffle</button>`;
        const input = form.querySelector('input');
        input.addEventListener('keydown', e => e.stopPropagation());
        form.addEventListener('submit', e => { e.preventDefault(); if (input.value.trim()) openFavouritesWindow({ query: input.value }); else input.focus(); });
        form.querySelector('[data-find="shuffle"]').addEventListener('click', () => openFavouritesWindow({ shuffle: true }));
        return form;
    }
