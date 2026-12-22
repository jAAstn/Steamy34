    // ---- Batch download: select posts, then download them one by one ----
    let selectMode = false;
    let batchRunning = false;
    let batchStop = false;
    let batchStatus = '';
    const selected = new Set();

    // (Beta 3.13) Q (changeable): batch select on / off, on the posts page
    // ((3.27.3) and on favourites pages, yours and other people's)
    document.addEventListener('keydown', e => {
        if (e.code !== CONFIG.selectKey || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.repeat) return;
        const t = e.target;
        if (t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName))) return;
        if (popupState || document.querySelector('.s34-overlay, .s34-cmenu, .s34-menu-overlay, .s34-fw-overlay')) return;
        if (!document.querySelector('.s34-q-select, .s34-favcoll-bar [data-fa="select"]')) return; // (only where the button is)
        e.preventDefault();
        setSelectMode(!selectMode);
    }, true);

    function setSelectMode(on) {
        selectMode = on;
        document.documentElement.classList.toggle('s34-selecting', on);
        const btn = document.querySelector('.s34-q-select');
        if (btn) {
            btn.textContent = on ? '✕ Stop selecting' : '⬇ Batch download';
            btn.classList.toggle('s34-on', on);
        }
        if (!on && !batchRunning) {
            selected.forEach(t => t.classList.remove('s34-selected'));
            selected.clear();
        }
        renderBatchBar();
    }

    function toggleSelected(thumb, force) {
        const on = force !== undefined ? force : !selected.has(thumb);
        if (on) selected.add(thumb); else selected.delete(thumb);
        thumb.classList.toggle('s34-selected', on);
        renderBatchBar();
    }

    // In select mode a click on a thumbnail selects it instead of opening it
    // (registered before the popup viewer's click handler)
    document.addEventListener('click', e => {
        if (!selectMode) return;
        const thumb = e.target.closest('.image-list span.thumb');
        if (!thumb) return;
        // (3.19) ♥, 👁 and ⬇ on a thumbnail work in select mode too (before, this
        // click catcher swallowed them). On a ticked post - with more ticked - they
        // act on the whole selection; otherwise just on that post, and a button
        // never ticks or unticks it.
        const collBtn = e.target.closest('.s34-tcoll');
        const btn = !collBtn && e.target.closest('.s34-tbtn, .s34-fav-btn, .s34-tseen-fly');
        if (btn) {
            if (batchRunning) { e.preventDefault(); e.stopImmediatePropagation(); return; }
            if (!(selected.has(thumb) && selected.size > 1)) return; // (the button's own click: this post)
            e.preventDefault();
            e.stopImmediatePropagation();
            groupAction(btn, e.target);
            return;
        }
        e.preventDefault();
        e.stopImmediatePropagation();
        if (batchRunning) return;
        // (Beta 3.16.2) its collection button: save the selection - this post included - instead of unselecting it
        if (collBtn) { toggleSelected(thumb, true); collectSelected(collBtn, e.shiftKey); return; }
        toggleSelected(thumb);
    }, true);

    // (3.28.3, Fable FC2) The ticked posts in page order - also those on pages
    // that infinite scroll tidied away (they're put back first)
    function selectedThumbs() {
        if (selected.size && unparkPages) unparkPages(f => Array.from(f.querySelectorAll('span.thumb')).some(t => selected.has(t)));
        return allThumbs().filter(t => selected.has(t));
    }

    // (3.19) A thumbnail button on a ticked post = for every ticked post
    function groupAction(btn, target) {
        const list = selectedThumbs(); // page order
        const ids = list.map(t => thumbPostId(t)).filter(Boolean);
        const n = ids.length, posts = n + ' post' + (n === 1 ? '' : 's');
        if (btn.classList.contains('s34-tdl')) { batchDownload(list); return; }
        if (btn.classList.contains('s34-fav-btn')) { groupFavourite(list, btn); return; }
        const pick = btn.classList.contains('s34-tseen') ? btn : target.closest('[data-m]');
        if (!pick) return;
        if (pick === btn || pick.dataset.m === 'viewed') {
            const on = pick === btn ? btn.dataset.seen !== 'true' : !pick.classList.contains('s34-on');
            const before = ids.map(id => [id, isSeen(id, CONFIG.trackDownloads && isDownloaded(id))]);
            ids.forEach(id => setThumbViewed(id, on));
            showDownloadedState(list);
            showToast(on ? `Marked ${posts} as viewed.` : `${posts} no longer marked as viewed.`, 'Undo', () => {
                before.forEach(([id, was]) => setThumbViewed(id, was));
                showDownloadedState(list);
            });
        } else if (pick.dataset.m === 'dl') {
            const on = !pick.classList.contains('s34-on');
            if (on) markDownloadedOnly(ids); else unmarkDownloaded(ids);
            showDownloadedState(list);
            if (typeof updateDownloadsCount === 'function') updateDownloadsCount();
            showToast(on ? `Marked ${posts} as downloaded – nothing was downloaded.` : `${posts} no longer marked as downloaded.`);
        }
    }

    // ♥ for the selection: favourites the ones that aren't yet (Undo takes them
    // out again). All of them already favourites: ♥ twice unfavourites them
    // (opts.addOnly, the bar on someone else's favourites: it never takes any out).
    async function groupFavourite(list, btn, opts = {}) {
        const ids = list.map(t => thumbPostId(t));
        const add = ids.filter(id => id && !isFav(id));
        if (!add.length && opts.addOnly) {
            showToast(ids.length === 1 ? 'Already in your favourites ♥' : `All ${ids.length} are in your favourites already ♥`);
            return;
        }
        if (!add.length) {
            if (!btn.classList.contains('s34-armed')) {
                btn.classList.add('s34-armed');
                showToast(`All ${ids.length} are favourites – click ♥ again to unfavourite them.`, null, null, 4000);
                setTimeout(() => btn.classList.remove('s34-armed'), 4000);
                return;
            }
            btn.classList.remove('s34-armed');
            batchUnfavourite(list, { keep: true });
            return;
        }
        batchRunning = true;
        batchStop = false;
        const done = [];
        for (let i = 0; i < add.length && !batchStop; i++) {
            batchStatus = `Favouriting ${i + 1} / ${add.length}…`;
            renderBatchBar();
            const heart = (list[ids.indexOf(add[i])] || document).querySelector('.s34-fav-btn');
            setBusy(heart, true);
            const ok = await addFavourite(add[i], { quiet: true, kind: 'batch' });
            setBusy(heart, false);
            if (!ok) break;
            showFavState(add[i], true);
            done.push(add[i]);
        }
        batchRunning = false;
        batchStatus = '';
        renderBatchBar();
        if (!done.length) return;
        const p = n => n + ' post' + (n === 1 ? '' : 's');
        showToast(`Added ${p(done.length)} to your favourites ♥` + (ids.length > add.length ? ` (${ids.length - add.length} already were)` : ''), 'Undo', async () => {
            let back = 0;
            for (const id of done) {
                if (!(await removeFavourite(id, { kind: 'batch' }))) break;
                showFavState(id, false);
                back++;
            }
            showToast(`${p(back)} taken out of your favourites again.`);
        }, 15000);
    }
    // the selected posts, in page order, ready for a collection
    function selectedPosts() {
        return selectedThumbs().map(t => {
            const img = t.querySelector('img');
            return { id: thumbPostId(t), thumb: img ? img.getAttribute('src') : '', tags: img ? thumbTags(img).trim() : '' };
        });
    }
    function collectSelected(anchor, forceMenu) {
        const posts = selectedPosts();
        if (posts.length) openCollectMenu(anchor, posts, { menu: !!forceMenu });
    }

    function renderBatchBar() {
        let bar = document.querySelector('.s34-batch');
        if (!selectMode && !batchRunning) {
            if (bar) bar.remove();
            return;
        }
        if (!bar) {
            bar = document.createElement('div');
            bar.className = 's34-batch';
            bar.addEventListener('click', e => {
                const act = e.target.closest('[data-act]');
                if (!act) return;
                const a = act.dataset.act;
                if (a === 'every') {
                    if (unparkPages) unparkPages(); // (3.28.3) also the tidied-away pages
                    allThumbs().filter(t => t.offsetParent !== null).forEach(t => toggleSelected(t, true));
                } else if (a === 'unfav') {
                    // two clicks, so a slip can't unfavourite a whole page
                    if (!act.classList.contains('s34-armed')) {
                        act.classList.add('s34-armed');
                        act.textContent = `Click again to unfavourite ${selected.size}`;
                        setTimeout(() => { if (act.isConnected) renderBatchBar(); }, 4000);
                        return;
                    }
                    const list = selectedThumbs();
                    if (list.length) batchUnfavourite(list);
                } else if (a === 'fav') {
                    const list = selectedThumbs();
                    if (list.length) groupFavourite(list, act, { addOnly: true });
                } else if (a === 'all') {
                    if (unparkPages) unparkPages(); // (3.28.3) also the tidied-away pages
                    allThumbs().filter(t => t.offsetParent !== null && !t.classList.contains('s34-was-downloaded'))
                        .forEach(t => toggleSelected(t, true));
                } else if (a === 'none') {
                    Array.from(selected).forEach(t => toggleSelected(t, false));
                } else if (a === 'go') {
                    const list = selectedThumbs(); // page order
                    if (list.length) batchDownload(list);
                } else if (a === 'collect') {
                    collectSelected(act, e.shiftKey);   // (3.16.2: follows the collection rules; Shift = always the list)
                } else if (a === 'stop') {
                    batchStop = true;
                } else if (a === 'done') {
                    setSelectMode(false);
                }
            });
            document.body.appendChild(bar);
        }
        const n = selected.size;
        const favPage = onOwnFavourites();
        const othersFavs = !favPage && onOthersFavourites(); // (3.27.3)
        bar.innerHTML = batchRunning
            ? `<span class="s34-batch-status"></span>
               <button type="button" data-act="stop">Stop</button>`
            : `<span class="s34-batch-status"><b>${n}</b> selected</span>
               ${favPage || othersFavs ? '<button type="button" data-act="every" title="Select every loaded post">Select all</button>' : ''}
               <button type="button" data-act="all" title="Select every loaded post you haven't downloaded yet">Select all new</button>
               <button type="button" data-act="none">Clear</button>
               <button type="button" data-act="collect" ${n ? '' : 'disabled'} title="Save the selected posts in a collection" class="s34-batch-icon">${FOLDER_SVG} Add to collection</button>
               ${favPage ? `<button type="button" data-act="unfav" ${n ? '' : 'disabled'} title="Take the selected posts out of your favourites">♥ Unfavourite</button>` : ''}
               ${othersFavs && CONFIG.favButtons ? `<button type="button" data-act="fav" ${n ? '' : 'disabled'} title="Add the selected posts to your own favourites">♥ Favourite</button>` : ''}
               <button type="button" data-act="go" class="s34-batch-go" ${n ? '' : 'disabled'}>⬇ Download ${n || ''}</button>
               <button type="button" data-act="done" title="Leave select mode">✕</button>`;
        if (batchRunning) bar.querySelector('.s34-batch-status').textContent = batchStatus;
    }

    async function downloadThumb(thumb, kind = 'batch') {
        const a = thumb.querySelector('a[href]');
        if (!a) return false;
        const doc = await fetchPostDoc(a.href, kind);
        if (!doc) return false;
        const media = await getPostMedia(a.href, kind);
        const url = media && (media.video || media.image);
        if (!url) return false;
        const g = readPostTags(doc);
        const names = k => (g[k] || []).map(x => x.tag);
        const tags = {
            copyright: names('copyright'),
            character: names('character'),
            artist: names('artist')
        };
        const filename = buildFilename(url, tags, readPostSize(doc), postIdFrom(a.href));
        const ok = await saveUrlAs(url, filename, a.href, { artist: (tags.artist || [])[0] });
        const img = thumb.querySelector('img');
        if (ok) rememberDownload(thumbPostId(thumb), { thumb: img ? img.getAttribute('src') : '', tags });
        return ok;
    }

    // ---- Download panel: one floating card for batch & collection downloads ----
    // "12 / 40", a progress bar, Pause / Resume and Cancel. Pause waits for the
    // file that's loading right now, then holds. onCancel: also stop the caller.
    function openDownloadPanel(total, title, onCancel) {
        const old = document.querySelector('.s34-dlp');
        if (old) old.remove();
        const el = document.createElement('div');
        el.className = 's34-dlp';
        el.setAttribute('role', 'status');
        el.innerHTML = `
            <div class="s34-dlp-head"><b></b><span class="s34-dlp-count"></span></div>
            <div class="s34-dlp-bar"><i></i></div>
            <div class="s34-dlp-text"></div>
            <div class="s34-dlp-btns">
                <button type="button" data-a="pause">Pause</button>
                <button type="button" data-a="cancel">Cancel</button>
            </div>`;
        el.querySelector('b').textContent = title;
        const st = { paused: false, stopped: false, done: 0, ok: 0, failed: 0 };
        const pauseBtn = el.querySelector('[data-a="pause"]');
        const draw = text => {
            el.querySelector('.s34-dlp-count').textContent = st.done + ' / ' + total;
            el.querySelector('.s34-dlp-bar i').style.width = (total ? Math.round(st.done / total * 100) : 0) + '%';
            if (text != null) el.querySelector('.s34-dlp-text').textContent = text;
            el.classList.toggle('s34-dlp-paused', st.paused);
            pauseBtn.textContent = st.paused ? 'Resume' : 'Pause';
        };
        el.addEventListener('click', e => {
            const a = e.target.closest('[data-a]');
            if (!a) return;
            if (a.dataset.a === 'pause') { st.paused = !st.paused; draw(st.paused ? 'Paused – the current file still finishes.' : 'Going on…'); }
            else if (a.dataset.a === 'cancel') { st.stopped = true; st.paused = false; draw('Cancelling…'); if (onCancel) onCancel(); }
            else if (a.dataset.a === 'close') el.remove();
        });
        document.body.appendChild(el);
        draw('Starting…');
        return {
            get stopped() { return st.stopped; },
            stop() { st.stopped = true; },
            status(text) { draw(text); },
            item(ok) { st.done++; if (ok) st.ok++; else st.failed++; draw(); },
            async waitWhilePaused() { while (st.paused && !st.stopped) await pause(400); },
            finish(stopped) {
                st.paused = false;
                const sum = st.ok + ' saved' + (st.failed ? ', ' + st.failed + ' failed' : '') + (stopped ? ' – stopped.' : '.');
                draw(sum);
                el.querySelector('b').textContent = stopped ? 'Download stopped' : 'Download finished';
                el.querySelector('.s34-dlp-btns').innerHTML = '<button type="button" data-a="close">Close</button>';
                setTimeout(() => { if (el.isConnected) el.remove(); }, 12000);
                return sum;
            }
        };
    }

    async function batchDownload(list) {
        primeDownloadFolder();   // (3.16.4: the folder question needs the click)
        batchRunning = true;
        batchStop = false;
        let ok = 0, failed = 0;
        const panel = openDownloadPanel(list.length, 'Downloading ' + list.length + ' posts', () => { batchStop = true; renderBatchBar(); });
        for (let i = 0; i < list.length && !batchStop; i++) {
            const thumb = list[i];
            await panel.waitWhilePaused();
            if (batchStop) break;
            batchStatus = `Downloading ${i + 1} / ${list.length}…`;
            panel.status(`Post ${i + 1} of ${list.length}…`);
            renderBatchBar();
            // Cloudflare check open? Wait until it's solved.
            while (cloudflarePaused() && !batchStop) {
                batchStatus = 'Paused – solve the Cloudflare check to continue';
                panel.status(batchStatus);
                renderBatchBar();
                await pause(2000);
            }
            if (batchStop) break;
            let done = await downloadThumb(thumb);
            if (!done && cloudflarePaused()) {   // check came up mid-way: retry once after
                while (cloudflarePaused() && !batchStop) await pause(2000);
                if (!batchStop) done = await downloadThumb(thumb);
            }
            if (done) {
                ok++;
                selected.delete(thumb);
                thumb.classList.remove('s34-selected');
            } else {
                failed++;
            }
            panel.item(done);
            if (i < list.length - 1 && !batchStop) await pause(CONFIG.batchDelay);
        }
        batchRunning = false;
        renderBatchBar();
        panel.finish(batchStop);
        if (failed) showToast(`${failed} download${failed === 1 ? '' : 's'} failed – those posts are still ticked, so you can try again.`, null, null, 10000);
    }

    // ---- Video options: remembered volume, loop, speed ----
    const VIDEO_KEY = 'steamy34_video';

    function getVideoPrefs() {
        let v = {};
        try { v = GM_getValue(VIDEO_KEY, {}) || {}; } catch (e) {}
        return Object.assign({ volume: 1, muted: false, loop: true, rate: 1 }, v);
    }

    function setVideoPrefs(changes) {
        GM_setValue(VIDEO_KEY, Object.assign(getVideoPrefs(), changes));
    }

    // Muting done by the script (sound blocked) must not be remembered
    function autoMute(video) {
        video.dataset.s34AutoMuted = '1';
        video.muted = true;
        setTimeout(() => { delete video.dataset.s34AutoMuted; }, 300);
    }

    function applyVideoPrefs(video) {
        const p = getVideoPrefs();
        video.volume = Math.min(Math.max(p.volume, 0), 1);
        video.muted = !!p.muted;
        video.loop = !!p.loop;
        video.defaultPlaybackRate = p.rate;
        video.playbackRate = p.rate;
        if (video.dataset.s34Prefs) return;
        video.dataset.s34Prefs = '1';
        // (3.28.3, a Fable cleanup) saved once the volume stops moving, not on every step of a drag
        let volTimer = null;
        video.addEventListener('volumechange', () => {
            if (video.dataset.s34AutoMuted) return;
            clearTimeout(volTimer);
            volTimer = setTimeout(() => setVideoPrefs({ volume: video.volume, muted: video.muted }), 400);
        });
        // Some players reset the speed when a new source loads
        video.addEventListener('loadedmetadata', () => {
            video.playbackRate = getVideoPrefs().rate;
        });
    }

    function makeVideoOptions(getVideo) {
        const box = document.createElement('div');
        box.className = 's34-vopts';
        box.innerHTML = `
            <button type="button" class="s34-vopt-loop"></button>
            <label class="s34-vopt-speed">Speed
                <select>${[0.25, 0.5, 0.75, 1, 1.25, 1.5, 2].map(r => `<option value="${r}">${r}×</option>`).join('')}</select>
            </label>`;
        const loopBtn = box.querySelector('.s34-vopt-loop');
        const sel = box.querySelector('select');
        const showLoop = () => {
            const on = getVideoPrefs().loop;
            loopBtn.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12"/><path d="M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/></svg>' +
                (on ? ' Loop: on' : ' Loop: off');
            loopBtn.classList.toggle('s34-on', on);
        };
        loopBtn.addEventListener('click', () => {
            const on = !getVideoPrefs().loop;
            setVideoPrefs({ loop: on });
            const v = getVideo();
            if (v) v.loop = on;
            showLoop();
        });
        sel.value = String(getVideoPrefs().rate);
        sel.addEventListener('change', () => {
            const r = parseFloat(sel.value);
            setVideoPrefs({ rate: r });
            const v = getVideo();
            if (v) { v.defaultPlaybackRate = r; v.playbackRate = r; }
            sel.blur();
        });
        // (Beta 3.9.3) Frame by frame (also , and . keys) and a loop between two points (A–B)
        const tools = document.createElement('div');
        tools.className = 's34-vopt-tools';
        tools.innerHTML = '<button type="button" data-v="back" title="One frame back (,)">⏮</button><button type="button" data-v="fwd" title="One frame on (.)">⏭</button><button type="button" data-v="ab" title="Loop a part: click at the start, click at the end, click again to stop">A–B</button>';
        const ab = { a: null, b: null };
        const abBtn = tools.querySelector('[data-v="ab"]');
        const showAb = () => {
            abBtn.textContent = ab.a == null ? 'A–B' : ab.b == null ? 'A ' + ab.a.toFixed(1) + 's – B?' : 'A–B ' + ab.a.toFixed(1) + '–' + ab.b.toFixed(1) + 's';
            abBtn.classList.toggle('s34-on', ab.a != null);
        };
        const step = dir => { const v = getVideo(); if (!v) return; v.pause(); v.currentTime = Math.max(0, Math.min((v.duration || 1e9), v.currentTime + dir / 30)); };
        tools.addEventListener('click', e => {
            const b = e.target.closest('[data-v]');
            if (!b) return;
            const v = getVideo();
            if (b.dataset.v === 'back') step(-1);
            else if (b.dataset.v === 'fwd') step(1);
            else if (v) {
                if (ab.a == null) ab.a = v.currentTime;
                else if (ab.b == null) { ab.b = Math.max(ab.a + 0.2, v.currentTime); v.currentTime = ab.a; v.play().catch(() => {}); }
                else { ab.a = ab.b = null; }
                showAb();
            }
        });
        const keepLoop = () => { const v = getVideo(); if (v && ab.a != null && ab.b != null && v.currentTime >= ab.b) v.currentTime = ab.a; };
        const onFrameKey = e => {
            if (!box.isConnected || !getVideo() || e.ctrlKey || e.metaKey || e.altKey) return;
            if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
            if (e.key === ',') { e.preventDefault(); step(-1); }
            else if (e.key === '.') { e.preventDefault(); step(1); }
        };
        document.addEventListener('keydown', onFrameKey, true);
        // (Beta 3.11.1) the popup builds new video tools each time it opens - once
        // these are gone, their timer and key listener go too (before, they ran on)
        let wasShown = false;
        const loopTimer = setInterval(() => {
            if (box.isConnected) { wasShown = true; keepLoop(); return; }
            if (!wasShown) return; // (not on the page yet)
            clearInterval(loopTimer);
            document.removeEventListener('keydown', onFrameKey, true);
        }, 100);
        showAb();
        box.appendChild(tools);
        showLoop();
        return box;
    }

    function setupPostVideoOptions() {
        const video = document.querySelector('#gelcomVideoPlayer, #content video');
        if (!video || video.tagName !== 'VIDEO') return;
        applyVideoPrefs(video);
        const slot = getPostSidebarSlot();
        if (slot) slot.appendChild(makeVideoOptions(() => video));
    }

    // ---- Backup: everything steamy34 remembers, in one file ----
    function collectBackupData() {
        return {
            app: 'Steamy34',
            exported: new Date().toISOString(),
            settings: GM_getValue(SETTINGS_KEY, {}),
            history: getStoredList(HISTORY_KEY),
            favTags: getStoredList(FAVTAGS_KEY),
            pinnedFilters: getPins(),
            collections: getCollections(),
            downloadHistory: getDlHistory(),
            downloaded: loadDownloaded(),
            viewed: loadViewed(),
            favs: getFavs(),
            votes: GM_getValue(VOTES_KEY, {}) || {},
            video: getVideoPrefs(),
            autoNext: GM_getValue(AUTO_KEY, {}) || {},
            theater: GM_getValue(THEATER_KEY, false) === true,
            blacklist: readBlocklist(),
            blacklistDates: getBlTimes(),
            blurTags: Array.from(getSoftTags()), // (Beta 3.11.1: "blur instead of hide")
            tagTypes: Object.fromEntries(tagTypes),
            following: getFollowing(),
            savedSearches: getSavedSearches(),
            downloadPictures: getDlThumbs(), // (Beta 3.9: the Downloads window's pictures)
            notViewed: getUnseen(),          // (downloaded posts you switched to "not viewed")
            privateNotes: getAllNotes(),     // (3.18) your notes on posts
            // (3.28.3, Fable FC12) your look-alike answers and muted tags
            lookAlikeAnswers: { user: GM_getValue('steamy34_la_user', {}) || {}, not: GM_getValue('steamy34_la_not', {}) || {} },
            muted: getMutes()
        };
    }
    function exportBackup() {
        const data = collectBackupData();
        const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
        saveBlob(blob, 'steamy34_backup_' + new Date().toISOString().slice(0, 10) + '.json');
        showToast('Backup saved to your downloads.');
    }

    // Reload the page and show a message once it's back (instead of a
    // blocking alert box right before the reload)
    const FLASH_KEY = 's34_flash';
    function reloadWithMessage(text) {
        try { sessionStorage.setItem(FLASH_KEY, text); } catch (e) {}
        location.reload();
    }
    function showFlashMessage() {
        let text = null;
        try { text = sessionStorage.getItem(FLASH_KEY); sessionStorage.removeItem(FLASH_KEY); } catch (e) {}
        if (text) showToast(text, null, null, 8000);
    }

    // The import question: combine (this device keeps its settings) or also take over the settings
    function askImportMode(d, what = 'backup') {
        return new Promise(resolve => {
            const when = d.exported ? new Date(d.exported).toLocaleDateString() : 'an unknown date';
            const overlay = document.createElement('div');
            overlay.className = 's34-overlay s34-confirm-overlay';
            overlay.innerHTML = `
                <div class="s34-confirm" role="dialog" aria-modal="true">
                    <div class="s34-confirm-icon">⇄</div>
                    <div class="s34-confirm-title">Combine this ${what}?</div>
                    <div class="s34-confirm-text">From ${when}. Everything in it – ${what === 'backup' ? 'searches, follows, saved searches, collections, viewed / downloaded marks, favourites and the blacklist' : syncPartsText(d)} – is <b>added</b> to what's here. Nothing here is removed, so you can go back and forth between two devices.</div>
                    ${d.settings ? `<label class="s34-confirm-check"><input type="checkbox"> Also use the ${what}'s settings (look, keys, switches) – otherwise this device keeps its own</label>` : ''}
                    <div class="s34-confirm-foot">
                        <button type="button" class="s34-btn" data-act="no">Cancel</button>
                        <button type="button" class="s34-btn s34-primary" data-act="yes">Combine</button>
                    </div>
                </div>`;
            const check = overlay.querySelector('input[type="checkbox"]');
            const done = v => { document.removeEventListener('keydown', onKey, true); overlay.remove(); resolve(v); };
            const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(null); } };
            overlay.addEventListener('click', e => {
                const act = e.target.closest('[data-act]');
                if (act) done(act.dataset.act === 'yes' ? (check && check.checked ? 'settings' : 'combine') : null);
                else if (e.target === overlay) done(null);
            });
            document.addEventListener('keydown', onKey, true);
            document.body.appendChild(overlay);
            overlay.querySelector('[data-act="yes"]').focus();
        });
    }

    function importBackup() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json,application/json';
        input.addEventListener('change', async () => {
            const file = input.files && input.files[0];
            if (!file) return;
            let d;
            try { d = JSON.parse(await file.text()); } catch (e) { d = null; }
            if (!d || d.app !== 'Steamy34') {
                showToast('That file isn\'t a steamy34 backup – pick the "steamy34_backup_….json" file.', null, null, 9000);
                return;
            }
            // (Beta 3.9) Importing combines: the file is added to what's here, so two
            // devices can be kept in step by going back and forth. Settings stay
            // this device's own - unless you choose to take them over too.
            const choice = await askImportMode(d);
            if (!choice) return;

            mergeBackupData(d, choice);
        });
        input.click();
    }


    // Adds a backup (a file or a sync code) to what's here - nothing is removed.
    // choice: 'combine' or 'settings' (also take over its settings). Reloads the page.
    function mergeBackupData(d, choice, what = 'Backup') {
        const obj = x => (x && typeof x === 'object' && !Array.isArray(x)) ? x : {};
        const arr = x => Array.isArray(x) ? x : [];

        const takeSettings = choice === 'settings';
        if (d.settings && takeSettings) GM_setValue(SETTINGS_KEY, obj(d.settings));
        try {
            const pics = getDlThumbs();
            Object.entries(obj(d.downloadPictures)).forEach(([id, src]) => { if (!pics[id] && typeof src === 'string') pics[id] = src; });
            GM_setValue(DLTHUMBS_KEY, pics);
            GM_setValue(UNSEEN_KEY, Object.assign({}, obj(d.notViewed), getUnseen()));
            // (3.28.3, FC12) look-alike answers: this device's win for the same pair
            const la = obj(d.lookAlikeAnswers);
            if (Object.keys(obj(la.user)).length) GM_setValue('steamy34_la_user', Object.assign({}, obj(la.user), obj(GM_getValue('steamy34_la_user', {}))));
            if (Object.keys(obj(la.not)).length) GM_setValue('steamy34_la_not', Object.assign({}, obj(la.not), obj(GM_getValue('steamy34_la_not', {}))));
            // (3.28.3, FC12) muted tags: the later end wins, ended ones are dropped by getMutes
            const mutes = getMutes();
            Object.entries(obj(d.muted)).forEach(([t, until]) => { if (typeof until === 'number' && until > (mutes[t] || 0)) mutes[t] = until; });
            if (Object.keys(obj(d.muted)).length) GM_setValue(MUTE_KEY, mutes);
        } catch (e) {}
        // (3.18) private notes: the file's notes are added, the same note isn't doubled
        try {
            const notes = getAllNotes();
            Object.entries(obj(d.privateNotes)).forEach(([id, list]) => {
                const mine = Array.isArray(notes[id]) ? notes[id] : [];
                arr(list).forEach(n => {
                    if (!n || typeof n.text !== 'string' || !n.text.trim()) return;
                    const same = mine.some(m => m.text === n.text && Math.abs(notePoint(m).x - notePoint(n).x) < 0.01 && Math.abs(notePoint(m).y - notePoint(n).y) < 0.01);
                    if (!same) { const pt = notePoint(n); mine.push({ x: pt.x, y: pt.y, text: n.text.slice(0, NOTE_MAX), at: +n.at || Date.now() }); }
                });
                if (mine.length) notes[id] = mine;
            });
            GM_setValue(NOTES_KEY, notes);
        } catch (e) {}

        const hist = getStoredList(HISTORY_KEY);
        arr(d.history).forEach(q => { if (typeof q === 'string' && !hist.includes(q)) hist.push(q); });
        GM_setValue(HISTORY_KEY, hist.slice(0, HISTORY_MAX));

        const favTags = getStoredList(FAVTAGS_KEY);
        const favLower = new Set(favTags.map(t => String(t).toLowerCase()));
        arr(d.favTags).forEach(t => {
            if (typeof t === 'string' && t && !favLower.has(t.toLowerCase())) { favTags.push(t); favLower.add(t.toLowerCase()); }
        });
        GM_setValue(FAVTAGS_KEY, favTags);
        // (3.28.3) this device's pins win: only taken over when it has none
        // (pasting the phone's sync code used to wipe the computer's pins)
        if (d.pinnedFilters && !Object.keys(getPins()).length) setPins(obj(d.pinnedFilters));

        // Collections: add the ones you don't have; same name -> posts merged
        // (their note, cover and order come along - this device's win if it has one)
        const colls = getCollections();
        const extras = c => { const x = {}; if (typeof c.note === 'string' && c.note) x.note = c.note.slice(0, 500); if (c.cover) x.cover = c.cover; if (typeof c.sort === 'string') x.sort = c.sort; return x; };
        arr(d.collections).forEach(c => {
            if (!c || !c.name || !Array.isArray(c.posts)) return;
            c.posts.forEach(p => { if (p && typeof p.id === 'number') p.id = String(p.id); }); // ((3.28.3) numbers as text, like here)
            const same = colls.find(x => x.name === c.name);
            if (same) {
                c.posts.forEach(p => { if (p && p.id && !same.posts.some(q => q.id === p.id)) same.posts.push(p); });
                Object.entries(extras(c)).forEach(([k, v]) => { if (same[k] == null || same[k] === '') same[k] = v; });
            } else colls.push(Object.assign({ id: c.id || 'c' + Date.now().toString(36) + colls.length, name: c.name, created: c.created || Date.now(), posts: c.posts.filter(p => p && p.id) }, extras(c)));
        });
        GM_setValue(COLL_KEY, colls);

        const dlHist = getDlHistory();
        const have = new Set(dlHist.map(h => h.id));
        arr(d.downloadHistory).forEach(h => { if (h && h.id && !have.has(h.id)) dlHist.push(h); });
        dlHist.sort((a, b) => (b.time || 0) - (a.time || 0));
        GM_setValue(DLHIST_KEY, dlHist.slice(0, DLHIST_LIMIT));

        GM_setValue(DOWNLOADED_KEY, Object.assign({}, obj(d.downloaded), loadDownloaded()));
        GM_setValue(VIEWED_KEY, Object.assign({}, obj(d.viewed), loadViewed()));
        GM_setValue(FAVS_KEY, Object.assign({}, obj(d.favs), getFavs()));
        GM_setValue(VOTES_KEY, Object.assign({}, obj(d.votes), GM_getValue(VOTES_KEY, {}) || {}));
        // (Beta 3.11.1) video options, the Auto next timer and theater mode are
        // settings too: only taken over when you ticked that box
        if (takeSettings) {
            if (d.video) GM_setValue(VIDEO_KEY, obj(d.video));
            if (d.autoNext) GM_setValue(AUTO_KEY, obj(d.autoNext));
            if (typeof d.theater === 'boolean') GM_setValue(THEATER_KEY, d.theater);
        }
        try {
            GM_setValue(TAGTYPE_KEY, Object.assign({}, obj(d.tagTypes), GM_getValue(TAGTYPE_KEY, {}) || {}));
        } catch (e) {}

        if (Array.isArray(d.blacklist) || Array.isArray(d.blurTags)) { // ((3.19) a sync code may leave it out)
            const bl = readBlocklist();
            const lower = new Set(bl.map(t => t.toLowerCase()));
            arr(d.blacklist).forEach(t => {
                if (typeof t === 'string' && t && !lower.has(t.toLowerCase())) { bl.push(t); lower.add(t.toLowerCase()); }
            });
            writeBlocklist(bl);
            // Restore the real "blacklisted on" dates (writeBlocklist just stamped them "now")
            GM_setValue(BL_TIMES_KEY, Object.assign(getBlTimes(), obj(d.blacklistDates)));
            arr(d.blurTags).forEach(t => { if (typeof t === 'string' && t) setSoftTag(t, true); });
        }

        // Following: add the artists you don't follow yet. Searches from older
        // backups (followed searches, "saved" searches) go into Recent - since
        // Beta 3.6 only artists are followed
        const inArtists = d.following && (Array.isArray(d.following.artists) ? d.following.artists
            : Array.isArray(d.following.tags) ? d.following.tags.filter(t => t && (!t.type || t.type === 'artist')) : null);
        if (inArtists) {
            const fol = getFollowing();
            inArtists.forEach(t => {
                if (t && typeof t.tag === 'string' && t.tag && !isFollowed(t.tag, fol)) {
                    const entry = { tag: t.tag.toLowerCase(), added: t.added || Date.now(), seen: 0, latest: 0, count: 0, more: false };
                    if (t.type === 'character' || t.type === 'copyright') entry.type = t.type; // ((3.20) characters / series)
                    fol.artists.push(entry);
                }
            });
            saveFollowing(fol);
        }
        // Saved searches (Beta 3.7): add the ones you don't have yet
        const savedNow = getSavedSearches();
        arr(d.savedSearches).forEach(s => {
            if (s && typeof s.query === 'string' && normQuery(s.query) && !isSavedSearch(s.query, savedNow)) savedNow.push(Object.assign({}, s, { query: normQuery(s.query), count: 0, more: false }));
        });
        saveSavedSearches(savedNow);
        arr(d.following && d.following.searches).concat(arr(d.saved))
            .map(s => s && typeof s.query === 'string' ? s.query : '').filter(Boolean).reverse().forEach(addToHistory);
        reloadWithMessage(choice === 'settings'
            ? what + ' combined – its settings are used here now, and everything else was added to what you had.'
            : what + ' combined – what was in it was added to what you had. Your settings here stayed as they were.');
    }

    // =====================================================================
    //  SYNC CODE (3.19.x, a Discord wish: "a string of data I swap between
    //  phone and browser"). A backup as text: copy it here, send it to
    //  yourself any way you like, paste it on the other device - it's added
    //  to what's there, like importing a backup. Nothing goes anywhere but
    //  your clipboard. Packed small (deflate + base64url); you pick the parts.
    // =====================================================================
    const SYNC_PREFIX = 'STEAMY34-SYNC:';
    const SYNC_PARTS = [
        // [id, label, keys in the backup, on by default, a short hint]
        ['coll', 'Collections and Watch later', ['collections'], true, ''],
        ['follow', 'Following and saved searches', ['following', 'savedSearches'], true, ''],
        ['search', 'Recent searches, favourite tags, pins', ['history', 'favTags', 'pinnedFilters'], true, ''],
        ['bl', 'Blacklist', ['blacklist', 'blacklistDates', 'blurTags', 'muted'], true, 'with blur tags'],
        ['notes', 'Private notes', ['privateNotes'], true, ''],
        ['marks', 'Viewed / downloaded marks, favourites, votes', ['downloaded', 'viewed', 'notViewed', 'downloadHistory', 'downloadPictures', 'favs', 'votes', 'tagTypes', 'lookAlikeAnswers'], false, 'makes it long'],
        ['settings', 'Settings', ['settings', 'video', 'autoNext', 'theater'], false, 'each device has its own']
    ];
    function syncPartsText(d) {
        const names = SYNC_PARTS.filter(p => p[2].some(k => k in d)).map(p => p[1].toLowerCase());
        return names.length ? names.join(', ') : 'nothing';
    }
    function bytesToB64url(u8) {
        let s = '';
        for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
        return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }
    function b64urlToBytes(t) {
        t = t.replace(/-/g, '+').replace(/_/g, '/');
        while (t.length % 4) t += '=';
        const s = atob(t), u = new Uint8Array(s.length);
        for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
        return u;
    }
    async function packStream(bytes, Kind) {
        return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new Kind('deflate'))).arrayBuffer());
    }
    // STEAMY34-SYNC:1:<deflated, base64url>  (0 = not packed, when the browser can't)
    async function makeSyncCode(parts) {
        const all = collectBackupData();
        const d = { app: 'Steamy34', exported: all.exported, sync: 1 };
        SYNC_PARTS.forEach(p => { if (parts.includes(p[0])) p[2].forEach(k => { d[k] = all[k]; }); });
        const bytes = new TextEncoder().encode(JSON.stringify(d));
        if (typeof CompressionStream === 'function') {
            try { return SYNC_PREFIX + '1:' + bytesToB64url(await packStream(bytes, CompressionStream)); } catch (e) {}
        }
        return SYNC_PREFIX + '0:' + bytesToB64url(bytes);
    }
    // (spaces / line breaks a chat app put in are fine)
    async function readSyncCode(text) {
        const m = /STEAMY34-SYNC:([01]):([A-Za-z0-9_\-\s]+)/.exec(String(text || ''));
        if (!m) throw new Error('That isn\'t a steamy34 sync code – it starts with "STEAMY34-SYNC:".');
        let u;
        try { u = b64urlToBytes(m[2].replace(/\s+/g, '')); } catch (e) { throw new Error('The code is broken – copy it again, all of it.'); }
        if (m[1] === '1') {
            if (typeof DecompressionStream !== 'function') throw new Error('This browser can\'t unpack the code – update it, or use Export / Import backup.');
            try { u = await packStream(u, DecompressionStream); } catch (e) { throw new Error('The code is cut off or broken – copy it again, all of it.'); }
        }
        let d = null;
        try { d = JSON.parse(new TextDecoder().decode(u)); } catch (e) {}
        if (!d || d.app !== 'Steamy34') throw new Error('The code is cut off or broken – copy it again, all of it.');
        return d;
    }
    const SYNC_PICK_KEY = 'steamy34_sync_parts';
    function syncSize(n) { return n < 1024 ? n + ' characters' : (n / 1024).toFixed(n < 10240 ? 1 : 0) + ' KB'; }

    function openSyncCopy() {
        if (document.querySelector('.s34-sync-overlay')) return;
        let picked = null;
        try { picked = GM_getValue(SYNC_PICK_KEY, null); } catch (e) {}
        if (!Array.isArray(picked)) picked = SYNC_PARTS.filter(p => p[3]).map(p => p[0]);
        const overlay = document.createElement('div');
        overlay.className = 's34-overlay s34-confirm-overlay s34-sync-overlay';
        overlay.innerHTML = `
            <div class="s34-confirm s34-sync" role="dialog" aria-modal="true" aria-label="Copy a sync code">
                <div class="s34-sync-head"><div class="s34-confirm-icon">⇄</div><div class="s34-confirm-title">Copy a sync code</div></div>
                <div class="s34-confirm-text">Your steamy34 stuff as one line of text. Send it to yourself, then on the other device: Settings → Privacy &amp; data → <b>Paste sync code</b>. It's added there – nothing is removed.</div>
                <div class="s34-sync-label">What goes in</div>
                <div class="s34-sync-parts">${SYNC_PARTS.map(p => `<label class="s34-sync-part"><input type="checkbox" value="${p[0]}"${picked.includes(p[0]) ? ' checked' : ''}><span class="s34-sync-name">${escapeHtml(p[1])}</span>${p[4] ? `<span class="s34-sync-hint">${escapeHtml(p[4])}</span>` : ''}</label>`).join('')}</div>
                <div class="s34-sync-size" role="status"></div>
                <div class="s34-confirm-foot">
                    <button type="button" class="s34-btn" data-act="no">Close</button>
                    <button type="button" class="s34-btn s34-primary" data-act="copy">Copy code</button>
                </div>
            </div>`;
        const sizeEl = overlay.querySelector('.s34-sync-size');
        const copyBtn = overlay.querySelector('[data-act="copy"]');
        let code = '', turn = 0;
        const parts = () => Array.from(overlay.querySelectorAll('.s34-sync-parts input:checked')).map(i => i.value);
        async function update() {
            const mine = ++turn, list = parts();
            copyBtn.disabled = !list.length;
            if (!list.length) { code = ''; sizeEl.textContent = 'Pick at least one part.'; return; }
            sizeEl.textContent = 'Packing…';
            const c = await makeSyncCode(list);
            if (mine !== turn) return;
            code = c;
            sizeEl.textContent = 'About ' + syncSize(c.length) + (c.length > 60000 ? ' – long: chat apps may cut it. A note or an e-mail to yourself works.' : ' · it only goes to your clipboard');
            sizeEl.classList.toggle('s34-sync-long', c.length > 60000);
        }
        const done = () => { document.removeEventListener('keydown', onKey, true); overlay.remove(); };
        const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(); } };
        overlay.addEventListener('change', e => {
            if (!e.target.closest('.s34-sync-parts')) return;
            try { GM_setValue(SYNC_PICK_KEY, parts()); } catch (x) {}
            update();
        });
        overlay.addEventListener('click', async e => {
            const act = e.target.closest('[data-act]');
            if (!act) { if (e.target === overlay) done(); return; }
            if (act.dataset.act === 'no') { done(); return; }
            if (!code) await update();
            if (!code) return;
            copyText(code).then(ok => {
                if (!ok) { showToast('Copying didn\'t work here – try again, or use Export backup.'); return; }
                done();
                showToast(`Sync code copied (${syncSize(code.length)}) – paste it on your other device: Settings → Privacy & data → Paste sync code.`, null, null, 9000);
            });
        });
        document.addEventListener('keydown', onKey, true);
        document.body.appendChild(overlay);
        update();
        copyBtn.focus();
    }

    function openSyncPaste() {
        if (document.querySelector('.s34-sync-overlay')) return;
        const overlay = document.createElement('div');
        overlay.className = 's34-overlay s34-confirm-overlay s34-sync-overlay';
        overlay.innerHTML = `
            <div class="s34-confirm s34-sync" role="dialog" aria-modal="true" aria-label="Paste a sync code">
                <div class="s34-sync-head"><div class="s34-confirm-icon">⇄</div><div class="s34-confirm-title">Paste a sync code</div></div>
                <div class="s34-confirm-text">The code from your other device (Settings → Privacy &amp; data → Copy sync code). What's in it is <b>added</b> here – nothing is removed.</div>
                <textarea class="s34-sync-input" rows="4" spellcheck="false" placeholder="STEAMY34-SYNC:…" aria-label="Sync code"></textarea>
                <div class="s34-sync-size" role="status"></div>
                <div class="s34-confirm-foot">
                    <button type="button" class="s34-btn" data-act="no">Cancel</button>
                    <button type="button" class="s34-btn s34-primary" data-act="go">Combine</button>
                </div>
            </div>`;
        const ta = overlay.querySelector('textarea'), msg = overlay.querySelector('.s34-sync-size');
        const done = () => { document.removeEventListener('keydown', onKey, true); overlay.remove(); };
        const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(); } };
        overlay.addEventListener('click', async e => {
            const act = e.target.closest('[data-act]');
            if (!act) { if (e.target === overlay) done(); return; }
            if (act.dataset.act === 'no') { done(); return; }
            let d;
            try { d = await readSyncCode(ta.value); }
            catch (err) { msg.textContent = err.message; msg.classList.add('s34-sync-long'); ta.focus(); return; }
            done();
            const choice = await askImportMode(d, 'sync code');
            if (choice) mergeBackupData(d, choice, 'Sync code');
        });
        document.addEventListener('keydown', onKey, true);
        document.body.appendChild(overlay);
        ta.focus();
    }

    // ---- Settings: "Privacy & your data" - what is stored, and removing it ----
    // [key, label, what it is, empty value]
    const STORED_DATA = [
        ['steamy34_settings', 'Settings', 'Your choices in this menu and the sidebar switches', {}],
        ['steamy34_following', 'Following', 'Artists you follow, and the newest post you\'ve seen from each', {}],
        ['steamy34_history', 'Recent searches', 'Your last searches', []],
        ['steamy34_api', 'Your rule34 API key', 'Only if you added one (Settings → API key) – sent to rule34\'s own API only, never in a backup', {}],
        ['steamy34_saved_searches', 'Saved searches', 'Searches you saved with the disk button, and the newest post seen in each', []],
        ['steamy34_resume', 'Where you left off', 'The page you were on per search, for "Continue at page N" (kept 24 hours)', {}],
        ['steamy34_favtags', 'Favourite tags', 'Tags in the ★ Favourite tags area', []],
        ['steamy34_pinned', 'Pinned filters', 'Search filters kept for every new search', {}],
        ['steamy34_downloaded', 'Downloaded posts', 'Post numbers you downloaded (for the ⬇ mark)', {}],
        ['steamy34_dlhistory', 'Download tags', 'Artist / character / series of each download (for Stats)', []],
        ['steamy34_collections', 'Collections', 'Your own folders of saved posts', []],
        ['steamy34_viewed', 'Viewed posts', 'Post numbers you opened (for the eye mark)', {}],
        ['steamy34_favs', 'Favourite marks', 'Posts you added to favourites (the ♥ stays filled)', {}],
        ['steamy34_favindex', 'Your favourites list', 'Post numbers, tags and thumbnail addresses of your favourites, so you can search and shuffle them – read again from rule34 when needed, never in a backup', {}],
        ['steamy34_votes', 'Votes', 'Posts you voted for (the ▲ stays green)', {}],
        ['steamy34_notes', 'Private notes', 'Your own notes on posts (the ✎ boxes on the picture) – only kept here and in your backup', {}],
        ['steamy34_bl_full', 'Full blacklist', 'Your whole blacklist – also the tags that don\'t fit into rule34\'s own list (its cookie holds about 4,000 characters)', []],
        ['steamy34_bl_account', 'Your account\'s blacklist', 'What your account\'s blacklist held the last time Options was open – for the "not on your account yet" marks', {}],
        ['steamy34_bltimes', 'Blacklist dates', 'When you blacklisted each tag', {}],
        ['steamy34_collfav_failed', 'Collections → favourites pause', 'When adding collection posts to your favourites last failed (it waits a few hours before trying again)', 0],
        ['steamy34_bl_soft', 'Blurred blacklist tags', 'Blacklisted tags whose posts are blurred with a Show button instead of hidden', []],
        ['steamy34_video', 'Video options', 'Volume, mute, loop and speed', {}],
        ['steamy34_auto', 'Auto next timer', 'Seconds per post for "Auto next"', {}],
        ['steamy34_theater', 'Theater mode', 'Whether the popup opens without its sidebar', false],
        ['steamy34_tagtypes', 'Tag types', 'Which tags are artists / characters / … (makes tag bars faster)', {}],
        ['steamy34_mediahosts', 'Media servers', 'Which file servers worked (faster previews)', {}],
        ['steamy34_cf_last', 'Last Cloudflare check', 'When the last check came and what steamy34 was loading just before (for bug reports)', {}],
        ['steamy34_lastsearch', 'Last search', 'The search you came from (for the + buttons)', ''],
        ['steamy34_dlfolder', 'Download folder', 'The name of the folder you picked for downloads (the browser keeps the access to it)', ''],
        ['steamy34_fw_pins', 'Following window pins', 'Score / Size / Sort you pinned in the Following window, per artist, character or series (apart from the posts page pins)', {}],
        ['steamy34_dateids', 'Search by date', 'The first post of each month you searched by date (found once, then remembered)', {}],
        ['steamy34_dateprobes', 'Search by date: lookups', 'Upload dates of the posts looked up for it - they make the next date search quicker', []],
        ['steamy34_sync_parts', 'Sync code choice', 'Which parts you put into a sync code last time', null],
        ['steamy34_sbmenu_open', 'Small preferences', 'Whether lists are folded, sort order, which tips / news / guides you\'ve seen, whether an ad blocker was found', null],
        // (3.28.3, Fable FC12) the rest of what steamy34 keeps
        ['steamy34_muted', 'Muted tags', 'Tags you muted for 24 hours or 7 days', {}],
        ['steamy34_la_user', 'Look-alike answers', 'Your "Same picture / Version / Not alike" answers', {}],
        ['steamy34_la_not', 'Look-alike "not the same"', 'Pairs you said aren\'t the same picture', {}],
        ['steamy34_lookalikes', 'Look-alike fingerprints', 'A small fingerprint of each picture, to find look-alikes', {}],
        ['steamy34_la_thumbs', 'Look-alike thumbnails', 'Thumbnail addresses of posts with a fingerprint', {}],
        ['steamy34_la_detail', 'Look-alike second look', 'A finer colour grid per post, to tell variants apart', {}],
        ['steamy34_la_vd', 'Look-alike measurements', 'How different each pair measured', {}],
        ['steamy34_videoinfo', 'Video lengths', 'The length of each video read so far (for ▶ VID 0:42)', {}],
        ['steamy34_videodetail', 'Video frames', 'Fingerprints of a few frames per video (look-alikes for videos)', {}],
        ['steamy34_dlthumbs', 'Download pictures', 'The thumbnail of each download (for the Downloads window)', {}],
        ['steamy34_unseen', 'Downloaded but not viewed', 'Downloaded posts whose eye you switched off', {}],
        ['steamy34_pool_covers', 'Pool covers', 'The first post of each pool (for the pool cards)', {}],
        ['steamy34_icame', 'iCame', 'Posts you clicked iCame on', {}],
        ['steamy34_user_id', 'Your rule34 user number', 'To find your own favourites and profile', null],
        ['steamy34_posts_row', 'Posts menu row', 'rule34\'s Posts menu as last seen (holds a link with your user number)', null],
        ['steamy34_coll_last', 'Last collection', 'The collection you used last', null],
        ['steamy34_collsync_last', 'Collections sync: last check', 'When your favourites list was last read', null],
        ['steamy34_unmarked', 'Marks taken off', 'Marks you took off in the last 3 minutes (so other tabs don\'t bring them back)', {}],
        ['steamy34_follow_claim', 'Following check running', 'Which tab is checking Following now (10 minutes at most)', null],
        ['steamy34_blsort', null, null, null]
    ];
    // Everything that's shown together as "Small preferences"
    const SMALL_PREF_KEYS = ['steamy34_sbmenu_open', 'steamy34_sb_panel', 'steamy34_fw_big', 'steamy34_sfw', 'steamy34_first_seen', 'steamy34_rate_asked', 'steamy34_sitecheck_warned', 'steamy34_blsort', 'steamy34_adblock_seen',
        'steamy34_tips_seen', 'steamy34_changelog_seen', 'steamy34_mobile_seen', 'steamy34_marks_rev', 'steamy34_welcome_seen', 'steamy34_hints_seen', 'steamy34_vserver_applied',
        'steamy34_cf_explained', 'steamy34_cmp_following', 'steamy34_collsync_asked', 'steamy34_feed_hint', 'steamy34_feed_sound', 'steamy34_feedback_asked',
        'steamy34_more_sites', 'steamy34_notes_hidden', 'steamy34_settings_tab', 'steamy34_stripzoom', 'steamy34_saved', 'steamy34_bl_unknown'];

    function storedCount(v) {
        if (Array.isArray(v)) return v.length;
        if (v && typeof v === 'object') return Object.keys(v).length;
        return v === '' || v == null ? 0 : 1;
    }

    function storedSize(v) {
        try { return JSON.stringify(v === undefined ? null : v).length; } catch (e) { return 0; }
    }

    function formatSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        return (bytes / 1024).toFixed(bytes < 10240 ? 1 : 0) + ' KB';
    }

    function deleteStored(key, empty) {
        if (typeof GM_deleteValue === 'function') GM_deleteValue(key);
        else GM_setValue(key, empty);
    }

    function buildPrivacySection() {
        const wrap = document.createElement('div');
        wrap.className = 's34-privacy';
        wrap.innerHTML = `
            <div class="s34-privacy-hero">
                <div class="s34-privacy-icon">${LOCK_SVG}</div>
                <div>
                    <b>No data is collected.</b>
                    steamy34 has no tracking, no analytics and no server of its own. Everything it
                    remembers is stored <b>only on this computer</b>, inside your browser's Tampermonkey
                    storage – nothing is uploaded or shared.
                </div>
            </div>
            <div class="s34-privacy-note">
                The script only talks to rule34.xxx itself (loading pages, pictures and tag
                suggestions – just like browsing), and only sends something to your account when you
                use ♥ Favourite or ▲ Vote. Your blacklist is kept here in full and, as far as it fits,
                in rule34's own cookie; your account gets a copy when you save it in Options. steamy34 also
                sets a few of rule34's own preferences the way its Options page does (theme, video server,
                its suggestion list) – see Settings.
            </div>
            <div class="s34-privacy-head">
                <span>Stored on this computer</span>
                <span class="s34-privacy-total"></span>
            </div>
            <div class="s34-privacy-list"></div>
            <div class="s34-privacy-actions">
                <button type="button" class="s34-btn" data-pv="export">⬇ Export a backup first</button>
                <button type="button" class="s34-btn s34-danger" data-pv="all">Delete all steamy34 data</button>
            </div>
            <div class="s34-privacy-note">
                Other ways to remove everything: uninstalling steamy34 in Tampermonkey deletes all of it,
                or open the Tampermonkey dashboard → steamy34 → <i>Storage</i> tab.
                Downloaded files are normal files in your downloads folder – steamy34 never touches them.
            </div>`;

        const list = wrap.querySelector('.s34-privacy-list');

        function render() {
            list.replaceChildren();
            let total = 0;
            STORED_DATA.forEach(([key, label, what, empty]) => {
                if (!label) return;
                let v;
                try { v = GM_getValue(key, undefined); } catch (e) { v = undefined; }
                // The small preferences row covers several keys
                const keys = key === 'steamy34_sbmenu_open' ? SMALL_PREF_KEYS : [key];
                const size = keys.reduce((s, k) => {
                    let x; try { x = GM_getValue(k, undefined); } catch (e) {}
                    return s + (x === undefined ? 0 : storedSize(x));
                }, 0);
                total += size;
                const count = ['steamy34_sbmenu_open', 'steamy34_video', 'steamy34_settings', 'steamy34_lastsearch'].includes(key)
                    ? null : key === 'steamy34_api' ? null : key === 'steamy34_favindex' ? (v && Array.isArray(v.posts) ? v.posts.length : 0) : key === 'steamy34_bl_account' ? (v && Array.isArray(v.tags) ? v.tags.length : 0) : storedCount(v);

                const row = document.createElement('div');
                row.className = 's34-privacy-row' + (size ? '' : ' s34-privacy-empty');
                const info = document.createElement('div');
                info.className = 's34-privacy-info';
                const name = document.createElement('div');
                name.className = 's34-privacy-name';
                name.textContent = label;
                const sub = document.createElement('div');
                sub.className = 's34-privacy-what';
                sub.textContent = what;
                info.append(name, sub);
                const amount = document.createElement('div');
                amount.className = 's34-privacy-amount';
                amount.textContent = !size ? 'empty' : (count != null ? count + ' · ' : '') + formatSize(size);
                const clear = document.createElement('button');
                clear.type = 'button';
                clear.className = 's34-privacy-clear';
                clear.textContent = 'Clear';
                clear.disabled = !size;
                clear.title = 'Delete this from your computer';
                clear.addEventListener('click', () => {
                    const extra = key === 'steamy34_settings' ? '\n\nAll settings go back to their defaults (after a reload).' : '';
                    if (!confirm(`Delete "${label}" from this computer? This can't be undone.${extra}`)) return;
                    keys.forEach(k => deleteStored(k, k === key ? empty : null));
                    // Forget the copies this page still holds in memory
                    if (key === 'steamy34_downloaded') downloaded = null;
                    if (key === 'steamy34_viewed') viewed = null;
                    if (key === 'steamy34_tagtypes') tagTypes.clear();
                    if (key === 'steamy34_downloaded' || key === 'steamy34_viewed') showDownloadedState();
                    if (key === 'steamy34_notes') { try { markNoteThumbs(); if (activeNotes) activeNotes.refresh(); } catch (e) {} }
                    render();
                    showToast(`Deleted: ${label}.`);
                });
                row.append(info, amount, clear);
                list.appendChild(row);
            });
            wrap.querySelector('.s34-privacy-total').textContent = 'Total ' + formatSize(total);
        }

        wrap.addEventListener('click', e => {
            const act = e.target.closest('[data-pv]');
            if (!act) return;
            if (act.dataset.pv === 'export') exportBackup();
            else if (act.dataset.pv === 'all') {
                if (!confirm('Delete ALL steamy34 data from this computer?\n\nSettings, saved & recent searches, favourite tags, ' +
                             'downloaded / viewed marks and everything else listed here will be gone. This can\'t be undone.\n\n' +
                             'Your blacklist (kept by rule34.xxx) and your downloaded files are not touched.')) return;
                const keys = typeof GM_listValues === 'function'
                    ? GM_listValues()
                    : STORED_DATA.map(d => d[0]);
                keys.forEach(k => {
                    const def = STORED_DATA.find(d => d[0] === k);
                    deleteStored(k, def ? def[3] : null);
                });
                reloadWithMessage('All steamy34 data was deleted from this device.');
            }
        });

        render();
        return wrap;
    }

