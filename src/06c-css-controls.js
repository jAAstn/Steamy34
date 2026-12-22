    const CONTROLS_CSS = `
        /* Loading circle while ♥ / ▲ wait for the site */
        .s34-spin {
            display: inline-block;
            flex: none;
            width: 11px;
            height: 11px;
            margin-left: 6px;
            box-sizing: border-box;
            border: 2px solid currentColor;
            border-right-color: transparent;
            border-radius: 50%;
            vertical-align: -1px;
            animation: s34-spin .7s linear infinite;
        }
        @keyframes s34-spin { to { transform: rotate(360deg); } }
        .s34-busy { cursor: progress !important; }
        /* Thumbnail heart: the circle replaces the heart */
        .s34-fav-btn.s34-busy { opacity: 1 !important; }
        .s34-fav-btn.s34-busy svg { display: none; }
        .s34-fav-btn .s34-spin { margin: 0; width: 12px; height: 12px; }

        /* ---- Settings window: sections left, one section at a time ---- */
        .s34-set {
            width: min(860px, calc(100vw - 32px));
            height: min(640px, calc(100vh - 48px));
            display: grid;
            grid-template-columns: 220px minmax(0, 1fr);
            border-radius: 18px;
            overflow: hidden;
            background-color: #17161c !important;
            border: 1px solid rgba(255,255,255,0.08) !important;
            box-shadow: 0 30px 80px rgba(0,0,0,0.7);
            color: #e8e8ee !important;
            font: 13px/1.45 system-ui, -apple-system, Segoe UI, sans-serif;
            text-align: left !important;
            animation: s34-blm-in .16s ease-out;
        }
        .s34-set-nav {
            display: flex;
            flex-direction: column;
            gap: 4px;
            padding: 18px 12px;
            background-color: #121116 !important;
            border-right: 1px solid rgba(255,255,255,0.06) !important;
            min-height: 0;
            overflow-y: auto;
        }
        .s34-set-brand { display: flex; align-items: center; gap: 10px; padding: 0 6px 14px; }
        .s34-set-brand img { width: 36px; height: 36px; border-radius: 10px; }
        .s34-set-brand b { display: block; font-size: 15px; }
        .s34-set-brand span { font-size: 11px; opacity: .5; }
        .s34-set-nav nav { display: flex; flex-direction: column; gap: 2px; }
        /* Search settings (in the header) and its results */
        .s34-set .s34-set-search {
            margin-left: auto;
            width: 210px;
            max-width: 45%;
            height: 30px;
            box-sizing: border-box;
            padding: 0 10px !important;
            border-radius: 8px;
            font-size: 12.5px;
            background-color: #1a1a1f !important;
            border: 1px solid #34343c !important;
            color: #e6e6ea !important;
        }
        .s34-set-results { padding: 4px !important; }
        .s34-set .s34-set-hit-btn {
            display: grid;
            grid-template-columns: minmax(0, 1fr) auto;
            gap: 1px 12px;
            width: 100%;
            text-align: left;
            padding: 9px 12px !important;
            border: none !important;
            border-radius: 8px;
            background: none !important;
            color: inherit !important;
            cursor: pointer;
            font: inherit;
        }
        .s34-set .s34-set-hit-btn:hover, .s34-set .s34-set-hit-btn:focus-visible { background-color: rgba(255,255,255,0.05) !important; }
        .s34-set-hit-btn span { font-weight: 600; font-size: 13px; }
        .s34-set-hit-btn small { grid-column: 1; font-size: 11.5px; opacity: .55; white-space: normal !important; }
        .s34-set-hit-btn em { grid-column: 2; grid-row: 1 / span 2; align-self: center; font-style: normal; font-size: 11px; opacity: .6; white-space: nowrap; }
        .s34-set-nohit { padding: 14px; opacity: .6; }
        @keyframes s34-set-flash { 0%, 40% { background-color: rgba(255,95,143,0.18); } 100% { background-color: transparent; } }
        .s34-set-row.s34-set-flash { animation: s34-set-flash 1.8s ease-out; }
        .s34-set-nav nav button {
            display: flex;
            align-items: center;
            gap: 10px;
            width: 100%;
            height: 36px;
            padding: 0 10px !important;
            border-radius: 9px;
            border: none !important;
            background: transparent !important;
            color: #b8b8c2 !important;
            font: 600 13px system-ui, -apple-system, Segoe UI, sans-serif;
            text-align: left;
            cursor: pointer;
        }
        .s34-set-nav nav button svg { flex: none; display: block; opacity: .8; }
        .s34-set-nav nav button:hover { background-color: rgba(255,255,255,0.05) !important; color: #fff !important; }
        .s34-set-nav nav button.s34-on { background-color: rgba(255,95,143,0.14) !important; color: #ff8fb0 !important; }
        .s34-set-nav nav button.s34-on svg { opacity: 1; }
        .s34-set-safe {
            margin-top: auto;
            display: flex;
            gap: 8px;
            align-items: flex-start;
            padding: 10px;
            border-radius: 10px;
            font-size: 11px;
            line-height: 1.4;
            color: #9fd9b4 !important;
            background-color: rgba(46,160,90,0.08) !important;
        }
        .s34-set-safe svg { flex: none; width: 15px; height: 15px; margin-top: 1px; }
        /* Discord invite (Beta 3.6): always in reach, under the menu */
        a.s34-set-discord:is(:link, :visited) {
            margin-top: 8px;
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 9px 11px;
            border-radius: 10px;
            background-color: #5865f2 !important;
            color: #fff !important;
            text-decoration: none !important;
        }
        a.s34-set-discord:hover { background-color: #4752c4 !important; color: #fff !important; }
        .s34-set-discord svg { flex: none; width: 20px; height: 20px; color: #fff !important; }
        .s34-set-discord svg * { color: inherit !important; }
        .s34-set-discord span { display: flex; flex-direction: column; min-width: 0; line-height: 1.25; color: #fff !important; }
        .s34-set-discord b { font-size: 12.5px; color: #fff !important; }
        .s34-set-discord small { font-size: 11px; opacity: .85; color: #fff !important; }
        .s34-set-main { display: flex; flex-direction: column; min-width: 0; min-height: 0; }
        .s34-set-head { display: flex; align-items: center; padding: 18px 22px 10px; }
        .s34-set-head h2 { margin: 0 !important; font-size: 19px !important; font-weight: 800; color: #fff !important; flex: 1; }
        .s34-set .s34-set-x {
            width: 32px; height: 32px; padding: 0 !important; border-radius: 10px; border: none !important;
            background-color: rgba(255,255,255,0.06) !important; color: #e8e8ee !important; cursor: pointer; font-size: 14px;
        }
        .s34-set .s34-set-x:hover { background-color: rgba(255,255,255,0.12) !important; }
        .s34-set-body { flex: 1; min-height: 0; overflow-y: auto; padding: 4px 22px 18px; }
        .s34-set-page { display: flex; flex-direction: column; gap: 12px; }
        .s34-set-card {
            border-radius: 14px;
            background-color: rgba(255,255,255,0.03) !important;
            border: 1px solid rgba(255,255,255,0.07) !important;
        }
        .s34-set-card[hidden] { display: none; }
        .s34-set-row {
            display: flex;
            align-items: center;
            gap: 14px;
            min-height: 52px;
            padding: 8px 14px;
            border-top: 1px solid rgba(255,255,255,0.06) !important;
        }
        .s34-set-row:first-child { border-top: none !important; }
        .s34-set-label { flex: 1; min-width: 0; display: flex; flex-direction: column; cursor: pointer; }
        /* always wrap (the site's own label styles would keep them on one line) */
        .s34-set-label span, .s34-set-label small { white-space: normal !important; overflow-wrap: anywhere; }
        .s34-set-label span { font-weight: 600; font-size: 13px; }
        .s34-set-label small { font-size: 11.5px; opacity: .55; margin-top: 1px; line-height: 1.4; }
        .s34-set-plain p, .s34-set-row { white-space: normal !important; }
        .s34-set-ctl { flex: none; display: flex; align-items: center; gap: 6px; }
        /* (Beta 3.14) your own file name pattern: field, placeholders, ready-made ones, the example */
        .s34-set-row:has(.s34-fn-ctl) { flex-wrap: wrap; }
        .s34-set-row[hidden] { display: none !important; }
        .s34-set-ctl.s34-fn-ctl { flex: 1 1 100%; flex-direction: column; align-items: stretch; gap: 8px; margin-top: 8px; }
        .s34-set .s34-fn-ctl input[type="text"] { width: 100% !important; max-width: none !important; text-align: left !important; box-sizing: border-box; font-family: ui-monospace, Consolas, monospace; }
        .s34-fn-chips, .s34-fn-presets { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; }
        .s34-fn-presets span { font-size: 11px; opacity: .6; margin-right: 2px; }
        .s34-set .s34-fn-chips button, .s34-set .s34-fn-presets button { padding: 3px 8px !important; border: 1px solid rgba(255,255,255,.14) !important; background: rgba(255,255,255,.04) !important;
            color: inherit !important; font: 600 11.5px ui-monospace, Consolas, monospace; cursor: pointer; }
        .s34-set .s34-fn-chips button:hover, .s34-set .s34-fn-presets button:hover { border-color: #ff5f8f !important; }
        .s34-fn-example { padding: 7px 10px; background: rgba(255,255,255,.04); border: 1px solid rgba(255,255,255,.08); font: 12px ui-monospace, Consolas, monospace; overflow-wrap: anywhere; }
        .s34-set-ctl.s34-folder-ctl { flex: 0 1 auto; flex-wrap: wrap; justify-content: flex-end; max-width: 60%; }
        .s34-folder-name { font-size: 12.5px; font-weight: 600; overflow-wrap: anywhere; }
        .s34-folder-note { font-size: 11.5px; opacity: .7; text-align: right; white-space: normal !important; overflow-wrap: anywhere; max-width: 260px; }
        .s34-set .s34-set-ctl select, .s34-set .s34-set-ctl input[type="number"], .s34-set .s34-set-ctl input[type="text"] {
            height: 32px;
            box-sizing: border-box;
            padding: 0 10px !important;
            border-radius: 9px;
            font-size: 12.5px;
            background-color: #24232b !important;
            border: 1px solid rgba(255,255,255,0.12) !important;
            color: #e8e8ee !important;
        }
        .s34-set .s34-set-ctl select { min-width: 170px; cursor: pointer; }
        .s34-set .s34-set-ctl input[type="number"] { width: 84px; }
        .s34-set .s34-set-ctl input[type="text"] { width: 84px; text-align: center; }
        .s34-set .s34-set-ctl .s34-hotkey { width: 110px !important; font-weight: 700; cursor: pointer; }
        .s34-set .s34-unit { font-size: 11.5px; opacity: .55; }
        /* Switch */
        .s34-sw { position: relative; display: inline-block; width: 40px; height: 22px; cursor: pointer; }
        .s34-sw input { position: absolute; opacity: 0; width: 0; height: 0; }
        .s34-sw-track {
            position: absolute;
            inset: 0;
            border-radius: 999px;
            background-color: #3a3a44 !important;
            transition: background-color .15s;
        }
        .s34-sw-track::after {
            content: '';
            position: absolute;
            top: 3px;
            left: 3px;
            width: 16px;
            height: 16px;
            border-radius: 50%;
            background-color: #fff;
            box-shadow: 0 1px 3px rgba(0,0,0,0.4);
            transition: transform .15s;
        }
        .s34-sw input:checked + .s34-sw-track { background: linear-gradient(135deg, #ff5f8f, #8b3dff) !important; }
        .s34-sw input:checked + .s34-sw-track::after { transform: translateX(18px); }
        .s34-sw input:focus-visible + .s34-sw-track { outline: 2px solid #8b3dff; outline-offset: 2px; }
        /* (3.28.3, a Fable cleanup) 'all: unset' took the focus ring off steamy34's buttons:
           keyboard users see where they are again (only on keyboard focus, never on a click) */
        :is(button, a, [role="button"], [tabindex], select, summary)[class*="s34-"]:focus-visible { outline: 2px solid #8b3dff !important; outline-offset: 2px !important; }
        .s34-set .s34-set-advbtn {
            align-self: flex-start;
            padding: 4px 6px !important;
            border: none !important;
            background: transparent !important;
            color: #9a9aa3 !important;
            font: 600 12px system-ui, -apple-system, Segoe UI, sans-serif;
            cursor: pointer;
        }
        .s34-set .s34-set-advbtn:hover { color: #fff !important; }
        .s34-set-plain { padding: 4px 16px 14px; }
        .s34-set-cardhead { margin: 14px 0 4px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #ff8fa3 !important; }
        .s34-set-plain p { margin: 0 0 10px !important; font-size: 12.5px; opacity: .8; }
        .s34-set-plain a { color: #8ab4f8 !important; }
        .s34-set-ver { opacity: .45 !important; font-size: 11.5px !important; }
        .s34-set-actions { display: flex; flex-wrap: wrap; gap: 8px; }
        .s34-set .s34-set-btn, .s34-set .s34-btn {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            height: 34px;
            padding: 0 14px !important;
            border-radius: 10px;
            border: 1px solid rgba(255,255,255,0.12) !important;
            background-color: rgba(255,255,255,0.06) !important;
            color: #e8e8ee !important;
            font: 600 12.5px system-ui, -apple-system, Segoe UI, sans-serif;
            white-space: nowrap;
            cursor: pointer;
        }
        .s34-set .s34-set-btn:hover, .s34-set .s34-btn:hover { border-color: #ff5f8f !important; }
        .s34-set .s34-set-btn.s34-set-primary {
            border: none !important;
            background: linear-gradient(135deg, #ff5f8f, #8b3dff) !important;
            color: #fff !important;
            padding: 0 20px !important;
        }
        .s34-set .s34-set-btn.s34-set-danger, .s34-set .s34-btn.s34-danger { border-color: rgba(255,80,100,0.5) !important; color: #ff8a9a !important; }
        .s34-set .s34-set-tourbtn { margin-right: auto; }
        .s34-set-foot {
            display: flex;
            align-items: center;
            justify-content: flex-end;
            gap: 8px;
            padding: 12px 22px;
            border-top: 1px solid rgba(255,255,255,0.07) !important;
        }
        .s34-set-dirty { margin-right: auto; font-size: 12px; color: #ffcf8a !important; }
        .s34-set-dirty[hidden] { display: none; }
        /* Privacy section inside the settings window */
        .s34-set .s34-privacy-clear {
            height: 26px; padding: 0 10px !important; border-radius: 7px; cursor: pointer; font-size: 11.5px;
            background: transparent !important; border: 1px solid rgba(255,255,255,0.14) !important; color: #dcdce0 !important;
        }
        .s34-set .s34-privacy-clear:hover:not(:disabled) { border-color: #ff4d6d !important; color: #ff8fa3 !important; }
        .s34-set .s34-privacy-clear:disabled { opacity: .35; cursor: default; }
        .s34-set .s34-privacy-list { border-color: rgba(255,255,255,0.07) !important; }
        .s34-set .s34-privacy-row { border-color: rgba(255,255,255,0.06) !important; }
        @media (max-width: 640px) {
            .s34-set { grid-template-columns: 1fr; grid-template-rows: auto minmax(0, 1fr); }
            .s34-set-nav { flex-direction: row; overflow-x: auto; padding: 10px; border-right: none !important; }
            .s34-set-brand, .s34-set-safe { display: none; }
            a.s34-set-discord:is(:link, :visited) { margin: 0 0 0 6px; padding: 6px 9px; flex: none; }
            .s34-set-discord span { display: none; } /* just the logo at the end of the row */
            .s34-set-nav nav { flex-direction: row; }
            .s34-set-nav nav button span { white-space: nowrap; }
        }

        /* Cloudflare check (Beta 3.6.3): big and centred at the bottom, with a
           pulse that keeps going - without the check nothing loads, so it must
           not be missed. (Beta 3.5 had a small pill in the corner.) */
        /* (Beta 3.17.2, #8) louder while it waits: --s34-cfx climbs from 0 to 1 (3 s after
           it shows, over ~15 s) - the glow grows, the pulse speeds up, the panel takes on the
           mode's accent colour */
        @keyframes s34-cf-glow {
            0%, 100% { box-shadow: 0 10px 30px rgba(0,0,0,0.55), 0 0 calc(14px + var(--s34-cfx, 0) * 16px) rgba(255,95,143,0.35), 0 0 calc(30px + var(--s34-cfx, 0) * 30px) rgba(139,61,255,0.22); }
            50%      { box-shadow: 0 10px 30px rgba(0,0,0,0.55), 0 0 calc(26px + var(--s34-cfx, 0) * 34px) rgba(255,95,143,0.75), 0 0 calc(56px + var(--s34-cfx, 0) * 60px) rgba(139,61,255,0.55); }
        }
        @keyframes s34-cf-ring {
            0%   { transform: scale(1, 1); opacity: .85; }
            100% { transform: scale(1.08, 1.45); opacity: 0; }
        }
        .s34-cf-pill {
            position: fixed;
            left: 50%;
            bottom: 22px;
            z-index: 100003;
            display: flex;
            align-items: center;
            gap: 14px;
            max-width: calc(100vw - 24px);
            box-sizing: border-box;
            padding: 10px 10px 10px 12px;
            border-radius: 999px;
            border: 2px solid transparent !important;
            --s34-cfx: 0;
            background: linear-gradient(color-mix(in srgb, #ff5f8f calc(var(--s34-cfx) * 30%), rgba(24,22,30,0.98)), color-mix(in srgb, #8b3dff calc(var(--s34-cfx) * 30%), rgba(24,22,30,0.98))) padding-box,
                        linear-gradient(135deg, #ff5f8f, #8b3dff) border-box !important;
            color: #e8e8ee !important;
            font: 14px/1.3 system-ui, -apple-system, Segoe UI, sans-serif;
            text-align: left;
            box-shadow: 0 10px 30px rgba(0,0,0,0.55), 0 0 14px rgba(255,95,143,0.35), 0 0 30px rgba(139,61,255,0.22);
            opacity: 0;
            transform: translate(-50%, 16px);
            transition: opacity .25s ease, transform .25s ease;
            animation: s34-cf-glow calc(1.8s - var(--s34-cfx) * 0.9s) ease-in-out infinite;
        }
        /* a ring that keeps rippling outwards */
        .s34-cf-pill::after {
            content: '';
            position: absolute;
            inset: -2px;
            border-radius: inherit;
            border: calc(2px + var(--s34-cfx, 0) * 2px) solid #ff5f8f;
            pointer-events: none;
            animation: s34-cf-ring calc(1.8s - var(--s34-cfx, 0) * 0.9s) ease-out infinite;
        }
        .s34-cf-pill.s34-show { opacity: 1; transform: translate(-50%, 0); }
        /* Messages and the download bar move up above it */
        body:has(.s34-cf-pill.s34-show) .s34-toasts,
        body:has(.s34-cf-pill.s34-show) .s34-batch { bottom: 104px; }
        @media (max-width: 760px) {
            .s34-cf-pill {
                bottom: calc(12px + env(safe-area-inset-bottom, 0px));
                width: calc(100vw - 24px);
                gap: 12px;
            }
            .s34-cf-pill-text b, .s34-cf-pill-text small { white-space: normal !important; }
            .s34-cf-pill { padding-left: 16px; gap: 10px; }
            .s34-cf-pill .s34-cf-pill-icon { display: none; }
            .s34-cf-pill .s34-cf-pill-text b { font-size: 15px; }
            .s34-cf-pill.s34-cf-pill .s34-cf-pill-solve { padding: 0 18px !important; } /* (doubled: beats the rule further down) */
            html.s34-sfw .s34-cf-pill { bottom: calc(56px + env(safe-area-inset-bottom, 0px)); }
            body:has(.s34-cf-pill.s34-show) .s34-toasts,
            body:has(.s34-cf-pill.s34-show) .s34-batch { bottom: calc(96px + env(safe-area-inset-bottom, 0px)); }
        }
        /* Not needed while the check window itself is open */
        body:has(.s34-cf-overlay) .s34-cf-pill { opacity: 0; pointer-events: none; }
        .s34-cf-pill-icon {
            flex: none;
            width: 40px;
            height: 40px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(135deg, rgba(255,95,143,0.22), rgba(139,61,255,0.22)) !important;
            color: #ff8fb0 !important;
        }
        .s34-cf-pill-icon svg { display: block; }
        .s34-cf-pill .s34-cf-pill-icon svg { width: 22px; height: 22px; }
        .s34-cf-inline .s34-cf-pill-icon { width: 28px; height: 28px; }
        /* ? with the explanation (hover, focus or tap) */
        .s34-cf-why {
            flex: none;
            width: 26px;
            height: 26px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 1.5px solid rgba(255,255,255,0.28) !important;
            color: #d6d6de !important;
            font: 700 14px system-ui, -apple-system, Segoe UI, sans-serif;
            cursor: help;
            outline: none;
        }
        .s34-cf-why:hover, .s34-cf-why:focus-visible, .s34-cf-why.s34-on { border-color: #ff5f8f !important; color: #fff !important; }
        .s34-cf-why-pop {
            position: absolute;
            left: 50%;
            bottom: calc(100% + 14px);
            width: min(380px, calc(100vw - 24px));
            box-sizing: border-box;
            padding: 14px 16px;
            border-radius: 14px;
            border: 1px solid rgba(255,95,143,0.45) !important;
            background-color: #1c1a22 !important;
            color: #cfcfd8 !important;
            font: 400 13px/1.5 system-ui, -apple-system, Segoe UI, sans-serif;
            box-shadow: 0 12px 32px rgba(0,0,0,0.6);
            cursor: default;
            opacity: 0;
            visibility: hidden;
            transform: translate(-50%, 6px);
            transition: opacity .15s ease, transform .15s ease, visibility .15s;
        }
        .s34-cf-why-pop b { color: #fff !important; }
        .s34-cf-why-pop > b:first-child { display: block; margin-bottom: 4px; font-size: 14px; }
        .s34-cf-why:hover .s34-cf-why-pop, .s34-cf-why:focus-visible .s34-cf-why-pop, .s34-cf-why.s34-on .s34-cf-why-pop { opacity: 1; visibility: visible; transform: translate(-50%, 0); }
        .s34-cf-pill-text { display: flex; flex-direction: column; min-width: 0; }
        .s34-cf-pill-text { flex: 1; } .s34-cf-pill-text b { font-size: 16px; color: #f2f2f6 !important; white-space: nowrap; }
        .s34-cf-pill-text small { font-size: 13px; color: #a9a9b3 !important; white-space: nowrap; }
        .s34-cf-pill-text small kbd { display: inline-block; min-width: 18px; padding: 0 5px; margin: 0 1px; border: 1px solid rgba(255,255,255,.25); border-bottom-width: 2px; font: 700 11px/16px system-ui, sans-serif; text-align: center; color: #f2f2f6 !important; }
        @media (max-width: 760px) { .s34-cf-pill-text .s34-cf-key { display: none; } }
        .s34-cf-pill .s34-cf-pill-solve, .s34-cf-inline .s34-cf-pill-solve {
            flex: none;
            height: 28px;
            padding: 0 13px !important;
            border-radius: 999px;
            border: none !important;
            background: linear-gradient(135deg, #ff5f8f, #8b3dff) !important;
            color: #fff !important;
            font: 700 12px system-ui, -apple-system, Segoe UI, sans-serif;
            cursor: pointer;
            box-shadow: 0 0 12px rgba(255,95,143,0.35);
        }
        .s34-cf-pill .s34-cf-pill-solve { height: 42px; padding: 0 24px !important; font-size: 15px; }
        .s34-cf-pill .s34-cf-pill-solve:hover, .s34-cf-inline .s34-cf-pill-solve:hover { filter: brightness(1.12); box-shadow: 0 0 16px rgba(255,95,143,0.55); }
        .s34-cf-pill .s34-cf-pill-x {
            flex: none;
            width: 24px;
            height: 24px;
            padding: 0 !important;
            border-radius: 50%;
            border: none !important;
            background: transparent !important;
            color: #8a8a94 !important;
            font-size: 11px;
            cursor: pointer;
        }
        .s34-cf-pill .s34-cf-pill-x:hover { color: #e8e8ee !important; background-color: rgba(255,255,255,0.08) !important; }
        /* The same, right where something stopped (end of the list, popup tags) */
        .s34-cf-inline {
            display: inline-flex;
            align-items: center;
            gap: 10px;
            margin: 6px auto;
            padding: 6px 6px 6px 8px;
            border-radius: 999px;
            border: 1.5px solid transparent !important;
            background: linear-gradient(rgba(24,22,30,0.97), rgba(24,22,30,0.97)) padding-box,
                        linear-gradient(135deg, #ff5f8f, #8b3dff) border-box !important;
            color: #e8e8ee !important;
            font: 12.5px/1.3 system-ui, -apple-system, Segoe UI, sans-serif;
            text-align: left;
            animation: s34-cf-glow 1.6s ease-in-out 3;
            box-shadow: 0 6px 18px rgba(0,0,0,0.35), 0 0 10px rgba(255,95,143,0.30), 0 0 22px rgba(139,61,255,0.18);
        }
        .s34-cf-inline-text { color: inherit !important; }
        .s34-pv-tags .s34-cf-inline { display: flex; margin: 10px 0; }
        @media (prefers-reduced-motion: reduce) {
            .s34-cf-pill, .s34-cf-pill::after, .s34-cf-inline { animation: none; }
            .s34-cf-pill { transition: none; }
        }

        /* Search: 5th filter (Rating) uses the whole row */
        .s34-sb-filters .s34-sb-filter:last-child:nth-child(odd) { grid-column: 1 / -1; }

    `;

