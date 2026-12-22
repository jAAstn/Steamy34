    // ---- (3.23) Mark a folder as downloaded ----
    // Posts you saved before steamy34 (or with another tool) get the ⬇ mark:
    // pick the folder, steamy34 reads only the FILE NAMES (nothing is opened,
    // nothing leaves the PC) and finds rule34 post numbers in them:
    //   rule34.xxx-1234567.jpg  (also r34.xxx- / rule34xxx_)   and steamy34's own   … #1234567.jpg
    // Other names - numbers from other sites included - are
    // skipped: their numbers aren't rule34 posts. Subfolders count. The mark
    // gets the file's date, so the Downloads window keeps your real order.
    // A Discord wish (2026-11-30).
    const FI_PATTERNS = [
        /(?:^|[^a-z0-9])(?:rule34\.xxx|r34\.xxx|rule34xxx)[ _-]+\[?(\d{2,9})\]?(?!\d)/i,
        // ((3.28.3, a Fable cleanup) only the " #1234567" steamy34 puts at the end of its own names
        // (a " (2)" copy number may follow) - not any "#1" somewhere in a name)
        /(?:^|\s)#(\d{2,9})(?:\s*\(\d+\))?(?:\.[a-z0-9]{2,5})?$/i
    ];
    const FI_ICON = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 13l2 2 4-4"/></svg>';

    function postIdFromFileName(name) {
        const base = String(name || '').split(/[\\/]/).pop();
        for (const re of FI_PATTERNS) {
            const m = base.match(re);
            if (m) return String(parseInt(m[1], 10));
        }
        return '';
    }

    // files: File-likes ({ name, lastModified }) -> what was found
    function scanFileNames(files) {
        const found = new Map();   // id -> newest file date
        let skipped = 0;
        for (const f of files) {
            const id = postIdFromFileName(f.name);
            if (!id) { skipped++; continue; }
            const t = f.lastModified || Date.now();
            if (!found.has(id) || found.get(id) < t) found.set(id, t);
        }
        loadDownloaded();
        const fresh = Array.from(found.keys()).filter(id => !downloaded[id]);
        return { files: files.length, found, fresh, already: found.size - fresh.length, skipped };
    }

    // Writes the marks (with the files' dates). Resolves the ids that were new.
    function importDownloadedIds(found, ids) {
        if (!CONFIG.trackDownloads || downloadedUnreadable) return [];
        loadDownloaded();
        const fresh = ids.filter(id => id && !downloaded[id]);
        // (room: the limit drops the oldest marks, as with real downloads)
        fresh.forEach(id => { downloaded[id] = found.get(id) || Date.now(); touchedNow.add(id); });
        const all = Object.keys(downloaded);
        if (all.length > DOWNLOADED_LIMIT) {
            all.sort((a, b) => downloaded[a] - downloaded[b]).slice(0, all.length - DOWNLOADED_LIMIT).forEach(k => delete downloaded[k]);
        }
        if (fresh.length) { GM_setValue(DOWNLOADED_KEY, downloaded); bumpMarksRev(); showDownloadedState(); }
        return fresh;
    }

    const fmtN = n => Number(n).toLocaleString('en-US');

    // The row on top of the Downloads window. onDone: re-render the window.
    function addFolderImport(body, onDone) {
        if (!CONFIG.trackDownloads) return;
        const row = document.createElement('div');
        row.className = 's34-fi';
        const canFolder = 'webkitdirectory' in document.createElement('input') && !isPhoneLayout();
        row.innerHTML = `<button type="button" class="s34-fi-pick">${FI_ICON}<span>${canFolder ? 'Mark a folder as downloaded' : 'Mark files as downloaded'}</span></button>`
            + '<span class="s34-fi-hint">Already have posts saved? steamy34 reads the file names – <b>rule34.xxx-1234567.jpg</b> or <b>… #1234567.jpg</b> – and marks those posts. Nothing is uploaded.</span>';
        const input = document.createElement('input');
        input.type = 'file';
        input.multiple = true;
        if (canFolder) input.webkitdirectory = true;
        input.hidden = true;
        row.appendChild(input);
        row.querySelector('.s34-fi-pick').addEventListener('click', () => { input.value = ''; input.click(); });
        input.addEventListener('change', () => {
            const files = Array.from(input.files || []);
            if (files.length) showFolderResult(row, scanFileNames(files), onDone);
        });
        body.insertBefore(row, body.firstChild);
    }

    function showFolderResult(row, r, onDone) {
        let box = row.querySelector('.s34-fi-result');
        if (!box) { box = document.createElement('div'); box.className = 's34-fi-result'; row.appendChild(box); }
        box.replaceChildren();
        const p = document.createElement('div');
        p.className = 's34-fi-sum';
        const skippedText = r.skipped ? ` · ${fmtN(r.skipped)} other file${r.skipped === 1 ? '' : 's'} skipped (no rule34 post number in the name)` : '';
        if (!r.found.size) {
            p.textContent = `No rule34 post numbers in ${fmtN(r.files)} file name${r.files === 1 ? '' : 's'}. steamy34 looks for names like "rule34.xxx-1234567.jpg" or "… #1234567.jpg".`;
            box.appendChild(p);
            return;
        }
        p.innerHTML = `<b>${fmtN(r.found.size)} rule34 post${r.found.size === 1 ? '' : 's'}</b> in ${fmtN(r.files)} file${r.files === 1 ? '' : 's'}`
            + (r.already ? ` · ${fmtN(r.already)} already marked` : '') + skippedText;
        box.appendChild(p);
        if (!r.fresh.length) {
            const n = document.createElement('div');
            n.className = 's34-fi-done';
            n.textContent = '✓ All of them are already marked as downloaded.';
            box.appendChild(n);
            return;
        }
        const go = document.createElement('button');
        go.type = 'button';
        go.className = 's34-fi-go';
        go.textContent = `Mark ${fmtN(r.fresh.length)} post${r.fresh.length === 1 ? '' : 's'} as downloaded`;
        const no = document.createElement('button');
        no.type = 'button';
        no.className = 's34-fi-no';
        no.textContent = 'Cancel';
        no.addEventListener('click', () => box.remove());
        go.addEventListener('click', () => {
            const done = importDownloadedIds(r.found, r.fresh);
            onDone && onDone();
            showToast(`✓ ${fmtN(done.length)} post${done.length === 1 ? '' : 's'} marked as downloaded`, 'Undo', () => {
                unmarkDownloaded(done);
                showDownloadedState();
                if (document.querySelector('.s34-dlw-overlay')) onDone && onDone();
            }, 10000);
        });
        const acts = document.createElement('div');
        acts.className = 's34-fi-acts';
        acts.append(go, no);
        box.appendChild(acts);
    }

    const FI_CSS = `
        .s34-fi { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; margin: 0 0 12px; padding: 10px 12px; border-radius: 10px;
            background-color: var(--s34-panel-2, #26262c) !important; border: 1px solid var(--s34-border, rgba(255,255,255,.1)); }
        .s34-fi-pick { display: inline-flex; align-items: center; gap: 7px; padding: 7px 12px; border-radius: 8px; cursor: pointer; font: 600 12.5px/1.2 system-ui, sans-serif;
            background-color: var(--s34-panel, #1c1c20) !important; color: var(--s34-fg, #e8e8ee) !important; border: 1px solid var(--s34-border, rgba(255,255,255,.14)) !important; }
        .s34-fi-pick:hover { border-color: var(--s34-accent, #c03cff) !important; }
        .s34-fi-hint { flex: 1 1 260px; font-size: 11.5px; line-height: 1.4; color: var(--s34-muted, #9a9aa6); }
        .s34-fi-hint b { font-weight: 600; color: var(--s34-fg, #e8e8ee); }
        .s34-fi-result { flex-basis: 100%; display: flex; flex-direction: column; gap: 8px; padding-top: 8px; border-top: 1px solid var(--s34-border, rgba(255,255,255,.1)); }
        .s34-fi-sum { font-size: 12.5px; line-height: 1.45; }
        .s34-fi-done { font-size: 12.5px; color: #4cbf6a; }
        .s34-fi-acts { display: flex; gap: 8px; flex-wrap: wrap; }
        .s34-fi-go, .s34-fi-no { padding: 7px 14px; border-radius: 8px; cursor: pointer; font: 600 12.5px/1.2 system-ui, sans-serif; border: 1px solid transparent !important; }
        .s34-fi-go { background-color: #2e9e4f !important; color: #fff !important; }
        .s34-fi-go:hover { background-color: #34b35a !important; }
        .s34-fi-no { background-color: transparent !important; color: var(--s34-muted, #9a9aa6) !important; border-color: var(--s34-border, rgba(255,255,255,.14)) !important; }
    `;
    { const st = document.createElement('style'); st.id = 's34-folder-import'; st.textContent = FI_CSS; (document.head || document.documentElement).appendChild(st); }
