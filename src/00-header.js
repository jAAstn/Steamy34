// ==UserScript==
// @name         Steamy34
// @namespace    https://linktr.ee/steamycorner
// @version      3.28.3-beta
// @license      CC-BY-NC-SA-4.0
// @author       steamycorner
// @homepageURL  https://sleazyfork.org/en/scripts/606445-steamy34
// @supportURL   https://sleazyfork.org/en/scripts/606445-steamy34/feedback
// @icon         data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NCA2NCIgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0Ij48cmVjdCB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIGZpbGw9IiMwNTA0MDciLz48ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtMC45IDApIj48ZyBmaWxsPSJub25lIiBzdHJva2U9IiMzOWYzZmYiIHN0cm9rZS13aWR0aD0iMi4wIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xNiAzMGgyOHY4YTEyIDEyIDAgMCAxLTEyIDEyaC00YTEyIDEyIDAgMCAxLTEyLTEyeiIvPjxwYXRoIGQ9Ik00NCAzM2gzYTUgNSAwIDAgMSAwIDEwaC0zIi8+PHBhdGggZD0iTTI2IDI0Yy0yLjYtMi42IDIuNi00LjYgMC03LjJzMi42LTQuNCAwLTYuOCIvPjxwYXRoIGQ9Ik0zNSAyNGMtMi42LTIuNiAyLjYtNC42IDAtNy4yczIuNi00LjQgMC02LjgiLz48L2c+PC9nPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDAuOSAwLjI3KSI+PGcgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmYzZGYyIiBzdHJva2Utd2lkdGg9IjIuMCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj48cGF0aCBkPSJNMTYgMzBoMjh2OGExMiAxMiAwIDAgMS0xMiAxMmgtNGExMiAxMiAwIDAgMS0xMi0xMnoiLz48cGF0aCBkPSJNNDQgMzNoM2E1IDUgMCAwIDEgMCAxMGgtMyIvPjxwYXRoIGQ9Ik0yNiAyNGMtMi42LTIuNiAyLjYtNC42IDAtNy4yczIuNi00LjQgMC02LjgiLz48cGF0aCBkPSJNMzUgMjRjLTIuNi0yLjYgMi42LTQuNiAwLTcuMnMyLjYtNC40IDAtNi44Ii8+PC9nPjwvZz48ZyBmaWxsPSJub25lIiBzdHJva2U9IiNmZmZmZmYiIHN0cm9rZS13aWR0aD0iMi4wIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xNiAzMGgyOHY4YTEyIDEyIDAgMCAxLTEyIDEyaC00YTEyIDEyIDAgMCAxLTEyLTEyeiIvPjxwYXRoIGQ9Ik00NCAzM2gzYTUgNSAwIDAgMSAwIDEwaC0zIi8+PHBhdGggZD0iTTI2IDI0Yy0yLjYtMi42IDIuNi00LjYgMC03LjJzMi42LTQuNCAwLTYuOCIvPjxwYXRoIGQ9Ik0zNSAyNGMtMi42LTIuNiAyLjYtNC42IDAtNy4yczIuNi00LjQgMC02LjgiLz48L2c+PC9zdmc+
// @description  All-in-one rule34.xxx upgrade: colour modes, popup viewer, easy tag search with filters, follow artists and save searches with new-post counts, downloads named after the tags (press B), batch downloads, collections on all your devices (with a look-alike finder), download and viewed buttons on thumbnails, blacklists of any length, infinite scroll and a phone layout. Designed by steamycorner, written with AI. A free fan-made hobby project, never monetized.
// @match        https://rule34.xxx/*
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_listValues
// @grant        GM_addValueChangeListener
// @grant        GM_download
// @connect      rule34.xxx
// @connect      *.rule34.xxx
// @run-at       document-start
// @noframes
// ==/UserScript==

