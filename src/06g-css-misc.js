    const MISC_CSS = `
        /* Private notes (3.18) - pins. Colours from variables on the layer (13b-notes - not recoloured); !important where steamy34's general button / field styles would win */
        .s34-notes { position: fixed !important; z-index: 60 !important; pointer-events: none !important; font-family: system-ui, -apple-system, Segoe UI, sans-serif !important; }
        .s34-pv-overlay .s34-notes { z-index: 5 !important; }
        .s34-pv-overlay.s34-pv-blocked .s34-notes { display: none !important; }
        .s34-notes.s34-notes-draw { pointer-events: auto !important; cursor: crosshair !important; box-shadow: inset 0 0 0 2px var(--s34n-acc) !important; }
        .s34-notes .s34-pin { position: absolute !important; width: 0 !important; height: 0 !important; } /* (3.19: only the notes' pins - the search's 📌 has the same class) */
        .s34-pin-num { position: absolute !important; left: -13px !important; top: -13px !important; width: 26px !important; height: 26px !important; box-sizing: border-box !important; display: flex !important; align-items: center !important; justify-content: center !important; background: var(--s34n-acc) !important; color: var(--s34n-on-acc) !important; border: 2px solid var(--s34n-line) !important; border-radius: 0 !important; font: 800 12px/1 system-ui, sans-serif !important; cursor: pointer !important; pointer-events: auto !important; box-shadow: 0 0 0 1px var(--s34n-hair), 0 6px 16px var(--s34n-shadow) !important; transition: transform .12s !important; user-select: none !important; }
        .s34-pin-num:hover, .s34-pin-num:focus-visible, .s34-pin-editing .s34-pin-num { transform: scale(1.15) !important; outline: none !important; }
        .s34-pin-num:focus-visible, .s34-note-btn:focus-visible, .s34-note-editor textarea:focus-visible { outline: 2px solid #ff3df2 !important; outline-offset: 2px !important; }
        .s34-pin-text { position: absolute !important; left: 20px !important; top: -13px !important; z-index: 2 !important; width: max-content !important; min-width: 60px !important; max-width: 280px !important; padding: 6px 11px !important; box-sizing: border-box !important; background: var(--s34n-glass) !important; color: var(--s34n-text) !important; border: 1px solid var(--s34n-edge) !important; border-left: 3px solid var(--s34n-acc) !important; font: 13px/1.45 system-ui, sans-serif !important; white-space: pre-wrap !important; word-break: break-word !important; box-shadow: 0 14px 36px var(--s34n-shadow) !important; -webkit-backdrop-filter: blur(10px) !important; backdrop-filter: blur(10px) !important; pointer-events: none !important; opacity: 0 !important; transform: translateX(-4px) !important; transition: opacity .15s, transform .15s !important; }
        .s34-pin-left .s34-pin-text { left: auto !important; right: 20px !important; border-left: 1px solid var(--s34n-edge) !important; border-right: 3px solid var(--s34n-acc) !important; transform: translateX(4px) !important; }
        .s34-pin-num:hover + .s34-pin-text, .s34-pin-num:focus-visible + .s34-pin-text { opacity: 1 !important; transform: none !important; }
        .s34-pin-editing .s34-pin-text { display: none !important; }
        .s34-notes-hint { position: absolute !important; left: 50% !important; top: 12px !important; transform: translateX(-50%) !important; padding: 7px 12px !important; background: var(--s34n-glass) !important; color: var(--s34n-text) !important; border: 1px solid var(--s34n-edge) !important; font: 12px system-ui, sans-serif !important; white-space: nowrap !important; pointer-events: none !important; box-shadow: 0 10px 30px var(--s34n-shadow) !important; -webkit-backdrop-filter: blur(10px) !important; backdrop-filter: blur(10px) !important; }
        .s34-notes-hint b { color: var(--s34n-acc) !important; font-weight: 700 !important; }
        .s34-note-editor { position: absolute !important; z-index: 3 !important; width: 260px !important; margin: 22px 0 0 -13px !important; padding: 12px !important; box-sizing: border-box !important; background: var(--s34n-glass) !important; border: 1px solid var(--s34n-edge) !important; border-top: 3px solid var(--s34n-acc) !important; box-shadow: 0 24px 70px var(--s34n-shadow) !important; -webkit-backdrop-filter: blur(12px) !important; backdrop-filter: blur(12px) !important; pointer-events: auto !important; cursor: auto !important; }
        .s34-note-editor.s34-ed-left { margin-left: -247px !important; }
        .s34-note-editor.s34-ed-up { margin-top: 0 !important; transform: translateY(calc(-100% - 22px)) !important; }
        .s34-note-ed-head { display: flex !important; align-items: baseline !important; justify-content: space-between !important; gap: 8px !important; margin-bottom: 8px !important; color: var(--s34n-text) !important; font: 700 13px system-ui, sans-serif !important; }
        .s34-note-ed-head span { color: var(--s34n-muted) !important; font: 400 11px system-ui, sans-serif !important; }
        .s34-note-editor textarea { display: block !important; width: 100% !important; box-sizing: border-box !important; resize: vertical !important; min-height: 64px !important; margin: 0 !important; padding: 8px 10px !important; background: var(--s34n-field) !important; color: var(--s34n-text) !important; border: 1px solid var(--s34n-edge) !important; border-radius: 0 !important; box-shadow: none !important; font: 13px/1.5 system-ui, sans-serif !important; outline: none !important; }
        .s34-note-editor textarea:focus { border-color: var(--s34n-acc) !important; }
        .s34-note-editor textarea::placeholder { color: var(--s34n-muted) !important; }
        .s34-note-ed-row { display: flex !important; gap: 6px !important; margin-top: 10px !important; }
        .s34-note-btn { flex: 1 !important; padding: 7px 0 !important; text-align: center !important; border: 1px solid var(--s34n-edge) !important; background: var(--s34n-field) !important; color: var(--s34n-text) !important; font: 600 12px system-ui, sans-serif !important; cursor: pointer !important; user-select: none !important; }
        .s34-note-btn:hover, .s34-note-btn:focus-visible { border-color: var(--s34n-muted) !important; }
        .s34-note-btn.s34-note-save { flex: 1.4 !important; background: var(--s34n-acc) !important; border-color: transparent !important; color: var(--s34n-on-acc) !important; }
        .s34-note-btn.s34-note-del:hover { border-color: var(--s34n-danger) !important; color: var(--s34n-danger) !important; }
        .s34-note-ed-keys { margin-top: 8px !important; color: var(--s34n-muted) !important; font: 11px system-ui, sans-serif !important; }
        /* (3.19, #19) video controls in steamy34's look */
        .s34-vp { position: absolute; z-index: 6; transform: translateY(-100%); box-sizing: border-box; padding: 26px 10px 6px; display: flex; flex-direction: column; gap: 2px;
            background: linear-gradient(to top, rgba(0, 0, 0, .78), rgba(0, 0, 0, .35) 60%, transparent) !important; color: #fff !important;
            font: 600 12.5px/1 system-ui, -apple-system, Segoe UI, sans-serif; transition: opacity .2s; user-select: none; -webkit-user-select: none; text-align: left; }
        .s34-vp-host.s34-vp-idle .s34-vp { opacity: 0; pointer-events: none; }
        .s34-vp-host.s34-vp-idle, .s34-vp-host.s34-vp-idle video { cursor: none !important; }
        .s34-vp-row { display: flex; align-items: center; gap: 2px; min-width: 0; }
        .s34-vp-gap { flex: 1; }
        .s34-vp .s34-vp-btn { flex: none; display: inline-flex; align-items: center; justify-content: center; min-width: 34px; height: 34px; padding: 0 6px; box-sizing: border-box; border-radius: 8px; color: #fff !important; background: transparent !important; border: none !important; cursor: pointer; opacity: .9; }
        .s34-vp .s34-vp-btn:hover { background: rgba(255, 255, 255, .14) !important; opacity: 1; }
        .s34-vp .s34-vp-btn:focus-visible, .s34-vp-seek:focus-visible { outline: 2px solid #ff3df2; outline-offset: 1px; }
        .s34-vp .s34-vp-btn.s34-on { color: #ff3df2 !important; opacity: 1; }
        .s34-vp-rate { font-weight: 700; font-size: 12.5px; }
        .s34-vp-time { padding: 0 8px; font-variant-numeric: tabular-nums; white-space: nowrap; opacity: .92; }
        .s34-vp-vol { display: inline-flex; align-items: center; }
        .s34-vp input.s34-vp-volrange { -webkit-appearance: none; appearance: none; width: 0; opacity: 0; height: 4px; margin: 0 !important; padding: 0 !important; border: none !important; border-radius: 99px; cursor: pointer; transition: width .15s, opacity .15s, margin .15s;
            background: linear-gradient(to right, #fff var(--s34-vp-v, 100%), rgba(255, 255, 255, .3) var(--s34-vp-v, 100%)) !important; }
        .s34-vp-vol:hover input.s34-vp-volrange, .s34-vp input.s34-vp-volrange:focus { width: 76px; opacity: 1; margin: 0 6px 0 2px !important; }
        .s34-vp input.s34-vp-volrange::-webkit-slider-thumb { -webkit-appearance: none; width: 12px; height: 12px; border-radius: 50%; background: #fff; border: none; }
        .s34-vp input.s34-vp-volrange::-moz-range-thumb { width: 12px; height: 12px; border-radius: 50%; background: #fff; border: none; }
        .s34-vp-seek { position: relative; height: 16px; display: flex; align-items: center; cursor: pointer; touch-action: none; outline: none; }
        .s34-vp-track { position: relative; width: 100%; height: 4px; border-radius: 99px; background: rgba(255, 255, 255, .22) !important; overflow: hidden; transition: height .12s; }
        .s34-vp-seek:hover .s34-vp-track, .s34-vp-seek.s34-vp-dragging .s34-vp-track { height: 6px; }
        .s34-vp-buf { position: absolute; left: 0; top: 0; bottom: 0; width: 0; background: rgba(255, 255, 255, .32) !important; }
        .s34-vp-done { position: absolute; left: 0; top: 0; bottom: 0; width: 0; background: #ff3df2 !important; }
        .s34-vp-knob { position: absolute; top: 50%; width: 13px; height: 13px; margin: -6.5px 0 0 -6.5px; border-radius: 50%; background: #ff3df2 !important; box-shadow: 0 0 0 3px rgba(255, 255, 255, .9), 0 1px 4px rgba(0, 0, 0, .5); transform: scale(0); transition: transform .12s; pointer-events: none; }
        .s34-vp-seek:hover .s34-vp-knob, .s34-vp-seek.s34-vp-dragging .s34-vp-knob, .s34-vp-seek:focus-visible .s34-vp-knob { transform: scale(1); }
        .s34-vp-tip { position: absolute; bottom: 20px; transform: translateX(-50%); padding: 3px 7px; border-radius: 6px; background: rgba(16, 14, 20, .92) !important; color: #fff !important; font-size: 11.5px; font-variant-numeric: tabular-nums; opacity: 0; pointer-events: none; white-space: nowrap; transition: opacity .1s; }
        .s34-vp-seek:hover .s34-vp-tip { opacity: 1; }
        .s34-vp-narrow .s34-vp-loop, .s34-vp-narrow .s34-vp-rate { display: none; }
        .s34-vp-narrow .s34-vp-time { padding: 0 4px; font-size: 11.5px; }
        .s34-vp-big { position: absolute; z-index: 5; width: 64px; height: 64px; margin: -32px 0 0 -32px; border-radius: 50%; display: none; align-items: center; justify-content: center; pointer-events: none;
            background: rgba(0, 0, 0, .55) !important; color: #fff !important; border: 2px solid rgba(255, 255, 255, .85); box-shadow: 0 4px 18px rgba(0, 0, 0, .45); }
        .s34-vp-big svg { width: 28px; height: 28px; margin-left: 3px; }
        .s34-vp-host.s34-vp-paused .s34-vp-big { display: flex; }
        .s34-vp-host:fullscreen { background: #000 !important; display: flex; align-items: center; justify-content: center; }
        .s34-vp-host:fullscreen video { width: 100% !important; height: 100% !important; max-width: none !important; max-height: none !important; object-fit: contain; }
        /* Fluid Player (post pages): its bar and big button make way for ours */
        .s34-vp-fluid .fluid_controls_container, .s34-vp-fluid .fluid_initial_play, .s34-vp-fluid .fluid_initial_play_button_container, .s34-vp-fluid .fluid_html_on_pause_container, .s34-vp-fluid .fluid_timeline_preview_container { display: none !important; }
        /* the loop / speed under the video are in the bar now */
        html.s34-vp-on .s34-vopts .s34-vopt-loop, html.s34-vp-on .s34-vopts .s34-vopt-speed { display: none !important; }

        /* (3.19, #7) "Strip width 120 %" while you Ctrl + scroll a long strip */
        .s34-strip-zoom { position: fixed; left: 50%; bottom: 28px; transform: translate(-50%, 8px); z-index: 2147483600; padding: 7px 14px; border-radius: 999px; background: rgba(16, 14, 20, .9) !important; color: #f4f1f8 !important; border: 1px solid rgba(255, 255, 255, .14); font: 600 13px/1.2 system-ui, sans-serif; pointer-events: none; opacity: 0; transition: opacity .15s, transform .15s; }
        .s34-strip-zoom.s34-show { opacity: 1; transform: translate(-50%, 0); }
        /* the mark on thumbnails of posts with your notes */
        .s34-note-mark { position: absolute; left: 6px; bottom: 6px; z-index: 4; display: inline-flex; align-items: center; gap: 3px; height: 20px; min-width: 20px; padding: 0 5px; box-sizing: border-box; justify-content: center; background: var(--s34n-acc, #ff3df2) !important; color: var(--s34n-on-acc, #fff) !important; border: 1.5px solid rgba(255, 255, 255, .9); box-shadow: 0 1px 4px rgba(0, 0, 0, .45); font: 800 10px/1 system-ui, sans-serif; pointer-events: auto; cursor: default; transition: opacity .15s; }
        .s34-note-mark svg { display: block; color: inherit !important; }
        .s34-note-mark b { font-weight: 800; color: inherit !important; }
        span.thumb:hover .s34-note-mark { opacity: 0; pointer-events: none; }
        html.s34-tx-below span.thumb .s34-note-mark { bottom: calc(var(--s34-strip) + 6px); }
        html.s34-tx-below span.thumb:hover .s34-note-mark { opacity: 1; }
        /* (4.0, #2) Post page: rule34's picture column and ad column didn't shrink - at
           1280 px the page scrolled sideways (rule34's own layout too, by ~120 px) */
        #post-view > #right-col { min-width: 0 !important; }
        #post-view #right-col .flexi > div:not(.postViewSidebarRight) { min-width: 0 !important; }
        /* (3.20.1) Tags on the picture ("On the picture"): the mark covered
           them - it goes to the top left, under VID / NEW (and "+N versions" moves under it) */
        html.s34-tx-on span.thumb:has(.s34-tagbar) .s34-note-mark { bottom: auto; top: 6px; }
        html.s34-tx-on span.thumb:has(.s34-tagbar):has(.s34-badge, .s34-new-badge) .s34-note-mark { top: 30px; }
        html.s34-tx-on span.thumb:has(.s34-tagbar):has(.s34-note-mark) .s34-var-badge { top: 58px; }
        .s34-note-pagebtn { display: block; width: 100%; margin: 6px 0; padding: 7px 10px; box-sizing: border-box; border: 1px solid rgba(255, 255, 255, .14); border-radius: 0; background: #241d2b; color: #f2eef7; font: 600 12px system-ui, sans-serif; text-align: left; cursor: pointer; }
        .s34-note-pagebtn:hover { border-color: rgba(255, 61, 242, .6); }
        /* Saved search: "+N new" */
        .s34-sb-new {
            display: inline-block;
            margin-right: 5px;
            padding: 0 5px;
            border-radius: 4px;
            background-color: #e0457b !important;
            color: #fff !important;
            font-size: 10px;
            font-weight: 700;
            line-height: 16px;
        }

        /* Censored mode (X): every picture and video blurred - steamy34's
           own little icons (data: pictures) stay sharp. clip-path keeps the
           blur inside each picture's box. --s34-blur grows with the size on
           screen (20d-screenshot-mode.js) - 24px until it's measured. */
        html.s34-sfw img:not([src^="data:"]),
        html.s34-sfw video,
        html.s34-sfw canvas {
            filter: blur(var(--s34-blur, 24px)) saturate(.6) !important;
            clip-path: inset(0) !important;
        }
        /* (Beta 3.16.3) ...tag words: only artist / character / series / meta stay
           readable - general tags and ones of unknown type are blurred (20d) */
        html.s34-sfw .s34-chip:not(.s34-chip-artist):not(.s34-chip-character):not(.s34-chip-copyright):not(.s34-chip-metadata) .s34-chip-name,
        html.s34-sfw #tag-sidebar li:not(.tag-type-artist):not(.tag-type-character):not(.tag-type-copyright):not(.tag-type-metadata) > a,
        html.s34-sfw .s34-blm-chip:not(.s34-blm-artist):not(.s34-blm-character):not(.s34-blm-copyright):not(.s34-blm-metadata) .s34-blm-name,
        html.s34-sfw :is(.s34-pill, .s34-ft-chip):not(.s34-pill-artist):not(.s34-pill-character):not(.s34-pill-copyright):not(.s34-pill-metadata) :is(.s34-pill-text, .s34-ft-name),
        html.s34-sfw .s34-sfw-word {
            filter: blur(5px) !important;
            user-select: none;
        }
        /* ...and comments: text and names (setting censorComments) - on the
           site's own post and comment pages */
        html.s34-sfw-text :is(#comment-list [id^="cbody"], #comment-list .col1 a) {
            filter: blur(5px) !important;
            user-select: none;
        }
        /* (Beta 3.17.2, #16) the feedback note: bottom right, goes after 10 s (the line shows it) */
        .s34-fb-nudge { position: fixed; right: 18px; bottom: 18px; z-index: 100002; width: 300px; max-width: calc(100vw - 36px); box-sizing: border-box;
            display: grid; gap: 4px; padding: 12px 14px 14px; overflow: hidden;
            background-color: #1c1c20 !important; border: 1px solid #33333a !important; box-shadow: 0 12px 32px rgba(0,0,0,.55);
            font: 13px/1.4 system-ui, -apple-system, Segoe UI, sans-serif; color: #dcdce0 !important;
            opacity: 0; transform: translateY(10px); transition: opacity .25s ease, transform .25s ease; }
        .s34-fb-nudge.s34-show { opacity: 1; transform: none; }
        .s34-fb-nudge b { color: #fff !important; font-size: 13.5px; }
        .s34-fb-nudge span { color: #a9a9b3 !important; }
        .s34-fb-row { display: flex; align-items: center; gap: 8px; margin-top: 6px; }
        a.s34-fb-go:is(:link, :visited) { flex: 1; display: inline-flex; justify-content: center; align-items: center; height: 30px; background: linear-gradient(135deg, #ff5f8f, #8b3dff) !important; color: #fff !important; font-weight: 700; text-decoration: none; }
        .s34-fb-nudge .s34-fb-x { width: 30px; height: 30px; padding: 0 !important; border: 1px solid #3a3a44 !important; background: transparent !important; color: #a9a9b3 !important; cursor: pointer; }
        .s34-fb-nudge .s34-fb-x:hover { color: #fff !important; }
        .s34-fb-time { position: absolute; left: 0; bottom: 0; height: 2px; width: 100%; background: linear-gradient(90deg, #ff5f8f, #8b3dff); transform-origin: left; animation: s34-fb-time 10s linear forwards; }
        .s34-fb-nudge:hover .s34-fb-time { animation-play-state: paused; }
        @keyframes s34-fb-time { from { transform: scaleX(1); } to { transform: scaleX(0); } }
        /* "Info for a bug report" window */
        .s34-debug-win .s34-win-body { display: flex; flex-direction: column; gap: 12px; }
        .s34-debug-text {
            margin: 0;
            padding: 10px 12px;
            max-height: 44vh;
            overflow: auto;
            white-space: pre-wrap;
            word-break: break-word;
            border-radius: 8px;
            border: 1px solid #2e2e36 !important;
            background-color: #121216 !important;
            color: #dcdce0 !important;
            font: 12px/1.5 ui-monospace, Consolas, monospace;
            user-select: text;
        }
        .s34-debug-how { margin: 0; font-size: 12.5px; line-height: 1.5; opacity: .85; }
        .s34-debug-foot { display: flex; justify-content: flex-end; }
        .s34-debug-foot button {
            height: 32px;
            padding: 0 18px !important;
            border-radius: 8px;
            border: none !important;
            background: linear-gradient(135deg, #ffb347, #ff5f8f) !important;
            color: #fff !important;
            font: 600 13px system-ui, -apple-system, Segoe UI, sans-serif;
            cursor: pointer;
        }
        .s34-sfw-label {
            position: fixed;
            right: 12px;
            bottom: 12px;
            z-index: 100000;
            display: inline-flex;
            align-items: center;
            gap: 7px;
            height: 28px;
            padding: 0 6px 0 11px !important;
            border-radius: 999px;
            border: 1px solid rgba(255,255,255,0.18) !important;
            background-color: rgba(18,18,22,0.9) !important;
            color: #e8e8ee !important;
            font: 600 12px system-ui, -apple-system, Segoe UI, sans-serif;
            cursor: pointer;
            box-shadow: 0 4px 14px rgba(0,0,0,0.35);
        }
        .s34-sfw-label span { color: inherit !important; }

        /* Ad spaces with an ad blocker on (right column, the box above the
           posts) - posts use the space */
        .s34-empty-col { display: none !important; }
        /* Until the check (ad blocker seen last time): out of the layout */
        html.s34-adcol-early .content ~ span:has(.postListSidebarRight),
        html.s34-adcol-early .content ~ .postListSidebarRight,
        html.s34-adcol-early :is(span, div):has(~ .image-list):has(ins):not([class*="s34-"]) {
            position: absolute !important;
            visibility: hidden !important;
            pointer-events: none !important;
        }

        /* Small icon buttons (popup ✕ ? Theater, message ✕, window ✕): real
           buttons for the keyboard, but without the page's button look */
        .s34-pv-top .s34-pv-iconbtn,
        .s34-pv-top .s34-pv-iconbtn:hover {
            background: transparent !important;
            margin: 0 !important;
            font: inherit;
            line-height: 1;
            cursor: pointer;
        }
        .s34-pv-top .s34-pv-close { border: none !important; padding: 0 6px !important; font-size: 18px; }
        .s34-cf-panel .s34-close { border: none !important; }
        /* Keyboard focus: a clear ring (mouse clicks don't show it) */
        .s34-pv-iconbtn:focus-visible, .s34-toast-close:focus-visible, .s34-close:focus-visible,
        .s34-gear:focus-visible, .s34-blbtn:focus-visible, .s34-dl-btn:focus-visible {
            outline: 2px solid #b48cff !important;
            outline-offset: 2px;
        }

        /* Icons on dark buttons keep the button's colour (White mode would
           otherwise paint them dark - dark on dark) */
        .s34-fav-btn svg, .s34-dl-mark svg, .s34-pv-tbar svg { color: inherit !important; }
        .s34-vopt-tools { display: grid; grid-template-columns: 1fr 1fr 2fr; gap: 6px; flex: 0 0 100%; margin-top: 0; }
        .s34-vopt-tools button { height: 28px; padding: 0 8px; border-radius: 8px; border: 1px solid rgba(255,255,255,.14) !important; background: rgba(255,255,255,.04) !important; color: inherit !important; font: 600 12px system-ui, sans-serif; cursor: pointer; white-space: nowrap; }
        .s34-vopt-tools button.s34-on { border-color: #8ab4f8 !important; color: #cfe0ff !important; }
        /* ...and the shapes inside them: the colour-mode rule paints every
           element grey, which turned favourited hearts grey instead of red */
        .s34-fav-btn svg *, .s34-pv-fav svg *, .s34-dl-mark svg *, .s34-pv-tbar svg * { color: inherit !important; }

    `;

