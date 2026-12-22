    // =====================================================================
    //  4c. TAG MENU (3.19, #11)
    //  Right click on any tag - the bubbles on thumbnails and
    //  in the popup, and the tag list on rule34's pages - opens a menu with
    //  everything you can do with it. Settings → Tags can make a normal
    //  click open it too. Shift + right click: the browser's own menu.
    // =====================================================================

    const TM_ICONS = {
        search: '<path d="M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13z"/><path d="M15.5 15.5L20 20"/>',
        add: '<path d="M12 5v14M5 12h14"/>',
        minus: '<path d="M5 12h14"/>',
        tab: '<path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
        bell: '<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
        star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z"/>',
        block: '<circle cx="12" cy="12" r="8"/><path d="M6.5 17.5l11-11"/>',
        clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
        blur: '<circle cx="12" cy="12" r="8" stroke-dasharray="2.2 2.6"/><circle cx="12" cy="12" r="3"/>',
        copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
        wiki: '<path d="M5 4.5h9a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h9"/>',
        edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'
    };
    const tmIcon = k => '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + TM_ICONS[k] + '</svg>';

    // The tag (and its type) behind an element, or null
    function tagMenuTarget(el) {
        if (!el || !el.closest) return null;
        const name = el.closest('.s34-chip-name');
        if (name) {
            const chip = name.closest('.s34-chip');
            let tag = '';
            try { tag = new URL(name.href, location.href).searchParams.get('tags') || ''; } catch (e) {}
            if (!tag) tag = name.textContent.trim().replace(/\s+/g, '_');
            const type = chip && (/(?:^|\s)s34-chip-(artist|character|copyright|general|metadata|meta)(?:\s|$)/.exec(chip.className) || [])[1];
            return tag ? { tag, type: type || 'general', anchor: name } : null;
        }
        const link = el.closest('#tag-sidebar li[class*="tag-type-"] a[href*="tags="]');
        if (link && !link.matches('.r34-block-btn, .r34-add-btn, .r34-follow-btn')) {
            const row = link.closest('li');
            const tag = getTagFromRow(row);
            const type = (/tag-type-([a-z]+)/.exec(row.className) || [])[1];
            return tag ? { tag, type: type || 'general', anchor: link } : null;
        }
        return null;
    }

    function tagListUrl(tag) { return 'index.php?page=post&s=list&tags=' + encodeURIComponent(tag); }

    // (3.19) "Edit the post's tags" - rule34's own edit form (it has its own quick
    // check, so you send it yourself). On the post page it opens right there with the
    // tag selected; from the popup / a thumbnail the post opens in a new tab, form open.
    const EDIT_HASH = '#s34-edit-tags=';
    // (s34EditFromLink: in 11-helpers - the post page reads it before this part runs)
    function tagPostUrl(anchor) {
        if (anchor.closest('.s34-pv-overlay')) return popupState ? popupState.postUrl : '';
        const thumb = anchor.closest('span.thumb');
        if (thumb) { const a = thumb.querySelector('a[href*="s=view"]'); return a ? a.href : ''; }
        if (isPostView && anchor.closest('#tag-sidebar')) return location.href;
        return '';
    }
    function openPostEditForm(tag) {
        const form = document.getElementById('edit_form');
        if (!form) { showToast('No tag editing on this page – log in to rule34.xxx to edit a post\'s tags.'); return false; }
        if (getComputedStyle(form).display === 'none') {
            const link = document.querySelector('a[onclick*="toggleEditForm"]');
            if (link) link.click();
            if (getComputedStyle(form).display === 'none') form.style.display = 'block';
        }
        const ta = form.querySelector('textarea[name="tags"]') || form.querySelector('textarea');
        form.scrollIntoView({ block: 'center' });
        if (ta) {
            ta.focus({ preventScroll: true });
            const m = tag && new RegExp('(^|\\s)(' + tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?=\\s|$)', 'i').exec(ta.value);
            if (m) { const start = m.index + m[1].length; ta.setSelectionRange(start, start + m[2].length); }
        }
        return true;
    }
    function openEditFromHash() {
        if (!isPostView || location.hash.indexOf(EDIT_HASH) !== 0) return;
        let tag = '';
        try { tag = decodeURIComponent(location.hash.slice(EDIT_HASH.length)); } catch (e) {}
        s34EditFromLink = true;
        try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
        setTimeout(() => openPostEditForm(tag), 400);
    }

    // After a blacklist / mute / blur change: every place that shows it
    function refreshTagMarks() {
        try { markBlocklisted(); } catch (e) {}
        const set = new Set(readBlocklist().map(t => t.toLowerCase()));
        document.querySelectorAll('#tag-sidebar .r34-block-btn').forEach(btn => {
            const row = btn.closest('li');
            if (row) styleButton(btn, set.has(getTagFromRow(row).toLowerCase()));
        });
        document.querySelectorAll('.s34-chip').forEach(chip => {
            const t = tagMenuTarget(chip.querySelector('.s34-chip-name'));
            if (!t) return;
            const bl = set.has(t.tag.toLowerCase());
            chip.classList.toggle('s34-chip-blocked', bl);
            const b = chip.querySelector('.s34-chip-block');
            if (b) { b.textContent = bl ? '↺' : '⊘'; b.title = (bl ? 'Remove from blacklist: ' : 'Blacklist ') + prettyTag(t.tag); }
        });
    }

    // (copyText: in 20e - it answers true / false)

    let tagMenuClose = null, tagMenuKey = null;
    // (one listener, added before the popup's own: Esc in the menu closes only the menu)
    window.addEventListener('keydown', e => { if (tagMenuKey) tagMenuKey(e); }, true);
    function closeTagMenu() { if (tagMenuClose) tagMenuClose(); }

    // at: {x, y} (a right click) or nothing (opens under the tag)
    function openTagMenu(target, at) {
        closeTagMenu();
        document.querySelectorAll('.s34-cmenu').forEach(m => m.remove());
        const { tag, type, anchor } = target;
        const lower = tag.toLowerCase();
        const pretty = prettyTag(tag);
        const menu = document.createElement('div');
        menu.className = 's34-cmenu s34-tmenu';
        menu.setAttribute('role', 'menu');
        const TYPE_NAMES = { artist: 'Artist', character: 'Character', copyright: 'Series', general: 'Tag', metadata: 'Meta', meta: 'Meta' };

        function item(icon, label, act, opts = {}) {
            const el = document.createElement(opts.href ? 'a' : 'button');
            if (opts.href) { el.href = opts.href; if (opts.newTab) { el.target = '_blank'; el.rel = 'noopener'; } }
            else el.type = 'button';
            el.className = 's34-cmenu-item s34-tm-item' + (opts.on ? ' s34-on' : '') + (opts.danger ? ' s34-tm-danger' : '');
            el.dataset.tm = opts.id || '';
            el.setAttribute('role', 'menuitem');
            el.innerHTML = '<span class="s34-tm-ic">' + tmIcon(icon) + '</span><span class="s34-cmenu-name"></span>' + (opts.note ? '<span class="s34-tm-note"></span>' : '');
            el.querySelector('.s34-cmenu-name').textContent = label;
            if (opts.note) el.querySelector('.s34-tm-note').textContent = opts.note;
            el.addEventListener('click', e => {
                if (opts.href) { close(); return; } // the link does it (Ctrl / middle click too)
                e.preventDefault(); e.stopPropagation();
                close();
                act();
            });
            menu.appendChild(el);
            return el;
        }
        const line = () => { const s = document.createElement('div'); s.className = 's34-tm-line'; menu.appendChild(s); };

        const head = document.createElement('div');
        head.className = 's34-tm-head';
        head.innerHTML = '<span class="s34-tm-type"></span><span class="s34-tm-tag"></span>';
        head.querySelector('.s34-tm-type').textContent = TYPE_NAMES[type] || 'Tag';
        head.querySelector('.s34-tm-tag').textContent = pretty;
        head.querySelector('.s34-tm-tag').title = tag;
        menu.appendChild(head);

        // ---- search ----
        item('search', 'Search just this', null, { id: 'search', href: tagListUrl(tag) });
        const state = searchState(tag);
        if (state === 'in') item('minus', 'Take out of the search', () => toggleTagInSearch(tag), { id: 'add', on: true });
        else if (state === 'out') item('add', 'Stop excluding it', () => toggleTagInSearch(tag), { id: 'add' });
        else {
            item('add', 'Add to the search', () => toggleTagInSearch(tag, false), { id: 'add' });
            item('minus', 'Exclude from the search', () => toggleTagInSearch(tag, true), { id: 'exclude' });
        }
        item('tab', 'Open in a new tab', null, { id: 'newtab', href: tagListUrl(tag), newTab: true });
        line();

        // ---- yours ----
        if (canFollowType(type)) {
            const on = isFollowed(tag, getFollowing());
            item('bell', on ? 'Following – unfollow' : 'Follow this ' + FOLLOW_NOUN[type], () => toggleFollow(tag, type), { id: 'follow', on });
        }
        const favs = getStoredList(FAVTAGS_KEY).filter(t => typeof t === 'string' && t);
        const isFav = favs.some(t => t.toLowerCase() === lower);
        item('star', isFav ? 'In your favourite tags – remove' : 'Add to favourite tags', () => {
            const list = getStoredList(FAVTAGS_KEY).filter(t => typeof t === 'string' && t && t.toLowerCase() !== lower);
            if (!isFav) list.push(tag);
            GM_setValue(FAVTAGS_KEY, list);
            window.dispatchEvent(new CustomEvent('s34-favtags-changed'));
            showToast(isFav ? `Removed "${pretty}" from your favourite tags.` : `"${pretty}" is in your favourite tags – ★ Tags next to the search.`);
        }, { id: 'fav', on: isFav });
        line();

        // ---- hide ----
        const blocked = isBlocked(tag);
        const mutes = getMutes();
        if (blocked) {
            item('block', 'Blacklisted – remove', () => { toggleFromBar(tag); refreshTagMarks(); }, { id: 'block', on: true });
            const soft = getSoftTags().has(lower);
            item('blur', soft ? 'Blurred, not hidden – hide again' : 'Blur instead of hiding', () => {
                setSoftTag(tag, !soft);
                refreshTagMarks();
                showToast(soft ? `Posts with "${pretty}" are hidden again.` : `Posts with "${pretty}" show blurred now, with a Show button.`);
            }, { id: 'soft', on: soft });
        } else {
            item('block', 'Blacklist', () => { toggleFromBar(tag); refreshTagMarks(); }, { id: 'block', danger: true });
            if (lower in mutes) {
                const left = mutes[lower] - Date.now();
                const note = left > 36e5 * 24 ? Math.round(left / (36e5 * 24)) + ' days left' : Math.max(1, Math.round(left / 36e5)) + ' h left';
                item('clock', 'Muted – show again', () => { unmuteTag(tag); refreshTagMarks(); showToast(`"${pretty}" shows again.`); }, { id: 'mute', on: true, note });
            } else {
                const mute = (ms, label) => () => {
                    muteTags([tag], ms); refreshTagMarks();
                    showToast(`"${pretty}" is hidden for ${label}.`, 'Undo', () => { unmuteTag(tag); refreshTagMarks(); });
                };
                item('clock', 'Hide for 24 hours', mute(864e5, '24 hours'), { id: 'mute24' });
                item('clock', 'Hide for 7 days', mute(864e5 * 7, '7 days'), { id: 'mute7' });
            }
        }
        line();

        // ---- more ----
        const postUrl = tagPostUrl(anchor);
        if (postUrl) {
            const here = isPostView && !anchor.closest('.s34-pv-overlay') && document.getElementById('edit_form');
            if (here) item('edit', 'Edit the post\'s tags', () => openPostEditForm(tag), { id: 'edit' });
            else item('edit', 'Edit the post\'s tags', null, { id: 'edit', href: postUrl.replace(/#.*$/, '') + EDIT_HASH + encodeURIComponent(tag), newTab: true });
        }
        item('copy', 'Copy the tag', () => {
            copyText(tag).then(ok => showToast(ok ? `Copied "${tag}".` : 'Copying didn\'t work here.'));
        }, { id: 'copy' });
        item('wiki', 'Wiki page', null, { id: 'wiki', href: 'index.php?page=wiki&s=list&search=' + encodeURIComponent(tag), newTab: true });

        function close() {
            menu.remove();
            if (tagMenuKey === onKey) tagMenuKey = null;
            document.removeEventListener('pointerdown', off, true);
            window.removeEventListener('scroll', onScroll, true);
            window.removeEventListener('blur', close);
            if (tagMenuClose === close) tagMenuClose = null;
        }
        function items() { return Array.from(menu.querySelectorAll('.s34-tm-item')); }
        function onKey(e) {
            if (!menu.isConnected) { close(); return; }
            if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); try { anchor.focus({ preventScroll: true }); } catch (x) {} return; }
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault(); e.stopImmediatePropagation();
                const list = items(), i = list.indexOf(document.activeElement);
                const n = e.key === 'ArrowDown' ? (i + 1) % list.length : (i <= 0 ? list.length - 1 : i - 1);
                list[n].focus();
                return;
            }
            // other keys are not for the page while the menu is open
            if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key !== 'Tab' && e.key !== 'Enter' && e.key !== ' ') { e.stopImmediatePropagation(); }
        }
        function off(e) { if (!menu.contains(e.target)) close(); }
        function onScroll(e) { if (!menu.contains(e.target)) close(); }

        document.body.appendChild(menu);
        // (a Discord report: a scrollbar on a menu that fits - a pixel of rounding at some
        // zoom levels. It only scrolls when the window is really too short for it)
        menu.style.overflowY = menu.scrollHeight > menu.clientHeight + 4 ? 'auto' : 'hidden';
        const mw = menu.offsetWidth, mh = menu.offsetHeight;
        let left, top;
        if (at) { left = at.x + 2; top = at.y + 2; if (top + mh > innerHeight - 8) top = at.y - mh - 2; }
        else {
            const r = anchor.getBoundingClientRect();
            left = r.left; top = r.bottom + 6;
            if (top + mh > innerHeight - 8) top = r.top - mh - 6;
        }
        menu.style.left = Math.max(8, Math.min(left, innerWidth - mw - 8)) + 'px';
        menu.style.top = Math.max(8, Math.min(top, innerHeight - mh - 8)) + 'px';
        tagMenuKey = onKey;
        setTimeout(() => {
            if (!menu.isConnected) return;
            document.addEventListener('pointerdown', off, true);
            window.addEventListener('scroll', onScroll, true);
            window.addEventListener('blur', close);
        }, 0);
        tagMenuClose = close;
        // keyboard users land in the menu
        if (!at || at.keyboard) { const first = items()[0]; if (first) first.focus({ preventScroll: true }); }
        return menu;
    }

    // ---- where it opens ----
    document.addEventListener('contextmenu', e => {
        if (e.shiftKey) return; // the browser's own menu
        const t = tagMenuTarget(e.target);
        if (!t) return;
        e.preventDefault();
        e.stopPropagation();
        openTagMenu(t, { x: e.clientX, y: e.clientY });
    }, true);
    window.addEventListener('click', e => {
        if (CONFIG.tagClick !== 'menu' || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        const t = tagMenuTarget(e.target);
        if (!t) return;
        e.preventDefault();
        e.stopPropagation();
        openTagMenu(t, e.detail === 0 ? null : { x: e.clientX, y: e.clientY }); // (detail 0: Enter on the link - under the tag)
    }, true);