/*
 * ===========================================================================
 *  STEAMY34  -  by steamycorner
 * ===========================================================================
 *
 *  A FAN-MADE HOBBY PROJECT
 *  steamy34 is made for fun by a fan. It is free and will never be
 *  monetized: no ads, no paid features, no data collection. It is not
 *  made by or connected to rule34.xxx.
 *
 *  CONTACT: https://linktr.ee/steamycorner
 *  Questions, bugs or ideas? Get in touch with steamycorner there.
 *
 *  LICENSE: CC BY-NC-SA 4.0 (since Beta 3.4.1)
 *  You may share and change steamy34 - as long as you
 *    - credit steamycorner (with a link to the original),
 *    - don't use it commercially (no selling, no paywalls, no ads),
 *    - share changed versions under the same license.
 *  https://creativecommons.org/licenses/by-nc-sa/4.0/
 *  (Versions up to Beta 3.4 were released under CC0 1.0.)
 *
 *  WHAT IT DOES (the quick tips - "?" - show the keys & gestures)
 *
 *  Posts page
 *  - Modern thumbnails (original ratios or square tiles), size slider,
 *    VID / GIF labels, artist & character tags on every thumbnail.
 *  - Hover: videos play, images load in full quality, score & size show.
 *  - Infinite scrolling with "Page N" dividers.
 *  - Marks for posts you viewed (eye) or downloaded (arrow); switches to
 *    hide them. ♥ adds a post to your rule34 favourites.
 *  - Batch download: tick posts, download them all, or add them to a
 *    collection. A small panel shows progress with Pause / Cancel.
 *
 *  Popup viewer (every post opens in it)
 *  - Large picture or video, tags with + / ⊘, post info with ▲ vote,
 *    parent / child / pool links, comments below.
 *  - ← / → (or A / D – Settings → Viewing posts) browse, Esc or middle
 *    click closes, click to zoom. F favourite, C collection, T theater
 *    (all changeable); with WASD, W / S scroll.
 *  - Settings have a search field.
 *  - First start: a welcome guide to every feature, keys and gestures (again
 *    any time: Settings → Help → Welcome guide).
 *  - Auto next (slideshow), theater mode, video loop & speed,
 *    the next / previous post loaded in advance.
 *
 *  Search
 *  - Tags as bubbles (click to exclude), filter menus for score, size,
 *    sort, type and rating; pin a filter to keep it for every search.
 *  - Favourite tags, recent searches.
 *  - Tag suggestions while typing.
 *
 *  Following (artists)
 *  - The bell next to an artist (popup, post pages) follows them. The
 *    sidebar lists them with a count of their new posts; G (or a click)
 *    opens the Following window: circles, newest posts, NEW since your
 *    last visit.
 *
 *  Downloads
 *  - B (changeable) or the Download button saves the original in
 *    maximum resolution as [character] [series] [artist] #post.ext,
 *    e.g. [amelie lacroix] [overwatch] [someartist] #1234567.jpg (classic
 *    style in the settings). Costume versions and company names are left out.
 *  - Optional own download folder – any folder you pick
 *    (Settings → Downloads → Choose folder…; Chrome / Edge / Brave).
 *  - Asks before downloading a post a second time (can be switched off).
 *
 *  Tags & blacklist
 *  - + / − add a tag to the search or take it out, ⊘ blacklists it
 *    (with Undo). The Blacklist window lists, sorts and edits everything.
 *
 *  Your stuff
 *  - Collections (your own folders), Stats (top artists / characters /
 *    series, last 14 days), backup & restore.
 *  - Private notes on posts (Beta 3.18): click a spot of the picture
 *    and type (a numbered pin) - in the popup (More -> Note) and on post pages.
 *    Only kept in steamy34 and your backup; N hides / shows them.
 *
 *  Look
 *  - Steamy, Dark, White and Classic Dark colour modes.
 *
 *  Phones (Firefox for Android + Tampermonkey)
 *  - Picture on top in the popup, swipe to browse, swipe down / Back to
 *    close; one ☰ Menu with steamy34's tools and the site's pages.
 *
 *  Privacy
 *  - Nothing is collected. Everything stays in your browser's
 *    Tampermonkey storage; Settings -> Privacy & data shows all of it and
 *    deletes it. steamy34 only talks to rule34.xxx itself.
 *
 *  Changelog: the CHANGELOG list further down ("What's new" in the
 *  script shows it once after notable updates).
 * ===========================================================================
 */

(function () {
    'use strict';

