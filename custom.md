# custom.md – dauerhafte Anpassungen an steamy34

Diese Datei beschreibt **alle** Änderungen, die an diesem steamy34-Stand gemacht wurden, und **wie** sie gemacht wurden. Sie ist als Anleitung gedacht: Wenn der Original-Entwickler ein Update veröffentlicht, kann ein Agent diese Datei lesen und dieselben Änderungen erneut auf den neuen Stand anwenden.

- **Basis:** `Steamy34` Beta 3.28.2, Git-HEAD `53052c4` („Beta 3.28.2: Fix: the phone feed can be closed again…“).
- **Arbeitsordner:** `C:\Users\jAstn\Desktop\GithubRepos\Steamy34`
- **Quelle:** `src/*.js` (70 Teile, in fester Reihenfolge von `build.ps1` zusammengesetzt).
- **Build:** `powershell.exe -NoProfile -ExecutionPolicy Bypass -File build.ps1 -Force`
  - schreibt `Steamy34_v3.28.2-beta.user.js` im Projekt-Root,
  - prüft vorher die Syntax („Syntax check (Node.js): OK“),
  - **`Steamy34.user.js` im Root wird nicht neu gebaut** (alte Datei stehen lassen).
- **Nie ändern:** `@name` und `@namespace` in `src/00-header.js`. `@description` darf sich ändern, muss aber ≤ 500 Zeichen bleiben.
- **Historie stehen lassen:** die CHANGELOG-Einträge in `src/24-tips-tour.js` und die „Since Beta …“-Absätze in `sleazyfork-description.md` sind Historie und werden **nicht** an die entfernten Funktionen angepasst. Aktuelle Feature-Listen und Hilfetexte dagegen schon.
- **Dateinamen bleiben:** `src/21-batch-backup-privacy.js` (enthält jetzt Download-Panel, Video-Optionen, Backup, Privacy – kein Batch mehr) und `src/27-phone-start.js` (enthält jetzt Start/Init – kein Phone mehr) werden **nicht** umbenannt.
- **Interne Strings bleiben:** Der Queue-Kind-String `'batch'` in `12/15/21/23/23b` ist nur ein interner Name für Downloads/Collection-Sync. Nur das sichtbare Label in `15-hover-cloudflare.js` wurde auf `'collection download'` geändert.
- **CRLF-Hinweis:** In `src/20-extras.js`, `src/21-batch-backup-privacy.js`, `src/22-popup-info.js`, `src/23-collections-stats.js`, `src/23b-collections-sync.js`, `src/27-phone-start.js` wurden Zeilenenden von CRLF auf LF normalisiert. Deshalb sind Diffs dort groß; inhaltlich relevant ist der Diff mit `git diff --ignore-cr-at-eol`.

Die Änderungen gehören zu sieben Aufträgen:

1. Alle Keyboard-Shortcuts entfernen
2. Batch-Download / Batch-Select entfernen
3. Alles Phone-Bezogene entfernen
4. Popup-Bug nach den Entfernungen reparieren (`thumbButtonsHidden`)
5. Kommentare im Popup entfernen
6. Bestimmte Popup-Sidebar-Buttons entfernen + Popup-Hintergrund deckend machen
7. Popup-Klickverhalten: kein Klick-Zoom, Klick aufs Bild = nichts, Klick daneben = schließen

Reihenfolge beim erneuten Anwenden: 1 → 2 → 3 → 4 → 5 → 6 → 7 → Doku. Abschnitt 4 ist die Pflicht-Reparatur, die durch Abschnitt 3 nötig wurde (in einer neuen Original-Version ggf. schon anders benannt – dann nach denselben Prinzipien prüfen).

---

## 1. Keyboard-Shortcuts vollständig entfernen

**Ziel:** Keine Tastenkürzel, Key-Handler, Key-Hinweise, Hotkey-Einstellungen, Tastaturkarte oder Shortcut-CSS mehr. **Behalten:** Standard-Dialogtasten (`Esc`, `Enter`, `Tab`), Maus-Klicks, Doppelklick auf Video, `Ctrl + Scroll`-Zoom (nur `Ctrl + 0` entfällt).

**Vorgehen:**

1. **`src/01-settings.js`**
   - Aus `DEFAULTS` entfernen: `downloadKey`, `browseKeys`, `favKey`, `collectKey`, `theaterKey`, `followKey`, `selectKey`, `markViewedKey`, `markDlKey`, `followingKey`.
   - Aus `SETTINGS_UI` alle Hotkey-Zeilen entfernen (`browseKeys`, `favKey`, `collectKey`, `theaterKey`, `followKey`, `markViewedKey`, `markDlKey`, `selectKey`, `followingKey`, `downloadKey`).
   - Kommentar zu `SETTINGS_UI` ohne „hotkey“; Hinweistexte ohne Tasten (z. B. `videoControls`-Hint ohne „Space or K plays / pauses, J and . jump 5 seconds“, `popupBesideCloses`-Hint ohne „still zooms“).
2. **`src/19-settings-window.js`**
   - Den Zweig `else if (extra.hotkey) { … }` (Hotkey-Aufnahmefeld `.s34-hotkey`, „Press a key…“, Keydown-Capture) komplett entfernen.
   - `keyLabel(...)`-Nutzungen in Hinweistexten entfernen; Quick-Tips-Hinweis auf „The handiest clicks…“ umformulieren.
   - Button `Shortcuts & tips` → `Quick tips`; Suchindex-Einträge „Shortcuts & quick tips“ → „Quick tips“ und „… keys and touch controls …“ → „… chapters …“.
   - Esc-Handling: Hotkey-Abbruch (`active.classList.contains('s34-hotkey')`) entfernen; beim Speichern `if (el.classList.contains('s34-hotkey')) …` entfernen.
3. **`src/11-helpers.js`**
   - `showStripZoom` / `showPictureZoom`: Zusatz „ · Ctrl + 0 resets“ entfernen.
   - Den globalen `Ctrl+0`-Keydown-Handler (`Digit0|Numpad0`) komplett entfernen.
4. **`src/12-downloads.js`**
   - `function keyLabel(code)` (inkl. `KEY_NAMES`) entfernen.
   - `downloadButtonHtml()`: `<kbd></kbd>` entfernen (nur `⬇ Download` + Untertitel).
   - Den Download-Hotkey-Listener (`event.code !== CONFIG.downloadKey …`) entfernen.
   - `if (e.code === CONFIG.downloadKey) { … }`-Sperre in bestehenden Handlern entfernen (z. B. Hover/Prevent-Default-Pfad).
   - Kommentar „(works everywhere, incl. private windows and phones)“ → ohne phones.
5. **`src/13b-notes.js`**
   - Den `N`-Keydown-Handler („N hides / shows your notes“) entfernen.
   - Hinweise „· Esc cancels“, „Ctrl + Enter saves · Esc cancels“, `N` im Note-Button-Titel entfernen; `e.stopPropagation()`-Kommentar ohne Hotkeys.
   - Die Speichern-per-Tastatur-Zeile (`e.key === 'Enter' && (e.ctrlKey || e.metaKey)`) entfernen (Maus-Save bleibt).
6. **`src/13c-video-player.js`**
   - `activeVideoControls()` und den globalen Keydown-Handler für `Space` / `KeyK` / `KeyJ` / `Period` entfernen.
   - `CONFIG.*Key`-Bezug in dem Handler entfällt.
   - Touch-Verhalten (`lastPointer`, `pointerdown`, „Tap zeigt zuerst die Bar“) ist Phone und wird in Abschnitt 3 entfernt; hier bleibt nur einfaches Click-Play/Pause.
