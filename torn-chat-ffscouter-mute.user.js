// ==UserScript==
// @name         Torn Chat - FFScouter Estimates, Retal & Mute
// @namespace    torn-ffscouter-chat
// @version      3.16.1
// @description  FFScouter stat estimates next to names across Torn, Retal / Mugged me buttons on events, and a chat upgrade: mute players, reply and @mention, copy messages, resizable chat windows, emoji keyboard, GIPHY GIFs, screenshot sharing, search, faction members and online count. Works in Chrome, Firefox and Torn PDA.
// @author       _BraD_
// @license      All Rights Reserved
// @match        https://www.torn.com/*
// @icon         https://www.torn.com/favicon.ico
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_xmlhttpRequest
// @grant        GM_registerMenuCommand
// @grant        GM_addStyle
// @grant        GM.getValue
// @grant        GM.setValue
// @grant        GM.xmlHttpRequest
// @connect      ffscouter.com
// @connect      api.torn.com
// @connect      api.giphy.com
// @connect      tenor.com
// @connect      pasteboard.co
// @run-at       document-idle
// ==/UserScript==

/*
 * Torn Chat - FFScouter Estimates, Retal & Mute
 * Copyright (c) 2026 _BraD_. All Rights Reserved.
 *
 * You may install and use this script for your own personal use only.
 *
 * No permission is granted to copy, modify, merge, publish, redistribute,
 * re-upload, sublicense or sell this script or any part of it, in original or
 * modified form, without prior written permission from the author (_BraD_).
 *
 * THE SCRIPT IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY CLAIM, DAMAGES OR
 * OTHER LIABILITY ARISING FROM THE USE OF THIS SCRIPT.
 *
 * ===== Third-party data =====
 * The emoji list (EMOJI_GROUPS) is built from "unicode-emoji-json"
 * (Copyright (c) 2019 Mu-An Chiou) and "emojilib" (Copyright (c) 2014 Mu-An Chiou),
 * both under the MIT License, which applies to that data (not to the rest of
 * this script):
 *
 *   Permission is hereby granted, free of charge, to any person obtaining a copy
 *   of this software and associated documentation files (the "Software"), to deal
 *   in the Software without restriction, including without limitation the rights
 *   to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 *   copies of the Software, and to permit persons to whom the Software is
 *   furnished to do so, subject to the following conditions:
 *
 *   The above copyright notice and this permission notice shall be included in
 *   all copies or substantial portions of the Software.
 *
 *   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 *   IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 *   FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 *   AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 *   LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 *   OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 *   SOFTWARE.
 *
 * ===== Torn API Terms of Service =====
 * Data storage:   Only locally. Your API key, cached estimates (cached for 1 hour),
 *                 your mute list and settings are stored in your userscript manager's
 *                 storage in this browser. The faction member list from the Torn API
 *                 is kept in memory only while the page is open and is never saved.
 *                 Nothing is stored by this script anywhere else.
 * Data sharing:   Service owners. Your API key and the player IDs visible on the page
 *                 (and your faction members' IDs when you open Members) are sent to
 *                 ffscouter.com, which uses its own key and data handling. Your key is
 *                 sent to api.torn.com to read your faction's member list. Nothing is
 *                 sent to anyone else. Your mute list never leaves your device.
 * Purpose of use: Showing FFScouter battle stat estimates next to player names on Torn
 *                 pages (chat, lists, events, etc.), and showing your faction members and
 *                 how many are online/idle under the chat box (Members button + counter).
 * Key storage:    Stored locally, unencrypted; sent only to ffscouter.com and api.torn.com.
 *                 In Torn PDA, the key PDA already holds is used, sent only to those two.
 * Key access:     Torn API: Public Only is enough (faction members: name, level,
 *                 position, status, last action). Called at most once a minute, only
 *                 while a chat box is open and the tab is visible.
 *                 FFScouter recommends a Custom key; see https://ffscouter.com
 * FFScouter ToS / data policy: https://ffscouter.com
 *
 * Requests to Torn: only api.torn.com, read-only (faction member list). It reads names
 * already on the page you are viewing and does not automate any game action.
 *
 * Retal button: on the events page, clicking "Retal" types a message into your
 * faction chat box. It never sends it; you press Enter. No data leaves your device
 * for this feature.
 *
 * GIFs: the GIF button searches GIPHY using the script's built-in GIPHY key, or your
 * own free GIPHY API key if you add one (stored only in this browser). Keys are sent
 * only to api.giphy.com. Your search words go
 * to GIPHY to find GIFs, and GIF images load from GIPHY's servers (in the picker,
 * and in chat when "Show GIFs in chat" is on). Picking a GIF puts its link in the
 * chat box; it never sends it. Recent GIFs and GIF options are stored locally.
 * GIPHY's terms: https://support.giphy.com/hc/en-us/articles/360020027752
 * Tenor links in chat: Tenor's API has shut down, so for a tenor.com/view/... link
 * the script loads that public Tenor page once (no key, nothing of yours is sent)
 * to find its GIF image, and remembers the result in local storage.
 *
 * Screenshots: paste an image into the chat box (Ctrl+V) or tap \uD83D\uDCF7 next to the send
 * button. After you confirm in the preview, the image is uploaded to pasteboard.co (no
 * key or account; public to anyone with the link). The link is put in the chat box; it
 * is never sent for you. Not available in Torn PDA, which can't send image files.
 * Shared Pasteboard (and older ImgBB/Catbox) images show inline for script users.
 *
 * Emoji keyboard: the \uD83D\uDE00 on the chat bar types emojis into the chat box. It never
 * sends anything and uses no outside service; recently used emojis and your skin
 * tone are saved in your userscript manager's storage only.
 *
 * Mute: hides or collapses chat messages from players you choose, on your own
 * screen only. Right-click (PC) or long-press (PDA) a name in chat to mute/unmute,
 * or use Lists \u2192 Chat tools in the sidebar. Nothing is sent anywhere.
 */

// Note: every emoji/special character in this file is written as a \uXXXX code (for
// example \uD83D\uDE00 is the grinning face). Torn PDA can't load files containing
// emoji characters directly; the browser turns the codes back into emojis when it runs.

const SCRIPT_VERSION = '3.16.1';

(async function () {
    'use strict';

    // Some browsers/apps start userscripts before the page exists (ignoring @run-at).
    // Wait until <head> and <body> are there before touching anything.
    if (!document.head || !document.body) {
        await new Promise(resolve => {
            const ready = () => document.head && document.body;
            if (ready()) return resolve();
            const done = () => { if (ready()) { obs.disconnect(); document.removeEventListener('DOMContentLoaded', done); resolve(); } };
            const obs = new MutationObserver(done);
            obs.observe(document.documentElement || document, { childList: true, subtree: true });
            document.addEventListener('DOMContentLoaded', done);
        });
    }

    // ---------- Compatibility (Tampermonkey / Violentmonkey / Torn PDA) ----------
    // In Torn PDA, this placeholder is replaced with your API key automatically.
    const PDA_KEY = '###PDA-APIKEY###';
    const isPDA = !PDA_KEY.includes('#') || typeof PDA_httpGet === 'function';

    const hasGMValues = typeof GM_getValue === 'function' && typeof GM_setValue === 'function';
    // Greasemonkey 4 (Firefox) only has the async GM.* API: load our values into
    // memory once at start, then read from memory and write through to GM.setValue.
    const hasGM4Values = !hasGMValues && typeof GM !== 'undefined' && GM &&
        typeof GM.getValue === 'function' && typeof GM.setValue === 'function';
    const gm4Mem = {};
    if (hasGM4Values) {
        for (const k of ['ffs_chat_apikey', 'ffs_chat_cache', 'tcm_settings']) {
            try {
                const v = await GM.getValue(k);
                if (v !== undefined && v !== null) gm4Mem[k] = v;
            } catch { /* ignore */ }
        }
    }
    const storeGet = (k, d) => {
        if (hasGMValues) return GM_getValue(k, d);
        if (hasGM4Values) return k in gm4Mem ? gm4Mem[k] : d;
        try { const v = localStorage.getItem(k); return v === null ? d : v; } catch { return d; }
    };
    const storeSet = (k, v) => {
        if (hasGMValues) return GM_setValue(k, v);
        if (hasGM4Values) {
            gm4Mem[k] = v;
            try { Promise.resolve(GM.setValue(k, v)).catch(() => {}); } catch { /* ignore */ }
            return;
        }
        try { localStorage.setItem(k, v); } catch { /* storage unavailable */ }
    };
    const addMenu = (label, fn) => {
        if (typeof GM_registerMenuCommand === 'function') GM_registerMenuCommand(label, fn);
    };
    const addStyle = css => {
        if (typeof GM_addStyle === 'function') return GM_addStyle(css);
        const s = document.createElement('style');
        s.textContent = css;
        (document.head || document.documentElement).appendChild(s);
    };
    // Returns a Promise of { status, responseText }
    const httpGet = url => {
        if (typeof GM_xmlhttpRequest === 'function') {
            return new Promise((resolve, reject) => GM_xmlhttpRequest({
                method: 'GET', url,
                onload: r => resolve({ status: r.status, responseText: r.responseText }),
                onerror: reject,
            }));
        }
        if (typeof GM !== 'undefined' && GM && typeof GM.xmlHttpRequest === 'function') {
            // Greasemonkey 4 (Firefox)
            return new Promise((resolve, reject) => GM.xmlHttpRequest({
                method: 'GET', url,
                onload: r => resolve({ status: r.status, responseText: r.responseText }),
                onerror: reject,
            }));
        }
        if (typeof PDA_httpGet === 'function') {
            return PDA_httpGet(url).then(r => ({ status: r.status, responseText: r.responseText }));
        }
        return fetch(url).then(async r => ({ status: r.status, responseText: await r.text() }));
    };

    // ---------- Settings ----------
    const CACHE_TTL_MS = 60 * 60 * 1000;   // re-fetch estimates after 1 hour
    const BATCH_DELAY_MS = 600;            // wait this long to group new names into one request
    const MAX_IDS_PER_REQUEST = 100;
    const CACHE_KEY = 'ffs_chat_cache';
    const API_KEY_KEY = 'ffs_chat_apikey';

    // ---------- API key ----------
    function getApiKey() {
        const saved = storeGet(API_KEY_KEY, '');
        if (saved) return saved;
        if (!PDA_KEY.includes('#')) return PDA_KEY; // Torn PDA supplied key
        return '';
    }

    function promptForKey() {
        const current = getApiKey();
        const key = prompt(
            'Enter your FFScouter API key (the same 16-character Torn API key you registered on ffscouter.com).\n\n' +
            'Storage: only in this browser. Sharing: your key and the player IDs on the page are sent to ffscouter.com only. ' +
            'Purpose: showing battle stat estimates next to player names. FFScouter data policy: https://ffscouter.com',
            current
        );
        if (key !== null) {
            storeSet(API_KEY_KEY, key.trim());
            alert('FFScouter key saved. Reload the page to apply.');
        }
    }

    addMenu('Set FFScouter API key', promptForKey);
    addMenu('Clear FFScouter chat cache', () => {
        storeSet(CACHE_KEY, '{}');
        alert('Cache cleared.');
    });

    // ---------- Cache ----------
    let cache = {};
    try { cache = JSON.parse(storeGet(CACHE_KEY, '{}')) || {}; } catch { cache = {}; }

    function saveCache() {
        // prune expired entries so storage doesn't grow forever
        const now = Date.now();
        for (const id in cache) {
            if (now - cache[id].t > CACHE_TTL_MS * 24) delete cache[id];
        }
        storeSet(CACHE_KEY, JSON.stringify(cache));
    }

    function getCached(id) {
        const entry = cache[id];
        if (!entry) return null;
        if (Date.now() - entry.t > CACHE_TTL_MS) return null;
        return entry;
    }

    // ---------- Styles ----------
    addStyle(`
        .ffs-chat-badge {
            display: inline-block;
            margin-left: 4px;
            padding: 0 4px;
            border-radius: 3px;
            font-size: 10px;
            font-weight: bold;
            line-height: 14px;
            vertical-align: middle;
            color: #fff;
            background: #666;
            cursor: help;
            white-space: nowrap;
        }
        .ffs-chat-badge.ffs-easy   { background: #2e8b3a; }
        .ffs-chat-badge.ffs-medium { background: #c98a00; }
        .ffs-chat-badge.ffs-hard   { background: #b3261e; }
        .ffs-chat-badge.ffs-none   { background: #555; opacity: .7; }
    `);

    // ---------- Fetching ----------
    const pending = new Set();     // IDs waiting to be requested
    const inFlight = new Set();    // IDs currently being requested
    let batchTimer = null;

    function queue(id) {
        if (getCached(id) || inFlight.has(id)) return;
        pending.add(id);
        clearTimeout(batchTimer);
        batchTimer = setTimeout(flush, BATCH_DELAY_MS);
    }

    function flush() {
        const key = getApiKey();
        if (!key) return;
        const ids = [...pending];
        pending.clear();
        for (let i = 0; i < ids.length; i += MAX_IDS_PER_REQUEST) {
            fetchBatch(key, ids.slice(i, i + MAX_IDS_PER_REQUEST));
        }
    }

    function fetchBatch(key, ids) {
        ids.forEach(id => inFlight.add(id));
        httpGet(`https://ffscouter.com/api/v1/get-stats?key=${encodeURIComponent(key)}&targets=${ids.join(',')}`)
            .then(res => {
                ids.forEach(id => inFlight.delete(id));
                if (res.status !== 200) {
                    console.warn('[FFS Chat] API error', res.status, res.responseText);
                    return;
                }
                let data;
                try { data = JSON.parse(res.responseText); } catch { return; }
                if (!Array.isArray(data)) {
                    console.warn('[FFS Chat] Unexpected response', data);
                    return;
                }
                const now = Date.now();
                for (const p of data) {
                    cache[String(p.player_id)] = {
                        t: now,
                        bs: p.bs_estimate_human || null,
                        ff: p.fair_fight ?? null,
                        upd: p.last_updated ?? null,
                    };
                }
                // anything we asked for but didn't get back: store as "no data"
                for (const id of ids) {
                    if (!cache[id] || cache[id].t !== now) cache[id] = { t: now, bs: null, ff: null, upd: null };
                }
                saveCache();
                refreshBadges(ids);
            })
            .catch(err => {
                ids.forEach(id => inFlight.delete(id));
                console.warn('[FFS Chat] Request failed', err);
            });
    }

    // ---------- Badges ----------
    function badgeClass(ff) {
        if (ff == null) return 'ffs-none';
        if (ff < 2) return 'ffs-easy';
        if (ff < 3.5) return 'ffs-medium';
        return 'ffs-hard';
    }

    function fillBadge(badge, entry) {
        badge.className = 'ffs-chat-badge ' + badgeClass(entry ? entry.ff : null);
        if (!entry) {
            badge.textContent = '\u2026';
            badge.title = 'Loading FFScouter estimate\u2026';
        } else if (!entry.bs) {
            badge.textContent = '?';
            badge.title = 'No FFScouter estimate for this player';
        } else {
            badge.textContent = entry.bs;
            let title = `Est. battle stats: ${entry.bs}`;
            if (entry.ff != null) title += `\nFair fight: ${entry.ff.toFixed(2)}`;
            if (entry.upd) title += `\nUpdated: ${new Date(entry.upd * 1000).toLocaleDateString()}`;
            badge.title = title;
        }
    }

    function refreshBadges(ids) {
        for (const id of ids) {
            document.querySelectorAll(`.ffs-chat-badge[data-ffs-id="${id}"]`)
                .forEach(b => fillBadge(b, cache[id]));
        }
    }

    function getIdFromLink(a) {
        const m = a.getAttribute('href')?.match(/[?&]XID=(\d+)/i);
        return m ? m[1] : null;
    }

    // Only touch profile links that live inside the chat area
    function isInChat(el) {
        return !!el.closest('#chatRoot, [id^="chat"], [class*="chat-box"], [class*="chatbox"], [class*="root___"][class*="chat"], [class*="message___"]');
    }

    // ---------- Torn's Notes window ----------
    // Notes sits with the chat windows but isn't a chat, so mute, the chat bar and
    // text size leave it alone. Its window is found from its "Notes" title: climb from
    // the title until the parent also holds another window's title (same class).
    let notesRoots = [], notesCheckedAt = 0;
    const baseCls = el => (((typeof el.className === 'string' ? el.className : '').trim().split(/\s+/)[0]) || '').split('___')[0];
    function findNotesRoots() {
        if (Date.now() - notesCheckedAt < 1000) return notesRoots;
        notesCheckedAt = Date.now();
        notesRoots = [];
        const chat = document.querySelector('#chatRoot');
        if (!chat) return notesRoots;
        for (const el of chat.querySelectorAll('*')) {
            let t = '';
            for (const n of el.childNodes) if (n.nodeType === 3) t += n.nodeValue;
            if (!/^notes$/i.test(t.trim())) continue;
            const key = el.tagName + '|' + baseCls(el);
            let win = el;
            while (win.parentElement && win.parentElement !== chat) {
                const others = [...win.parentElement.querySelectorAll(el.tagName)]
                    .some(o => o !== el && !win.contains(o) && o.tagName + '|' + baseCls(o) === key && baseCls(o));
                if (others) break;
                win = win.parentElement;
            }
            notesRoots.push(win);
        }
        notesRoots.push(...chat.querySelectorAll('[class*="notes" i], [id*="notes" i]'));
        return notesRoots;
    }
    const isInNotes = el => findNotesRoots().some(r => r.contains(el));

    // Chat always; the rest of Torn too unless "all pages" is switched off in the panel.
    // Never in the sidebar/top bar (that's your own name) or in this script's own panel/menu.
    const BADGE_SKIP = '#sidebar, #sidebarroot, #topRoot, header, nav, #tcm-panel, #tcm-ctx, #tcm-members, .tcm-barwrap, #tcm-emoji, #tcm-gif';
    // Lists where estimates aren't wanted: the faction's Depositor / Money Balance /
    // Points Balance lists, and any list that already has an "Est" (estimate) column from
    // another script. Found by their column headings (the heading's own text, so a
    // sort icon or other bits inside the heading don't matter); checked once a second.
    const NO_BADGE_HEADING_XPATH = "//text()[normalize-space(translate(., 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'))" +
        "='depositor' or normalize-space(translate(., 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'))='money balance'" +
        " or normalize-space(translate(., 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'))='points balance'" +
        " or normalize-space(translate(., 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'))='est']";
    let noBadgeZones = [], noBadgeCheckedAt = 0;
    function findNoBadgeZones() {
        if (Date.now() - noBadgeCheckedAt < 1000) return noBadgeZones;
        noBadgeCheckedAt = Date.now();
        noBadgeZones = [];
        const root = document.querySelector('.content-wrapper') || document.body;
        let hits;
        try { hits = document.evaluate(NO_BADGE_HEADING_XPATH, root, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null); }
        catch { hits = null; }
        for (let i = 0; hits && i < hits.snapshotLength; i++) {
            const el = hits.snapshotItem(i).parentElement;
            if (!el || el.closest('#chatRoot, #tcm-panel')) continue;
            // climb to the list that holds the players
            let zone = el;
            while (zone.parentElement && zone !== root && zone.querySelectorAll('a[href*="XID="]').length < 3) zone = zone.parentElement;
            if (zone !== root && !noBadgeZones.includes(zone)) noBadgeZones.push(zone);
        }
        // tidy up badges already added in these lists and in Torn's search box
        noBadgeZones.forEach(z => z.querySelectorAll('.ffs-chat-badge').forEach(b => b.remove()));
        document.querySelectorAll('.ffs-chat-badge').forEach(b => { if (inSearchBox(b) || (!b.closest('#chatRoot') && inWar(b))) b.remove(); });
        return noBadgeZones;
    }

    // War screens (ranked/territory/raid wars): tight lists, so no badges there at all
    const WAR_SEL = '[class*="faction-war" i], [class*="factionWar" i], [class*="rank-war" i], [class*="rankWar" i], [class*="rankedWar" i], ' +
        '[class*="war-list" i], [class*="warList" i], [class*="enemy-faction" i], [class*="your-faction" i], [class*="raid-war" i], [class*="territory-war" i]';
    const onWarScreen = () => /\/factions\.php/i.test(location.pathname) && /war/i.test(location.hash);
    const inWar = el => onWarScreen() || !!el.closest(WAR_SEL);

    // Torn's search box at the top (and its results dropdown); not search *pages* in the main content
    const inSearchBox = el => !!el.closest('[class*="search" i], [id*="search" i]') && !el.closest('.content-wrapper, #chatRoot');

    function badgeAllowedHere(a) {
        if (isInChat(a)) return true;
        if (a.closest(BADGE_SKIP)) return false;
        if (inSearchBox(a)) return false;
        if (inWar(a)) return false;
        if (!a.getClientRects().length) return false; // hidden link: nothing to put a badge next to
        if (findNoBadgeZones().some(z => z.contains(a))) return false;
        if (isEventsPage) return true;  // event log (as before)
        return !(typeof mute === 'object' && mute && mute.badgesEverywhere === false);
    }

    function processLink(a) {
        // Already has its badge? (Checked on the page itself, because Torn sometimes
        // redraws a row and wipes the badge while keeping the same link.)
        if (a.nextElementSibling?.classList.contains('ffs-chat-badge')) return;
        // Chat everywhere, plus the event log on the events page
        if (!badgeAllowedHere(a)) return;
        const id = getIdFromLink(a);
        if (!id) return;
        // skip avatar-only links (no visible name text)
        if (!a.textContent.trim()) return;

        const badge = document.createElement('span');
        badge.className = 'ffs-chat-badge';
        badge.dataset.ffsId = id;
        fillBadge(badge, getCached(id));
        a.insertAdjacentElement('afterend', badge);

        queue(id);
    }

    function scan(root) {
        if (!(root instanceof Element)) return;
        if (root.matches?.('a[href*="XID="]')) processLink(root);
        root.querySelectorAll?.('a[href*="XID="]').forEach(processLink);
    }

    // =====================================================================
    // ---------- Retal button (event log only) ----------
    // Adds a "Retal" button to events where someone hospitalized you. Clicking it
    // types "Retal Name [ID] link" into the faction chat box. It never sends the
    // message itself: you press Enter. One click, one action.
    // =====================================================================

    // Which events get a button, what the button says, and what goes in faction chat.
    // {name}, {id} and {link} in the message are replaced. The first matching rule wins.
    const RETAL_RULES = [
        { pattern: /hospitali[sz]ed you/i, label: 'Retal',     cls: 'retal-hosp', message: 'Retal {name} [{id}] {link}' },
        { pattern: /mugged you/i,          label: 'Mugged me', cls: 'retal-mug',  message: 'Mugged me {name} [{id}] {link}' },
    ];
    const RETAL_EVENT_PATTERNS = RETAL_RULES.map(r => r.pattern);

    const isEventsPage = /[?&]sid=events\b/i.test(location.search) || /\/events\.php/i.test(location.pathname);

    addStyle(`
        .retal-btn {
            display: inline-block;
            margin-left: 8px;
            padding: 1px 8px;
            border: 0;
            border-radius: 3px;
            font: bold 11px/16px Inter, "Segoe UI Variable Text", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", Arial, sans-serif;
            color: #fff;
            background: #b3261e;
            cursor: pointer;
            vertical-align: middle;
        }
        .retal-btn.retal-mug { background: #c96a00; }
        .retal-btn:hover { filter: brightness(.85); }
        .retal-btn.retal-done { background: #2e8b3a; }
        .retal-toast {
            position: fixed;
            left: 50%;
            bottom: calc(24px + env(safe-area-inset-bottom, 0px));
            transform: translateX(-50%);
            z-index: 999999;
            max-width: 90vw;
            padding: 8px 14px;
            border-radius: 6px;
            font: 13px/1.4 Inter, "Segoe UI Variable Text", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", Arial, sans-serif;
            color: #fff;
            background: rgba(20, 20, 20, .92);
            box-shadow: 0 2px 8px rgba(0,0,0,.4);
        }
    `);

    const sleep = ms => new Promise(r => setTimeout(r, ms));

    function toast(text) {
        document.querySelectorAll('.retal-toast').forEach(t => t.remove());
        const t = document.createElement('div');
        t.className = 'retal-toast';
        t.textContent = text;
        document.body.appendChild(t);
        setTimeout(() => t.remove(), 4000);
    }

    function buildRetalMessage(format, name, id) {
        return format
            .replace('{name}', name)
            .replace('{id}', id)
            .replace('{link}', `https://www.torn.com/profiles.php?XID=${id}`);
    }

    const isVisible = el => !!(el && el.offsetParent !== null);

    // Find an open chat text box that belongs to the faction channel.
    function findFactionInput() {
        const boxes = document.querySelectorAll('#chatRoot textarea, [id^="chat"] textarea, [class*="chat"] textarea');
        for (const ta of boxes) {
            if (!isVisible(ta)) continue;
            let el = ta;
            for (let i = 0; i < 8 && el; i++, el = el.parentElement) {
                const id = (el.id || '').toLowerCase();
                const label = (el.getAttribute?.('aria-label') || '').toLowerCase();
                const header = el.querySelector?.('[class*="title"], [class*="header"], [class*="name"]');
                const headerText = (header?.textContent || '').toLowerCase();
                if (id.includes('faction') || label.includes('faction') || headerText.startsWith('faction')) {
                    return ta;
                }
            }
        }
        return null;
    }

    // Find the button that opens faction chat.
    function findFactionChatButton() {
        const candidates = document.querySelectorAll(
            '#chatRoot button, #chatRoot [role="button"], [id^="chat"] button, [class*="chat"] button'
        );
        for (const b of candidates) {
            const id = (b.id || '').toLowerCase();
            const label = ((b.getAttribute('aria-label') || '') + ' ' + (b.title || '')).toLowerCase();
            if (id.includes('faction') || label.includes('faction')) return b;
        }
        return null;
    }

    // Put text into a React-controlled textarea so Torn's chat notices it.
    function setTextareaValue(ta, text) {
        const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
        const current = ta.value.trim();
        setter.call(ta, current ? `${current} ${text}` : text);
        ta.dispatchEvent(new Event('input', { bubbles: true }));
        ta.focus();
        ta.setSelectionRange(ta.value.length, ta.value.length);
    }

    async function copyFallback(text) {
        try {
            await navigator.clipboard.writeText(text);
            toast('Couldn\'t find faction chat, so the message was copied. Open faction chat and paste it.');
        } catch {
            prompt('Copy this into faction chat:', text);
        }
    }

    async function sendToFactionChat(text) {
        let ta = findFactionInput();
        if (!ta) {
            const btn = findFactionChatButton();
            if (btn) {
                btn.click(); // opens the faction chat panel (triggered by your click)
                for (let i = 0; i < 10 && !ta; i++) {
                    await sleep(150);
                    ta = findFactionInput();
                }
            }
        }
        if (!ta) return copyFallback(text);
        setTextareaValue(ta, text);
        toast('Added to faction chat. Press Enter to send.');
    }

    function processRetalEvent(row) {
        const rule = RETAL_RULES.find(r => r.pattern.test(row.textContent || ''));
        const link = row.querySelector('a[href*="XID="]');
        const id = link ? getIdFromLink(link) : null;

        // Already has the right button? Leave it. A stale one (row reused for another event) is replaced.
        const existing = row.querySelector('.retal-btn');
        if (existing) {
            if (rule && id && existing.dataset.retalId === id && existing.textContent === rule.label) return;
            existing.remove();
        }
        if (!rule || !id) return; // not an attack event, or a stealthed attacker

        const name = link.textContent.trim() || 'Player';

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'retal-btn ' + rule.cls;
        btn.dataset.retalId = id;
        btn.textContent = rule.label;
        btn.title = `Put "${rule.label}" for ${name} [${id}] in faction chat`;
        btn.addEventListener('click', e => {
            e.preventDefault();
            e.stopPropagation();
            sendToFactionChat(buildRetalMessage(rule.message, name, id));
            btn.classList.add('retal-done');
        });

        // At the end of the event text, after [view]
        row.appendChild(btn);
    }

    // An event row is the smallest element holding both the attacker link and the "hospitalized you" text.
    function scanRetal(root) {
        if (!isEventsPage || !(root instanceof Element)) return;
        if (root.classList.contains('retal-btn') || root.classList.contains('retal-toast')) return;
        const rows = new Set();
        root.querySelectorAll('a[href*="XID="]').forEach(a => {
            // Skip chat, sidebar and header. (Not isInChat(): event rows also use "message___" classes.)
            if (a.closest('#chatRoot, [id^="chat"], [class*="chat"], #sidebar, #sidebarroot, header, nav')) return;
            const myId = getIdFromLink(a);
            let el = a.parentElement;
            for (let i = 0; i < 6 && el && el !== document.body; i++, el = el.parentElement) {
                // Stop once we reach a container holding other players' events (the whole list).
                const others = [...el.querySelectorAll('a[href*="XID="]')].some(x => getIdFromLink(x) !== myId);
                if (others) break;
                if (RETAL_EVENT_PATTERNS.some(p => p.test(el.textContent || ''))) {
                    rows.add(el);
                    break;
                }
            }
        });
        rows.forEach(processRetalEvent);
    }

    // =====================================================================
    // ---------- Mute players in chat ----------
    // Messages from muted players are hidden or collapsed on your screen only,
    // including new ones as they arrive, until you unmute them.
    // =====================================================================
    const MUTE_KEY = 'tcm_settings';
    const MUTE_DEFAULTS = {
        users: [],          // [{ id: '123456', name: 'SomePlayer' }]
        mode: 'collapse',   // 'hide' = gone completely, 'collapse' = tap/click-to-reveal placeholder
        textScale: 1,       // chat text size: 0.8\u20132 (80%\u2013200%)
        font: 'clean',      // chat font: 'clean' (modern), 'easy' (easy-read), 'system', or 'torn' (Torn's own)
        badgesEverywhere: true, // FFScouter estimates on every page, not just chat
        emojiRecent: [],    // recently used emojis (newest first)
        skinTone: 0,        // 0 = default yellow, 1\u20135 = light to dark
        giphyKey: '',       // your own GIPHY API key (only stored in this browser)
        gifShowInChat: true,    // play GIF links inline in chat
        gifHideLink: true,      // hide the link text under an inline GIF
        gifSuppressClick: false, // clicking an inline GIF does nothing
        gifRating: 'pg-13',
        gifRecent: [],
        chatSizes: {},      // resized chat windows: { 'Chat name': { w, h } }
        chatTheme: 'purple', // chat look: 'purple' or 'torn' (Torn's own)
        hideTTSearch: true,  // hide TornTools' "Search:" box in chat windows (we have our own Search)
    };
    const IS_TOUCH = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    let mute = loadMute();
    // v3.13: the new clean font replaces the old default (easy-read) once
    if (!mute.fontV2) {
        if (!mute.font || mute.font === 'easy') mute.font = 'clean';
        mute.fontV2 = true;
        storeSet(MUTE_KEY, JSON.stringify(mute));
    }

    function loadMute() {
        let raw = storeGet(MUTE_KEY, '');
        // pick up a list saved by the standalone "Torn Chat Mute" script (Torn PDA)
        if (!raw) { try { raw = localStorage.getItem(MUTE_KEY) || ''; } catch { raw = ''; } }
        try { return Object.assign({}, MUTE_DEFAULTS, JSON.parse(raw || '{}')); }
        catch { return Object.assign({}, MUTE_DEFAULTS); }
    }

    function saveMute() {
        storeSet(MUTE_KEY, JSON.stringify(mute));
        muteRescanAll();
        renderPanel();
    }

    const cleanName = s => (s || '').replace(/[:\s]+$/, '').trim();

    function findMuted(id, name) {
        const n = cleanName(name).toLowerCase();
        return mute.users.find(u => (id && u.id === id) || (n && u.name && u.name.toLowerCase() === n));
    }

    // Chat containers only (not the event log, which also uses "message___" classes)
    function isInChatArea(el) {
        return !!el.closest('#chatRoot, [id^="chat"], [class*="chat-box"], [class*="chatbox"], [class*="root___"][class*="chat"]');
    }
    function isMuteable(a) {
        return isInChat(a) && (!isEventsPage || isInChatArea(a)) && !isInNotes(a);
    }

    // Walk up from the sender link to the element that is the whole chat message.
    // Main method: the message row is the first ancestor that has sibling rows of
    // the same kind (same tag + same class name before Torn's "___hash") which also
    // contain player links, i.e. we've reached the list of messages. This doesn't
    // depend on what Torn calls its classes.
    const baseClass = el => {
        const first = ((typeof el.className === 'string' ? el.className : '').trim().split(/\s+/)[0]) || '';
        return first.split('___')[0];
    };
    const hasPlayerLink = el => el.matches('a[href*="XID="]') || !!el.querySelector('a[href*="XID="]');

    function findMessage(a) {
        const stop = a.closest('#chatRoot') || document.body;
        let el = a.parentElement;
        while (el && el !== stop && el.parentElement && el.parentElement !== stop) {
            const parent = el.parentElement;
            const key = el.tagName + '|' + baseClass(el);
            let rows = 0;
            for (const c of parent.children) {
                if (c.tagName + '|' + baseClass(c) === key && hasPlayerLink(c) && ++rows >= 2) return el;
            }
            el = parent;
        }
        return findMessageByClass(a);
    }

    // Fallback (e.g. only one message in the chat so far): look for a "message"-ish class or a list item.
    function findMessageByClass(a) {
        let el = a.parentElement;
        while (el && el !== document.body) {
            const cls = typeof el.className === 'string' ? el.className : '';
            // "message___abc12", "chat-box-message", ... but NOT "messages" (the list)
            if (/(^|\s)[\w-]*?message(?!s)/i.test(cls)) return el;
            if (el.tagName === 'LI') return el;
            el = el.parentElement;
        }
        return null;
    }

    function unmarkMessage(msg) {
        delete msg.dataset.tcm;
        msg.classList.remove('tcm-hide', 'tcm-collapse', 'tcm-revealed');
    }

    function muteProcessLink(a) {
        if (!isMuteable(a)) return;
        const msg = findMessage(a);
        if (!msg) return;
        // only the sender counts, not a player mentioned/linked inside the message
        if (msg.querySelector('a[href*="XID="]') !== a) return;
        if (findMuted(getIdFromLink(a), a.textContent)) {
            const want = mute.mode === 'hide' ? 'tcm-hide' : 'tcm-collapse';
            if (!msg.classList.contains(want)) {
                msg.classList.remove('tcm-hide', 'tcm-collapse');
                msg.classList.add(want);
            }
            msg.dataset.tcm = '1';
        } else if (msg.dataset.tcm) {
            unmarkMessage(msg);
        }
    }

    function muteScan() {
        if (!mute.users.length && !document.querySelector('[data-tcm]')) return;
        document.querySelectorAll('a[href*="XID="]').forEach(muteProcessLink);
    }

    function muteRescanAll() {
        document.querySelectorAll('[data-tcm]').forEach(unmarkMessage);
        muteScan();
    }


    // =====================================================================
    // ---------- Chat text size & font ----------
    // Torn sets chat font sizes in fixed pixels, so instead of one global size
    // each piece of chat text is scaled from its own original size. Only elements
    // that hold text are touched, so icon fonts and layout are left alone.
    // =====================================================================
    const FONTS = {
        clean:  { label: 'Clean (modern)',      stack: 'Inter, "Segoe UI Variable Text", "Segoe UI", -apple-system, BlinkMacSystemFont, "SF Pro Text", Roboto, "Helvetica Neue", "Noto Sans", Arial, sans-serif' },
        easy:   { label: 'Easy read (Verdana)', stack: '"Atkinson Hyperlegible", Verdana, Tahoma, "Segoe UI", Roboto, "Noto Sans", Arial, sans-serif' },
        system: { label: 'Your device\'s font', stack: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif' },
        torn:   { label: 'Torn default',        stack: '' },
    };
    const TEXT_ROOTS = '#chatRoot, [id^="chat"], [class*="chat-box"], [class*="chatbox"], [class*="root___"][class*="chat"]';
    const TEXT_MARKED = '[data-tcm-fs]:not([data-tcm-fs="-"])';

    const fontStyle = document.createElement('style');
    (document.head || document.documentElement).appendChild(fontStyle);
    function applyFontRule() {
        const f = FONTS[mute.font] || FONTS.clean;
        fontStyle.textContent = f.stack ? `${TEXT_MARKED} { font-family: ${f.stack} !important; }` +
            (mute.font === 'clean' || !FONTS[mute.font] ? ` ${TEXT_MARKED} { letter-spacing: .01em; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }` : '') : '';
    }

    const textActive = () => (mute.textScale || 1) !== 1 || (mute.font || 'clean') !== 'torn';

    function hasOwnText(el) {
        if (el.matches('input, textarea')) return true;
        for (const n of el.childNodes) if (n.nodeType === 3 && n.nodeValue.trim()) return true;
        return false;
    }

    function textRestoreAll() {
        document.querySelectorAll('[data-tcm-fs]').forEach(el => {
            if (el.dataset.tcmFs !== '-') {
                el.style.fontSize = el.dataset.tcmFsInline || '';
                el.style.lineHeight = el.dataset.tcmLhInline || '';
            }
            delete el.dataset.tcmFs; delete el.dataset.tcmFsInline; delete el.dataset.tcmLhInline;
        });
    }

    function textScan() {
        if (!textActive()) return;
        const scale = mute.textScale || 1;
        const todo = new Set();
        document.querySelectorAll(TEXT_ROOTS).forEach(root =>
            root.querySelectorAll('*:not([data-tcm-fs])').forEach(el => todo.add(el)));
        if (!todo.size) return;
        // measure everything first, then change sizes, so nothing gets measured
        // after its parent was already enlarged (which would double it)
        const measured = [];
        for (const el of todo) {
            if (el.closest('#tcm-panel, #tcm-ctx, #tcm-members, #tcm-emoji, #tcm-gif, .tcm-barwrap') || !hasOwnText(el) || isInNotes(el)) { measured.push([el, 0, '']); continue; }
            const cs = getComputedStyle(el);
            measured.push([el, parseFloat(cs.fontSize) || 0, cs.lineHeight]);
        }
        for (const [el, fs, lh] of measured) {
            if (!fs) { el.dataset.tcmFs = '-'; continue; }
            el.dataset.tcmFs = String(fs);
            if (scale === 1) continue;
            el.dataset.tcmFsInline = el.style.fontSize;
            el.dataset.tcmLhInline = el.style.lineHeight;
            el.style.fontSize = (fs * scale).toFixed(2) + 'px';
            if (/px$/.test(lh)) el.style.lineHeight = (parseFloat(lh) * scale).toFixed(2) + 'px';
        }
    }

    function refreshText() {
        textRestoreAll();
        applyFontRule();
        textScan();
    }
    applyFontRule();

    function toggleMute(id, name) {
        name = cleanName(name);
        const existing = findMuted(id, name);
        if (existing) {
            mute.users = mute.users.filter(u => u !== existing);
            toast(`Unmuted ${existing.name || existing.id}`);
        } else {
            mute.users.push({ id, name });
            toast(`Muted ${name || id}`);
        }
        saveMute();
    }

    addStyle(`
        .tcm-hide { display: none !important; }
        .tcm-collapse:not(.tcm-revealed) > * { display: none !important; }
        .tcm-collapse:not(.tcm-revealed)::before {
            content: "\uD83D\uDD07 Muted message (tap/click to show)";
            display: block; font-size: 11px; opacity: .55; font-style: italic;
            padding: 2px 6px; cursor: pointer;
        }
        /* stop the phone's own link pop-up on long-press of chat names */
        #chatRoot a[href*="XID="], [id^="chat"] a[href*="XID="] {
            -webkit-touch-callout: none; -webkit-user-select: none; user-select: none;
        }
        #tcm-sidebar { cursor: pointer; }
        #tcm-sidebar .tcm-side-icon { display: inline-flex; align-items: center; justify-content: center; line-height: 1; }
        #tcm-panel h3 { display: flex; align-items: center; }
        #tcm-panel h3 span { flex: 1; }
        #tcm-panel .tcm-close { background: none; border: none; color: #bbb; cursor: pointer; font-size: 14px; padding: 0 2px; }
        #tcm-panel {
            position: fixed; top: 52px; right: 10px; z-index: 999999;
            width: 280px; max-width: calc(100vw - 20px); max-height: 65vh; overflow: auto;
            background: #222; color: #ddd; border: 1px solid #444; border-radius: 8px;
            padding: 10px; font: 12px/1.4 Inter, "Segoe UI Variable Text", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", Arial, sans-serif; box-shadow: 0 4px 14px rgba(0,0,0,.5);
        }
        #tcm-panel h3 { margin: 0 0 8px; font-size: 13px; color: #fff; }
        #tcm-panel h4 { margin: 12px 0 6px; font-size: 12px; color: #fff; border-top: 1px solid #333; padding-top: 8px; }
        #tcm-panel input[type=text], #tcm-panel input[type=password] {
            width: 100%; box-sizing: border-box; padding: 5px; margin-bottom: 6px;
            background: #111; color: #eee; border: 1px solid #555; border-radius: 4px;
        }
        #tcm-panel button.tcm-act {
            background: #444; color: #fff; border: none; border-radius: 4px;
            padding: 4px 8px; cursor: pointer; font-size: 12px; margin-right: 4px;
        }
        #tcm-panel button.tcm-act:hover { background: #666; }
        #tcm-panel ul { list-style: none; margin: 8px 0; padding: 0; }
        #tcm-panel li {
            display: flex; justify-content: space-between; align-items: center;
            padding: 3px 0; border-bottom: 1px solid #333;
        }
        #tcm-panel .tcm-x { background: none; border: none; color: #e66; cursor: pointer; font-size: 14px; }
        #tcm-panel label { display: block; margin: 4px 0; cursor: pointer; }
        #tcm-panel .tcm-hint { opacity: .6; font-size: 11px; margin-top: 6px; }
        #tcm-panel .tcm-row { display: flex; align-items: center; gap: 8px; }
        #tcm-panel input[type=range] { flex: 1; min-width: 0; accent-color: #6aa84f; height: 24px; }
        #tcm-panel .tcm-val { min-width: 40px; text-align: right; font-weight: bold; color: #fff; }
        #tcm-panel select {
            width: 100%; box-sizing: border-box; padding: 5px; margin: 6px 0 0;
            background: #111; color: #eee; border: 1px solid #555; border-radius: 4px;
        }
        #tcm-ctx {
            position: fixed; z-index: 1000000; min-width: 180px;
            background: #222; color: #ddd; border: 1px solid #444; border-radius: 6px;
            font: 12px Inter, "Segoe UI Variable Text", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", Arial, sans-serif; box-shadow: 0 4px 14px rgba(0,0,0,.5); overflow: hidden;
        }
        #tcm-ctx .tcm-ctx-head { padding: 6px 10px; color: #fff; font-weight: bold; border-bottom: 1px solid #333; }
        #tcm-ctx .tcm-ctx-sub { display: block; font-weight: normal; opacity: .7; font-size: 11px; margin-top: 2px; }
        #tcm-ctx .tcm-ctx-item { padding: ${IS_TOUCH ? '11px 12px' : '6px 10px'}; cursor: pointer; font-size: ${IS_TOUCH ? '14px' : '12px'}; }
        #tcm-ctx .tcm-ctx-item:hover { background: #3a3a3a; }
    `);

    // ---------- Name menu: right-click (PC) / long-press (PDA) ----------
    let ctxMenu = null;
    let ctxTouchOpenedAt = 0; // when a long-press last opened the menu
    function closeCtx() {
        if (ctxMenu) ctxMenu.remove();
        ctxMenu = null;
    }

    function openCtx(a, x, y) {
        closeCtx();

        const id = getIdFromLink(a);
        const name = cleanName(a.textContent);
        const existing = findMuted(id, name);
        const est = id ? getCached(id) : null;

        ctxMenu = document.createElement('div');
        ctxMenu.id = 'tcm-ctx';
        ctxMenu.style.left = Math.max(4, Math.min(x, innerWidth - 194)) + 'px';
        ctxMenu.style.top = Math.max(4, Math.min(y, innerHeight - 250)) + 'px';

        const head = document.createElement('div');
        head.className = 'tcm-ctx-head';
        head.textContent = name || id;
        const sub = document.createElement('span');
        sub.className = 'tcm-ctx-sub';
        sub.textContent = est && est.bs
            ? `Est. stats ${est.bs}` + (est.ff != null ? ` \u00B7 FF ${est.ff.toFixed(2)}` : '')
            : 'No FFScouter estimate yet';
        head.appendChild(sub);
        ctxMenu.appendChild(head);

        const item = (label, fn) => {
            const d = document.createElement('div');
            d.className = 'tcm-ctx-item';
            d.textContent = label;
            d.addEventListener('click', ev => {
                ev.stopPropagation();
                closeCtx();
                fn();
            });
            ctxMenu.appendChild(d);
        };

        const msgHit = rowFromTarget(a);
        if (msgHit && !isDivider(msgHit.row)) {
            item('\u21A9 Reply', () => { const i = rowInfo(msgHit.row); startReply(msgHit.wrap._tcmParts.ta, i.name || name, i.text); });
            item('@ Mention', () => mentionInto(msgHit.wrap._tcmParts.ta, name));
        }
        item(existing ? '\uD83D\uDD0A Unmute' : '\uD83D\uDD07 Mute', () => toggleMute(id, name));
        item('\u2699\uFE0F Chat tools / muted list\u2026', () => togglePanel(true));
        item('\uD83D\uDC64 Open profile', () => { location.href = a.href; });

        document.body.appendChild(ctxMenu);
    }

    const chatLinkFrom = t => {
        const a = t && t.closest && t.closest('a[href*="XID="]');
        return a && isMuteable(a) ? a : null;
    };

    // Desktop right-click (Android long-press also fires this)
    document.addEventListener('contextmenu', e => {
        const a = chatLinkFrom(e.target);
        if (!a) return;
        e.preventDefault();
        if (Date.now() - ctxTouchOpenedAt < 800) return; // already opened by long-press
        openCtx(a, e.clientX, e.clientY);
    }, true);

    // Long-press for touch screens (Torn PDA on Android & iOS)
    let pressTimer = null, pressStart = null, suppressClick = false;
    document.addEventListener('touchstart', e => {
        const a = chatLinkFrom(e.target);
        if (!a || e.touches.length !== 1) return;
        const t = e.touches[0];
        pressStart = { x: t.clientX, y: t.clientY };
        clearTimeout(pressTimer);
        pressTimer = setTimeout(() => {
            pressTimer = null;
            suppressClick = true;
            if (navigator.vibrate) navigator.vibrate(15);
            ctxTouchOpenedAt = Date.now();
            openCtx(a, pressStart.x, pressStart.y);
        }, 500);
    }, { capture: true, passive: true });
    document.addEventListener('touchmove', e => {
        if (!pressTimer || !pressStart) return;
        const t = e.touches[0];
        if (Math.abs(t.clientX - pressStart.x) > 10 || Math.abs(t.clientY - pressStart.y) > 10) {
            clearTimeout(pressTimer);
            pressTimer = null;
        }
    }, { capture: true, passive: true });
    ['touchend', 'touchcancel'].forEach(ev =>
        document.addEventListener(ev, () => { clearTimeout(pressTimer); pressTimer = null; }, true));

    document.addEventListener('click', e => {
        // the tap that ends a long-press must not follow the profile link
        if (suppressClick) {
            suppressClick = false;
            if (!(ctxMenu && ctxMenu.contains(e.target))) {
                e.preventDefault();
                e.stopPropagation();
                return;
            }
        }
        if (ctxMenu && !ctxMenu.contains(e.target)) closeCtx();

        // tap/click a collapsed message to reveal it
        const collapsed = e.target.closest && e.target.closest('.tcm-collapse:not(.tcm-revealed)');
        if (collapsed && !e.altKey) {
            collapsed.classList.add('tcm-revealed');
            e.preventDefault();
            e.stopPropagation();
            return;
        }

        // Alt+click a name in chat = quick mute/unmute (PC)
        if (e.altKey) {
            const a = chatLinkFrom(e.target);
            if (!a) return;
            e.preventDefault();
            e.stopPropagation();
            toggleMute(getIdFromLink(a), a.textContent);
        }
    }, true);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCtx(); });
    window.addEventListener('scroll', closeCtx, true);

    // ---------- Chat tools panel (mute list + FFScouter settings) ----------
    // ----- "Chat tools" entry in the sidebar, under Lists \u2192 Nemeses -----
    // Copies the look of the row above it (Nemeses, or Targets if there's no Nemeses).
    const SIDEBAR_ROOT = '#sidebarroot, #sidebar';
    const LIST_LABELS = /^(friends|enemies|targets|nemeses|nemesis)$/i;
    let panelAnchor = null, sidebarCheckAt = 0;

    const ownText = el => { let t = ''; for (const n of el.childNodes) if (n.nodeType === 3) t += n.nodeValue; return t.trim(); };
    const findListLabels = root => [...root.querySelectorAll('a, span, div, p, li')].filter(el => LIST_LABELS.test(ownText(el)));

    // the row of a label = its ancestor whose parent also holds the other list rows
    function rowOf(label, root) {
        let el = label;
        while (el.parentElement && el !== root) {
            const parent = el.parentElement;
            let rows = 0;
            for (const c of parent.children) if (findListLabels(c).length || LIST_LABELS.test(ownText(c))) rows++;
            if (rows >= 2) return el;
            el = parent;
        }
        return null;
    }

    function sidebarEntryScan() {
        const existing = document.getElementById('tcm-sidebar');
        if (existing && existing.isConnected) return;
        if (Date.now() - sidebarCheckAt < 2000) return;
        sidebarCheckAt = Date.now();
        const root = document.querySelector(SIDEBAR_ROOT);
        if (!root) return;
        const labels = findListLabels(root);
        const after = labels.find(l => /^nemes/i.test(ownText(l))) ||
            labels.find(l => /^targets$/i.test(ownText(l))) || labels[labels.length - 1];
        if (!after) return;
        const row = rowOf(after, root);
        if (!row) return;

        const entry = row.cloneNode(true);
        entry.id = 'tcm-sidebar';
        entry.title = 'Chat tools: muted players, FFScouter key, chat text size';
        entry.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));

        // label text -> "Chat tools"
        const lbl = findListLabels(entry)[0] || (LIST_LABELS.test(ownText(entry)) ? entry : null);
        if (lbl) {
            const texts = [...lbl.childNodes].filter(n => n.nodeType === 3 && n.nodeValue.trim());
            texts.forEach((n, i) => { if (i === 0) n.nodeValue = 'Chat tools'; else n.remove(); });
        }
        // remove counts/badges (Torn's own and other scripts')
        entry.querySelectorAll('*').forEach(e => {
            if (lbl && (e === lbl || e.contains(lbl))) return;
            if (/^\d+$/.test(e.textContent.trim())) e.remove();
        });
        // swap the icon for a gear, same size as the original
        const ICON_SEL = 'svg, img, i, [class*="icon" i]';
        const origIcon = row.querySelector(ICON_SEL);
        const icon = entry.querySelector(ICON_SEL);
        if (icon && !(lbl && icon.contains(lbl))) {
            const g = document.createElement('span');
            g.className = 'tcm-side-icon';
            g.textContent = '\u2699\uFE0F';
            const r = origIcon ? origIcon.getBoundingClientRect() : null;
            const size = r && r.height ? Math.round(r.height) : 16;
            g.style.width = (r && r.width ? Math.round(r.width) : size) + 'px';
            g.style.height = size + 'px';
            g.style.fontSize = Math.max(10, Math.round(size * 0.8)) + 'px';
            icon.replaceWith(g);
        }
        entry.querySelectorAll('a').forEach(a => { a.setAttribute('href', '#'); a.removeAttribute('target'); });
        entry.addEventListener('click', e => {
            e.preventDefault();
            e.stopPropagation();
            togglePanel(undefined, entry);
        }, true);

        row.insertAdjacentElement('afterend', entry);
    }

    let panel = null;

    // anchor = the element the panel opens next to (sidebar entry or chat bar)
    function togglePanel(force, anchor) {
        const sameAnchor = !anchor || anchor === panelAnchor;
        const open = force !== undefined ? force : !(panel && sameAnchor);
        if (anchor) panelAnchor = anchor;
        if (!open) {
            if (panel) panel.remove();
            panel = null;
            return;
        }
        if (!panel) {
            panel = document.createElement('div');
            panel.id = 'tcm-panel';
            document.body.appendChild(panel);
        }
        renderPanel();
        positionPanel();
    }

    // Beside the anchor if there's room (sidebar), otherwise above/below it, always on screen.
    function positionPanel() {
        if (!panel) return;
        const st = panel.style;
        st.left = st.right = st.top = st.bottom = 'auto';
        const a = panelAnchor && panelAnchor.isConnected ? panelAnchor : null;
        if (!a) { st.top = '60px'; st.right = '10px'; return; }
        const r = a.getBoundingClientRect();
        const w = panel.offsetWidth || 280, h = panel.offsetHeight || 300;
        const beside = r.right + 8 + w <= innerWidth;
        st.left = (beside ? r.right + 8 : Math.max(10, Math.min(r.left, innerWidth - w - 10))) + 'px';
        let top = beside ? r.top : (r.top > innerHeight / 2 ? r.top - h - 6 : r.bottom + 6);
        st.top = Math.max(10, Math.min(top, innerHeight - h - 10)) + 'px';
    }
    window.addEventListener('resize', () => positionPanel());

    function renderPanel() {
        if (!panel) return;
        const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
        const savedKey = storeGet(API_KEY_KEY, '');
        const usingPdaKey = !savedKey && !PDA_KEY.includes('#');
        panel.innerHTML = `
            <h3><span>\u2699\uFE0F Chat tools</span><button type="button" class="tcm-close" id="tcm-pclose" title="Close">\u2715</button></h3>
            <h4 style="border:0;padding:0;margin-top:0">\uD83D\uDD07 Muted players</h4>
            <input type="text" id="tcm-input" placeholder="Player name or ID, then Enter">
            <button type="button" class="tcm-act" id="tcm-add">Add</button>
            <ul>
                ${mute.users.length
                    ? mute.users.map((u, i) => `<li><span>${esc(u.name || '?')}${u.id ? ` <span style="opacity:.5">[${esc(u.id)}]</span>` : ''}</span>
                        <button type="button" class="tcm-x" data-i="${i}" title="Unmute">\u2715</button></li>`).join('')
                    : '<li style="opacity:.6">Nobody muted yet</li>'}
            </ul>
            <label><input type="radio" name="tcm-mode" value="collapse" ${mute.mode === 'collapse' ? 'checked' : ''}> Collapse (tap/click to reveal)</label>
            <label><input type="radio" name="tcm-mode" value="hide" ${mute.mode === 'hide' ? 'checked' : ''}> Hide completely</label>
            <div class="tcm-hint">Right-click (PC) or long-press (PDA) a name in chat to mute/unmute.</div>

            <h4>\uD83D\uDCCA FFScouter</h4>
            <input type="password" id="tcm-key" placeholder="${usingPdaKey ? 'Using your Torn PDA key' : 'FFScouter API key (16 characters)'}" value="${esc(savedKey)}" autocomplete="off">
            <button type="button" class="tcm-act" id="tcm-key-save">Save key</button>
            <button type="button" class="tcm-act" id="tcm-cache">Clear estimate cache</button>
            <div class="tcm-hint">Your key is stored only in this browser and sent only to ffscouter.com.</div>

            <h4>\uD83D\uDD20 Chat text</h4>
            <div class="tcm-row">
                <span>A</span>
                <input type="range" id="tcm-size" min="80" max="200" step="5" value="${Math.round((mute.textScale || 1) * 100)}">
                <span style="font-size:16px">A</span>
                <span class="tcm-val" id="tcm-size-val">${Math.round((mute.textScale || 1) * 100)}%</span>
            </div>
            <select id="tcm-font">
                ${Object.entries(FONTS).map(([k, f]) => `<option value="${k}" ${(mute.font || 'clean') === k ? 'selected' : ''}>Font: ${f.label}</option>`).join('')}
            </select>
            <button type="button" class="tcm-act" id="tcm-text-reset" style="margin-top:6px">Reset text</button>

            <h4>\uD83C\uDFA8 Chat look</h4>
            <select id="tcm-theme">
                <option value="purple" ${(mute.chatTheme || 'purple') === 'purple' ? 'selected' : ''}>Purple (bubbles, glow)</option>
                <option value="torn" ${mute.chatTheme === 'torn' ? 'selected' : ''}>Torn's own look</option>
            </select>

            <label><input type="checkbox" id="tcm-hidett" ${mute.hideTTSearch !== false ? 'checked' : ''}> Hide TornTools' "Search:" box in chat (use \uD83D\uDD0D on the toolbar)</label>

            <h4>Display</h4>
            <label><input type="checkbox" id="tcm-everywhere" ${mute.badgesEverywhere !== false ? 'checked' : ''}> Show FFScouter estimates on all pages (not just chat)</label>
            <div class="tcm-hint">Open this panel from Lists \u2192 Chat tools in the sidebar, or by right-clicking (PC) / long-pressing (PDA) a name in chat.</div>
        `;

        const input = panel.querySelector('#tcm-input');
        const add = () => {
            const v = input.value.trim();
            if (!v) return;
            const entry = /^\d+$/.test(v) ? { id: v, name: '' } : { id: null, name: v };
            if (!findMuted(entry.id, entry.name)) mute.users.push(entry);
            saveMute();
            panel?.querySelector('#tcm-input')?.focus();
        };
        panel.querySelector('#tcm-add').addEventListener('click', add);
        panel.querySelectorAll('input[type=text], input[type=password]').forEach(i =>
            i.addEventListener('keydown', e => e.stopPropagation())); // keep Torn hotkeys out
        input.addEventListener('keydown', e => { if (e.key === 'Enter') add(); });

        panel.querySelectorAll('.tcm-x').forEach(b => b.addEventListener('click', () => {
            mute.users.splice(Number(b.dataset.i), 1);
            saveMute();
        }));
        panel.querySelectorAll('input[name=tcm-mode]').forEach(r => r.addEventListener('change', () => {
            mute.mode = r.value;
            saveMute();
        }));
        // text size slider: updates live while dragging, saved when let go
        const size = panel.querySelector('#tcm-size');
        const sizeVal = panel.querySelector('#tcm-size-val');
        let sizeFrame = false;
        size.addEventListener('input', () => {
            mute.textScale = Number(size.value) / 100;
            sizeVal.textContent = size.value + '%';
            if (sizeFrame) return;
            sizeFrame = true;
            requestAnimationFrame(() => { sizeFrame = false; refreshText(); });
        });
        size.addEventListener('change', () => storeSet(MUTE_KEY, JSON.stringify(mute)));
        panel.querySelector('#tcm-font').addEventListener('change', e => {
            mute.font = e.target.value;
            storeSet(MUTE_KEY, JSON.stringify(mute));
            refreshText();
        });
        panel.querySelector('#tcm-text-reset').addEventListener('click', () => {
            mute.textScale = 1;
            mute.font = 'clean';
            storeSet(MUTE_KEY, JSON.stringify(mute));
            refreshText();
            renderPanel();
        });
        panel.querySelector('#tcm-hidett').addEventListener('change', e => {
            mute.hideTTSearch = e.target.checked;
            storeSet(MUTE_KEY, JSON.stringify(mute));
            winScan();
        });
        panel.querySelector('#tcm-theme').addEventListener('change', e => {
            mute.chatTheme = e.target.value;
            storeSet(MUTE_KEY, JSON.stringify(mute));
            winScan();
        });
        panel.querySelector('#tcm-everywhere').addEventListener('change', e => {
            mute.badgesEverywhere = e.target.checked;
            storeSet(MUTE_KEY, JSON.stringify(mute));
            if (e.target.checked) scan(document.body);
            else document.querySelectorAll('.ffs-chat-badge').forEach(b => {
                const a = b.previousElementSibling;
                if (!a || !badgeAllowedHere(a)) b.remove();
            });
            toast(e.target.checked ? 'Estimates on all pages.' : 'Estimates in chat only.');
        });
        panel.querySelector('#tcm-pclose').addEventListener('click', () => togglePanel(false));
        panel.querySelector('#tcm-key-save').addEventListener('click', () => {
            storeSet(API_KEY_KEY, panel.querySelector('#tcm-key').value.trim());
            toast('FFScouter key saved.');
            // fetch estimates for names already on screen
            document.querySelectorAll('.ffs-chat-badge[data-ffs-id]').forEach(b => queue(b.dataset.ffsId));
        });
        panel.querySelector('#tcm-cache').addEventListener('click', () => {
            cache = {};
            storeSet(CACHE_KEY, '{}');
            toast('FFScouter cache cleared.');
        });
    }

    const hasMenu = typeof GM_registerMenuCommand === 'function';
    addMenu('Chat tools (mute list & settings)', () => togglePanel(true));

    // =====================================================================
    // ---------- Chat toolbar: Search / Members / On\u00B7Idle ----------
    // A bar under each chat box. Members and the counter use your faction's
    // member list from the Torn API (read-only, at most once a minute).
    // =====================================================================
    const TORN_MEMBERS_V2 = 'https://api.torn.com/v2/faction/members';
    const TORN_FACTION_V1 = 'https://api.torn.com/faction/';
    const MEMBERS_REFRESH_MS = 60 * 1000;

    let members = null;        // [{ id, name, level, position, act, actRel, actTs, state, desc }]
    let membersError = '';
    let membersFetchedAt = 0;
    let membersLoading = false;

    function normMember(id, m) {
        const la = m.last_action || {};
        const st = m.status || {};
        return {
            id: String(m.id || id), name: m.name || String(id), level: m.level, position: m.position || '',
            act: la.status || 'Offline', actRel: la.relative || '', actTs: la.timestamp || 0,
            state: st.state || '', desc: st.description || '',
        };
    }

    async function fetchMembers(force) {
        if (membersLoading) return;
        if (!force && membersFetchedAt && Date.now() - membersFetchedAt < MEMBERS_REFRESH_MS) return;
        const key = getApiKey();
        if (!key) { membersError = 'No API key: set it in \u2699\uFE0F Chat tools'; updateBars(); renderMembers(); return; }
        membersLoading = true;
        updateBars();
        let list = null, err = null;
        try {
            const r = await httpGet(`${TORN_MEMBERS_V2}?key=${encodeURIComponent(key)}&striptags=true`);
            let d = null; try { d = JSON.parse(r.responseText); } catch { /* not JSON */ }
            if (d && Array.isArray(d.members)) list = d.members.map(m => normMember(m.id, m));
            else {
                err = d && d.error;
                // fall back to API v1
                const r1 = await httpGet(`${TORN_FACTION_V1}?selections=basic&key=${encodeURIComponent(key)}`);
                let d1 = null; try { d1 = JSON.parse(r1.responseText); } catch { /* not JSON */ }
                if (d1 && d1.members && typeof d1.members === 'object') {
                    list = Object.entries(d1.members).map(([id, m]) => normMember(id, m));
                } else err = (d1 && d1.error) || err;
            }
        } catch (e) {
            membersError = 'Couldn\'t reach the Torn API';
        }
        if (list) {
            members = list;
            membersError = list.length ? '' : 'You\'re not in a faction';
            membersFetchedAt = Date.now();
        } else if (err) {
            membersError = `Torn API: ${err.error || 'error ' + err.code}`;
            membersFetchedAt = Date.now(); // don't hammer the API after an error
        }
        membersLoading = false;
        updateBars();
        renderMembers();
    }

    const memberCounts = () => {
        const c = { Online: 0, Idle: 0, Offline: 0 };
        (members || []).forEach(m => { c[m.act] = (c[m.act] || 0) + 1; });
        return c;
    };

    addStyle(`
        .tcm-barwrap { display: block; padding: 4px 6px 6px; box-sizing: border-box; width: 100%; }
        /* one tidy row: same-height buttons, counter on the right, never wraps */
        .tcm-bar { display: flex; align-items: center; gap: 4px; flex-wrap: nowrap; min-width: 0; }
        .tcm-bb {
            display: inline-flex; align-items: center; justify-content: center; gap: 5px; flex: none;
            height: 26px; box-sizing: border-box; margin: 0; padding: 0 8px; border: 1px solid #444; border-radius: 6px;
            background: #2a2a2a; color: #ddd; font: 12px/1 Inter, "Segoe UI Variable Text", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", Arial, sans-serif; cursor: pointer; white-space: nowrap; vertical-align: middle;
        }
        .tcm-bb.tcm-search, .tcm-bb.tcm-membersbtn { gap: 4px; }
        .tcm-bb .tcm-ico { font-size: 13px; line-height: 1; font-family: "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif; }
        .tcm-bb.tcm-emojibtn { padding: 0 6px; }
        .tcm-bb.tcm-emojibtn .tcm-ico { font-size: 15px; }
        .tcm-barwrap.tcm-compact .tcm-lbl { display: none; }
        .tcm-barwrap.tcm-compact .tcm-bb { padding: 0 8px; }
        .tcm-bb:hover { background: #363636; }
        .tcm-bb.tcm-on { color: #7fdc7f; border-color: #3c7a3c; background: #1f2f1f; }
        .tcm-count {
            margin-left: auto; flex: none; display: inline-flex; align-items: center; height: 26px; box-sizing: border-box;
            padding: 0 6px; border: 1px solid #444; border-radius: 6px;
            background: #1a1a1a; color: #ddd; font: 11px/1 Inter, "Segoe UI Variable Text", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", Arial, sans-serif; cursor: pointer; white-space: nowrap;
        }
        .tcm-searchrow .tcm-bb { height: 28px; }
        .tcm-searchrow input { height: 28px; box-sizing: border-box; }
        .tcm-count .tcm-on-n { color: #7fdc7f; }
        .tcm-count .tcm-idle-n { color: #e0b44c; }
        .tcm-searchrow { display: flex; gap: 6px; margin-bottom: 5px; }
        .tcm-searchrow[hidden] { display: none; }
        .tcm-searchrow input {
            flex: 1; min-width: 0; padding: 4px 6px; border: 1px solid #555; border-radius: 4px;
            background: #111; color: #eee; font: 12px Inter, "Segoe UI Variable Text", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", Arial, sans-serif;
        }
        .tcm-search-miss { display: none !important; }
        .tcm-search-hits { font: 11px Inter, "Segoe UI Variable Text", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", Arial, sans-serif; color: #aaa; align-self: center; white-space: nowrap; }
        #tcm-members {
            position: fixed; z-index: 999999; width: 330px; max-width: calc(100vw - 20px); max-height: 65vh;
            display: flex; flex-direction: column; overflow: hidden;
            background: #1d1a28; color: #e6e3f5; border: 1px solid #3d3560; border-radius: 12px;
            font: 12px/1.4 Inter, "Segoe UI Variable Text", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", Arial, sans-serif; box-shadow: 0 10px 30px rgba(0,0,0,.6);
            -webkit-font-smoothing: antialiased;
        }
        #tcm-members .tcm-mh {
            padding: 10px 10px 10px 14px; display: flex; align-items: center; gap: 8px;
            background: linear-gradient(135deg, #3d2f78, #262040);
        }
        #tcm-members .tcm-mh b { color: #fff; flex: 1; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        #tcm-members .tcm-mcount { display: flex; gap: 4px; }
        #tcm-members .tcm-chip { font-size: 10.5px; font-weight: bold; padding: 2px 7px; border-radius: 999px; white-space: nowrap; }
        #tcm-members .tcm-chip.on { background: rgba(76,207,110,.16); color: #6fe08c; }
        #tcm-members .tcm-chip.idle { background: rgba(255,190,60,.16); color: #ffc75a; }
        #tcm-members .tcm-mh button {
            width: 26px; height: 26px; border-radius: 50%; border: none; background: rgba(255,255,255,.08);
            color: #ddd; cursor: pointer; font-size: 13px; line-height: 26px; padding: 0; flex: none;
        }
        #tcm-members .tcm-mh button:hover { background: #7c5cff; color: #fff; }
        #tcm-members .tcm-mf { padding: 10px 12px 6px; }
        #tcm-members .tcm-mf input {
            width: 100%; box-sizing: border-box; padding: 8px 10px; background: #14121c; color: #eee;
            border: 1px solid #4a3f80; border-radius: 9px; font: inherit; outline: none; transition: border-color .15s, box-shadow .15s;
        }
        #tcm-members .tcm-mf input:focus { border-color: #7c5cff; box-shadow: 0 0 0 2px rgba(124,92,255,.35); }
        #tcm-members .tcm-mf input::placeholder { color: #7d749f; }
        #tcm-members .tcm-ml {
            overflow-x: hidden; overflow-y: auto; padding: 0 6px 8px;
            scrollbar-width: thin; scrollbar-color: #5a4aa8 transparent;
        }
        #tcm-members .tcm-ml::-webkit-scrollbar { width: 6px; }
        #tcm-members .tcm-ml::-webkit-scrollbar-thumb { background: #5a4aa8; border-radius: 3px; }
        #tcm-members .tcm-mg {
            position: sticky; top: 0; z-index: 1; display: flex; align-items: center; gap: 6px;
            padding: 8px 8px 4px; background: #1d1a28; font-size: 10.5px; font-weight: bold; letter-spacing: .06em;
            color: #9d93c9; text-transform: uppercase;
        }
        #tcm-members .tcm-mg i { width: 6px; height: 6px; border-radius: 50%; background: #666; }
        #tcm-members .tcm-mg.Online i { background: #4ccf6e; } #tcm-members .tcm-mg.Idle i { background: #ffbe3c; }
        #tcm-members .tcm-mg span { margin-left: auto; font-weight: normal; opacity: .7; letter-spacing: 0; }
        #tcm-members .tcm-mr { display: flex; align-items: center; gap: 10px; padding: 6px 8px; border-radius: 9px; }
        #tcm-members .tcm-mr:hover { background: #2c2742; }
        #tcm-members .tcm-av {
            position: relative; width: 30px; height: 30px; border-radius: 50%; flex: none;
            display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 13px; color: #fff;
            background: var(--c, #555);
        }
        #tcm-members .tcm-mr.Offline .tcm-av { filter: saturate(.35) brightness(.8); }
        #tcm-members .tcm-dot {
            position: absolute; right: -1px; bottom: -1px; width: 10px; height: 10px; border-radius: 50%;
            background: #6b6780; border: 2px solid #1d1a28;
        }
        #tcm-members .tcm-mr:hover .tcm-dot { border-color: #2c2742; }
        #tcm-members .tcm-dot.Online { background: #4ccf6e; box-shadow: 0 0 6px rgba(76,207,110,.7); }
        #tcm-members .tcm-dot.Idle { background: #ffbe3c; }
        #tcm-members .tcm-mi { flex: 1; min-width: 0; }
        #tcm-members .tcm-mn { display: flex; align-items: center; gap: 6px; min-width: 0; }
        #tcm-members .tcm-mn a {
            color: #fff; font-weight: 600; font-size: 13px; text-decoration: none;
            white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        #tcm-members .tcm-mr.Offline .tcm-mn a { color: #c9c4de; }
        #tcm-members .tcm-mn a:hover { color: #b9a8ff; }
        #tcm-members .tcm-mn .ffs-chat-badge { flex: none; margin: 0; }
        #tcm-members .tcm-ms { color: #8a84a6; font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        #tcm-members .tcm-ms.Hospital, #tcm-members .tcm-ms.Federal { color: #ff7a7a; }
        #tcm-members .tcm-ms.Traveling, #tcm-members .tcm-ms.Abroad { color: #7fb8ff; }
        #tcm-members .tcm-ms.Jail { color: #ffad5c; }
        #tcm-members .tcm-mm {
            width: 28px; height: 28px; border-radius: 50%; border: none; background: transparent; flex: none;
            cursor: pointer; font-size: 13px; padding: 0; opacity: ${IS_TOUCH ? '.6' : '0'}; transition: opacity .12s, background .12s;
        }
        #tcm-members .tcm-mr:hover .tcm-mm, #tcm-members .tcm-mm.tcm-muted { opacity: 1; }
        #tcm-members .tcm-mm:hover { background: rgba(124,92,255,.3); }
        #tcm-members .tcm-mm.tcm-muted { background: rgba(255,90,90,.2); }
        #tcm-members .tcm-merr { padding: 12px; color: #ff7a7a; }
        #tcm-members .tcm-mempty { padding: 14px; text-align: center; color: #8a84a6; }
    `);

    // --- find the parts of a chat window from its text box ---
    const barParts = new WeakMap();   // textarea -> { inputArea, list }

    function findScrollList(root, exclude) {
        let best = null, bestCount = 0;
        for (const c of root.querySelectorAll('*')) {
            if (exclude.contains(c) || c.closest('.tcm-barwrap')) continue;
            if (!/(auto|scroll)/.test(getComputedStyle(c).overflowY)) continue;
            const n = c.querySelectorAll('a[href*="XID="]').length + c.childElementCount;
            if (n > bestCount) { best = c; bestCount = n; }
        }
        return best;
    }

    function partsFor(ta) {
        const known = barParts.get(ta);
        if (known && known.failedAt) { if (Date.now() - known.failedAt < 5000) return null; }
        else if (known && known.inputArea.isConnected && known.list.isConnected) return known;
        // climb from the text box until the parent also holds the scrolling message list
        let el = ta;
        for (let i = 0; i < 10 && el.parentElement && el !== document.body; i++) {
            const parent = el.parentElement;
            const list = findScrollList(parent, el);
            if (list) {
                const parts = { inputArea: el, list, ta };
                // remember once you've put the cursor in the box (otherwise emojis/GIFs go at the end)
                ['focus', 'mousedown', 'touchstart', 'keyup'].forEach(ev =>
                    ta.addEventListener(ev, () => { ta.dataset.tcmCursor = '1'; }, { passive: true }));
                ta.addEventListener('paste', e => onChatPaste(e, ta)); // paste a screenshot
                barParts.set(ta, parts);
                return parts;
            }
            if (parent.id === 'chatRoot') break;
            el = parent;
        }
        barParts.set(ta, { failedAt: Date.now() }); // couldn't work out this window; retry in 5s
        return null;
    }

    function chatTextareas() {
        return [...document.querySelectorAll('#chatRoot textarea, [id^="chat"] textarea, [class*="chat"] textarea')]
            .filter(ta => !ta.closest('.tcm-barwrap, #tcm-panel, #tcm-members') && ta.offsetParent !== null && !isInNotes(ta));
    }

    function toolbarScan() {
        for (const ta of chatTextareas()) {
            const parts = partsFor(ta);
            if (!parts) continue;
            ensureShotButton(parts);
            const next = parts.inputArea.nextElementSibling;
            if (next && next.classList.contains('tcm-barwrap')) continue;
            parts.inputArea.insertAdjacentElement('afterend', buildBar(parts));
            fetchMembers();
        }
    }

    function buildBar(parts) {
        const wrap = document.createElement('div');
        wrap.className = 'tcm-barwrap';
        wrap.innerHTML = `
            <div class="tcm-selrow" hidden>
                <span class="tcm-selcount">0 selected</span>
                <button type="button" class="tcm-bb tcm-selreply" title="Reply to this message" hidden>\u21A9 Reply</button>
                <button type="button" class="tcm-bb tcm-selall" title="Tick every message shown">All</button>
                <button type="button" class="tcm-bb tcm-selcopy" title="Copy the ticked messages" disabled>\uD83D\uDCCB Copy</button>
                <button type="button" class="tcm-bb tcm-selx" title="Stop selecting (Esc)">\u2715</button>
            </div>
            <div class="tcm-searchrow" hidden>
                <input type="text" placeholder="Search this chat (name or text)">
                <span class="tcm-search-hits"></span>
                <button type="button" class="tcm-bb tcm-search-x" title="Close search">\u2715</button>
            </div>
            <div class="tcm-bar">
                <button type="button" class="tcm-bb tcm-emojibtn" title="Emojis"><span class="tcm-ico">\uD83D\uDE00</span></button>
                <button type="button" class="tcm-bb tcm-gifbtn" title="GIFs">GIF</button>
                <button type="button" class="tcm-bb tcm-search" title="Search this chat"><span class="tcm-ico">\uD83D\uDD0D</span><span class="tcm-lbl">Search</span></button>
                <button type="button" class="tcm-bb tcm-membersbtn" title="Faction members"><span class="tcm-ico">\uD83D\uDC65</span><span class="tcm-lbl">Members</span></button>
                <span class="tcm-count" title="Faction members online / idle (click to refresh)">\u2026 On \u00B7 \u2026 Idl</span>
            </div>`;
        wrap._tcmParts = parts;
        wrap._sel = new Map();

        const row = wrap.querySelector('.tcm-searchrow');
        const input = row.querySelector('input');
        const searchBtn = wrap.querySelector('.tcm-search');

        searchBtn.addEventListener('click', () => {
            row.hidden = !row.hidden;
            searchBtn.classList.toggle('tcm-on', !row.hidden);
            if (row.hidden) { input.value = ''; applySearch(wrap); }
            else input.focus();
        });
        input.addEventListener('input', () => applySearch(wrap));
        input.addEventListener('keydown', e => {
            e.stopPropagation(); // keep Torn's chat hotkeys out of the search box
            if (e.key === 'Escape') searchBtn.click();
        });
        row.querySelector('.tcm-search-x').addEventListener('click', () => searchBtn.click());

        wrap.querySelector('.tcm-emojibtn').addEventListener('click', e => {
            e.stopPropagation();
            if (typeof closeGif === 'function') closeGif();
            toggleEmoji(wrap);
        });
        wrap.querySelector('.tcm-gifbtn').addEventListener('click', e => {
            e.stopPropagation();
            toggleGif(wrap);
        });
        wrap.querySelector('.tcm-membersbtn').addEventListener('click', e => {
            e.stopPropagation();
            toggleMembers(wrap);
        });
        wrap.querySelector('.tcm-count').addEventListener('click', () => fetchMembers(true));
        wireSelRow(wrap);


        // re-render state into the new bar
        setTimeout(updateBars, 0);
        // icons only (no "Search"/"Members" words) when the chat window is too narrow
        if (typeof ResizeObserver === 'function') new ResizeObserver(() => fitBar(wrap)).observe(wrap);
        setTimeout(() => fitBar(wrap), 0);
        return wrap;
    }

    function fitBar(wrap) {
        const bar = wrap.querySelector('.tcm-bar');
        if (!bar || !bar.isConnected) return;
        wrap.classList.remove('tcm-compact');
        if (bar.scrollWidth > bar.clientWidth + 1) wrap.classList.add('tcm-compact');
    }

    function updateBars() {
        const c = memberCounts();
        document.querySelectorAll('.tcm-barwrap').forEach(wrap => {
            setTimeout(() => fitBar(wrap), 0); // the counter's width can change
            const count = wrap.querySelector('.tcm-count');
            if (membersError && !members) {
                count.textContent = '\u26A0 API';
                count.title = membersError + ' (click to retry)';
            } else if (!members) {
                count.textContent = membersLoading ? '\u2026 On \u00B7 \u2026 Idl' : '\u2013 On \u00B7 \u2013 Idl';
            } else {
                count.innerHTML = `<span><span class="tcm-on-n">${c.Online}</span> On \u00B7 <span class="tcm-idle-n">${c.Idle}</span> Idl</span>`;
                count.title = `Faction: ${c.Online} online, ${c.Idle} idle, ${c.Offline} offline` +
                    (membersFetchedAt ? `\nUpdated ${new Date(membersFetchedAt).toLocaleTimeString()} (click to refresh)` : '') +
                    (membersError ? `\n\u26A0 ${membersError}` : '');
            }
        });
    }

    // --- Search: hide messages in this chat that don't match ---
    function messageRows(list) {
        // Torn's chat list: one "virtualItem" per message or date line
        const vi = list.querySelector('[class*="virtualItem"]');
        if (vi) {
            // Torn wraps each item in an absolutely positioned div: the rows are those wrappers.
            // (Don't climb any further, or with one message on screen the whole list would count as one row.)
            let row = vi;
            const up = vi.parentElement;
            if (up && up !== list && up.childElementCount === 1 &&
                (up.style.position === 'absolute' || getComputedStyle(up).position === 'absolute' || (up.parentElement && up.parentElement.childElementCount > 1))) row = up;
            if (row.parentElement && list.contains(row.parentElement)) return [...row.parentElement.children];
        }
        const first = list.querySelector('a[href*="XID="]');
        const msg = first && findMessage(first);
        const container = msg && msg.parentElement && list.contains(msg.parentElement) ? msg.parentElement : list;
        return [...container.children];
    }
    function applySearch(wrap) {
        const p = wrap._tcmParts;
        if (!p || !p.list.isConnected) return;
        const input = wrap.querySelector('.tcm-searchrow input');
        const q = (wrap.querySelector('.tcm-searchrow').hidden ? '' : input.value).trim().toLowerCase();
        const hits = wrap.querySelector('.tcm-search-hits');
        let shown = 0;
        for (const row of messageRows(p.list)) {
            const match = !q || (row.textContent || '').toLowerCase().includes(q);
            row.classList.toggle('tcm-search-miss', !match);
            if (match) shown++;
        }
        hits.textContent = q ? `${shown} found` : '';
    }
    function searchPass() {
        document.querySelectorAll('.tcm-barwrap').forEach(wrap => {
            const row = wrap.querySelector('.tcm-searchrow');
            if (!row.hidden && row.querySelector('input').value.trim()) applySearch(wrap);
        });
    }

    // --- Copy messages: hold a message (half a second) to start selecting, then Copy ---
    // Tap/click more messages to add or remove them; "All" ticks every message on screen.
    // Copied as plain text, one message per line: "[20:57] Name: message".
    // Torn's chat only keeps the messages near the screen on the page, so a selection is
    // remembered by message (not by element) and survives scrolling.
    const SEL_HOLD_MS = 500;
    const SEL_TIME_RE = /^\[?\d{1,2}:\d{2}(?::\d{2})?\]?$/;
    const REPLY_RE = /^\s*\[@([\w-]{1,20}): "([^"]{0,80})"\]\s*/;

    addStyle(`
        .tcm-selrow { display: flex; align-items: center; gap: 5px; margin-bottom: 5px; }
        .tcm-selrow[hidden] { display: none; }
        .tcm-selcount { flex: 1; font: bold 12px Inter, "Segoe UI Variable Text", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", Arial, sans-serif; color: #cfc6ff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .tcm-bb.tcm-selcopy { background: linear-gradient(135deg, #7c5cff, #00c2ff); border-color: transparent; color: #fff; font-weight: bold; }
        .tcm-bb.tcm-selcopy:disabled { opacity: .45; cursor: default; }
        .tcm-bb.tcm-selreply[hidden] { display: none; }
        .tcm-selmode { user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
        .tcm-selable { position: relative; cursor: pointer; }
        .tcm-selmode .tcm-selable { padding-right: 28px !important; box-sizing: border-box !important; }
        .tcm-selmode { overflow-x: hidden !important; }
        .tcm-selable::after {
            content: ""; position: absolute; top: 50%; right: 6px; transform: translateY(-50%); z-index: 3;
            width: 16px; height: 16px; box-sizing: border-box; border-radius: 50%;
            border: 2px solid rgba(255,255,255,.55); background: rgba(0,0,0,.35);
            font: bold 11px/12px Inter, "Segoe UI Variable Text", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", Arial, sans-serif; color: #fff; text-align: center; pointer-events: none;
        }
        .tcm-selable.tcm-selected { background-color: rgba(124,92,255,.22) !important; box-shadow: inset 3px 0 0 #7c5cff; }
        .tcm-selable.tcm-selected::after { content: "\\2713"; background: #7c5cff; border-color: #7c5cff; }

        /* replies and @mentions */
        .tcm-reply-box {
            display: block; margin: 1px 0 3px; padding: 2px 6px; border-left: 3px solid #7c5cff; border-radius: 3px;
            background: rgba(124,92,255,.14); font-size: .9em; opacity: .85; cursor: pointer;
            white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; box-sizing: border-box;
        }
        .tcm-reply-box::before { content: "\\21AA  " attr(data-n) ": " attr(data-s); }
        .tcm-reply-box:hover { opacity: 1; }
        .tcm-at { color: #9f8bff; font-weight: bold; }
        .tcm-at.tcm-at-me { color: #fff; background: #7c5cff; border-radius: 3px; padding: 0 2px; }
        .tcm-mention-me { background-color: rgba(255,196,0,.13) !important; box-shadow: inset 3px 0 0 #ffc400; }
        .tcm-flash { animation: tcm-flash 1.6s ease-out; }
        @keyframes tcm-flash { 0%, 30% { background-color: rgba(124,92,255,.55); } 100% { background-color: transparent; } }
        #tcm-replybtn {
            position: fixed; z-index: 999990; width: 22px; height: 22px; padding: 0; border-radius: 50%;
            border: 1px solid #7c5cff; background: #2a2340; color: #fff; font: bold 13px/20px Inter, "Segoe UI Variable Text", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", Arial, sans-serif;
            cursor: pointer; box-shadow: 0 1px 4px rgba(0,0,0,.5);
        }
        #tcm-replybtn[hidden] { display: none; }
        #tcm-replybtn:hover { background: #7c5cff; }
        #tcm-at {
            position: fixed; z-index: 999999; min-width: 200px; max-width: 280px; max-height: 240px; overflow-y: auto;
            background: #222; color: #ddd; border: 1px solid #444; border-radius: 8px; box-shadow: 0 4px 16px rgba(0,0,0,.55);
            font: 13px Inter, "Segoe UI Variable Text", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", Arial, sans-serif; padding: 3px 0;
        }
        #tcm-at .tcm-at-item { display: flex; align-items: center; gap: 7px; padding: ${IS_TOUCH ? '10px 12px' : '5px 10px'}; cursor: pointer; }
        #tcm-at .tcm-at-item.tcm-on, #tcm-at .tcm-at-item:hover { background: #3a3360; color: #fff; }
        #tcm-at .tcm-at-dot { width: 7px; height: 7px; border-radius: 50%; background: #666; flex: none; }
        #tcm-at .tcm-at-dot.tcm-Online { background: #3c3; }
        #tcm-at .tcm-at-dot.tcm-Idle { background: #fb0; }
        #tcm-at .tcm-at-tag { margin-left: auto; font-size: 10px; opacity: .55; }
    `);

    let myNameCache = '';
    function myName() {
        if (myNameCache) return myNameCache;
        try {
            const el = document.getElementById('torn-user');
            const d = el && JSON.parse(el.value || el.textContent || '{}');
            if (d && d.playername) myNameCache = String(d.playername);
        } catch { /* not on this page */ }
        return myNameCache;
    }

    // which chat (bar) and which message a click/touch landed on
    function rowFromTarget(t) {
        if (!t || !t.closest) return null;
        for (const wrap of document.querySelectorAll('.tcm-barwrap')) {
            const p = wrap._tcmParts;
            if (!p || !p.list || !p.list.isConnected || !p.list.contains(t)) continue;
            const row = messageRows(p.list).find(r => r.contains(t));
            if (row) return { wrap, row };
        }
        return null;
    }
    const wrapForTa = ta => [...document.querySelectorAll('.tcm-barwrap')].find(w => w._tcmParts && w._tcmParts.ta === ta) || null;

    // date/time divider rows ("Today 20:56") aren't messages
    function isDivider(row) {
        if (row.querySelector('[class*="divider"], [class*="Timestamp"]') || /divider|Timestamp/.test(row.className)) return true;
        return !row.querySelector('a[href*="XID="]') && /\d{1,2}:\d{2}/.test(row.textContent) && row.textContent.trim().length < 32;
    }
    const isSelfRow = row => /self___/.test(row.className) || !!row.querySelector('[class*="self___"]');

    // A message's parts: { name, time, text } (text as sent, including any reply tag)
    function rowInfo(row) {
        const clone = row.cloneNode(true);
        clone.querySelectorAll('.tcm-reply-box').forEach(b => b.replaceWith(document.createTextNode((b.dataset.raw || '') + ' ')));
        clone.querySelectorAll('.ffs-chat-badge, .tcm-chatgif, .tcm-imgfail, .tcm-gifslot, script, style, button').forEach(e => e.remove());
        const links = [...clone.querySelectorAll('a[href*="XID="]')];
        const sender = clone.querySelector('a[class*="sender"]') ||
            links.find(a => a.closest('[class*="sender"]') && cleanName(a.textContent)) ||
            links.find(a => cleanName(a.textContent));
        let name = sender ? cleanName(sender.textContent) : '';
        if (sender) sender.remove();
        links.forEach(a => { if (a.isConnected && !cleanName(a.textContent)) a.remove(); }); // avatar
        let time = '';
        for (const el of clone.querySelectorAll('*')) {
            if (el.childElementCount) continue;
            const t = (el.textContent || '').trim();
            if (SEL_TIME_RE.test(t)) { time = t.replace(/[\[\]]/g, ''); el.remove(); break; }
        }
        if (!time) { // Torn shows the time on a divider above a group of messages
            for (let p = row.previousElementSibling; p; p = p.previousElementSibling) {
                if (!isDivider(p)) continue;
                const m = p.textContent.match(/\d{1,2}:\d{2}/);
                if (m) time = m[0];
                break;
            }
        }
        let text = (clone.textContent || '').replace(/\s+/g, ' ').trim().replace(/^[:\u2013-]\s*/, '');
        if (!text) {
            const img = row.querySelector('img.tcm-chatgif');
            if (img) text = img.src;
        }
        if (!name && isSelfRow(row)) name = myName() || 'You';
        if (!name) { // private chats don't show names: it's the other person, named in the window title
            const win = row.closest('[data-tcm-win]');
            if (win && !win.querySelector('a[class*="sender"]')) name = win.dataset.tcmWin;
        }
        return { name, time, text };
    }
    const infoLine = i => (i.time ? `[${i.time}] ` : '') + (i.name ? i.name + ': ' : '') + i.text;
    const rowSig = (row, info) => { info = info || rowInfo(row); return `${info.time}|${info.name}|${info.text}`; };

    const rowShown = r => r.isConnected && r.offsetParent !== null && !isDivider(r) &&
        !r.classList.contains('tcm-search-miss') && !r.classList.contains('tcm-hide') &&
        !(r.classList.contains('tcm-collapse') && !r.classList.contains('tcm-revealed'));

    const selecting = wrap => !!(wrap && wrap._selOn);

    // keep a running order of messages seen (so copies come out in chat order after scrolling)
    function trackOrder(wrap, rows) {
        const ord = wrap._order || (wrap._order = []);
        let last = -1;
        for (const r of rows) {
            const s = rowSig(r);
            const i = ord.indexOf(s);
            if (i >= 0) { last = i; continue; }
            ord.splice(last + 1, 0, s);
            last++;
        }
        if (ord.length > 3000) ord.splice(0, ord.length - 3000);
    }

    function markSelectable(wrap) {
        const list = wrap._tcmParts && wrap._tcmParts.list;
        if (!list) return;
        const rows = messageRows(list).filter(r => !isDivider(r));
        rows.forEach(r => {
            r.classList.add('tcm-selable');
            r.classList.toggle('tcm-selected', wrap._sel.has(rowSig(r)));
        });
        trackOrder(wrap, rows);
    }

    function startSelect(wrap, row) {
        if (!wrap._sel) wrap._sel = new Map();
        wrap._selOn = true;
        wrap._tcmParts.list.classList.add('tcm-selmode');
        wrap.querySelector('.tcm-selrow').hidden = false;
        hideReplyBtn();
        markSelectable(wrap);
        if (row) toggleSel(wrap, row, true);
        updateSelRow(wrap);
    }

    function toggleSel(wrap, row, on) {
        if (isDivider(row)) return;
        const info = rowInfo(row);
        const sig = rowSig(row, info);
        const want = on === undefined ? !wrap._sel.has(sig) : on;
        if (want) { wrap._sel.set(sig, info); row.classList.add('tcm-selable', 'tcm-selected'); }
        else { wrap._sel.delete(sig); row.classList.remove('tcm-selected'); }
        updateSelRow(wrap);
    }

    function endSelect(wrap) {
        if (!wrap) return;
        wrap._sel = new Map();
        wrap._selOn = false;
        const list = wrap._tcmParts && wrap._tcmParts.list;
        if (list) {
            list.classList.remove('tcm-selmode');
            list.querySelectorAll('.tcm-selable').forEach(r => r.classList.remove('tcm-selable', 'tcm-selected'));
        }
        const sr = wrap.querySelector('.tcm-selrow');
        if (sr) sr.hidden = true;
    }

    function updateSelRow(wrap) {
        const n = wrap._sel ? wrap._sel.size : 0;
        wrap.querySelector('.tcm-selcount').textContent = n === 1 ? '1 selected' : `${n} selected`;
        wrap.querySelector('.tcm-selcopy').disabled = n === 0;
        wrap.querySelector('.tcm-selreply').hidden = n !== 1;
    }

    async function copyToClipboard(text) {
        try { await navigator.clipboard.writeText(text); return true; } catch { /* try the old way */ }
        try {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
            document.body.appendChild(ta);
            ta.select();
            const ok = document.execCommand('copy');
            ta.remove();
            return ok;
        } catch { return false; }
    }

    async function copySelected(wrap) {
        const ord = wrap._order || [];
        const sigs = [...wrap._sel.keys()].sort((a, b) => {
            const ia = ord.indexOf(a), ib = ord.indexOf(b);
            return (ia < 0 ? 1e9 : ia) - (ib < 0 ? 1e9 : ib);
        });
        const lines = sigs.map(s => infoLine(wrap._sel.get(s))).filter(Boolean);
        if (!lines.length) { toast('Nothing to copy.'); return; }
        if (await copyToClipboard(lines.join('\n'))) {
            toast(lines.length === 1 ? 'Copied 1 message.' : `Copied ${lines.length} messages.`);
            endSelect(wrap);
        } else {
            toast('Couldn\'t copy. Your browser blocked the clipboard.');
        }
    }

    function wireSelRow(wrap) {
        wrap.querySelector('.tcm-selall').addEventListener('click', e => {
            e.stopPropagation();
            const rows = messageRows(wrap._tcmParts.list).filter(rowShown);
            const allOn = rows.length && rows.every(r => wrap._sel.has(rowSig(r)));
            rows.forEach(r => toggleSel(wrap, r, !allOn));
        });
        wrap.querySelector('.tcm-selcopy').addEventListener('click', e => { e.stopPropagation(); copySelected(wrap); });
        wrap.querySelector('.tcm-selreply').addEventListener('click', e => {
            e.stopPropagation();
            const [info] = wrap._sel.values();
            endSelect(wrap);
            if (info) startReply(wrap._tcmParts.ta, info.name, info.text);
        });
        wrap.querySelector('.tcm-selx').addEventListener('click', e => { e.stopPropagation(); endSelect(wrap); });
    }

    // ----- hold to start (mouse or touch) -----
    let holdTimer = null, holdStart = null, holdFiredAt = 0, holdSwallow = false;
    function holdBegin(target, x, y) {
        holdSwallow = false; // a new press: only the click ending a hold gets swallowed
        if (!target || !target.closest) return;
        // names keep their own menu (right-click / long-press); our buttons and boxes keep working
        if (target.closest('a[href*="XID="], button, input, textarea, select, .tcm-barwrap, #tcm-ctx, .tcm-reply-box')) return;
        const hit = rowFromTarget(target);
        if (!hit || selecting(hit.wrap) || isDivider(hit.row)) return;
        holdStart = { x, y };
        clearTimeout(holdTimer);
        holdTimer = setTimeout(() => {
            holdTimer = null;
            holdFiredAt = Date.now();
            holdSwallow = true;
            try { window.getSelection().removeAllRanges(); } catch { /* nothing selected */ }
            if (navigator.vibrate) navigator.vibrate(15);
            startSelect(hit.wrap, hit.row);
        }, SEL_HOLD_MS);
    }
    function holdMove(x, y) {
        if (holdTimer && holdStart && (Math.abs(x - holdStart.x) > 8 || Math.abs(y - holdStart.y) > 8)) { clearTimeout(holdTimer); holdTimer = null; }
    }
    const holdCancel = () => { clearTimeout(holdTimer); holdTimer = null; };

    document.addEventListener('mousedown', e => { if (e.button === 0) holdBegin(e.target, e.clientX, e.clientY); }, true);
    document.addEventListener('mousemove', e => holdMove(e.clientX, e.clientY), { capture: true, passive: true });
    document.addEventListener('mouseup', holdCancel, true);
    document.addEventListener('touchstart', e => { if (e.touches.length === 1) holdBegin(e.target, e.touches[0].clientX, e.touches[0].clientY); }, { capture: true, passive: true });
    document.addEventListener('touchmove', e => { if (e.touches[0]) holdMove(e.touches[0].clientX, e.touches[0].clientY); }, { capture: true, passive: true });
    document.addEventListener('touchend', holdCancel, true);
    document.addEventListener('touchcancel', holdCancel, true);

    // while selecting: a tap/click on a message ticks it instead of doing anything else
    document.addEventListener('click', e => {
        if (holdSwallow) { // the click that ends the hold itself
            holdSwallow = false;
            if (rowFromTarget(e.target)) { e.preventDefault(); e.stopPropagation(); }
            return;
        }
        const hit = rowFromTarget(e.target);
        if (!hit || !selecting(hit.wrap)) return;
        e.preventDefault();
        e.stopPropagation();
        toggleSel(hit.wrap, hit.row);
    }, true);
    document.addEventListener('contextmenu', e => {
        const hit = rowFromTarget(e.target);
        if (hit && (selecting(hit.wrap) || Date.now() - holdFiredAt < 1000)) e.preventDefault();
    }, true);
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') document.querySelectorAll('.tcm-barwrap').forEach(w => { if (selecting(w)) endSelect(w); });
    });
    // new messages arriving (or scrolling) while selecting get tick boxes too
    function selectPass() {
        document.querySelectorAll('.tcm-barwrap').forEach(w => {
            if (!selecting(w)) return;
            if (!w._tcmParts.list.isConnected) { endSelect(w); return; }
            markSelectable(w);
            updateSelRow(w);
        });
    }

    // --- Reply to a message / @mention someone ---
    // A reply puts a short tag in front of what you type: [@Name: "start of their message"]
    // Everyone can read it as plain text; with this script it shows as a quote you can click
    // to jump to the original message.
    function setTaValue(ta, value, caret) {
        const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
        setter.call(ta, value);
        ta.dispatchEvent(new Event('input', { bubbles: true }));
        ta.focus();
        const pos = caret === undefined ? value.length : caret;
        try { ta.setSelectionRange(pos, pos); } catch { /* not focusable */ }
        ta.dataset.tcmCursor = '1';
    }
    const plainName = n => String(n || '').replace(/[^\w-]/g, '');

    function replyTag(name, text) {
        let body = String(text || '').replace(REPLY_RE, '').replace(/"/g, '\'').replace(/\s+/g, ' ').trim();
        if (body.length > 40) body = body.slice(0, 40).trimEnd() + '...';
        return `[@${plainName(name) || 'someone'}: "${body || '...'}"] `;
    }

    function startReply(ta, name, text) {
        if (!ta || !ta.isConnected) { toast('Open the chat box first.'); return; }
        const rest = ta.value.replace(REPLY_RE, '');
        setTaValue(ta, replyTag(name, text) + rest);
    }

    function mentionInto(ta, name) {
        if (!ta || !ta.isConnected) { toast('Open the chat box first.'); return; }
        const v = ta.value;
        const useCursor = ta.dataset.tcmCursor === '1';
        const start = useCursor ? (ta.selectionStart ?? v.length) : v.length;
        const end = useCursor ? (ta.selectionEnd ?? v.length) : v.length;
        const before = v.slice(0, start);
        const ins = (before && !/\s$/.test(before) ? ' ' : '') + '@' + plainName(name) + ' ';
        setTaValue(ta, before + ins + v.slice(end), start + ins.length);
    }

    function jumpTo(wrap, name, snip) {
        const base = String(snip || '').replace(/\.\.\.$/, '').toLowerCase();
        const rows = messageRows(wrap._tcmParts.list).filter(r => !isDivider(r)).reverse();
        const hit = rows.find(r => {
            const i = rowInfo(r);
            const body = i.text.replace(REPLY_RE, '').replace(/"/g, '\'').replace(/\s+/g, ' ').trim().toLowerCase();
            return plainName(i.name).toLowerCase() === name.toLowerCase() && body.startsWith(base);
        });
        if (!hit) { toast('That message isn\'t on screen. Scroll up and try again.'); return; }
        hit.scrollIntoView({ block: 'center', behavior: 'smooth' });
        hit.classList.remove('tcm-flash');
        void hit.offsetWidth;
        hit.classList.add('tcm-flash');
        setTimeout(() => hit.classList.remove('tcm-flash'), 1700);
    }

    // first bit of message text (not the sender name, badges or our own bits)
    function messageTextNodes(row) {
        const out = [];
        const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT, {
            acceptNode(n) {
                if (!n.data.trim() || SEL_TIME_RE.test(n.data.trim())) return NodeFilter.FILTER_REJECT;
                for (let el = n.parentElement; el && el !== row; el = el.parentElement) {
                    if (el.matches('a[href*="XID="], [class*="sender"], .ffs-chat-badge, [class^="tcm-"], button, script, style')) return NodeFilter.FILTER_REJECT;
                }
                return NodeFilter.FILTER_ACCEPT;
            },
        });
        for (let n = walker.nextNode(); n; n = walker.nextNode()) out.push(n);
        return out;
    }

    // Turn reply tags into quotes, colour @names, and highlight messages that mention you.
    // Torn's own text nodes are never moved: we only split them and add new nodes beside them.
    function replyScan() {
        const me = myName().toLowerCase();
        document.querySelectorAll('.tcm-barwrap').forEach(wrap => {
            const p = wrap._tcmParts;
            if (!p || !p.list || !p.list.isConnected) return;
            const rows = messageRows(p.list);
            const names = wrap._names || (wrap._names = []);
            for (const row of rows) {
                if (isDivider(row)) continue;
                const nodes = messageTextNodes(row);
                const sig = nodes.map(n => n.data).join('');
                if (row.dataset.tcmRq === String(sig.length)) continue; // done already
                let mentionsMe = false;
                // reply tag at the start
                const first = nodes[0];
                const m = first && first.data.match(REPLY_RE);
                if (m && !first.parentElement.querySelector('.tcm-reply-box')) {
                    const rest = first.data.slice(m[0].length);
                    const box = document.createElement('span');
                    box.className = 'tcm-reply-box';
                    box.dataset.n = m[1];
                    box.dataset.s = m[2];
                    box.dataset.raw = m[0].trim();
                    box.title = 'Jump to the message';
                    box.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); jumpTo(wrap, m[1], m[2]); });
                    first.data = rest;                       // Torn's node keeps just the reply text
                    first.parentNode.insertBefore(box, first);
                    if (me && m[1].toLowerCase() === me) mentionsMe = true;
                }
                // @names
                for (const n of messageTextNodes(row)) {
                    let node = n;
                    const re = /(^|[^\w@])@([\w-]{2,20})/;
                    let mm;
                    while (node && (mm = node.data.match(re))) {
                        const at = mm.index + mm[1].length;
                        const tokenNode = node.splitText(at);
                        const after = tokenNode.splitText(mm[2].length + 1);
                        const span = document.createElement('span');
                        span.className = 'tcm-at';
                        if (me && mm[2].toLowerCase() === me) { span.classList.add('tcm-at-me'); mentionsMe = true; }
                        tokenNode.parentNode.insertBefore(span, tokenNode);
                        span.appendChild(tokenNode);         // a new node we made, never Torn's
                        node = after;
                    }
                }
                if (m && me && m[1].toLowerCase() === me) mentionsMe = true;
                row.classList.toggle('tcm-mention-me', mentionsMe && !isSelfRow(row));
                row.dataset.tcmRq = String(messageTextNodes(row).map(x => x.data).join('').length);
                // remember who has talked in this chat (for @ suggestions), newest first
                const who = rowInfo(row).name;
                if (who) {
                    const i = names.findIndex(x => x.toLowerCase() === who.toLowerCase());
                    if (i >= 0) names.splice(i, 1);
                    names.unshift(who);
                    if (names.length > 200) names.length = 200;
                }
            }
        });
    }

    // ----- reply button that appears when you hover a message (mouse) -----
    const replyBtn = document.createElement('button');
    replyBtn.id = 'tcm-replybtn';
    replyBtn.type = 'button';
    replyBtn.hidden = true;
    replyBtn.title = 'Reply to this message';
    replyBtn.textContent = '\u21A9';
    document.body.appendChild(replyBtn);
    function hideReplyBtn() { replyBtn.hidden = true; replyBtn._hit = null; }
    document.addEventListener('mouseover', e => {
        if (e.target === replyBtn) return;
        const hit = rowFromTarget(e.target);
        if (!hit || selecting(hit.wrap) || isDivider(hit.row)) { hideReplyBtn(); return; }
        const rr = hit.row.getBoundingClientRect();
        const lr = hit.wrap._tcmParts.list.getBoundingClientRect();
        const top = Math.max(lr.top + 2, Math.min(rr.top + 2, lr.bottom - 24));
        replyBtn.style.top = top + 'px';
        replyBtn.style.left = (Math.min(rr.right, lr.right) - 28) + 'px';
        replyBtn._hit = hit;
        replyBtn.hidden = false;
    }, { passive: true });
    document.addEventListener('scroll', hideReplyBtn, { capture: true, passive: true });
    replyBtn.addEventListener('mousedown', e => e.preventDefault()); // keep the text box focused
    replyBtn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        const hit = replyBtn._hit;
        hideReplyBtn();
        if (!hit || !hit.row.isConnected) return;
        const info = rowInfo(hit.row);
        startReply(hit.wrap._tcmParts.ta, info.name, info.text);
    });

    // ----- @ suggestions while typing -----
    let atPop = null, atState = null;
    function closeAt() { if (atPop) atPop.remove(); atPop = null; atState = null; }
    function atCandidates(wrap) {
        const me = myName().toLowerCase();
        const seen = new Set();
        const out = [];
        const add = (name, extra) => {
            const k = String(name || '').toLowerCase();
            if (!k || k === me || seen.has(k)) return;
            seen.add(k);
            out.push(Object.assign({ name }, extra));
        };
        (wrap._names || []).forEach(n => add(n, { tag: 'in chat' }));
        (members || []).slice().sort((a, b) => (b.actTs || 0) - (a.actTs || 0)).forEach(m => add(m.name, { act: m.act, tag: 'faction' }));
        return out;
    }
    function atCheck(ta) {
        const wrap = wrapForTa(ta);
        if (!wrap) { closeAt(); return; }
        const pos = ta.selectionStart;
        if (pos !== ta.selectionEnd) { closeAt(); return; }
        const m = ta.value.slice(0, pos).match(/(^|[\s(\[])@([\w-]{0,20})$/);
        if (!m) { closeAt(); return; }
        const q = m[2].toLowerCase();
        const all = atCandidates(wrap);
        const list = all.filter(c => c.name.toLowerCase().startsWith(q))
            .concat(q ? all.filter(c => !c.name.toLowerCase().startsWith(q) && c.name.toLowerCase().includes(q)) : [])
            .slice(0, 8);
        if (!list.length) { closeAt(); return; }
        const keep = atState && atState.ta === ta ? Math.min(atState.idx, list.length - 1) : 0;
        atState = { ta, start: pos - m[2].length - 1, end: pos, list, idx: keep };
        renderAt();
    }
    function renderAt() {
        if (!atPop) {
            atPop = document.createElement('div');
            atPop.id = 'tcm-at';
            document.body.appendChild(atPop);
        }
        atPop.innerHTML = '';
        atState.list.forEach((c, i) => {
            const d = document.createElement('div');
            d.className = 'tcm-at-item' + (i === atState.idx ? ' tcm-on' : '');
            const dot = document.createElement('span');
            dot.className = 'tcm-at-dot' + (c.act ? ' tcm-' + c.act : '');
            const nm = document.createElement('span');
            nm.textContent = c.name;
            const tag = document.createElement('span');
            tag.className = 'tcm-at-tag';
            tag.textContent = c.tag || '';
            d.append(dot, nm, tag);
            d.addEventListener('mousedown', e => { e.preventDefault(); e.stopPropagation(); pickAt(i); });
            d.addEventListener('touchstart', e => { e.stopPropagation(); }, { passive: true });
            d.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); pickAt(i); });
            atPop.appendChild(d);
        });
        const r = atState.ta.getBoundingClientRect();
        atPop.style.left = Math.max(4, Math.min(r.left, innerWidth - 284)) + 'px';
        atPop.style.bottom = Math.max(4, innerHeight - r.top + 4) + 'px';
        atPop.style.top = 'auto';
        const on = atPop.querySelector('.tcm-on');
        if (on) on.scrollIntoView({ block: 'nearest' });
    }
    function pickAt(i) {
        if (!atState) return;
        const { ta, start, end, list } = atState;
        const c = list[i];
        if (!c) return;
        const v = ta.value;
        const ins = '@' + plainName(c.name) + ' ';
        closeAt();
        setTaValue(ta, v.slice(0, start) + ins + v.slice(end).replace(/^\s+/, ''), start + ins.length);
    }
    document.addEventListener('input', e => {
        if (e.target instanceof HTMLTextAreaElement && e.isTrusted !== false) atCheck(e.target);
    }, true);
    document.addEventListener('click', e => {
        if (e.target instanceof HTMLTextAreaElement && atState && e.target === atState.ta) atCheck(e.target);
        else if (atPop && !atPop.contains(e.target)) closeAt();
    }, true);
    document.addEventListener('focusout', e => { if (atState && e.target === atState.ta) setTimeout(() => { if (atState && document.activeElement !== atState.ta) closeAt(); }, 200); }, true);
    // arrows / Enter / Tab / Esc while the list is open (before Torn sends the message)
    window.addEventListener('keydown', e => {
        if (!atState || !atPop || e.target !== atState.ta) return;
        const n = atState.list.length;
        let handled = true;
        if (e.key === 'ArrowDown') atState.idx = (atState.idx + 1) % n;
        else if (e.key === 'ArrowUp') atState.idx = (atState.idx - 1 + n) % n;
        else if ((e.key === 'Enter' && !e.shiftKey) || e.key === 'Tab') { pickAt(atState.idx); }
        else if (e.key === 'Escape') closeAt();
        else handled = false;
        if (!handled) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        if (atState) renderAt();
    }, true);
    window.addEventListener('keyup', e => {
        if (!(e.target instanceof HTMLTextAreaElement) || !/^(ArrowLeft|ArrowRight|Home|End)$/.test(e.key)) return;
        if (wrapForTa(e.target)) atCheck(e.target);
    }, true);

    // --- Resizable chat windows ---
    // Drag the grip in a window's top-left corner (or its top / left edge) to resize it.
    // Each chat remembers its own size. Double-click / double-tap the grip to reset.
    // Skipped when a chat fills the whole screen (phones).
    const RZ_MIN_W = 240, RZ_MIN_H = 260;
    if (!mute.chatSizes || typeof mute.chatSizes !== 'object') mute.chatSizes = {};
    const rzSheet = document.createElement('style');
    rzSheet.id = 'tcm-rz-sizes';
    document.head.appendChild(rzSheet);
    const RZ_GRIP = IS_TOUCH ? 22 : 14;

    addStyle(`
        .tcm-rz-grip {
            position: absolute; top: 0; left: 0; width: ${RZ_GRIP}px; height: ${RZ_GRIP}px; z-index: 30;
            cursor: nwse-resize; touch-action: none; opacity: .5; border-top-left-radius: 4px;
            background: linear-gradient(135deg, #7c5cff 0 42%, transparent 42%);
        }
        .tcm-rz-grip:hover, .tcm-rz-on > .tcm-rz-grip { opacity: 1; }
        .tcm-rz-edge { position: absolute; z-index: 29; touch-action: none; }
        .tcm-rz-edge.tcm-rz-t { top: -3px; left: ${RZ_GRIP}px; right: 30px; height: 6px; cursor: ns-resize; }
        .tcm-rz-edge.tcm-rz-l { left: -3px; top: ${RZ_GRIP}px; bottom: 0; width: 6px; cursor: ew-resize; }
        .tcm-rz-on, .tcm-rz-on * { user-select: none !important; -webkit-user-select: none !important; transition: none !important; }
    `);

    // the outer box of a chat window: Torn gives it an inline width and height
    function chatWindowOf(parts) {
        let el = parts.inputArea;
        for (let i = 0; i < 8 && el && el.id !== 'chatRoot' && el !== document.body; i++, el = el.parentElement) {
            if (el.style && el.style.width && el.style.height && el.contains(parts.list)) return el;
        }
        return null;
    }
    function chatKey(win) {
        const head = win.firstElementChild;
        if (!head) return 'chat';
        const nameEl = head.querySelector('[class*="name"], [class*="title"]');
        const t = ((nameEl || head).textContent || '').replace(/\s+/g, ' ').replace(/\(\d+\)$/, '').trim().slice(0, 40);
        return t || 'chat';
    }
    const rzQuote = k => String(k).replace(/["\\]/g, '\\$&').replace(/[\r\n]/g, ' ');

    function rzRender() {
        let css = '';
        for (const [k, s] of Object.entries(mute.chatSizes)) {
            if (!s || !(s.w > 0) || !(s.h > 0)) continue;
            css += `#chatRoot [data-tcm-rz="${rzQuote(k)}"] { width: ${s.w}px !important; height: ${s.h}px !important; ` +
                   `max-width: calc(100vw - 10px) !important; max-height: calc(100vh - 10px) !important; }\n`;
        }
        rzSheet.textContent = css;
    }
    rzRender();

    function rzStart(e, win, mode) {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation(); // don't let Torn start dragging the window around
        const key = win.dataset.tcmRz;
        const r = win.getBoundingClientRect();
        const sx = e.clientX, sy = e.clientY;
        let moved = false;
        win.classList.add('tcm-rz-on');
        const move = ev => {
            const dx = ev.clientX - sx, dy = ev.clientY - sy;
            if (!moved && Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
            moved = true;
            // windows sit at the bottom-right, so they grow up and to the left
            const w = mode === 't' ? r.width : Math.min(window.innerWidth - 10, Math.max(RZ_MIN_W, r.width - dx));
            const h = mode === 'l' ? r.height : Math.min(window.innerHeight - 10, Math.max(RZ_MIN_H, r.height - dy));
            mute.chatSizes[key] = { w: Math.round(w), h: Math.round(h) };
            rzRender();
            chatLayoutFix();
        };
        const up = () => {
            document.removeEventListener('pointermove', move, true);
            document.removeEventListener('pointerup', up, true);
            document.removeEventListener('pointercancel', up, true);
            win.classList.remove('tcm-rz-on');
            if (moved) storeSet(MUTE_KEY, JSON.stringify(mute));
        };
        document.addEventListener('pointermove', move, true);
        document.addEventListener('pointerup', up, true);
        document.addEventListener('pointercancel', up, true);
    }

    function rzReset(win) {
        delete mute.chatSizes[win.dataset.tcmRz];
        rzRender();
        chatLayoutFix();
        storeSet(MUTE_KEY, JSON.stringify(mute));
        toast('Chat window size reset.');
    }

    function addGrips(win) {
        if (getComputedStyle(win).position === 'static') win.style.position = 'relative';
        const grip = document.createElement('div');
        grip.className = 'tcm-rz-grip';
        grip.title = 'Drag to resize this chat (double-click to reset)';
        const top = document.createElement('div');
        top.className = 'tcm-rz-edge tcm-rz-t';
        const left = document.createElement('div');
        left.className = 'tcm-rz-edge tcm-rz-l';
        let lastTap = 0;
        [[grip, 'c'], [top, 't'], [left, 'l']].forEach(([el, mode]) => {
            el.addEventListener('pointerdown', e => {
                if (mode === 'c' && e.pointerType !== 'mouse') { // double-tap on touch
                    const now = Date.now();
                    if (now - lastTap < 350) { lastTap = 0; e.preventDefault(); rzReset(win); return; }
                    lastTap = now;
                }
                rzStart(e, win, mode);
            });
            ['mousedown', 'touchstart', 'click'].forEach(t => el.addEventListener(t, e => e.stopPropagation(), { passive: t !== 'touchstart' ? false : true }));
        });
        grip.addEventListener('dblclick', e => { e.preventDefault(); e.stopPropagation(); rzReset(win); });
        win.append(grip, top, left);
    }

    // Torn lines chat windows up from the right assuming they're all its own width, so a
    // resized window would sit on top of its neighbours. Shift each window left by however
    // much wider the windows to its right are (or right, if they're narrower).
    function chatLayoutFix() {
        const grids = new Set();
        document.querySelectorAll('#chatRoot [data-tcm-win]').forEach(win => {
            let it = win;
            while (it.parentElement && it.parentElement.id !== 'chatRoot' && getComputedStyle(it.parentElement).display !== 'grid') it = it.parentElement;
            if (it.parentElement && getComputedStyle(it.parentElement).display === 'grid') grids.add(it.parentElement);
        });
        grids.forEach(grid => {
            const items = [...grid.children].filter(c => c.offsetWidth > 0 && getComputedStyle(c).position !== 'fixed').map(item => {
                const m = (item.style.transform || '').match(/translateX\((-?[\d.]+)px\)/);
                const win = item.querySelector('[data-tcm-win]');
                const w = (win || item).offsetWidth;
                const torn = win ? (parseFloat(win.style.width) || w) : w; // the width Torn thinks it is
                return { item, tx: m ? parseFloat(m[1]) : 0, extra: w - torn, full: w >= window.innerWidth - 20 };
            });
            if (items.some(i => i.full)) { items.forEach(i => { if (i.item.style.translate) i.item.style.translate = ''; }); return; }
            items.sort((a, b) => b.tx - a.tx); // rightmost first
            let shift = 0;
            for (const i of items) {
                const want = shift ? `${Math.round(shift)}px 0px` : '';
                if (i.item.style.translate !== want) i.item.style.translate = want;
                shift -= i.extra;
            }
        });
    }

    function resizeScan() {
        for (const wrap of document.querySelectorAll('.tcm-barwrap')) {
            const p = wrap._tcmParts;
            if (!p || !p.list || !p.list.isConnected) continue;
            const win = chatWindowOf(p);
            if (!win) continue;
            const full = win.getBoundingClientRect().width >= window.innerWidth - 20; // phone: chat fills the screen
            const key = chatKey(win);
            if (full) {
                if (win.dataset.tcmRz) delete win.dataset.tcmRz;
                win.querySelectorAll(':scope > .tcm-rz-grip, :scope > .tcm-rz-edge').forEach(g => g.remove());
                continue;
            }
            if (win.dataset.tcmRz !== key) win.dataset.tcmRz = key;
            if (!win.querySelector(':scope > .tcm-rz-grip')) addGrips(win);
        }
    }

    // --- Chat look: purple theme (Settings -> Chat look) ---
    // Styles Torn's chat windows: purple header, dark panel, coloured message bubbles,
    // and a glowing text box. Only touches windows that have our toolbar.
    addStyle(`
        [data-tcm-theme] { border-radius: 9px 9px 0 0; box-shadow: 0 0 0 1px #3d3560, 0 6px 26px rgba(0,0,0,.6); }
        [data-tcm-theme] > :first-child, [data-tcm-theme] > :first-child > button {
            background: linear-gradient(135deg, #3d2f78, #262040) !important; color: #fff !important; border-radius: 9px 9px 0 0;
        }
        [data-tcm-theme] > :first-child * { color: #fff; }
        [data-tcm-theme] > :first-child svg { fill: #cfc6ff; }
        [data-tcm-theme] .tcm-themed-content { background: #1d1a28 !important; }
        [data-tcm-theme] .tcm-msg .tcm-bubble {
            background: #2c2742 !important; color: #ece9fb !important; border: 1px solid #3a3358;
        }
        [data-tcm-theme] .tcm-msg.tcm-msg-self .tcm-bubble {
            background: linear-gradient(135deg, #6a4cff, #3f7cf0) !important; color: #fff !important; border-color: transparent;
        }
        [data-tcm-theme] .tcm-msg a[class*="sender"] { color: #8fb8ff !important; }
        [data-tcm-theme] .tcm-msg.tcm-msg-self a[class*="sender"] { color: #d6ffcc !important; }
        [data-tcm-theme] .tcm-msg a:not([class*="sender"]):not([class*="avatar"]) { color: #c7b9ff !important; }
        [data-tcm-theme] .tcm-msg.tcm-msg-self a:not([class*="sender"]):not([class*="avatar"]) { color: #fff !important; text-decoration: underline; }
        [data-tcm-theme] .tcm-divider:not(:has(a[href*="XID="])), [data-tcm-theme] .tcm-divider:not(:has(a[href*="XID="])) [class*="divider"], [data-tcm-theme] .tcm-divider:not(:has(a[href*="XID="])) [class*="Timestamp"] { color: #8f86b8 !important; background: transparent !important; }
        [data-tcm-theme] [class*="typingIndicator"] { background: #2c2742 !important; color: #b8aee6 !important; }
        [data-tcm-theme] .tcm-themed-input {
            background: #14121c !important; border: 1px solid #4a3f80 !important; border-radius: 9px !important;
            transition: box-shadow .15s, border-color .15s;
        }
        [data-tcm-theme] .tcm-themed-input:focus-within { border-color: #7c5cff !important; box-shadow: 0 0 0 2px rgba(124,92,255,.35); }
        [data-tcm-theme] .tcm-themed-input textarea { color: #eee !important; background: transparent !important; }
        [data-tcm-theme] .tcm-themed-input textarea::placeholder { color: #7d749f; }
        [data-tcm-theme] .tt-chat-filter { border-color: #3a3358 !important; }
        [data-tcm-theme] .tcm-themed-list { scrollbar-width: thin; scrollbar-color: #5a4aa8 transparent; }
        [data-tcm-theme] .tcm-themed-list::-webkit-scrollbar { width: 6px; }
        [data-tcm-theme] .tcm-themed-list::-webkit-scrollbar-thumb { background: #5a4aa8; border-radius: 3px; }
        [data-tcm-theme] .tcm-mention-me .tcm-bubble { box-shadow: inset 3px 0 0 #ffc400; background: #3d3418 !important; }
        [data-tcm-theme] .tcm-mention-me { background: transparent !important; box-shadow: none; }
        .tcm-msg.tcm-selected .tcm-bubble { outline: 2px solid #7c5cff; outline-offset: -2px; }
        /* the chat bar along the bottom (minimised chats and the chat icons) */
        html.tcm-theme-on #chatRoot button[id^="chat_panel_button"],
        html.tcm-theme-on #chatRoot button[id$="_panel_button"],
        html.tcm-theme-on #chatRoot button[id$="_settings_button"] {
            background: linear-gradient(180deg, #3b2f6e, #241e3b) !important; color: #fff !important;
            border: 1px solid #4a3f80 !important; border-bottom: 0 !important; border-radius: 9px 9px 0 0 !important;
            box-shadow: inset 0 1px 0 rgba(255,255,255,.08) !important; transition: background .15s;
        }
        html.tcm-theme-on #chatRoot button[id^="chat_panel_button"]:hover,
        html.tcm-theme-on #chatRoot button[id$="_panel_button"]:hover,
        html.tcm-theme-on #chatRoot button[id$="_settings_button"]:hover {
            background: linear-gradient(180deg, #6a4cff, #3b2f6e) !important;
        }
        html.tcm-theme-on #chatRoot button[id^="chat_panel_button"] span,
        html.tcm-theme-on #chatRoot button[id$="_panel_button"] span { color: #fff !important; }
        html.tcm-theme-on #chatRoot button[id^="chat_panel_button"] svg,
        html.tcm-theme-on #chatRoot button[id$="_panel_button"] svg,
        html.tcm-theme-on #chatRoot button[id$="_settings_button"] svg { filter: brightness(0) invert(1) opacity(.85); }
        html.tcm-theme-on #chatRoot #collapseDmButton { filter: hue-rotate(220deg) saturate(1.4); }
        /* TornTools' always-on "Search:" box (our toolbar has its own Search) */
        html.tcm-hide-ttsearch #chatRoot .tt-chat-filter { display: none !important; }
        /* the green boxes something else draws round message text */
        #chatRoot .tcm-msg [style*="outline"] { outline: none !important; }
        [data-tcm-theme] .tcm-msg.tcm-selected { background: transparent !important; box-shadow: none; }
    `);

    // mark chat windows, their messages and parts so the theme (and replies/copy) can find them
    function winScan() {
        const themed = (mute.chatTheme || 'purple') === 'purple';
        if (document.documentElement.classList.contains('tcm-theme-on') !== themed) document.documentElement.classList.toggle('tcm-theme-on', themed);
        const hideTT = mute.hideTTSearch !== false;
        if (document.documentElement.classList.contains('tcm-hide-ttsearch') !== hideTT) document.documentElement.classList.toggle('tcm-hide-ttsearch', hideTT);
        document.querySelectorAll('.tcm-barwrap').forEach(wrap => {
            const p = wrap._tcmParts;
            if (!p || !p.list || !p.list.isConnected) return;
            const win = chatWindowOf(p);
            if (!win) return;
            const key = chatKey(win);
            if (win.dataset.tcmWin !== key) win.dataset.tcmWin = key;
            if (themed && !win.hasAttribute('data-tcm-theme')) win.setAttribute('data-tcm-theme', '');
            if (!themed && win.hasAttribute('data-tcm-theme')) win.removeAttribute('data-tcm-theme');
            if (p.inputArea && p.inputArea.parentElement) p.inputArea.parentElement.classList.add('tcm-themed-content');
            if (p.inputArea) p.inputArea.classList.add('tcm-themed-input');
            p.list.classList.add('tcm-themed-list');
            p.list.querySelectorAll('[data-tcm-mk]').forEach(el => { // undo marks from older versions
                el.classList.remove('tcm-msg', 'tcm-msg-self', 'tcm-divider'); delete el.dataset.tcmMk;
            });
            const rowsNow = messageRows(p.list);
            const rowSet = new Set(rowsNow);
            // anything marked earlier that isn't a row any more (Torn redrew the list) loses its marks,
            // or a whole block of messages could be styled as a date line (greyed out)
            p.list.querySelectorAll('.tcm-divider, .tcm-msg').forEach(el => {
                if (!rowSet.has(el)) el.classList.remove('tcm-divider', 'tcm-msg', 'tcm-msg-self');
            });
            for (const r of rowsNow) {
                const div = isDivider(r);
                r.classList.toggle('tcm-divider', div);
                r.classList.toggle('tcm-msg', !div);
                r.classList.toggle('tcm-msg-self', !div && isSelfRow(r));
                const vi = r.matches('[class*="virtualItem"]') ? r : r.querySelector('[class*="virtualItem"]');
                const bubble = (vi || r).firstElementChild;
                if (bubble && !div && !bubble.classList.contains('tcm-bubble')) {
                    r.querySelectorAll('.tcm-bubble').forEach(b => b.classList.remove('tcm-bubble'));
                    bubble.classList.add('tcm-bubble');
                }
            }
        });
    }

    // --- Members popup (whole faction) ---
    let membersPop = null, membersAnchor = null, membersFilter = '';

    function toggleMembers(wrap) {
        if (membersPop && membersAnchor === wrap) { closeMembers(); return; }
        closeMembers();
        if (typeof closeEmoji === 'function') closeEmoji();
        if (typeof closeGif === 'function') closeGif();
        membersAnchor = wrap;
        membersPop = document.createElement('div');
        membersPop.id = 'tcm-members';
        membersPop.addEventListener('click', e => e.stopPropagation());
        document.body.appendChild(membersPop);
        renderMembers();
        positionMembers();
        fetchMembers();
        (members || []).forEach(m => queue(m.id));
        wrap.querySelector('.tcm-membersbtn').classList.add('tcm-on');
    }
    function closeMembers() {
        if (membersAnchor) membersAnchor.querySelector('.tcm-membersbtn')?.classList.remove('tcm-on');
        if (membersPop) membersPop.remove();
        membersPop = null;
        membersAnchor = null;
    }
    document.addEventListener('click', e => {
        if (membersPop && !membersPop.contains(e.target) && !(e.target.closest && e.target.closest('.tcm-membersbtn'))) closeMembers();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMembers(); });
    window.addEventListener('resize', () => positionMembers());

    function positionMembers() {
        if (!membersPop || !membersAnchor) return;
        const r = membersAnchor.getBoundingClientRect();
        const w = membersPop.offsetWidth || 320;
        const st = membersPop.style;
        st.left = Math.max(10, Math.min(r.right - w, innerWidth - w - 10)) + 'px';
        if (r.top > innerHeight / 2) { st.top = 'auto'; st.bottom = (innerHeight - r.top + 6) + 'px'; }
        else { st.bottom = 'auto'; st.top = (r.bottom + 6) + 'px'; }
    }

    function renderMembers() {
        if (!membersPop) return;
        const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
        const c = memberCounts();
        const q = membersFilter.trim().toLowerCase();
        const list = (members || []).filter(m => !q || m.name.toLowerCase().includes(q) || m.id === q);
        const groups = ['Online', 'Idle', 'Offline'].map(g => [g, list.filter(m => m.act === g)
            .sort((a, b) => g === 'Offline' ? (b.actTs - a.actTs) || a.name.localeCompare(b.name) : a.name.localeCompare(b.name))]);
        const keepFocus = document.activeElement && document.activeElement.id === 'tcm-mfilter';

        membersPop.innerHTML = `
            <div class="tcm-mh">
                <b>\uD83D\uDC65 Faction${members ? ` \u00B7 ${members.length}` : ''}</b>
                <span class="tcm-mcount"><span class="tcm-chip on">${c.Online} online</span><span class="tcm-chip idle">${c.Idle} idle</span></span>
                <button type="button" id="tcm-mrefresh" title="Refresh">\u27F3</button>
                <button type="button" id="tcm-mclose" title="Close">\u2715</button>
            </div>
            <div class="tcm-mf"><input type="text" id="tcm-mfilter" placeholder="\uD83D\uDD0D Find a member by name or ID" value="${esc(membersFilter)}"></div>
            <div class="tcm-ml">
                ${membersError && !members ? `<div class="tcm-merr">\u26A0 ${esc(membersError)}</div>` : ''}
                ${!members && !membersError ? '<div class="tcm-mempty">Loading members\u2026</div>' : ''}
                ${members && q && !list.length ? '<div class="tcm-mempty">No one matches that.</div>' : ''}
                ${groups.filter(([, ms]) => ms.length).map(([g, ms]) => `
                    <div class="tcm-mg ${g}"><i></i>${g}<span>${ms.length}</span></div>
                    ${ms.map(m => {
                        const muted = !!findMuted(m.id, m.name);
                        const bad = m.state && m.state !== 'Okay';
                        const statusText = bad ? (m.desc || m.state)
                            : g === 'Offline' ? (m.actRel ? `Last seen ${m.actRel}` : 'Offline')
                            : g === 'Idle' ? `Idle${m.actRel ? ' \u00B7 ' + m.actRel : ''}${m.position ? ' \u00B7 ' + m.position : ''}`
                            : (m.position || 'Online');
                        let hue = 0;
                        for (const ch of String(m.name)) hue = (hue * 31 + ch.charCodeAt(0)) % 360;
                        const initial = (String(m.name).replace(/[^A-Za-z0-9]/g, '')[0] || '?').toUpperCase();
                        return `<div class="tcm-mr ${g}">
                            <span class="tcm-av" style="--c:hsl(${hue},55%,42%)">${esc(initial)}<span class="tcm-dot ${g}" title="${g}${m.actRel ? ' \u00B7 ' + esc(m.actRel) : ''}"></span></span>
                            <div class="tcm-mi">
                                <div class="tcm-mn"><a href="/profiles.php?XID=${m.id}" title="${esc(m.position)} \u00B7 Level ${esc(m.level ?? '?')}">${esc(m.name)}</a><span class="ffs-chat-badge" data-ffs-id="${m.id}"></span></div>
                                <div class="tcm-ms ${bad ? esc(m.state) : ''}" title="${esc(m.desc || statusText)}">${esc(statusText)}</div>
                            </div>
                            <button type="button" class="tcm-mm${muted ? ' tcm-muted' : ''}" data-id="${m.id}" data-name="${esc(m.name)}" title="${muted ? 'Muted in chat: click to unmute' : 'Mute in chat'}">\uD83D\uDD07</button>
                        </div>`;
                    }).join('')}`).join('')}
            </div>`;

        membersPop.querySelectorAll('.ffs-chat-badge').forEach(b => fillBadge(b, getCached(b.dataset.ffsId)));
        membersPop.querySelector('#tcm-mclose').addEventListener('click', closeMembers);
        membersPop.querySelector('#tcm-mrefresh').addEventListener('click', () => fetchMembers(true));
        const filter = membersPop.querySelector('#tcm-mfilter');
        filter.addEventListener('keydown', e => e.stopPropagation());
        filter.addEventListener('input', () => { membersFilter = filter.value; renderMembers(); });
        if (keepFocus) { filter.focus(); filter.setSelectionRange(filter.value.length, filter.value.length); }
        membersPop.querySelectorAll('.tcm-mm').forEach(b => b.addEventListener('click', () => {
            toggleMute(b.dataset.id, b.dataset.name);
            renderMembers();
        }));
        (members || []).forEach(m => queue(m.id));
        positionMembers();
    }

    // refresh the member list once a minute while a chat box is open and the tab is visible
    setInterval(() => {
        if (document.visibilityState === 'visible' && document.querySelector('.tcm-barwrap')) fetchMembers();
    }, 15 * 1000);

    // =====================================================================
    // ---------- Emoji keyboard (\uD83D\uDE00 on the chat bar) ----------
    // Android-style: every Unicode emoji (EMOJI_GROUPS at the bottom), category
    // tabs, recently used, search and skin tones. Tapping an emoji types it into
    // that chat's box at the cursor; it never sends anything.
    // =====================================================================
    const SKIN_TONES = ['', '\u{1F3FB}', '\u{1F3FC}', '\u{1F3FD}', '\u{1F3FE}', '\u{1F3FF}'];
    const TONE_SAMPLE = '\u270B';
    const MAX_RECENT = 32;
    let emojiPop = null, emojiAnchor = null, emojiIndex = null;

    // put the skin tone after the first character (e.g. \uD83C\uDFC3\u200D\u2642\uFE0F -> \uD83C\uDFC3\uD83C\uDFFD\u200D\u2642\uFE0F)
    function withTone(e, toneOk) {
        const tone = SKIN_TONES[mute.skinTone || 0];
        if (!tone || !toneOk) return e;
        const chars = Array.from(e);
        let rest = chars.slice(1);
        if (rest[0] === '\uFE0F') rest = rest.slice(1);
        return chars[0] + tone + rest.join('');
    }

    function emojiSearchIndex() {
        if (emojiIndex) return emojiIndex;
        emojiIndex = [];
        for (const g of EMOJI_GROUPS) for (const [e, name, kw, t] of g.emojis) emojiIndex.push({ e, t, text: (name + ' ' + kw).toLowerCase() });
        return emojiIndex;
    }

    // Insert into Torn's (React) chat box at the saved cursor position
    function insertAtCursor(ta, text) {
        if (!ta || !ta.isConnected) { toast('Open the chat box first.'); return; }
        const useCursor = ta.dataset.tcmCursor === '1';
        const start = useCursor ? (ta.selectionStart ?? ta.value.length) : ta.value.length;
        const end = useCursor ? (ta.selectionEnd ?? ta.value.length) : ta.value.length;
        const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
        setter.call(ta, ta.value.slice(0, start) + text + ta.value.slice(end));
        ta.dispatchEvent(new Event('input', { bubbles: true }));
        const pos = start + text.length;
        try { ta.setSelectionRange(pos, pos); } catch { /* not focusable yet */ }
    }

    function addRecent(e) {
        mute.emojiRecent = [e, ...(mute.emojiRecent || []).filter(x => x !== e)].slice(0, MAX_RECENT);
        storeSet(MUTE_KEY, JSON.stringify(mute));
    }

    addStyle(`
        #tcm-emoji {
            position: fixed; z-index: 999999; width: 352px; max-width: calc(100vw - 16px); height: 380px; max-height: 60vh;
            display: flex; flex-direction: column; background: #222; color: #ddd; border: 1px solid #444; border-radius: 10px;
            box-shadow: 0 4px 16px rgba(0,0,0,.55); font: 12px Inter, "Segoe UI Variable Text", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", Arial, sans-serif; overflow: hidden;
        }
        #tcm-emoji .tcm-eh { display: flex; gap: 6px; padding: 8px 8px 6px; align-items: center; }
        #tcm-emoji .tcm-eh input {
            flex: 1; min-width: 0; padding: 6px 8px; border: 1px solid #555; border-radius: 16px;
            background: #111; color: #eee; font: 13px Inter, "Segoe UI Variable Text", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", Arial, sans-serif;
        }
        #tcm-emoji .tcm-ebtn { background: none; border: none; cursor: pointer; font-size: 18px; padding: 2px 4px; line-height: 1; color: #bbb; }
        #tcm-emoji .tcm-tones { display: none; gap: 2px; padding: 0 8px 6px; }
        #tcm-emoji .tcm-tones.open { display: flex; }
        #tcm-emoji .tcm-tones button { background: #2c2c2c; border: 1px solid #444; border-radius: 6px; font-size: 20px; padding: 2px 6px; cursor: pointer; }
        #tcm-emoji .tcm-tones button.sel { border-color: #6aa84f; background: #24361f; }
        #tcm-emoji .tcm-etabs { display: flex; border-bottom: 1px solid #333; padding: 0 4px; }
        #tcm-emoji .tcm-etabs button {
            flex: 1; background: none; border: none; border-bottom: 2px solid transparent; cursor: pointer;
            font-size: 17px; padding: 5px 0 4px; opacity: .55; filter: grayscale(.6);
        }
        #tcm-emoji .tcm-etabs button.sel { opacity: 1; filter: none; border-bottom-color: #6aa84f; }
        #tcm-emoji .tcm-ebody { flex: 1; overflow-y: auto; padding: 2px 6px 8px; overscroll-behavior: contain; }
        #tcm-emoji .tcm-esec { color: #999; font-size: 11px; padding: 8px 4px 4px; }
        #tcm-emoji .tcm-egrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(38px, 1fr)); }
        #tcm-emoji .tcm-e {
            font: 24px/38px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", "Twemoji Mozilla", sans-serif;
            text-align: center; cursor: pointer; border-radius: 6px; user-select: none; -webkit-user-select: none;
        }
        #tcm-emoji .tcm-e:hover { background: #333; }
        #tcm-emoji .tcm-enone { padding: 16px; color: #888; text-align: center; }
    `);

    function buildEmojiPop() {
        const pop = document.createElement('div');
        pop.id = 'tcm-emoji';
        pop.innerHTML = `
            <div class="tcm-eh">
                <input type="text" placeholder="Search emoji" autocomplete="off">
                <button type="button" class="tcm-ebtn tcm-tonebtn" title="Skin tone"></button>
                <button type="button" class="tcm-ebtn tcm-eclose" title="Close">\u2715</button>
            </div>
            <div class="tcm-tones">${SKIN_TONES.map((_, i) => `<button type="button" data-tone="${i}"></button>`).join('')}</div>
            <div class="tcm-etabs">
                <button type="button" data-sec="recent" title="Recently used">\uD83D\uDD58</button>
                ${EMOJI_GROUPS.map((g, i) => `<button type="button" data-sec="g${i}" title="${g.name}">${g.icon}</button>`).join('')}
            </div>
            <div class="tcm-ebody">
                <div class="tcm-eresults" hidden></div>
                <div class="tcm-eall">
                    <div class="tcm-esec" data-sec="recent">Recently used</div><div class="tcm-egrid tcm-erecent"></div>
                    ${EMOJI_GROUPS.map((g, gi) => `<div class="tcm-esec" data-sec="g${gi}">${g.name}</div><div class="tcm-egrid">${
                        g.emojis.map(([e, name, , t]) => `<span class="tcm-e" data-e="${e}" data-t="${t}" title="${name}">${e}</span>`).join('')}</div>`).join('')}
                </div>
            </div>`;

        const body = pop.querySelector('.tcm-ebody');
        const search = pop.querySelector('.tcm-eh input');
        const results = pop.querySelector('.tcm-eresults');
        const all = pop.querySelector('.tcm-eall');

        pop.addEventListener('click', e => {
            e.stopPropagation();
            const em = e.target.closest('.tcm-e');
            if (em) {
                const out = em.dataset.raw ? em.dataset.e : withTone(em.dataset.e, em.dataset.t === '1');
                insertAtCursor(emojiAnchor && emojiAnchor._tcmParts && emojiAnchor._tcmParts.ta, out);
                addRecent(out);
                renderRecent();
                return;
            }
            const tab = e.target.closest('.tcm-etabs button');
            if (tab) {
                if (search.value) { search.value = ''; runSearch(); }
                const sec = all.querySelector(`.tcm-esec[data-sec="${tab.dataset.sec}"]`);
                if (sec) body.scrollTop = sec.offsetTop - body.offsetTop - 2;
                return;
            }
            if (e.target.closest('.tcm-tonebtn')) { pop.querySelector('.tcm-tones').classList.toggle('open'); return; }
            const toneBtn = e.target.closest('.tcm-tones button');
            if (toneBtn) {
                mute.skinTone = Number(toneBtn.dataset.tone);
                storeSet(MUTE_KEY, JSON.stringify(mute));
                applyTones();
                pop.querySelector('.tcm-tones').classList.remove('open');
                return;
            }
            if (e.target.closest('.tcm-eclose')) closeEmoji();
        });

        // highlight the tab of the section you're scrolled to
        body.addEventListener('scroll', () => {
            if (!all.hidden) {
                let current = 'recent';
                for (const sec of all.querySelectorAll('.tcm-esec')) {
                    if (sec.offsetTop - body.offsetTop - body.scrollTop <= 8) current = sec.dataset.sec; else break;
                }
                pop.querySelectorAll('.tcm-etabs button').forEach(b => b.classList.toggle('sel', b.dataset.sec === current));
            }
        }, { passive: true });

        function runSearch() {
            const q = search.value.trim().toLowerCase();
            all.hidden = !!q;
            results.hidden = !q;
            if (!q) return;
            const words = q.split(/\s+/);
            const hits = emojiSearchIndex().filter(x => words.every(w => x.text.includes(w))).slice(0, 240);
            results.innerHTML = hits.length
                ? `<div class="tcm-esec">Results</div><div class="tcm-egrid">${hits.map(x =>
                    `<span class="tcm-e" data-e="${x.e}" data-t="${x.t}" title="${x.text.split(' ').slice(0, 6).join(' ')}">${withTone(x.e, x.t === 1)}</span>`).join('')}</div>`
                : '<div class="tcm-enone">No emoji found</div>';
            body.scrollTop = 0;
        }
        search.addEventListener('input', runSearch);
        search.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') closeEmoji(); });

        pop._renderRecent = () => {
            const r = mute.emojiRecent || [];
            pop.querySelector('.tcm-erecent').innerHTML = r.length
                ? r.map(e => `<span class="tcm-e" data-e="${e}" data-raw="1">${e}</span>`).join('')
                : '<div class="tcm-enone" style="grid-column:1/-1;padding:6px">Emojis you use show up here</div>';
        };
        pop._applyTones = () => {
            pop.querySelector('.tcm-tonebtn').textContent = withTone(TONE_SAMPLE, true);
            pop.querySelectorAll('.tcm-tones button').forEach((b, i) => {
                b.textContent = TONE_SAMPLE + SKIN_TONES[i];
                b.classList.toggle('sel', i === (mute.skinTone || 0));
            });
            pop.querySelectorAll('.tcm-e[data-t="1"]:not([data-raw])').forEach(el => { el.textContent = withTone(el.dataset.e, true); });
        };
        return pop;
    }
    const renderRecent = () => emojiPop && emojiPop._renderRecent();
    const applyTones = () => emojiPop && emojiPop._applyTones();

    function toggleEmoji(wrap) {
        if (emojiPop && emojiPop.isConnected && emojiAnchor === wrap) { closeEmoji(); return; }
        closeMembers();
        if (!emojiPop) emojiPop = buildEmojiPop();   // built once, reused
        emojiAnchor = wrap;
        document.body.appendChild(emojiPop);
        renderRecent();
        applyTones();
        const body = emojiPop.querySelector('.tcm-ebody');
        const hasRecent = (mute.emojiRecent || []).length > 0;
        const first = emojiPop.querySelector(`.tcm-esec[data-sec="${hasRecent ? 'recent' : 'g0'}"]`);
        body.scrollTop = first ? first.offsetTop - body.offsetTop - 2 : 0;
        body.dispatchEvent(new Event('scroll'));
        positionEmoji();
        wrap.querySelector('.tcm-emojibtn').classList.add('tcm-on');
        if (!IS_TOUCH) emojiPop.querySelector('.tcm-eh input').focus({ preventScroll: true });
    }
    function closeEmoji() {
        if (emojiAnchor) emojiAnchor.querySelector('.tcm-emojibtn')?.classList.remove('tcm-on');
        if (emojiPop) {
            emojiPop.querySelector('.tcm-tones').classList.remove('open');
            const s = emojiPop.querySelector('.tcm-eh input');
            if (s.value) { s.value = ''; s.dispatchEvent(new Event('input')); }
            emojiPop.remove();
        }
        emojiAnchor = null;
    }
    function positionEmoji() {
        if (!emojiPop || !emojiAnchor || !emojiPop.isConnected) return;
        const r = emojiAnchor.getBoundingClientRect();
        // open above the chat box (not over it) so you can see what you're typing
        const input = emojiAnchor._tcmParts && emojiAnchor._tcmParts.inputArea;
        const above = input && input.isConnected ? Math.min(input.getBoundingClientRect().top, r.top) : r.top;
        const w = emojiPop.offsetWidth || 352, h = emojiPop.offsetHeight || 380;
        const st = emojiPop.style;
        st.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px';
        st.top = Math.max(8, r.top > innerHeight / 2 ? above - h - 6 : Math.min(r.bottom + 6, innerHeight - h - 8)) + 'px';
    }
    document.addEventListener('click', e => {
        if (emojiPop && emojiPop.isConnected && !emojiPop.contains(e.target) &&
            !(e.target.closest && (e.target.closest('.tcm-emojibtn') || e.target.closest('textarea')))) closeEmoji();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeEmoji(); });
    window.addEventListener('resize', () => positionEmoji());

    // =====================================================================
    // ---------- GIF picker (GIF on the chat bar) + GIFs shown in chat ----------
    // Search GIPHY with your own free API key (saved only in this browser).
    // Picking a GIF puts its link in the chat box; it never sends anything.
    // "Show GIFs in chat" plays GIF links inline (only for people with a script like this).
    // =====================================================================
    const GIPHY_API = 'https://api.giphy.com/v1/gifs';
    const GIF_PAGE = 24;
    const MAX_GIF_RECENT = 30;
    const GIF_CHIPS = ['Trending', 'Recent', 'lol', 'yes', 'no', 'wow', 'gg', 'fight', 'money', 'dance', 'facepalm', 'thank you', 'bye', 'love', 'angry', 'sad', 'hello'];
    const gifQueryCache = {};     // "q|offset|rating" -> { items, total } (memory only, saves your hourly limit)
    let gifPop = null, gifAnchor = null, gifState = null, gifSearchTimer = null, gifReq = 0;

    // Built-in key so GIFs work for everyone who installs the script. Anyone can
    // override it with their own key in the GIF \u2699 settings.
    // Built-in keys (_BraD_). Add more inside the brackets, each in quotes, separated by commas:
    //   ['firstKey', 'secondKey', 'thirdKey']
    // Each user starts on a random key to spread searches out; if a key hits GIPHY's
    // hourly limit (or stops working) the script moves on to the next one by itself.
    const DEFAULT_GIPHY_KEYS = [
        'jLgwCR6QsDgo4GflYbOAG221tLsfoOpu',
        '7XBdUKkrPQ1SleTV1rIW0dsLl8D3HRWa',
        'irfviBvPstgUldPlVRvrhzmTCLu9DYYa',
    ].filter(Boolean);
    const KEY_REST_LIMIT_MS = 60 * 60 * 1000;        // hit the hourly limit: rest 1 hour
    const KEY_REST_INVALID_MS = 24 * 60 * 60 * 1000; // rejected as invalid: rest 1 day
    const gifKeyStart = Math.floor(Math.random() * Math.max(1, DEFAULT_GIPHY_KEYS.length));
    const ownGifKey = () => (mute.giphyKey || '').trim();
    const hasGifKey = () => !!ownGifKey() || DEFAULT_GIPHY_KEYS.length > 0;

    // keys to try, in order: your own first (if set), then the built-in ones from a random start
    function gifKeyOrder() {
        const rest = mute.gifKeyRest || {};
        const now = Date.now();
        const rotated = DEFAULT_GIPHY_KEYS.map((_, i) => DEFAULT_GIPHY_KEYS[(gifKeyStart + i) % DEFAULT_GIPHY_KEYS.length]);
        return [...new Set([ownGifKey(), ...rotated].filter(Boolean))].filter(k => !(rest[k] > now));
    }
    function restGifKey(key, ms) {
        const now = Date.now();
        const rest = mute.gifKeyRest || {};
        for (const k of Object.keys(rest)) if (rest[k] <= now) delete rest[k]; // tidy old entries
        rest[key] = now + ms;
        mute.gifKeyRest = rest;
        storeSet(MUTE_KEY, JSON.stringify(mute));
    }
    const gifDirectUrl = id => `https://i.giphy.com/${id}.gif`;

    function normGif(g) {
        const im = g.images || {};
        const prev = im.fixed_width || im.fixed_width_downsampled || im.downsized || im.original || {};
        return {
            id: g.id,
            title: g.title || '',
            url: gifDirectUrl(g.id),
            preview: prev.webp || prev.url,
            w: Number(prev.width) || 200,
            h: Number(prev.height) || 150,
        };
    }

    async function giphyFetch(q, offset) {
        const rating = mute.gifRating || 'pg-13';
        const cacheKey = `${q}|${offset}|${rating}`;
        if (gifQueryCache[cacheKey]) return gifQueryCache[cacheKey];
        const keys = gifKeyOrder();
        if (!keys.length) throw new Error('All GIF keys have reached GIPHY\'s hourly limit. Try again a bit later, or add your own free key in \u2699 settings.');
        let r = null, d = null, sawInvalid = false;
        for (const k of keys) {
            const key = encodeURIComponent(k);
            const url = q
                ? `${GIPHY_API}/search?api_key=${key}&q=${encodeURIComponent(q)}&limit=${GIF_PAGE}&offset=${offset}&rating=${rating}&lang=en&bundle=messaging_non_clips`
                : `${GIPHY_API}/trending?api_key=${key}&limit=${GIF_PAGE}&offset=${offset}&rating=${rating}&bundle=messaging_non_clips`;
            r = await httpGet(url);
            d = null;
            try { d = JSON.parse(r.responseText); } catch { /* not JSON */ }
            if (r.status === 429) { restGifKey(k, KEY_REST_LIMIT_MS); continue; }                          // limit: next key
            if (r.status === 401 || r.status === 403) { sawInvalid = true; restGifKey(k, KEY_REST_INVALID_MS); continue; } // bad key: next key
            break;
        }
        if (r.status === 401 || r.status === 403 || (r.status === 429 && sawInvalid))
            throw new Error(ownGifKey() && !DEFAULT_GIPHY_KEYS.length ? 'GIPHY says your API key is invalid. Check it in \u2699 settings.' : 'GIPHY rejected the GIF keys. Try again later, or add your own free key in \u2699 settings.');
        if (r.status === 429) throw new Error('All GIF keys have reached GIPHY\'s hourly limit. Try again a bit later, or add your own free key in \u2699 settings.');
        if (!d || !Array.isArray(d.data)) throw new Error((d && d.meta && d.meta.msg) || `GIPHY error ${r.status}`);
        const res = { items: d.data.map(normGif).filter(g => g.preview), total: (d.pagination && d.pagination.total_count) || d.data.length };
        gifQueryCache[cacheKey] = res;
        return res;
    }

    addStyle(`
        .tcm-bb.tcm-gifbtn { font-weight: bold; letter-spacing: .5px; font-size: 11px; padding: 0 7px; }
        #tcm-gif {
            position: fixed; z-index: 999999; width: 372px; max-width: calc(100vw - 16px); height: 440px; max-height: 64vh;
            display: flex; flex-direction: column; overflow: hidden;
            background: rgba(28,28,30,.97); color: #e8e8e8; border: 1px solid rgba(255,255,255,.08); border-radius: 14px;
            box-shadow: 0 10px 30px rgba(0,0,0,.55); font: 12px/1.4 Inter, "Segoe UI Variable Text", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", Arial, sans-serif;
            backdrop-filter: blur(8px);
        }
        #tcm-gif .tcm-gh { display: flex; gap: 6px; align-items: center; padding: 10px 10px 6px; }
        #tcm-gif .tcm-gsearch { flex: 1; position: relative; min-width: 0; }
        #tcm-gif .tcm-gsearch input {
            width: 100%; box-sizing: border-box; padding: 8px 12px 8px 32px; border-radius: 20px;
            border: 1px solid rgba(255,255,255,.12); background: rgba(255,255,255,.06); color: #fff; font-size: 13px; outline: none;
            transition: border-color .15s, background .15s;
        }
        #tcm-gif .tcm-gsearch input:focus { border-color: #7c5cff; background: rgba(255,255,255,.09); }
        #tcm-gif .tcm-gsearch::before { content: "\uD83D\uDD0D"; position: absolute; left: 11px; top: 50%; transform: translateY(-50%); font-size: 12px; opacity: .6; }
        #tcm-gif .tcm-gicon { background: none; border: none; color: #aaa; cursor: pointer; font-size: 16px; padding: 4px 6px; border-radius: 8px; line-height: 1; }
        #tcm-gif .tcm-gicon:hover, #tcm-gif .tcm-gicon.on { background: rgba(255,255,255,.08); color: #fff; }
        #tcm-gif .tcm-gchips { display: flex; gap: 6px; overflow-x: auto; padding: 2px 10px 8px; scrollbar-width: none; }
        #tcm-gif .tcm-gchips::-webkit-scrollbar { display: none; }
        #tcm-gif .tcm-chip {
            flex: none; padding: 4px 11px; border-radius: 14px; border: 1px solid rgba(255,255,255,.1);
            background: rgba(255,255,255,.05); color: #ccc; cursor: pointer; font-size: 12px; white-space: nowrap;
            transition: background .15s, color .15s;
        }
        #tcm-gif .tcm-chip:hover { background: rgba(255,255,255,.1); color: #fff; }
        #tcm-gif .tcm-chip.on { background: linear-gradient(135deg, #7c5cff, #00c2ff); border-color: transparent; color: #fff; }
        #tcm-gif .tcm-gbody { flex: 1; overflow-y: auto; padding: 0 10px 10px; overscroll-behavior: contain; }
        #tcm-gif .tcm-ggrid { columns: 2; column-gap: 6px; }
        #tcm-gif .tcm-gitem {
            display: block; width: 100%; margin: 0 0 6px; border-radius: 8px; overflow: hidden; cursor: pointer; break-inside: avoid;
            background: linear-gradient(90deg, #2a2a2e 25%, #34343a 50%, #2a2a2e 75%); background-size: 200% 100%;
            animation: tcm-shimmer 1.2s infinite linear; position: relative;
        }
        #tcm-gif .tcm-gitem img { display: block; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity .2s, transform .15s; }
        #tcm-gif .tcm-gitem img.ld { opacity: 1; }
        #tcm-gif .tcm-gitem.ld { animation: none; background: #222; }
        #tcm-gif .tcm-gitem:hover img { transform: scale(1.03); }
        #tcm-gif .tcm-gitem:focus-visible { outline: 2px solid #7c5cff; }
        @keyframes tcm-shimmer { from { background-position: 200% 0; } to { background-position: -200% 0; } }
        #tcm-gif .tcm-gmsg { padding: 24px 12px; text-align: center; color: #999; }
        #tcm-gif .tcm-gmsg.err { color: #ff8a80; }
        #tcm-gif .tcm-gfoot {
            display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; border-top: 1px solid rgba(255,255,255,.06);
            color: #888; font-size: 10px; letter-spacing: .3px;
        }
        #tcm-gif .tcm-gfoot b { color: #ddd; letter-spacing: 1px; }
        #tcm-gif .tcm-gset { padding: 4px 14px 12px; overflow-y: auto; flex: 1; }
        #tcm-gif .tcm-gset h4 { margin: 10px 0 6px; font-size: 12px; color: #fff; }
        #tcm-gif .tcm-gset label { display: flex; align-items: center; gap: 8px; margin: 7px 0; cursor: pointer; }
        #tcm-gif .tcm-gset input[type=checkbox] { accent-color: #7c5cff; width: 15px; height: 15px; }
        #tcm-gif .tcm-gset input[type=password], #tcm-gif .tcm-gset select, #tcm-gif .tcm-gsetup input {
            width: 100%; box-sizing: border-box; padding: 7px 10px; border-radius: 8px; border: 1px solid rgba(255,255,255,.14);
            background: rgba(255,255,255,.06); color: #fff; font-size: 12px;
        }
        #tcm-gif .tcm-gset select option { background: #222; }
        #tcm-gif .tcm-gbtn {
            margin-top: 8px; padding: 7px 14px; border: none; border-radius: 8px; cursor: pointer; color: #fff; font-weight: 600;
            background: linear-gradient(135deg, #7c5cff, #00c2ff);
        }
        #tcm-gif .tcm-ghint { color: #888; font-size: 11px; margin-top: 4px; }
        #tcm-gif .tcm-gsetup { padding: 22px 18px; text-align: center; }
        #tcm-gif .tcm-gsetup .big { font-size: 28px; }
        #tcm-gif .tcm-gsetup a { color: #8ab4ff; }
        #tcm-gif .tcm-gsetup input { margin-top: 12px; }

        .tcm-chatgif { display: block; margin: 4px 0 2px; max-width: min(220px, 100%); max-height: 180px; border-radius: 8px; cursor: pointer; }
        .tcm-chatgif.tcm-noclick { cursor: default; }
        .tcm-giflink-hidden { display: none !important; }
        .tcm-imgfail { font-size: 11px; opacity: .7; color: #e0b44c; cursor: help; }
    `);

    function buildGifPop() {
        const pop = document.createElement('div');
        pop.id = 'tcm-gif';
        pop.innerHTML = `
            <div class="tcm-gh">
                <div class="tcm-gsearch"><input type="text" placeholder="Search GIPHY" autocomplete="off"></div>
                <button type="button" class="tcm-gicon tcm-gsetbtn" title="GIF settings">\u2699</button>
                <button type="button" class="tcm-gicon tcm-gclose" title="Close">\u2715</button>
            </div>
            <div class="tcm-gchips">${GIF_CHIPS.map(c => `<button type="button" class="tcm-chip" data-chip="${c}">${c === 'Trending' ? '\uD83D\uDD25 Trending' : c === 'Recent' ? '\uD83D\uDD58 Recent' : c}</button>`).join('')}</div>
            <div class="tcm-gbody"></div>
            <div class="tcm-gset" hidden></div>
            <div class="tcm-gfoot"><span>Tap a GIF to add it to your message</span><span>Powered by <b>GIPHY</b></span></div>`;

        const search = pop.querySelector('.tcm-gsearch input');
        const body = pop.querySelector('.tcm-gbody');

        pop.addEventListener('click', e => {
            e.stopPropagation();
            const item = e.target.closest('.tcm-gitem');
            if (item) { pickGif(JSON.parse(item.dataset.gif)); return; }
            const chip = e.target.closest('.tcm-chip');
            if (chip) {
                const c = chip.dataset.chip;
                search.value = (c === 'Trending' || c === 'Recent') ? '' : c;
                openGifView(c === 'Recent' ? 'recent' : 'search', search.value);
                return;
            }
            if (e.target.closest('.tcm-gsetbtn')) { toggleGifSettings(); return; }
            if (e.target.closest('.tcm-gclose')) closeGif();
        });
        search.addEventListener('input', () => {
            clearTimeout(gifSearchTimer);
            gifSearchTimer = setTimeout(() => openGifView('search', search.value.trim()), 400); // wait for you to stop typing
        });
        search.addEventListener('keydown', e => {
            e.stopPropagation();
            if (e.key === 'Escape') closeGif();
            if (e.key === 'Enter') { clearTimeout(gifSearchTimer); openGifView('search', search.value.trim()); }
        });
        body.addEventListener('scroll', () => {
            if (body.scrollTop + body.clientHeight > body.scrollHeight - 300) loadMoreGifs();
        }, { passive: true });
        return pop;
    }

    function setChip(name) {
        gifPop.querySelectorAll('.tcm-chip').forEach(c => c.classList.toggle('on', c.dataset.chip.toLowerCase() === (name || '').toLowerCase()));
    }

    function gifItemHtml(g) {
        const data = JSON.stringify(g).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
        return `<div class="tcm-gitem" tabindex="0" style="aspect-ratio:${g.w}/${g.h}" data-gif="${data}" title="${(g.title || '').replace(/"/g, '&quot;')}">
            <img loading="lazy" decoding="async" referrerpolicy="no-referrer" src="${g.preview}" alt=""></div>`;
    }

    function appendGifs(items) {
        const grid = gifPop.querySelector('.tcm-ggrid');
        if (!grid) return;
        grid.insertAdjacentHTML('beforeend', items.map(gifItemHtml).join(''));
        grid.querySelectorAll('img:not([data-w])').forEach(img => {
            img.dataset.w = '1';
            const done = () => { img.classList.add('ld'); img.parentElement.classList.add('ld'); };
            if (img.complete && img.naturalWidth) done(); else img.addEventListener('load', done, { once: true });
        });
    }

    function showGifSetup(body) {
        body.innerHTML = `
            <div class="tcm-gsetup">
                <div class="big">\uD83C\uDF9E\uFE0F</div>
                <p><b>Add your free GIPHY key</b></p>
                <p class="tcm-ghint">Create an app at <a href="https://developers.giphy.com/dashboard/" target="_blank" rel="noopener">developers.giphy.com</a>
                and paste its API key here. It's saved only in this browser.</p>
                <input type="password" class="tcm-gkey" placeholder="GIPHY API key" autocomplete="off">
                <button type="button" class="tcm-gbtn tcm-gkeysave">Save key</button>
            </div>`;
        const inp = body.querySelector('.tcm-gkey');
        inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') body.querySelector('.tcm-gkeysave').click(); });
        body.querySelector('.tcm-gkeysave').addEventListener('click', e => {
            e.stopPropagation();
            if (!inp.value.trim()) return;
            mute.giphyKey = inp.value.trim();
            storeSet(MUTE_KEY, JSON.stringify(mute));
            toast('GIPHY key saved.');
            openGifView('search', '');
        });
    }

    async function openGifView(mode, q) {
        if (!gifPop) return;
        const body = gifPop.querySelector('.tcm-gbody');
        gifPop.querySelector('.tcm-gset').hidden = true;
        gifPop.querySelector('.tcm-gsetbtn').classList.remove('on');
        body.hidden = false;
        body.scrollTop = 0;
        if (mode === 'recent') {
            setChip('Recent');
            gifState = { mode, q: '', offset: 0, done: true };
            const rec = mute.gifRecent || [];
            body.innerHTML = rec.length ? '<div class="tcm-ggrid"></div>' : '<div class="tcm-gmsg">GIFs you send show up here</div>';
            if (rec.length) appendGifs(rec);
            return;
        }
        setChip(q ? (GIF_CHIPS.find(c => c.toLowerCase() === q.toLowerCase()) || '') : 'Trending');
        if (!hasGifKey()) { showGifSetup(body); return; }
        gifState = { mode: 'search', q, offset: 0, done: false, loading: false };
        body.innerHTML = '<div class="tcm-ggrid"></div>';
        // skeletons while loading
        body.querySelector('.tcm-ggrid').innerHTML = Array.from({ length: 8 }, (_, i) =>
            `<div class="tcm-gitem tcm-skel" style="aspect-ratio:${[1.3, 0.8, 1, 1.5, 0.9, 1.2, 1.1, 0.75][i]}"></div>`).join('');
        await loadMoreGifs(true);
    }

    async function loadMoreGifs(first) {
        if (!gifState || gifState.mode !== 'search' || gifState.done || gifState.loading) return;
        gifState.loading = true;
        const my = ++gifReq;
        const body = gifPop.querySelector('.tcm-gbody');
        try {
            const res = await giphyFetch(gifState.q, gifState.offset);
            if (my !== gifReq || !gifPop.isConnected) return; // a newer search replaced this one
            if (first) body.querySelector('.tcm-ggrid').innerHTML = '';
            if (first && !res.items.length) { body.innerHTML = `<div class="tcm-gmsg">No GIFs found for \u201C${gifState.q.replace(/</g, '&lt;')}\u201D</div>`; gifState.done = true; return; }
            appendGifs(res.items);
            gifState.offset += GIF_PAGE;
            if (gifState.offset >= res.total || res.items.length < GIF_PAGE) gifState.done = true;
        } catch (e) {
            if (my !== gifReq) return;
            const msg = (e && e.message) || 'Couldn\'t reach GIPHY';
            if (first) body.innerHTML = `<div class="tcm-gmsg err">\u26A0 ${msg.replace(/</g, '&lt;')}</div>`;
            else toast(msg);
            gifState.done = true;
        } finally {
            if (my === gifReq && gifState) gifState.loading = false;
        }
    }

    function pickGif(g) {
        const ta = gifAnchor && gifAnchor._tcmParts && gifAnchor._tcmParts.ta;
        if (!ta || !ta.isConnected) { toast('Open the chat box first.'); return; }
        const before = ta.dataset.tcmCursor === '1' ? ta.value.slice(0, ta.selectionStart ?? ta.value.length) : ta.value;
        insertAtCursor(ta, (before && !/\s$/.test(before) ? ' ' : '') + g.url + ' ');
        mute.gifRecent = [g, ...(mute.gifRecent || []).filter(x => x.id !== g.id)].slice(0, MAX_GIF_RECENT);
        storeSet(MUTE_KEY, JSON.stringify(mute));
        closeGif();
        toast('GIF added. Press Enter to send.');
    }

    function toggleGifSettings() {
        const set = gifPop.querySelector('.tcm-gset');
        const body = gifPop.querySelector('.tcm-gbody');
        const open = set.hidden;
        set.hidden = !open;
        body.hidden = open;
        gifPop.querySelector('.tcm-gsetbtn').classList.toggle('on', open);
        if (!open) return;
        set.innerHTML = `
            <h4>Chat</h4>
            <label><input type="checkbox" data-opt="gifShowInChat" ${mute.gifShowInChat !== false ? 'checked' : ''}> Show GIFs in chat</label>
            <label><input type="checkbox" data-opt="gifHideLink" ${mute.gifHideLink !== false ? 'checked' : ''}> Hide link text under GIFs</label>
            <label><input type="checkbox" data-opt="gifSuppressClick" ${mute.gifSuppressClick ? 'checked' : ''}> Suppress GIF clicking (don't open on click)</label>
            <h4>Search</h4>
            <select class="tcm-grating">
                ${[['g', 'G: everyone'], ['pg', 'PG'], ['pg-13', 'PG-13 (default)'], ['r', 'R']].map(([v, l]) =>
                    `<option value="${v}" ${(mute.gifRating || 'pg-13') === v ? 'selected' : ''}>Content rating: ${l}</option>`).join('')}
            </select>
            <h4>GIPHY API key (optional)</h4>
            <input type="password" class="tcm-gkey" placeholder="${DEFAULT_GIPHY_KEYS.length ? 'Using the built-in key' : 'GIPHY API key'}" value="${(mute.giphyKey || '').replace(/"/g, '&quot;')}" autocomplete="off">
            <button type="button" class="tcm-gbtn tcm-gkeysave">Save key</button>
            <div class="tcm-ghint">${DEFAULT_GIPHY_KEYS.length ? 'GIFs work with the script\'s built-in key. Add your own free key from developers.giphy.com if searches stop working (shared keys can hit GIPHY\'s hourly limit). Leave empty to use the built-in key.' : 'Free keys allow about 100 searches an hour.'} Results are remembered while the page is open to save searches.</div>
            <button type="button" class="tcm-gbtn tcm-gclear" style="background:#3a3a3e">Clear recent GIFs</button>`;
        set.querySelectorAll('input[type=checkbox]').forEach(cb => cb.addEventListener('change', () => {
            mute[cb.dataset.opt] = cb.checked;
            storeSet(MUTE_KEY, JSON.stringify(mute));
            chatGifRefresh();
        }));
        set.querySelector('.tcm-grating').addEventListener('change', e => {
            mute.gifRating = e.target.value;
            storeSet(MUTE_KEY, JSON.stringify(mute));
        });
        const key = set.querySelector('.tcm-gkey');
        key.addEventListener('keydown', e => e.stopPropagation());
        set.querySelector('.tcm-gkeysave').addEventListener('click', () => {
            mute.giphyKey = key.value.trim();
            if (mute.gifKeyRest) delete mute.gifKeyRest[mute.giphyKey];
            storeSet(MUTE_KEY, JSON.stringify(mute));
            Object.keys(gifQueryCache).forEach(k => delete gifQueryCache[k]);
            toast('GIPHY key saved.');
        });
        set.querySelector('.tcm-gclear').addEventListener('click', () => {
            mute.gifRecent = [];
            storeSet(MUTE_KEY, JSON.stringify(mute));
            toast('Recent GIFs cleared.');
        });
    }

    function toggleGif(wrap) {
        if (gifPop && gifPop.isConnected && gifAnchor === wrap) { closeGif(); return; }
        closeMembers();
        closeEmoji();
        if (!gifPop) gifPop = buildGifPop();
        gifAnchor = wrap;
        document.body.appendChild(gifPop);
        positionGif();
        wrap.querySelector('.tcm-gifbtn').classList.add('tcm-on');
        const search = gifPop.querySelector('.tcm-gsearch input');
        if (!gifState) openGifView('search', '');
        if (!IS_TOUCH) search.focus({ preventScroll: true });
    }
    function closeGif() {
        if (gifAnchor) gifAnchor.querySelector('.tcm-gifbtn')?.classList.remove('tcm-on');
        if (gifPop) gifPop.remove();
        gifAnchor = null;
    }
    function positionGif() {
        if (!gifPop || !gifAnchor || !gifPop.isConnected) return;
        const r = gifAnchor.getBoundingClientRect();
        const input = gifAnchor._tcmParts && gifAnchor._tcmParts.inputArea;
        const above = input && input.isConnected ? Math.min(input.getBoundingClientRect().top, r.top) : r.top;
        const w = gifPop.offsetWidth || 372, h = gifPop.offsetHeight || 440;
        gifPop.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px';
        gifPop.style.top = Math.max(8, r.top > innerHeight / 2 ? above - h - 6 : Math.min(r.bottom + 6, innerHeight - h - 8)) + 'px';
    }
    document.addEventListener('click', e => {
        if (gifPop && gifPop.isConnected && !gifPop.contains(e.target) &&
            !(e.target.closest && (e.target.closest('.tcm-gifbtn') || e.target.closest('textarea')))) closeGif();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeGif(); });
    window.addEventListener('resize', () => positionGif());

    // ----- Show GIFs in chat: GIF links in chat messages play inline -----
    // GIPHY (i.giphy.com, media.giphy.com, giphy.com/gifs/...), Tenor (media links, short
    // .gif links and tenor.com/view/... pages), Klipy and Imgur .gif links.
    function gifUrlFrom(href) {
        if (!href) return null;
        let m = href.match(/^https?:\/\/(?:i\.giphy\.com\/(?:media\/)?|media\d*\.giphy\.com\/media\/(?:v1\.[^/]+\/)?)([A-Za-z0-9]+)(?:\/[^?#\s]*)?(?:\.(?:gif|webp))?/i);
        if (m) return gifDirectUrl(m[1]);
        m = href.match(/^https?:\/\/(?:www\.)?giphy\.com\/(?:gifs|stickers)\/(?:[^/?#]*-)?([A-Za-z0-9]+)(?:[/?#]|$)/i);
        if (m) return gifDirectUrl(m[1]);
        if (/^https?:\/\/(?:media\d*\.tenor\.com|c\.tenor\.com|static\.klipy\.com|[a-z0-9.-]*klipy\.com|i\.imgur\.com)\/[^\s?#]+\.(?:gif|webp)(?:[?#]\S*)?$/i.test(href)) return href;
        // shared screenshots: Pasteboard (link -> its picture on gcdnb.pbrd.co); older ImgBB and Catbox links too
        m = href.match(/^https?:\/\/(?:www\.)?pasteboard\.co\/([A-Za-z0-9_-]+\.(?:png|jpe?g|gif|webp|apng|tiff?))(?:[?#]\S*)?$/i);
        if (m) return 'https://gcdnb.pbrd.co/images/' + m[1];
        if (/^https?:\/\/[a-z0-9.-]*pbrd\.co\/images\/[^\s?#]+\.(?:png|jpe?g|gif|webp)(?:[?#]\S*)?$/i.test(href)) return href.replace(/^http:/i, 'https:');
        if (/^https:\/\/i\.ibb\.co\/[A-Za-z0-9]+\/[^\s?#]+\.(?:png|jpe?g|gif|webp)$/i.test(href)) return href;
        if (/^https:\/\/files\.catbox\.moe\/[A-Za-z0-9]+\.(?:png|jpe?g|gif|webp)$/i.test(href)) return href;
        // Tenor short links like https://tenor.com/bXyZ1.gif point straight at the image
        if (/^https?:\/\/(?:www\.)?tenor\.com\/[A-Za-z0-9]+\.gif$/i.test(href)) return href;
        return null;
    }

    // Tenor page links (tenor.com/view/...-1234567890) aren't images. Tenor's API has
    // shut down, so the script reads the page once to find its GIF image, and remembers it.
    const TENOR_PAGE_RE = /^https?:\/\/(?:www\.)?tenor\.com\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?view\/[^\s?#]*?-(\d{6,})(?:[?#]\S*)?$/i;
    const TENOR_CACHE_KEY = 'tcm_tenor_cache';
    const TENOR_CACHE_MAX = 300;
    let tenorCache = {};
    try { tenorCache = JSON.parse(storeGet(TENOR_CACHE_KEY, '{}')) || {}; } catch { tenorCache = {}; }
    const tenorInFlight = {};

    function resolveTenor(url, id) {
        if (Object.prototype.hasOwnProperty.call(tenorCache, id)) return Promise.resolve(tenorCache[id]);
        if (tenorInFlight[id]) return tenorInFlight[id];
        return (tenorInFlight[id] = httpGet(url).then(r => {
            if (r.status !== 200) return null;          // try again next time
            const html = r.responseText || '';
            const og = html.match(/<meta[^>]+property=["']og:image["'][^>]*content=["']([^"']+)["']/i) ||
                       html.match(/<meta[^>]+content=["']([^"']+)["'][^>]*property=["']og:image["']/i);
            let src = og && /\.(?:gif|webp)(?:[?#]|$)/i.test(og[1]) ? og[1] : null;
            if (!src) {
                const m = html.match(/https:\/\/(?:media\d*|c)\.tenor\.com\/[A-Za-z0-9_\-\/.]+?\.gif/i);
                src = m ? m[0] : null;
            }
            src = src ? src.replace(/&amp;/g, '&') : null;
            tenorCache[id] = src;                         // null = page has no GIF (don't ask again)
            const ids = Object.keys(tenorCache);
            if (ids.length > TENOR_CACHE_MAX) ids.slice(0, ids.length - TENOR_CACHE_MAX).forEach(k => delete tenorCache[k]);
            storeSet(TENOR_CACHE_KEY, JSON.stringify(tenorCache));
            return src;
        }).catch(() => null).finally(() => { delete tenorInFlight[id]; }));
    }

    function makeChatGif(src, openUrl, extraClass) {
        const img = document.createElement('img');
        img.className = 'tcm-chatgif' + (extraClass ? ' ' + extraClass : '') + (mute.gifSuppressClick ? ' tcm-noclick' : '');
        img.src = src;
        img.loading = 'lazy';
        img.referrerPolicy = 'no-referrer';
        img.alt = 'GIF';
        img.addEventListener('click', e => {
            e.preventDefault();
            e.stopPropagation();
            if (!mute.gifSuppressClick) window.open(openUrl, '_blank', 'noopener');
        });
        return img;
    }

    function addGifAfterLink(a, src, openUrl) {
        if (!a.isConnected || mute.gifShowInChat === false) return;
        if (a.nextElementSibling && a.nextElementSibling.classList.contains('tcm-chatgif')) return;
        const img = makeChatGif(src, openUrl || a.href);
        img.addEventListener('error', () => {
            // the picture couldn't be loaded (blocked or removed): keep the link and say so
            img.remove();
            a.classList.remove('tcm-giflink-hidden');
            if (!(a.nextElementSibling && a.nextElementSibling.classList.contains('tcm-imgfail'))) {
                const note = document.createElement('span');
                note.className = 'tcm-imgfail';
                note.textContent = ' \u26A0 image couldn\'t load';
                note.title = 'The image at this link could not be loaded here (it may be blocked on this network, or removed). Tap the link to open it.';
                a.insertAdjacentElement('afterend', note);
            }
        }, { once: true });
        a.insertAdjacentElement('afterend', img);
        if (mute.gifHideLink !== false) a.classList.add('tcm-giflink-hidden');
    }

    // Torn may send chat links through its own redirect/safety link, so check every way
    // the real address can show up: where the link goes, a ?url= inside it, and its text.
    function linkCandidates(a) {
        const out = [];
        const add = u => { if (u && typeof u === 'string' && /^https?:\/\//i.test(u.trim()) && !out.includes(u.trim())) out.push(u.trim()); };
        add(a.href);
        try {
            const u = new URL(a.href, location.href);
            for (const k of ['url', 'link', 'u', 'target', 'to', 'redirect', 'goto']) {
                const v = u.searchParams.get(k);
                if (v) add(decodeURIComponent(v));
            }
        } catch { /* not a normal link */ }
        add((a.textContent || '').replace(/\u2026$/, '').trim());
        add(a.getAttribute('title'));
        return out;
    }

    function chatGifScan() {
        if (mute.gifShowInChat === false) return;
        document.querySelectorAll('#chatRoot a[href]:not([data-tcm-gif]), [id^="chat"] a[href]:not([data-tcm-gif])').forEach(a => {
            a.dataset.tcmGif = '-';
            if (a.closest('#tcm-gif, #tcm-emoji, #tcm-members, #tcm-panel') || isInNotes(a)) return;
            for (const url of linkCandidates(a)) {
                const tenor = url.match(TENOR_PAGE_RE);
                if (tenor) {
                    a.dataset.tcmGif = '1';
                    resolveTenor(url, tenor[1]).then(src => { if (src) addGifAfterLink(a, src, url); });
                    return;
                }
                const src = gifUrlFrom(url);
                if (src) {
                    a.dataset.tcmGif = '1';
                    addGifAfterLink(a, src, url);
                    return;
                }
            }
        });
    }

    function chatGifRefresh() {
        document.querySelectorAll('.tcm-chatgif, .tcm-gifslot, .tcm-imgfail').forEach(el => el.remove());
        gifTextReset();
        document.querySelectorAll('[data-tcm-gif]').forEach(a => { delete a.dataset.tcmGif; a.classList.remove('tcm-giflink-hidden'); });
        chatGifScan();
        chatGifTextScan();
    }

    // If Torn shows a link as plain text (not a clickable link), still show the GIF after it.
    let gifTextSeen = new WeakSet();
    function gifTextReset() { gifTextSeen = new WeakSet(); }
    const GIF_TEXT_RE = /https?:\/\/[^\s<>"']+/g;
    function chatGifTextScan() {
        if (mute.gifShowInChat === false) return;
        document.querySelectorAll('.tcm-barwrap').forEach(wrap => {
            const list = wrap._tcmParts && wrap._tcmParts.list;
            if (!list || !list.isConnected) return;
            const walker = document.createTreeWalker(list, NodeFilter.SHOW_TEXT);
            for (let n = walker.nextNode(); n; n = walker.nextNode()) {
                if (gifTextSeen.has(n)) continue;
                gifTextSeen.add(n);
                const t = n.nodeValue;
                if (!t || (t.indexOf('giphy') < 0 && t.indexOf('tenor') < 0 && t.indexOf('catbox') < 0 && t.indexOf('ibb.co') < 0 && t.indexOf('pasteboard') < 0 && t.indexOf('pbrd') < 0 && t.indexOf('.gif') < 0 && t.indexOf('.webp') < 0)) continue;
                if (n.parentElement && n.parentElement.closest('a, .tcm-barwrap')) continue;
                let after = n;
                for (const raw of t.match(GIF_TEXT_RE) || []) {
                    const url = raw.replace(/[.,!?)]+$/, '');
                    const tenor = url.match(TENOR_PAGE_RE);
                    const src = tenor ? null : gifUrlFrom(url);
                    if (!tenor && !src) continue;
                    // keep the spot now; fill it when a Tenor page has been read
                    const slot = document.createElement('span');
                    slot.className = 'tcm-gifslot';
                    after.parentNode.insertBefore(slot, after.nextSibling);
                    after = slot;
                    const fill = s => {
                        if (!s || !slot.isConnected) { slot.remove(); return; }
                        const img = makeChatGif(s, url, 'tcm-giftext');
                        img.addEventListener('error', () => img.remove(), { once: true });
                        slot.replaceWith(img);
                    };
                    if (tenor) resolveTenor(url, tenor[1]).then(fill); else fill(src);
                }
            }
        });
    }

    // =====================================================================
    // ---------- Screenshots: paste or pick an image, upload to Pasteboard ----------
    // Ctrl+V an image in the chat box, or tap the camera next to Torn's send button.
    // A preview asks before uploading; the Pasteboard link goes into the chat box (never
    // sent for you). Same upload Pasteboard's own site uses: POST the image as "file" to
    // pasteboard.co/api/upload; the reply's fileName gives pasteboard.co/<fileName>, and the
    // picture itself is at gcdnb.pbrd.co/images/<fileName>.
    // Torn PDA can only send text in its requests, not image files, so uploading is
    // turned off there (Pasteboard pictures still show in chat).
    // =====================================================================
    const PASTEBOARD_UPLOAD = 'https://pasteboard.co/api/upload';
    const SHOT_MAX_BYTES = 5 * 1024 * 1024; // Pasteboard takes images up to 5 MB
    let shotPop = null;
    const inTornPDA = () => isPDA || (typeof GM_info !== 'undefined' && GM_info && /pda/i.test(String(GM_info.scriptHandler || '')));
    const canUploadScreenshots = () => !inTornPDA() &&
        (typeof GM_xmlhttpRequest === 'function' || (typeof GM !== 'undefined' && GM && typeof GM.xmlHttpRequest === 'function'));

    // POST a form with the image file. Needs the userscript manager's request function,
    // because Pasteboard doesn't accept uploads made directly from other websites' pages.
    function httpPostForm(url, form) {
        if (typeof GM_xmlhttpRequest === 'function') {
            return new Promise((resolve, reject) => GM_xmlhttpRequest({
                method: 'POST', url, data: form,
                onload: r => resolve({ status: r.status, responseText: r.responseText }),
                onerror: reject, ontimeout: reject, timeout: 90000,
            }));
        }
        if (typeof GM !== 'undefined' && GM && typeof GM.xmlHttpRequest === 'function') {
            return new Promise((resolve, reject) => GM.xmlHttpRequest({
                method: 'POST', url, data: form,
                onload: r => resolve({ status: r.status, responseText: r.responseText }),
                onerror: reject, ontimeout: reject, timeout: 90000,
            }));
        }
        return Promise.reject(new Error('no request function'));
    }

    async function uploadScreenshot(file) {
        const form = new FormData();
        const ext = (file.type.split('/')[1] || 'png').replace('jpeg', 'jpg').replace(/[^a-z0-9]/gi, '');
        form.append('file', file, file.name && /\.\w+$/.test(file.name) ? file.name : 'screenshot.' + ext);
        let r;
        try { r = await httpPostForm(PASTEBOARD_UPLOAD, form); }
        catch { throw new Error('Couldn\'t reach Pasteboard. Check your connection and try again.'); }
        let d = null;
        try { d = JSON.parse(r.responseText || ''); } catch { /* not JSON */ }
        const name = d && (d.fileName || (typeof d.url === 'string' && d.url.replace(/^.*\//, '')));
        if (r.status === 200 && name && /^[A-Za-z0-9_-]+\.\w+$/.test(name)) return 'https://pasteboard.co/' + name;
        const msg = (d && (d.error || d.message)) ||
            (r.responseText || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140) || 'empty reply';
        if (r.status === 413) throw new Error('Pasteboard: that image is too big (5 MB max).');
        if (r.status === 429) throw new Error('Pasteboard: too many uploads right now. Wait a minute and try again.');
        throw new Error('Pasteboard: ' + msg + ' (' + (r.status || 'no response') + ')');
    }

    addStyle(`
        .tcm-shotbtn {
            display: inline-flex; align-items: center; justify-content: center; flex: none;
            width: 28px; height: 28px; margin: 0 2px; padding: 0; border: none; border-radius: 6px;
            background: transparent; color: #aaa; cursor: pointer; font-size: 16px; line-height: 1; vertical-align: middle;
            font-family: "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif;
        }
        .tcm-shotbtn:hover { background: rgba(255,255,255,.08); }
        .tcm-shotbtn.busy { opacity: .5; cursor: progress; animation: tcm-pulse 1s infinite; }
        @keyframes tcm-pulse { 50% { opacity: .25; } }
        #tcm-shot {
            position: fixed; z-index: 1000000; width: 300px; max-width: calc(100vw - 16px);
            background: rgba(28,28,30,.98); color: #e8e8e8; border: 1px solid rgba(255,255,255,.08); border-radius: 14px;
            box-shadow: 0 10px 30px rgba(0,0,0,.55); font: 12px/1.4 Inter, "Segoe UI Variable Text", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", Arial, sans-serif;
            padding: 12px; box-sizing: border-box;
        }
        #tcm-shot .tcm-sh { display: flex; align-items: center; margin-bottom: 8px; }
        #tcm-shot .tcm-sh b { flex: 1; font-size: 13px; color: #fff; }
        #tcm-shot .tcm-sh button { background: none; border: none; color: #aaa; cursor: pointer; font-size: 14px; }
        #tcm-shot .tcm-simg { display: block; width: 100%; height: 170px; object-fit: contain; border-radius: 8px; background: #111; }
        #tcm-shot .tcm-sinfo { color: #999; font-size: 11px; margin: 8px 0 10px; }
        #tcm-shot .tcm-srow { display: flex; gap: 8px; justify-content: flex-end; }
        #tcm-shot .tcm-sbtn { padding: 7px 14px; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; color: #fff; background: #3a3a3e; }
        #tcm-shot .tcm-sbtn.go { background: linear-gradient(135deg, #7c5cff, #00c2ff); }
        #tcm-shot .tcm-sbtn:disabled { opacity: .6; cursor: progress; }
        #tcm-shot .tcm-serr { color: #ff8a80; font-size: 11px; margin-top: 8px; }
        #tcm-shot .tcm-sexp { display: flex; align-items: center; justify-content: space-between; gap: 8px; color: #bbb; font-size: 12px; margin: -2px 0 10px; }
        #tcm-shot .tcm-sexp select {
            padding: 5px 8px; border-radius: 8px; border: 1px solid rgba(255,255,255,.14); background: rgba(255,255,255,.06); color: #fff; font-size: 12px;
        }
        #tcm-shot .tcm-sexp select option { background: #222; }
    `);

    function closeShot() {
        if (shotPop) {
            const img = shotPop.querySelector('.tcm-simg');
            if (img && img.src.startsWith('blob:')) URL.revokeObjectURL(img.src);
            shotPop.remove();
        }
        shotPop = null;
    }

    // Preview + confirm, then upload and put the link in this chat's box
    function previewShot(file, ta, anchorEl) {
        if (!file || !/^image\//.test(file.type)) { toast('That isn\'t an image.'); return; }
        if (file.size > SHOT_MAX_BYTES) { toast('That image is too big (Pasteboard takes up to 5 MB).'); return; }
        closeShot();
        closeEmoji();
        if (typeof closeGif === 'function') closeGif();
        shotPop = document.createElement('div');
        shotPop.id = 'tcm-shot';
        const kb = Math.max(1, Math.round(file.size / 1024));
        shotPop.innerHTML = `
            <div class="tcm-sh"><b>\uD83D\uDCF7 Share screenshot</b><button type="button" class="tcm-sx" title="Cancel">\u2715</button></div>
            <img class="tcm-simg" alt="">
            <div class="tcm-sinfo">${kb >= 1024 ? (kb / 1024).toFixed(1) + ' MB' : kb + ' KB'} \u00B7 Uploads to pasteboard.co. Anyone with the link can see it.</div>
            <div class="tcm-srow">
                <button type="button" class="tcm-sbtn tcm-scancel">Cancel</button>
                <button type="button" class="tcm-sbtn go tcm-sgo">Upload & add link</button>
            </div>`;
        shotPop.querySelector('.tcm-simg').src = URL.createObjectURL(file);
        shotPop.addEventListener('click', e => e.stopPropagation());
        shotPop.querySelector('.tcm-sx').addEventListener('click', closeShot);
        shotPop.querySelector('.tcm-scancel').addEventListener('click', closeShot);
        const go = shotPop.querySelector('.tcm-sgo');
        go.addEventListener('click', async () => {
            go.disabled = true;
            go.textContent = 'Uploading\u2026';
            shotPop.querySelector('.tcm-serr')?.remove();
            const btns = document.querySelectorAll('.tcm-shotbtn');
            btns.forEach(b => b.classList.add('busy'));
            try {
                const url = await uploadScreenshot(file);
                const before = ta.dataset.tcmCursor === '1' ? ta.value.slice(0, ta.selectionStart ?? ta.value.length) : ta.value;
                insertAtCursor(ta, (before && !/\s$/.test(before) ? ' ' : '') + url + ' ');
                closeShot();
                toast('Screenshot added. Press Enter to send.');
            } catch (e) {
                go.disabled = false;
                go.textContent = 'Try again';
                const err = document.createElement('div');
                err.className = 'tcm-serr';
                err.textContent = '\u26A0 ' + ((e && e.message) || 'Upload failed.');
                if (shotPop) shotPop.appendChild(err);
            } finally {
                btns.forEach(b => b.classList.remove('busy'));
            }
        });
        document.body.appendChild(shotPop);
        // above the chat box, always fully on screen
        const place = () => {
            if (!shotPop) return;
            const ref = (anchorEl && anchorEl.isConnected ? anchorEl : ta).getBoundingClientRect();
            const w = shotPop.offsetWidth, h = shotPop.offsetHeight;
            shotPop.style.left = Math.max(8, Math.min(ref.right - w, innerWidth - w - 8)) + 'px';
            const top = ref.top > innerHeight / 2 ? ref.top - h - 8 : ref.bottom + 8;
            shotPop.style.top = Math.max(8, Math.min(top, innerHeight - h - 8)) + 'px';
        };
        place();
        shotPop.querySelector('.tcm-simg').addEventListener('load', place, { once: true });
        new MutationObserver(place).observe(shotPop, { childList: true, subtree: true }); // e.g. an error line appears
    }
    document.addEventListener('click', e => { if (shotPop && !shotPop.contains(e.target)) closeShot(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeShot(); });

    // Ctrl+V / paste an image straight into the chat box
    function onChatPaste(e, ta) {
        if (!canUploadScreenshots()) return; // let the paste happen normally
        const items = (e.clipboardData && e.clipboardData.items) || [];
        for (const it of items) {
            if (it.kind === 'file' && /^image\//.test(it.type)) {
                const file = it.getAsFile();
                if (!file) continue;
                e.preventDefault();
                previewShot(file, ta, ta);
                return;
            }
        }
    }

    // \uD83D\uDCF7 button: paste from the clipboard if it holds an image, otherwise pick a file
    async function shotButtonClick(ta, btn) {
        if (navigator.clipboard && typeof navigator.clipboard.read === 'function') {
            try {
                for (const item of await navigator.clipboard.read()) {
                    const type = item.types.find(t => /^image\//.test(t));
                    if (type) {
                        const blob = await item.getType(type);
                        previewShot(new File([blob], 'screenshot.' + (type.split('/')[1] || 'png'), { type }), ta, btn);
                        return;
                    }
                }
            } catch { /* no permission or nothing to read: fall back to choosing a file */ }
        }
        const pick = document.createElement('input');
        pick.type = 'file';
        pick.accept = 'image/*';
        pick.style.display = 'none';
        pick.addEventListener('change', () => { if (pick.files[0]) previewShot(pick.files[0], ta, btn); pick.remove(); });
        document.body.appendChild(pick);
        pick.click();
    }

    // Put \uD83D\uDCF7 just before Torn's send button (the right-most button in the input area)
    function ensureShotButton(parts) {
        if (!canUploadScreenshots()) return;
        const area = parts.inputArea;
        if (!area || !area.isConnected || area.querySelector('.tcm-shotbtn')) return;
        const ta = parts.ta;
        const ctrls = [...area.querySelectorAll('button, [role="button"], a')]
            .filter(el => !el.closest('.tcm-barwrap') && !el.contains(ta) && el.offsetParent !== null);
        const send = ctrls.sort((x, y) => y.getBoundingClientRect().right - x.getBoundingClientRect().right)[0];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tcm-shotbtn';
        btn.title = 'Share a screenshot (or paste one with Ctrl+V)';
        btn.textContent = '\uD83D\uDCF7';
        btn.addEventListener('click', e => {
            e.preventDefault();
            e.stopPropagation();
            shotButtonClick(ta, btn);
        });
        if (send && send.parentElement) send.parentElement.insertBefore(btn, send);
        else ta.insertAdjacentElement('afterend', btn);
    }

    // Emoji list: Unicode Emoji 17.0, grouped like Android. Each entry is
    // [emoji, name, extra search words, supports skin tone (1/0)].
    // Data from unicode-emoji-json and emojilib (MIT License, see the notice at the top).
    const EMOJI_GROUPS = [
        { icon: '\uD83D\uDE00', name: 'Smileys & emotion', emojis: [
            ['\uD83D\uDE00', 'grinning face', 'smile happy joy :d grin smiley', 0],
            ['\uD83D\uDE03', 'grinning face with big eyes', 'happy joy haha :d :) smile', 0],
            ['\uD83D\uDE04', 'grinning face with smiling eyes', 'happy joy funny haha laugh like', 0],
            ['\uD83D\uDE01', 'beaming face with smiling eyes', 'happy smile joy kawaii eye grin', 0],
            ['\uD83D\uDE06', 'grinning squinting face', 'happy joy lol satisfied haha glad', 0],
            ['\uD83D\uDE05', 'grinning face with sweat', 'hot happy laugh smile relief cold', 0],
            ['\uD83E\uDD23', 'rolling on the floor laughing', 'face lol haha rofl laugh rotfl', 0],
            ['\uD83D\uDE02', 'face with tears of joy', 'cry weep happy happytears haha crying', 0],
            ['\uD83D\uDE42', 'slightly smiling face', 'smile fine happy this', 0],
            ['\uD83D\uDE43', 'upside-down face', 'upside down face flipped silly smile sarcasm', 0],
            ['\uD83E\uDEE0', 'melting face', 'hot heat disappear dissolve dread liquid', 0],
            ['\uD83D\uDE09', 'winking face', 'happy mischievous secret ;) smile eye', 0],
            ['\uD83D\uDE0A', 'smiling face with smiling eyes', 'smile happy flushed crush embarrassed shy', 0],
            ['\uD83D\uDE07', 'smiling face with halo', 'angel heaven innocent fairy fantasy smile', 0],
            ['\uD83E\uDD70', 'smiling face with hearts', 'love like affection valentines infatuation crush', 0],
            ['\uD83D\uDE0D', 'smiling face with heart-eyes', 'smiling face with heart eyes love like affection valentines infatuation', 0],
            ['\uD83E\uDD29', 'star-struck', 'star struck face smile starry eyes grinning', 0],
            ['\uD83D\uDE18', 'face blowing a kiss', 'love like affection valentines infatuation blow', 0],
            ['\uD83D\uDE17', 'kissing face', 'love like 3 valentines infatuation kiss', 0],
            ['\u263A\uFE0F', 'smiling face', 'blush massage happiness happy outlined pleased', 0],
            ['\uD83D\uDE1A', 'kissing face with closed eyes', 'love like affection valentines infatuation kiss', 0],
            ['\uD83D\uDE19', 'kissing face with smiling eyes', 'affection valentines infatuation kiss eye kissy', 0],
            ['\uD83E\uDD72', 'smiling face with tear', 'sad cry pretend grateful happy proud', 0],
            ['\uD83D\uDE0B', 'face savoring food', 'happy joy tongue smile silly yummy', 0],
            ['\uD83D\uDE1B', 'face with tongue', 'prank childish playful mischievous smile cheeky', 0],
            ['\uD83D\uDE1C', 'winking face with tongue', 'prank childish playful mischievous smile wink', 0],
            ['\uD83E\uDD2A', 'zany face', 'goofy crazy excited eye eyes grinning', 0],
            ['\uD83D\uDE1D', 'squinting face with tongue', 'prank playful mischievous smile closed eye', 0],
            ['\uD83E\uDD11', 'money-mouth face', 'money mouth face rich dollar eyes sign', 0],
            ['\uD83E\uDD17', 'smiling face with open hands', 'hugging face smile hug hugs', 0],
            ['\uD83E\uDD2D', 'face with hand over mouth', 'whoops shock surprise blushing covering eyes', 0],
            ['\uD83E\uDEE2', 'face with open eyes and hand over mouth', 'silence secret shock surprise amazement awe', 0],
            ['\uD83E\uDEE3', 'face with peeking eye', 'scared frightening embarrassing shy captivated peep', 0],
            ['\uD83E\uDD2B', 'shushing face', 'quiet shhh closed covering finger hush', 0],
            ['\uD83E\uDD14', 'thinking face', 'hmmm think consider chin shade thinker', 0],
            ['\uD83E\uDEE1', 'saluting face', 'respect salute ok sunny troops yes', 0],
            ['\uD83E\uDD10', 'zipper-mouth face', 'zipper mouth face sealed secret hush lips silence', 0],
            ['\uD83E\uDD28', 'face with raised eyebrow', 'distrust scepticism disapproval disbelief surprise suspicious', 0],
            ['\uD83D\uDE10', 'neutral face', 'indifference meh :| deadpan faced mouth', 0],
            ['\uD83D\uDE11', 'expressionless face', 'indifferent - - meh deadpan inexpressive mouth', 0],
            ['\uD83D\uDE36', 'face without mouth', 'blank mouthless mute no quiet silence', 0],
            ['\uD83E\uDEE5', 'dotted line face', 'invisible lonely isolation depression depressed disappear', 0],
            ['\uD83D\uDE36\u200D\uD83C\uDF2B\uFE0F', 'face in clouds', 'shower steam dream absentminded brain fog', 0],
            ['\uD83D\uDE0F', 'smirking face', 'smile mean prank smug sarcasm flirting', 0],
            ['\uD83D\uDE12', 'unamused face', 'indifference bored straight face serious sarcasm unimpressed', 0],
            ['\uD83D\uDE44', 'face with rolling eyes', 'eyeroll frustrated eye roll', 0],
            ['\uD83D\uDE2C', 'grimacing face', 'grimace teeth awkward eek nervous', 0],
            ['\uD83D\uDE2E\u200D\uD83D\uDCA8', 'face exhaling', 'relieve relief tired sigh exhale gasp', 0],
            ['\uD83E\uDD25', 'lying face', 'lie pinocchio liar long nose', 0],
            ['\uD83E\uDEE8', 'shaking face', 'dizzy shock blurry earthquake', 0],
            ['\uD83D\uDE42\u200D\u2194\uFE0F', 'head shaking horizontally', 'disapprove indiffernt left', 0],
            ['\uD83D\uDE42\u200D\u2195\uFE0F', 'head shaking vertically', 'down nod', 0],
            ['\uD83D\uDE0C', 'relieved face', 'relaxed phew massage happiness content pleased', 0],
            ['\uD83D\uDE14', 'pensive face', 'sad depressed upset dejected sadface sorrowful', 0],
            ['\uD83D\uDE2A', 'sleepy face', 'tired rest nap bubble side sleep', 0],
            ['\uD83E\uDD24', 'drooling face', 'drool', 0],
            ['\uD83D\uDE34', 'sleeping face', 'tired sleepy night zzz sleep snoring', 0],
            ['\uD83E\uDEE9', 'face with bags under eyes', 'tired sleepy exhausted', 0],
            ['\uD83D\uDE37', 'face with medical mask', 'sick ill disease covid cold coronavirus', 0],
            ['\uD83E\uDD12', 'face with thermometer', 'sick temperature cold fever covid ill', 0],
            ['\uD83E\uDD15', 'face with head-bandage', 'face with head bandage injured clumsy hurt bandaged injury', 0],
            ['\uD83E\uDD22', 'nauseated face', 'vomit gross green sick throw up ill', 0],
            ['\uD83E\uDD2E', 'face vomiting', 'sick barf ill mouth open puke', 0],
            ['\uD83E\uDD27', 'sneezing face', 'gesundheit sneeze sick allergy achoo', 0],
            ['\uD83E\uDD75', 'hot face', 'feverish heat red sweating overheated stroke', 0],
            ['\uD83E\uDD76', 'cold face', 'blue freezing frozen frostbite icicles ice', 0],
            ['\uD83E\uDD74', 'woozy face', 'dizzy intoxicated tipsy wavy drunk eyes', 0],
            ['\uD83D\uDE35', 'face with crossed-out eyes', 'dizzy face spent unconscious xox dizzy cross', 0],
            ['\uD83D\uDE35\u200D\uD83D\uDCAB', 'face with spiral eyes', 'sick ill confused nauseous nausea dizzy', 0],
            ['\uD83E\uDD2F', 'exploding head', 'face shocked mind blown blowing explosion', 0],
            ['\uD83E\uDD20', 'cowboy hat face', 'cowgirl', 0],
            ['\uD83E\uDD73', 'partying face', 'celebration woohoo birthday hat horn party', 0],
            ['\uD83E\uDD78', 'disguised face', 'pretent brows glasses moustache disguise incognito', 0],
            ['\uD83D\uDE0E', 'smiling face with sunglasses', 'cool smile summer beach sunglass best', 0],
            ['\uD83E\uDD13', 'nerd face', 'nerdy geek dork glasses smiling', 0],
            ['\uD83E\uDDD0', 'face with monocle', 'stuffy wealthy rich exploration inspection', 0],
            ['\uD83D\uDE15', 'confused face', 'indifference huh weird hmmm :/ meh', 0],
            ['\uD83E\uDEE4', 'face with diagonal mouth', 'skeptic confuse frustrated indifferent confused disappointed', 0],
            ['\uD83D\uDE1F', 'worried face', 'concern nervous :( sad sadface', 0],
            ['\uD83D\uDE41', 'slightly frowning face', 'disappointed sad upset frown unhappy', 0],
            ['\u2639\uFE0F', 'frowning face', 'sad upset frown megafrown unhappy white', 0],
            ['\uD83D\uDE2E', 'face with open mouth', 'surprise impressed wow whoa :o surprised', 0],
            ['\uD83D\uDE2F', 'hushed face', 'woo shh silence speechless stunned surprise', 0],
            ['\uD83D\uDE32', 'astonished face', 'xox surprised poisoned amazed drunk\u00A0face gasp', 0],
            ['\uD83D\uDE33', 'flushed face', 'blush shy flattered blushing dazed embarrassed', 0],
            ['\uD83E\uDEEA', 'distorted face', 'surprised fluttered wide-eyed', 0],
            ['\uD83E\uDD7A', 'pleading face', 'begging mercy cry tears sad grievance', 0],
            ['\uD83E\uDD79', 'face holding back tears', 'touched gratitude cry angry proud resist', 0],
            ['\uD83D\uDE26', 'frowning face with open mouth', 'aw what frown yawning', 0],
            ['\uD83D\uDE27', 'anguished face', 'stunned nervous pained', 0],
            ['\uD83D\uDE28', 'fearful face', 'scared terrified nervous fear oops shocked', 0],
            ['\uD83D\uDE30', 'anxious face with sweat', 'nervous blue cold concerned\u00A0face mouth open', 0],
            ['\uD83D\uDE25', 'sad but relieved face', 'phew sweat nervous disappointed eyebrow whew', 0],
            ['\uD83D\uDE22', 'crying face', 'tears sad depressed upset :\'( cry', 0],
            ['\uD83D\uDE2D', 'loudly crying face', 'sobbing cry tears sad upset depressed', 0],
            ['\uD83D\uDE31', 'face screaming in fear', 'munch scared omg alone fearful home', 0],
            ['\uD83D\uDE16', 'confounded face', 'confused sick unwell oops :s mouth', 0],
            ['\uD83D\uDE23', 'persevering face', 'sick no upset oops eyes helpless', 0],
            ['\uD83D\uDE1E', 'disappointed face', 'sad upset depressed :( sadface', 0],
            ['\uD83D\uDE13', 'downcast face with sweat', 'hot sad tired exercise cold hard', 0],
            ['\uD83D\uDE29', 'weary face', 'tired sleepy sad frustrated upset distraught', 0],
            ['\uD83D\uDE2B', 'tired face', 'sick whine upset frustrated distraught exhausted', 0],
            ['\uD83E\uDD71', 'yawning face', 'tired sleepy bored yawn', 0],
            ['\uD83D\uDE24', 'face with steam from nose', 'gas phew proud pride triumph airing', 0],
            ['\uD83D\uDE21', 'enraged face', 'pouting face angry mad hate despise grumpy', 0],
            ['\uD83D\uDE20', 'angry face', 'mad annoyed frustrated anger grumpy', 0],
            ['\uD83E\uDD2C', 'face with symbols on mouth', 'swearing cursing cussing profanity expletive covering', 0],
            ['\uD83D\uDE08', 'smiling face with horns', 'devil evil fairy fantasy happy imp', 0],
            ['\uD83D\uDC7F', 'angry face with horns', 'devil demon evil fairy fantasy goblin', 0],
            ['\uD83D\uDC80', 'skull', 'dead skeleton creepy death dead body', 0],
            ['\u2620\uFE0F', 'skull and crossbones', 'poison danger deadly scary death pirate', 0],
            ['\uD83D\uDCA9', 'pile of poo', 'hankey shitface fail turd shit comic', 0],
            ['\uD83E\uDD21', 'clown face', 'mock', 0],
            ['\uD83D\uDC79', 'ogre', 'monster red mask halloween scary creepy', 0],
            ['\uD83D\uDC7A', 'goblin', 'red evil mask monster scary creepy', 0],
            ['\uD83D\uDC7B', 'ghost', 'halloween spooky scary creature disappear face', 0],
            ['\uD83D\uDC7D', 'alien', 'ufo paul weird outer space creature et', 0],
            ['\uD83D\uDC7E', 'alien monster', 'game arcade play creature extraterrestrial face', 0],
            ['\uD83E\uDD16', 'robot', 'computer machine bot face monster', 0],
            ['\uD83D\uDE3A', 'grinning cat', 'animal cats happy smile face mouth', 0],
            ['\uD83D\uDE38', 'grinning cat with smiling eyes', 'animal cats smile eye face grin', 0],
            ['\uD83D\uDE39', 'cat with tears of joy', 'animal cats haha happy face laughing', 0],
            ['\uD83D\uDE3B', 'smiling cat with heart-eyes', 'smiling cat with heart eyes animal love like affection cats', 0],
            ['\uD83D\uDE3C', 'cat with wry smile', 'animal cats smirk face ironic smirking', 0],
            ['\uD83D\uDE3D', 'kissing cat', 'animal cats kiss closed eye eyes', 0],
            ['\uD83D\uDE40', 'weary cat', 'animal cats munch scared scream face', 0],
            ['\uD83D\uDE3F', 'crying cat', 'animal tears weep sad cats upset', 0],
            ['\uD83D\uDE3E', 'pouting cat', 'animal cats face grumpy', 0],
            ['\uD83D\uDE48', 'see-no-evil monkey', 'see no evil monkey animal nature haha blind covering', 0],
            ['\uD83D\uDE49', 'hear-no-evil monkey', 'hear no evil monkey animal nature covering deaf ears', 0],
            ['\uD83D\uDE4A', 'speak-no-evil monkey', 'speak no evil monkey animal nature omg covering face', 0],
            ['\uD83D\uDC8C', 'love letter', 'email like affection envelope valentines heart', 0],
            ['\uD83D\uDC98', 'heart with arrow', 'love like affection valentines cupid lovestruck', 0],
            ['\uD83D\uDC9D', 'heart with ribbon', 'love valentines box chocolate chocolates gift', 0],
            ['\uD83D\uDC96', 'sparkling heart', 'love like affection valentines excited sparkle', 0],
            ['\uD83D\uDC97', 'growing heart', 'like love affection valentines pink excited', 0],
            ['\uD83D\uDC93', 'beating heart', 'love like affection valentines pink alarm', 0],
            ['\uD83D\uDC9E', 'revolving hearts', 'love like affection valentines heart two', 0],
            ['\uD83D\uDC95', 'two hearts', 'love like affection valentines heart pink', 0],
            ['\uD83D\uDC9F', 'heart decoration', 'purple-square love like', 0],
            ['\u2763\uFE0F', 'heart exclamation', 'decoration love above an as dot', 0],
            ['\uD83D\uDC94', 'broken heart', 'sad sorry break heartbreak breaking brokenhearted', 0],
            ['\u2764\uFE0F\u200D\uD83D\uDD25', 'heart on fire', 'passionate enthusiastic burn love lust sacred', 0],
            ['\u2764\uFE0F\u200D\uD83E\uDE79', 'mending heart', 'broken heart bandage wounded bandaged healing healthier', 0],
            ['\u2764\uFE0F', 'red heart', 'love like valentines black heavy', 0],
            ['\uD83E\uDE77', 'pink heart', 'valentines', 0],
            ['\uD83E\uDDE1', 'orange heart', 'love like affection valentines', 0],
            ['\uD83D\uDC9B', 'yellow heart', 'love like affection valentines bf gold', 0],
            ['\uD83D\uDC9A', 'green heart', 'love like affection valentines nct', 0],
            ['\uD83D\uDC99', 'blue heart', 'love like affection valentines brand neutral', 0],
            ['\uD83E\uDE75', 'light blue heart', 'ice baby blue', 0],
            ['\uD83D\uDC9C', 'purple heart', 'love like affection valentines bts emoji', 0],
            ['\uD83E\uDD0E', 'brown heart', 'coffee', 0],
            ['\uD83D\uDDA4', 'black heart', 'evil dark wicked', 0],
            ['\uD83E\uDE76', 'grey heart', 'silver monochrome', 0],
            ['\uD83E\uDD0D', 'white heart', 'pure', 0],
            ['\uD83D\uDC8B', 'kiss mark', 'face lips love like affection valentines', 0],
            ['\uD83D\uDCAF', 'hundred points', 'score perfect numbers century exam quiz', 0],
            ['\uD83D\uDCA2', 'anger symbol', 'angry mad comic pop sign vein', 0],
            ['\uD83E\uDEEF', 'fight cloud', 'brawl conflict', 0],
            ['\uD83D\uDCA5', 'collision', 'bomb explode explosion blown bang boom', 0],
            ['\uD83D\uDCAB', 'dizzy', 'star sparkle shoot magic circle comic', 0],
            ['\uD83D\uDCA6', 'sweat droplets', 'water drip oops comic drops plewds', 0],
            ['\uD83D\uDCA8', 'dashing away', 'wind air fast shoo fart smoke', 0],
            ['\uD83D\uDD73\uFE0F', 'hole', 'embarrassing', 0],
            ['\uD83D\uDCAC', 'speech balloon', 'bubble words message talk chatting chat', 0],
            ['\uD83D\uDC41\uFE0F\u200D\uD83D\uDDE8\uFE0F', 'eye in speech bubble', 'info am i witness', 0],
            ['\uD83D\uDDE8\uFE0F', 'left speech bubble', 'words message talk chatting dialog', 0],
            ['\uD83D\uDDEF\uFE0F', 'right anger bubble', 'caption speech thinking mad angry balloon', 0],
            ['\uD83D\uDCAD', 'thought balloon', 'bubble cloud speech thinking dream comic', 0],
            ['\uD83D\uDCA4', 'ZZZ', 'sleepy tired dream bedtime boring comic', 0],
        ] },
        { icon: '\uD83D\uDC4B', name: 'People', emojis: [
            ['\uD83D\uDC4B', 'waving hand', 'wave hands gesture goodbye solong farewell', 1],
            ['\uD83E\uDD1A', 'raised back of hand', 'fingers backhand body', 1],
            ['\uD83D\uDD90\uFE0F', 'hand with fingers splayed', 'palm body finger five raised', 1],
            ['\u270B', 'raised hand', 'fingers stop highfive palm ban body', 1],
            ['\uD83D\uDD96', 'vulcan salute', 'hand fingers spock star trek between body', 1],
            ['\uD83E\uDEF1', 'rightwards hand', 'palm offer right rightward', 1],
            ['\uD83E\uDEF2', 'leftwards hand', 'palm offer left leftward', 1],
            ['\uD83E\uDEF3', 'palm down hand', 'drop dismiss shoo', 1],
            ['\uD83E\uDEF4', 'palm up hand', 'lift offer demand beckon catch come', 1],
            ['\uD83E\uDEF7', 'leftwards pushing hand', 'highfive pressing stop', 1],
            ['\uD83E\uDEF8', 'rightwards pushing hand', 'highfive pressing stop', 1],
            ['\uD83D\uDC4C', 'OK hand', 'fingers limbs perfect okay body sign', 1],
            ['\uD83E\uDD0C', 'pinched fingers', 'size tiny small che finger gesture', 1],
            ['\uD83E\uDD0F', 'pinching hand', 'tiny small size amount body little', 1],
            ['\u270C\uFE0F', 'victory hand', 'fingers ohyeah peace two air body', 1],
            ['\uD83E\uDD1E', 'crossed fingers', 'good lucky body cross finger hand', 1],
            ['\uD83E\uDEF0', 'hand with index finger and thumb crossed', 'heart love money expensive snap', 1],
            ['\uD83E\uDD1F', 'love-you gesture', 'love you gesture hand fingers body i ily', 1],
            ['\uD83E\uDD18', 'sign of the horns', 'hand fingers evil eye sign of horns rock on body', 1],
            ['\uD83E\uDD19', 'call me hand', 'hands gesture shaka body phone sign', 1],
            ['\uD83D\uDC48', 'backhand index pointing left', 'direction fingers hand body finger point', 1],
            ['\uD83D\uDC49', 'backhand index pointing right', 'fingers hand direction body finger point', 1],
            ['\uD83D\uDC46', 'backhand index pointing up', 'fingers hand direction body finger middle', 1],
            ['\uD83D\uDD95', 'middle finger', 'hand fingers rude flipping bird body', 1],
            ['\uD83D\uDC47', 'backhand index pointing down', 'fingers hand direction body finger point', 1],
            ['\u261D\uFE0F', 'index pointing up', 'hand fingers direction body finger point', 1],
            ['\uD83E\uDEF5', 'index pointing at the viewer', 'you recruit point', 1],
            ['\uD83D\uDC4D', 'thumbs up', 'thumbsup yes awesome good agree accept', 1],
            ['\uD83D\uDC4E', 'thumbs down', 'thumbsdown no dislike hand -1 bad', 1],
            ['\u270A', 'raised fist', 'fingers hand grasp body clenched power', 1],
            ['\uD83D\uDC4A', 'oncoming fist', 'angry violence hit attack hand body', 1],
            ['\uD83E\uDD1B', 'left-facing fist', 'left facing fist hand fistbump body bump leftwards', 1],
            ['\uD83E\uDD1C', 'right-facing fist', 'right facing fist hand fistbump body bump rightwards', 1],
            ['\uD83D\uDC4F', 'clapping hands', 'praise applause congrats yay body clap', 1],
            ['\uD83D\uDE4C', 'raising hands', 'gesture hooray yea celebration air arms', 1],
            ['\uD83E\uDEF6', 'heart hands', 'love appreciation support', 1],
            ['\uD83D\uDC50', 'open hands', 'fingers butterfly body hand hug jazz', 1],
            ['\uD83E\uDD32', 'palms up together', 'hands gesture cupped prayer body dua', 1],
            ['\uD83E\uDD1D', 'handshake', 'agreement shake deal hand hands meeting', 1],
            ['\uD83D\uDE4F', 'folded hands', 'please hope wish namaste highfive pray', 1],
            ['\u270D\uFE0F', 'writing hand', 'lower left ballpoint pen stationery write compose body', 1],
            ['\uD83D\uDC85', 'nail polish', 'nail care beauty manicure finger fashion slay', 1],
            ['\uD83E\uDD33', 'selfie', 'camera phone arm hand', 1],
            ['\uD83D\uDCAA', 'flexed biceps', 'arm flex hand summer strong bicep', 1],
            ['\uD83E\uDDBE', 'mechanical arm', 'accessibility body prosthetic', 0],
            ['\uD83E\uDDBF', 'mechanical leg', 'accessibility body prosthetic', 0],
            ['\uD83E\uDDB5', 'leg', 'kick limb body', 1],
            ['\uD83E\uDDB6', 'foot', 'kick stomp body', 1],
            ['\uD83D\uDC42', 'ear', 'face hear sound listen body ears', 1],
            ['\uD83E\uDDBB', 'ear with hearing aid', 'accessibility body hard', 1],
            ['\uD83D\uDC43', 'nose', 'smell sniff body smelling sniffing stinky', 1],
            ['\uD83E\uDDE0', 'brain', 'smart intelligent body organ', 0],
            ['\uD83E\uDEC0', 'anatomical heart', 'health heartbeat cardiology organ pulse', 0],
            ['\uD83E\uDEC1', 'lungs', 'breathe breath exhalation inhalation organ respiration', 0],
            ['\uD83E\uDDB7', 'tooth', 'teeth dentist body', 0],
            ['\uD83E\uDDB4', 'bone', 'skeleton body', 0],
            ['\uD83D\uDC40', 'eyes', 'look watch stalk peek see body', 0],
            ['\uD83D\uDC41\uFE0F', 'eye', 'face look see watch stare body', 0],
            ['\uD83D\uDC45', 'tongue', 'mouth playful body out taste', 0],
            ['\uD83D\uDC44', 'mouth', 'kiss body kissing lips', 0],
            ['\uD83E\uDEE6', 'biting lip', 'flirt sexy pain worry anxious fear', 0],
            ['\uD83D\uDC76', 'baby', 'child boy girl toddler newborn young', 1],
            ['\uD83E\uDDD2', 'child', 'gender-neutral young boy gender girl inclusive', 1],
            ['\uD83D\uDC66', 'boy', 'man male guy teenager child young', 1],
            ['\uD83D\uDC67', 'girl', 'female woman teenager child maiden virgin', 1],
            ['\uD83E\uDDD1', 'person', 'gender-neutral adult female gender inclusive male', 1],
            ['\uD83D\uDC71', 'person blond hair', 'hairstyle blonde haired man', 1],
            ['\uD83D\uDC68', 'man', 'mustache father dad guy classy sir', 1],
            ['\uD83E\uDDD4', 'person beard', 'man beard bewhiskered bearded', 1],
            ['\uD83E\uDDD4\u200D\u2642\uFE0F', 'man beard', 'facial hair bearded bewhiskered male men', 1],
            ['\uD83E\uDDD4\u200D\u2640\uFE0F', 'woman beard', 'facial hair bearded bewhiskered female women', 1],
            ['\uD83D\uDC68\u200D\uD83E\uDDB0', 'man red hair', 'hairstyle adult ginger haired male men', 1],
            ['\uD83D\uDC68\u200D\uD83E\uDDB1', 'man curly hair', 'hairstyle adult haired male men', 1],
            ['\uD83D\uDC68\u200D\uD83E\uDDB3', 'man white hair', 'old elder adult haired male men', 1],
            ['\uD83D\uDC68\u200D\uD83E\uDDB2', 'man bald', 'hairless adult hair male men no', 1],
            ['\uD83D\uDC69', 'woman', 'female girls lady adult women yellow', 1],
            ['\uD83D\uDC69\u200D\uD83E\uDDB0', 'woman red hair', 'hairstyle adult female ginger haired redhead', 1],
            ['\uD83E\uDDD1\u200D\uD83E\uDDB0', 'person red hair', 'hairstyle adult gender haired unspecified', 1],
            ['\uD83D\uDC69\u200D\uD83E\uDDB1', 'woman curly hair', 'hairstyle adult female haired women', 1],
            ['\uD83E\uDDD1\u200D\uD83E\uDDB1', 'person curly hair', 'hairstyle adult gender haired unspecified', 1],
            ['\uD83D\uDC69\u200D\uD83E\uDDB3', 'woman white hair', 'old elder adult female haired women', 1],
            ['\uD83E\uDDD1\u200D\uD83E\uDDB3', 'person white hair', 'elder old adult gender haired unspecified', 1],
            ['\uD83D\uDC69\u200D\uD83E\uDDB2', 'woman bald', 'hairless adult female hair no women', 1],
            ['\uD83E\uDDD1\u200D\uD83E\uDDB2', 'person bald', 'hairless adult gender hair no unspecified', 1],
            ['\uD83D\uDC71\u200D\u2640\uFE0F', 'woman blond hair', 'female girl blonde person haired women', 1],
            ['\uD83D\uDC71\u200D\u2642\uFE0F', 'man blond hair', 'male boy blonde guy person haired', 1],
            ['\uD83E\uDDD3', 'older person', 'human elder senior gender-neutral adult female', 1],
            ['\uD83D\uDC74', 'old man', 'human male men elder senior adult', 1],
            ['\uD83D\uDC75', 'old woman', 'human female women lady elder senior', 1],
            ['\uD83D\uDE4D', 'person frowning', 'worried frown gesture sad woman', 1],
            ['\uD83D\uDE4D\u200D\u2642\uFE0F', 'man frowning', 'male boy sad depressed discouraged unhappy', 1],
            ['\uD83D\uDE4D\u200D\u2640\uFE0F', 'woman frowning', 'female girl sad depressed discouraged unhappy', 1],
            ['\uD83D\uDE4E', 'person pouting', 'upset blank face fed gesture look', 1],
            ['\uD83D\uDE4E\u200D\u2642\uFE0F', 'man pouting', 'male boy gesture men', 1],
            ['\uD83D\uDE4E\u200D\u2640\uFE0F', 'woman pouting', 'female girl gesture women', 1],
            ['\uD83D\uDE45', 'person gesturing NO', 'decline arms deal denied face forbidden', 1],
            ['\uD83D\uDE45\u200D\u2642\uFE0F', 'man gesturing NO', 'male boy nope denied forbidden gesture', 1],
            ['\uD83D\uDE45\u200D\u2640\uFE0F', 'woman gesturing NO', 'female girl nope denied forbidden gesture', 1],
            ['\uD83D\uDE46', 'person gesturing OK', 'agree ballerina face gesture hand hands', 1],
            ['\uD83D\uDE46\u200D\u2642\uFE0F', 'man gesturing OK', 'men boy male blue human gesture', 1],
            ['\uD83D\uDE46\u200D\u2640\uFE0F', 'woman gesturing OK', 'women girl female pink human gesture', 1],
            ['\uD83D\uDC81', 'person tipping hand', 'information attendant bellhop concierge desk female', 1],
            ['\uD83D\uDC81\u200D\u2642\uFE0F', 'man tipping hand', 'male boy human information desk help', 1],
            ['\uD83D\uDC81\u200D\u2640\uFE0F', 'woman tipping hand', 'female girl human information desk help', 1],
            ['\uD83D\uDE4B', 'person raising hand', 'question answering gesture happy one raised', 1],
            ['\uD83D\uDE4B\u200D\u2642\uFE0F', 'man raising hand', 'male boy gesture happy men one', 1],
            ['\uD83D\uDE4B\u200D\u2640\uFE0F', 'woman raising hand', 'female girl gesture happy one raised', 1],
            ['\uD83E\uDDCF', 'deaf person', 'accessibility ear hear', 1],
            ['\uD83E\uDDCF\u200D\u2642\uFE0F', 'deaf man', 'accessibility male men', 1],
            ['\uD83E\uDDCF\u200D\u2640\uFE0F', 'deaf woman', 'accessibility female women', 1],
            ['\uD83D\uDE47', 'person bowing', 'respectiful apology bow boy cute deeply', 1],
            ['\uD83D\uDE47\u200D\u2642\uFE0F', 'man bowing', 'male boy apology bow deeply favor', 1],
            ['\uD83D\uDE47\u200D\u2640\uFE0F', 'woman bowing', 'female girl apology bow deeply favor', 1],
            ['\uD83E\uDD26', 'person facepalming', 'disappointed disbelief exasperation face facepalm head', 1],
            ['\uD83E\uDD26\u200D\u2642\uFE0F', 'man facepalming', 'male boy disbelief exasperation face facepalm', 1],
            ['\uD83E\uDD26\u200D\u2640\uFE0F', 'woman facepalming', 'female girl disbelief exasperation face facepalm', 1],
            ['\uD83E\uDD37', 'person shrugging', 'regardless doubt ignorance indifference shrug shruggie', 1],
            ['\uD83E\uDD37\u200D\u2642\uFE0F', 'man shrugging', 'male boy confused indifferent doubt ignorance', 1],
            ['\uD83E\uDD37\u200D\u2640\uFE0F', 'woman shrugging', 'female girl confused indifferent doubt ignorance', 1],
            ['\uD83E\uDDD1\u200D\u2695\uFE0F', 'health worker', 'hospital dentist doctor healthcare md nurse', 1],
            ['\uD83D\uDC68\u200D\u2695\uFE0F', 'man health worker', 'doctor nurse therapist healthcare human dentist', 1],
            ['\uD83D\uDC69\u200D\u2695\uFE0F', 'woman health worker', 'doctor nurse therapist healthcare human dentist', 1],
            ['\uD83E\uDDD1\u200D\uD83C\uDF93', 'student', 'learn education graduate pupil school', 1],
            ['\uD83D\uDC68\u200D\uD83C\uDF93', 'man student', 'graduate human education graduation male men', 1],
            ['\uD83D\uDC69\u200D\uD83C\uDF93', 'woman student', 'graduate human education female graduation pupil', 1],
            ['\uD83E\uDDD1\u200D\uD83C\uDFEB', 'teacher', 'professor education educator instructor', 1],
            ['\uD83D\uDC68\u200D\uD83C\uDFEB', 'man teacher', 'instructor professor human education educator male', 1],
            ['\uD83D\uDC69\u200D\uD83C\uDFEB', 'woman teacher', 'instructor professor human education educator female', 1],
            ['\uD83E\uDDD1\u200D\u2696\uFE0F', 'judge', 'law court justice scales', 1],
            ['\uD83D\uDC68\u200D\u2696\uFE0F', 'man judge', 'justice court human law male men', 1],
            ['\uD83D\uDC69\u200D\u2696\uFE0F', 'woman judge', 'justice court human female law scales', 1],
            ['\uD83E\uDDD1\u200D\uD83C\uDF3E', 'farmer', 'crops farm farming gardener rancher worker', 1],
            ['\uD83D\uDC68\u200D\uD83C\uDF3E', 'man farmer', 'rancher gardener human farm farming male', 1],
            ['\uD83D\uDC69\u200D\uD83C\uDF3E', 'woman farmer', 'rancher gardener human farm farming female', 1],
            ['\uD83E\uDDD1\u200D\uD83C\uDF73', 'cook', 'food kitchen culinary chef cooking service', 1],
            ['\uD83D\uDC68\u200D\uD83C\uDF73', 'man cook', 'chef human cooking food male men', 1],
            ['\uD83D\uDC69\u200D\uD83C\uDF73', 'woman cook', 'chef human cooking female food service', 1],
            ['\uD83E\uDDD1\u200D\uD83D\uDD27', 'mechanic', 'worker technician electrician person plumber repair', 1],
            ['\uD83D\uDC68\u200D\uD83D\uDD27', 'man mechanic', 'plumber human wrench electrician male men', 1],
            ['\uD83D\uDC69\u200D\uD83D\uDD27', 'woman mechanic', 'plumber human wrench electrician female person', 1],
            ['\uD83E\uDDD1\u200D\uD83C\uDFED', 'factory worker', 'labor assembly industrial welder', 1],
            ['\uD83D\uDC68\u200D\uD83C\uDFED', 'man factory worker', 'assembly industrial human male men welder', 1],
            ['\uD83D\uDC69\u200D\uD83C\uDFED', 'woman factory worker', 'assembly industrial human female welder women', 1],
            ['\uD83E\uDDD1\u200D\uD83D\uDCBC', 'office worker', 'business accountant adviser analyst architect banker', 1],
            ['\uD83D\uDC68\u200D\uD83D\uDCBC', 'man office worker', 'business manager human accountant adviser analyst', 1],
            ['\uD83D\uDC69\u200D\uD83D\uDCBC', 'woman office worker', 'business manager human accountant adviser analyst', 1],
            ['\uD83E\uDDD1\u200D\uD83D\uDD2C', 'scientist', 'chemistry biologist chemist engineer lab mathematician', 1],
            ['\uD83D\uDC68\u200D\uD83D\uDD2C', 'man scientist', 'biologist chemist engineer physicist human lab', 1],
            ['\uD83D\uDC69\u200D\uD83D\uDD2C', 'woman scientist', 'biologist chemist engineer physicist human female', 1],
            ['\uD83E\uDDD1\u200D\uD83D\uDCBB', 'technologist', 'computer coder engineer laptop software technology', 1],
            ['\uD83D\uDC68\u200D\uD83D\uDCBB', 'man technologist', 'coder developer engineer programmer software human', 1],
            ['\uD83D\uDC69\u200D\uD83D\uDCBB', 'woman technologist', 'coder developer engineer programmer software human', 1],
            ['\uD83E\uDDD1\u200D\uD83C\uDFA4', 'singer', 'song artist performer actor entertainer music', 1],
            ['\uD83D\uDC68\u200D\uD83C\uDFA4', 'man singer', 'rockstar entertainer human actor aladdin bowie', 1],
            ['\uD83D\uDC69\u200D\uD83C\uDFA4', 'woman singer', 'rockstar entertainer human actor female music', 1],
            ['\uD83E\uDDD1\u200D\uD83C\uDFA8', 'artist', 'painting draw creativity art paint painter', 1],
            ['\uD83D\uDC68\u200D\uD83C\uDFA8', 'man artist', 'painter human art male men paint', 1],
            ['\uD83D\uDC69\u200D\uD83C\uDFA8', 'woman artist', 'painter human art female paint palette', 1],
            ['\uD83E\uDDD1\u200D\u2708\uFE0F', 'pilot', 'fly plane airplane aviation aviator', 1],
            ['\uD83D\uDC68\u200D\u2708\uFE0F', 'man pilot', 'aviator plane human airplane aviation male', 1],
            ['\uD83D\uDC69\u200D\u2708\uFE0F', 'woman pilot', 'aviator plane human airplane aviation female', 1],
            ['\uD83E\uDDD1\u200D\uD83D\uDE80', 'astronaut', 'outerspace moon planets rocket space stars', 1],
            ['\uD83D\uDC68\u200D\uD83D\uDE80', 'man astronaut', 'space rocket human cosmonaut male men', 1],
            ['\uD83D\uDC69\u200D\uD83D\uDE80', 'woman astronaut', 'space rocket human cosmonaut female moon', 1],
            ['\uD83E\uDDD1\u200D\uD83D\uDE92', 'firefighter', 'fire firetruck', 1],
            ['\uD83D\uDC68\u200D\uD83D\uDE92', 'man firefighter', 'fireman human fire firetruck male men', 1],
            ['\uD83D\uDC69\u200D\uD83D\uDE92', 'woman firefighter', 'fireman human female fire firetruck women', 1],
            ['\uD83D\uDC6E', 'police officer', 'cop law policeman policewoman', 1],
            ['\uD83D\uDC6E\u200D\u2642\uFE0F', 'man police officer', 'law legal enforcement arrest 911 cop', 1],
            ['\uD83D\uDC6E\u200D\u2640\uFE0F', 'woman police officer', 'law legal enforcement arrest 911 female', 1],
            ['\uD83D\uDD75\uFE0F', 'detective', 'human spy eye or private sleuth', 1],
            ['\uD83D\uDD75\uFE0F\u200D\u2642\uFE0F', 'man detective', 'crime male men sleuth spy', 1],
            ['\uD83D\uDD75\uFE0F\u200D\u2640\uFE0F', 'woman detective', 'human spy female sleuth women', 1],
            ['\uD83D\uDC82', 'guard', 'protect british guardsman', 1],
            ['\uD83D\uDC82\u200D\u2642\uFE0F', 'man guard', 'uk gb british male guy royal', 1],
            ['\uD83D\uDC82\u200D\u2640\uFE0F', 'woman guard', 'uk gb british female royal guardsman', 1],
            ['\uD83E\uDD77', 'ninja', 'ninjutsu skills japanese fighter hidden stealth', 1],
            ['\uD83D\uDC77', 'construction worker', 'labor build builder face hard hat', 1],
            ['\uD83D\uDC77\u200D\u2642\uFE0F', 'man construction worker', 'male human wip guy build labor', 1],
            ['\uD83D\uDC77\u200D\u2640\uFE0F', 'woman construction worker', 'female human wip build labor helmet', 1],
            ['\uD83E\uDEC5', 'person with crown', 'royalty power monarch noble regal', 1],
            ['\uD83E\uDD34', 'prince', 'boy man male crown royal king', 1],
            ['\uD83D\uDC78', 'princess', 'girl woman female blond crown royal', 1],
            ['\uD83D\uDC73', 'person wearing turban', 'headdress arab man muslim sikh', 1],
            ['\uD83D\uDC73\u200D\u2642\uFE0F', 'man wearing turban', 'male indian hinduism arabs men', 1],
            ['\uD83D\uDC73\u200D\u2640\uFE0F', 'woman wearing turban', 'female indian hinduism arabs women', 1],
            ['\uD83D\uDC72', 'person with skullcap', 'man with skullcap male boy chinese asian cap', 1],
            ['\uD83E\uDDD5', 'woman with headscarf', 'female hijab mantilla tichel', 1],
            ['\uD83E\uDD35', 'person in tuxedo', 'man in tuxedo couple marriage wedding groom male', 1],
            ['\uD83E\uDD35\u200D\u2642\uFE0F', 'man in tuxedo', 'formal fashion groom male men person', 1],
            ['\uD83E\uDD35\u200D\u2640\uFE0F', 'woman in tuxedo', 'formal fashion female wedding women', 1],
            ['\uD83D\uDC70', 'person with veil', 'bride with veil couple marriage wedding woman bride', 1],
            ['\uD83D\uDC70\u200D\u2642\uFE0F', 'man with veil', 'wedding marriage bride male men', 1],
            ['\uD83D\uDC70\u200D\u2640\uFE0F', 'woman with veil', 'wedding marriage bride female women', 1],
            ['\uD83E\uDD30', 'pregnant woman', 'baby female pregnancy pregnant\u00A0lady women', 1],
            ['\uD83E\uDEC3', 'pregnant man', 'baby belly bloated full', 1],
            ['\uD83E\uDEC4', 'pregnant person', 'baby belly bloated full', 1],
            ['\uD83E\uDD31', 'breast-feeding', 'breast feeding nursing baby breastfeeding child female', 1],
            ['\uD83D\uDC69\u200D\uD83C\uDF7C', 'woman feeding baby', 'birth food bottle child female infant', 1],
            ['\uD83D\uDC68\u200D\uD83C\uDF7C', 'man feeding baby', 'birth food bottle child infant male', 1],
            ['\uD83E\uDDD1\u200D\uD83C\uDF7C', 'person feeding baby', 'birth food bottle child infant milk', 1],
            ['\uD83D\uDC7C', 'baby angel', 'heaven wings halo cherub cupid face', 1],
            ['\uD83C\uDF85', 'Santa Claus', 'festival man male xmas father christmas activity', 1],
            ['\uD83E\uDD36', 'Mrs. Claus', 'mrs claus woman female xmas mother christmas activity', 1],
            ['\uD83E\uDDD1\u200D\uD83C\uDF84', 'Mx Claus', 'christmas activity celebration mx. santa', 1],
            ['\uD83E\uDDB8', 'superhero', 'marvel fantasy good hero heroine superpower', 1],
            ['\uD83E\uDDB8\u200D\u2642\uFE0F', 'man superhero', 'male good hero superpowers fantasy men', 1],
            ['\uD83E\uDDB8\u200D\u2640\uFE0F', 'woman superhero', 'female good heroine superpowers fantasy hero', 1],
            ['\uD83E\uDDB9', 'supervillain', 'marvel bad criminal evil fantasy superpower', 1],
            ['\uD83E\uDDB9\u200D\u2642\uFE0F', 'man supervillain', 'male evil bad criminal hero superpowers', 1],
            ['\uD83E\uDDB9\u200D\u2640\uFE0F', 'woman supervillain', 'female evil bad criminal heroine superpowers', 1],
            ['\uD83E\uDDD9', 'mage', 'magic fantasy sorcerer sorceress witch wizard', 1],
            ['\uD83E\uDDD9\u200D\u2642\uFE0F', 'man mage', 'male sorcerer fantasy men wizard', 1],
            ['\uD83E\uDDD9\u200D\u2640\uFE0F', 'woman mage', 'female witch fantasy sorceress wizard women', 1],
            ['\uD83E\uDDDA', 'fairy', 'wings magical fantasy oberon puck titania', 1],
            ['\uD83E\uDDDA\u200D\u2642\uFE0F', 'man fairy', 'male fantasy men oberon puck', 1],
            ['\uD83E\uDDDA\u200D\u2640\uFE0F', 'woman fairy', 'female fantasy titania wings women', 1],
            ['\uD83E\uDDDB', 'vampire', 'blood twilight dracula fantasy undead', 1],
            ['\uD83E\uDDDB\u200D\u2642\uFE0F', 'man vampire', 'male dracula fantasy men undead', 1],
            ['\uD83E\uDDDB\u200D\u2640\uFE0F', 'woman vampire', 'female fantasy undead unded women', 1],
            ['\uD83E\uDDDC', 'merperson', 'sea fantasy merboy mergirl mermaid merman', 1],
            ['\uD83E\uDDDC\u200D\u2642\uFE0F', 'merman', 'man male triton fantasy men mermaid', 1],
            ['\uD83E\uDDDC\u200D\u2640\uFE0F', 'mermaid', 'woman female merwoman ariel fantasy women', 1],
            ['\uD83E\uDDDD', 'elf', 'magical ears fantasy legolas pointed', 1],
            ['\uD83E\uDDDD\u200D\u2642\uFE0F', 'man elf', 'male ears fantasy magical men pointed', 1],
            ['\uD83E\uDDDD\u200D\u2640\uFE0F', 'woman elf', 'female ears fantasy magical pointed women', 1],
            ['\uD83E\uDDDE', 'genie', 'magical wishes djinn djinni fantasy jinni', 0],
            ['\uD83E\uDDDE\u200D\u2642\uFE0F', 'man genie', 'male djinn fantasy men', 0],
            ['\uD83E\uDDDE\u200D\u2640\uFE0F', 'woman genie', 'female djinn fantasy women', 0],
            ['\uD83E\uDDDF', 'zombie', 'dead fantasy undead walking', 0],
            ['\uD83E\uDDDF\u200D\u2642\uFE0F', 'man zombie', 'male dracula undead walking dead fantasy men', 0],
            ['\uD83E\uDDDF\u200D\u2640\uFE0F', 'woman zombie', 'female undead walking dead fantasy women', 0],
            ['\uD83E\uDDCC', 'troll', 'mystical monster fairy fantasy tale shrek', 0],
            ['\uD83E\uDEC8', 'hairy creature', 'sasquatch bigfoot treeman', 0],
            ['\uD83D\uDC86', 'person getting massage', 'relax face head massaging salon spa', 1],
            ['\uD83D\uDC86\u200D\u2642\uFE0F', 'man getting massage', 'male boy head face men salon', 1],
            ['\uD83D\uDC86\u200D\u2640\uFE0F', 'woman getting massage', 'female girl head face salon spa', 1],
            ['\uD83D\uDC87', 'person getting haircut', 'hairstyle barber beauty cutting hair hairdresser', 1],
            ['\uD83D\uDC87\u200D\u2642\uFE0F', 'man getting haircut', 'male boy barber beauty men parlor', 1],
            ['\uD83D\uDC87\u200D\u2640\uFE0F', 'woman getting haircut', 'female girl barber beauty parlor women', 1],
            ['\uD83D\uDEB6', 'person walking', 'move hike pedestrian walk walker', 1],
            ['\uD83D\uDEB6\u200D\u2642\uFE0F', 'man walking', 'human feet steps hike male men', 1],
            ['\uD83D\uDEB6\u200D\u2640\uFE0F', 'woman walking', 'human feet steps female hike pedestrian', 1],
            ['\uD83D\uDEB6\u200D\u27A1\uFE0F', 'person walking facing right', 'peerson exercise', 1],
            ['\uD83D\uDEB6\u200D\u2640\uFE0F\u200D\u27A1\uFE0F', 'woman walking facing right', 'person exercise', 1],
            ['\uD83D\uDEB6\u200D\u2642\uFE0F\u200D\u27A1\uFE0F', 'man walking facing right', 'person exercise', 1],
            ['\uD83E\uDDCD', 'person standing', 'still stand', 1],
            ['\uD83E\uDDCD\u200D\u2642\uFE0F', 'man standing', 'still male men stand', 1],
            ['\uD83E\uDDCD\u200D\u2640\uFE0F', 'woman standing', 'still female stand women', 1],
            ['\uD83E\uDDCE', 'person kneeling', 'pray respectful kneel', 1],
            ['\uD83E\uDDCE\u200D\u2642\uFE0F', 'man kneeling', 'pray respectful kneel male men', 1],
            ['\uD83E\uDDCE\u200D\u2640\uFE0F', 'woman kneeling', 'respectful pray female kneel women', 1],
            ['\uD83E\uDDCE\u200D\u27A1\uFE0F', 'person kneeling facing right', 'pray', 1],
            ['\uD83E\uDDCE\u200D\u2640\uFE0F\u200D\u27A1\uFE0F', 'woman kneeling facing right', 'pray worship', 1],
            ['\uD83E\uDDCE\u200D\u2642\uFE0F\u200D\u27A1\uFE0F', 'man kneeling facing right', 'pray worship', 1],
            ['\uD83E\uDDD1\u200D\uD83E\uDDAF', 'person with white cane', 'person with probing cane blind accessibility', 1],
            ['\uD83E\uDDD1\u200D\uD83E\uDDAF\u200D\u27A1\uFE0F', 'person with white cane facing right', 'walk walk visually impaired blind', 1],
            ['\uD83D\uDC68\u200D\uD83E\uDDAF', 'man with white cane', 'man with probing cane blind accessibility male men', 1],
            ['\uD83D\uDC68\u200D\uD83E\uDDAF\u200D\u27A1\uFE0F', 'man with white cane facing right', 'visually impaired blind walk stick', 1],
            ['\uD83D\uDC69\u200D\uD83E\uDDAF', 'woman with white cane', 'woman with probing cane blind accessibility female women', 1],
            ['\uD83D\uDC69\u200D\uD83E\uDDAF\u200D\u27A1\uFE0F', 'woman with white cane facing right', 'stick visually impaired blind', 1],
            ['\uD83E\uDDD1\u200D\uD83E\uDDBC', 'person in motorized wheelchair', 'disability accessibility', 1],
            ['\uD83E\uDDD1\u200D\uD83E\uDDBC\u200D\u27A1\uFE0F', 'person in motorized wheelchair facing right', 'accessibility disability', 1],
            ['\uD83D\uDC68\u200D\uD83E\uDDBC', 'man in motorized wheelchair', 'disability accessibility male men', 1],
            ['\uD83D\uDC68\u200D\uD83E\uDDBC\u200D\u27A1\uFE0F', 'man in motorized wheelchair facing right', 'disability accessibility mobility', 1],
            ['\uD83D\uDC69\u200D\uD83E\uDDBC', 'woman in motorized wheelchair', 'disability accessibility female women', 1],
            ['\uD83D\uDC69\u200D\uD83E\uDDBC\u200D\u27A1\uFE0F', 'woman in motorized wheelchair facing right', 'mobility accessibility disability', 1],
            ['\uD83E\uDDD1\u200D\uD83E\uDDBD', 'person in manual wheelchair', 'disability accessibility', 1],
            ['\uD83E\uDDD1\u200D\uD83E\uDDBD\u200D\u27A1\uFE0F', 'person in manual wheelchair facing right', 'mobility accessibility disability', 1],
            ['\uD83D\uDC68\u200D\uD83E\uDDBD', 'man in manual wheelchair', 'disability accessibility male men', 1],
            ['\uD83D\uDC68\u200D\uD83E\uDDBD\u200D\u27A1\uFE0F', 'man in manual wheelchair facing right', 'mobility accessibility disability', 1],
            ['\uD83D\uDC69\u200D\uD83E\uDDBD', 'woman in manual wheelchair', 'disability accessibility female women', 1],
            ['\uD83D\uDC69\u200D\uD83E\uDDBD\u200D\u27A1\uFE0F', 'woman in manual wheelchair facing right', 'disability mobility accessibility', 1],
            ['\uD83C\uDFC3', 'person running', 'move exercise jogging marathon run runner', 1],
            ['\uD83C\uDFC3\u200D\u2642\uFE0F', 'man running', 'walking exercise race male marathon men', 1],
            ['\uD83C\uDFC3\u200D\u2640\uFE0F', 'woman running', 'walking exercise race female boy marathon', 1],
            ['\uD83C\uDFC3\u200D\u27A1\uFE0F', 'person running facing right', 'exercise jog', 1],
            ['\uD83C\uDFC3\u200D\u2640\uFE0F\u200D\u27A1\uFE0F', 'woman running facing right', 'exercise jog', 1],
            ['\uD83C\uDFC3\u200D\u2642\uFE0F\u200D\u27A1\uFE0F', 'man running facing right', 'jog exercise', 1],
            ['\uD83E\uDDD1\u200D\uD83E\uDE70', 'ballet dancer', '', 1],
            ['\uD83D\uDC83', 'woman dancing', 'female girl fun dance dancer dress', 1],
            ['\uD83D\uDD7A', 'man dancing', 'male boy fun dancer dance disco', 1],
            ['\uD83D\uDD74\uFE0F', 'person in suit levitating', 'man in suit levitating business levitate hover jump boy', 1],
            ['\uD83D\uDC6F', 'people with bunny ears', 'perform costume dancer dancing ear partying', 1],
            ['\uD83D\uDC6F\u200D\u2642\uFE0F', 'men with bunny ears', 'male boys dancer dancing ear man', 1],
            ['\uD83D\uDC6F\u200D\u2640\uFE0F', 'women with bunny ears', 'female girls dancer dancing ear partying', 1],
            ['\uD83E\uDDD6', 'person in steamy room', 'relax spa hamam sauna steam steambath', 1],
            ['\uD83E\uDDD6\u200D\u2642\uFE0F', 'man in steamy room', 'male spa steamroom sauna hamam men', 1],
            ['\uD83E\uDDD6\u200D\u2640\uFE0F', 'woman in steamy room', 'female spa steamroom sauna hamam steam', 1],
            ['\uD83E\uDDD7', 'person climbing', 'sport bouldering climber rock', 1],
            ['\uD83E\uDDD7\u200D\u2642\uFE0F', 'man climbing', 'sports hobby male rock bouldering climber', 1],
            ['\uD83E\uDDD7\u200D\u2640\uFE0F', 'woman climbing', 'sports hobby female rock bouldering climber', 1],
            ['\uD83E\uDD3A', 'person fencing', 'sports sword fencer', 0],
            ['\uD83C\uDFC7', 'horse racing', 'animal betting competition gambling luck jockey', 1],
            ['\u26F7\uFE0F', 'skier', 'sports winter snow ski', 0],
            ['\uD83C\uDFC2', 'snowboarder', 'sports winter ski snow snowboard snowboarding', 1],
            ['\uD83C\uDFCC\uFE0F', 'person golfing', 'sports business ball club golf golfer', 1],
            ['\uD83C\uDFCC\uFE0F\u200D\u2642\uFE0F', 'man golfing', 'sport ball golf golfer male men', 1],
            ['\uD83C\uDFCC\uFE0F\u200D\u2640\uFE0F', 'woman golfing', 'sports business female ball golf golfer', 1],
            ['\uD83C\uDFC4', 'person surfing', 'sport sea surf surfer', 1],
            ['\uD83C\uDFC4\u200D\u2642\uFE0F', 'man surfing', 'sports ocean sea summer beach male', 1],
            ['\uD83C\uDFC4\u200D\u2640\uFE0F', 'woman surfing', 'sports ocean sea summer beach female', 1],
            ['\uD83D\uDEA3', 'person rowing boat', 'sport move paddles rowboat vehicle', 1],
            ['\uD83D\uDEA3\u200D\u2642\uFE0F', 'man rowing boat', 'sports hobby water ship male men', 1],
            ['\uD83D\uDEA3\u200D\u2640\uFE0F', 'woman rowing boat', 'sports hobby water ship female rowboat', 1],
            ['\uD83C\uDFCA', 'person swimming', 'sport pool swim swimmer', 1],
            ['\uD83C\uDFCA\u200D\u2642\uFE0F', 'man swimming', 'sports exercise human athlete water summer', 1],
            ['\uD83C\uDFCA\u200D\u2640\uFE0F', 'woman swimming', 'sports exercise human athlete water summer', 1],
            ['\u26F9\uFE0F', 'person bouncing ball', 'sports human basketball player', 1],
            ['\u26F9\uFE0F\u200D\u2642\uFE0F', 'man bouncing ball', 'sport basketball male men player', 1],
            ['\u26F9\uFE0F\u200D\u2640\uFE0F', 'woman bouncing ball', 'sports human female basketball player women', 1],
            ['\uD83C\uDFCB\uFE0F', 'person lifting weights', 'sports training exercise bodybuilder gym lifter', 1],
            ['\uD83C\uDFCB\uFE0F\u200D\u2642\uFE0F', 'man lifting weights', 'sport gym lifter male men weight', 1],
            ['\uD83C\uDFCB\uFE0F\u200D\u2640\uFE0F', 'woman lifting weights', 'sports training exercise female gym lifter', 1],
            ['\uD83D\uDEB4', 'person biking', 'bicycle bike cyclist sport move bicyclist', 1],
            ['\uD83D\uDEB4\u200D\u2642\uFE0F', 'man biking', 'bicycle bike cyclist sports exercise hipster', 1],
            ['\uD83D\uDEB4\u200D\u2640\uFE0F', 'woman biking', 'bicycle bike cyclist sports exercise hipster', 1],
            ['\uD83D\uDEB5', 'person mountain biking', 'bicycle bike cyclist sport move bicyclist', 1],
            ['\uD83D\uDEB5\u200D\u2642\uFE0F', 'man mountain biking', 'bicycle bike cyclist transportation sports human', 1],
            ['\uD83D\uDEB5\u200D\u2640\uFE0F', 'woman mountain biking', 'bicycle bike cyclist transportation sports human', 1],
            ['\uD83E\uDD38', 'person cartwheeling', 'sport gymnastic cartwheel doing gymnast gymnastics', 1],
            ['\uD83E\uDD38\u200D\u2642\uFE0F', 'man cartwheeling', 'gymnastics cartwheel doing male men', 1],
            ['\uD83E\uDD38\u200D\u2640\uFE0F', 'woman cartwheeling', 'gymnastics cartwheel doing female women', 1],
            ['\uD83E\uDD3C', 'people wrestling', 'sport wrestle wrestler wrestlers', 1],
            ['\uD83E\uDD3C\u200D\u2642\uFE0F', 'men wrestling', 'sports wrestlers male man wrestle wrestler', 1],
            ['\uD83E\uDD3C\u200D\u2640\uFE0F', 'women wrestling', 'sports wrestlers female woman wrestle wrestler', 1],
            ['\uD83E\uDD3D', 'person playing water polo', 'sport', 1],
            ['\uD83E\uDD3D\u200D\u2642\uFE0F', 'man playing water polo', 'sports pool male men', 1],
            ['\uD83E\uDD3D\u200D\u2640\uFE0F', 'woman playing water polo', 'sports pool female women', 1],
            ['\uD83E\uDD3E', 'person playing handball', 'sport ball', 1],
            ['\uD83E\uDD3E\u200D\u2642\uFE0F', 'man playing handball', 'sports ball male men', 1],
            ['\uD83E\uDD3E\u200D\u2640\uFE0F', 'woman playing handball', 'sports ball female women', 1],
            ['\uD83E\uDD39', 'person juggling', 'performance balance juggle juggler multitask skill', 1],
            ['\uD83E\uDD39\u200D\u2642\uFE0F', 'man juggling', 'juggle balance skill multitask juggler male', 1],
            ['\uD83E\uDD39\u200D\u2640\uFE0F', 'woman juggling', 'juggle balance skill multitask female juggler', 1],
            ['\uD83E\uDDD8', 'person in lotus position', 'meditate meditation serenity yoga', 1],
            ['\uD83E\uDDD8\u200D\u2642\uFE0F', 'man in lotus position', 'male meditation yoga serenity zen mindfulness', 1],
            ['\uD83E\uDDD8\u200D\u2640\uFE0F', 'woman in lotus position', 'female meditation yoga serenity zen mindfulness', 1],
            ['\uD83D\uDEC0', 'person taking bath', 'clean shower bathroom bathing bathtub hot', 1],
            ['\uD83D\uDECC', 'person in bed', 'rest accommodation hotel sleep sleeping', 1],
            ['\uD83E\uDDD1\u200D\uD83E\uDD1D\u200D\uD83E\uDDD1', 'people holding hands', 'friendship couple date gender hand hold', 1],
            ['\uD83D\uDC6D', 'women holding hands', 'pair friendship couple love like female', 1],
            ['\uD83D\uDC6B', 'woman and man holding hands', 'pair people human love date dating', 1],
            ['\uD83D\uDC6C', 'men holding hands', 'pair couple love like bromance friendship', 1],
            ['\uD83D\uDC8F', 'kiss', 'pair valentines love like dating marriage', 1],
            ['\uD83D\uDC69\u200D\u2764\uFE0F\u200D\uD83D\uDC8B\u200D\uD83D\uDC68', 'kiss woman, man', 'kiss woman man love couple couplekiss female heart', 1],
            ['\uD83D\uDC68\u200D\u2764\uFE0F\u200D\uD83D\uDC8B\u200D\uD83D\uDC68', 'kiss man, man', 'kiss man man pair valentines love like dating', 1],
            ['\uD83D\uDC69\u200D\u2764\uFE0F\u200D\uD83D\uDC8B\u200D\uD83D\uDC69', 'kiss woman, woman', 'kiss woman woman pair valentines love like dating', 1],
            ['\uD83D\uDC91', 'couple with heart', 'pair love like affection human dating', 1],
            ['\uD83D\uDC69\u200D\u2764\uFE0F\u200D\uD83D\uDC68', 'couple with heart woman, man', 'couple with heart woman man love female male men romance', 1],
            ['\uD83D\uDC68\u200D\u2764\uFE0F\u200D\uD83D\uDC68', 'couple with heart man, man', 'couple with heart man man pair love like affection human', 1],
            ['\uD83D\uDC69\u200D\u2764\uFE0F\u200D\uD83D\uDC69', 'couple with heart woman, woman', 'couple with heart woman woman pair love like affection human', 1],
            ['\uD83D\uDC68\u200D\uD83D\uDC69\u200D\uD83D\uDC66', 'family man, woman, boy', 'family man woman boy love father mother son', 0],
            ['\uD83D\uDC68\u200D\uD83D\uDC69\u200D\uD83D\uDC67', 'family man, woman, girl', 'family man woman girl home parents people human child', 0],
            ['\uD83D\uDC68\u200D\uD83D\uDC69\u200D\uD83D\uDC67\u200D\uD83D\uDC66', 'family man, woman, girl, boy', 'family man woman girl boy home parents people human children', 0],
            ['\uD83D\uDC68\u200D\uD83D\uDC69\u200D\uD83D\uDC66\u200D\uD83D\uDC66', 'family man, woman, boy, boy', 'family man woman boy boy home parents people human children', 0],
            ['\uD83D\uDC68\u200D\uD83D\uDC69\u200D\uD83D\uDC67\u200D\uD83D\uDC67', 'family man, woman, girl, girl', 'family man woman girl girl home parents people human children', 0],
            ['\uD83D\uDC68\u200D\uD83D\uDC68\u200D\uD83D\uDC66', 'family man, man, boy', 'family man man boy home parents people human children', 0],
            ['\uD83D\uDC68\u200D\uD83D\uDC68\u200D\uD83D\uDC67', 'family man, man, girl', 'family man man girl home parents people human children', 0],
            ['\uD83D\uDC68\u200D\uD83D\uDC68\u200D\uD83D\uDC67\u200D\uD83D\uDC66', 'family man, man, girl, boy', 'family man man girl boy home parents people human children', 0],
            ['\uD83D\uDC68\u200D\uD83D\uDC68\u200D\uD83D\uDC66\u200D\uD83D\uDC66', 'family man, man, boy, boy', 'family man man boy boy home parents people human children', 0],
            ['\uD83D\uDC68\u200D\uD83D\uDC68\u200D\uD83D\uDC67\u200D\uD83D\uDC67', 'family man, man, girl, girl', 'family man man girl girl home parents people human children', 0],
            ['\uD83D\uDC69\u200D\uD83D\uDC69\u200D\uD83D\uDC66', 'family woman, woman, boy', 'family woman woman boy home parents people human children', 0],
            ['\uD83D\uDC69\u200D\uD83D\uDC69\u200D\uD83D\uDC67', 'family woman, woman, girl', 'family woman woman girl home parents people human children', 0],
            ['\uD83D\uDC69\u200D\uD83D\uDC69\u200D\uD83D\uDC67\u200D\uD83D\uDC66', 'family woman, woman, girl, boy', 'family woman woman girl boy home parents people human children', 0],
            ['\uD83D\uDC69\u200D\uD83D\uDC69\u200D\uD83D\uDC66\u200D\uD83D\uDC66', 'family woman, woman, boy, boy', 'family woman woman boy boy home parents people human children', 0],
            ['\uD83D\uDC69\u200D\uD83D\uDC69\u200D\uD83D\uDC67\u200D\uD83D\uDC67', 'family woman, woman, girl, girl', 'family woman woman girl girl home parents people human children', 0],
            ['\uD83D\uDC68\u200D\uD83D\uDC66', 'family man, boy', 'family man boy home parent people human child', 0],
            ['\uD83D\uDC68\u200D\uD83D\uDC66\u200D\uD83D\uDC66', 'family man, boy, boy', 'family man boy boy home parent people human children', 0],
            ['\uD83D\uDC68\u200D\uD83D\uDC67', 'family man, girl', 'family man girl home parent people human child', 0],
            ['\uD83D\uDC68\u200D\uD83D\uDC67\u200D\uD83D\uDC66', 'family man, girl, boy', 'family man girl boy home parent people human children', 0],
            ['\uD83D\uDC68\u200D\uD83D\uDC67\u200D\uD83D\uDC67', 'family man, girl, girl', 'family man girl girl home parent people human children', 0],
            ['\uD83D\uDC69\u200D\uD83D\uDC66', 'family woman, boy', 'family woman boy home parent people human child', 0],
            ['\uD83D\uDC69\u200D\uD83D\uDC66\u200D\uD83D\uDC66', 'family woman, boy, boy', 'family woman boy boy home parent people human children', 0],
            ['\uD83D\uDC69\u200D\uD83D\uDC67', 'family woman, girl', 'family woman girl home parent people human child', 0],
            ['\uD83D\uDC69\u200D\uD83D\uDC67\u200D\uD83D\uDC66', 'family woman, girl, boy', 'family woman girl boy home parent people human children', 0],
            ['\uD83D\uDC69\u200D\uD83D\uDC67\u200D\uD83D\uDC67', 'family woman, girl, girl', 'family woman girl girl home parent people human children', 0],
            ['\uD83D\uDDE3\uFE0F', 'speaking head', 'user person human sing say talk', 0],
            ['\uD83D\uDC64', 'bust in silhouette', 'user person human shadow', 0],
            ['\uD83D\uDC65', 'busts in silhouette', 'user person human group team bust', 0],
            ['\uD83E\uDEC2', 'people hugging', 'care goodbye hello hug thanks', 0],
            ['\uD83D\uDC6A', 'family', 'home parents child mom dad father', 0],
            ['\uD83E\uDDD1\u200D\uD83E\uDDD1\u200D\uD83E\uDDD2', 'family adult, adult, child', 'kid parents', 0],
            ['\uD83E\uDDD1\u200D\uD83E\uDDD1\u200D\uD83E\uDDD2\u200D\uD83E\uDDD2', 'family adult, adult, child, child', 'children parents', 0],
            ['\uD83E\uDDD1\u200D\uD83E\uDDD2', 'family adult, child', 'parent kid', 0],
            ['\uD83E\uDDD1\u200D\uD83E\uDDD2\u200D\uD83E\uDDD2', 'family adult, child, child', 'parent children', 0],
            ['\uD83D\uDC63', 'footprints', 'feet tracking walking beach body clothing', 0],
            ['\uD83E\uDEC6', 'fingerprint', '', 0],
        ] },
        { icon: '\uD83D\uDC3B', name: 'Animals & nature', emojis: [
            ['\uD83D\uDC35', 'monkey face', 'animal nature circus head', 0],
            ['\uD83D\uDC12', 'monkey', 'animal nature banana circus cheeky', 0],
            ['\uD83E\uDD8D', 'gorilla', 'animal nature circus', 0],
            ['\uD83E\uDDA7', 'orangutan', 'animal ape', 0],
            ['\uD83D\uDC36', 'dog face', 'animal friend nature woof puppy pet', 0],
            ['\uD83D\uDC15', 'dog', 'animal nature friend doge pet faithful', 0],
            ['\uD83E\uDDAE', 'guide dog', 'animal blind accessibility eye seeing', 0],
            ['\uD83D\uDC15\u200D\uD83E\uDDBA', 'service dog', 'blind animal accessibility assistance', 0],
            ['\uD83D\uDC29', 'poodle', 'dog animal 101 nature pet miniature', 0],
            ['\uD83D\uDC3A', 'wolf', 'animal nature wild face', 0],
            ['\uD83E\uDD8A', 'fox', 'animal nature face', 0],
            ['\uD83E\uDD9D', 'raccoon', 'animal nature curious face sly', 0],
            ['\uD83D\uDC31', 'cat face', 'animal meow nature pet kitten kitty', 0],
            ['\uD83D\uDC08', 'cat', 'animal meow pet cats cat2 domestic', 0],
            ['\uD83D\uDC08\u200D\u2B1B', 'black cat', 'superstition luck halloween pet unlucky', 0],
            ['\uD83E\uDD81', 'lion', 'animal nature face leo zodiac', 0],
            ['\uD83D\uDC2F', 'tiger face', 'animal cat danger wild nature roar', 0],
            ['\uD83D\uDC05', 'tiger', 'animal nature roar bengal tiger2', 0],
            ['\uD83D\uDC06', 'leopard', 'animal nature african jaguar', 0],
            ['\uD83D\uDC34', 'horse face', 'animal brown nature head', 0],
            ['\uD83E\uDECE', 'moose', 'canada sweden sven cool', 0],
            ['\uD83E\uDECF', 'donkey', 'eeyore mule', 0],
            ['\uD83D\uDC0E', 'horse', 'animal gamble luck equestrian galloping racehorse', 0],
            ['\uD83E\uDD84', 'unicorn', 'animal nature mystical face', 0],
            ['\uD83E\uDD93', 'zebra', 'animal nature stripes safari face stripe', 0],
            ['\uD83E\uDD8C', 'deer', 'animal nature horns venison buck reindeer', 0],
            ['\uD83E\uDDAC', 'bison', 'ox buffalo herd wisent', 0],
            ['\uD83D\uDC2E', 'cow face', 'beef ox animal nature moo milk', 0],
            ['\uD83D\uDC02', 'ox', 'animal cow beef bull bullock oxen', 0],
            ['\uD83D\uDC03', 'water buffalo', 'animal nature ox cow domestic', 0],
            ['\uD83D\uDC04', 'cow', 'beef ox animal nature moo milk', 0],
            ['\uD83D\uDC37', 'pig face', 'animal oink nature head', 0],
            ['\uD83D\uDC16', 'pig', 'animal nature hog pig2 sow', 0],
            ['\uD83D\uDC17', 'boar', 'animal nature pig warthog wild', 0],
            ['\uD83D\uDC3D', 'pig nose', 'animal oink face snout', 0],
            ['\uD83D\uDC0F', 'ram', 'animal sheep nature aries male zodiac', 0],
            ['\uD83D\uDC11', 'ewe', 'animal nature wool shipit female lamb', 0],
            ['\uD83D\uDC10', 'goat', 'animal nature capricorn zodiac', 0],
            ['\uD83D\uDC2A', 'camel', 'animal hot desert hump arabian bump', 0],
            ['\uD83D\uDC2B', 'two-hump camel', 'two hump camel animal nature hot desert asian', 0],
            ['\uD83E\uDD99', 'llama', 'animal nature alpaca guanaco vicu\u00F1a wool', 0],
            ['\uD83E\uDD92', 'giraffe', 'animal nature spots safari face', 0],
            ['\uD83D\uDC18', 'elephant', 'animal nature nose th circus', 0],
            ['\uD83E\uDDA3', 'mammoth', 'elephant tusks extinct extinction large tusk', 0],
            ['\uD83E\uDD8F', 'rhinoceros', 'animal nature horn rhino', 0],
            ['\uD83E\uDD9B', 'hippopotamus', 'animal nature hippo', 0],
            ['\uD83D\uDC2D', 'mouse face', 'animal nature cheese wedge rodent', 0],
            ['\uD83D\uDC01', 'mouse', 'animal nature rodent dormouse mice mouse2', 0],
            ['\uD83D\uDC00', 'rat', 'animal mouse rodent', 0],
            ['\uD83D\uDC39', 'hamster', 'animal nature face pet', 0],
            ['\uD83D\uDC30', 'rabbit face', 'animal nature pet spring magic bunny', 0],
            ['\uD83D\uDC07', 'rabbit', 'animal nature pet magic spring bunny', 0],
            ['\uD83D\uDC3F\uFE0F', 'chipmunk', 'animal nature rodent squirrel', 0],
            ['\uD83E\uDDAB', 'beaver', 'animal rodent dam', 0],
            ['\uD83E\uDD94', 'hedgehog', 'animal nature spiny face', 0],
            ['\uD83E\uDD87', 'bat', 'animal nature blind vampire batman', 0],
            ['\uD83D\uDC3B', 'bear', 'animal nature wild face teddy', 0],
            ['\uD83D\uDC3B\u200D\u2744\uFE0F', 'polar bear', 'animal arctic face white', 0],
            ['\uD83D\uDC28', 'koala', 'animal nature bear face marsupial', 0],
            ['\uD83D\uDC3C', 'panda', 'animal nature face', 0],
            ['\uD83E\uDDA5', 'sloth', 'animal lazy slow', 0],
            ['\uD83E\uDDA6', 'otter', 'animal fishing playful', 0],
            ['\uD83E\uDDA8', 'skunk', 'animal smelly stink', 0],
            ['\uD83E\uDD98', 'kangaroo', 'animal nature australia joey hop marsupial', 0],
            ['\uD83E\uDDA1', 'badger', 'animal nature honey pester', 0],
            ['\uD83D\uDC3E', 'paw prints', 'animal tracking footprints dog cat pet', 0],
            ['\uD83E\uDD83', 'turkey', 'animal bird thanksgiving wild', 0],
            ['\uD83D\uDC14', 'chicken', 'animal cluck nature bird hen', 0],
            ['\uD83D\uDC13', 'rooster', 'animal nature chicken bird cock cockerel', 0],
            ['\uD83D\uDC23', 'hatching chick', 'animal chicken egg born baby bird', 0],
            ['\uD83D\uDC24', 'baby chick', 'animal chicken bird yellow', 0],
            ['\uD83D\uDC25', 'front-facing baby chick', 'front facing baby chick animal chicken bird hatched standing', 0],
            ['\uD83D\uDC26', 'bird', 'animal nature fly tweet spring', 0],
            ['\uD83D\uDC27', 'penguin', 'animal nature bird', 0],
            ['\uD83D\uDD4A\uFE0F', 'dove', 'animal bird fly peace', 0],
            ['\uD83E\uDD85', 'eagle', 'animal nature bird bald', 0],
            ['\uD83E\uDD86', 'duck', 'animal nature bird mallard', 0],
            ['\uD83E\uDDA2', 'swan', 'animal nature bird cygnet duckling ugly', 0],
            ['\uD83E\uDD89', 'owl', 'animal nature bird hoot wise', 0],
            ['\uD83E\uDDA4', 'dodo', 'animal bird extinct extinction large mauritius', 0],
            ['\uD83E\uDEB6', 'feather', 'bird fly flight light plumage', 0],
            ['\uD83E\uDDA9', 'flamingo', 'animal flamboyant tropical', 0],
            ['\uD83E\uDD9A', 'peacock', 'animal nature peahen bird ostentatious proud', 0],
            ['\uD83E\uDD9C', 'parrot', 'animal nature bird pirate talk', 0],
            ['\uD83E\uDEBD', 'wing', 'angel birds flying fly', 0],
            ['\uD83D\uDC26\u200D\u2B1B', 'black bird', 'crow', 0],
            ['\uD83E\uDEBF', 'goose', 'silly jemima goosebumps honk', 0],
            ['\uD83D\uDC26\u200D\uD83D\uDD25', 'phoenix', 'immortal bird mythtical reborn', 0],
            ['\uD83D\uDC38', 'frog', 'animal nature croak toad face', 0],
            ['\uD83D\uDC0A', 'crocodile', 'animal nature reptile lizard alligator croc', 0],
            ['\uD83D\uDC22', 'turtle', 'animal slow nature tortoise terrapin', 0],
            ['\uD83E\uDD8E', 'lizard', 'animal nature reptile gecko', 0],
            ['\uD83D\uDC0D', 'snake', 'animal evil nature hiss python bearer', 0],
            ['\uD83D\uDC32', 'dragon face', 'animal myth nature chinese green fairy', 0],
            ['\uD83D\uDC09', 'dragon', 'animal myth nature chinese green fairy', 0],
            ['\uD83E\uDD95', 'sauropod', 'animal nature dinosaur brachiosaurus brontosaurus diplodocus', 0],
            ['\uD83E\uDD96', 'T-Rex', 't rex animal nature dinosaur tyrannosaurus extinct', 0],
            ['\uD83D\uDC33', 'spouting whale', 'animal nature sea ocean cute face', 0],
            ['\uD83D\uDC0B', 'whale', 'animal nature sea ocean whale2', 0],
            ['\uD83D\uDC2C', 'dolphin', 'animal nature fish sea ocean flipper', 0],
            ['\uD83E\uDECD', 'orca', 'ocean whale dolphin animal', 0],
            ['\uD83E\uDDAD', 'seal', 'animal creature sea lion', 0],
            ['\uD83D\uDC1F', 'fish', 'animal food nature freshwater pisces zodiac', 0],
            ['\uD83D\uDC20', 'tropical fish', 'animal swim ocean beach nemo blue', 0],
            ['\uD83D\uDC21', 'blowfish', 'animal nature food sea ocean fish', 0],
            ['\uD83E\uDD88', 'shark', 'animal nature fish sea ocean jaws', 0],
            ['\uD83D\uDC19', 'octopus', 'animal creature ocean sea nature beach', 0],
            ['\uD83D\uDC1A', 'spiral shell', 'nature sea beach seashell', 0],
            ['\uD83E\uDEB8', 'coral', 'ocean sea reef', 0],
            ['\uD83E\uDEBC', 'jellyfish', 'sting tentacles', 0],
            ['\uD83E\uDD80', 'crab', 'animal crustacean cancer zodiac', 0],
            ['\uD83E\uDD9E', 'lobster', 'animal nature bisque claws seafood', 0],
            ['\uD83E\uDD90', 'shrimp', 'animal ocean nature seafood food prawn', 0],
            ['\uD83E\uDD91', 'squid', 'animal nature ocean sea food molusc', 0],
            ['\uD83E\uDDAA', 'oyster', 'food diving pearl', 0],
            ['\uD83D\uDC0C', 'snail', 'slow animal shell garden slug', 0],
            ['\uD83E\uDD8B', 'butterfly', 'animal insect nature caterpillar pretty', 0],
            ['\uD83D\uDC1B', 'bug', 'animal insect nature worm caterpillar', 0],
            ['\uD83D\uDC1C', 'ant', 'animal insect nature bug', 0],
            ['\uD83D\uDC1D', 'honeybee', 'animal insect nature bug spring honey', 0],
            ['\uD83E\uDEB2', 'beetle', 'insect bug', 0],
            ['\uD83D\uDC1E', 'lady beetle', 'animal insect nature ladybug bug ladybird', 0],
            ['\uD83E\uDD97', 'cricket', 'animal chirp grasshopper insect orthoptera', 0],
            ['\uD83E\uDEB3', 'cockroach', 'insect pests pest roach', 0],
            ['\uD83D\uDD77\uFE0F', 'spider', 'animal arachnid insect', 0],
            ['\uD83D\uDD78\uFE0F', 'spider web', 'animal insect arachnid silk cobweb spiderweb', 0],
            ['\uD83E\uDD82', 'scorpion', 'animal arachnid scorpio scorpius zodiac', 0],
            ['\uD83E\uDD9F', 'mosquito', 'animal nature insect malaria disease fever', 0],
            ['\uD83E\uDEB0', 'fly', 'insect disease maggot pest rotting', 0],
            ['\uD83E\uDEB1', 'worm', 'animal annelid earthworm parasite', 0],
            ['\uD83E\uDDA0', 'microbe', 'amoeba bacteria germs virus covid cell', 0],
            ['\uD83D\uDC90', 'bouquet', 'flowers nature spring flower plant romance', 0],
            ['\uD83C\uDF38', 'cherry blossom', 'nature plant spring flower pink sakura', 0],
            ['\uD83D\uDCAE', 'white flower', 'japanese spring blossom cherry doily done', 0],
            ['\uD83E\uDEB7', 'lotus', 'flower calm meditation buddhism hinduism india', 0],
            ['\uD83C\uDFF5\uFE0F', 'rosette', 'flower decoration military plant', 0],
            ['\uD83C\uDF39', 'rose', 'flowers valentines love spring flower plant', 0],
            ['\uD83E\uDD40', 'wilted flower', 'plant nature rose dead drooping', 0],
            ['\uD83C\uDF3A', 'hibiscus', 'plant vegetable flowers beach flower', 0],
            ['\uD83C\uDF3B', 'sunflower', 'nature plant fall flower sun yellow', 0],
            ['\uD83C\uDF3C', 'blossom', 'nature flowers yellow blossoming\u00A0flower daisy flower', 0],
            ['\uD83C\uDF37', 'tulip', 'flowers plant nature summer spring flower', 0],
            ['\uD83E\uDEBB', 'hyacinth', 'flower lavender', 0],
            ['\uD83C\uDF31', 'seedling', 'plant nature grass lawn spring sprout', 0],
            ['\uD83E\uDEB4', 'potted plant', 'greenery house boring grow houseplant nurturing', 0],
            ['\uD83C\uDF32', 'evergreen tree', 'plant nature fir pine wood', 0],
            ['\uD83C\uDF33', 'deciduous tree', 'plant nature rounded shedding wood', 0],
            ['\uD83C\uDF34', 'palm tree', 'plant vegetable nature summer beach mojito', 0],
            ['\uD83C\uDF35', 'cactus', 'vegetable plant nature desert', 0],
            ['\uD83C\uDF3E', 'sheaf of rice', 'nature plant crop ear farming grain', 0],
            ['\uD83C\uDF3F', 'herb', 'vegetable plant medicine weed grass lawn', 0],
            ['\u2618\uFE0F', 'shamrock', 'vegetable plant nature irish clover trefoil', 0],
            ['\uD83C\uDF40', 'four leaf clover', 'vegetable plant nature lucky irish ireland', 0],
            ['\uD83C\uDF41', 'maple leaf', 'nature plant vegetable ca fall canada', 0],
            ['\uD83C\uDF42', 'fallen leaf', 'nature plant vegetable leaves autumn brown', 0],
            ['\uD83C\uDF43', 'leaf fluttering in wind', 'nature plant tree vegetable grass lawn', 0],
            ['\uD83E\uDEB9', 'empty nest', 'bird nesting', 0],
            ['\uD83E\uDEBA', 'nest with eggs', 'bird nesting', 0],
            ['\uD83C\uDF44', 'mushroom', 'plant vegetable fungus shroom toadstool', 0],
            ['\uD83E\uDEBE', 'leafless tree', '', 0],
        ] },
        { icon: '\uD83C\uDF54', name: 'Food & drink', emojis: [
            ['\uD83C\uDF47', 'grapes', 'fruit food wine grape plant', 0],
            ['\uD83C\uDF48', 'melon', 'fruit nature food cantaloupe honeydew muskmelon', 0],
            ['\uD83C\uDF49', 'watermelon', 'fruit food picnic summer plant', 0],
            ['\uD83C\uDF4A', 'tangerine', 'food fruit nature orange mandarin plant', 0],
            ['\uD83C\uDF4B', 'lemon', 'fruit nature citrus lemonade plant', 0],
            ['\uD83C\uDF4B\u200D\uD83D\uDFE9', 'lime', 'fruit acidic citric', 0],
            ['\uD83C\uDF4C', 'banana', 'fruit food monkey plant plantain', 0],
            ['\uD83C\uDF4D', 'pineapple', 'fruit nature food plant', 0],
            ['\uD83E\uDD6D', 'mango', 'fruit food tropical', 0],
            ['\uD83C\uDF4E', 'red apple', 'fruit mac school delicious plant', 0],
            ['\uD83C\uDF4F', 'green apple', 'fruit nature delicious golden granny plant', 0],
            ['\uD83C\uDF50', 'pear', 'fruit nature food plant', 0],
            ['\uD83C\uDF51', 'peach', 'fruit nature food bottom butt plant', 0],
            ['\uD83C\uDF52', 'cherries', 'food fruit berries cherry plant red', 0],
            ['\uD83C\uDF53', 'strawberry', 'fruit food nature berry plant', 0],
            ['\uD83E\uDED0', 'blueberries', 'fruit berry bilberry blue blueberry', 0],
            ['\uD83E\uDD5D', 'kiwi fruit', 'food chinese gooseberry kiwifruit', 0],
            ['\uD83C\uDF45', 'tomato', 'fruit vegetable nature food plant', 0],
            ['\uD83E\uDED2', 'olive', 'fruit food olives', 0],
            ['\uD83E\uDD65', 'coconut', 'fruit nature food palm cocoanut colada', 0],
            ['\uD83E\uDD51', 'avocado', 'fruit food', 0],
            ['\uD83C\uDF46', 'eggplant', 'vegetable nature food aubergine phallic plant', 0],
            ['\uD83E\uDD54', 'potato', 'food tuber vegatable starch baked idaho', 0],
            ['\uD83E\uDD55', 'carrot', 'vegetable food orange', 0],
            ['\uD83C\uDF3D', 'ear of corn', 'food vegetable plant cob maize maze', 0],
            ['\uD83C\uDF36\uFE0F', 'hot pepper', 'food spicy chilli chili plant', 0],
            ['\uD83E\uDED1', 'bell pepper', 'fruit plant capsicum vegetable', 0],
            ['\uD83E\uDD52', 'cucumber', 'fruit food pickle gherkin vegetable', 0],
            ['\uD83E\uDD6C', 'leafy green', 'food vegetable plant bok choy cabbage kale', 0],
            ['\uD83E\uDD66', 'broccoli', 'fruit food vegetable cabbage wild', 0],
            ['\uD83E\uDDC4', 'garlic', 'food spice cook flavoring plant vegetable', 0],
            ['\uD83E\uDDC5', 'onion', 'cook food spice flavoring plant vegetable', 0],
            ['\uD83E\uDD5C', 'peanuts', 'food nut nuts peanut vegetable', 0],
            ['\uD83E\uDED8', 'beans', 'food kidney legume', 0],
            ['\uD83C\uDF30', 'chestnut', 'food squirrel acorn nut plant', 0],
            ['\uD83E\uDEDA', 'ginger root', 'spice yellow cooking gingerbread', 0],
            ['\uD83E\uDEDB', 'pea pod', 'cozy green', 0],
            ['\uD83C\uDF44\u200D\uD83D\uDFEB', 'brown mushroom', 'toadstool fungus', 0],
            ['\uD83E\uDEDC', 'root vegetable', 'radish', 0],
            ['\uD83C\uDF5E', 'bread', 'food wheat breakfast toast loaf', 0],
            ['\uD83E\uDD50', 'croissant', 'food bread french breakfast crescent roll', 0],
            ['\uD83E\uDD56', 'baguette bread', 'food french france bakery', 0],
            ['\uD83E\uDED3', 'flatbread', 'flour food bakery arepa bread flat', 0],
            ['\uD83E\uDD68', 'pretzel', 'food bread twisted germany bakery soft', 0],
            ['\uD83E\uDD6F', 'bagel', 'food bread bakery schmear jewish bakery breakfast', 0],
            ['\uD83E\uDD5E', 'pancakes', 'food breakfast flapjacks hotcakes brunch cr\u00EApe', 0],
            ['\uD83E\uDDC7', 'waffle', 'food breakfast brunch indecisive iron', 0],
            ['\uD83E\uDDC0', 'cheese wedge', 'food chadder swiss', 0],
            ['\uD83C\uDF56', 'meat on bone', 'good food drumstick barbecue bbq manga', 0],
            ['\uD83C\uDF57', 'poultry leg', 'food meat drumstick bird chicken turkey', 0],
            ['\uD83E\uDD69', 'cut of meat', 'food cow chop lambchop porkchop steak', 0],
            ['\uD83E\uDD53', 'bacon', 'food breakfast pork pig meat brunch', 0],
            ['\uD83C\uDF54', 'hamburger', 'meat fast food beef cheeseburger mcdonalds burger king', 0],
            ['\uD83C\uDF5F', 'french fries', 'chips snack fast food potato mcdonald\'s', 0],
            ['\uD83C\uDF55', 'pizza', 'food party italy cheese pepperoni slice', 0],
            ['\uD83C\uDF2D', 'hot dog', 'food frankfurter america hotdog redhot sausage', 0],
            ['\uD83E\uDD6A', 'sandwich', 'food lunch bread toast bakery cheese', 0],
            ['\uD83C\uDF2E', 'taco', 'food mexican', 0],
            ['\uD83C\uDF2F', 'burrito', 'food mexican wrap', 0],
            ['\uD83E\uDED4', 'tamale', 'food masa mexican tamal wrapped', 0],
            ['\uD83E\uDD59', 'stuffed flatbread', 'food gyro mediterranean doner falafel kebab', 0],
            ['\uD83E\uDDC6', 'falafel', 'food mediterranean chickpea falfel meatball', 0],
            ['\uD83E\uDD5A', 'egg', 'food chicken breakfast easter egg', 0],
            ['\uD83C\uDF73', 'cooking', 'food breakfast kitchen egg skillet fried', 0],
            ['\uD83E\uDD58', 'shallow pan of food', 'cooking casserole paella skillet curry', 0],
            ['\uD83C\uDF72', 'pot of food', 'meat soup hot pot bowl stew', 0],
            ['\uD83E\uDED5', 'fondue', 'cheese pot food chocolate melted swiss', 0],
            ['\uD83E\uDD63', 'bowl with spoon', 'food breakfast cereal oatmeal porridge congee', 0],
            ['\uD83E\uDD57', 'green salad', 'food healthy lettuce vegetable', 0],
            ['\uD83C\uDF7F', 'popcorn', 'food movie theater films snack drama corn', 0],
            ['\uD83E\uDDC8', 'butter', 'food cook dairy', 0],
            ['\uD83E\uDDC2', 'salt', 'condiment shaker', 0],
            ['\uD83E\uDD6B', 'canned food', 'soup tomatoes can preserve tin tinned', 0],
            ['\uD83C\uDF71', 'bento box', 'food japanese lunch assets', 0],
            ['\uD83C\uDF58', 'rice cracker', 'food japanese snack senbei', 0],
            ['\uD83C\uDF59', 'rice ball', 'food japanese onigiri omusubi', 0],
            ['\uD83C\uDF5A', 'cooked rice', 'food asian boiled bowl steamed', 0],
            ['\uD83C\uDF5B', 'curry rice', 'food spicy hot indian', 0],
            ['\uD83C\uDF5C', 'steaming bowl', 'food japanese noodle chopsticks ramen noodles', 0],
            ['\uD83C\uDF5D', 'spaghetti', 'food italian pasta noodle', 0],
            ['\uD83C\uDF60', 'roasted sweet potato', 'food nature plant goguma yam', 0],
            ['\uD83C\uDF62', 'oden', 'skewer food japanese kebab seafood stick', 0],
            ['\uD83C\uDF63', 'sushi', 'food fish japanese rice sashimi seafood', 0],
            ['\uD83C\uDF64', 'fried shrimp', 'food animal appetizer summer prawn tempura', 0],
            ['\uD83C\uDF65', 'fish cake with swirl', 'food japan sea beach narutomaki pink', 0],
            ['\uD83E\uDD6E', 'moon cake', 'food autumn dessert festival mooncake yu\u00E8b\u01D0ng', 0],
            ['\uD83C\uDF61', 'dango', 'food dessert sweet japanese barbecue meat', 0],
            ['\uD83E\uDD5F', 'dumpling', 'food empanada pierogi potsticker gyoza gy\u014Dza', 0],
            ['\uD83E\uDD60', 'fortune cookie', 'food prophecy dessert', 0],
            ['\uD83E\uDD61', 'takeout box', 'food leftovers chinese container out oyster', 0],
            ['\uD83C\uDF66', 'soft ice cream', 'food hot dessert summer icecream mr.', 0],
            ['\uD83C\uDF67', 'shaved ice', 'hot dessert summer cone snow sweet', 0],
            ['\uD83C\uDF68', 'ice cream', 'food hot dessert bowl sweet', 0],
            ['\uD83C\uDF69', 'doughnut', 'food dessert snack sweet donut breakfast', 0],
            ['\uD83C\uDF6A', 'cookie', 'food snack oreo chocolate sweet dessert', 0],
            ['\uD83C\uDF82', 'birthday cake', 'food dessert candles celebration party pastry', 0],
            ['\uD83C\uDF70', 'shortcake', 'food dessert cake pastry piece slice', 0],
            ['\uD83E\uDDC1', 'cupcake', 'food dessert bakery sweet cake fairy', 0],
            ['\uD83E\uDD67', 'pie', 'food dessert pastry filling sweet', 0],
            ['\uD83C\uDF6B', 'chocolate bar', 'food snack dessert sweet candy', 0],
            ['\uD83C\uDF6C', 'candy', 'snack dessert sweet lolly', 0],
            ['\uD83C\uDF6D', 'lollipop', 'food snack candy sweet dessert lollypop', 0],
            ['\uD83C\uDF6E', 'custard', 'dessert food pudding flan caramel creme', 0],
            ['\uD83C\uDF6F', 'honey pot', 'bees sweet kitchen honeypot', 0],
            ['\uD83C\uDF7C', 'baby bottle', 'food container milk drink feeding', 0],
            ['\uD83E\uDD5B', 'glass of milk', 'beverage drink cow', 0],
            ['\u2615', 'hot beverage', 'caffeine latte espresso coffee mug cafe', 0],
            ['\uD83E\uDED6', 'teapot', 'drink hot kettle pot tea', 0],
            ['\uD83C\uDF75', 'teacup without handle', 'drink bowl breakfast green british beverage', 0],
            ['\uD83C\uDF76', 'sake', 'wine drink drunk beverage japanese alcohol', 0],
            ['\uD83C\uDF7E', 'bottle with popping cork', 'drink wine celebration bar bubbly champagne', 0],
            ['\uD83C\uDF77', 'wine glass', 'drink beverage drunk alcohol booze bar', 0],
            ['\uD83C\uDF78', 'cocktail glass', 'drink drunk alcohol beverage booze mojito', 0],
            ['\uD83C\uDF79', 'tropical drink', 'beverage cocktail summer beach alcohol booze', 0],
            ['\uD83C\uDF7A', 'beer mug', 'relax beverage drink drunk party pub', 0],
            ['\uD83C\uDF7B', 'clinking beer mugs', 'relax beverage drink drunk party pub', 0],
            ['\uD83E\uDD42', 'clinking glasses', 'beverage drink party alcohol celebrate cheers', 0],
            ['\uD83E\uDD43', 'tumbler glass', 'drink beverage drunk alcohol liquor booze', 0],
            ['\uD83E\uDED7', 'pouring liquid', 'cup water drink empty glass spill', 0],
            ['\uD83E\uDD64', 'cup with straw', 'drink soda go juice malt milkshake', 0],
            ['\uD83E\uDDCB', 'bubble tea', 'taiwan boba milk tea straw momi pearl', 0],
            ['\uD83E\uDDC3', 'beverage box', 'drink juice straw sweet', 0],
            ['\uD83E\uDDC9', 'mate', 'drink tea beverage bombilla chimarr\u00E3o cimarr\u00F3n', 0],
            ['\uD83E\uDDCA', 'ice', 'water cold cube iceberg', 0],
            ['\uD83E\uDD62', 'chopsticks', 'food hashi jeotgarak kuaizi', 0],
            ['\uD83C\uDF7D\uFE0F', 'fork and knife with plate', 'food eat meal lunch dinner restaurant', 0],
            ['\uD83C\uDF74', 'fork and knife', 'cutlery kitchen cooking silverware tableware', 0],
            ['\uD83E\uDD44', 'spoon', 'cutlery kitchen tableware', 0],
            ['\uD83D\uDD2A', 'kitchen knife', 'blade cutlery weapon butchers chop cooking', 0],
            ['\uD83E\uDED9', 'jar', 'container sauce condiment empty store', 0],
            ['\uD83C\uDFFA', 'amphora', 'vase jar aquarius cooking drink jug', 0],
        ] },
        { icon: '\uD83D\uDE97', name: 'Travel & places', emojis: [
            ['\uD83C\uDF0D', 'globe showing Europe-Africa', 'globe showing europe africa world earth international planet', 0],
            ['\uD83C\uDF0E', 'globe showing Americas', 'world usa earth international planet', 0],
            ['\uD83C\uDF0F', 'globe showing Asia-Australia', 'globe showing asia australia world east earth international planet', 0],
            ['\uD83C\uDF10', 'globe with meridians', 'earth international world internet interweb i18n', 0],
            ['\uD83D\uDDFA\uFE0F', 'world map', 'location direction travel', 0],
            ['\uD83D\uDDFE', 'map of Japan', 'nation country japanese asia silhouette', 0],
            ['\uD83E\uDDED', 'compass', 'magnetic navigation orienteering', 0],
            ['\uD83C\uDFD4\uFE0F', 'snow-capped mountain', 'snow capped mountain photo nature environment winter cold', 0],
            ['\u26F0\uFE0F', 'mountain', 'photo nature environment', 0],
            ['\uD83D\uDED8', 'landslide', 'disaster accident', 0],
            ['\uD83C\uDF0B', 'volcano', 'photo nature disaster eruption mountain weather', 0],
            ['\uD83D\uDDFB', 'mount fuji', 'photo mountain nature japanese capped san', 0],
            ['\uD83C\uDFD5\uFE0F', 'camping', 'photo outdoors tent campsite', 0],
            ['\uD83C\uDFD6\uFE0F', 'beach with umbrella', 'weather summer sunny sand mojito', 0],
            ['\uD83C\uDFDC\uFE0F', 'desert', 'photo warm saharah', 0],
            ['\uD83C\uDFDD\uFE0F', 'desert island', 'photo tropical mojito', 0],
            ['\uD83C\uDFDE\uFE0F', 'national park', 'photo environment nature', 0],
            ['\uD83C\uDFDF\uFE0F', 'stadium', 'photo place sports concert venue grandstand', 0],
            ['\uD83C\uDFDB\uFE0F', 'classical building', 'art culture history', 0],
            ['\uD83C\uDFD7\uFE0F', 'building construction', 'wip working progress crane architectural', 0],
            ['\uD83E\uDDF1', 'brick', 'bricks clay construction mortar wall infrastructure', 0],
            ['\uD83E\uDEA8', 'rock', 'stone boulder construction heavy solid', 0],
            ['\uD83E\uDEB5', 'wood', 'nature timber trunk construction log lumber', 0],
            ['\uD83D\uDED6', 'hut', 'house structure roundhouse yurt', 0],
            ['\uD83C\uDFD8\uFE0F', 'houses', 'buildings photo building group house', 0],
            ['\uD83C\uDFDA\uFE0F', 'derelict house', 'abandon evict broken building abandoned haunted', 0],
            ['\uD83C\uDFE0', 'house', 'building home', 0],
            ['\uD83C\uDFE1', 'house with garden', 'home plant nature building tree', 0],
            ['\uD83C\uDFE2', 'office building', 'bureau work city high rise', 0],
            ['\uD83C\uDFE3', 'Japanese post office', 'building envelope communication japan mark postal', 0],
            ['\uD83C\uDFE4', 'post office', 'building email european', 0],
            ['\uD83C\uDFE5', 'hospital', 'building health surgery doctor cross emergency', 0],
            ['\uD83C\uDFE6', 'bank', 'building money sales cash business enterprise', 0],
            ['\uD83C\uDFE8', 'hotel', 'building accomodation checkin accommodation h', 0],
            ['\uD83C\uDFE9', 'love hotel', 'like affection dating building heart hospital', 0],
            ['\uD83C\uDFEA', 'convenience store', 'building shopping groceries corner e eleven\u00AE', 0],
            ['\uD83C\uDFEB', 'school', 'building student education learn teach clock', 0],
            ['\uD83C\uDFEC', 'department store', 'building shopping mall center shops', 0],
            ['\uD83C\uDFED', 'factory', 'building industry pollution smoke industrial smog', 0],
            ['\uD83C\uDFEF', 'Japanese castle', 'photo building fortress', 0],
            ['\uD83C\uDFF0', 'castle', 'building royalty history european turrets', 0],
            ['\uD83D\uDC92', 'wedding', 'love like affection couple marriage bride', 0],
            ['\uD83D\uDDFC', 'Tokyo tower', 'photo japanese eiffel red', 0],
            ['\uD83D\uDDFD', 'Statue of Liberty', 'american newyork new york', 0],
            ['\u26EA', 'church', 'building religion christ christian cross', 0],
            ['\uD83D\uDD4C', 'mosque', 'islam worship minaret domed muslim religion', 0],
            ['\uD83D\uDED5', 'hindu temple', 'religion', 0],
            ['\uD83D\uDD4D', 'synagogue', 'judaism worship temple jewish jew religion', 0],
            ['\u26E9\uFE0F', 'shinto shrine', 'temple japan kyoto kami michi no', 0],
            ['\uD83D\uDD4B', 'kaaba', 'mecca mosque islam muslim religion', 0],
            ['\u26F2', 'fountain', 'photo summer water fresh feature park', 0],
            ['\u26FA', 'tent', 'photo camping outdoors', 0],
            ['\uD83C\uDF01', 'foggy', 'photo mountain bridge city fog fog\u00A0bridge', 0],
            ['\uD83C\uDF03', 'night with stars', 'evening city downtown star starry weather', 0],
            ['\uD83C\uDFD9\uFE0F', 'cityscape', 'photo night life urban building city skyline', 0],
            ['\uD83C\uDF04', 'sunrise over mountains', 'view vacation photo morning mountain sun', 0],
            ['\uD83C\uDF05', 'sunrise', 'morning view vacation photo sun sunset', 0],
            ['\uD83C\uDF06', 'cityscape at dusk', 'photo evening sky buildings building city', 0],
            ['\uD83C\uDF07', 'sunset', 'photo good morning dawn building buildings city', 0],
            ['\uD83C\uDF09', 'bridge at night', 'photo sanfrancisco gate golden weather', 0],
            ['\u2668\uFE0F', 'hot springs', 'bath warm relax hotsprings onsen steam', 0],
            ['\uD83C\uDFA0', 'carousel horse', 'photo carnival activity entertainment fairground go', 0],
            ['\uD83D\uDEDD', 'playground slide', 'fun park amusement play', 0],
            ['\uD83C\uDFA1', 'ferris wheel', 'photo carnival londoneye activity amusement big', 0],
            ['\uD83C\uDFA2', 'roller coaster', 'carnival playground photo fun activity amusement', 0],
            ['\uD83D\uDC88', 'barber pole', 'hair salon style barber\'s haircut hairdresser', 0],
            ['\uD83C\uDFAA', 'circus tent', 'festival carnival party activity big entertainment', 0],
            ['\uD83D\uDE82', 'locomotive', 'transportation vehicle train engine railway steam', 0],
            ['\uD83D\uDE83', 'railway car', 'transportation vehicle carriage electric railcar railroad', 0],
            ['\uD83D\uDE84', 'high-speed train', 'high speed train transportation vehicle bullettrain railway shinkansen', 0],
            ['\uD83D\uDE85', 'bullet train', 'transportation vehicle speed fast public travel', 0],
            ['\uD83D\uDE86', 'train', 'transportation vehicle diesel electric passenger railway', 0],
            ['\uD83D\uDE87', 'metro', 'transportation blue-square mrt underground tube subway', 0],
            ['\uD83D\uDE88', 'light rail', 'transportation vehicle railway', 0],
            ['\uD83D\uDE89', 'station', 'transportation vehicle public platform railway train', 0],
            ['\uD83D\uDE8A', 'tram', 'transportation vehicle trolleybus', 0],
            ['\uD83D\uDE9D', 'monorail', 'transportation vehicle', 0],
            ['\uD83D\uDE9E', 'mountain railway', 'transportation vehicle car funicular train', 0],
            ['\uD83D\uDE8B', 'tram car', 'transportation vehicle carriage public travel train', 0],
            ['\uD83D\uDE8C', 'bus', 'car vehicle transportation school', 0],
            ['\uD83D\uDE8D', 'oncoming bus', 'vehicle transportation front', 0],
            ['\uD83D\uDE8E', 'trolleybus', 'bart transportation vehicle bus electric\u00A0bus tram', 0],
            ['\uD83D\uDE90', 'minibus', 'vehicle car transportation bus minivan mover', 0],
            ['\uD83D\uDE91', 'ambulance', 'health 911 hospital vehicle', 0],
            ['\uD83D\uDE92', 'fire engine', 'transportation cars vehicle department truck', 0],
            ['\uD83D\uDE93', 'police car', 'vehicle cars transportation law legal enforcement', 0],
            ['\uD83D\uDE94', 'oncoming police car', 'vehicle law legal enforcement 911 front\u00A0of', 0],
            ['\uD83D\uDE95', 'taxi', 'uber vehicle cars transportation new side', 0],
            ['\uD83D\uDE96', 'oncoming taxi', 'vehicle cars uber front taxicab', 0],
            ['\uD83D\uDE97', 'automobile', 'red transportation vehicle car side', 0],
            ['\uD83D\uDE98', 'oncoming automobile', 'car vehicle transportation front', 0],
            ['\uD83D\uDE99', 'sport utility vehicle', 'transportation blue campervan car motorhome recreational', 0],
            ['\uD83D\uDEFB', 'pickup truck', 'car transportation vehicle', 0],
            ['\uD83D\uDE9A', 'delivery truck', 'cars transportation vehicle resources', 0],
            ['\uD83D\uDE9B', 'articulated lorry', 'vehicle cars transportation express green semi', 0],
            ['\uD83D\uDE9C', 'tractor', 'vehicle car farming agriculture farm', 0],
            ['\uD83C\uDFCE\uFE0F', 'racing car', 'sports race fast formula f1 one', 0],
            ['\uD83C\uDFCD\uFE0F', 'motorcycle', 'race sports fast motorbike racing', 0],
            ['\uD83D\uDEF5', 'motor scooter', 'vehicle vespa sasha bike cycle', 0],
            ['\uD83E\uDDBD', 'manual wheelchair', 'accessibility', 0],
            ['\uD83E\uDDBC', 'motorized wheelchair', 'accessibility', 0],
            ['\uD83D\uDEFA', 'auto rickshaw', 'move transportation tuk', 0],
            ['\uD83D\uDEB2', 'bicycle', 'bike sports exercise hipster push vehicle', 0],
            ['\uD83D\uDEF4', 'kick scooter', 'vehicle razor', 0],
            ['\uD83D\uDEF9', 'skateboard', 'board skate', 0],
            ['\uD83D\uDEFC', 'roller skate', 'footwear sports derby inline', 0],
            ['\uD83D\uDE8F', 'bus stop', 'transportation wait busstop', 0],
            ['\uD83D\uDEE3\uFE0F', 'motorway', 'road cupertino interstate highway', 0],
            ['\uD83D\uDEE4\uFE0F', 'railway track', 'train transportation', 0],
            ['\uD83D\uDEE2\uFE0F', 'oil drum', 'barrell', 0],
            ['\u26FD', 'fuel pump', 'gas station petroleum diesel fuelpump petrol', 0],
            ['\uD83D\uDEDE', 'wheel', 'car transport circle tire turn', 0],
            ['\uD83D\uDEA8', 'police car light', 'ambulance 911 emergency alert error pinged', 0],
            ['\uD83D\uDEA5', 'horizontal traffic light', 'transportation signal', 0],
            ['\uD83D\uDEA6', 'vertical traffic light', 'transportation driving semaphore signal', 0],
            ['\uD83D\uDED1', 'stop sign', 'octagonal', 0],
            ['\uD83D\uDEA7', 'construction', 'wip progress caution warning barrier black', 0],
            ['\u2693', 'anchor', 'ship ferry sea boat admiralty fisherman', 0],
            ['\uD83D\uDEDF', 'ring buoy', 'life saver life preserver float rescue safety', 0],
            ['\u26F5', 'sailboat', 'ship summer transportation water sailing boat', 0],
            ['\uD83D\uDEF6', 'canoe', 'boat paddle water ship', 0],
            ['\uD83D\uDEA4', 'speedboat', 'ship transportation vehicle summer boat motorboat', 0],
            ['\uD83D\uDEF3\uFE0F', 'passenger ship', 'yacht cruise ferry vehicle', 0],
            ['\u26F4\uFE0F', 'ferry', 'boat ship yacht passenger', 0],
            ['\uD83D\uDEE5\uFE0F', 'motor boat', 'ship motorboat vehicle', 0],
            ['\uD83D\uDEA2', 'ship', 'transportation titanic deploy boat cruise passenger', 0],
            ['\u2708\uFE0F', 'airplane', 'vehicle transportation flight fly aeroplane plane', 0],
            ['\uD83D\uDEE9\uFE0F', 'small airplane', 'flight transportation fly vehicle aeroplane plane', 0],
            ['\uD83D\uDEEB', 'airplane departure', 'airport flight landing aeroplane departures off', 0],
            ['\uD83D\uDEEC', 'airplane arrival', 'airport flight boarding aeroplane arrivals arriving', 0],
            ['\uD83E\uDE82', 'parachute', 'fly glide hang parasail skydive', 0],
            ['\uD83D\uDCBA', 'seat', 'sit airplane transport bus flight fly', 0],
            ['\uD83D\uDE81', 'helicopter', 'transportation vehicle fly', 0],
            ['\uD83D\uDE9F', 'suspension railway', 'vehicle transportation', 0],
            ['\uD83D\uDEA0', 'mountain cableway', 'transportation vehicle ski cable gondola', 0],
            ['\uD83D\uDEA1', 'aerial tramway', 'transportation vehicle ski cable car gondola', 0],
            ['\uD83D\uDEF0\uFE0F', 'satellite', 'communication gps orbit spaceflight nasa iss', 0],
            ['\uD83D\uDE80', 'rocket', 'launch ship staffmode nasa outer space outer space', 0],
            ['\uD83D\uDEF8', 'flying saucer', 'transportation vehicle ufo alien extraterrestrial fantasy', 0],
            ['\uD83D\uDECE\uFE0F', 'bellhop bell', 'service hotel', 0],
            ['\uD83E\uDDF3', 'luggage', 'packing travel suitcase', 0],
            ['\u231B', 'hourglass done', 'time clock oldschool limit exam quiz', 0],
            ['\u23F3', 'hourglass not done', 'oldschool time countdown flowing sand timer', 0],
            ['\u231A', 'watch', 'time accessories apple clock timepiece wrist', 0],
            ['\u23F0', 'alarm clock', 'time wake morning', 0],
            ['\u23F1\uFE0F', 'stopwatch', 'time deadline clock', 0],
            ['\u23F2\uFE0F', 'timer clock', 'alarm', 0],
            ['\uD83D\uDD70\uFE0F', 'mantelpiece clock', 'time', 0],
            ['\uD83D\uDD5B', 'twelve o\u2019clock', 'twelve o clock 12 00:00 0000 12:00 1200', 0],
            ['\uD83D\uDD67', 'twelve-thirty', 'twelve thirty 00:30 0030 12:30 1230 time', 0],
            ['\uD83D\uDD50', 'one o\u2019clock', 'one o clock 1 1:00 100 13:00 1300', 0],
            ['\uD83D\uDD5C', 'one-thirty', 'one thirty 1:30 130 13:30 1330 time', 0],
            ['\uD83D\uDD51', 'two o\u2019clock', 'two o clock 2 2:00 200 14:00 1400', 0],
            ['\uD83D\uDD5D', 'two-thirty', 'two thirty 2:30 230 14:30 1430 time', 0],
            ['\uD83D\uDD52', 'three o\u2019clock', 'three o clock 3 3:00 300 15:00 1500', 0],
            ['\uD83D\uDD5E', 'three-thirty', 'three thirty 3:30 330 15:30 1530 time', 0],
            ['\uD83D\uDD53', 'four o\u2019clock', 'four o clock 4 4:00 400 16:00 1600', 0],
            ['\uD83D\uDD5F', 'four-thirty', 'four thirty 4:30 430 16:30 1630 time', 0],
            ['\uD83D\uDD54', 'five o\u2019clock', 'five o clock 5 5:00 500 17:00 1700', 0],
            ['\uD83D\uDD60', 'five-thirty', 'five thirty 5:30 530 17:30 1730 time', 0],
            ['\uD83D\uDD55', 'six o\u2019clock', 'six o clock 6 6:00 600 18:00 1800', 0],
            ['\uD83D\uDD61', 'six-thirty', 'six thirty 6:30 630 18:30 1830 time', 0],
            ['\uD83D\uDD56', 'seven o\u2019clock', 'seven o clock 7 7:00 700 19:00 1900', 0],
            ['\uD83D\uDD62', 'seven-thirty', 'seven thirty 7:30 730 19:30 1930 time', 0],
            ['\uD83D\uDD57', 'eight o\u2019clock', 'eight o clock 8 8:00 800 20:00 2000', 0],
            ['\uD83D\uDD63', 'eight-thirty', 'eight thirty 8:30 830 20:30 2030 time', 0],
            ['\uD83D\uDD58', 'nine o\u2019clock', 'nine o clock 9 9:00 900 21:00 2100', 0],
            ['\uD83D\uDD64', 'nine-thirty', 'nine thirty 9:30 930 21:30 2130 time', 0],
            ['\uD83D\uDD59', 'ten o\u2019clock', 'ten o clock 10 10:00 1000 22:00 2200', 0],
            ['\uD83D\uDD65', 'ten-thirty', 'ten thirty 10:30 1030 22:30 2230 time', 0],
            ['\uD83D\uDD5A', 'eleven o\u2019clock', 'eleven o clock 11 11:00 1100 23:00 2300', 0],
            ['\uD83D\uDD66', 'eleven-thirty', 'eleven thirty 11:30 1130 23:30 2330 time', 0],
            ['\uD83C\uDF11', 'new moon', 'nature twilight planet space night evening', 0],
            ['\uD83C\uDF12', 'waxing crescent moon', 'nature twilight planet space night evening', 0],
            ['\uD83C\uDF13', 'first quarter moon', 'nature twilight planet space night evening', 0],
            ['\uD83C\uDF14', 'waxing gibbous moon', 'nature night sky gray twilight planet', 0],
            ['\uD83C\uDF15', 'full moon', 'nature yellow twilight planet space night', 0],
            ['\uD83C\uDF16', 'waning gibbous moon', 'nature twilight planet space night evening', 0],
            ['\uD83C\uDF17', 'last quarter moon', 'nature twilight planet space night evening', 0],
            ['\uD83C\uDF18', 'waning crescent moon', 'nature twilight planet space night evening', 0],
            ['\uD83C\uDF19', 'crescent moon', 'night sleep sky evening magic space', 0],
            ['\uD83C\uDF1A', 'new moon face', 'nature twilight planet space night evening', 0],
            ['\uD83C\uDF1B', 'first quarter moon face', 'nature twilight planet space night evening', 0],
            ['\uD83C\uDF1C', 'last quarter moon face', 'nature twilight planet space night evening', 0],
            ['\uD83C\uDF21\uFE0F', 'thermometer', 'weather temperature hot cold', 0],
            ['\u2600\uFE0F', 'sun', 'weather nature brightness summer beach spring', 0],
            ['\uD83C\uDF1D', 'full moon face', 'nature twilight planet space night evening', 0],
            ['\uD83C\uDF1E', 'sun with face', 'nature morning sky bright smiley smiling', 0],
            ['\uD83E\uDE90', 'ringed planet', 'outerspace planets saturn saturnine space', 0],
            ['\u2B50', 'star', 'night yellow gold medium white', 0],
            ['\uD83C\uDF1F', 'glowing star', 'night sparkle awesome good magic glittery', 0],
            ['\uD83C\uDF20', 'shooting star', 'night photo activity falling meteoroid space', 0],
            ['\uD83C\uDF0C', 'milky way', 'photo space stars galaxy night sky', 0],
            ['\u2601\uFE0F', 'cloud', 'weather sky cloudy overcast', 0],
            ['\u26C5', 'sun behind cloud', 'weather nature cloudy morning fall spring', 0],
            ['\u26C8\uFE0F', 'cloud with lightning and rain', 'weather thunder', 0],
            ['\uD83C\uDF24\uFE0F', 'sun behind small cloud', 'weather white', 0],
            ['\uD83C\uDF25\uFE0F', 'sun behind large cloud', 'weather white', 0],
            ['\uD83C\uDF26\uFE0F', 'sun behind rain cloud', 'weather white', 0],
            ['\uD83C\uDF27\uFE0F', 'cloud with rain', 'weather', 0],
            ['\uD83C\uDF28\uFE0F', 'cloud with snow', 'weather cold', 0],
            ['\uD83C\uDF29\uFE0F', 'cloud with lightning', 'weather thunder', 0],
            ['\uD83C\uDF2A\uFE0F', 'tornado', 'weather cyclone twister cloud whirlwind', 0],
            ['\uD83C\uDF2B\uFE0F', 'fog', 'weather cloud', 0],
            ['\uD83C\uDF2C\uFE0F', 'wind face', 'gust air blow blowing cloud mother', 0],
            ['\uD83C\uDF00', 'cyclone', 'weather swirl blue cloud vortex spiral', 0],
            ['\uD83C\uDF08', 'rainbow', 'nature happy unicorn face photo sky spring', 0],
            ['\uD83C\uDF02', 'closed umbrella', 'weather rain drizzle clothing collapsed\u00A0umbrella pink', 0],
            ['\u2602\uFE0F', 'umbrella', 'weather spring clothing open rain', 0],
            ['\u2614', 'umbrella with rain drops', 'rainy weather spring clothing drop raining', 0],
            ['\u26F1\uFE0F', 'umbrella on ground', 'weather summer beach parasol rain sun', 0],
            ['\u26A1', 'high voltage', 'thunder weather lightning bolt fast zap danger', 0],
            ['\u2744\uFE0F', 'snowflake', 'winter season cold weather christmas xmas', 0],
            ['\u2603\uFE0F', 'snowman', 'winter season cold weather christmas xmas', 0],
            ['\u26C4', 'snowman without snow', 'winter season cold weather christmas xmas', 0],
            ['\u2604\uFE0F', 'comet', 'space', 0],
            ['\uD83D\uDD25', 'fire', 'hot cook flame burn lit snapstreak', 0],
            ['\uD83D\uDCA7', 'droplet', 'water drip faucet spring cold comic', 0],
            ['\uD83C\uDF0A', 'water wave', 'sea nature tsunami disaster beach ocean', 0],
        ] },
        { icon: '\u26BD', name: 'Activities', emojis: [
            ['\uD83C\uDF83', 'jack-o-lantern', 'jack o lantern halloween light pumpkin creepy fall', 0],
            ['\uD83C\uDF84', 'Christmas tree', 'festival vacation december xmas celebration activity', 0],
            ['\uD83C\uDF86', 'fireworks', 'photo festival carnival congratulations activity celebration', 0],
            ['\uD83C\uDF87', 'sparkler', 'stars night shine activity celebration entertainment', 0],
            ['\uD83E\uDDE8', 'firecracker', 'dynamite boom explode explosion explosive fireworks', 0],
            ['\u2728', 'sparkles', 'stars shine shiny cool awesome good', 0],
            ['\uD83C\uDF88', 'balloon', 'party celebration birthday circus activity entertainment', 0],
            ['\uD83C\uDF89', 'party popper', 'congratulations birthday magic circus celebration tada', 0],
            ['\uD83C\uDF8A', 'confetti ball', 'festival party birthday circus activity celebration', 0],
            ['\uD83C\uDF8B', 'tanabata tree', 'plant nature branch summer bamboo wish', 0],
            ['\uD83C\uDF8D', 'pine decoration', 'japanese plant nature vegetable panda new years', 0],
            ['\uD83C\uDF8E', 'Japanese dolls', 'toy kimono activity celebration doll entertainment', 0],
            ['\uD83C\uDF8F', 'carp streamer', 'fish japanese koinobori banner activity celebration', 0],
            ['\uD83C\uDF90', 'wind chime', 'nature ding spring bell activity celebration', 0],
            ['\uD83C\uDF91', 'moon viewing ceremony', 'photo japan asia tsukimi activity autumn', 0],
            ['\uD83E\uDDE7', 'red envelope', 'gift ang good h\u00F3ngb\u0101o lai luck', 0],
            ['\uD83C\uDF80', 'ribbon', 'decoration pink girl bowtie bow celebration', 0],
            ['\uD83C\uDF81', 'wrapped gift', 'present birthday christmas xmas box celebration', 0],
            ['\uD83C\uDF97\uFE0F', 'reminder ribbon', 'sports cause support awareness celebration', 0],
            ['\uD83C\uDF9F\uFE0F', 'admission tickets', 'sports concert entrance entertainment ticket', 0],
            ['\uD83C\uDFAB', 'ticket', 'event concert pass activity admission entertainment', 0],
            ['\uD83C\uDF96\uFE0F', 'military medal', 'award winning army celebration decoration medallion', 0],
            ['\uD83C\uDFC6', 'trophy', 'win award contest place ftw ceremony', 0],
            ['\uD83C\uDFC5', 'sports medal', 'award winning gold winner', 0],
            ['\uD83E\uDD47', '1st place medal', 'award winning first gold', 0],
            ['\uD83E\uDD48', '2nd place medal', 'award second silver', 0],
            ['\uD83E\uDD49', '3rd place medal', 'award third bronze', 0],
            ['\u26BD', 'soccer ball', 'sports football', 0],
            ['\u26BE', 'baseball', 'sports balls ball softball', 0],
            ['\uD83E\uDD4E', 'softball', 'sports balls ball game glove sport', 0],
            ['\uD83C\uDFC0', 'basketball', 'sports balls nba ball hoop orange', 0],
            ['\uD83C\uDFD0', 'volleyball', 'sports balls ball game', 0],
            ['\uD83C\uDFC8', 'american football', 'sports balls nfl ball gridiron superbowl', 0],
            ['\uD83C\uDFC9', 'rugby football', 'sports team ball league union', 0],
            ['\uD83C\uDFBE', 'tennis', 'sports balls green ball racket racquet', 0],
            ['\uD83E\uDD4F', 'flying disc', 'sports frisbee ultimate game golf sport', 0],
            ['\uD83C\uDFB3', 'bowling', 'sports fun play ball game pin', 0],
            ['\uD83C\uDFCF', 'cricket game', 'sports ball bat field', 0],
            ['\uD83C\uDFD1', 'field hockey', 'sports ball game stick', 0],
            ['\uD83C\uDFD2', 'ice hockey', 'sports game puck stick', 0],
            ['\uD83E\uDD4D', 'lacrosse', 'sports ball stick game goal sport', 0],
            ['\uD83C\uDFD3', 'ping pong', 'sports pingpong ball bat game paddle', 0],
            ['\uD83C\uDFF8', 'badminton', 'sports birdie game racquet shuttlecock', 0],
            ['\uD83E\uDD4A', 'boxing glove', 'sports fighting', 0],
            ['\uD83E\uDD4B', 'martial arts uniform', 'judo karate taekwondo', 0],
            ['\uD83E\uDD45', 'goal net', 'sports catch', 0],
            ['\u26F3', 'flag in hole', 'sports business summer golf', 0],
            ['\u26F8\uFE0F', 'ice skate', 'sports skating', 0],
            ['\uD83C\uDFA3', 'fishing pole', 'food hobby summer entertainment fish rod', 0],
            ['\uD83E\uDD3F', 'diving mask', 'sport ocean scuba snorkeling', 0],
            ['\uD83C\uDFBD', 'running shirt', 'play pageant athletics marathon sash singlet', 0],
            ['\uD83C\uDFBF', 'skis', 'sports winter cold snow boot ski', 0],
            ['\uD83D\uDEF7', 'sled', 'sleigh luge toboggan sledge', 0],
            ['\uD83E\uDD4C', 'curling stone', 'sports game rock', 0],
            ['\uD83C\uDFAF', 'bullseye', 'direct hit game play bar target activity', 0],
            ['\uD83E\uDE80', 'yo-yo', 'yo yo toy fluctuate yoyo', 0],
            ['\uD83E\uDE81', 'kite', 'wind fly soar toy', 0],
            ['\uD83D\uDD2B', 'water pistol', 'violence weapon revolver gun handgun shoot', 0],
            ['\uD83C\uDFB1', 'pool 8 ball', 'hobby game luck magic 8ball billiard', 0],
            ['\uD83D\uDD2E', 'crystal ball', 'disco party magic circus fortune teller clairvoyant', 0],
            ['\uD83E\uDE84', 'magic wand', 'supernature power witch wizard', 0],
            ['\uD83C\uDFAE', 'video game', 'play console ps4 controller entertainment gamepad', 0],
            ['\uD83D\uDD79\uFE0F', 'joystick', 'game play entertainment video', 0],
            ['\uD83C\uDFB0', 'slot machine', 'bet gamble vegas fruit machine luck casino', 0],
            ['\uD83C\uDFB2', 'game die', 'dice random tabletop play luck entertainment', 0],
            ['\uD83E\uDDE9', 'puzzle piece', 'interlocking clue jigsaw', 0],
            ['\uD83E\uDDF8', 'teddy bear', 'plush stuffed plaything toy', 0],
            ['\uD83E\uDE85', 'pi\u00F1ata', 'mexico candy celebration party', 0],
            ['\uD83E\uDEA9', 'mirror ball', 'disco dance party glitter', 0],
            ['\uD83E\uDE86', 'nesting dolls', 'matryoshka toy doll russia russian', 0],
            ['\u2660\uFE0F', 'spade suit', 'poker cards suits magic black card', 0],
            ['\u2665\uFE0F', 'heart suit', 'poker cards magic suits black card', 0],
            ['\u2666\uFE0F', 'diamond suit', 'poker cards magic suits black card', 0],
            ['\u2663\uFE0F', 'club suit', 'poker cards magic suits black card', 0],
            ['\u265F\uFE0F', 'chess pawn', 'expendable black dupe game piece', 0],
            ['\uD83C\uDCCF', 'joker', 'poker cards game play magic black', 0],
            ['\uD83C\uDC04', 'mahjong red dragon', 'game play chinese kanji tile', 0],
            ['\uD83C\uDFB4', 'flower playing cards', 'game sunset red activity card deck', 0],
            ['\uD83C\uDFAD', 'performing arts', 'acting theater drama activity art comedy', 0],
            ['\uD83D\uDDBC\uFE0F', 'framed picture', 'photography art frame museum painting', 0],
            ['\uD83C\uDFA8', 'artist palette', 'design paint draw colors activity art', 0],
            ['\uD83E\uDDF5', 'thread', 'needle sewing spool string crafts', 0],
            ['\uD83E\uDEA1', 'sewing needle', 'stitches embroidery sutures tailoring', 0],
            ['\uD83E\uDDF6', 'yarn', 'ball crochet knit crafts', 0],
            ['\uD83E\uDEA2', 'knot', 'rope scout tangled tie twine twist', 0],
        ] },
        { icon: '\uD83D\uDCA1', name: 'Objects', emojis: [
            ['\uD83D\uDC53', 'glasses', 'fashion accessories eyesight nerdy dork geek', 0],
            ['\uD83D\uDD76\uFE0F', 'sunglasses', 'face cool accessories dark eye eyewear', 0],
            ['\uD83E\uDD7D', 'goggles', 'eyes protection safety clothing eye swimming', 0],
            ['\uD83E\uDD7C', 'lab coat', 'doctor experiment scientist chemist clothing', 0],
            ['\uD83E\uDDBA', 'safety vest', 'protection emergency', 0],
            ['\uD83D\uDC54', 'necktie', 'shirt suitup formal fashion cloth business', 0],
            ['\uD83D\uDC55', 't-shirt', 't shirt fashion cloth casual tee clothing', 0],
            ['\uD83D\uDC56', 'jeans', 'fashion shopping clothing denim pants trousers', 0],
            ['\uD83E\uDDE3', 'scarf', 'neck winter clothes clothing', 0],
            ['\uD83E\uDDE4', 'gloves', 'hands winter clothes clothing hand', 0],
            ['\uD83E\uDDE5', 'coat', 'jacket clothing', 0],
            ['\uD83E\uDDE6', 'socks', 'stockings clothes clothing pair stocking', 0],
            ['\uD83D\uDC57', 'dress', 'clothes fashion shopping clothing gown skirt', 0],
            ['\uD83D\uDC58', 'kimono', 'dress fashion women female japanese clothing', 0],
            ['\uD83E\uDD7B', 'sari', 'dress clothing saree shari', 0],
            ['\uD83E\uDE71', 'one-piece swimsuit', 'one piece swimsuit fashion bathing clothing suit swim', 0],
            ['\uD83E\uDE72', 'briefs', 'clothing bathing brief suit swim swimsuit', 0],
            ['\uD83E\uDE73', 'shorts', 'clothing bathing pants suit swim swimsuit', 0],
            ['\uD83D\uDC59', 'bikini', 'swimming female woman girl fashion beach', 0],
            ['\uD83D\uDC5A', 'woman\u2019s clothes', 'woman s clothes fashion shopping bags female blouse clothing', 0],
            ['\uD83E\uDEAD', 'folding hand fan', 'flamenco hot sensu', 0],
            ['\uD83D\uDC5B', 'purse', 'fashion accessories money sales shopping clothing', 0],
            ['\uD83D\uDC5C', 'handbag', 'fashion accessory accessories shopping bag clothing', 0],
            ['\uD83D\uDC5D', 'clutch bag', 'accessories shopping clothing pouch small', 0],
            ['\uD83D\uDECD\uFE0F', 'shopping bags', 'mall buy purchase bag hotel', 0],
            ['\uD83C\uDF92', 'backpack', 'student education bag activity rucksack satchel', 0],
            ['\uD83E\uDE74', 'thong sandal', 'footwear summer beach flip flops jandals', 0],
            ['\uD83D\uDC5E', 'man\u2019s shoe', 'man s shoe fashion male brown clothing dress', 0],
            ['\uD83D\uDC5F', 'running shoe', 'shoes sports sneakers athletic clothing runner', 0],
            ['\uD83E\uDD7E', 'hiking boot', 'backpacking camping clothing', 0],
            ['\uD83E\uDD7F', 'flat shoe', 'ballet slip-on slipper clothing woman\u2019s', 0],
            ['\uD83D\uDC60', 'high-heeled shoe', 'high heeled shoe fashion shoes female pumps stiletto', 0],
            ['\uD83D\uDC61', 'woman\u2019s sandal', 'woman s sandal shoes fashion flip flops clothing heeled', 0],
            ['\uD83E\uDE70', 'ballet shoes', 'dance clothing pointe shoe', 0],
            ['\uD83D\uDC62', 'woman\u2019s boot', 'woman s boot shoes fashion boots clothing cowgirl', 0],
            ['\uD83E\uDEAE', 'hair pick', 'afro comb', 0],
            ['\uD83D\uDC51', 'crown', 'king kod leader royalty lord clothing', 0],
            ['\uD83D\uDC52', 'woman\u2019s hat', 'woman s hat fashion accessories female lady spring', 0],
            ['\uD83C\uDFA9', 'top hat', 'magic gentleman classy circus activity clothing', 0],
            ['\uD83C\uDF93', 'graduation cap', 'school college degree university hat legal', 0],
            ['\uD83E\uDDE2', 'billed cap', 'baseball clothing hat', 0],
            ['\uD83E\uDE96', 'military helmet', 'army protection soldier warrior', 0],
            ['\u26D1\uFE0F', 'rescue worker\u2019s helmet', 'rescue worker s helmet construction build aid cross face', 0],
            ['\uD83D\uDCFF', 'prayer beads', 'dhikr religious clothing necklace religion rosary', 0],
            ['\uD83D\uDC84', 'lipstick', 'female girl fashion woman cosmetics gloss', 0],
            ['\uD83D\uDC8D', 'ring', 'wedding propose marriage valentines diamond fashion', 0],
            ['\uD83D\uDC8E', 'gem stone', 'blue ruby diamond jewelry gemstone jewel', 0],
            ['\uD83D\uDD07', 'muted speaker', 'sound volume silence quiet cancellation mute', 0],
            ['\uD83D\uDD08', 'speaker low volume', 'sound silence broadcast soft', 0],
            ['\uD83D\uDD09', 'speaker medium volume', 'broadcast low one reduce sound wave', 0],
            ['\uD83D\uDD0A', 'speaker high volume', 'noise noisy broadcast entertainment increase loud', 0],
            ['\uD83D\uDCE2', 'loudspeaker', 'volume sound address announcement bullhorn communication', 0],
            ['\uD83D\uDCE3', 'megaphone', 'sound speaker volume bullhorn cheering communication', 0],
            ['\uD83D\uDCEF', 'postal horn', 'instrument music bugle communication entertainment french', 0],
            ['\uD83D\uDD14', 'bell', 'sound notification christmas xmas chime liberty', 0],
            ['\uD83D\uDD15', 'bell with slash', 'sound volume mute quiet silent cancellation', 0],
            ['\uD83C\uDFBC', 'musical score', 'treble clef compose activity entertainment music', 0],
            ['\uD83C\uDFB5', 'musical note', 'score tone sound activity beamed eighth', 0],
            ['\uD83C\uDFB6', 'musical notes', 'music score activity entertainment multiple note', 0],
            ['\uD83C\uDF99\uFE0F', 'studio microphone', 'sing recording artist talkshow mic music', 0],
            ['\uD83C\uDF9A\uFE0F', 'level slider', 'scale music', 0],
            ['\uD83C\uDF9B\uFE0F', 'control knobs', 'dial music', 0],
            ['\uD83C\uDFA4', 'microphone', 'sound music pa sing talkshow activity', 0],
            ['\uD83C\uDFA7', 'headphone', 'music score gadgets activity earbud earphone', 0],
            ['\uD83D\uDCFB', 'radio', 'communication music podcast program digital entertainment', 0],
            ['\uD83C\uDFB7', 'saxophone', 'music instrument jazz blues activity entertainment', 0],
            ['\uD83C\uDFBA', 'trumpet', 'music brass activity entertainment horn instrument', 0],
            ['\uD83E\uDE8A', 'trombone', 'music instrument', 0],
            ['\uD83E\uDE97', 'accordion', 'music accordian box concertina squeeze', 0],
            ['\uD83C\uDFB8', 'guitar', 'music instrument acoustic\u00A0guitar activity bass electric', 0],
            ['\uD83C\uDFB9', 'musical keyboard', 'piano instrument compose activity entertainment music', 0],
            ['\uD83C\uDFBB', 'violin', 'music instrument orchestra symphony activity entertainment', 0],
            ['\uD83E\uDE95', 'banjo', 'music instructment activity entertainment instrument stringed', 0],
            ['\uD83E\uDD41', 'drum', 'music instrument drumsticks snare', 0],
            ['\uD83E\uDE98', 'long drum', 'music beat conga djembe rhythm', 0],
            ['\uD83E\uDE87', 'maracas', 'music instrument percussion shaker', 0],
            ['\uD83E\uDE88', 'flute', 'bamboo music instrument pied piper recorder', 0],
            ['\uD83E\uDE89', 'harp', 'music instrument', 0],
            ['\uD83D\uDCF1', 'mobile phone', 'technology apple gadgets dial cell communication', 0],
            ['\uD83D\uDCF2', 'mobile phone with arrow', 'iphone incoming call calling cell communication', 0],
            ['\u260E\uFE0F', 'telephone', 'technology communication dial black phone rotary', 0],
            ['\uD83D\uDCDE', 'telephone receiver', 'technology communication dial call handset phone', 0],
            ['\uD83D\uDCDF', 'pager', 'bbcall oldschool 90s beeper bleeper communication', 0],
            ['\uD83D\uDCE0', 'fax machine', 'communication technology facsimile', 0],
            ['\uD83D\uDD0B', 'battery', 'power energy sustain aa phone', 0],
            ['\uD83E\uDEAB', 'low battery', 'drained dead electronic energy no red', 0],
            ['\uD83D\uDD0C', 'electric plug', 'charger power ac adaptor cable electricity', 0],
            ['\uD83D\uDCBB', 'laptop', 'technology screen display monitor computer desktop', 0],
            ['\uD83D\uDDA5\uFE0F', 'desktop computer', 'technology computing screen imac', 0],
            ['\uD83D\uDDA8\uFE0F', 'printer', 'paper ink computer', 0],
            ['\u2328\uFE0F', 'keyboard', 'technology computer type input text', 0],
            ['\uD83D\uDDB1\uFE0F', 'computer mouse', 'click button three', 0],
            ['\uD83D\uDDB2\uFE0F', 'trackball', 'technology trackpad computer', 0],
            ['\uD83D\uDCBD', 'computer disk', 'technology record data 90s entertainment minidisc', 0],
            ['\uD83D\uDCBE', 'floppy disk', 'oldschool technology save 90s 80s computer', 0],
            ['\uD83D\uDCBF', 'optical disk', 'technology dvd disc 90s cd compact', 0],
            ['\uD83D\uDCC0', 'dvd', 'cd disk disc computer entertainment optical', 0],
            ['\uD83E\uDDEE', 'abacus', 'calculation count counting frame math', 0],
            ['\uD83C\uDFA5', 'movie camera', 'film record activity cinema entertainment hollywood', 0],
            ['\uD83C\uDF9E\uFE0F', 'film frames', 'movie cinema entertainment strip', 0],
            ['\uD83D\uDCFD\uFE0F', 'film projector', 'video tape record movie cinema entertainment', 0],
            ['\uD83C\uDFAC', 'clapper board', 'movie film record activity clapboard director', 0],
            ['\uD83D\uDCFA', 'television', 'technology program oldschool show entertainment tv', 0],
            ['\uD83D\uDCF7', 'camera', 'gadgets photography digital entertainment photo video', 0],
            ['\uD83D\uDCF8', 'camera with flash', 'photography gadgets photo video snapshots', 0],
            ['\uD83D\uDCF9', 'video camera', 'film record camcorder entertainment', 0],
            ['\uD83D\uDCFC', 'videocassette', 'record video oldschool 90s 80s entertainment', 0],
            ['\uD83D\uDD0D', 'magnifying glass tilted left', 'search zoom find detective icon mag', 0],
            ['\uD83D\uDD0E', 'magnifying glass tilted right', 'search zoom find detective icon mag', 0],
            ['\uD83D\uDD6F\uFE0F', 'candle', 'fire wax light', 0],
            ['\uD83D\uDCA1', 'light bulb', 'electricity idea comic electric', 0],
            ['\uD83D\uDD26', 'flashlight', 'dark camping sight night electric light', 0],
            ['\uD83C\uDFEE', 'red paper lantern', 'light halloween spooky asian bar izakaya', 0],
            ['\uD83E\uDE94', 'diya lamp', 'lighting oil', 0],
            ['\uD83D\uDCD4', 'notebook with decorative cover', 'classroom notes record paper study book', 0],
            ['\uD83D\uDCD5', 'closed book', 'read library knowledge textbook learn red', 0],
            ['\uD83D\uDCD6', 'open book', 'read library knowledge literature learn study', 0],
            ['\uD83D\uDCD7', 'green book', 'read library knowledge study textbook', 0],
            ['\uD83D\uDCD8', 'blue book', 'read library knowledge learn study textbook', 0],
            ['\uD83D\uDCD9', 'orange book', 'read library knowledge textbook study', 0],
            ['\uD83D\uDCDA', 'books', 'literature library study book pile stack', 0],
            ['\uD83D\uDCD3', 'notebook', 'stationery record notes paper study black', 0],
            ['\uD83D\uDCD2', 'ledger', 'notes paper binder book bound notebook', 0],
            ['\uD83D\uDCC3', 'page with curl', 'documents office paper curled curly\u00A0page document', 0],
            ['\uD83D\uDCDC', 'scroll', 'documents ancient history paper degree document', 0],
            ['\uD83D\uDCC4', 'page facing up', 'documents office paper information document printed', 0],
            ['\uD83D\uDCF0', 'newspaper', 'press headline communication news paper', 0],
            ['\uD83D\uDDDE\uFE0F', 'rolled-up newspaper', 'rolled up newspaper press headline delivery news paper', 0],
            ['\uD83D\uDCD1', 'bookmark tabs', 'favorite save order tidy mark marker', 0],
            ['\uD83D\uDD16', 'bookmark', 'favorite label save mark price tag', 0],
            ['\uD83C\uDFF7\uFE0F', 'label', 'sale tag', 0],
            ['\uD83E\uDE99', 'coin', 'money currency gold metal silver treasure', 0],
            ['\uD83D\uDCB0', 'money bag', 'dollar payment coins sale cream moneybag', 0],
            ['\uD83E\uDE8E', 'treasure chest', 'gold haul mimic crate jewelry riches', 0],
            ['\uD83D\uDCB4', 'yen banknote', 'money sales japanese dollar currency bank', 0],
            ['\uD83D\uDCB5', 'dollar banknote', 'money sales bill currency american bank', 0],
            ['\uD83D\uDCB6', 'euro banknote', 'money sales dollar currency bank banknotes', 0],
            ['\uD83D\uDCB7', 'pound banknote', 'british sterling money sales bills uk', 0],
            ['\uD83D\uDCB8', 'money with wings', 'dollar bills payment sale bank banknote', 0],
            ['\uD83D\uDCB3', 'credit card', 'money sales dollar bill payment shopping', 0],
            ['\uD83E\uDDFE', 'receipt', 'accounting expenses bookkeeping evidence proof', 0],
            ['\uD83D\uDCB9', 'chart increasing with yen', 'green-square graph presentation stats bank currency', 0],
            ['\u2709\uFE0F', 'envelope', 'letter postal inbox communication email \u2709\u00A0letter', 0],
            ['\uD83D\uDCE7', 'e-mail', 'e mail communication inbox email letter symbol', 0],
            ['\uD83D\uDCE8', 'incoming envelope', 'email inbox communication fast letter lines', 0],
            ['\uD83D\uDCE9', 'envelope with arrow', 'email communication above down downwards insert', 0],
            ['\uD83D\uDCE4', 'outbox tray', 'inbox email box communication letter mail', 0],
            ['\uD83D\uDCE5', 'inbox tray', 'email documents box communication letter mail', 0],
            ['\uD83D\uDCE6', 'package', 'mail gift cardboard box moving communication', 0],
            ['\uD83D\uDCEB', 'closed mailbox with raised flag', 'email inbox communication mail postbox', 0],
            ['\uD83D\uDCEA', 'closed mailbox with lowered flag', 'email communication inbox mail postbox', 0],
            ['\uD83D\uDCEC', 'open mailbox with raised flag', 'email inbox communication mail postbox', 0],
            ['\uD83D\uDCED', 'open mailbox with lowered flag', 'email inbox communication mail no postbox', 0],
            ['\uD83D\uDCEE', 'postbox', 'email letter envelope communication mail mailbox', 0],
            ['\uD83D\uDDF3\uFE0F', 'ballot box with ballot', 'election vote voting', 0],
            ['\u270F\uFE0F', 'pencil', 'stationery write paper writing school study', 0],
            ['\u2712\uFE0F', 'black nib', 'pen stationery writing write fountain \u2712\u00A0fountain', 0],
            ['\uD83D\uDD8B\uFE0F', 'fountain pen', 'stationery writing write communication left lower', 0],
            ['\uD83D\uDD8A\uFE0F', 'pen', 'stationery writing write ballpoint communication left', 0],
            ['\uD83D\uDD8C\uFE0F', 'paintbrush', 'drawing creativity art brush communication left', 0],
            ['\uD83D\uDD8D\uFE0F', 'crayon', 'drawing creativity communication left lower', 0],
            ['\uD83D\uDCDD', 'memo', 'write documents stationery pencil paper writing', 0],
            ['\uD83D\uDCBC', 'briefcase', 'business documents work law legal job', 0],
            ['\uD83D\uDCC1', 'file folder', 'documents business office closed directory manilla', 0],
            ['\uD83D\uDCC2', 'open file folder', 'documents load', 0],
            ['\uD83D\uDDC2\uFE0F', 'card index dividers', 'organizing business stationery', 0],
            ['\uD83D\uDCC5', 'calendar', 'schedule date day emoji july world', 0],
            ['\uD83D\uDCC6', 'tear-off calendar', 'tear off calendar schedule date planning day desk', 0],
            ['\uD83D\uDDD2\uFE0F', 'spiral notepad', 'memo stationery note pad', 0],
            ['\uD83D\uDDD3\uFE0F', 'spiral calendar', 'date schedule planning pad', 0],
            ['\uD83D\uDCC7', 'card index', 'business stationery rolodex system', 0],
            ['\uD83D\uDCC8', 'chart increasing', 'graph presentation stats recovery business economics', 0],
            ['\uD83D\uDCC9', 'chart decreasing', 'graph presentation stats recession business economics', 0],
            ['\uD83D\uDCCA', 'bar chart', 'graph presentation stats metrics', 0],
            ['\uD83D\uDCCB', 'clipboard', 'stationery documents', 0],
            ['\uD83D\uDCCC', 'pushpin', 'stationery mark here location pin tack', 0],
            ['\uD83D\uDCCD', 'round pushpin', 'stationery location map here dropped pin', 0],
            ['\uD83D\uDCCE', 'paperclip', 'documents stationery clippy', 0],
            ['\uD83D\uDD87\uFE0F', 'linked paperclips', 'documents stationery communication link paperclip', 0],
            ['\uD83D\uDCCF', 'straight ruler', 'stationery calculate length math school drawing', 0],
            ['\uD83D\uDCD0', 'triangular ruler', 'stationery math architect sketch set triangle', 0],
            ['\u2702\uFE0F', 'scissors', 'stationery cut black cutting tool', 0],
            ['\uD83D\uDDC3\uFE0F', 'card file box', 'business stationery database', 0],
            ['\uD83D\uDDC4\uFE0F', 'file cabinet', 'filing organizing', 0],
            ['\uD83D\uDDD1\uFE0F', 'wastebasket', 'bin trash rubbish garbage toss basket', 0],
            ['\uD83D\uDD12', 'locked', 'security password padlock closed lock private', 0],
            ['\uD83D\uDD13', 'unlocked', 'privacy security lock open padlock unlock', 0],
            ['\uD83D\uDD0F', 'locked with pen', 'security secret fountain ink lock lock\u00A0with', 0],
            ['\uD83D\uDD10', 'locked with key', 'security privacy closed lock secure secret', 0],
            ['\uD83D\uDD11', 'key', 'lock door password gold', 0],
            ['\uD83D\uDDDD\uFE0F', 'old key', 'lock door password clue', 0],
            ['\uD83D\uDD28', 'hammer', 'tools build create claw handyman tool', 0],
            ['\uD83E\uDE93', 'axe', 'tool chop cut hatchet split wood', 0],
            ['\u26CF\uFE0F', 'pick', 'tools dig mining pickaxe tool', 0],
            ['\u2692\uFE0F', 'hammer and pick', 'tools build create tool', 0],
            ['\uD83D\uDEE0\uFE0F', 'hammer and wrench', 'tools build create spanner tool', 0],
            ['\uD83D\uDDE1\uFE0F', 'dagger', 'weapon knife', 0],
            ['\u2694\uFE0F', 'crossed swords', 'weapon', 0],
            ['\uD83D\uDCA3', 'bomb', 'boom explode explosion terrorism comic', 0],
            ['\uD83E\uDE83', 'boomerang', 'weapon australia rebound repercussion', 0],
            ['\uD83C\uDFF9', 'bow and arrow', 'sports archer archery sagittarius tool zodiac', 0],
            ['\uD83D\uDEE1\uFE0F', 'shield', 'protection security weapon', 0],
            ['\uD83E\uDE9A', 'carpentry saw', 'cut chop carpenter hand lumber tool', 0],
            ['\uD83D\uDD27', 'wrench', 'tools diy ikea fix maintainer spanner', 0],
            ['\uD83E\uDE9B', 'screwdriver', 'tools screw tool', 0],
            ['\uD83D\uDD29', 'nut and bolt', 'handy tools fix screw tool', 0],
            ['\u2699\uFE0F', 'gear', 'cog cogwheel tool', 0],
            ['\uD83D\uDDDC\uFE0F', 'clamp', 'tool compress compression table vice winzip', 0],
            ['\u2696\uFE0F', 'balance scale', 'law fairness weight justice libra scales', 0],
            ['\uD83E\uDDAF', 'white cane', 'probing cane accessibility blind', 0],
            ['\uD83D\uDD17', 'link', 'rings url chain hyperlink linked symbol', 0],
            ['\u26D3\uFE0F\u200D\uD83D\uDCA5', 'broken chain', 'constraint break', 0],
            ['\u26D3\uFE0F', 'chains', 'lock arrest chain', 0],
            ['\uD83E\uDE9D', 'hook', 'tools catch crook curve ensnare fishing', 0],
            ['\uD83E\uDDF0', 'toolbox', 'tools diy fix maintainer mechanic chest', 0],
            ['\uD83E\uDDF2', 'magnet', 'attraction magnetic horseshoe', 0],
            ['\uD83E\uDE9C', 'ladder', 'tools climb rung step tool', 0],
            ['\uD83E\uDE8F', 'shovel', 'tool dig', 0],
            ['\u2697\uFE0F', 'alembic', 'distilling science experiment chemistry tool', 0],
            ['\uD83E\uDDEA', 'test tube', 'chemistry experiment lab science chemist', 0],
            ['\uD83E\uDDEB', 'petri dish', 'bacteria biology culture lab biologist', 0],
            ['\uD83E\uDDEC', 'dna', 'biologist genetics life double evolution gene', 0],
            ['\uD83D\uDD2C', 'microscope', 'laboratory experiment zoomin science study investigate', 0],
            ['\uD83D\uDD2D', 'telescope', 'stars space zoom science astronomy stargazing', 0],
            ['\uD83D\uDCE1', 'satellite antenna', 'communication future radio space dish signal', 0],
            ['\uD83D\uDC89', 'syringe', 'health hospital drugs blood medicine needle', 0],
            ['\uD83E\uDE78', 'drop of blood', 'period hurt harm wound bleed doctor', 0],
            ['\uD83D\uDC8A', 'pill', 'health medicine doctor pharmacy drug capsule', 0],
            ['\uD83E\uDE79', 'adhesive bandage', 'heal aid band doctor medicine plaster', 0],
            ['\uD83E\uDE7C', 'crutch', 'accessibility assist aid cane disability hurt', 0],
            ['\uD83E\uDE7A', 'stethoscope', 'health doctor heart medicine healthcheck', 0],
            ['\uD83E\uDE7B', 'x-ray', 'skeleton medicine bones doctor medical', 0],
            ['\uD83D\uDEAA', 'door', 'house entry exit doorway front', 0],
            ['\uD83D\uDED7', 'elevator', 'lift accessibility hoist', 0],
            ['\uD83E\uDE9E', 'mirror', 'reflection reflector speculum', 0],
            ['\uD83E\uDE9F', 'window', 'scenery air frame fresh glass opening', 0],
            ['\uD83D\uDECF\uFE0F', 'bed', 'sleep rest bedroom hotel', 0],
            ['\uD83D\uDECB\uFE0F', 'couch and lamp', 'read chill hotel lounge settee sofa', 0],
            ['\uD83E\uDE91', 'chair', 'sit furniture seat', 0],
            ['\uD83D\uDEBD', 'toilet', 'restroom wc washroom bathroom potty loo', 0],
            ['\uD83E\uDEA0', 'plunger', 'toilet cup force plumber suction', 0],
            ['\uD83D\uDEBF', 'shower', 'clean water bathroom bath head', 0],
            ['\uD83D\uDEC1', 'bathtub', 'clean shower bathroom bath bubble', 0],
            ['\uD83E\uDEA4', 'mouse trap', 'cheese bait mousetrap rodent snare', 0],
            ['\uD83E\uDE92', 'razor', 'cut sharp shave', 0],
            ['\uD83E\uDDF4', 'lotion bottle', 'moisturizer sunscreen shampoo', 0],
            ['\uD83E\uDDF7', 'safety pin', 'diaper punk rock', 0],
            ['\uD83E\uDDF9', 'broom', 'cleaning sweeping witch brush sweep', 0],
            ['\uD83E\uDDFA', 'basket', 'laundry farming picnic', 0],
            ['\uD83E\uDDFB', 'roll of paper', 'toilet towels', 0],
            ['\uD83E\uDEA3', 'bucket', 'water container cask pail vat', 0],
            ['\uD83E\uDDFC', 'soap', 'bar bathing cleaning lather soapdish', 0],
            ['\uD83E\uDEE7', 'bubbles', 'soap fun carbonation sparkling burp clean', 0],
            ['\uD83E\uDEA5', 'toothbrush', 'hygiene dental bathroom brush clean teeth', 0],
            ['\uD83E\uDDFD', 'sponge', 'absorbing cleaning porous', 0],
            ['\uD83E\uDDEF', 'fire extinguisher', 'quench extinguish', 0],
            ['\uD83D\uDED2', 'shopping cart', 'trolley', 0],
            ['\uD83D\uDEAC', 'cigarette', 'kills tobacco joint smoke activity smoking', 0],
            ['\u26B0\uFE0F', 'coffin', 'vampire dead die death rip graveyard', 0],
            ['\uD83E\uDEA6', 'headstone', 'death rip grave cemetery graveyard halloween', 0],
            ['\u26B1\uFE0F', 'funeral urn', 'dead die death rip ashes vase', 0],
            ['\uD83E\uDDFF', 'nazar amulet', 'bead charm boncu\u011Fu evil eye talisman', 0],
            ['\uD83E\uDEAC', 'hamsa', 'religion protection amulet fatima hand mary', 0],
            ['\uD83D\uDDFF', 'moai', 'rock easter island carving face human moyai', 0],
            ['\uD83E\uDEA7', 'placard', 'announcement demonstration lawn picket post protest', 0],
            ['\uD83E\uDEAA', 'identification card', 'document credentials id license security', 0],
        ] },
        { icon: '\u2764\uFE0F', name: 'Symbols', emojis: [
            ['\uD83C\uDFE7', 'ATM sign', 'money sales cash blue-square payment bank', 0],
            ['\uD83D\uDEAE', 'litter in bin sign', 'blue-square human info its litterbox person', 0],
            ['\uD83D\uDEB0', 'potable water', 'blue-square liquid restroom cleaning faucet drink', 0],
            ['\u267F', 'wheelchair symbol', 'blue-square disabled accessibility access accessible bathroom', 0],
            ['\uD83D\uDEB9', 'men\u2019s room', 'men s room toilet restroom wc blue-square gender', 0],
            ['\uD83D\uDEBA', 'women\u2019s room', 'women s room purple-square woman female toilet loo', 0],
            ['\uD83D\uDEBB', 'restroom', 'blue-square toilet refresh wc gender bathroom', 0],
            ['\uD83D\uDEBC', 'baby symbol', 'orange-square child change changing nursery station', 0],
            ['\uD83D\uDEBE', 'water closet', 'toilet restroom blue-square lavatory wc', 0],
            ['\uD83D\uDEC2', 'passport control', 'custom blue-square border permissions authorization roles', 0],
            ['\uD83D\uDEC3', 'customs', 'passport border blue-square', 0],
            ['\uD83D\uDEC4', 'baggage claim', 'blue-square airport transport', 0],
            ['\uD83D\uDEC5', 'left luggage', 'blue-square travel baggage bag\u00A0with key locked', 0],
            ['\u26A0\uFE0F', 'warning', 'exclamation wip alert error problem issue', 0],
            ['\uD83D\uDEB8', 'children crossing', 'school warning danger sign driving yellow-diamond', 0],
            ['\u26D4', 'no entry', 'limit security privacy bad denied stop', 0],
            ['\uD83D\uDEAB', 'prohibited', 'forbid stop limit denied disallow circle', 0],
            ['\uD83D\uDEB3', 'no bicycles', 'no bikes bicycle bike cyclist prohibited circle', 0],
            ['\uD83D\uDEAD', 'no smoking', 'cigarette blue-square smell smoke forbidden not', 0],
            ['\uD83D\uDEAF', 'no littering', 'trash bin garbage circle do forbidden', 0],
            ['\uD83D\uDEB1', 'non-potable water', 'non potable water drink faucet tap circle drinking', 0],
            ['\uD83D\uDEB7', 'no pedestrians', 'rules crossing walking circle forbidden not', 0],
            ['\uD83D\uDCF5', 'no mobile phones', 'iphone mute circle cell communication forbidden', 0],
            ['\uD83D\uDD1E', 'no one under eighteen', '18 drink pub night minor circle', 0],
            ['\u2622\uFE0F', 'radioactive', 'nuclear danger international radiation sign symbol', 0],
            ['\u2623\uFE0F', 'biohazard', 'danger sign', 0],
            ['\u2B06\uFE0F', 'up arrow', 'blue-square continue top direction black cardinal', 0],
            ['\u2197\uFE0F', 'up-right arrow', 'up right arrow blue-square point direction diagonal northeast', 0],
            ['\u27A1\uFE0F', 'right arrow', 'blue-square next black cardinal direction east', 0],
            ['\u2198\uFE0F', 'down-right arrow', 'down right arrow blue-square direction diagonal southeast east', 0],
            ['\u2B07\uFE0F', 'down arrow', 'blue-square direction bottom black cardinal downwards', 0],
            ['\u2199\uFE0F', 'down-left arrow', 'down left arrow blue-square direction diagonal southwest intercardinal', 0],
            ['\u2B05\uFE0F', 'left arrow', 'blue-square previous back black cardinal direction', 0],
            ['\u2196\uFE0F', 'up-left arrow', 'up left arrow blue-square point direction diagonal northwest', 0],
            ['\u2195\uFE0F', 'up-down arrow', 'up down arrow blue-square direction way vertical arrows', 0],
            ['\u2194\uFE0F', 'left-right arrow', 'left right arrow shape direction horizontal sideways arrows', 0],
            ['\u21A9\uFE0F', 'right arrow curving left', 'back return blue-square undo enter curved', 0],
            ['\u21AA\uFE0F', 'left arrow curving right', 'blue-square return rotate direction email forward', 0],
            ['\u2934\uFE0F', 'right arrow curving up', 'blue-square direction top heading pointing rightwards', 0],
            ['\u2935\uFE0F', 'right arrow curving down', 'blue-square direction bottom curved downwards heading', 0],
            ['\uD83D\uDD03', 'clockwise vertical arrows', 'sync cycle round repeat arrow circle', 0],
            ['\uD83D\uDD04', 'counterclockwise arrows button', 'blue-square sync cycle anticlockwise arrow circle', 0],
            ['\uD83D\uDD19', 'BACK arrow', 'words return above leftwards', 0],
            ['\uD83D\uDD1A', 'END arrow', 'words above leftwards', 0],
            ['\uD83D\uDD1B', 'ON! arrow', 'on arrow words above exclamation left mark', 0],
            ['\uD83D\uDD1C', 'SOON arrow', 'words above rightwards', 0],
            ['\uD83D\uDD1D', 'TOP arrow', 'words blue-square above up upwards', 0],
            ['\uD83D\uDED0', 'place of worship', 'religion church temple prayer building religious', 0],
            ['\u269B\uFE0F', 'atom symbol', 'science physics chemistry atheist', 0],
            ['\uD83D\uDD49\uFE0F', 'om', 'hinduism buddhism sikhism jainism aumkara hindu', 0],
            ['\u2721\uFE0F', 'star of David', 'judaism jew jewish magen religion', 0],
            ['\u2638\uFE0F', 'wheel of dharma', 'hinduism buddhism sikhism jainism buddhist helm', 0],
            ['\u262F\uFE0F', 'yin yang', 'balance religion tao taoist', 0],
            ['\u271D\uFE0F', 'latin cross', 'christianity christian religion', 0],
            ['\u2626\uFE0F', 'orthodox cross', 'suppedaneum religion christian', 0],
            ['\u262A\uFE0F', 'star and crescent', 'islam muslim religion', 0],
            ['\u262E\uFE0F', 'peace symbol', 'hippie sign', 0],
            ['\uD83D\uDD4E', 'menorah', 'hanukkah candles jewish branches candelabrum candlestick', 0],
            ['\uD83D\uDD2F', 'dotted six-pointed star', 'dotted six pointed star purple-square religion jewish hexagram dot', 0],
            ['\uD83E\uDEAF', 'khanda', 'sikhism religion', 0],
            ['\u2648', 'Aries', 'sign purple-square zodiac astrology ram', 0],
            ['\u2649', 'Taurus', 'purple-square sign zodiac astrology bull ox', 0],
            ['\u264A', 'Gemini', 'sign zodiac purple-square astrology twins', 0],
            ['\u264B', 'Cancer', 'sign zodiac purple-square astrology crab', 0],
            ['\u264C', 'Leo', 'sign purple-square zodiac astrology lion', 0],
            ['\u264D', 'Virgo', 'sign zodiac purple-square astrology maiden virgin', 0],
            ['\u264E', 'Libra', 'sign purple-square zodiac astrology balance justice', 0],
            ['\u264F', 'Scorpio', 'sign zodiac purple-square astrology scorpion scorpius', 0],
            ['\u2650', 'Sagittarius', 'sign zodiac purple-square astrology archer', 0],
            ['\u2651', 'Capricorn', 'sign zodiac purple-square astrology goat', 0],
            ['\u2652', 'Aquarius', 'sign purple-square zodiac astrology bearer water', 0],
            ['\u2653', 'Pisces', 'purple-square sign zodiac astrology fish', 0],
            ['\u26CE', 'Ophiuchus', 'sign purple-square constellation astrology bearer serpent', 0],
            ['\uD83D\uDD00', 'shuffle tracks button', 'blue-square music random arrow arrows crossed', 0],
            ['\uD83D\uDD01', 'repeat button', 'loop record arrow arrows circle clockwise', 0],
            ['\uD83D\uDD02', 'repeat single button', 'blue-square loop arrow arrows circle circled', 0],
            ['\u25B6\uFE0F', 'play button', 'blue-square right direction arrow black forward', 0],
            ['\u23E9', 'fast-forward button', 'fast forward button blue-square play speed continue arrow', 0],
            ['\u23ED\uFE0F', 'next track button', 'forward blue-square arrow bar black double', 0],
            ['\u23EF\uFE0F', 'play or pause button', 'blue-square arrow bar black double play/pause', 0],
            ['\u25C0\uFE0F', 'reverse button', 'blue-square left direction arrow backward black', 0],
            ['\u23EA', 'fast reverse button', 'play blue-square arrow black double left', 0],
            ['\u23EE\uFE0F', 'last track button', 'backward arrow bar black double left', 0],
            ['\uD83D\uDD3C', 'upwards button', 'blue-square triangle direction point forward top', 0],
            ['\u23EB', 'fast up button', 'blue-square direction top arrow black double', 0],
            ['\uD83D\uDD3D', 'downwards button', 'blue-square direction bottom arrow down pointing', 0],
            ['\u23EC', 'fast down button', 'blue-square direction bottom arrow black double', 0],
            ['\u23F8\uFE0F', 'pause button', 'blue-square bar double symbol vertical', 0],
            ['\u23F9\uFE0F', 'stop button', 'blue-square black for square symbol', 0],
            ['\u23FA\uFE0F', 'record button', 'blue-square black circle for symbol', 0],
            ['\u23CF\uFE0F', 'eject button', 'blue-square symbol', 0],
            ['\uD83C\uDFA6', 'cinema', 'blue-square record film movie curtain stage', 0],
            ['\uD83D\uDD05', 'dim button', 'sun afternoon warm summer brightness decrease', 0],
            ['\uD83D\uDD06', 'bright button', 'sun light brightness high increase symbol', 0],
            ['\uD83D\uDCF6', 'antenna bars', 'blue-square reception phone internet connection wifi', 0],
            ['\uD83D\uDEDC', 'wireless', 'wifi internet contactless signal', 0],
            ['\uD83D\uDCF3', 'vibration mode', 'orange-square phone cell communication heart mobile', 0],
            ['\uD83D\uDCF4', 'mobile phone off', 'mute orange-square silence quiet cell communication', 0],
            ['\u2640\uFE0F', 'female sign', 'woman women lady girl symbol venus', 0],
            ['\u2642\uFE0F', 'male sign', 'man boy men mars symbol', 0],
            ['\u26A7\uFE0F', 'transgender symbol', 'lgbtq female lgbt male pride sign', 0],
            ['\u2716\uFE0F', 'multiply', 'multiplication sign math calculation cancel heavy symbol', 0],
            ['\u2795', 'plus', 'plus sign math calculation addition more increase', 0],
            ['\u2796', 'minus', 'minus sign math calculation subtract less heavy', 0],
            ['\u2797', 'divide', 'division sign math calculation heavy symbol', 0],
            ['\uD83D\uDFF0', 'heavy equals sign', 'math equality', 0],
            ['\u267E\uFE0F', 'infinity', 'forever paper permanent sign unbounded universal', 0],
            ['\u203C\uFE0F', 'double exclamation mark', 'surprise bangbang punctuation red', 0],
            ['\u2049\uFE0F', 'exclamation question mark', 'wat punctuation surprise interrobang red', 0],
            ['\u2753', 'red question mark', 'question mark doubt confused black ornament punctuation', 0],
            ['\u2754', 'white question mark', 'doubts gray huh confused grey ornament', 0],
            ['\u2755', 'white exclamation mark', 'surprise punctuation gray wow warning grey', 0],
            ['\u2757', 'red exclamation mark', 'exclamation mark heavy exclamation mark danger surprise punctuation wow', 0],
            ['\u3030\uFE0F', 'wavy dash', 'draw line moustache mustache squiggle scribble', 0],
            ['\uD83D\uDCB1', 'currency exchange', 'money sales dollar travel bank', 0],
            ['\uD83D\uDCB2', 'heavy dollar sign', 'money sales payment currency buck', 0],
            ['\u2695\uFE0F', 'medical symbol', 'health hospital aesculapius asclepius asklepios care', 0],
            ['\u267B\uFE0F', 'recycling symbol', 'arrow environment garbage trash black green', 0],
            ['\u269C\uFE0F', 'fleur-de-lis', 'fleur de lis decorative scout new orleans saints', 0],
            ['\uD83D\uDD31', 'trident emblem', 'weapon spear anchor pitchfork ship tool', 0],
            ['\uD83D\uDCDB', 'name badge', 'fire forbid tag tofu', 0],
            ['\uD83D\uDD30', 'Japanese symbol for beginner', 'badge shield chevron green leaf mark', 0],
            ['\u2B55', 'hollow red circle', 'round correct heavy large mark o', 0],
            ['\u2705', 'check mark button', 'green-square ok agree vote election answer', 0],
            ['\u2611\uFE0F', 'check box with check', 'ok agree confirm black-square vote election', 0],
            ['\u2714\uFE0F', 'check mark', 'ok nike answer yes tick heavy', 0],
            ['\u274C', 'cross mark', 'no delete remove cancel red multiplication', 0],
            ['\u274E', 'cross mark button', 'x green-square no deny negative square', 0],
            ['\u27B0', 'curly loop', 'scribble draw shape squiggle curl curling', 0],
            ['\u27BF', 'double curly loop', 'tape cassette curl curling voicemail', 0],
            ['\u303D\uFE0F', 'part alternation mark', 'graph presentation stats business economics bad', 0],
            ['\u2733\uFE0F', 'eight-spoked asterisk', 'eight spoked asterisk star sparkle green-square', 0],
            ['\u2734\uFE0F', 'eight-pointed star', 'eight pointed star orange-square shape polygon black orange', 0],
            ['\u2747\uFE0F', 'sparkle', 'stars green-square awesome good fireworks', 0],
            ['\u00A9\uFE0F', 'copyright', 'ip license circle law legal c', 0],
            ['\u00AE\uFE0F', 'registered', 'alphabet circle r sign', 0],
            ['\u2122\uFE0F', 'trade mark', 'trademark brand law legal sign tm', 0],
            ['\uD83E\uDEDF', 'splatter', '', 0],
            ['#\uFE0F\u20E3', 'keycap #', 'keycap  symbol blue-square twitter hash hashtag', 0],
            ['*\uFE0F\u20E3', 'keycap *', 'keycap  star asterisk', 0],
            ['0\uFE0F\u20E3', 'keycap 0', 'numbers blue-square null zero digit', 0],
            ['1\uFE0F\u20E3', 'keycap 1', 'blue-square numbers one digit', 0],
            ['2\uFE0F\u20E3', 'keycap 2', 'numbers prime blue-square two digit', 0],
            ['3\uFE0F\u20E3', 'keycap 3', 'numbers prime blue-square three digit', 0],
            ['4\uFE0F\u20E3', 'keycap 4', 'numbers blue-square four digit', 0],
            ['5\uFE0F\u20E3', 'keycap 5', 'numbers blue-square prime five digit', 0],
            ['6\uFE0F\u20E3', 'keycap 6', 'numbers blue-square six digit', 0],
            ['7\uFE0F\u20E3', 'keycap 7', 'numbers blue-square prime seven digit', 0],
            ['8\uFE0F\u20E3', 'keycap 8', 'blue-square numbers eight digit', 0],
            ['9\uFE0F\u20E3', 'keycap 9', 'blue-square numbers nine digit', 0],
            ['\uD83D\uDD1F', 'keycap 10', 'numbers blue-square ten number', 0],
            ['\uD83D\uDD20', 'input latin uppercase', 'alphabet words letters blue-square abcd capital', 0],
            ['\uD83D\uDD21', 'input latin lowercase', 'blue-square letters alphabet abcd for small', 0],
            ['\uD83D\uDD22', 'input numbers', 'blue-square 1234 1 2 3 4', 0],
            ['\uD83D\uDD23', 'input symbols', 'blue-square music note ampersand percent glyphs', 0],
            ['\uD83D\uDD24', 'input latin letters', 'blue-square alphabet abc for symbol', 0],
            ['\uD83C\uDD70\uFE0F', 'A button (blood type)', 'a button red-square alphabet letter blood capital', 0],
            ['\uD83C\uDD8E', 'AB button (blood type)', 'ab button red-square alphabet blood negative squared', 0],
            ['\uD83C\uDD71\uFE0F', 'B button (blood type)', 'b button red-square alphabet letter blood capital', 0],
            ['\uD83C\uDD91', 'CL button', 'alphabet words red-square clear sign squared', 0],
            ['\uD83C\uDD92', 'COOL button', 'words blue-square sign square squared', 0],
            ['\uD83C\uDD93', 'FREE button', 'blue-square words sign squared', 0],
            ['\u2139\uFE0F', 'information', 'blue-square alphabet letter i info lowercase', 0],
            ['\uD83C\uDD94', 'ID button', 'purple-square words identification identity sign squared', 0],
            ['\u24C2\uFE0F', 'circled M', 'alphabet blue-circle letter capital circle latin', 0],
            ['\uD83C\uDD95', 'NEW button', 'blue-square words start fresh sign squared', 0],
            ['\uD83C\uDD96', 'NG button', 'blue-square words shape icon blooper good', 0],
            ['\uD83C\uDD7E\uFE0F', 'O button (blood type)', 'o button alphabet red-square letter blood capital', 0],
            ['\uD83C\uDD97', 'OK button', 'good agree yes blue-square okay sign', 0],
            ['\uD83C\uDD7F\uFE0F', 'P button', 'cars blue-square alphabet letter capital latin', 0],
            ['\uD83C\uDD98', 'SOS button', 'help red-square words emergency 911 distress', 0],
            ['\uD83C\uDD99', 'UP! button', 'up button blue-square above high exclamation level', 0],
            ['\uD83C\uDD9A', 'VS button', 'words orange-square squared versus', 0],
            ['\uD83C\uDE01', 'Japanese \u201Chere\u201D button', 'japanese here button blue-square here katakana destination koko', 0],
            ['\uD83C\uDE02\uFE0F', 'Japanese \u201Cservice charge\u201D button', 'japanese service charge button blue-square katakana meaning or sa', 0],
            ['\uD83C\uDE37\uFE0F', 'Japanese \u201Cmonthly amount\u201D button', 'japanese monthly amount button chinese month moon orange-square kanji', 0],
            ['\uD83C\uDE36', 'Japanese \u201Cnot free of charge\u201D button', 'japanese not free of charge button orange-square chinese have kanji cjk', 0],
            ['\uD83C\uDE2F', 'Japanese \u201Creserved\u201D button', 'japanese reserved button chinese point green-square kanji cjk', 0],
            ['\uD83C\uDE50', 'Japanese \u201Cbargain\u201D button', 'japanese bargain button chinese kanji obtain get circle', 0],
            ['\uD83C\uDE39', 'Japanese \u201Cdiscount\u201D button', 'japanese discount button cut divide chinese kanji pink-square', 0],
            ['\uD83C\uDE1A', 'Japanese \u201Cfree of charge\u201D button', 'japanese free of charge button nothing chinese kanji orange-square cjk', 0],
            ['\uD83C\uDE32', 'Japanese \u201Cprohibited\u201D button', 'japanese prohibited button kanji chinese forbidden limit restricted', 0],
            ['\uD83C\uDE51', 'Japanese \u201Cacceptable\u201D button', 'japanese acceptable button ok good chinese kanji agree', 0],
            ['\uD83C\uDE38', 'Japanese \u201Capplication\u201D button', 'japanese application button chinese kanji orange-square apply cjk', 0],
            ['\uD83C\uDE34', 'Japanese \u201Cpassing grade\u201D button', 'japanese passing grade button chinese join kanji red-square agreement', 0],
            ['\uD83C\uDE33', 'Japanese \u201Cvacancy\u201D button', 'japanese vacancy button kanji chinese empty sky blue-square', 0],
            ['\u3297\uFE0F', 'Japanese \u201Ccongratulations\u201D button', 'japanese congratulations button chinese kanji red-circle circled congratulate', 0],
            ['\u3299\uFE0F', 'Japanese \u201Csecret\u201D button', 'japanese secret button privacy chinese sshh kanji red-circle', 0],
            ['\uD83C\uDE3A', 'Japanese \u201Copen for business\u201D button', 'japanese open for business button opening hours orange-square 55b6 chinese cjk', 0],
            ['\uD83C\uDE35', 'Japanese \u201Cno vacancy\u201D button', 'japanese no vacancy button full chinese red-square kanji 6e80', 0],
            ['\uD83D\uDD34', 'red circle', 'shape error danger geometric large', 0],
            ['\uD83D\uDFE0', 'orange circle', 'round geometric large', 0],
            ['\uD83D\uDFE1', 'yellow circle', 'round geometric large', 0],
            ['\uD83D\uDFE2', 'green circle', 'round geometric large', 0],
            ['\uD83D\uDD35', 'blue circle', 'shape icon button geometric large', 0],
            ['\uD83D\uDFE3', 'purple circle', 'round geometric large', 0],
            ['\uD83D\uDFE4', 'brown circle', 'round geometric large', 0],
            ['\u26AB', 'black circle', 'shape button round geometric medium', 0],
            ['\u26AA', 'white circle', 'shape round geometric medium', 0],
            ['\uD83D\uDFE5', 'red square', 'card geometric large', 0],
            ['\uD83D\uDFE7', 'orange square', 'geometric large', 0],
            ['\uD83D\uDFE8', 'yellow square', 'card geometric large', 0],
            ['\uD83D\uDFE9', 'green square', 'geometric large', 0],
            ['\uD83D\uDFE6', 'blue square', 'geometric large', 0],
            ['\uD83D\uDFEA', 'purple square', 'geometric large', 0],
            ['\uD83D\uDFEB', 'brown square', 'geometric large', 0],
            ['\u2B1B', 'black large square', 'shape icon button geometric', 0],
            ['\u2B1C', 'white large square', 'shape icon stone button geometric', 0],
            ['\u25FC\uFE0F', 'black medium square', 'shape button icon geometric', 0],
            ['\u25FB\uFE0F', 'white medium square', 'shape stone icon geometric', 0],
            ['\u25FE', 'black medium-small square', 'black medium small square icon shape button geometric', 0],
            ['\u25FD', 'white medium-small square', 'white medium small square shape stone icon button geometric', 0],
            ['\u25AA\uFE0F', 'black small square', 'shape icon geometric', 0],
            ['\u25AB\uFE0F', 'white small square', 'shape icon geometric', 0],
            ['\uD83D\uDD36', 'large orange diamond', 'shape jewel gem geometric', 0],
            ['\uD83D\uDD37', 'large blue diamond', 'shape jewel gem geometric', 0],
            ['\uD83D\uDD38', 'small orange diamond', 'shape jewel gem geometric', 0],
            ['\uD83D\uDD39', 'small blue diamond', 'shape jewel gem geometric', 0],
            ['\uD83D\uDD3A', 'red triangle pointed up', 'shape direction top geometric pointing small', 0],
            ['\uD83D\uDD3B', 'red triangle pointed down', 'shape direction bottom geometric pointing small', 0],
            ['\uD83D\uDCA0', 'diamond with a dot', 'jewel blue gem crystal fancy comic', 0],
            ['\uD83D\uDD18', 'radio button', 'input old music circle geometric', 0],
            ['\uD83D\uDD33', 'white square button', 'shape input geometric outlined', 0],
            ['\uD83D\uDD32', 'black square button', 'shape input frame geometric', 0],
        ] },
        { icon: '\uD83C\uDFF3\uFE0F', name: 'Flags', emojis: [
            ['\uD83C\uDFC1', 'chequered flag', 'contest finishline race gokart checkered finish', 0],
            ['\uD83D\uDEA9', 'triangular flag', 'mark milestone place pole post red', 0],
            ['\uD83C\uDF8C', 'crossed flags', 'japanese nation country border activity celebration', 0],
            ['\uD83C\uDFF4', 'black flag', 'pirate waving', 0],
            ['\uD83C\uDFF3\uFE0F', 'white flag', 'losing loser lost surrender give up fail', 0],
            ['\uD83C\uDFF3\uFE0F\u200D\uD83C\uDF08', 'rainbow flag', 'pride gay lgbt queer homosexual lesbian', 0],
            ['\uD83C\uDFF3\uFE0F\u200D\u26A7\uFE0F', 'transgender flag', 'pride lgbtq blue lgbt light pink', 0],
            ['\uD83C\uDFF4\u200D\u2620\uFE0F', 'pirate flag', 'skull crossbones banner jolly plunder roger', 0],
            ['\uD83C\uDDE6\uD83C\uDDE8', 'flag Ascension Island', '', 0],
            ['\uD83C\uDDE6\uD83C\uDDE9', 'flag Andorra', 'ad nation country banner andorran', 0],
            ['\uD83C\uDDE6\uD83C\uDDEA', 'flag United Arab Emirates', 'nation country banner united arab emirates emirati uae', 0],
            ['\uD83C\uDDE6\uD83C\uDDEB', 'flag Afghanistan', 'af nation country banner afghan', 0],
            ['\uD83C\uDDE6\uD83C\uDDEC', 'flag Antigua & Barbuda', 'flag antigua barbuda nation country banner antigua barbuda', 0],
            ['\uD83C\uDDE6\uD83C\uDDEE', 'flag Anguilla', 'ai nation country banner anguillan', 0],
            ['\uD83C\uDDE6\uD83C\uDDF1', 'flag Albania', 'al nation country banner albanian', 0],
            ['\uD83C\uDDE6\uD83C\uDDF2', 'flag Armenia', 'am nation country banner armenian', 0],
            ['\uD83C\uDDE6\uD83C\uDDF4', 'flag Angola', 'ao nation country banner angolan', 0],
            ['\uD83C\uDDE6\uD83C\uDDF6', 'flag Antarctica', 'aq nation country banner antarctic', 0],
            ['\uD83C\uDDE6\uD83C\uDDF7', 'flag Argentina', 'ar nation country banner argentinian', 0],
            ['\uD83C\uDDE6\uD83C\uDDF8', 'flag American Samoa', 'ws nation country banner american samoa samoan', 0],
            ['\uD83C\uDDE6\uD83C\uDDF9', 'flag Austria', 'at nation country banner austrian', 0],
            ['\uD83C\uDDE6\uD83C\uDDFA', 'flag Australia', 'au nation country banner aussie australian', 0],
            ['\uD83C\uDDE6\uD83C\uDDFC', 'flag Aruba', 'aw nation country banner aruban', 0],
            ['\uD83C\uDDE6\uD83C\uDDFD', 'flag \u00C5land Islands', 'flag aland islands nation country banner aland islands', 0],
            ['\uD83C\uDDE6\uD83C\uDDFF', 'flag Azerbaijan', 'az nation country banner azerbaijani', 0],
            ['\uD83C\uDDE7\uD83C\uDDE6', 'flag Bosnia & Herzegovina', 'flag bosnia herzegovina nation country banner bosnia herzegovina', 0],
            ['\uD83C\uDDE7\uD83C\uDDE7', 'flag Barbados', 'bb nation country banner bajan barbadian', 0],
            ['\uD83C\uDDE7\uD83C\uDDE9', 'flag Bangladesh', 'bd nation country banner bangladeshi', 0],
            ['\uD83C\uDDE7\uD83C\uDDEA', 'flag Belgium', 'be nation country banner belgian', 0],
            ['\uD83C\uDDE7\uD83C\uDDEB', 'flag Burkina Faso', 'nation country banner burkina faso burkinabe', 0],
            ['\uD83C\uDDE7\uD83C\uDDEC', 'flag Bulgaria', 'bg nation country banner bulgarian', 0],
            ['\uD83C\uDDE7\uD83C\uDDED', 'flag Bahrain', 'bh nation country banner bahrainian bahrani', 0],
            ['\uD83C\uDDE7\uD83C\uDDEE', 'flag Burundi', 'bi nation country banner burundian', 0],
            ['\uD83C\uDDE7\uD83C\uDDEF', 'flag Benin', 'bj nation country banner beninese', 0],
            ['\uD83C\uDDE7\uD83C\uDDF1', 'flag St. Barth\u00E9lemy', 'flag st barthelemy saint nation country banner st barthelemy', 0],
            ['\uD83C\uDDE7\uD83C\uDDF2', 'flag Bermuda', 'bm nation country banner bermudan\u00A0flag', 0],
            ['\uD83C\uDDE7\uD83C\uDDF3', 'flag Brunei', 'bn darussalam nation country banner bruneian', 0],
            ['\uD83C\uDDE7\uD83C\uDDF4', 'flag Bolivia', 'bo nation country banner bolivian', 0],
            ['\uD83C\uDDE7\uD83C\uDDF6', 'flag Caribbean Netherlands', 'bonaire nation country banner caribbean netherlands eustatius', 0],
            ['\uD83C\uDDE7\uD83C\uDDF7', 'flag Brazil', 'br nation country banner brasil brazilian', 0],
            ['\uD83C\uDDE7\uD83C\uDDF8', 'flag Bahamas', 'bs nation country banner bahamian', 0],
            ['\uD83C\uDDE7\uD83C\uDDF9', 'flag Bhutan', 'bt nation country banner bhutanese', 0],
            ['\uD83C\uDDE7\uD83C\uDDFB', 'flag Bouvet Island', 'norway', 0],
            ['\uD83C\uDDE7\uD83C\uDDFC', 'flag Botswana', 'bw nation country banner batswana', 0],
            ['\uD83C\uDDE7\uD83C\uDDFE', 'flag Belarus', 'by nation country banner belarusian', 0],
            ['\uD83C\uDDE7\uD83C\uDDFF', 'flag Belize', 'bz nation country banner belizean', 0],
            ['\uD83C\uDDE8\uD83C\uDDE6', 'flag Canada', 'ca nation country banner canadian', 0],
            ['\uD83C\uDDE8\uD83C\uDDE8', 'flag Cocos (Keeling) Islands', 'flag cocos islands keeling nation country banner cocos islands', 0],
            ['\uD83C\uDDE8\uD83C\uDDE9', 'flag Congo - Kinshasa', 'flag congo kinshasa democratic republic nation country banner', 0],
            ['\uD83C\uDDE8\uD83C\uDDEB', 'flag Central African Republic', 'nation country banner central african republic', 0],
            ['\uD83C\uDDE8\uD83C\uDDEC', 'flag Congo - Brazzaville', 'flag congo brazzaville nation country banner congo brazzaville republic', 0],
            ['\uD83C\uDDE8\uD83C\uDDED', 'flag Switzerland', 'ch nation country banner cross red', 0],
            ['\uD83C\uDDE8\uD83C\uDDEE', 'flag C\u00F4te d\u2019Ivoire', 'flag cote d ivoire ivory coast nation country banner', 0],
            ['\uD83C\uDDE8\uD83C\uDDF0', 'flag Cook Islands', 'nation country banner cook islands island islander', 0],
            ['\uD83C\uDDE8\uD83C\uDDF1', 'flag Chile', 'nation country banner chilean', 0],
            ['\uD83C\uDDE8\uD83C\uDDF2', 'flag Cameroon', 'cm nation country banner cameroonian', 0],
            ['\uD83C\uDDE8\uD83C\uDDF3', 'flag China', 'chinese prc country nation banner cn', 0],
            ['\uD83C\uDDE8\uD83C\uDDF4', 'flag Colombia', 'co nation country banner colombian', 0],
            ['\uD83C\uDDE8\uD83C\uDDF5', 'flag Clipperton Island', '', 0],
            ['\uD83C\uDDE8\uD83C\uDDF6', 'flag Sark', 'cq banner', 0],
            ['\uD83C\uDDE8\uD83C\uDDF7', 'flag Costa Rica', 'nation country banner costa rica rican', 0],
            ['\uD83C\uDDE8\uD83C\uDDFA', 'flag Cuba', 'cu nation country banner cuban', 0],
            ['\uD83C\uDDE8\uD83C\uDDFB', 'flag Cape Verde', 'cabo nation country banner cape verde verdian', 0],
            ['\uD83C\uDDE8\uD83C\uDDFC', 'flag Cura\u00E7ao', 'flag curacao nation country banner curacao antilles', 0],
            ['\uD83C\uDDE8\uD83C\uDDFD', 'flag Christmas Island', 'nation country banner christmas island', 0],
            ['\uD83C\uDDE8\uD83C\uDDFE', 'flag Cyprus', 'cy nation country banner cypriot', 0],
            ['\uD83C\uDDE8\uD83C\uDDFF', 'flag Czechia', 'cz nation country banner czech republic', 0],
            ['\uD83C\uDDE9\uD83C\uDDEA', 'flag Germany', 'german nation country banner de deutsch', 0],
            ['\uD83C\uDDE9\uD83C\uDDEC', 'flag Diego Garcia', '', 0],
            ['\uD83C\uDDE9\uD83C\uDDEF', 'flag Djibouti', 'dj nation country banner djiboutian', 0],
            ['\uD83C\uDDE9\uD83C\uDDF0', 'flag Denmark', 'dk nation country banner danish', 0],
            ['\uD83C\uDDE9\uD83C\uDDF2', 'flag Dominica', 'dm nation country banner', 0],
            ['\uD83C\uDDE9\uD83C\uDDF4', 'flag Dominican Republic', 'nation country banner dominican republic dom rep', 0],
            ['\uD83C\uDDE9\uD83C\uDDFF', 'flag Algeria', 'dz nation country banner algerian', 0],
            ['\uD83C\uDDEA\uD83C\uDDE6', 'flag Ceuta & Melilla', 'flag ceuta melilla', 0],
            ['\uD83C\uDDEA\uD83C\uDDE8', 'flag Ecuador', 'ec nation country banner ecuadorian', 0],
            ['\uD83C\uDDEA\uD83C\uDDEA', 'flag Estonia', 'ee nation country banner estonian', 0],
            ['\uD83C\uDDEA\uD83C\uDDEC', 'flag Egypt', 'eg nation country banner egyptian', 0],
            ['\uD83C\uDDEA\uD83C\uDDED', 'flag Western Sahara', 'nation country banner western sahara saharan west', 0],
            ['\uD83C\uDDEA\uD83C\uDDF7', 'flag Eritrea', 'er nation country banner eritrean', 0],
            ['\uD83C\uDDEA\uD83C\uDDF8', 'flag Spain', 'nation country banner ceuta es indicator', 0],
            ['\uD83C\uDDEA\uD83C\uDDF9', 'flag Ethiopia', 'et nation country banner ethiopian', 0],
            ['\uD83C\uDDEA\uD83C\uDDFA', 'flag European Union', 'banner eu', 0],
            ['\uD83C\uDDEB\uD83C\uDDEE', 'flag Finland', 'fi nation country banner finnish', 0],
            ['\uD83C\uDDEB\uD83C\uDDEF', 'flag Fiji', 'fj nation country banner fijian', 0],
            ['\uD83C\uDDEB\uD83C\uDDF0', 'flag Falkland Islands', 'malvinas nation country banner falkland islands falklander', 0],
            ['\uD83C\uDDEB\uD83C\uDDF2', 'flag Micronesia', 'federated states nation country banner micronesian', 0],
            ['\uD83C\uDDEB\uD83C\uDDF4', 'flag Faroe Islands', 'nation country banner faroe islands island islander', 0],
            ['\uD83C\uDDEB\uD83C\uDDF7', 'flag France', 'banner nation french country clipperton fr', 0],
            ['\uD83C\uDDEC\uD83C\uDDE6', 'flag Gabon', 'ga nation country banner gabonese', 0],
            ['\uD83C\uDDEC\uD83C\uDDE7', 'flag United Kingdom', 'great britain northern ireland nation country', 0],
            ['\uD83C\uDDEC\uD83C\uDDE9', 'flag Grenada', 'gd nation country banner grenadian', 0],
            ['\uD83C\uDDEC\uD83C\uDDEA', 'flag Georgia', 'ge nation country banner georgian', 0],
            ['\uD83C\uDDEC\uD83C\uDDEB', 'flag French Guiana', 'nation country banner french guiana guinean', 0],
            ['\uD83C\uDDEC\uD83C\uDDEC', 'flag Guernsey', 'gg nation country banner', 0],
            ['\uD83C\uDDEC\uD83C\uDDED', 'flag Ghana', 'gh nation country banner ghanaian', 0],
            ['\uD83C\uDDEC\uD83C\uDDEE', 'flag Gibraltar', 'gi nation country banner gibraltarian', 0],
            ['\uD83C\uDDEC\uD83C\uDDF1', 'flag Greenland', 'gl nation country banner greenlandic', 0],
            ['\uD83C\uDDEC\uD83C\uDDF2', 'flag Gambia', 'gm nation country banner gambian\u00A0flag', 0],
            ['\uD83C\uDDEC\uD83C\uDDF3', 'flag Guinea', 'gn nation country banner guinean', 0],
            ['\uD83C\uDDEC\uD83C\uDDF5', 'flag Guadeloupe', 'gp nation country banner guadeloupean', 0],
            ['\uD83C\uDDEC\uD83C\uDDF6', 'flag Equatorial Guinea', 'gn nation country banner equatorial guinea equatoguinean', 0],
            ['\uD83C\uDDEC\uD83C\uDDF7', 'flag Greece', 'gr nation country banner greek', 0],
            ['\uD83C\uDDEC\uD83C\uDDF8', 'flag South Georgia & South Sandwich Islands', 'flag south georgia south sandwich islands nation country banner south georgia south sandwich islands island', 0],
            ['\uD83C\uDDEC\uD83C\uDDF9', 'flag Guatemala', 'gt nation country banner guatemalan', 0],
            ['\uD83C\uDDEC\uD83C\uDDFA', 'flag Guam', 'gu nation country banner chamorro guamanian', 0],
            ['\uD83C\uDDEC\uD83C\uDDFC', 'flag Guinea-Bissau', 'flag guinea bissau gw nation country banner guinea bissau', 0],
            ['\uD83C\uDDEC\uD83C\uDDFE', 'flag Guyana', 'gy nation country banner guyanese', 0],
            ['\uD83C\uDDED\uD83C\uDDF0', 'flag Hong Kong SAR China', 'nation country banner hong kong sar china', 0],
            ['\uD83C\uDDED\uD83C\uDDF2', 'flag Heard & McDonald Islands', 'flag heard mcdonald islands', 0],
            ['\uD83C\uDDED\uD83C\uDDF3', 'flag Honduras', 'hn nation country banner honduran', 0],
            ['\uD83C\uDDED\uD83C\uDDF7', 'flag Croatia', 'hr nation country banner croatian', 0],
            ['\uD83C\uDDED\uD83C\uDDF9', 'flag Haiti', 'ht nation country banner haitian', 0],
            ['\uD83C\uDDED\uD83C\uDDFA', 'flag Hungary', 'hu nation country banner hungarian', 0],
            ['\uD83C\uDDEE\uD83C\uDDE8', 'flag Canary Islands', 'nation country banner canary islands island', 0],
            ['\uD83C\uDDEE\uD83C\uDDE9', 'flag Indonesia', 'nation country banner indonesian', 0],
            ['\uD83C\uDDEE\uD83C\uDDEA', 'flag Ireland', 'ie nation country banner irish\u00A0flag', 0],
            ['\uD83C\uDDEE\uD83C\uDDF1', 'flag Israel', 'il nation country banner israeli', 0],
            ['\uD83C\uDDEE\uD83C\uDDF2', 'flag Isle of Man', 'nation country banner isle of man manx', 0],
            ['\uD83C\uDDEE\uD83C\uDDF3', 'flag India', 'in nation country banner indian', 0],
            ['\uD83C\uDDEE\uD83C\uDDF4', 'flag British Indian Ocean Territory', 'nation country banner british indian ocean territory chagos diego', 0],
            ['\uD83C\uDDEE\uD83C\uDDF6', 'flag Iraq', 'iq nation country banner iraqi', 0],
            ['\uD83C\uDDEE\uD83C\uDDF7', 'flag Iran', 'islamic republic nation country banner iranian\u00A0flag', 0],
            ['\uD83C\uDDEE\uD83C\uDDF8', 'flag Iceland', 'is nation country banner icelandic', 0],
            ['\uD83C\uDDEE\uD83C\uDDF9', 'flag Italy', 'nation country banner indicator italian letters', 0],
            ['\uD83C\uDDEF\uD83C\uDDEA', 'flag Jersey', 'je nation country banner', 0],
            ['\uD83C\uDDEF\uD83C\uDDF2', 'flag Jamaica', 'jm nation country banner jamaican\u00A0flag', 0],
            ['\uD83C\uDDEF\uD83C\uDDF4', 'flag Jordan', 'jo nation country banner jordanian', 0],
            ['\uD83C\uDDEF\uD83C\uDDF5', 'flag Japan', 'japanese nation country banner jp ja', 0],
            ['\uD83C\uDDF0\uD83C\uDDEA', 'flag Kenya', 'ke nation country banner kenyan', 0],
            ['\uD83C\uDDF0\uD83C\uDDEC', 'flag Kyrgyzstan', 'kg nation country banner kyrgyzstani', 0],
            ['\uD83C\uDDF0\uD83C\uDDED', 'flag Cambodia', 'kh nation country banner cambodian', 0],
            ['\uD83C\uDDF0\uD83C\uDDEE', 'flag Kiribati', 'ki nation country banner i', 0],
            ['\uD83C\uDDF0\uD83C\uDDF2', 'flag Comoros', 'km nation country banner comoran', 0],
            ['\uD83C\uDDF0\uD83C\uDDF3', 'flag St. Kitts & Nevis', 'flag st kitts nevis saint nation country banner st kitts nevis', 0],
            ['\uD83C\uDDF0\uD83C\uDDF5', 'flag North Korea', 'nation country banner north korea korean', 0],
            ['\uD83C\uDDF0\uD83C\uDDF7', 'flag South Korea', 'nation country banner south korea indicator korean', 0],
            ['\uD83C\uDDF0\uD83C\uDDFC', 'flag Kuwait', 'kw nation country banner kuwaiti', 0],
            ['\uD83C\uDDF0\uD83C\uDDFE', 'flag Cayman Islands', 'nation country banner cayman islands caymanian island', 0],
            ['\uD83C\uDDF0\uD83C\uDDFF', 'flag Kazakhstan', 'kz nation country banner kazakh kazakhstani', 0],
            ['\uD83C\uDDF1\uD83C\uDDE6', 'flag Laos', 'lao democratic republic nation country banner', 0],
            ['\uD83C\uDDF1\uD83C\uDDE7', 'flag Lebanon', 'lb nation country banner lebanese', 0],
            ['\uD83C\uDDF1\uD83C\uDDE8', 'flag St. Lucia', 'flag st lucia saint nation country banner st lucia', 0],
            ['\uD83C\uDDF1\uD83C\uDDEE', 'flag Liechtenstein', 'li nation country banner liechtensteiner', 0],
            ['\uD83C\uDDF1\uD83C\uDDF0', 'flag Sri Lanka', 'nation country banner sri lanka lankan', 0],
            ['\uD83C\uDDF1\uD83C\uDDF7', 'flag Liberia', 'lr nation country banner liberian', 0],
            ['\uD83C\uDDF1\uD83C\uDDF8', 'flag Lesotho', 'ls nation country banner basotho', 0],
            ['\uD83C\uDDF1\uD83C\uDDF9', 'flag Lithuania', 'lt nation country banner lithuanian', 0],
            ['\uD83C\uDDF1\uD83C\uDDFA', 'flag Luxembourg', 'lu nation country banner luxembourger', 0],
            ['\uD83C\uDDF1\uD83C\uDDFB', 'flag Latvia', 'lv nation country banner latvian', 0],
            ['\uD83C\uDDF1\uD83C\uDDFE', 'flag Libya', 'ly nation country banner libyan', 0],
            ['\uD83C\uDDF2\uD83C\uDDE6', 'flag Morocco', 'ma nation country banner moroccan', 0],
            ['\uD83C\uDDF2\uD83C\uDDE8', 'flag Monaco', 'mc nation country banner mon\u00E9gasque', 0],
            ['\uD83C\uDDF2\uD83C\uDDE9', 'flag Moldova', 'republic nation country banner moldovan', 0],
            ['\uD83C\uDDF2\uD83C\uDDEA', 'flag Montenegro', 'me nation country banner montenegrin', 0],
            ['\uD83C\uDDF2\uD83C\uDDEB', 'flag St. Martin', 'flag st martin', 0],
            ['\uD83C\uDDF2\uD83C\uDDEC', 'flag Madagascar', 'mg nation country banner madagascan', 0],
            ['\uD83C\uDDF2\uD83C\uDDED', 'flag Marshall Islands', 'nation country banner marshall islands island marshallese', 0],
            ['\uD83C\uDDF2\uD83C\uDDF0', 'flag North Macedonia', 'nation country banner north macedonia macedonian', 0],
            ['\uD83C\uDDF2\uD83C\uDDF1', 'flag Mali', 'ml nation country banner malian', 0],
            ['\uD83C\uDDF2\uD83C\uDDF2', 'flag Myanmar (Burma)', 'flag myanmar mm nation country banner burma', 0],
            ['\uD83C\uDDF2\uD83C\uDDF3', 'flag Mongolia', 'mn nation country banner mongolian', 0],
            ['\uD83C\uDDF2\uD83C\uDDF4', 'flag Macao SAR China', 'nation country banner macao sar china macanese\u00A0flag macau', 0],
            ['\uD83C\uDDF2\uD83C\uDDF5', 'flag Northern Mariana Islands', 'nation country banner northern mariana islands island micronesian', 0],
            ['\uD83C\uDDF2\uD83C\uDDF6', 'flag Martinique', 'mq nation country banner martiniquais\u00A0flag of\u00A0martinique', 0],
            ['\uD83C\uDDF2\uD83C\uDDF7', 'flag Mauritania', 'mr nation country banner mauritanian', 0],
            ['\uD83C\uDDF2\uD83C\uDDF8', 'flag Montserrat', 'ms nation country banner montserratian', 0],
            ['\uD83C\uDDF2\uD83C\uDDF9', 'flag Malta', 'mt nation country banner maltese', 0],
            ['\uD83C\uDDF2\uD83C\uDDFA', 'flag Mauritius', 'mu nation country banner mauritian', 0],
            ['\uD83C\uDDF2\uD83C\uDDFB', 'flag Maldives', 'mv nation country banner maldivian', 0],
            ['\uD83C\uDDF2\uD83C\uDDFC', 'flag Malawi', 'mw nation country banner malawian\u00A0flag', 0],
            ['\uD83C\uDDF2\uD83C\uDDFD', 'flag Mexico', 'mx nation country banner mexican', 0],
            ['\uD83C\uDDF2\uD83C\uDDFE', 'flag Malaysia', 'my nation country banner malaysian', 0],
            ['\uD83C\uDDF2\uD83C\uDDFF', 'flag Mozambique', 'mz nation country banner mozambican', 0],
            ['\uD83C\uDDF3\uD83C\uDDE6', 'flag Namibia', 'na nation country banner namibian', 0],
            ['\uD83C\uDDF3\uD83C\uDDE8', 'flag New Caledonia', 'nation country banner new caledonia caledonian', 0],
            ['\uD83C\uDDF3\uD83C\uDDEA', 'flag Niger', 'ne nation country banner nigerien\u00A0flag', 0],
            ['\uD83C\uDDF3\uD83C\uDDEB', 'flag Norfolk Island', 'nation country banner norfolk island', 0],
            ['\uD83C\uDDF3\uD83C\uDDEC', 'flag Nigeria', 'nation country banner nigerian', 0],
            ['\uD83C\uDDF3\uD83C\uDDEE', 'flag Nicaragua', 'ni nation country banner nicaraguan', 0],
            ['\uD83C\uDDF3\uD83C\uDDF1', 'flag Netherlands', 'nl nation country banner dutch', 0],
            ['\uD83C\uDDF3\uD83C\uDDF4', 'flag Norway', 'no nation country banner bouvet jan', 0],
            ['\uD83C\uDDF3\uD83C\uDDF5', 'flag Nepal', 'np nation country banner nepalese', 0],
            ['\uD83C\uDDF3\uD83C\uDDF7', 'flag Nauru', 'nr nation country banner nauruan', 0],
            ['\uD83C\uDDF3\uD83C\uDDFA', 'flag Niue', 'nu nation country banner niuean', 0],
            ['\uD83C\uDDF3\uD83C\uDDFF', 'flag New Zealand', 'nation country banner new zealand kiwi', 0],
            ['\uD83C\uDDF4\uD83C\uDDF2', 'flag Oman', 'om symbol nation country banner omani', 0],
            ['\uD83C\uDDF5\uD83C\uDDE6', 'flag Panama', 'pa nation country banner panamanian', 0],
            ['\uD83C\uDDF5\uD83C\uDDEA', 'flag Peru', 'pe nation country banner peruvian', 0],
            ['\uD83C\uDDF5\uD83C\uDDEB', 'flag French Polynesia', 'nation country banner french polynesia polynesian', 0],
            ['\uD83C\uDDF5\uD83C\uDDEC', 'flag Papua New Guinea', 'nation country banner papua new guinea guinean png', 0],
            ['\uD83C\uDDF5\uD83C\uDDED', 'flag Philippines', 'ph nation country banner', 0],
            ['\uD83C\uDDF5\uD83C\uDDF0', 'flag Pakistan', 'pk nation country banner pakistani', 0],
            ['\uD83C\uDDF5\uD83C\uDDF1', 'flag Poland', 'pl nation country banner polish', 0],
            ['\uD83C\uDDF5\uD83C\uDDF2', 'flag St. Pierre & Miquelon', 'flag st pierre miquelon saint nation country banner st pierre miquelon', 0],
            ['\uD83C\uDDF5\uD83C\uDDF3', 'flag Pitcairn Islands', 'nation country banner pitcairn islands island', 0],
            ['\uD83C\uDDF5\uD83C\uDDF7', 'flag Puerto Rico', 'nation country banner puerto rico rican', 0],
            ['\uD83C\uDDF5\uD83C\uDDF8', 'flag Palestinian Territories', 'palestine nation country banner palestinian territories', 0],
            ['\uD83C\uDDF5\uD83C\uDDF9', 'flag Portugal', 'pt nation country banner portugese', 0],
            ['\uD83C\uDDF5\uD83C\uDDFC', 'flag Palau', 'pw nation country banner palauan', 0],
            ['\uD83C\uDDF5\uD83C\uDDFE', 'flag Paraguay', 'py nation country banner paraguayan', 0],
            ['\uD83C\uDDF6\uD83C\uDDE6', 'flag Qatar', 'qa nation country banner qatari', 0],
            ['\uD83C\uDDF7\uD83C\uDDEA', 'flag R\u00E9union', 'flag reunion nation country banner reunion r\u00E9unionnais', 0],
            ['\uD83C\uDDF7\uD83C\uDDF4', 'flag Romania', 'ro nation country banner romanian', 0],
            ['\uD83C\uDDF7\uD83C\uDDF8', 'flag Serbia', 'rs nation country banner serbian\u00A0flag', 0],
            ['\uD83C\uDDF7\uD83C\uDDFA', 'flag Russia', 'russian federation nation country banner indicator', 0],
            ['\uD83C\uDDF7\uD83C\uDDFC', 'flag Rwanda', 'rw nation country banner rwandan', 0],
            ['\uD83C\uDDF8\uD83C\uDDE6', 'flag Saudi Arabia', 'nation country banner saudi arabia arabian\u00A0flag', 0],
            ['\uD83C\uDDF8\uD83C\uDDE7', 'flag Solomon Islands', 'nation country banner solomon islands island islander\u00A0flag', 0],
            ['\uD83C\uDDF8\uD83C\uDDE8', 'flag Seychelles', 'sc nation country banner seychellois\u00A0flag', 0],
            ['\uD83C\uDDF8\uD83C\uDDE9', 'flag Sudan', 'sd nation country banner sudanese', 0],
            ['\uD83C\uDDF8\uD83C\uDDEA', 'flag Sweden', 'se nation country banner swedish', 0],
            ['\uD83C\uDDF8\uD83C\uDDEC', 'flag Singapore', 'sg nation country banner singaporean', 0],
            ['\uD83C\uDDF8\uD83C\uDDED', 'flag St. Helena', 'flag st helena saint ascension tristan cunha nation', 0],
            ['\uD83C\uDDF8\uD83C\uDDEE', 'flag Slovenia', 'si nation country banner slovenian', 0],
            ['\uD83C\uDDF8\uD83C\uDDEF', 'flag Svalbard & Jan Mayen', 'flag svalbard jan mayen', 0],
            ['\uD83C\uDDF8\uD83C\uDDF0', 'flag Slovakia', 'sk nation country banner slovakian slovak\u00A0flag', 0],
            ['\uD83C\uDDF8\uD83C\uDDF1', 'flag Sierra Leone', 'nation country banner sierra leone leonean', 0],
            ['\uD83C\uDDF8\uD83C\uDDF2', 'flag San Marino', 'nation country banner san marino sammarinese', 0],
            ['\uD83C\uDDF8\uD83C\uDDF3', 'flag Senegal', 'sn nation country banner sengalese', 0],
            ['\uD83C\uDDF8\uD83C\uDDF4', 'flag Somalia', 'so nation country banner somalian\u00A0flag', 0],
            ['\uD83C\uDDF8\uD83C\uDDF7', 'flag Suriname', 'sr nation country banner surinamer', 0],
            ['\uD83C\uDDF8\uD83C\uDDF8', 'flag South Sudan', 'sd nation country banner south sudan sudanese\u00A0flag', 0],
            ['\uD83C\uDDF8\uD83C\uDDF9', 'flag S\u00E3o Tom\u00E9 & Pr\u00EDncipe', 'flag sao tome principe sao tome principe nation country', 0],
            ['\uD83C\uDDF8\uD83C\uDDFB', 'flag El Salvador', 'nation country banner el salvador salvadoran', 0],
            ['\uD83C\uDDF8\uD83C\uDDFD', 'flag Sint Maarten', 'dutch nation country banner sint maarten', 0],
            ['\uD83C\uDDF8\uD83C\uDDFE', 'flag Syria', 'syrian arab republic nation country banner', 0],
            ['\uD83C\uDDF8\uD83C\uDDFF', 'flag Eswatini', 'sz nation country banner swaziland', 0],
            ['\uD83C\uDDF9\uD83C\uDDE6', 'flag Tristan da Cunha', '', 0],
            ['\uD83C\uDDF9\uD83C\uDDE8', 'flag Turks & Caicos Islands', 'flag turks caicos islands nation country banner turks caicos islands island', 0],
            ['\uD83C\uDDF9\uD83C\uDDE9', 'flag Chad', 'td nation country banner chadian', 0],
            ['\uD83C\uDDF9\uD83C\uDDEB', 'flag French Southern Territories', 'nation country banner french southern territories antarctic lands', 0],
            ['\uD83C\uDDF9\uD83C\uDDEC', 'flag Togo', 'tg nation country banner togolese', 0],
            ['\uD83C\uDDF9\uD83C\uDDED', 'flag Thailand', 'th nation country banner thai', 0],
            ['\uD83C\uDDF9\uD83C\uDDEF', 'flag Tajikistan', 'tj nation country banner tajik', 0],
            ['\uD83C\uDDF9\uD83C\uDDF0', 'flag Tokelau', 'tk nation country banner tokelauan', 0],
            ['\uD83C\uDDF9\uD83C\uDDF1', 'flag Timor-Leste', 'flag timor leste nation country banner timor leste east', 0],
            ['\uD83C\uDDF9\uD83C\uDDF2', 'flag Turkmenistan', 'nation country banner turkmen', 0],
            ['\uD83C\uDDF9\uD83C\uDDF3', 'flag Tunisia', 'tn nation country banner tunisian', 0],
            ['\uD83C\uDDF9\uD83C\uDDF4', 'flag Tonga', 'to nation country banner tongan\u00A0flag', 0],
            ['\uD83C\uDDF9\uD83C\uDDF7', 'flag T\u00FCrkiye', 'flag turkey turkey nation country banner tr', 0],
            ['\uD83C\uDDF9\uD83C\uDDF9', 'flag Trinidad & Tobago', 'flag trinidad tobago nation country banner trinidad tobago', 0],
            ['\uD83C\uDDF9\uD83C\uDDFB', 'flag Tuvalu', 'nation country banner tuvaluan', 0],
            ['\uD83C\uDDF9\uD83C\uDDFC', 'flag Taiwan', 'tw nation country banner china taiwanese', 0],
            ['\uD83C\uDDF9\uD83C\uDDFF', 'flag Tanzania', 'united republic nation country banner tanzanian', 0],
            ['\uD83C\uDDFA\uD83C\uDDE6', 'flag Ukraine', 'ua nation country banner ukrainian', 0],
            ['\uD83C\uDDFA\uD83C\uDDEC', 'flag Uganda', 'ug nation country banner ugandan\u00A0flag', 0],
            ['\uD83C\uDDFA\uD83C\uDDF2', 'flag U.S. Outlying Islands', 'flag u s outlying islands us', 0],
            ['\uD83C\uDDFA\uD83C\uDDF3', 'flag United Nations', 'un banner', 0],
            ['\uD83C\uDDFA\uD83C\uDDF8', 'flag United States', 'america nation country banner united states american', 0],
            ['\uD83C\uDDFA\uD83C\uDDFE', 'flag Uruguay', 'uy nation country banner uruguayan', 0],
            ['\uD83C\uDDFA\uD83C\uDDFF', 'flag Uzbekistan', 'uz nation country banner uzbek uzbekistani', 0],
            ['\uD83C\uDDFB\uD83C\uDDE6', 'flag Vatican City', 'nation country banner vatican city vanticanien', 0],
            ['\uD83C\uDDFB\uD83C\uDDE8', 'flag St. Vincent & Grenadines', 'flag st vincent grenadines saint nation country banner st vincent grenadines', 0],
            ['\uD83C\uDDFB\uD83C\uDDEA', 'flag Venezuela', 've bolivarian republic nation country banner', 0],
            ['\uD83C\uDDFB\uD83C\uDDEC', 'flag British Virgin Islands', 'bvi nation country banner british virgin islands island', 0],
            ['\uD83C\uDDFB\uD83C\uDDEE', 'flag U.S. Virgin Islands', 'flag u s virgin islands us nation country banner u s virgin islands', 0],
            ['\uD83C\uDDFB\uD83C\uDDF3', 'flag Vietnam', 'viet nam nation country banner vietnamese', 0],
            ['\uD83C\uDDFB\uD83C\uDDFA', 'flag Vanuatu', 'vu nation country banner ni vanuatu\u00A0flag', 0],
            ['\uD83C\uDDFC\uD83C\uDDEB', 'flag Wallis & Futuna', 'flag wallis futuna nation country banner wallis futuna', 0],
            ['\uD83C\uDDFC\uD83C\uDDF8', 'flag Samoa', 'ws nation country banner samoan\u00A0flag', 0],
            ['\uD83C\uDDFD\uD83C\uDDF0', 'flag Kosovo', 'xk nation country banner kosovar', 0],
            ['\uD83C\uDDFE\uD83C\uDDEA', 'flag Yemen', 'ye nation country banner yemeni\u00A0flag', 0],
            ['\uD83C\uDDFE\uD83C\uDDF9', 'flag Mayotte', 'yt nation country banner', 0],
            ['\uD83C\uDDFF\uD83C\uDDE6', 'flag South Africa', 'nation country banner south africa african\u00A0flag', 0],
            ['\uD83C\uDDFF\uD83C\uDDF2', 'flag Zambia', 'zm nation country banner zambian', 0],
            ['\uD83C\uDDFF\uD83C\uDDFC', 'flag Zimbabwe', 'zw nation country banner zim zimbabwean\u00A0flag', 0],
            ['\uD83C\uDFF4\uDB40\uDC67\uDB40\uDC62\uDB40\uDC65\uDB40\uDC6E\uDB40\uDC67\uDB40\uDC7F', 'flag England', 'english cross george\'s st', 0],
            ['\uD83C\uDFF4\uDB40\uDC67\uDB40\uDC62\uDB40\uDC73\uDB40\uDC63\uDB40\uDC74\uDB40\uDC7F', 'flag Scotland', 'scottish andrew\'s cross saltire st', 0],
            ['\uD83C\uDFF4\uDB40\uDC67\uDB40\uDC62\uDB40\uDC77\uDB40\uDC6C\uDB40\uDC73\uDB40\uDC7F', 'flag Wales', 'welsh baner cymru ddraig dragon goch', 0],
        ] },
    ];

    // ---------- Start ----------
    if (!getApiKey()) {
        console.log('[FFS Chat] No API key set. Use your userscript menu \u2192 "Set FFScouter API key" (in Torn PDA, set your API key in PDA settings).');
        setTimeout(promptForKey, 1500);
    }

    scan(document.body);
    scanRetal(document.body);
    muteScan();
    textScan();
    toolbarScan();
    winScan();
    resizeScan();
    replyScan();
    sidebarEntryScan();
    chatGifScan();
    chatGifTextScan();

    // Torn redraws parts of the page (removing our badges/buttons without adding a
    // new element we could catch), so after any change we re-check the whole page.
    // Throttled (at most one re-check every 300ms, even though Torn's clocks change
    // the page constantly), and both scans skip anything already done.
    let rescanTimer = null;
    let muteFrame = false;
    const observer = new MutationObserver(() => {
        // muting runs on the next frame so muted messages don't flash up
        if (!muteFrame) {
            muteFrame = true;
            requestAnimationFrame(() => { muteFrame = false; muteScan(); textScan(); searchPass(); chatGifScan(); winScan(); selectPass(); resizeScan(); chatLayoutFix(); replyScan(); });
        }
        if (rescanTimer) return;
        rescanTimer = setTimeout(() => {
            rescanTimer = null;
            scan(document.body);
            scanRetal(document.body);
            toolbarScan();
            sidebarEntryScan();
            chatGifTextScan();
        }, 300);
    });
    observer.observe(document.body, { childList: true, subtree: true });

})().catch(err => {
    // Anything that stops the script starting is shown on the page, so it can be screenshotted.
    tcmBanner(`\u26A0 Chat tools ${SCRIPT_VERSION} couldn't start: ${(err && (err.stack || err.message)) || err}`, true);
    throw err;
});

// Small on-page banner (works even if the rest of the script failed)
function tcmBanner(text, isError) {
    const show = () => {
        try {
            const b = document.createElement('div');
            b.textContent = String(text).slice(0, 600);
            b.style.cssText = 'position:fixed;left:8px;right:8px;bottom:70px;z-index:2147483647;padding:10px 12px;border-radius:10px;' +
                'font:13px/1.4 Arial,sans-serif;white-space:pre-wrap;word-break:break-word;box-shadow:0 4px 14px rgba(0,0,0,.5);' +
                (isError ? 'background:#7a1f1f;color:#fff;' : 'background:rgba(30,60,30,.95);color:#dfd;');
            b.addEventListener('click', () => b.remove());
            (document.body || document.documentElement).appendChild(b);
            setTimeout(() => b.remove(), isError ? 30000 : 4000);
        } catch { /* nothing more we can do */ }
    };
    if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
}
