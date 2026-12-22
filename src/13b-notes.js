    // =====================================================================
    //  PRIVATE NOTES (Beta 3.18)
    //  Your own notes on a post, as pins: click a spot of the picture, type,
    //  save. They're kept only in steamy34 (and in your backup) - nothing is
    //  sent to rule34, so there's no tick box to solve. Shown on the picture in
    //  the popup and on the post page as numbered pins; hover a pin to read,
    //  click it to edit. N hides / shows them. Positions are kept as parts of
    //  the picture (0-1), so they sit right at any size, zoomed or fitted.
    //  (Notes from the first 3.18 test builds had boxes - they become a pin in
    //  the middle of their box.)
    // =====================================================================
    const NOTES_KEY = 'steamy34_notes';
    const NOTES_HIDDEN_KEY = 'steamy34_notes_hidden';
    const NOTE_MAX = 500;

    function getAllNotes() {
        try { const v = GM_getValue(NOTES_KEY, {}); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; }
    }
    function getNotes(postId) {
        const list = getAllNotes()[String(postId)];
        return Array.isArray(list) ? list.filter(n => n && typeof n.text === 'string') : [];
    }
    // the pin's spot (older notes were boxes: their middle)
    function notePoint(n) {
        const x = +n.x || 0, y = +n.y || 0;
        return n.w ? { x: x + (+n.w) / 2, y: y + (+n.h || 0) / 2 } : { x, y };
    }
    function saveNotes(postId, list) {
        const all = getAllNotes();
        if (list.length) all[String(postId)] = list; else delete all[String(postId)];
        try { GM_setValue(NOTES_KEY, all); } catch (e) {}
        try { markNoteThumbs(); } catch (e) {}
    }

    // A small pin on thumbnails of posts you have notes on (bottom left; it makes
    // way for the tag bar while you hover)
    const NOTE_MARK_SVG = '<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>';
    function markNoteThumbs(thumbs) {
        const all = getAllNotes();
        (thumbs || document.querySelectorAll('.image-list span.thumb')).forEach(t => {
            const id = String(t._s34Id || thumbPostId(t) || '');
            const n = Array.isArray(all[id]) ? all[id].filter(x => x && x.text).length : 0;
            let mark = t.querySelector(':scope > .s34-note-mark');
            if (!n) { if (mark) mark.remove(); return; }
            if (!mark) {
                mark = document.createElement('span');
                mark.className = 's34-note-mark';
                t.appendChild(mark);
            }
            const label = n === 1 ? 'You have a note on this post' : 'You have ' + n + ' notes on this post';
            if (mark.title !== label) {
                mark.title = label;
                mark.setAttribute('aria-label', label);
                mark.innerHTML = NOTE_MARK_SVG + (n > 1 ? '<b>' + n + '</b>' : '');
            }
        });
    }
    onReady(() => setTimeout(() => {
        // the thumbnail marks use the pins' exact colours
        try { const c = noteColours(); ['--s34n-acc', '--s34n-on-acc'].forEach(k => document.documentElement.style.setProperty(k, c[k])); } catch (e) {}
        try { markNoteThumbs(); } catch (e) {}
    }, 0));
    let notesOff = null;
    function notesHidden() {
        if (notesOff === null) { try { notesOff = !!GM_getValue(NOTES_HIDDEN_KEY, false); } catch (e) { notesOff = false; } }
        return notesOff;
    }
    function setNotesHidden(v) {
        notesOff = !!v;
        try { GM_setValue(NOTES_HIDDEN_KEY, notesOff); } catch (e) {}
    }

    // The part of the element the picture really fills (the popup's pictures are
    // "contain"ed in a bigger box; zoom is a transform - the box shows it)
    function noteMediaRect(el) {
        const r = el.getBoundingClientRect();
        const nw = el.naturalWidth || el.videoWidth || 0, nh = el.naturalHeight || el.videoHeight || 0;
        const fit = getComputedStyle(el).objectFit;
        if (!nw || !nh || !r.width || !r.height || (fit !== 'contain' && fit !== 'scale-down')) return { left: r.left, top: r.top, width: r.width, height: r.height };
        let s = Math.min(r.width / nw, r.height / nh);
        if (fit === 'scale-down') s = Math.min(s, 1);
        const w = nw * s, h = nh * s;
        return { left: r.left + (r.width - w) / 2, top: r.top + (r.height - h) / 2, width: w, height: h };
    }

    // The note colours: the colour mode's accent, and a dark glass that reads on
    // any picture. Set as variables on the layer - written into the CSS, the
    // colour modes would recolour them (a note sits on the picture, not the page).
    function noteColours() {
        let acc = '#ff3df2';
        try { const m = recolorCss('.x{color:#ff3df2}', CONFIG.theme).match(/#[0-9a-f]{6}/i); if (m) acc = m[0]; } catch (e) {}
        const rgb = [1, 3, 5].map(i => parseInt(acc.slice(i, i + 2), 16));
        const lum = (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;
        return {
            '--s34n-acc': acc,
            '--s34n-acc-soft': `rgba(${rgb.join(',')},.16)`,
            '--s34n-on-acc': lum > 0.62 ? '#0b0a0d' : '#ffffff',
            '--s34n-line': 'rgba(255,255,255,.95)',
            '--s34n-hair': 'rgba(0,0,0,.35)',
            '--s34n-shadow': 'rgba(0,0,0,.45)',
            '--s34n-glass': 'rgba(16,14,20,.88)',
            '--s34n-edge': 'rgba(255,255,255,.12)',
            '--s34n-field': 'rgba(0,0,0,.35)',
            '--s34n-text': '#f4f1f8',
            '--s34n-muted': '#a39eb1',
            '--s34n-dim': 'rgba(0,0,0,.18)',
            '--s34n-danger': '#ff6b81'
        };
    }

    let activeNotes = null; // the one note layer on screen (popup or post page)

    // host: where the layer lives (the popup, or the page); getMedia: the picture / video now
    function createNoteLayer(host, getMedia, postId, onChange) {
        const layer = document.createElement('div');
        layer.className = 's34-notes';
        layer.setAttribute('aria-label', 'Your notes on this post');
        Object.entries(noteColours()).forEach(([k, v]) => layer.style.setProperty(k, v));
        host.appendChild(layer);
        let raf = 0, last = '', drawing = null, editing = null, dead = false;
        const ctl = { postId: String(postId), host, layer, refresh, startDraw, destroy, count: () => getNotes(postId).length, apply: () => { last = ''; placeOnce(); } };

        function place() {
            if (dead) return;
            placeOnce();
            // (3.28.3, Fable FC26) no notes and nothing being drawn: a slow check is enough
            if (!dead) raf = (layer.childElementCount || drawing || editing) ? requestAnimationFrame(place) : (setTimeout(place, 400), 0);
        }
        function placeOnce() {
            if (dead) return;
            if (!layer.isConnected || !host.isConnected) { destroy(); return; }
            const m = getMedia();
            const hide = !m || (notesHidden() && !drawing && !editing);
            if (hide) { layer.style.display = 'none'; last = ''; }
            else {
                const r = noteMediaRect(m);
                const key = [r.left, r.top, r.width, r.height].map(Math.round).join(',');
                if (key !== last) {
                    last = key;
                    Object.assign(layer.style, { display: '', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
                }
            }
        }

        function refresh() {
            layer.querySelectorAll('.s34-pin').forEach(n => n.remove());
            const notes = getNotes(postId);
            notes.forEach((n, i) => {
                const pt = notePoint(n);
                const pin = document.createElement('div');
                pin.className = 's34-pin' + (pt.x > 0.62 ? ' s34-pin-left' : '');
                pin.style.left = (pt.x * 100) + '%';
                pin.style.top = (pt.y * 100) + '%';
                const num = document.createElement('span');
                num.className = 's34-pin-num';
                num.setAttribute('role', 'button');
                num.tabIndex = 0;
                num.textContent = String(i + 1);
                num.title = 'Your note ' + (i + 1) + ' – click to edit';
                const open = e => { e.preventDefault(); e.stopPropagation(); openEditor(i); };
                num.addEventListener('click', open);
                num.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') open(e); });
                const text = document.createElement('div');
                text.className = 's34-pin-text';
                text.textContent = n.text;
                pin.append(num, text);
                layer.appendChild(pin);
            });
            if (onChange) try { onChange(notes.length); } catch (e) {}
        }

        // ---- a new note: click the spot ----
        function startDraw() {
            if (drawing || editing) return;
            if (notesHidden()) setNotesHidden(false);
            drawing = {};
            last = ''; placeOnce(); // (on the picture right away - not only on the next frame)
            layer.classList.add('s34-notes-draw');
            const hint = document.createElement('div');
            hint.className = 's34-notes-hint';
            hint.innerHTML = '<b>New note</b> – click the spot · Esc cancels';
            layer.appendChild(hint);
            drawing.hint = hint;
        }
        function stopDraw() {
            if (!drawing) return;
            if (drawing.hint) drawing.hint.remove();
            drawing = null;
            layer.classList.remove('s34-notes-draw');
        }
        const frac = e => {
            const r = layer.getBoundingClientRect();
            if (!r.width || !r.height) return { x: 0.5, y: 0.5 };
            return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) };
        };
        layer.addEventListener('pointerdown', e => {
            if (!drawing || e.button !== 0) return;
            e.preventDefault(); e.stopPropagation();
            const pt = frac(e);
            stopDraw();
            const notes = getNotes(postId);
            notes.push({ x: +pt.x.toFixed(4), y: +pt.y.toFixed(4), text: '', at: Date.now() });
            saveNotes(postId, notes);
            refresh();
            openEditor(notes.length - 1, true);
        });
        // (clicks on the layer never reach the popup's "click beside the picture closes")
        layer.addEventListener('click', e => { if (layer.classList.contains('s34-notes-draw') || e.target !== layer) e.stopPropagation(); });

        // ---- the editor, next to the pin ----
        function openEditor(i, isNew) {
            closeEditor();
            const notes = getNotes(postId);
            const n = notes[i];
            if (!n) return;
            const pt = notePoint(n);
            const pin = layer.querySelectorAll('.s34-pin')[i];
            if (pin) pin.classList.add('s34-pin-editing');
            const ed = document.createElement('div');
            ed.className = 's34-note-editor' + (pt.x > 0.62 ? ' s34-ed-left' : '') + (pt.y > 0.6 ? ' s34-ed-up' : '');
            ed.style.left = (pt.x * 100) + '%';
            ed.style.top = (pt.y * 100) + '%';
            ed.innerHTML = `<div class="s34-note-ed-head">Your note ${i + 1}<span>only you see it</span></div>
                <textarea maxlength="${NOTE_MAX}" rows="3" placeholder="What's here?"></textarea>
                <div class="s34-note-ed-row"><span role="button" tabindex="0" class="s34-note-btn s34-note-save">Save</span><span role="button" tabindex="0" class="s34-note-btn s34-note-cancel">Cancel</span><span role="button" tabindex="0" class="s34-note-btn s34-note-del">Delete</span></div>
                <div class="s34-note-ed-keys">Ctrl + Enter saves · Esc cancels</div>`;
            const ta = ed.querySelector('textarea');
            ta.value = n.text;
            ['pointerdown', 'click', 'wheel'].forEach(t => ed.addEventListener(t, e => e.stopPropagation()));
            ed.addEventListener('keydown', e => {
                e.stopPropagation(); // (no popup keys while you type)
                if (e.key === 'Escape') { e.preventDefault(); cancel(); }
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); save(); }
                if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('s34-note-btn')) { e.preventDefault(); e.target.click(); }
            });
            const save = () => {
                const list = getNotes(postId);
                const t = ta.value.trim().slice(0, NOTE_MAX);
                if (!t) list.splice(i, 1);
                else if (list[i]) { const p2 = notePoint(list[i]); list[i] = { x: p2.x, y: p2.y, text: t, at: Date.now() }; }
                saveNotes(postId, list);
                closeEditor(); refresh();
                if (t) showToast(isNew ? 'Note saved – only in steamy34, nothing goes to rule34.' : 'Note saved.');
            };
            const cancel = () => {
                const list = getNotes(postId);
                if (list[i] && !list[i].text) { list.splice(i, 1); saveNotes(postId, list); }
                closeEditor(); refresh();
            };
            ed.querySelector('.s34-note-save').addEventListener('click', save);
            ed.querySelector('.s34-note-cancel').addEventListener('click', cancel);
            ed.querySelector('.s34-note-del').addEventListener('click', () => {
                const list = getNotes(postId); list.splice(i, 1); saveNotes(postId, list);
                closeEditor(); refresh();
                if (n.text) showToast('Note deleted.');
            });
            layer.appendChild(ed);
            editing = { ed, cancel };
            setTimeout(() => ta.focus(), 0);
        }
        function closeEditor() {
            if (!editing) return;
            editing.ed.remove();
            editing = null;
            layer.querySelectorAll('.s34-pin-editing').forEach(b => b.classList.remove('s34-pin-editing'));
        }

        // Esc ends drawing / editing first (before the popup closes)
        function onKey(e) {
            if (e.key !== 'Escape') return;
            if (drawing) { e.preventDefault(); e.stopPropagation(); stopDraw(); }
            else if (editing) { e.preventDefault(); e.stopPropagation(); editing.cancel(); }
        }
        document.addEventListener('keydown', onKey, true);

        function destroy() {
            if (dead) return;
            dead = true;
            cancelAnimationFrame(raf);
            document.removeEventListener('keydown', onKey, true);
            layer.remove();
            if (activeNotes === ctl) activeNotes = null;
        }

        refresh();
        place();
        return ctl;
    }

    // The popup: a layer for the post shown (called whenever the popup's post changes)
    function syncPopupNotes() {
        const st = popupState;
        if (!st || !st.overlay) return;
        const id = postIdFrom(st.postUrl);
        if (!id) return;
        if (activeNotes && activeNotes.host === st.overlay && activeNotes.postId === String(id)) return;
        if (activeNotes) activeNotes.destroy();
        const stage = st.overlay.querySelector('.s34-pv-stage');
        // the picture as shown: the loaded one, or the thumbnail that stands in while it loads
        const shown = () => {
            if (!stage) return null;
            const all = Array.from(stage.querySelectorAll('.s34-pv-media'));
            const visible = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
            return all.find(el => !el.classList.contains('s34-pv-placeholder') && visible(el)) || all.find(visible) || null;
        };
        activeNotes = createNoteLayer(st.overlay, shown, id, n => {
            const b = st.overlay.querySelector('.s34-pv-notebtn');
            if (b) b.textContent = n ? '✎ Notes · ' + n : '✎ Note';
        });
    }

    // The post page: the picture / video, and an "Add note" button under the download button
    function setupPageNotes() {
        const id = params.get('id');
        const getMedia = () => document.querySelector('.fluid_video_wrapper, #fluid_video_wrapper_gelcomVideoPlayer, #image, #gelcomVideoPlayer');
        if (!id || !getMedia()) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 's34-note-pagebtn';
        btn.title = 'A note only you see – click a spot of the picture and type. Kept in steamy34, nothing goes to rule34. N hides / shows notes.';
        const label = n => { btn.textContent = n ? '✎ Your notes · ' + n : '✎ Add a private note'; };
        btn.addEventListener('click', () => { if (activeNotes) activeNotes.startDraw(); });
        const dl = document.querySelector('.s34-dl-btn');
        if (dl && dl.parentNode) dl.after(btn); else (getPostSidebarSlot() || document.body).prepend(btn);
        activeNotes = createNoteLayer(document.body, getMedia, id, label);
    }

    // N hides / shows your notes (popup and post page)
    document.addEventListener('keydown', e => {
        if (e.code !== 'KeyN' || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || e.repeat) return;
        const t = e.target;
        if (t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName))) return;
        if (!activeNotes || !activeNotes.count()) return;
        if (Object.keys(CONFIG).some(k => /Key$/.test(k) && CONFIG[k] === 'KeyN')) return; // your own key wins
        e.preventDefault();
        e.stopPropagation();
        const hide = !notesHidden();
        setNotesHidden(hide);
        activeNotes.apply();
        showToast(hide ? 'Your notes are hidden – N shows them again.' : 'Your notes are shown.');
    }, true);