7. **`src/14b-tag-menu.js`**
   - Fusszeile `'↑ ↓ and Enter · Esc closes'` (`.s34-tm-foot`) entfernen.
   - Kommentar „other keys (the popup's shortcuts…)“ → „other keys“.
8. **`src/15-hover-cloudflare.js`**
   - `R`-Keydown-Handler entfernen.
   - `<span class="s34-cf-key"> · press <kbd>R</kbd></span>` aus dem Cloudflare-Hinweis entfernen.
9. **`src/20c-following.js`**
   - `followArtistByKey(...)` (Popup-Menü für `L`, Ziffern 1–9, „Press a number – Esc closes“) komplett entfernen.
   - `keyLabel(CONFIG.followKey)` aus dem Follow-Button-Titel entfernen.
   - `e.pointerType === 'touch'`-Prüfung ist Phone (Abschnitt 3).
10. **`src/20d-screenshot-mode.js`**
    - `X`-Keydown-Handler und `.includes('KeyX')` entfernen.
    - Label-Titel/HTML: `<kbd>X</kbd>` und „(or press X)“ entfernen; Toast-Texte ohne „X turns it off“.
11. **`src/21-batch-backup-privacy.js`**
    - Den `selectKey`-Keydown-Handler entfernen (zählt zu Batch, Abschnitt 2).
    - In `makeVideoOptions`: Tastenhinweise `(,)` / `(.)` in den Frame-Button-Titeln entfernen; `onFrameKey`-Keydown-Handler (`,` / `.`) und dessen `removeEventListener` entfernen.
12. **`src/23-collections-stats.js`**
    - Nur Kommentar `// typing doesn't trigger hotkeys` bereinigen (kein Key-Handler dort).
13. **`src/24-tips-tour.js`**
    - Quick Tips: alle `k(...)`-Tastenzeilen für Hotkeys (`B`, `F C T`, `L`, `G`, `Q`, `V`, `M`, WASD / Pfeile usw.) entfernen; Maus-/UI-Tipps behalten. `<kbd>` wird weiter für UI-Namen benutzt (wie `⬇ Download`, `Collection`).
    - Quick Tips: Phone-Tab, `PHONE_SVG`, `onTouchDevice`, Modus-Umschalter „Computer / Phone“ entfernen (Phone, Abschnitt 3).
    - Welcome-Guide: „Keys & mouse“-Kapitel, Tastaturkarten-Funktionen (`keyboardArt`, `.s34-kb-*`, `data-codes`), Tastenzeilen, `phone`-Zweig, Touch-Gesten-Karten, „Computer / Phone“-Schalter entfernen. Die Welcome-Karten sind jetzt reine Maus-/Feature-Karten.
    - Tour-Keydown-Handler (Pfeiltasten, `1–9`, Tastatur-Highlighting) entfernen; sichtbare Buttons (Weiter, Schließen) bleiben; Esc/Enter für Fenster bleiben.
    - Linktext `? Shortcuts & tips` → `? Quick tips`, Titel „The most important keys & clicks“ → „The most important clicks“.
14. **`src/26-popup.js`**
    - Popup-Keydown-Handler auf **nur `Escape` → `closePopup()`** reduzieren. Entfernen: `browseDirection`, `browseKeyText`, WASD/Pfeile-Browsen, W/S-Scrollen, `L`, `V`/`M`, `Shift+C`, `F`/`C`/`T`, Download-Key-Guard.
    - `browseKeyText(...)` aus den Title-Attributen von Prev/Next (Sidebar + Theater-Bar) entfernen.
    - `overlay.querySelector('kbd').textContent = keyLabel(CONFIG.downloadKey);` entfernen.
    - `keyLabel(CONFIG.collectKey / markViewedKey / markDlKey)` aus Button-Titeln entfernen.
15. **`src/26b-following-popup.js`**
    - Following-Fenster-Tasten (`G` öffnen/schließen, Pfeiltasten, `fwStep`, Key-Hinweise `<kbd>…`) entfernen. Der Keydown-Handler schließt nur noch bei `Escape` (`if (!fwState || e.defaultPrevented || e.key !== 'Escape') return;`).
    - Help-Fusszeile mit `<kbd>G</kbd>`, Pfeilen, `Esc` entfernen.
    - `pushedHistory: false` aus `fwState` entfernen (Phone-Back-Rest).
16. **`src/23b-collections-sync.js`**
    - Im Similar-Strip-Kopf das leere `<span class="s34-pv-strip-keys"></span>` entfernen (Tastenhinweis-Rest; Kopf bleibt `<b></b><button …>✕</button>`).
    - Shift+Pfeile-Logik und `keyLabel`-Titel sind Shortcuts (siehe auch Abschnitt 3/6).
17. **`src/27-phone-start.js`**
    - `keyLabel(CONFIG.downloadKey)` aus dem Post-Seiten-Download-Hinweis und `Press … to download.` entfernt (Phone-Menü siehe Abschnitt 3).
18. **CSS bereinigen**
    - `src/06c-css-controls.js`: `.s34-hotkey`-Regeln entfernen.
    - `src/08-css-settings.js`: `.s34-hotkey` und `.s34-dl-btn kbd` entfernen.
    - `src/06g-css-misc.js`: `.s34-sfw-label kbd` entfernen.
    - `src/06j-css-following.js`: `.s34-follow-menu …`, `.s34-follow-menu kbd.s34-cmenu-n`, `.s34-fw-foot kbd`, `.s34-home-btn kbd` entfernen.
    - `src/06i-css-tour.js`: `.s34-wel-card kbd`, Keyboard-Art-CSS (`.s34-kb-*`), `.s34-wel-crow`, `.s34-wel-ckeys`, `.s34-wel-cwhat`, `.s34-wel-gestures` usw. entfernen.
    - `src/06b-css-windows.js`: `.s34-tips-modes` (Phone-Umschalter) entfernen; `.s34-tips kbd` **behalten/wiederherstellen**, weil die Quick Tips `<kbd>` für UI-Namen verwenden.
    - `src/10-colour-modes.js`: `html.s34-theme-white .s34-tips kbd` **behalten/wiederherstellen**; weiße Sonderfarben für entfernte Elemente entfernen.

**Kontrolle:** In `src/*.js` dürfen nicht mehr vorkommen: `keyLabel`, `browseDirection`, `browseKeyText`, `followArtistByKey`, `CONFIG.downloadKey`, `CONFIG.browseKeys`, `CONFIG.favKey`, `CONFIG.collectKey`, `CONFIG.theaterKey`, `CONFIG.followKey`, `CONFIG.followingKey`, `CONFIG.markViewedKey`, `CONFIG.markDlKey`, `CONFIG.selectKey`, `.s34-kb`, `.s34-wel-kb`, `.s34-hotkey`, `s34-follow-menu`, `Digit0`-Reset-Handler.

---

## 2. Batch-Download / Batch-Select entfernen

**Ziel:** Das komplette Auswahl-System entfernen: Auswahlmodus, „Batch download“-Button, „Select…“, Batch-Leiste, Batch-Fav/Unfav, `batchDownload`, `batchUnfavourite`, `batchDelay`. **Behalten:** Sammlungs-„Download all“ mit `openDownloadPanel` (in `23-collections-stats.js`), `downloadThumb` (Standard-Kind jetzt `'popup'`), interner Queue-Kind-String `'batch'`.

**Vorgehen:**

1. **`src/01-settings.js`**: `batchDelay` aus `DEFAULTS`, die Zeile `['batchDelay', …]` aus `SETTINGS_UI` und `selectKey` (mit Hotkey-Zeile) entfernen.
2. **`src/06a-css-thumbs-sidebar.js`**: Alles zu `.s34-q-select`, `html.s34-selecting …` (inkl. `.s34-selected`, `.s34-armed`, ausgeblendete Thumb-Elemente), `.s34-batch`, `.s34-batch-status`, `.s34-batch button…` entfernen. In den `::after`-Regeln `:not(.s34-selecting)` entfernen; verbleibende Selektoren funktionieren im Normalzustand.
3. **`src/06b-css-windows.js`**, **`src/06e-css-collections.js`**: verbleibende `.s34-batch`-Regeln (Abstand zu Cloudflare-Pille, `.s34-batch button.s34-armed`) entfernen.
4. **`src/06g-css-misc.js`**: `html.s34-selecting .image-list span.thumb .s34-note-mark …` entfernen.
5. **`src/10-colour-modes.js`**: In `KEEP_DARK_RE` die Alternativen `batch`, `selected`, `s34-selecting` entfernen. Neuer Regex-Kern:
   `/s34-(sfw-label|badge|info|dl-mark|seen-mark|fav-btn|new-badge|bl-label|tagbar|chip|hover|loading|load|pv-tbar|cf-pill|cf-inline|cf-why|fw-by)|span\.thumb\.s34-was/`
6. **`src/15-hover-cloudflare.js`**: Queue-Label `'batch / collection download'` → `'collection download'`.
7. **`src/20-extras.js`**: Im Quick-Panel den Button `<button class="s34-q-select" …>⬇ Batch download</button>` und dessen Listener (`setSelectMode(!selectMode)`) entfernen.
8. **`src/21-batch-backup-privacy.js`**
   - Kompletten Batch-Block entfernen: `selectMode`, `batchRunning`, `batchStop`, `batchStatus`, `selected`, `selectKey`-Listener, `setSelectMode`, `toggleSelected`, Click-Capture im Select-Modus, `groupAction`, `groupFavourite`, `selectedPosts`, `collectSelected`, `renderBatchBar`, `batchDownload`, `batchUnfavourite`.
   - `downloadThumb(thumb, kind = 'batch')` → Default `kind = 'popup'` (Aufrufer in Sammlung/Downloads übergeben ihr Kind weiter).
   - **Nicht entfernen:** `openDownloadPanel`, `downloadThumb`, Download-Queue, Video-Optionen, Backup, Privacy.
9. **`src/23-collections-stats.js`**
   - Hinweis auf „tick several with Batch download“ im Collection-Hinweis umformulieren (Sammlungs-Buttons).
   - `CONFIG.batchDelay` in der Sammlungs-Download-Schleife durch `1200` ersetzen.
10. **`src/23b-collections-sync.js`**
    - Batch-Select-Leiste auf fremden Favourites-Seiten entfernen: `data-fa="select"`-Buttons, `s34-favcoll-acts`-Select-Button, Listener `if (b.dataset.fa === 'select') setSelectMode(...)`; Hide-Switches (`markAllFavourites`) bleiben. Texte ohne „Select posts…“.
    - `batchUnfavourite(...)` entfernen; `markAllFavourites` bleibt.
11. **`src/23h-shuffle-search.js`**
    - `free`-Funktionen: `selectMode`/`batchRunning`-Prüfungen entfernen; erste Stelle `const free = () => window.scrollY < 200 && !popupState;`, zweite `const free = () => true;`.
12. **`src/26m-tag-count.js`**: `html.s34-selecting … .s34-tc`-Regel entfernen.
13. **`src/24-tips-tour.js`**: Quick-Tip „⬇ Batch download“ und Welcome-Karte „Batch download“ entfernen. Historie nicht anfassen.
14. **Doku**: README/SleazyFork/`llms.txt`: Batch-Select/Batch-Download-Beschreibungen, FAQ-Antwort, Screenshot-Zeile `batch.png`, Tastenzeile `Q`, Feature-Bullets entfernen; „A whole collection can be downloaded at once“ behalten.

**Kontrolle (muss leer sein):** `batchDelay`, `selectMode`, `setSelectMode`, `toggleSelected`, `groupAction`, `groupFavourite`, `selectedPosts`, `collectSelected`, `renderBatchBar`, `batchDownload`, `batchUnfavourite`, `batchRunning`, `s34-batch`, `s34-selecting`, `s34-q-select`, `s34-selected` (Ausnahme: DOM-Property `selected` wie `o.selected = true` und historische Changelog-Texte).

---

## 3. Alles Phone-Bezogene entfernen

**Ziel:** Keine Phone-Erkennung, kein Phone-Layout, kein Phone-CSS, kein Phone-Feed, kein Phone-Menü, keine Long-Press-Sheets, kein Touch-Swipe/Drag, keine Phone-Einstellungen/Guides/Tabs. Es bleibt eine reine Desktop-/Maus-Ansicht.

**Vorgehen:**

1. **Dateien löschen:** `src/06h-css-phones.js` und `src/26o-phone-feed.js`.
2. **`src/10-colour-modes.js`**: In der CSS-Verkettung (in `injectStyles`) `PHONE_CSS + ` entfernen.
3. **`src/02-css-dark.js`**: Kommentare zu `PHONE_CSS` und Phone-Layout bereinigen.
4. **`src/01-settings.js`**
   - `DEFAULTS`: `phoneFeed`, `thumbRowHeightPhone`, `thumbMinWidthPhone` entfernen.
   - `NO_HOVER`, `PHONE_MQ`, `isPhoneLayout`, `thumbSizeKeys` entfernen.
   - `applyThumbSize()` schreibt direkt `--s34-row: CONFIG.thumbRowHeight`, `--s34-tile: CONFIG.thumbMinWidth`; den `matchMedia(PHONE_MQ)`-Listener entfernen.
   - Preload-Default für Phones (`if (isPhoneLayout() && …) CONFIG.popupPreload = false`) entfernen.
   - Hinweistexte ohne Phone-Zusätze („Computers only“, „on phones…“, „Saves mobile data“).
5. **Alle Phone-Media-Queries entfernen** – Muster `@media (hover: none)`, `@media (max-width: 760px)`, `@media (pointer: coarse) and (max-width: 1000px)`, `@media (max-width: 520px/420px/640px/700px)` soweit Phone-bedingt, außerdem `env(safe-area-inset-bottom)`.
   - Dateien: `src/06a-css-thumbs-sidebar.js`, `06b-css-windows.js`, `06c-css-controls.js`, `06d-css-popup-side.js`, `06e-css-collections.js`, `06g-css-misc.js`, `06i-css-tour.js`, `06j-css-following.js`, `06k-css-account.js`, `07-css-search.js`, `08-css-settings.js`, `10-colour-modes.js`.
   - Inline-CSS in Seiten-Modulen: `src/26d-account.js` (Phone-Breakpoint), `src/26h-comments-page.js`, `src/26i-tags-page.js`, `src/26j-pools-page.js`, `src/26k-forum-page.js`, `src/26l-site-docs.js` (Phone-Breakpoint-Blöcke).
   - Entfernte Phone-Klassen u. a.: `.s34-phone-menu`, `.s34-menu-btn*`, `.s34-menu-tools`, `.s34-menu-overlay`, `.s34-menu*`, `.s34-tsheet*`, `.s34-sb-sheet*`, `.s34-sheet-backdrop`, `html.s34-sheet-open`, `.s34-vfan-phone*`, `.s34-tips-modes`, `.s34-wel-devices`, `.s34-wel-gcard*`, `.s34-wel-gestures`, `.s34-mob-*`.
6. **`src/12-downloads.js`**
   - `canPickFolder` o. Ä.: `!isPhoneLayout()` entfernen.
   - Hinweis `'Not on phones – downloads go to Downloads.'` entfernen (Brave-Hinweis bleibt).
   - `const usable = b => !!b && !thumbButtonsHidden();` → siehe Abschnitt 4.
7. **`src/13b-notes.js` / `src/13c-video-player.js`**: Touchspezifisches entfernen (`lastPointer`, `pointerdown`, „Tap zeigt zuerst die Bar“); Click-Play/Pause bleibt.
8. **`src/14b-tag-menu.js`**: Long-Press-Tag-Menü für Phones (`tmSkipClick`, `touchstart/touchmove/touchend/touchcancel`-IIFE „hold a tag for half a second“) entfernen; Rechtsklick-Menü bleibt.
9. **`src/15-hover-cloudflare.js`**: `if (NO_HOVER) return;` entfernen.
10. **`src/16-search.js`**
    - Sheet-Modus komplett entfernen: `sheetBackdrop`, `sheetHistory`, `asSheet`, `setupSheetSwipe`, `onSheetBack`, `popstate`-Listener, `history.pushState` (Sheet-Back), `s34-sb-sheet`-Klassen, `html.s34-sheet-open`, Sheet-Backdrop; Suche bleibt normales Popover (`s34-sb-pop`) mit Scroll-Close.
    - Kommentare ohne Phone/Sheet.
11. **`src/19-settings-window.js`**
    - „On your phone“-Button (`data-act="mobile"`, `PHONE_SVG`) und `openMobileGuide()`-Zweig entfernen; Suchindex-Eintrag „On your phone“ entfernen.
    - `.s34-mob-overlay` aus der Esc-Sperre entfernen.
    - Suchindex-Texte ohne „keys and touch controls“, „phone“.
12. **`src/20-extras.js`**
    - `THUMB_NO_HOVER`, `thumbButtonsHidden`, `setupThumbLongPress`, `openThumbSheet` (inkl. `.s34-tsheet-overlay`) und den Long-Press-Guard im Click-Listener (`longPressDone`) entfernen.
    - `onReady`-Aufruf `setupThumbLongPress()` entfernen.
    - Hover-Info: `if (!CONFIG.hoverInfo || NO_HOVER) return;` → `if (!CONFIG.hoverInfo) return;`.
    - `thumbSizeKeys()`-Zugriff ersetzen: `const sizeKey = justified ? 'thumbRowHeight' : 'thumbMinWidth';`.
13. **`src/20c-following.js`**: `e.pointerType === 'touch'`-Prüfung entfernen.
14. **`src/20e-support.js`**: Bugreport-Zeile ohne `isPhoneLayout()`/`NO_HOVER` („phone layout“/„touch“ raus).
15. **`src/20h-api.js`**: Kommentar „Batch downloads still read…“ → „Collection downloads still read…“.
16. **`src/23-collections-stats.js`**
    - Touch-Drag-Reihenfolge in Sammlungen (`touchstart/touchmove/touchend/touchcancel`, `hold`, `tiles._s34NoClick`, `contextmenu`-Block) entfernen; Maus-Drag (`dragstart` etc.) bleibt.
    - Kommentar/Logik zum Settings-Tile „only on phones“ bereinigen.
    - Empty-Cover: Sonderfall `LATER_ID ? CLOCK_SVG : FOLDER_SVG` → immer `FOLDER_SVG` (Watch later siehe Abschnitt 6).
17. **`src/23b-collections-sync.js`**: Kommentare ohne „(phone)“/„favourited on your phone“; `isPhoneLayout()`-Scroll-Sprung im Similar-Strip entfernen; Strip-Tasten-Text/Shift+Pfeile sind Shortcuts (Abschnitt 1).
18. **`src/23c-downloads-window.js`**: `if (isPhoneLayout()) return false;` entfernen; Kommentar ohne phones.
19. **`src/23d-folder-import.js`**: `&& !isPhoneLayout()` entfernen.
20. **`src/23e-look-alikes.js`**: `@media (hover: none) { .s34-la-out { opacity: .85; } }` entfernen; Download-Key-Guard entfernen (Shortcut).
21. **`src/23h-shuffle-search.js`**: `selectMode`/`batchRunning`-Bezüge entfernen (Abschnitt 2).
22. **`src/23i-video-probe.js`**: `@media (hover: none) { … .s34-vlen … }` entfernen.
23. **`src/24-tips-tour.js`**
    - Phone-Quick-Tips-Gruppe, Phone-Tab, `PHONE`, `onTouchDevice()`, `isPhoneLayout()`-Weiche entfernen.
    - `MOBILE_ANNOUNCE_KEY`, `PHONE_SVG`, `PHONE_ART`, `openMobileGuide()` („steamy34 on Android“), `onTouchDevice` entfernen; der Aufruf/Trigger für das Mobile-Announcement entfällt.
    - Welcome-Guide: Phone-Karten/Abschnitte/Touch-Gesten, `phone`-Variablen, Geräte-Umschalter, `HAND_SVG`-Zweig entfernen; nur Computer-Texte.
    - Suchindex/Doku in `24` ohne Phone.
24. **`src/26-popup.js`**
    - Touch-Swipe-Listener auf `.s34-pv-stage` (`touchstart/touchend/touchcancel` für links/rechts/down) entfernen.
    - Phone-Back-Handling (`history.scrollRestoration`, `popstate`/Back schließt Popup, `pushedHistory`, `prevScrollRestoration`) entfernen; `start`-Objekt und Close-Logik entsprechend bereinigen.
    - `overlay.scrollTop = 0; // phone layout…` entfernen, nur `.s34-pv-main.scrollTop = 0` bleibt; Header-Kommentar ohne Phone.
    - `.s34-pv-later/.s34-pv-icame` etc. siehe Abschnitt 6.
25. **`src/26b-following-popup.js`**: Phone-Back-Schließen/History, `isPhoneLayout()`-Zweige, Kommentare „Phones: full screen“ entfernen.
26. **`src/26c-home.js`**: `if (!isPhoneLayout()) { … }`-Block auf die enthaltene Logik reduzieren; `keyLabel`/Tastenhinweise entfernen (Shortcut).
27. **`src/26d-account.js`**: Phone-Breakpoint-CSS entfernen; `isPhoneLayout()`-Guard um r34-Pages entfernen; „rule34's phone layout“-Option (`select[name="mobile_layout"]` / `rowOf('mobile_layout')`) und die zugehörige `segment(...)`-Zeile entfernen.
28. **`src/26e-versions.js`**: `phone`/`s34-vfan-phone` entfernen (`fan.className = 's34-vfan'`); `if (!phone)`-Blöcke entfernen; `onScroll` immer schließen; Phone-Scroll-to-top-Zeile entfernen.
29. **`src/26f-topnav.js`**: `isPhoneLayout()` aus dem Guard entfernen (`if (!CONFIG.topMenu) return;`).
30. **`src/26g-account-one.js`**, **`26h`–`26l`**: Phone-Media-Queries in den Inline-`<style>`-Blöcken entfernen (siehe Schritt 5).
31. **`src/27-phone-start.js`**
    - `setupPhoneMenu()` komplett entfernen (Phone-Menü mit TopNav-Gruppen, Overlay, Esc-Handler, Tool-Verschiebung).
    - Aufrufe `setupPhoneMenu();` und `setupThumbLongPress();` in `onReady` entfernen.
    - Download-Button: `<kbd>`/`keyLabel(CONFIG.downloadKey)` und „Press … to download.“ entfernen (nur Button-Titel).
32. **`README.md`, `sleazyfork-description.md`, `llms.txt`, `src/00-header.js`, `src/README.md`**: Phone-/Android-/Feed-/Mobile-Abschnitte, FAQ-Antworten, Installationsschritte, Phone-Tab-Beschreibungen und `@description`-Phone-Teil entfernen; „Since Beta…“-Historie stehen lassen. `src/README.md`: gelöschte Teile `06h-css-phones`, `26o-phone-feed` aus der Tabelle nehmen und Beschreibungen ohne Phone/Batch-Select/Shortcuts formulieren.

**Kontrolle (muss leer sein):** `PHONE_CSS`, `isPhoneLayout`, `NO_HOVER`, `PHONE_MQ`, `thumbSizeKeys`, `THUMB_NO_HOVER`, `thumbButtonsHidden`, `longPressDone`, `setupThumbLongPress`, `openThumbSheet`, `setupPhoneMenu`, `setupPhoneFeed`, `openPhoneFeed`, `closePhoneFeed`, `selectMode`, `setSelectMode`, `batchRunning`, `batchUnfavourite`, `renderBatchBar`, `openMobileGuide`, `MOBILE_ANNOUNCE`, `PHONE_SVG`, `PHONE_ART`, `CONFIG.phoneFeed`, `CONFIG.thumbRowHeightPhone`, `CONFIG.thumbMinWidthPhone`, `s34-batch`, `s34-selecting`, `s34-selected`, `s34-q-select`, `s34-phone`, `s34-mob`, `s34-menu-btn`, `s34-menu-overlay`, `s34-menu-tools`, `s34-tsheet`, `s34-sb-sheet`, `s34-sheet-open`, `s34-vfan-phone`.

---

## 4. Popup-Bug nach den Entfernungen reparieren

**Symptom:** Popup öffnete, aber Stage/Medien blieben leer, Fav-Herz, Info und Tags fehlten; Sidebar zeigte nur statische Buttons. Ursache: In `src/20-extras.js` war `thumbButtonsHidden()` mit dem Phone-Code gelöscht worden, aber `src/12-downloads.js` rief sie in `showDownloadedState()` noch auf:

```js
const usable = b => !!b && !thumbButtonsHidden();
```

Das warf beim Öffnen (vor `styleFavButton`) einen `ReferenceError` und brach `openPopup()` ab.

**Fix:**
- `src/12-downloads.js`: `const usable = b => !!b;`
- `src/23-collections-stats.js` (Sammlungs-Sortierung): ternärer Phone-Text raus:
  `<option value="mine">My order (drag to arrange)</option>` (vorher `thumbButtonsHidden() ? 'My order (hold a post, then drag)' : 'My order (drag to arrange)'`).

**Test:** jsdom-Harness (nicht im Projekt lassen): Seite mit `.image-list span.thumb > a > img`, `GM_*` stubben, `matchMedia`, `ResizeObserver`, `IntersectionObserver`, `fetch` (reject). Thumb klicken → `.s34-pv-overlay` da, `.s34-pv-fav` hat SVG, `.s34-pv-info` Text, `.s34-pv-tags` Chips, `.s34-pv-stage` hat `img.s34-pv-media`. Log darf nur erwartete Netzwerkfehler („no net“) enthält.

---

## 5. Kommentare im Popup entfernen

**Ziel:** Der Kommentarbereich unter dem Medium im Popup ist komplett weg (Anzeige, Laden, „More comments“, CSS, Texte). **Behalten:** `censorComments`-Setting und die Regeln für die Kommentare der Website selbst (`#comment-list` in `26h-comments-page.js`, `06g`).

**Vorgehen:**

1. **`src/26-popup.js`**
   - Header-Kommentar „… left, comments below the media.“ → „… left.“
   - In `buildPopup()` aus `.s34-pv-main` die Zeile `<section class="s34-cm-section"></section>` entfernen (nur `.s34-pv-stage` bleibt).
   - In `openPopup()` den Block `// Comments below the media: back to the top, "loading" until the post page is read` → nur noch `// Back to the top` mit `overlay.querySelector('.s34-pv-main').scrollTop = 0;` (und ggf. `overlay.scrollTop = 0` nur falls noch nötig); Aufruf `renderComments(popupState, null);` entfernen.
   - Im Post-Doc-Laden: `renderComments(popupState, readComments(doc));` entfernen.
   - Im 15s-Timeout: `if (!popupState.commentsDone) renderComments(popupState, { comments: [], failed: true });` entfernen.
2. **`src/22-popup-info.js`**
   - Den gesamten Abschnitt ab `// ---- Popup: comments (scroll down below the media) ----` bis vor `// ---- Popup: auto next post (slideshow) ----` entfernen: `richText`, `readComments`, `linkifyInto`, `avatarColor`, `renderComments`, `addMoreCommentsButton`, `commentElement`.
   - (Der Auto-next-Abschnitt dahinter wird in Abschnitt 6 ebenfalls entfernt; am Ende bleibt `renderPopupInfo` als letzte Funktion.)
   - Header-Kommentar der Datei ggf. ohne „comments“.
3. **`src/06f-css-popup-info.js`**
   - Den Block ab `/* Comments */` bis vor `/* (Beta 3.9.2) Info as chips… */` entfernen: `.s34-cm-section`, `.s34-cm-head`, `.s34-cm-count`, `.s34-cm-write*`, `.s34-cm-list`, `.s34-cm`, `.s34-cm-avatar`, `.s34-cm-main`, `.s34-cm-meta`, `.s34-cm-user`, `.s34-cm-date`, `.s34-cm-score`, `.s34-cm-text`, `.s34-cm-empty`, `.s34-cm-more`.
   - Kommentar über `.s34-pv-main`: „… media fills the first screen, comments below */“ → „… media fills the first screen */“.
4. **`src/06g-css-misc.js`**
   - SFW-Text-Selektor ohne Popup-Kommentare: `html.s34-sfw-text :is(#comment-list [id^="cbody"], #comment-list .col1 a) { … }`.
   - Kommentar: „… on the site's own post and comment pages“.
5. **`src/10-colour-modes.js`**: Weiß-Theme-Selektor `.s34-cm-user, .s34-cm-head h3,` entfernen.
6. **`src/24-tips-tour.js`**: Quick-Tip `Scroll down – Read the comments below the picture` entfernen; Welcome-Karte „Everything inside“ ohne „and comments“ („Tags, info chips, votes, favourites and pools.“); aktuelle Hinweise ohne Popup-Kommentare. Changelog-Historie stehen lassen.
7. **Doku:** `README.md` (Feature-Bullet, Screenshot-Tabelle ohne `comments.png`, FAQ-Satz), `sleazyfork-description.md` (Feature-Bullet), `src/README.md` (`22-popup-info`: „Popup: post info, auto next“ → „Popup: post info“), `src/00-header.js` („comments below“ entfernen). `censorComments`-Hinweise bleiben (Website-Kommentare).

**Kontrolle:** `s34-cm-section`, `s34-cm-`, `renderComments`, `readComments`, `addMoreCommentsButton`, `commentElement`, `commentsDone`, `linkifyInto`, `avatarColor`, `richText` → 0 Treffer (Ausnahme `s34-cm-pending` in `04-css-core.js`/`17-infinite-scroll.js` und `.s34-cmenu`-Menüs, die nichts mit Kommentaren zu tun haben).

---

## 6. Popup-Sidebar-Buttons entfernen + Hintergrund deckend

### 6a. Entfernte Buttons/Bereiche

Rot markiert und entfernt wurden:

- Kopfzeile: **Theater-Button** (`s34-pv-theaterbtn`, `data-act="theater"`) und **Quick-Tips-`?`** (`s34-pv-help`, `data-act="tips"`)
- Button-Reihe: **Later** (`data-act="later"`) und **iCame** (`data-act="icame"`)
- More-Reihe: **Upscale**, **Note** (`s34-pv-notebtn`), **Report** (`s34-pv-report`)
- Kompletter **Auto next**-Block (`.s34-auto`: Toggle, Regler „Every“, Sekundenanzeige, Fortschrittsbalken, Hinweis)

**Behalten:** Prev/Next, Full post ↗, Close ✕, Download, ♥ Favourite, Collection, Find source, Similar, Viewed, Downloaded, Video-Optionen, Info, Tags. **Theater-Code bleibt still:** `THEATER_KEY`, `setTheater`, `.s34-pv-theater`-CSS und die Theater-Leiste (`.s34-pv-tbar` mit „Leave theater mode“) bleiben, nur der Einstiegsbutton ist weg. **Watch later** als eigenständige Sammlung wird nicht mehr erzeugt; falls vorhanden, bleibt sie als normale Sammlung bestehen (Empty-Cover nutzt jetzt immer `FOLDER_SVG`). `SPLASH_SVG` in `23b` bleibt, weil `26d-account.js` es für das My-Account-iCame-Icon nutzt. Notes bleiben auf Post-Seiten (`setupPageNotes`, `s34-note-pagebtn`), nur der Popup-Note-Button ist weg (`syncPopupNotes` zeigt vorhandene Pins weiterhin an).

**Vorgehen:**

1. **`src/26-popup.js`**
   - Markup: Theater-/Help-Buttons aus `.s34-pv-top` entfernen; Later/iCame aus `.s34-pv-row2`; den ganzen `<div class="s34-auto">…</div>`-Block; `keyLabel`-Reste in Titeln (siehe Abschnitt 1).
   - Click-Handler: Zweige `tips`, `later`, `icame` entfernen (`theater` bleibt für `.s34-pv-tbar`).
   - `setupAutoNextControls(overlay);` entfernen.
   - Im öffnen-Code den Auto-next-Reset (`autoNext.elapsed = 0`, `.s34-auto-bar i`, `renderAutoNext()`) entfernen.
   - Video: `if (autoNext.on) el.loop = false;` und `ended`-Listener für `autoAdvance()` entfernen.
   - `closePopup()`: `if (autoNext.on) stopAutoNext();` entfernen.
2. **`src/22-popup-info.js`**
   - Gesamten Abschnitt ab `// ---- Popup: auto next post (slideshow) ----` bis Dateiende entfernen (`AUTO_KEY`, `autoNext`, `autoSeconds`, `autoPaused`, `popupVideo`, `startAutoNext`, `stopAutoNext`, `autoTick`, `autoAdvance`, `renderAutoNext`, `setupAutoNextControls`).
3. **`src/23b-collections-sync.js`**
   - iCame + Watch later entfernen: `CLOCK_SVG` (nur dort genutzt), `ICAME_KEY`, `iCameDone`, `sendICame`, `styleICame`, `LATER_ID`, `laterCollection`, `toggleLaterFor`, `inWatchLater`, `toggleWatchLater`.
   - `SPLASH_SVG` behalten (My Account); Kommentar darüber auf „(My Account) iCame icon“.
   - `renderPopupMore()`: Upscale-Eintrag aus `links` entfernen, `media`/`isPic`-Variablen entfernen; Note-Button- und Report-Button-Block entfernen; `Find source` und `Similar` bleiben.
   - Im Similar-Strip bleibt der Kopf ohne `<span class="s34-pv-strip-keys"></span>` (Abschnitt 1).
   - `reportPost(id)` komplett entfernen.
   - `stylePopupExtras()`: Later-/iCame-Styling entfernen; Kommentar „The popup's More row and marks follow the post shown“.
3b. **`src/13b-notes.js`**: In `syncPopupNotes()` den toten Callback für den entfernten Popup-Button entfernen: `activeNotes = createNoteLayer(st.overlay, shown, id);` (der Callback suchte `.s34-pv-notebtn`).
4. **`src/23-collections-stats.js`**: Empty-Cover `(c.id === LATER_ID ? CLOCK_SVG : FOLDER_SVG)` → `FOLDER_SVG` (siehe Abschnitt 3).
5. **`src/21-batch-backup-privacy.js`**
   - Backup-Export: `autoNext: GM_getValue(AUTO_KEY, {}) || {},` entfernen.
   - Restore: `if (d.autoNext) GM_setValue(AUTO_KEY, obj(d.autoNext));` entfernen; Kommentar „video options, the Auto next timer and theater mode“ → „video options and theater mode“.
   - `SYNC_PARTS`: Settings-Teil `['settings', …, ['settings', 'video', 'autoNext', 'theater'], …]` → ohne `'autoNext'`.
6. **CSS**
   - `src/06f-css-popup-info.js`: Auto-next-Block ab `/* Popup: auto next (slideshow) */` bis vor `/* Popup: post info */` entfernen; `.s34-pv-later.s34-on`, `.s34-pv-icame*`, `@keyframes s34-splash` entfernen; `.s34-pv-report:hover` und `.s34-report-why` entfernen; Kommentare `.s34-pv-row2` („Favourite · Collection: two even columns“) und `.s34-pv-more` („Find source · Similar“) anpassen.
   - `src/06d-css-popup-side.js`: `.s34-pv-theaterbtn`-Regeln entfernen; `.s34-pv-later, .s34-pv-icame` aus den Selektorlisten für `.s34-pv-collect`-Styles und SVGs streichen.
   - `src/06b-css-windows.js`: `.s34-pv-help`-Regeln entfernen.
   - `src/06g-css-misc.js`: `.s34-pv-top .s34-pv-close, .s34-pv-top .s34-pv-theaterbtn { … }` → nur `.s34-pv-close`; `.s34-pv-help`-Regel entfernen.
   - `src/10-colour-modes.js`: im White-Theme `.s34-auto-sec,` aus dem Selektor entfernen.
7. **`src/24-tips-tour.js`**
   - Quick Tips: Tipps zu „Theater“ aus Favourite-Zeile streichen; Zeilen zu `▶ Auto next`, `Theater`, `✎ Note under More` entfernen. Tipp `Click beside the picture` bleibt.
   - Welcome-Guide: Karten `Auto next`, `Theater mode`, `Watch later`, `iCame` entfernen; „More“-Karte → `Find source and Similar – they open in a new tab.`; Collections-Karte `Watch later` entfernen; Help-Karte Quick tips → „… under Settings.“
   - Theater-Hinweis in Settings (`01-settings.js`) ggf. anpassen; `popupPreload`-Hint ohne Phone-Zusatz.
8. **Doku:** README/SleazyFork/Header: Popup-Beschreibungen ohne Auto next/Theater-Button/Watch later/iCame/Upscale/Report/Note im Popup; Sync-Beispiel ohne „Watch later“; `src/README.md` `22-popup-info` = „Popup: post info“. Historische „Since Beta…“-Einträge stehen lassen.

**Kontrolle (muss leer sein):** `autoNext`, `AUTO_KEY`, `s34-auto`, `startAutoNext`, `stopAutoNext`, `autoAdvance`, `renderAutoNext`, `setupAutoNext`, `s34-pv-later`, `s34-pv-icame`, `s34-pv-help`, `s34-pv-theaterbtn`, `s34-pv-report`, `s34-pv-notebtn`, `s34-report-why`, `toggleWatchLater`, `toggleLaterFor`, `inWatchLater`, `laterCollection`, `LATER_ID`, `styleICame`, `iCameDone`, `ICAME_KEY`, `sendICame`, `reportPost` (außer `allowUpscale`-Setting/`CONFIG.allowUpscale` – das ist Bildgröße, kein Popup-Button). `THEATER_SVG` darf noch in `23-collections-stats.js`/`24` als Konstante stehen, `CLOCK_SVG` nur noch lokal in `16-search.js`.

### 6b. Popup-Hintergrund deckend

**Problem:** `.s34-pv-overlay` war halbtransparent (`rgba(8,8,10,0.94)`, White `rgba(238,240,244,0.97)`, Steamy `rgba(5,4,7,0.98)`). Dadurch schien im leeren Bereich neben dem Bild die Seite mit Thumbnails durch, während das Bild selbst deckend war – sichtbarer Unterschied zwischen leerer Fläche und Bild.

**Fix:**
- `src/04-css-core.js`: `.s34-pv-overlay { … background-color: #08080a !important; }`
- `src/10-colour-modes.js`: White `#eef0f4 !important`; Steamy `#050407 !important`.

---

## 7. Popup-Klickverhalten: kein Klick-Zoom, Bild-Klick = nichts, daneben = schließen

**Ziel:** Klick auf das Bild zoomt weder hinein noch heraus (Zoom-Buttons/Cursor weg). Klick in den leeren Bereich links/rechts (bzw. auf den Stage-Rand, roter Bereich im Beispiel) schließt das Popup. Klick direkt auf das Bild (grüner Bereich) tut nichts. `Ctrl + Scroll`-Zoom und Drag-Verschieben eines gezoomten Bildes bleiben.

**Vorgehen:**

1. **`src/23-collections-stats.js`**
   - Kommentar vor `resetZoom`: `// ---- Popup: Ctrl + scroll zooms the picture, drag moves it ----`
   - `wheelZoom`: Kommentar ohne „Ctrl + 0 or a click goes back too“; Zeile `stage._s34ZoomAt = Date.now();` entfernen.
   - `function toggleZoom(img, e) { … }` komplett entfernen; Kommentar bei `fitLongStrip` ohne „A click shows the whole strip…“.
   - `besideMedia(e)` neu:
     ```js
     // a click there closes the popup (setting); a click on the picture does nothing
     function besideMedia(e) {
         if (!CONFIG.popupBesideCloses) return false;
         const stage = e.target.closest && e.target.closest('.s34-pv-stage');
         if (!stage) return false;
         const el = e.target.closest('.s34-pv-media:not(.s34-pv-placeholder)');
         if (!el) return true; // the stage padding beside the picture
         if (stage.classList.contains('s34-pv-strip')) return false; // reading column: the picture is the whole stage
         return !onMediaContent(el, e.clientX, e.clientY);
     }
     ```
     (`onMediaContent` bleibt unverändert: rechnet mit `naturalWidth/Height` und `getBoundingClientRect`, ob der Punkt wirklich auf dem Bildinhalt liegt.)
   - In `setupPopupZoom(overlay)`:
     - `mousemove`/`mouseleave`-Listener für `s34-pv-beside` und die `s34-pv-beside`-Cursor-Logik entfernen.
     - `mousedown`: nur starten, wenn das Bild gezoomt ist und nicht besideMedia:
       ```js
       stage.addEventListener('mousedown', e => {
           if (e.button !== 0 || !stage.classList.contains('s34-pv-zoomed')) return;
           if (besideMedia(e)) return;
           e.preventDefault();
           drag = { x: e.clientX, y: e.clientY, sl: stage.scrollLeft, st: stage.scrollTop, moved: false };
       });
       ```
     - `end`-Handler ohne Zoom-Toggle:
       ```js
       const end = () => {
           if (!drag) return;
           drag = null;
           stage.classList.remove('s34-pv-dragging');
       };
       ```
     - `wheel`-Handler (Ctrl+Scroll) und Drag-Panning bleiben.
2. **`src/26-popup.js`**
   - Klick-Handler-Kommentar anpassen: „A click beside the picture closes the popup; a click on the picture itself does nothing (setting)“. Guard bleibt:
     `if (act === 'close' && actEl.classList.contains('s34-pv-stage') && e.target !== actEl && !besideMedia(e)) return;`
     (Ziel `stage` → schließen; Ziel `img` mit besideMedia true → schließen; Ziel `img` auf dem Bild → return, nichts.)
3. **CSS**
   - `src/04-css-core.js`: in `.s34-pv-stage` `cursor: zoom-out;` entfernen.
   - `src/06f-css-popup-info.js`: `.s34-pv-stage img.s34-pv-media:not(.s34-pv-placeholder) { cursor: zoom-in; }` und `.s34-pv-stage.s34-pv-beside .s34-pv-media { cursor: zoom-out !important; }` entfernen; `.s34-pv-stage.s34-pv-strip img.s34-pv-media { cursor: zoom-out; }` entfernen. `.s34-pv-zoomed img` (`cursor: grab`), `.s34-pv-dragging` (`grabbing`) bleiben.
4. **`src/01-settings.js`**: Hint zu `popupBesideCloses`: „A click on the picture itself does nothing“.
5. **`src/24-tips-tour.js`**: Quick-Tip `Click the picture – Full size…` entfernen (Tipp `Click beside the picture – closes the popup` bleibt); Welcome-Karte `Full size` → `['🔍', 'Zoom', 'Ctrl + scroll (or a touchpad pinch) on the picture – zooms where the mouse is.']`. Historie in 24 nicht anfassen.
6. **Doku:** `src/00-header.js`: „A click beside the picture or a middle click closes the popup; a click on the picture itself does nothing.“; `README.md`: „Ctrl + scroll zooms a picture; theater mode hides the sidebar“ statt „Click-to-zoom…“.

**Test (jsdom):** Bild mit Hochformat-Stub (`naturalWidth=800`, `naturalHeight=1600`, Media-Rect 1000×600 → Inhalt von x=650 bis 950). `mousedown/mouseup/click` bei x=800 (Bild): Popup bleibt offen, `stage.classList.contains('s34-pv-zoomed')` ist `false`, auch beim zweiten Klick. Klick bei x=400 bzw. x=1000 (leere Streifen): Popup schließt. Zusätzlich `click` auf `stage`-Rand schließt. Keine `ReferenceError`/`TypeError` im Log.

---

## 8. Doku-Dateien (zusammenfassend)

Angepasst: `README.md`, `llms.txt`, `sleazyfork-description.md`, `src/README.md`, `src/00-header.js`.

- Alle aktuellen Feature-Listen, FAQ-Antworten, Screenshot-Tabellen und der Header-Kommentar beschreiben nur noch die vorhandenen Funktionen.
- Entfernt/umformuliert: Shortcuts/Hotkeys/Tastaturkarte, Batch-Select/Batch-Download, Phone/Android/Feed/Mobile-Hilfe, Popup-Kommentare, Auto next, Watch later, iCame, Upscale/Report/Note-Button im Popup, Klick-Zoom.
- README-Screenshot-Tabelle: Zeilen zu `comments.png` und `batch.png` entfernt/umgestellt (Favourites, Collection, Recent searches, Downloads, Stats, Settings).
- `src/00-header.js`: `@description` gekürzt (≤ 500 Zeichen), `@name`/`@namespace` unverändert.
- **Nicht angepasst:** CHANGELOG in `src/24-tips-tour.js` und „Since Beta…“-Einträge in `sleazyfork-description.md`.

---

## 9. Geänderte und gelöschte Dateien (Stand dieser Anpassung)

**Gelöscht (2):** `src/06h-css-phones.js`, `src/26o-phone-feed.js`

**Geändert (60):**
`README.md`, `llms.txt`, `sleazyfork-description.md`, `src/README.md`,
`src/00-header.js`, `src/01-settings.js`, `src/02-css-dark.js`, `src/04-css-core.js`, `src/05-css-buttons-tags.js`, `src/06a-css-thumbs-sidebar.js`, `src/06b-css-windows.js`, `src/06c-css-controls.js`, `src/06d-css-popup-side.js`, `src/06e-css-collections.js`, `src/06f-css-popup-info.js`, `src/06g-css-misc.js`, `src/06i-css-tour.js`, `src/06j-css-following.js`, `src/06k-css-account.js`, `src/07-css-search.js`, `src/08-css-settings.js`, `src/10-colour-modes.js`,
`src/11-helpers.js`, `src/12-downloads.js`, `src/13b-notes.js`, `src/13c-video-player.js`, `src/14-tag-buttons.js`, `src/14b-tag-menu.js`, `src/15-hover-cloudflare.js`, `src/16-search.js`, `src/19-settings-window.js`, `src/20-extras.js`, `src/20c-following.js`, `src/20d-screenshot-mode.js`, `src/20e-support.js`, `src/20h-api.js`, `src/21-batch-backup-privacy.js`, `src/22-popup-info.js`, `src/23-collections-stats.js`, `src/23b-collections-sync.js`, `src/23c-downloads-window.js`, `src/23d-folder-import.js`, `src/23e-look-alikes.js`, `src/23h-shuffle-search.js`, `src/23i-video-probe.js`, `src/24-tips-tour.js`,
`src/26-popup.js`, `src/26b-following-popup.js`, `src/26c-home.js`, `src/26d-account.js`, `src/26e-versions.js`, `src/26f-topnav.js`, `src/26g-account-one.js`, `src/26h-comments-page.js`, `src/26i-tags-page.js`, `src/26j-pools-page.js`, `src/26k-forum-page.js`, `src/26l-site-docs.js`, `src/26m-tag-count.js`, `src/27-phone-start.js`.

**Neu (nicht Teil des Builds):** `custom.md` (diese Datei).

**Build-Artefakt:** `Steamy34_v3.28.2-beta.user.js` (aus `src/*.js`). `Steamy34.user.js` im Root bleibt unverändert.

**Reine Kommentar-Änderungen:** `src/05-css-buttons-tags.js` („batch bar“ aus Kommentar) und `src/14-tag-buttons.js` („on a phone“ aus Kommentar).

**Temporär genutzt und wieder gelöscht:** `.freebuff/debug-popup.js`, `.freebuff/check-refs.js`, `.freebuff/edit.js`, `.freebuff/edit2.js`, `.freebuff/test-popup.js`, `.freebuff/test-click.js` (nichts davon im Projekt lassen; `.freebuff/project-id` nicht anfassen).

---

## 10. Prüfung / Abnahme

1. **Build:**
   ```
   powershell.exe -NoProfile -ExecutionPolicy Bypass -File build.ps1 -Force
   ```
   Erwartung: `Syntax check (Node.js): OK` und `Built Steamy34_v3.28.2-beta.user.js from 70 parts` (Teilezahl kann in einer neuen Original-Version anders sein).
2. **Grep-Check** (in `src/*.js`, außer `24-tips-tour.js`-Historie und Doku):
   - Shortcuts: `keyLabel|browseDirection|browseKeyText|followArtistByKey|CONFIG\.(downloadKey|browseKeys|favKey|collectKey|theaterKey|followKey|followingKey|markViewedKey|markDlKey|selectKey)|s34-hotkey|s34-kb|s34-wel-kb`
   - Batch: `batchDelay|selectMode|setSelectMode|toggleSelected|groupAction|groupFavourite|selectedPosts|collectSelected|renderBatchBar|batchDownload|batchUnfavourite|batchRunning|s34-batch|s34-selecting|s34-q-select|s34-selected`
   - Phone: `PHONE_CSS|isPhoneLayout|NO_HOVER|PHONE_MQ|thumbSizeKeys|THUMB_NO_HOVER|thumbButtonsHidden|longPressDone|setupThumbLongPress|openThumbSheet|setupPhoneMenu|setupPhoneFeed|openPhoneFeed|openMobileGuide|MOBILE_ANNOUNCE|PHONE_SVG|PHONE_ART|CONFIG\.(phoneFeed|thumbRowHeightPhone|thumbMinWidthPhone)|s34-phone|s34-mob|s34-menu-btn|s34-menu-overlay|s34-menu-tools|s34-tsheet|s34-sb-sheet|s34-sheet-open|s34-vfan-phone`
   - Popup-Comments: `s34-cm-section|s34-cm-|renderComments|readComments|addMoreCommentsButton|commentElement|commentsDone|linkifyInto|avatarColor|richText`
   - Popup-Sidebar: `autoNext|AUTO_KEY|s34-auto|startAutoNext|stopAutoNext|autoAdvance|renderAutoNext|setupAutoNext|s34-pv-later|s34-pv-icame|s34-pv-help|s34-pv-theaterbtn|s34-pv-report|s34-pv-notebtn|s34-report-why|toggleWatchLater|toggleLaterFor|inWatchLater|laterCollection|LATER_ID|styleICame|iCameDone|ICAME_KEY|sendICame|reportPost`
   - Klick-Zoom: `toggleZoom|s34-pv-beside|_s34ZoomAt`
   - Erwartung: **keine Treffer** in `src/*.js` (außer den genannten bekannten harmlosen Resten). Bekannte harmlose Reste, die in den Grep-Ausgaben vorkommen dürfen: `allowUpscale`/`CONFIG.allowUpscale` (Bildgröße, kein Popup-Upscale-Button), lokales `CLOCK_SVG` in `16-search.js`, `THEATER_SVG`/`THEATER_KEY`/`setTheater`/`.s34-pv-theater` (verbliebene Theater-Leiste, kein Einstiegsbutton), `.s34-pv-tbar`, `censorComments`, `#comment-list` (Website-Kommentare), `s34-cmenu*`/`.s34-cmenu-*` (Menüs, keine Kommentare), `s34-cm-pending` (Infinite-Scroll-Klasse), `'batch'` als interner Queue-Kind-String, sowie `24-tips-tour.js` CHANGELOG-Historie. `.s34-pv-notebtn` muss nach dem Cleanup **0 Treffer** haben (auch `13b-notes.js`).
3. **Browser-/jsdom-Smoke-Test Popup** (Vorlage in Abschnitt 4/7):
   - öffnet mit Herz, Info, Tags, Medium;
   - keine `.s34-auto`, `.s34-pv-later`, `.s34-pv-icame`, `.s34-pv-notebtn`, `.s34-pv-report`, `.s34-pv-help`, `.s34-pv-theaterbtn`, `.s34-cm-section`;
   - Klick auf Bild: offen, nicht gezoomt; Klick in leeren Streifen: zu;
   - keine Laufzeitfehler (außer erwarteten Netzwerkfehlern im Stub).
4. **Echter Browser:** Datei in Tampermonkey installieren/aktualisieren, Posts-Seite öffnen, Popup öffnen. Sichtprüfung: Sidebar wie gewünscht, Hintergrund einfarbig, Kommentare weg, Klick-Verhalten korrekt. (In der Entwicklung wurde nur jsdom + Build geprüft, kein echter Browserlauf.)

---

## 11. Wenn ein Original-Update kommt

1. Neuen Originalstand einlesen (Diff zum alten HEAD ansehen, neue/umbenannte Funktionen suchen).
2. Diese Datei Abschnitt für Abschnitt anwenden. Wenn Code verschoben wurde: nach den in Abschnitt 10 genannten Bezeichnern/Selektoren suchen und dieselbe Logik entfernen. Neue Shortcuts/Phone-CSS/Batch-Reste, die das Update hinzufügt, nach denselben Regeln mit entfernen (alle `CONFIG.*Key`-Hotkeys, `keydown`-Handler außer Esc/Enter/Tab, Phone-Media-Queries, `isPhoneLayout`-Zweige, Batch-Select-Code, Popup-Kommentare).
3. Historie (CHANGELOG, „Since Beta…“) stehen lassen; aktuelle Doku wieder anpassen.
4. Abschnitt 10 ausführen (Build, Greps, Popup-Smoke-Test), Build-Artefakt aktualisieren.
5. Kurzer Auftrag dafür: **„Lies custom.md und wende alle Änderungen erneut auf den neuen Originalstand an.“**
