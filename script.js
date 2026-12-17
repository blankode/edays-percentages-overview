// ==UserScript==
// @name         eDays Analyzer Pro
// @namespace    http://tampermonkey.net/
// @version      31.6
// @description  Compact, live eDays timesheet dashboard: Today work/finish/break tracking, office attendance targets, buffer & outlook, rota progress, and Office Planner. Includes native toolbar integration, minimized view, dark mode, and seasonal Christmas effects.
// @match        https://*.e-days.com/*
// @updateURL    https://raw.githubusercontent.com/blankode/edays-percentages-overview/main/script.js
// @downloadURL  https://raw.githubusercontent.com/blankode/edays-percentages-overview/main/script.js
// @require      https://raw.githubusercontent.com/blankode/edays-percentages-overview/main/theme.js?release=20.4-theme-split-1
// @require      https://raw.githubusercontent.com/blankode/edays-percentages-overview/4eee1d7f9cfa3013c81d6c3438e24af554ad80b8/christmas_effects.js
// @run-at       document-start
// ==/UserScript==

// Changelog v31.6: Adapt to the December 17 Vue 3 Timesheet split: mount Analyzer and Christmas wrapper in the scrolling body before the month navigator, outside the sticky toolbar. Align both expanded and compact views to native day-card edges, recalculate spacing on resize, and derive To today / To home from the actual scroll root and visible header clearance. Preserve legacy layout, Christmas artwork, theme and time calculations.
// Changelog v31.5: Promote the approved Christmas scene to production: expanded Time Tracking only, December 14–31; responsive cabin beside the overview, animated multicolor lights, fireplace and window snowfall, centered shimmering greeting, five illustrated 3D presents with reflection dialogs, pointer-focus cleanup on close and isolated sticky-header stacking. Preserve site-wide winter snowfall, minimized mode, reduced-motion support, light/dark theme and existing timesheet calculations. Load the verified Christmas module by immutable commit; production updates come from main.
// Changelog v31.4: Strengthen the site-wide snowfall with 88 larger/brighter flakes, visible icy outlines in light mode, and a 32-flake mobile cap. Mount a fixed viewport overlay directly under the document root, above application stacking contexts, and use a closed shadow root so the bundled Dark Reader cannot recolor the flakes. Keep seasonal preference, click-through, hidden-tab and reduced-motion behavior.
// Changelog v31.3: Add a site-wide, non-interactive winter snowfall overlay using lightweight CSS-only animation in an isolated shadow root. Enabled by default during December–February, with a persistent Snowfall checkbox in Analyzer Settings, reduced-motion support, fewer flakes on small screens, and no animation in hidden tabs. No changes to timesheet arithmetic or existing progress bars.
// Changelog v31.2: Share the chronological Today progress renderer between expanded and minimized modes, including seamless blue/yellow segments, pause-colored comet and timeline tooltip. Reserve half the visual track in distinct grey for a half-day absence (AM left, PM right; unspecified half displayed on the right without claiming a time). Progress fills only the working half. Existing work targets, buffer and rota arithmetic remain unchanged.
// Changelog v31.1: Preserve the chronological yellow pause segment immediately after clock-in by retaining the zero-minute open period as a timeline boundary. No work time is credited before it accrues; calculations and animation styling remain unchanged.
// Changelog v31.0: Render Today as chronological work/pause intervals, including multiple and overnight intervals, with continuous blue/yellow gradients and a comet matching the latest segment. Scale to elapsed timeline plus remaining target; do not infer timestamps for manually entered breaks. Preserve existing time and buffer arithmetic.
// Changelog v30.9: Today progress now distinguishes credited mandatory break time in yellow from logged work in blue. The bar uses an 8h-net-work-plus-required-break visual baseline, caps credited break time at the mandatory allowance, and retains existing finish/overtime/buffer calculations. The comet's trailing tip becomes warm yellow over the break segment, with moving gold particles and reduced-motion support; day-off and no-required-break bars keep their original appearance.
// Changelog v30.8: Preserve the Include buffer toggle element through each Analyzer redraw so its on/off animation does not reset or flicker in Edge/Chromium. Keep event handlers bound only once, show the pressed state accessibly, and avoid reinitializing Dark Reader every 30 seconds. Ensure To today/To home retains its blue primary styling independently of Dark Reader CSS and recover Vue native scope attributes when possible; no buffer or rota arithmetic changed.
// Changelog v30.7: Keep the native Minimize/Expand control visible only while the actual Analyzer header is in view; hide it during scrolling using the existing real-position navigation state. Restyle To today/To home as a blue white-text primary action using the native Submit month proportions and locate it immediately after Save month as the final Timesheet toolbar action. Preserve scrolling, native action handlers, and existing analytics/theme behavior.
// Changelog v30.6: Reordered Vue 3 actions: Submit month immediately before Audit log, Settings immediately after the page's Dark/Light mode control, and To today/To home immediately after Minimize/Expand. Days Left now rounds UP to a whole 8h-equivalent day. Increased Office Planner off/weekend contrast, with orange vacation and light-red public-holiday markers. Vue 3 tagged days now tint header/footer using the tag's own color (with explicit holiday/vacation fallbacks) while retaining weekend tints for untagged weekends and not recoloring timesheet inputs.
// Changelog v30.5: For flexible-working users only, consolidate Activity Breakdown and Time vs Rota into one full-width compact horizontal strip styled like Today, with a shared outer surface, no separate card boxes, inline activity items and side-by-side rota ring/statistics. Responsive small-screen stacking preserves all values and regular-working layouts remain unchanged.
// Changelog v30.4: Hide office-target-dependent metrics and Office Planner for automatically detected flexible rotas, including expanded, compact, and Buffer & Outlook views. Display Activity Breakdown and Time vs Rota as two equal inline cards, responsive down to a single mobile column. Normal weekday rota UI and all calculations remain unchanged.
// Changelog v30.3: Corrected flexible-rota buffer to compare net logged time with completed shift targets, regardless of weekday/weekend, rather than incorrectly counting all elapsed weekdays as scheduled shifts. For worked days use 8h NET per shift (4h for a documented half day); blank weekdays do not consume a shift. Today while still clocked in does not debit its unfinished target, but surplus earned beyond the target is credited; once clocked out its actual variance is included. November 11 example: eight completed shifts total 64h01, giving +0h01 (not +8h01). The official 144h net monthly rota remains authoritative for month progress and remaining hours; flexible Workable now shows 18 equivalent rota shifts instead of 27 calendar possibilities. Updated labels/tooltips; preserved ordinary weekday mode and all other UI/theme/break logic.
// Changelog v30.2: Fix flexible-rota Buffer & Outlook falsely showing +10h55 instead of +8h06 in the provided November 2026 timesheet. eDays labels November 30 as "Public Holidays" (plural), but the absence parser only matched singular "holiday", making the official 144h net rota spread across 19 days (152h) rather than 18 days (144h). Recognize both holiday/holidays in Vue 3 absence chips and holiday classification. Preserve weekend substitutions, actual net work, Today projections, Minimized, day coloring and dark mode.
// Changelog v30.1: Detect weekend hours in the current month and switch Buffer & Outlook to a weekend-aware monthly-rota pace calculation. Use the authoritative net monthly rota, prorate its weekday baseline to contracted hours, include logged Saturday/Sunday work and offset unlogged elapsed weekdays that weekend shifts can replace; retain the existing fixed-weekday method when no weekend work is recorded. Count weekend entries as days worked and distinguish flexible pacing in the buffer label/tooltip. Give Vue 3 Saturday/Sunday cards a subtle blue-gray tint on their header and footer ONLY, using light/dark palette colors; day content remains unchanged. Preserved Today mandatory break rules, other timesheet features and existing native controls.
// Changelog v30.0: Implemented the animated blue/cyan comet effect ONLY in Expanded Today's real-percentage progress bar, with traveling streaks and a luminous endpoint. Refined the original tip in the same version: clipped glow to the existing 6px track, reduced the head from 12px to 8px, softened bloom, and reduced streak brightness so the endpoint looks integrated instead of like a detached neon dot. Preserved green completion, quiet 0%, reduced-motion support, dark mode, all calculations, Minimized and other progress bars, controls and layout.
// Changelog v20.9: Consolidated the v20.8 release history into one entry and bumped the userscript version for Tampermonkey update detection. Refined Today by showing standard finish/overtime and mandatory-break coverage on one horizontal status line (truncating only the break caption on narrow screens, with full text in a tooltip) and vertically centering the Today icon/title. Added a matching blue analytics icon beside Buffer & Outlook. Preserved existing work/break/buffer calculations, responsive light/dark styling, native Timesheet toolbar, and Expanded/Minimized behavior.
// Changelog v20.8: Redesigned the expanded Analyzer to match the approved dashboard mockup: Today moved to a prominent live header/status card with progress, finish and overtime estimates, break coverage and Include buffer; Buffer & Outlook became an inline KPI strip; Activity Breakdown, Office Target and Time vs Rota became three equal-height cards above Office Planner. Preserved the native Timesheet heading and Settings/Minimize controls without duplication, existing calculations, office-target celebration GIF and responsive dark mode. Matched the site using a white light-mode background, rounded cards, subtle shadows and refined typography; made the overall layout more compact with reduced spacing, card heights and donut sizes. Restyled the four-tile Minimized view to match, widened Today, shortened status labels and kept full explanations in tooltips. Aligned both layouts to the native month navigator (24px horizontal inset, 12px on narrow screens) and adjusted the animated Enhanced label spacing to match reference screenshots (margin-left: -12px). 
// Changelog v20.7: Fix Today overestimating the daily work target when Vue 3's read-only Breaks field mirrors real clock-out gaps (for example 1h28 break incorrectly produced 9h28). Separate 8h NET worked time from the maximum 30-minute outstanding mandatory break. Completed/off-clock breaks satisfy the requirement but never add their full duration to the target; explicitly editable breaks are only subtracted from gross periods when not already represented as gaps. Both full and compact Today, leave time and standard overtime now share the corrected calculation. Keep monthly buffer based on eDays net totals.
// Changelog v20.6: Vue 3 and legacy Today now project 8h net work plus the remaining portion of the mandatory break; real off-clock gaps (including the current pause) and entered breaks satisfy the requirement without double-counting. Recompute leave/normal overtime time on every live update and show break status in expanded/compact dashboards. To home now appears on manual scroll below the Analyzer header, before reaching Today's row. Buffer remains net recorded work vs net rota.
// Changelog v20.5: Fixed To today / To home not changing after manual scrolling: Vue 3 navigation now uses live scroll geometry instead of an indefinitely forced target, detects the actual vertically scrollable ancestor, listens to window and nested scroll events, and chooses the click destination from current page position. Preserved legacy navigation behavior.
// Changelog v20.4: Extracted the vendored Dark Reader runtime, anti-flash bootstrap, light/dark palette, all site-theme controls and site-wide CSS into theme.js via Tampermonkey @require. Analytics remain in script.js with an isolated theme interface. Version stays 20.4.
// Changelog v20.2: Add compatibility with new eDays v3 timesheet day cards, HH:MM inputs, day totals, activity selections, editable breaks, navigation, toolbar, and provisional monthly values if the original summary is absent. Preserve legacy DOM support.
// Changelog v20.1: Correct Buffer & Outlook double-counting clock-out gaps and selected breaks. Buffer now compares eDays net recorded time to net rota targets, including on the last workable day; break-inclusive gross time is still used exclusively for Today finish estimates. Preserve live clock-in buffer behavior and all v20.0 updates.
// Changelog v20.0: Make Office Planner readable: larger calendar hour labels, weekday text, week-pill time values, schedule summaries and stats, with higher text contrast and responsive wrapping for narrow screens. All calculations and previous fixes preserved.
// Changelog v19.10: Show standard end-of-day and overtime threshold independently of Include buffer in both expanded and compact Today dashboards. Buffer-adjusted leave estimates remain unchanged; time beyond the normal daily target is identified separately, with live overtime duration.
// Changelog v19.9: Restore configurable mandatory breaks from 0 to 480 minutes, including settings validation, localStorage persistence, and Today/Buffer/leave-time calculations. Respect longer breaks selected in eDays up to 480m without double-counting clock-out gaps; retain all v19.8 improvements.
// Changelog v19.8: Release the existing completed Office Target GIF card styling and the capped 30-minute Today break deduction. Version bump only; no functional changes beyond the prior 19.7 fixes.
// Changelog v19.7: Fix Today and Buffer break deduction. Use eDays' Breaks hour/minute selectors when nonzero, capped at 30 minutes; when 00:00, subtract the configured mandatory break (also capped at 30m). Never infer extra deductions from gaps between working periods. Show net worked time and consistent remaining/leave time in expanded and minimized Today views.
// Changelog v19.6: Promoted tested compact dashboard from script_mini.js into the main userscript. Added persistent Minimize/Expand control immediately after native Analyzer Settings, a four-metric compact view (Today, Office Target, Buffer, Month Progress), and compact Include buffer control; restored expanded-mode matching background, spacing, alignment and inner card borders without a visible outer border.
// Changelog v19.5: Eliminated the persisted-dark white flash on refresh with a document-start bootstrap and fixed Include buffer control rendering in dark mode.
// Changelog v19.4: Fixed Today highlight styling after refresh when persistent Dark Reader mode is enabled by making stylesheet/theme activation order deterministic.
// Changelog v19.4: Fixed light-mode switching removing Analyzer styles by recreating protected CSS after Dark Reader is disabled.
// Changelog v19.3: Uses the bundled official Dark Reader Dynamic Theme engine for site-wide dark mode; keeps the theme control beside Book time off, Analyzer Settings beside navigation, Time Tracking Enhanced branding, and the compact Analyzer layout.
// Changelog v19.2: Unified To today and Back to top into one native eDays c3-button placed immediately after Submit month; removed the separate floating navigation and Jump to today from the Today strip.
// Changelog v19.1: Added a subtle full-row Today highlight with blue accent, tinted background, and a stronger Today chip for faster visual scanning.
// Changelog v19.0: Replaced the inline Back to Analyzer button with a floating down-arrow that appears after scrolling and returns to the analyzer.
// Changelog v18.9: Added persistent Analyzer Settings for Office Target and Mandatory Break, with validation, live recalculation, and reset-to-defaults support.
// Changelog v18.8: Made the mandatory break configurable and included the missing break in Today buffer calculations so the predicted post-clock-out deficit is visible.
// Changelog v18.7: Unified exact office-time calculations across Office Target and Buffer & Outlook, fixed formatter initialization, and added mandatory 30-minute break handling to Today/leave-at time.
// Changelog v18.6: Buffer & Outlook now show exact days/hours/minutes, keep values on one line without resizing chips, and hide zero-value units such as 0d, 0h, and 0m.
// Changelog v18.5: Fixed buffer calculation to take only surplus/discrepancy into account.
// Changelog v18.4: Fixed percentage discrepancy across categories.
// Changelog v18.3: Fixed Buffer & Outlook to include today’s positive or negative variance in the current banked balance while preserving the pre-today buffer for the “Include buffer” option.
// Changelog v18.2: Unified button styling and hover behaviour, including the Back to Analyzer button.
// Changelog v18.2: Fixed Back to Analyzer scrolling so it no longer causes persistent horizontal page/title-bar shifting.
// Changelog v18.1: Office Target ring now derives office minutes from each day's own logged periods
// Changelog v18.1: instead of scaling by the recorded/rawTotal reconciliation factor, which could
// Changelog v18.1: round already-banked office minutes DOWN whenever a later day's activity was logged.
// Changelog v18.1: "Office Days Needed" / "WFH Days Available" chips now show exact hours (e.g. "3h 30m")
// Changelog v18.1: and relabel to "...Time Needed/Available" whenever the remaining amount is <= 1 day.
// Changelog v18.0: Correct half-day AM/PM vacation handling across Today, buffer, remaining time, and Office Planner calculations.
// Changelog v18.0: Day capacity is now 8h normally, 4h for AM/PM absences, and 0h for full absences/holidays/weekends.
// Changelog v18.0: Planner uses unique full-date keys, respects remaining daily capacity, and no longer treats every future day as an 8h slot.
// Changelog v18.0: Today leave-at time is shown only while a time period is actively open.
// Changelog v17.9: Fixed buffer calculation to use the true 8-hour daily target and prevent today's buffer from being double-counted.
// Changelog v17.8: Buttons now use blue styling in the light theme and orange styling in the dark theme.
/* ══ DEFAULT SETTINGS ══ */
const DEFAULT_OFF_TARGET = 60;               // Office target (% of rota hours)
const DEFAULT_MANDATORY_BREAK_MINUTES = 30;  // Projected break requirement applies to both eDays layouts
const MAX_MANDATORY_BREAK_MINUTES = 480;     // Up to 8 hours (settings and eDays Breaks)
(function() {
    'use strict';
/* Imported site theme: Dark Reader, palettes, and light/dark controls.
     * The theme module initializes with Analyzer callbacks at boot.
     */
    const ChristmasEffects = globalThis.EPChristmasEffects;
    const SiteTheme = globalThis.EPTheme;
    if (!SiteTheme) throw new Error('[eDays Analyzer Pro] Theme dependency failed to load');
    const getTheme = () => SiteTheme.getTheme();
    const applySiteTheme = () => SiteTheme.applySiteTheme();
    const ensureSiteThemeAction = () => SiteTheme.ensureSiteThemeAction();
    const initSiteEnhancements = () => SiteTheme.init({injectStyles, renderUI});

    /* ═══════════════════════════════════════════════════════════════
       LOCALSTORAGE KEYS
    ═══════════════════════════════════════════════════════════════ */
    const LS = {
        MINI_MODE: 'ep-mini-mode',
        TODAY_BUF: 'ep-today-buffer',
        PLANNER_OPEN: 'ep-planner-open',
        OFF_TARGET: 'ep-office-target',
        MANDATORY_BREAK: 'ep-mandatory-break',
    };

    let miniMode = localStorage.getItem(LS.MINI_MODE) === 'true';
    const readNumericSetting = (key, fallback, min, max) => {
        const raw = localStorage.getItem(key);
        if (raw === null) return fallback;
        const value = Number(raw);
        if (!Number.isFinite(value)) return fallback;
        return Math.max(min, Math.min(max, value));
    };

    let offTarget = readNumericSetting(
        LS.OFF_TARGET,
        DEFAULT_OFF_TARGET,
        0,
        100
    );

    let mandatoryBreakMinutes = readNumericSetting(
        LS.MANDATORY_BREAK,
        DEFAULT_MANDATORY_BREAK_MINUTES,
        0,
        MAX_MANDATORY_BREAK_MINUTES
    );
    /* ═══════════════════════════════════════════════════════════════
       UTILITIES
    ═══════════════════════════════════════════════════════════════ */
    const timeToMinutes = t => {
        if (!t) return 0;
        const [h, m] = t.split(':').map(Number);
        return h * 60 + (m || 0);
    };
    const STANDARD_DAY_MINUTES = 480;
    const HALF_DAY_MINUTES = STANDARD_DAY_MINUTES / 2;
    const round1 = value => Math.round((value + Number.EPSILON) * 10) / 10;
    const fmtHours = hours => {
        const rounded = round1(hours);
        return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
    };
    const fmt = mins => {
        const rounded = Math.round(mins || 0);
        const sign = rounded < 0 ? '-' : '';
        const abs = Math.abs(rounded);
        const h = Math.floor(abs / 60);
        const m = abs % 60;
        return m === 0 ? `${sign}${h}h` : `${sign}${h}h ${String(m).padStart(2, '0')}m`;
    };
    const fmtDaysAndTime = mins => {
        const total = Math.max(0, Math.round(mins || 0));
        if (total === 0) {
            return '';
        }
        const wholeDays = Math.floor(total / STANDARD_DAY_MINUTES);
        const remainder = total % STANDARD_DAY_MINUTES;
        const hours = Math.floor(remainder / 60);
        const minutes = remainder % 60;
        const parts = [];
        if (wholeDays > 0) {
            parts.push(`${wholeDays}d`);
        }
        if (hours > 0) {
            parts.push(`${hours}h`);
        }
        if (minutes > 0) {
            parts.push(`${minutes}m`);
        }
        return parts.join(' ');
    };
    const parseTime = value => {
        const m = (value || '').match(/([+-]?)(\d+):(\d{2})/);
        if (!m) return 0;
        const mins = parseInt(m[2], 10) * 60 + parseInt(m[3], 10);
        return m[1] === '-' ? -mins : mins;
    };
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const formatClock = date => date.toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    });
    /* ═══════════════════════════════════════════════════════════════
       SCROLL HELPERS
    ═══════════════════════════════════════════════════════════════ */
    const getScrollParent = el => {
        let p = el.parentElement;
        while (p) {
            if (p === document.scrollingElement || p === document.documentElement) return window;
            const {
                overflowY
            } = getComputedStyle(p);
            // Do not select a nested overflow container that cannot scroll
            // vertically: that leaves scrollTop at 0 even as the page moves.
            if (/(auto|scroll|overlay)/.test(overflowY) &&
                p.scrollHeight > p.clientHeight + 1) {
                return p;
            }
            p = p.parentElement;
        }
        return window;
    };
    const getV3Home = () => {
        const panel = document.getElementById('ep13');
        return panel?.closest('#ep-christmas-overview') || panel;
    };
    const getScrollViewportTop = root => root === window ? 0
        : Math.max(0, root.getBoundingClientRect().top + root.clientTop);
    // Account for actual pinned native bars, not a hardcoded viewport offset.
    const getV3ScrollOffset = root => {
        const origin = root === window ? 0 : root.getBoundingClientRect().top + root.clientTop;
        let edge = getScrollViewportTop(root);
        const header = findV3TimesheetHeader()?.header;
        const candidates = new Set([document.getElementById('main_menu_bar'),
            document.querySelector('.v3-title-bar'), header, header?.parentElement]);
        const bars = [...candidates].filter(Boolean).map(el => ({
            rect: el.getBoundingClientRect(), style: getComputedStyle(el)
        })).filter(({rect,style}) => /^(sticky|fixed)$/.test(style.position) && rect.height > 0)
          .sort((a,b) => a.rect.top-b.rect.top);
        for (const {rect,style} of bars) {
            const top = parseFloat(style.top);
            if (rect.bottom > edge && rect.bottom < window.innerHeight &&
                (rect.top <= edge + 12 || (Number.isFinite(top) && rect.top <= Math.max(edge,origin+top)+2)))
                edge = rect.bottom;
        }
        return Math.max(8,edge-origin+8);
    };
    const scrollV3To = (element, root = getScrollParent(element)) => {
        const metrics = getScrollMetrics(element,root);
        root.scrollTo({top:Math.max(0,metrics.target-getV3ScrollOffset(root)),behavior:'smooth'});
    };
    const jumpToToday = () => {
        const d = getTimesheetDays().find(isTodayDay);
        if (d) {
                if (isV3Timesheet()) { scrollV3To(d); return; }
                const sp = getScrollParent(d);
                const offset = 80;
                if (sp === window) {
                    const y = d.getBoundingClientRect().top + window.scrollY - offset;
                    window.scrollTo({
                        top: y,
                        behavior: 'smooth'
                    });
                } else {
                    const y = d.getBoundingClientRect().top - sp.getBoundingClientRect().top + sp.scrollTop - offset;
                    sp.scrollTo({
                        top: y,
                        behavior: 'smooth'
                    });
                }
        }
    };
    const jumpToAnalyzer = () => {
        const el = document.getElementById('ep13');
        if (!el) return;
        if (isV3Timesheet()) {
            const home = getV3Home();
            const homeRoot = getScrollParent(home);
            const day = getTodayRow() || getTimesheetDays()[0];
            const dayRoot = day && getScrollParent(day);
            if (dayRoot && dayRoot !== homeRoot) dayRoot.scrollTo({top:0,behavior:'smooth'});
            scrollV3To(home,homeRoot);
            return;
        }
        const sp = getScrollParent(el);
        const offset = 75;
        if (sp === window) {
            const left = window.scrollX;
            const top = el.getBoundingClientRect().top + window.scrollY - offset;
            window.scrollTo({
                top,
                left,
                behavior: 'smooth'
            });
        } else {
            const left = sp.scrollLeft;
            const top = el.getBoundingClientRect().top - sp.getBoundingClientRect().top + sp.scrollTop - offset;
            sp.scrollTo({
                top,
                left,
                behavior: 'smooth'
            });
        }
    };
    /* ═══════════════════════════════════════════════════════════════
       PERIOD / DAY HELPERS
    ═══════════════════════════════════════════════════════════════ */
    // v3 uses persistent IDs, while its generated CSS-module suffixes change.
    const DAY_SELECTOR = '.tt_day_container, [id^="timesheet-day-"]';
    const PERIOD_SELECTOR = '.tt_period_container, [class*="_period-container_"]';
    const getTimesheetDays = () => [...document.querySelectorAll(DAY_SELECTOR)];
    const isV3Timesheet = () => !!document.querySelector('[id^="timesheet-day-"]');
    // eDays Vue 3 replaces <v3-timesheet> with a rendered ordinary div tree.
    const findV3TimesheetHeader = () => {
        const view = document.querySelector('#main_content_wrapper .grid_12 > .edays-vue3')
            || document.querySelector('#main_content_wrapper .edays-vue3');
        if (!view) return null;
        const title = [...view.querySelectorAll('div[class*="_title-container_"]')]
            .find(el => {
                // Our Enhanced label must not interfere with future header lookups.
                const nativeLabel = [...el.childNodes]
                    .filter(node => node.nodeType !== 1 || !node.classList?.contains('ep-enhanced-text'))
                    .map(node => node.textContent || '').join(' ').replace(/\s+/g, ' ').trim();
                return /^Timesheet$/i.test(nativeLabel);
            });
        const header = title?.parentElement;
        if (!header) return null;
        const actions = [...header.children].find(el => el.matches('div[class*="_actions_"]'));
        return actions ? {view,header,actions,title} : null;
    };
    // The titlebar is now in a sticky sibling of the real Timesheet body.
    // Find the day-containing branch structurally; never depend on a hash.
    const findV3TimesheetBody = result => {
        const day = result?.view.querySelector('[id^="timesheet-day-"]');
        if (!day || !result.header) return null;
        const named = day.closest('[class*="_timesheet_"]');
        if (named && result.view.contains(named) && !named.contains(result.header)) return named;
        // Fallback for a renamed body: locate the sibling branch holding days
        // and the month selector, not the sticky titlebar or a single day card.
        let branch = day.parentElement;
        while (branch && result.view.contains(branch)) {
            const parent = branch.parentElement;
            if (parent?.contains(result.header) && !branch.contains(result.header)) return branch;
            branch = parent;
        }
        return null;
    };
    const alignV3Overview = () => {
        const mount = getV3Home();
        if (!mount?.classList.contains('ep-v3-body-mounted') || !mount.isConnected) return;
        const body = mount.parentElement;
        const day = body?.querySelector('[id^="timesheet-day-"]');
        if (!day) return;
        const box = mount.getBoundingClientRect(), card = day.getBoundingClientRect();
        if (box.width < 1 || card.width < 1) return;
        const left = Math.max(0,Math.round(card.left-box.left));
        const right = Math.max(0,Math.round(box.right-card.right));
        // Measured padding accounts for native body padding without doubling it.
        if (left+right >= box.width-80) return;
        for (const [name,value] of [['--ep-v3-inset-left',left+'px'],['--ep-v3-inset-right',right+'px']])
            if (mount.style.getPropertyValue(name) !== value) mount.style.setProperty(name,value);
    };
    const getTimesheetPeriods = dayEl => [...dayEl.querySelectorAll(PERIOD_SELECTOR)];
    const getActivityName = periodEl => periodEl.querySelector('.chosen-single span')?.textContent?.trim()
        || periodEl.querySelector('[aria-haspopup="listbox"] > span')?.textContent?.trim()
        || periodEl.querySelector('button[id^="headlessui-listbox-button"]')?.textContent?.trim()
        || 'No Activity';
    const getDayLabel = dayEl => dayEl.querySelector('.timesheet_day_text')?.textContent?.trim()
        || dayEl.querySelector('[class*="_top-content_"] [class*="_date_"]')?.textContent?.trim()
        || (dayEl.id?.startsWith('timesheet-day-') ? dayEl.id.slice(14) : '');
    const getDayTotalMinutes = dayEl => {
        const original = dayEl.querySelector('.duration_hours')?.textContent?.trim();
        if (original) return parseTime(original);
        const current = dayEl.querySelector('[class*="_bottom-row_"] [class*="_total-hours_"] [class*="_hhmm_"]');
        return current ? parseTime(current.textContent?.trim()) : 0;
    };
    const isTodayDay = dayEl => {
        if (dayEl.querySelector('.today_chip')) return true;
        const date = parseDayDate(getDayLabel(dayEl));
        return !!date && getLocalDayStamp(date) === getLocalDayStamp(new Date());
    };
    const getPeriodTimeValues = periodEl => {
        const nativeInputs = periodEl.querySelectorAll('input[type="time"]');
        let start = nativeInputs[0]?.value || '';
        let end = nativeInputs[1]?.value || '';
        if (!nativeInputs.length) {
            const columns = [...periodEl.querySelectorAll('[class*="_col-time_"] [class*="_time-container_"]')];
            const read = control => {
                const inputs = control?.querySelectorAll('input');
                if (!inputs || inputs.length < 2) return '';
                const h = inputs[0].value?.trim() || '';
                const m = inputs[1].value?.trim() || '';
                if (!/^\d{1,2}$/.test(h) || !/^\d{1,2}$/.test(m) ||
                    +h > 23 || +m > 59) return '';
                return h.padStart(2, '0') + ':' + m.padStart(2, '0');
            };
            start = read(columns[0]);
            end = read(columns[1]);
        }
        if (!start) {
            const label = periodEl.querySelector('label.hiddenLabel')?.textContent || '';
            const m = label.match(/(\d{1,2}:\d{2})\s+to(?:\s+(\d{1,2}:\d{2}))?/i);
            if (m) { start = m[1] || ''; end = m[2] || ''; }
        }
        return {start,end};
    };
    const isOpenPeriod = periodEl => {
        const {
            start,
            end
        } = getPeriodTimeValues(periodEl);
        return !!start && !end;
    };
    const getPeriodMinutes = (periodEl, allowOpen = false) => {
        const {
            start,
            end
        } = getPeriodTimeValues(periodEl);
        if (!start) return 0;
        let effectiveEnd = end;
        if (!effectiveEnd) {
            if (!allowOpen) return 0;
            const n = new Date();
            effectiveEnd = `${String(n.getHours()).padStart(2, '0')}:` + `${String(n.getMinutes()).padStart(2, '0')}`;
        }
        const d = timeToMinutes(effectiveEnd) - timeToMinutes(start);
        return d > 0 ? d : 0;
    };
    const getAbsenceInfo = dayEl => {
        const legacy = dayEl.querySelector('.absence_detail_text')?.textContent?.trim() || '';
        // New v3 absence chips: "Vacation: Full Day", "Vacation: AM", etc.
        // Public holidays are labeled "Public Holidays - ... : Full Day" by eDays.
        // Handle both singular and plural in detection AND classification, or
        // the flexible-rota monthly baseline incorrectly adds an extra 8h slot.
        const absenceKeyword = /\b(?:vacation|sickness|sick|absence|holidays?|leave|time off)\b/i;
        const v3Tag = [...dayEl.querySelectorAll('[class*="_tags_"] [class*="_information_"]')]
            .map(el => el.textContent.replace(/\s+/g,' ').trim())
            .find(t => absenceKeyword.test(t)) || '';
        const fallback = dayEl.querySelector('[class*="_absence-detail_"],[class*="_absence-name_"],[class*="_absence-label_"]')?.textContent?.trim() || '';
        const text = legacy || v3Tag || fallback;
        const halfPart = text.match(/\b(AM|PM)\b/i)?.[1]?.toUpperCase() || null;
        const isHalfDay = !!halfPart || /\bhalf[\s-]*day\b/i.test(text);
        const isHoliday = /\bholidays?\b/i.test(text);
        return {text, isHalfDay, halfDayPart:halfPart, isHoliday, isFullAbsence:!!text && !isHalfDay};
    };
    const getDayName = dayEl => (getDayLabel(dayEl).split(/\s+/)[0] || '').replace(/[^A-Za-z]/g, '');
    const isWeekendDay = dayEl => {
        const parsed = parseDayDate(getDayLabel(dayEl));
        if (parsed) return parsed.getDay() === 0 || parsed.getDay() === 6;
        const name = getDayName(dayEl);
        return name === 'Saturday' || name === 'Sunday';
    };
    // Only header/footer are tinted. Native day bodies, inputs and controls
    // keep their own colors. Tagged days outrank the plain weekend highlight.
    const markV3WeekendCards = () => {
        const T = getTheme();
        for (const day of getTimesheetDays()) {
            if (!day.id?.startsWith('timesheet-day-')) continue;
            const weekend = isWeekendDay(day);
            if (day.classList.contains('ep-v3-weekend') !== weekend)
                day.classList.toggle('ep-v3-weekend', weekend);
            const tagNodes = [...day.querySelectorAll('[class*="_tags_"] [class*="_information_"]')]
                .filter(node => node.textContent.trim());
            const absence = getAbsenceInfo(day);
            const label = (absence.text || tagNodes.map(n => n.textContent.trim()).join(' ')).trim();
            const tagged = !!label;
            if (day.classList.contains('ep-v3-tagged') !== tagged)
                day.classList.toggle('ep-v3-tagged', tagged);
            if (!tagged) {
                if (day.style.getPropertyValue('--ep-v3-tag-bg'))
                    day.style.removeProperty('--ep-v3-tag-bg');
                continue;
            }
            const holiday = /\bpublic\s+holidays?\b/i.test(label);
            const vacation = /\bvacation\b/i.test(label);
            const sick = /\b(sickness|sick)\b/i.test(label);
            // Match the tag background where available, even when eDays
            // introduces a new named tag. Avoid transparent/neutral wrappers.
            let tagColor = '';
            if (!holiday) {
                const preferred = tagNodes.find(n => label.toLowerCase().includes(n.textContent.trim().toLowerCase()))
                    || tagNodes[0];
                let node = preferred;
                for (let depth = 0; node && depth < 4; depth++, node = node.parentElement) {
                    const background = getComputedStyle(node).backgroundColor;
                    const components = background.match(/^rgba?\(([^)]+)\)$/i)?.[1]
                        ?.split(',').map(v => Number.parseFloat(v.trim())) || [];
                    if (components.length >= 3 && (components.length < 4 || components[3] > .15)) {
                        const [red, green, blue] = components;
                        if (Math.max(red,green,blue) - Math.min(red,green,blue) > 25) {
                            tagColor = background;
                            break;
                        }
                    }
                    if (node.className && typeof node.className === 'string' && node.className.includes('_tags_')) break;
                }
            }
            if (!tagColor) tagColor = holiday ? '#ef4444'
                : vacation ? '#f59e0b'
                : sick ? '#a855f7'
                : '#64748b';
            const surface = T.isDark ? '#202324' : '#ffffff';
            const newTint = holiday
                ? (T.isDark ? '#52282f' : '#ffe2e5')
                : `color-mix(in srgb, ${tagColor} ${T.isDark ? 39 : 32}%, ${surface})`;
            if (day.style.getPropertyValue('--ep-v3-tag-bg') !== newTint)
                day.style.setProperty('--ep-v3-tag-bg', newTint);
        }
    };
    const getDayWorkTargetMinutes = dayEl => {
        if (isWeekendDay(dayEl)) return 0;
        const absence = getAbsenceInfo(dayEl);
        if (absence.isHalfDay) {
            return HALF_DAY_MINUTES;
        }
        if (absence.isFullAbsence || absence.isHoliday) {
            return 0;
        }
        return STANDARD_DAY_MINUTES;
    };
    const parseDayDate = label => {
        const iso = (label || '').match(/(?:^|\s)(\d{4})-(\d{1,2})-(\d{1,2})(?:\s|$)/);
        const regular = (label || '').match(/(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4})/);
        if (!iso && !regular) return null;
        const day = Number(iso ? iso[3] : regular[1]);
        const month = Number(iso ? iso[2] : regular[2]);
        const year = Number(iso ? iso[1] : regular[3]);
        const date = new Date(year, month - 1, day);
        return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
    };
    const getDateKey = (date, fallback) => {
        if (!date) return fallback;
        return (`${date.getFullYear()}-` + `${String(date.getMonth() + 1).padStart(2, '0')}-` + `${String(date.getDate()).padStart(2, '0')}`);
    };
    const getLocalDayStamp = date => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
    const getLiveDayMinutes = dayEl => {
        const saved = getDayTotalMinutes(dayEl);
        if (!isTodayDay(dayEl)) return saved || getTimesheetPeriods(dayEl).reduce(
            (sum,p) => sum + getPeriodMinutes(p), 0);
        let live = 0;
        getTimesheetPeriods(dayEl).forEach(p => {
            live += getPeriodMinutes(p, true);
        });
        return Math.max(saved, live);
    };
    // Mandatory break applies to a full workday in both layouts. Day target is NET work.
    const getRequiredMandatoryBreakMinutes = dayEl =>
        getDayWorkTargetMinutes(dayEl) >= STANDARD_DAY_MINUTES ? mandatoryBreakMinutes : 0;

    const getEnteredBreakMinutes = dayEl => {
        const selects = dayEl.querySelectorAll('.tt_break_container .breaks_timepicker select');
        if (selects.length >= 2) {
            const h = Number(selects[0].value), m = Number(selects[1].value);
            if (Number.isInteger(h) && Number.isInteger(m) &&
                h >= 0 && h <= 23 && m >= 0 && m <= 59)
                return Math.min(MAX_MANDATORY_BREAK_MINUTES, h * 60 + m);
        }
        const field = [...dayEl.querySelectorAll('[class*="_bottom-row_"] [class*="_field_"]')]
            .find(el => /^Breaks\s*:/i.test(el.querySelector('span')?.textContent?.trim() || ''));
        const inputs = field?.querySelectorAll('[class*="_time-container_"] input');
        if (inputs?.length >= 2) {
            // In Vue 3 the read-only Breaks value is normally the sum of
            // clock-out gaps, NOT an additional break inside working periods.
            // Treating it as an extra deduction added 1h28 to an 8h target.
            if (isV3Timesheet() && [...inputs].some(input =>
                input.disabled || input.readOnly ||
                input.closest('[class*="_read-only_"]'))) return 0;
            const h = inputs[0].value?.trim() || '', m = inputs[1].value?.trim() || '';
            if (/^\d{1,2}$/.test(h) && /^\d{1,2}$/.test(m) && +h <= 23 && +m <= 59)
                return Math.min(MAX_MANDATORY_BREAK_MINUTES, +h * 60 + +m);
        }
        return 0;
    };

    const getTodayBreakInfo = dayEl => {
        const requiredMinutes = getRequiredMandatoryBreakMinutes(dayEl);
        const enteredMinutes = getEnteredBreakMinutes(dayEl);
        const now = new Date();
        const nowMinutes = now.getHours() * 60 + now.getMinutes();
        // Merge period intervals in chronological order; gaps are never worked hours.
        const intervals = getTimesheetPeriods(dayEl).map(getPeriodTimeValues)
            .filter(p => p.start && (!p.end || timeToMinutes(p.end) >= timeToMinutes(p.start)))
            .map(p => ({
                start: timeToMinutes(p.start),
                end: p.end ? Math.min(timeToMinutes(p.end), nowMinutes) : nowMinutes,
                open: !p.end
            }))
            .filter(p => p.start <= nowMinutes && p.end >= p.start)
            .sort((a,b) => a.start - b.start || a.end - b.end);
        let completedGapMinutes = 0, lastEnd = null;
        for (const period of intervals) {
            if (lastEnd !== null && period.start > lastEnd)
                completedGapMinutes += period.start - lastEnd;
            lastEnd = Math.max(lastEnd ?? period.end, period.end);
        }
        // Current clock-out gap also contributes to break coverage in real time.
        const active = intervals.some(p => p.open);
        const loggedBeforePause = intervals.reduce((sum, p) => sum + p.end - p.start, 0);
        // An off-clock gap after the full shift has ended is not a lunch break.
        // Count the ongoing pause only while the user still needs work time.
        const canStillResume = loggedBeforePause < getDayWorkTargetMinutes(dayEl) + enteredMinutes;
        const ongoingGapMinutes = !active && canStillResume && lastEnd !== null
            ? Math.max(0, nowMinutes - lastEnd) : 0;
        const offClockGapMinutes = completedGapMinutes + ongoingGapMinutes;
        // A reported break can overlap the gap seen between intervals.
        // Credit the larger amount, never their sum, to avoid double credit.
        const coveredBreakMinutes = Math.max(enteredMinutes, offClockGapMinutes);
        const missingMandatoryMinutes = Math.max(0,
            requiredMinutes - coveredBreakMinutes);
        // Editable breaks exceeding off-clock gaps can be inside periods.
        // Exclude those minutes from NET worked time, NOT by increasing the
        // work target. The displayed target is always 8h + at most the
        // outstanding mandatory break (30m by default), never 8h + all breaks.
        const inlineBreakMinutes = Math.max(0,
            enteredMinutes - offClockGapMinutes);
        const additionalMinutes = missingMandatoryMinutes;
        return { requiredMinutes, enteredMinutes, completedGapMinutes,
            ongoingGapMinutes, offClockGapMinutes, coveredBreakMinutes,
            missingMandatoryMinutes, inlineBreakMinutes, additionalMinutes };
    };

    const getTodayBreakCaption = today => {
        if (!today || today.requiredBreakMinutes <= 0) return '';
        if (today.ongoingGapMinutes > 0 && !today.isRunning)
            return 'Clocked out: ' + fmt(today.ongoingGapMinutes) + ' gap · ' +
                (today.missingMandatoryBreakMinutes > 0
                    ? fmt(today.missingMandatoryBreakMinutes) + ' mandatory break still needed'
                    : 'mandatory break covered');
        if (today.missingMandatoryBreakMinutes > 0)
            return 'Mandatory break: ' + fmt(today.missingMandatoryBreakMinutes) + ' still needed';
        return today.offClockGapMinutes > 0
            ? 'Mandatory break covered by ' + fmt(today.offClockGapMinutes) + ' off-clock gap'
            : 'Mandatory break covered by entered break';
    };
    /* ═══════════════════════════════════════════════════════════════
       ICONS
    ═══════════════════════════════════════════════════════════════ */
    const ICONS = {
        // Neutral analytics icon; trend direction is already shown on the buffer KPI.
        analytics: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 3h2v16h16v2H3V3zm5 12h3v4H8v-4zm5-5h3v9h-3v-9zm5-6h3v15h-3V4z"/></svg>`,
        office: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 21h18v-2H3v2zm0-4h18v-2H3v2zm0-4h18v-2H3v2zm0-4h18V7H3v2zm0-6v2h18V3H3z"/></svg>`,
        laptop: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 18c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2H0v2h24v-2h-4zM4 6h16v10H4V6z"/></svg>`,
        flight: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>`,
        block: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15v-4H7l5-8v4h4l-5 8z"/></svg>`,
        timer: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M15 1H9v2h6V1zm-4 13h2V8h-2v6zm8.03-6.61l1.42-1.42c-.43-.51-.9-.99-1.41-1.41l-1.42 1.42C16.07 4.74 14.12 4 12 4c-4.97 0-9 4.03-9 9s4.02 9 9 9 9-4.03 9-9c0-2.12-.74-4.07-1.97-5.61zM12 20c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z"/></svg>`,
        trending_up: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z"/></svg>`,
        trending_down: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 18l2.29-2.29-4.88-4.88-4 4L2 7.41 3.41 6l6 6 4-4 6.3 6.29L22 12v6z"/></svg>`,
        trending_flat: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M22 12l-4-4v3H3v2h15v3z"/></svg>`,
        check: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>`,
        warning: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>`,
        calendar: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z"/></svg>`,
        today: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm0 16H5V8h14v11zM7 10h5v5H7z"/></svg>`,
        flag: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14.4 6L14 4H5v17h2v-7h5.6l.4 2h7V6z"/></svg>`,
        savings: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11.5 2C6.81 2 3 5.81 3 10.5S6.81 19 11.5 19h.5v3c4.86-2.34 8-7 8-11.5C20 5.81 16.19 2 11.5 2zm1 14.5h-2v-2h2v2zm0-4h-2c0-3.25 3-3 3-5 0-1.1-.9-2-2-2s-2 .9-2 2h-2c0-2.21 1.79-4 4-4s4 1.79 4 4c0 2.5-3 2.75-3 5z"/></svg>`,
        sun: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.76 4.84l-1.8-1.79-1.41 1.41 1.79 1.79 1.42-1.41zM4 10.5H1v2h3v-2zm9-9.95h-2V3.5h2V.55zm7.45 3.91l-1.41-1.41-1.79 1.79 1.41 1.41 1.79-1.79zm-3.21 13.7l1.79 1.8 1.41-1.41-1.8-1.79-1.4 1.4zM20 10.5v2h3v-2h-3zm-8-5c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm-1 16.95h2V19.5h-2v2.95zm-7.45-3.91l1.41 1.41 1.79-1.8-1.41-1.41-1.79 1.8z"/></svg>`,
        moon: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z"/></svg>`,
        arrow_down: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8 8-8z"/></svg>`,
        arrow_up: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8-8 8z"/></svg>`,
        chevron_down: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/></svg>`,
        chevron_up: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6 1.41 1.41z"/></svg>`,
        settings: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.43 12.98c.04-.32.07-.65.07-.98s-.03-.66-.08-.98l2.11-1.65c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.37-.31-.6-.22l-2.49 1c-.52-.4-1.08-.73-1.69-.98L14.5 2.42A.488.488 0 0 0 14 2h-4c-.25 0-.46.18-.49.42L9.13 5.07c-.61.25-1.17.59-1.69.98l-2.49-1a.49.49 0 0 0-.6.22l-2 3.46c-.13.22-.07.49.12.64l2.11 1.65c-.05.32-.08.66-.08.98s.03.66.08.98l-2.11 1.65a.5.5 0 0 0-.12.64l2 3.46c.12.22.37.31.6.22l2.49-1c.52.4 1.08.73 1.69.98l.38 2.65c.03.24.24.42.49.42h4c.25 0 .46-.18.49-.42l.38-2.65c.61-.25 1.17-.58 1.69-.98l2.49 1c.23.08.48 0 .6-.22l2-3.46a.5.5 0 0 0-.12-.64l-2.11-1.65zM12 15.5A3.5 3.5 0 1 1 12 8a3.5 3.5 0 0 1 0 7.5z"/></svg>`,
    };
    const icon = (name, size = 14, color = '#fff') => `<span style="display:inline-flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;color:${color};flex-shrink:0;">${ICONS[name] || ''}</span>`;
    const iconBadge = (name, bg, size = 28) => `<span style="display:inline-flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;background:${bg};border-radius:7px;flex-shrink:0;color:#fff;">${ICONS[name] || ''}</span>`;
    /* ═══════════════════════════════════════════════════════════════
       OFFICE TARGET COLOR / RING
    ═══════════════════════════════════════════════════════════════ */
    const getOffColor = p => p >= 100 ? '#22c55e' : p >= 85 ? '#84cc16' : p >= 65 ? '#eab308' : p >= 45 ? '#f97316' : '#ef4444';
    const ring = ({
        r = 54,
        pct,
        color,
        sw = 6,
        trackColor
    }) => {
        const circ = 2 * Math.PI * r;
        const dash = clamp(pct, 0, 100) / 100 * circ;
        const cx = r + sw + 1;
        const sz = cx * 2;
        return `
            <svg
                viewBox="0 0 ${sz} ${sz}"
                style="transform:rotate(-90deg);"
            >
                <circle
                    cx="${cx}"
                    cy="${cx}"
                    r="${r}"
                    fill="none"
                    stroke="${trackColor}"
                    stroke-width="${sw}"
                />
                <circle
                    cx="${cx}"
                    cy="${cx}"
                    r="${r}"
                    fill="none"
                    stroke="${color}"
                    stroke-width="${sw}"
                    stroke-dasharray="${dash.toFixed(2)} ${circ.toFixed(2)}"
                    stroke-linecap="round"
                />
            </svg>
        `;
    };
    /* ═══════════════════════════════════════════════════════════════
       DATA GATHERING
    ═══════════════════════════════════════════════════════════════ */
    // Read the official eDays monthly totals (legacy and Vue 3) before
    // considering any calculated fallback. v3's +/- prefix is a child span.
    const getSummaryData = () => {
        const d = {
            recorded: 0,
            rota: 0,
            absences: 0,
            holidays: 0,
            difference: 0
        };

        const legacyBlocks = [...document.querySelectorAll('.desktop_summary .summary_block')];
        if (legacyBlocks.length) {
            legacyBlocks.forEach(block => {
                const spans = block.querySelectorAll('span');
                if (spans.length < 2) return;
                const value = parseTime(spans[0].textContent.trim());
                const label = spans[1].textContent.trim().toLowerCase();
                if (label.includes('time recorded')) d.recorded = value;
                if (label.includes('rota')) d.rota = Math.abs(value);
                if (label.includes('absences')) d.absences = Math.abs(value);
                if (label.includes('public holidays')) d.holidays = Math.abs(value);
                if (label.includes('difference')) d.difference = value;
            });
            d.source = 'official-legacy';
            return d;
        }

        // Generated CSS-module hashes such as "dz9te" are not stable.
        // Prefer the known v3 container, then fall back to the same
        // "_item_ / _label_ / _value_" structure with exact label matching.
        const scopedRows = [...document.querySelectorAll(
            '[class*="_container_dz9te_"] > [class*="_item_"]'
        )];
        const v3Rows = scopedRows.length ? scopedRows
            : [...document.querySelectorAll('div[class*="_item_"]')];
        const fields = {
            'time recorded': 'recorded',
            'absences': 'absences',
            'public holidays': 'holidays',
            'rota': 'rota',
            'difference': 'difference'
        };
        const official = new Map();

        v3Rows.forEach(row => {
            const label = row.querySelector('[class*="_label_"]')
                ?.textContent?.trim().toLowerCase();
            const field = fields[label];
            if (!field) return;
            const value = (row.querySelector('[class*="_value_"]')?.textContent || '')
                .replace(/\s+/g, '').trim();
            if (!/^[+-]?\d+:\d{2}$/.test(value)) return;
            official.set(field, parseTime(value));
        });

        // Do not mark the summary authoritative during partial Vue hydration.
        if (official.has('recorded') && official.has('rota') &&
            official.has('difference') && official.has('absences') &&
            official.has('holidays')) {
            d.recorded = Math.max(0, official.get('recorded'));
            d.rota = Math.abs(official.get('rota'));
            d.absences = Math.abs(official.get('absences'));
            d.holidays = Math.abs(official.get('holidays'));
            d.difference = official.get('difference'); // preserve negative sign
            d.source = 'official-v3';
            return d;
        }

        // Last resort while the official summary has not rendered yet:
        // show estimates from visible days and mark them as provisional.
        const days = getTimesheetDays();
        if (!days.length) return d;
        d.estimated = true;
        d.source = 'visible-days';
        for (const day of days) {
            const date = parseDayDate(getDayLabel(day));
            d.recorded += getLiveDayMinutes(day);
            if (!date || [0, 6].includes(date.getDay())) continue;
            d.rota += STANDARD_DAY_MINUTES;
            const absence = getAbsenceInfo(day);
            if (absence.isHoliday) d.holidays += STANDARD_DAY_MINUTES;
            else if (absence.isHalfDay) d.absences += HALF_DAY_MINUTES;
            else if (absence.isFullAbsence) d.absences += STANDARD_DAY_MINUTES;
        }
        d.difference = d.recorded -
            Math.max(0, d.rota - d.absences - d.holidays);
        return d;
    };
    const isSummaryReady = () => !!document.querySelector('.desktop_summary .summary_block')
        || getTimesheetDays().length > 0;
    const getActivityData = () => {
        const actMap = {
            'Office': 0,
            'Mobile Working': 0,
            'Business Travel': 0,
            'No Activity': 0
        };
        let rawTotal = 0;
        let workedDays = 0;
        getTimesheetDays().forEach(day => {
            let worked = false;
            const allowOpen = isTodayDay(day);
            getTimesheetPeriods(day).forEach(p => {
                const dur = getPeriodMinutes(p, allowOpen);
                if (dur <= 0) return;
                worked = true;
                const act = getActivityName(p);
                if (!(act in actMap)) {
                    actMap[act] = 0;
                }
                actMap[act] += dur;
                rawTotal += dur;
            });
            // When eDays renders controlled HH/MM inputs with empty DOM
            // attributes, the native day Total is still usable. If all rows
            // explicitly identify ONE activity, credit the missing minutes
            // to that activity rather than silently dropping them.
            const declaredTotal = getLiveDayMinutes(day);
            const knownMinutes = getTimesheetPeriods(day).reduce(
                (sum,p) => sum + getPeriodMinutes(p, allowOpen), 0);
            const names = [...new Set(getTimesheetPeriods(day).map(getActivityName)
                .filter(name => name && name !== 'No Activity'))];
            if (declaredTotal > knownMinutes && names.length === 1) {
                const extra = declaredTotal - knownMinutes;
                actMap[names[0]] = (actMap[names[0]] || 0) + extra;
                rawTotal += extra;
            }
            if (worked || declaredTotal > 0) workedDays++;
        });
        return {
            actMap,
            rawTotal,
            workedDays
        };
    };
    const getDetailedDayData = () => {
        const allDayEls = getTimesheetDays();
        const markerTodayIdx = allDayEls.findIndex(isTodayDay);
        const nowStamp = getLocalDayStamp(new Date());
        const days = allDayEls.map((day, idx) => {
            const label = getDayLabel(day);
            const parts = label.split(/\s+/);
            const dayName = (parts[0] || '').replace(/[^A-Za-z]/g, '');
            const parsedDate = parseDayDate(label);
            let dateNum = parsedDate?.getDate() || 0;
            if (!dateNum) {
                for (let i = 1; i < parts.length; i++) {
                    const n = parseInt(parts[i], 10);
                    if (!isNaN(n) && n >= 1 && n <= 31) {
                        dateNum = n;
                        break;
                    }
                }
            }
            if (!dateNum) {
                const txt = day.querySelector('[class*="date"]')?.innerText || '';
                const m = txt.match(/\d+/);
                if (m) {
                    dateNum = parseInt(m[0], 10);
                }
            }
            const DOW_MAP = {
                Sunday: 0,
                Monday: 1,
                Tuesday: 2,
                Wednesday: 3,
                Thursday: 4,
                Friday: 5,
                Saturday: 6
            };
            const dayOfWeek = parsedDate ? parsedDate.getDay() : (DOW_MAP[dayName] ?? -1);
            const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
            const absence = getAbsenceInfo(day);
            const workTargetMins = getDayWorkTargetMinutes(day);
            let isToday = isTodayDay(day);
            let isPast = false;
            let isFuture = false;
            if (parsedDate) {
                const stamp = getLocalDayStamp(parsedDate);
                isToday = isToday || stamp === nowStamp;
                isPast = stamp < nowStamp;
                isFuture = stamp > nowStamp;
            } else if (markerTodayIdx !== -1) {
                isToday = idx === markerTodayIdx;
                isPast = idx < markerTodayIdx;
                isFuture = idx > markerTodayIdx;
            }
            const totalMins = getLiveDayMinutes(day);
            let officeMins = 0;
            let wfhMins = 0;
            let hasOffice = false;
            let hasWFH = false;
            getTimesheetPeriods(day).forEach(p => {
                const dur = getPeriodMinutes(p, isToday);
                if (dur <= 0) return;
                const act = getActivityName(p);
                if (act === 'Office') {
                    officeMins += dur;
                    hasOffice = true;
                }
                if (act === 'Mobile Working') {
                    wfhMins += dur;
                    hasWFH = true;
                }
            });
            // Mirror the safe day-total fallback for office statistics.
            if (totalMins > officeMins + wfhMins) {
                const names = [...new Set(getTimesheetPeriods(day).map(getActivityName)
                    .filter(name => name && name !== 'No Activity'))];
                if (names.length === 1 && names[0] === 'Office') {
                    officeMins += totalMins - officeMins - wfhMins;
                    hasOffice = true;
                } else if (names.length === 1 && names[0] === 'Mobile Working') {
                    wfhMins += totalMins - officeMins - wfhMins;
                    hasWFH = true;
                }
            }
            return {
                key: getDateKey(parsedDate, `idx-${idx}`),
                label,
                date: parsedDate,
                dayName,
                dateNum,
                dayOfWeek,
                isWeekend,
                absenceText: absence.text,
                isAbsent: absence.isFullAbsence && !absence.isHoliday,
                isHoliday: absence.isHoliday,
                isHalfDay: absence.isHalfDay,
                halfDayPart: absence.halfDayPart,
                isToday,
                isPast,
                isFuture,
                totalMins,
                officeMins,
                wfhMins,
                hasOffice,
                hasWFH,
                workTargetMins,
                remainingWorkMins: Math.max(0, workTargetMins - totalMins),
                isWorkable: workTargetMins > 0,
                weekIndex: 0,
                el: day
            };
        });
        let weekIdx = 0;
        days.forEach((d, i) => {
            if (i > 0 && d.dayOfWeek === 1 && days[i - 1].dayOfWeek !== 1) {
                weekIdx++;
            }
            d.weekIndex = weekIdx;
        });
        return days;
    };
    /* Flexible monthly rota: an employee can work on ANY day. A blank
       weekday is not evidence of a scheduled shift. Treat each date with
       recorded NET work as a shift; weekdays and weekends follow the same
       8h NET target unless eDays explicitly records a half-day absence.
       This balance is SURPLUS vs worked shifts, NOT payroll overtime.
       Official monthly rota is tracked separately for remaining work. */
    const getFlexibleRotaBuffer = days => {
        let bufferMinutes = 0;
        let priorBufferMinutes = 0;
        for (const d of days) {
            if (!d.isPast && !d.isToday) continue;
            const recorded = Math.max(0, d.totalMins);
            if (recorded <= 0) continue;
            const target = d.isHalfDay ? HALF_DAY_MINUTES : STANDARD_DAY_MINUTES;
            const delta = recorded - target;
            if (d.isPast) {
                bufferMinutes += delta;
                priorBufferMinutes += delta;
            } else if (d.isToday) {
                const running = getTimesheetPeriods(d.el).some(isOpenPeriod);
                // Open, unfinished shifts must not eat the existing bank.
                // Extra time past target counts even before clock-out.
                if (!running || recorded >= target)
                    bufferMinutes += delta;
            }
        }
        return {
            bufferMinutes: Math.round(bufferMinutes),
            priorBufferMinutes: Math.round(priorBufferMinutes)
        };
    };
    const getDayStats = summary => {
        const realRota = Math.max(0, summary.rota - summary.absences - summary.holidays);
        const days = getDetailedDayData();
        const flexibleRota = days.some(d => d.isWeekend && d.totalMins > 0 &&
            (d.isPast || d.isToday));
        // Flexible employees have contracted SHIFT equivalents rather than
        // fixed workable calendar dates. Read that count from eDays net rota.
        const workableDays = flexibleRota
            ? round1(realRota / STANDARD_DAY_MINUTES)
            : days.filter(d => d.isWorkable).length;
        const workableMinutes = days.reduce(
            (sum, d) => sum + d.workTargetMins, 0);
        const workedDays = days.filter(d =>
            (d.isPast || d.isToday) && d.totalMins > 0).length;
        const progressPct = realRota > 0 ? (summary.recorded / realRota) * 100 : 0;
        const remainingMinutes = Math.max(0, realRota - summary.recorded);
        const daysLeft = remainingMinutes > 0 ? Math.ceil(remainingMinutes / STANDARD_DAY_MINUTES) : 0;
        const hasToday = days.some(d => d.isToday);
        let bufferMinutes;
        let priorBufferMinutes;
        if (!hasToday) {
            bufferMinutes = summary.difference;
            priorBufferMinutes = summary.difference;
        } else if (flexibleRota) {
            // Count actual shifts regardless of calendar weekday.
            const flexible = getFlexibleRotaBuffer(days);
            bufferMinutes = flexible.bufferMinutes;
            priorBufferMinutes = flexible.priorBufferMinutes;
        } else {
            bufferMinutes = 0;
            priorBufferMinutes = 0;
            days.forEach(d => {
                if (d.isFuture) return;
                if (d.isAbsent || d.isHoliday) {
                    return;
                }
                const target = d.workTargetMins;
                const worked = d.totalMins;
                /*
                 * Buffer is a variance bank, not a countdown.
                 * A workable day with no recorded time is assumed
                 * to have met its target, so only real deviations
                 * from the target affect the balance.
                 */
                if (d.isPast) {
                    const effectiveWorked = worked > 0 ? worked : target;
                    const diff = effectiveWorked - target;
                    bufferMinutes += diff;
                    priorBufferMinutes += diff;
                } else if (d.isToday) {
                    if (worked <= 0) return;
                    const isRunning = getTimesheetPeriods(d.el).some(isOpenPeriod);
                    /*
                     * eDays' Total is already NET working time: clock-out gaps
                     * have been excluded from worked. Buffer is a bank of NET
                     * working time versus NET rota, just like Difference.
                     * Adding today's gross break allowance here deducted gaps
                     * a second time (e.g. -1h44m at an otherwise 0h Difference).
                     *
                     * While clocked in, avoid charging unfinished daily hours
                     * against the bank. Gross break-inclusive requirements stay
                     * exclusively in Today/leave-time calculations.
                     */
                    const todayDiff = isRunning && worked < target
                        ? 0 : worked - target;
                    bufferMinutes += todayDiff;
                }
            });
            bufferMinutes = Math.round(bufferMinutes);
            priorBufferMinutes = Math.round(priorBufferMinutes);
        }
        return {
            workableDays,
            workableMinutes,
            workableHours: round1(workableMinutes / 60),
            daysLeft,
            remainingMinutes,
            workedDays,
            flexibleRota,
            progressPct,
            bufferMinutes,
            priorBufferMinutes,
            realRota
        };
    };
    const getTodayInfo = () => {
        const el = getTimesheetDays().find(isTodayDay);
        if (!el) return null;
        let workedMinutes = 0;
        let isRunning = false;
        getTimesheetPeriods(el).forEach(p => {
            workedMinutes += getPeriodMinutes(p, true);
            if (isOpenPeriod(p)) {
                isRunning = true;
            }
        });
        const absence = getAbsenceInfo(el);
        const breakInfo = getTodayBreakInfo(el);
        // Periods may include a manually-entered break inside clocked-in time.
        // eDays' displayed Total is already net, so never deduct from it again.
        // Only the unmatched portion of a manually edited Breaks field is
        // removed from gross period durations.
        workedMinutes = Math.max(getDayTotalMinutes(el),
            Math.max(0, workedMinutes - breakInfo.inlineBreakMinutes));
        const breakMinutes = breakInfo.additionalMinutes;
        // Keep logged work visible from the first minute after clock-in.
        const targetMinutes = getDayWorkTargetMinutes(el);
        const grossTargetMinutes = targetMinutes > 0
            ? targetMinutes + breakMinutes
            : 0;
        return {
            el,
            workedMinutes,
            netWorkedMinutes: workedMinutes,
            breakMinutes,
            requiredBreakMinutes: breakInfo.requiredMinutes,
            enteredBreakMinutes: breakInfo.enteredMinutes,
            offClockGapMinutes: breakInfo.offClockGapMinutes,
            ongoingGapMinutes: breakInfo.ongoingGapMinutes,
            missingMandatoryBreakMinutes: breakInfo.missingMandatoryMinutes,
            targetMinutes,
            grossTargetMinutes,
            absenceText: absence.text,
            isHalfDay: absence.isHalfDay,
            halfDayPart: absence.halfDayPart,
            isHoliday: absence.isHoliday,
            isFullAbsence: absence.isFullAbsence,
            isRunning
        };
    };
    // Always measure extra time against the scheduled daily target, never
    // against the optional buffer-reduced target displayed in Today.
    // This denotes extra logged time versus rota, not payroll-approved overtime.
    const getTodayStandardStatus = today => {
        if (!today || today.targetMinutes <= 0) return null;
        const fullGrossTarget = today.grossTargetMinutes;
        const remaining = Math.max(0, fullGrossTarget - today.workedMinutes);
        const overtimeMinutes = Math.max(0, today.workedMinutes - fullGrossTarget);
        const finishAt = today.isRunning && remaining > 0
            ? formatClock(new Date(Date.now() + remaining * 60000))
            : null;
        return { fullGrossTarget, remaining, overtimeMinutes, finishAt };
    };
    const getTodayMinutes = () => getTodayInfo()?.workedMinutes || 0;
    const hasTodayOnPage = () => getTimesheetDays().some(isTodayDay);
    /* ═══════════════════════════════════════════════════════════════
       HOURS-BASED SCHEDULE PLANNER
    ═══════════════════════════════════════════════════════════════ */
    const buildHoursSchedulePlan = ({
        days,
        officeHoursStillNeeded
    }) => {
        if (officeHoursStillNeeded <= 0) {
            return new Map();
        }
        const future = days.filter(d => (d.isFuture || d.isToday) && d.isWorkable && d.remainingWorkMins > 0);
        if (!future.length) {
            return new Map();
        }
        let remaining = round1(officeHoursStillNeeded);
        const weekMap = new Map();
        future.forEach(d => {
            const wk = d.weekIndex;
            if (!weekMap.has(wk)) {
                weekMap.set(wk, []);
            }
            weekMap.get(wk).push(d);
        });
        const DOW_PREF = {
            3: 0,
            2: 1,
            4: 2,
            1: 3,
            5: 4
        };
        weekMap.forEach(w => w.sort(
            (a, b) => (DOW_PREF[a.dayOfWeek] ?? 9) - (DOW_PREF[b.dayOfWeek] ?? 9)));
        const weeks = [...weekMap.entries()].sort(
            (a, b) => a[0] - b[0]);
        const planned = new Map();
        weeks.forEach(
            ([, wdays], wi) => {
                if (remaining <= 0) {
                    return;
                }
                const weeksLeft = weeks.length - wi;
                const quota = round1(Math.ceil(
                    (remaining / weeksLeft) * 10) / 10);
                let assigned = 0;
                for (const d of wdays) {
                    if (remaining <= 0 || assigned >= quota) {
                        break;
                    }
                    const capacityH = round1(d.remainingWorkMins / 60);
                    if (capacityH <= 0) {
                        continue;
                    }
                    const h = round1(Math.min(capacityH, remaining, quota - assigned));
                    if (h <= 0) {
                        continue;
                    }
                    planned.set(d.key, h);
                    assigned = round1(assigned + h);
                    remaining = round1(Math.max(0, remaining - h));
                }
            });
        return planned;
    };
    /* ═══════════════════════════════════════════════════════════════
       STYLES
    ═══════════════════════════════════════════════════════════════ */
    const STYLE_ID = 'edays-pro-v18-styles';
    const injectStyles = T => {
        let s = document.getElementById(STYLE_ID);
        if (!s) {
            s = document.createElement('style');
            s.id = STYLE_ID;
            s.classList.add('darkreader');
            document.head.appendChild(s);
        }
        s.textContent = `
        #ep13{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;background:${T.bg};border-radius:14px;padding:14px 16px 12px;margin:0 0 16px;color:${T.text};}
        #ep13 .ep-hdr{display:flex;align-items:center;gap:10px;margin-bottom:12px;padding-bottom:10px;border-bottom:1px solid ${T.border};}
        #ep13 .ep-hdr-logo{width:30px;height:30px;background:linear-gradient(135deg,#3b82f6,#a855f7);border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0;}
        #ep13 .ep-hdr-title{font-size:17px;font-weight:700;letter-spacing:-0.3px;color:${T.text};}
        #ep13 .ep-hdr-right{margin-left:auto;display:flex;align-items:center;gap:8px;}
        #ep13 .ep-hdr-date{font-size:13px;color:${T.muted};letter-spacing:0.5px;display:flex;align-items:center;gap:5px;}
        #ep13 .ep-pulse{width:6px;height:6px;border-radius:50%;background:#22c55e;animation:ep-pulse 3.5s ease-in-out infinite;}
        @keyframes ep-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.35;transform:scale(.65)}}
        #ep13 .ep-btn{display:inline-flex;align-items:center;gap:5px;margin-left:8px;height:20px;margin-top:4px;cursor:pointer;text-align:left;border:1px solid #bcc1c2;box-shadow:0 2px 3px rgba(0,0,0,.1);border-radius:5px;padding:3px 4px;font-size:12px;font-weight:500;background:transparent;color:inherit;transition:background .15s,color .15s,border-color .15s;user-select:none;white-space:nowrap;}
        #ep13 .ep-btn > span{color:#inherit!important;}
        #ep13 .ep-btn-icon{width:26px;height:26px;padding:0;justify-content:center;}
        #ep13 .ep-btn-label{padding:3px 4px;}
        #ep13 .ep-btn-pill{padding:3px 6px;gap:6px;}
        #ep13 .ep-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;}
        #ep13 .ep-card{background:${T.surface};border:1px solid ${T.border};border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:8px;min-width:0;}
        #ep13 .ep-card-title{font-size:11px;font-weight:700;letter-spacing:1.1px;text-transform:uppercase;color:${T.muted};}
        #ep13 .ep-act-row{display:flex;align-items:center;gap:8px;}
        #ep13 .ep-act-info{flex:1;min-width:0;}
        #ep13 .ep-act-name{font-size:13px;font-weight:600;color:${T.text};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.3;}
        #ep13 .ep-act-meta{font-size:12px;color:${T.muted};line-height:1.3;}
        #ep13 .ep-bar{height:3px;background:${T.barTrack};border-radius:3px;margin-top:3px;overflow:hidden;}
        #ep13 .ep-bar-fill{height:100%;border-radius:3px;}
        #ep13 .ep-divider{height:1px;background:${T.border};margin:2px 0;}
        #ep13 .ep-total-row{display:flex;justify-content:space-between;align-items:center;}
        #ep13 .ep-total-label{font-size:12px;color:${T.muted};}
        #ep13 .ep-total-val{font-size:13px;font-weight:600;color:${T.text};}
        #ep13 .ep-ring-card{align-items:center;text-align:center;}
        #ep13 .ep-ring-wrap{position:relative;display:flex;align-items:center;justify-content:center;width:122px;height:122px;flex-shrink:0;}
        #ep13 .ep-ring-wrap svg{position:absolute;top:0;left:0;width:122px;height:122px;}
        #ep13 .ep-ring-center{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;}
        #ep13 .ep-ring-pct{font-size:26px;font-weight:700;letter-spacing:-0.5px;line-height:1;}
        #ep13 .ep-ring-lbl{font-size:10px;color:${T.muted};letter-spacing:0.8px;text-transform:uppercase;margin-top:1px;}
        #ep13 .ep-stat-row{display:flex;justify-content:space-between;width:100%;}
        #ep13 .ep-stat-k{font-size:12px;color:${T.muted};}
        #ep13 .ep-stat-v{font-size:12px;font-weight:600;color:${T.text};}
        #ep13 .ep-hint{font-size:12px;color:${T.muted};display:flex;align-items:center;gap:4px;margin-top:2px;}
        #ep13 .ep-buf-top{display:flex;align-items:center;gap:8px;}
        #ep13 .ep-buf-val{font-size:26px;font-weight:800;letter-spacing:-1px;line-height:1;}
        #ep13 .ep-buf-val.pos{color:#22c55e;}
        #ep13 .ep-buf-val.neg{color:#ef4444;}
        #ep13 .ep-buf-val.zer{color:${T.muted};}
        #ep13 .ep-buf-sub{font-size:12px;color:${T.muted};line-height:1.4;}
        #ep13 .ep-chip-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:minmax(84px,auto);gap:6px;}
        #ep13 .ep-chip{box-sizing:border-box;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;background:${T.chipBg};border:1px solid ${T.border};border-radius:7px;padding:7px 8px;text-align:center;}
        #ep13 .ep-chip .ep-chip-val,#ep13 .ep-chip .ep-chip-lbl{width:100%;text-align:center;}
        #ep13 .ep-chip-val{font-size:20px;font-weight:700;line-height:1;color:${T.text};}
        #ep13 .ep-chip-lbl{font-size:10px;color:${T.muted};text-transform:uppercase;letter-spacing:0.8px;margin-top:2px;}
        /* Target-met animation fills its own card only. Keep grid-item sizing
           and preserve a readable top label in both light and dark modes. */
        #ep13 .ep-chip.ep-office-celebration{
            position:relative;
            isolation:isolate;
            box-sizing:border-box;
            display:block;
            min-width:0;
            min-height:86px;
            padding:0!important;
            overflow:hidden;
            border-radius:7px;
        }
        #ep13 .ep-office-celebration .ep-office-celebration-head{
            position:relative;
            z-index:3;
            display:block;
            box-sizing:border-box;
            width:100%;
            padding:6px 3px;
            text-align:center;
            font-size:10px;
            font-weight:700;
            line-height:1.25;
            letter-spacing:0.6px;
            text-transform:uppercase;
            white-space:nowrap;
            color:${T.isDark?'#e8e6e3':'#334155'}!important;
            background:${T.isDark?'rgba(24,26,27,.88)':'rgba(255,255,255,.88)'}!important;
        }
        #ep13 .ep-office-celebration .ep-office-gif-shell{
            position:absolute;
            z-index:1;
            inset:0;
            display:block;
            width:100%;
            height:100%;
            margin:0;
            overflow:hidden;
            border-radius:inherit;
        }
        #ep13 .ep-office-celebration .ep-office-gif-image{
            position:absolute;
            inset:0;
            display:block;
            width:100%;
            height:100%;
            max-width:none;
            max-height:none;
            object-fit:cover;
            object-position:center center;
        }
        #ep13 .ep-office-celebration .ep-office-gif-fallback{
            position:absolute;
            z-index:2;
            inset:26px 0 0;
            display:flex;
            justify-content:center;
            align-items:center;
            padding:0 3px;
            font-size:12px;
            font-weight:800;
            color:#16a34a!important;
            text-decoration:none!important;
        }
        #ep13 .ep-office-celebration .ep-office-gif-fallback[hidden],
        #ep13 .ep-office-celebration .ep-office-gif-image[hidden]{
            display:none!important;
        }

        #ep13 .ep-prog-wrap{width:100%;}
        #ep13 .ep-prog-hdr{display:flex;justify-content:space-between;font-size:11px;color:${T.muted};margin-bottom:4px;}
        #ep13 .ep-prog-track{height:5px;background:${T.barTrack};border-radius:5px;overflow:hidden;}
        #ep13 .ep-prog-fill{height:100%;border-radius:5px;background:linear-gradient(90deg,#3b82f6,#a855f7);}
        #ep13 .ep-notice{display:flex;align-items:center;gap:5px;font-size:12px;color:${T.muted};}
        #ep13 .ep-notice.warn{color:#ef4444;}
        #ep13 .ep-notice.good{color:#22c55e;}
        #ep13 .ep-notices{display:flex;flex-direction:column;gap:4px;}
        #ep13 .ep-today-strip{margin-top:10px;background:${T.surface};border:1px solid ${T.border};border-radius:10px;padding:10px 14px;display:flex;align-items:center;gap:16px;}
        #ep13 .ep-today-label{display:flex;align-items:center;gap:8px;flex-shrink:0;}
        #ep13 .ep-today-label-text{font-size:11px;font-weight:700;letter-spacing:1.1px;text-transform:uppercase;color:${T.muted};white-space:nowrap;}
        #ep13 .ep-today-centre{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px;}
        #ep13 .ep-today-standard{display:flex;align-items:center;flex-wrap:wrap;column-gap:14px;row-gap:3px;color:${T.muted};font-size:11px;line-height:1.4;}
        #ep13 .ep-today-standard-label{font-weight:600;color:${T.text};}
        #ep13 .ep-today-overtime{font-weight:700;color:#16a34a;}
        #ep13 .ep-mini-standard{font-weight:600;color:${T.text};}
        @media(max-width:700px){
            #ep13 .ep-today-strip{flex-wrap:wrap;gap:10px;}
            #ep13 .ep-today-centre{flex:1 1 220px;}
            #ep13 .ep-today-actions{margin-left:auto;}
            #ep13 .ep-today-rem{margin-left:0;}
        }
        #ep13 .ep-today-nums-row{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;row-gap:4px;}
        #ep13 .ep-today-done{font-size:20px;font-weight:800;letter-spacing:-0.5px;line-height:1;color:${T.text};}
        #ep13 .ep-today-sep{font-size:13px;color:${T.muted};}
        #ep13 .ep-today-total{font-size:13px;color:${T.muted};}
        #ep13 .ep-today-rem{font-size:12px;color:${T.muted};margin-left:6px;display:flex;align-items:center;gap:4px;}
        #ep13 .ep-today-rem.done{color:#22c55e;}
        #ep13 .ep-today-track{height:5px;background:${T.barTrack};border-radius:5px;overflow:hidden;}
        #ep13 .ep-today-fill{height:100%;border-radius:5px;transition:width .4s ease;}
        #ep13 .ep-today-actions{display:flex;align-items:center;gap:6px;flex-shrink:0;}
        #ep13 .ep-toggle-track{display:inline-block;width:28px;height:16px;border-radius:8px;position:relative;vertical-align:middle;flex-shrink:0;transition:background .2s,border-color .2s;}
        #ep13 .ep-toggle-thumb{position:absolute;width:12px;height:12px;background:#fff;border-radius:50%;top:2px;box-shadow:0 1px 2px rgba(0,0,0,0.25);transition:left .2s;}
        #ep13 .ep-buffer-toggle{background:${T.isDark?'#25282a':'transparent'}!important;color:${T.text}!important;border-color:${T.isDark?'#4b5054':'#bcc1c2'}!important;}
        #ep13 .ep-buffer-toggle:hover{background:${T.isDark?'#303436':'#f0f0f0'}!important;color:${T.text}!important;border-color:${T.isDark?'#666d72':'#bcc1c2'}!important;}
        #ep13 .ep-buffer-toggle.is-off .ep-toggle-track{background:${T.isDark?'#4b5155':'rgba(0,0,0,.16)'}!important;box-shadow:inset 0 0 0 1px ${T.isDark?'rgba(255,255,255,.08)':'rgba(0,0,0,.06)'};}
        #ep13 .ep-buffer-toggle.is-on .ep-toggle-track{background:#3b82f6!important;box-shadow:inset 0 0 0 1px rgba(147,197,253,.25);}
        #ep13 .ep-buffer-toggle .ep-toggle-thumb{background:${T.isDark?'#f3f4f6':'#fff'}!important;box-shadow:0 1px 3px rgba(0,0,0,.38)!important;}

        /* Mini-only summary styling */
        #ep13.ep-mini-mode{background:${T.bg}!important;padding:14px 16px 12px!important;margin:0 0 16px!important;border:0!important;outline:0!important;box-shadow:none!important;border-radius:14px!important;}
        #ep13 .ep-mini-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;}
        #ep13 .ep-mini-tile{min-width:0;display:flex;flex-direction:column;gap:4px;background:${T.surface};border:1px solid ${T.border};border-radius:8px;padding:8px 10px;}
        #ep13 .ep-mini-heading{display:flex;align-items:center;justify-content:space-between;gap:4px;min-width:0;min-height:16px;}
        #ep13 .ep-mini-label{font-size:10px;letter-spacing:.65px;font-weight:750;text-transform:uppercase;color:${T.muted};overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
        #ep13 .ep-mini-value{font-size:17px;line-height:1.2;font-weight:800;color:${T.text};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums;}
        #ep13 .ep-mini-details{font-size:10px;color:${T.muted};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.4;}
        #ep13 .ep-mini-meter{height:3px;margin-top:2px;background:${T.barTrack};border-radius:4px;overflow:hidden;}
        #ep13 .ep-mini-meter>span{display:block;height:100%;border-radius:4px;}
        #ep13 .ep-mini-buffer{cursor:pointer;user-select:none;white-space:nowrap;font-size:9px;font-weight:700;border-radius:999px;padding:2px 6px;background:${T.isDark?"#363b40":"#e5e7eb"};color:${T.text};border:1px solid ${T.border};}
        #ep13 .ep-mini-buffer.is-on{background:#1d4ed8;color:#fff;border-color:#3b82f6;}
        #ep13 .ep-mini-buffer:hover{outline:1px solid #60a5fa;}
        #ep13 .ep-mini-buffer:focus-visible{outline:2px solid #60a5fa;outline-offset:2px;}
        @media(max-width:980px){#ep13 .ep-mini-grid{grid-template-columns:repeat(2,minmax(0,1fr));}}
        @media(max-width:460px){#ep13 .ep-mini-grid{grid-template-columns:1fr;}}
        /* TODAY HIGHLIGHT — native eDays row */
        .tt_day_container:has(.today_chip){
            position:relative;
            z-index:2;
            background:linear-gradient(100deg,#eef6ff 0%,#f3f2ff 55%,#f8fbff 100%)!important;
            border-radius:7px!important;
            outline:1px solid rgba(37,99,235,.52);
            outline-offset:-1px;
            box-shadow:
                inset 4px 0 0 #2563eb,
                0 5px 16px rgba(37,99,235,.12),
                0 1px 3px rgba(15,23,42,.08)!important;
            margin-bottom:12px!important;
        }

        /* Header gets a stronger tint so Today reads immediately when scanning the month. */
        .timesheet_day_header.timesheet_today{
            background:linear-gradient(90deg,#dbeafe 0%,#e8efff 58%,#f4f8ff 100%)!important;
            border-color:rgba(37,99,235,.38)!important;
            padding-left:10px!important;
            box-sizing:border-box!important;
            transition:background .18s ease,box-shadow .18s ease;
        }
        .timesheet_day_header.timesheet_today .timesheet_day_text{
            font-weight:750!important;
            color:#172554!important;
        }

        /* Carry the Today treatment through the complete editable area, not only the header. */
        .timesheet_day_header.timesheet_today + .tt_day_inner_container{
            background:linear-gradient(100deg,#eff6ff 0%,#f5f3ff 58%,#fafcff 100%)!important;
            border-color:rgba(59,130,246,.26)!important;
            padding-left:10px!important;
            padding-right:5px!important;
            box-sizing:border-box!important;
        }

        /* Keep native eDays working-period cards untouched.
           Today differentiation is applied only to the surrounding day structure. */
        .timesheet_day_header.timesheet_today + .tt_day_inner_container .tt_break_container,
        .timesheet_day_header.timesheet_today + .tt_day_inner_container .tt_total_container{
            background:rgba(255,255,255,.20)!important;
        }

        /* Compact Today pill: visible, but no longer taller than the header content. */
        .timesheet_day_header.timesheet_today .today_chip{
            display:inline-flex!important;
            align-items:center!important;
            justify-content:center!important;
            gap:5px!important;
            height:20px!important;
            min-height:20px!important;
            line-height:16px!important;
            padding:1px 8px!important;
            box-sizing:border-box!important;
            border:1px solid rgba(37,99,235,.38)!important;
            border-radius:999px!important;
            background:linear-gradient(135deg,#3b82f6,#2563eb)!important;
            color:#fff!important;
            font-size:11px!important;
            font-weight:700!important;
            letter-spacing:.15px!important;
            box-shadow:0 2px 6px rgba(37,99,235,.20)!important;
        }
        .timesheet_day_header.timesheet_today .today_chip::before{
            content:'';
            width:5px;
            height:5px;
            flex:0 0 5px;
            border-radius:50%;
            background:#fff;
            box-shadow:0 0 0 2px rgba(255,255,255,.18);
        }

        /* Fallback for browsers without :has(): header + body still remain highlighted. */
        @supports not selector(:has(*)){
            .timesheet_day_header.timesheet_today{
                box-shadow:inset 4px 0 0 #2563eb;
            }
            .timesheet_day_header.timesheet_today + .tt_day_inner_container{
                box-shadow:inset 4px 0 0 #2563eb;
            }
        }

        /* EMPTY STATE */
        #ep13 .ep-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:28px 16px;text-align:center;}
        #ep13 .ep-empty-icon{width:44px;height:44px;background:${T.surface};border:1px solid ${T.border};border-radius:12px;display:flex;align-items:center;justify-content:center;}
        #ep13 .ep-empty-title{font-size:15px;font-weight:700;color:${T.text};}
        #ep13 .ep-empty-sub{font-size:13px;color:${T.muted};line-height:1.5;max-width:340px;}

        /* v20.2: revised eDays markup */
        [id^="timesheet-day-"].ep-v3-today{outline:2px solid rgba(59,130,246,.55);outline-offset:2px;border-radius:8px;}
        /* v30.1: weekend cards have subtly tinted HEADER and FOOTER only.
           The native date/body/period controls remain intact. These colors
           are generated from the active Analyzer theme for Dark Reader. */
        [id^="timesheet-day-"].ep-v3-weekend > [class*="_top-row_"],
        [id^="timesheet-day-"].ep-v3-weekend > [class*="_bottom-row_"]{
            background-color:${T.isDark ? '#30485f' : '#dcecff'} !important;
        }
        /* Tag-colored header/footer takes priority over the weekend tint. */
        [id^="timesheet-day-"].ep-v3-tagged > [class*="_top-row_"],
        [id^="timesheet-day-"].ep-v3-tagged > [class*="_bottom-row_"]{
            background-color:var(--ep-v3-tag-bg) !important;
        }

        #ep13 .ep-v3-estimate{font-size:12px;font-weight:600;background:rgba(245,158,11,.12);color:${T.isDark?'#fcd34d':'#92400e'};border:1px solid rgba(245,158,11,.34);border-radius:8px;padding:10px 12px;margin-bottom:10px;}
        /* v20.4: all Vue actions use the native Timesheet toolbar. */
        #ep13 .ep-hdr:has(.ep-v3-actions){gap:9px;flex-wrap:wrap;}
        #ep13 .ep-hdr:has(.ep-v3-actions) .ep-hdr-right{gap:10px;min-width:0;flex-wrap:wrap;justify-content:flex-end;}
        #ep13 .ep-v3-actions{display:flex;align-items:center;justify-content:flex-end;gap:6px;flex-wrap:wrap;min-width:0;}
        #ep13 .ep-v3-action{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:34px;padding:6px 11px;box-sizing:border-box;border:1px solid ${T.border};border-radius:6px;background:${T.surface};color:${T.text};font-family:inherit;font-size:13px;font-weight:600;line-height:1.25;letter-spacing:normal;white-space:nowrap;box-shadow:none;cursor:pointer;transition:background .15s,border-color .15s;}
        #ep13 .ep-v3-action:hover{background:${T.faint};border-color:${T.isDark ? "#64748b" : "#a8bacb"};}
        #ep13 .ep-v3-action:focus-visible{outline:2px solid #1776cf;outline-offset:2px;}
        #ep13 .ep-v3-action > span{display:inline-flex;align-items:center;justify-content:center;}
        #ep13 .ep-v3-action svg{display:block;width:15px;height:15px;}
        #ep13 .ep-v3-action.ep-v3-primary{background:${T.isDark ? "#294f78" : "#1776cf"};border-color:${T.isDark ? "#477caf" : "#1776cf"};color:#fff;}
        #ep13 .ep-v3-action.ep-v3-primary:hover{background:${T.isDark ? "#386792" : "#1261a9"};}
        /* Clone native Save month: same ECL3 scope and icon-left 20px SVG. */
        .ep-timesheet-action{display:inline-flex;align-items:center;vertical-align:middle;flex:0 0 auto;}
        .ep-timesheet-action .v3-button-margin-box{display:flex;align-items:center;}
        .ep-timesheet-action .v3-button-container{white-space:nowrap;cursor:pointer;}
        .ep-timesheet-action .v3-button-container .v3-icon{width:20px;height:20px;vertical-align:middle;flex-shrink:0;}
        .ep-timesheet-action .label{white-space:nowrap;}
        /* v30.7: same filled native primary treatment as Submit month,
           but with the blue Book time off accent and clear white content. */
        #ep-v3-submit-nav.v3-button-container{
            background:#1776cf!important;
            background-color:#1776cf!important;
            border-color:#1264aa!important;
            color:#ffffff!important;
            font-weight:700!important;
        }
        #ep-v3-submit-nav.v3-button-container .label,
        #ep-v3-submit-nav.v3-button-container .v3-icon{
            color:#ffffff!important;
            fill:#ffffff!important;
        }
        #ep-v3-submit-nav.v3-button-container:hover{
            background:#1261a9!important;
            background-color:#1261a9!important;
            border-color:#0f528d!important;
            color:#ffffff!important;
        }
        #ep-v3-submit-nav.v3-button-container:focus-visible{
            outline:2px solid #60a5fa!important;
            outline-offset:2px;
        }
        #main_content_wrapper .edays-vue3 [class*="_title-container_"] .ep-enhanced-text{display:inline-block;vertical-align:baseline;}
        @media(max-width:850px){.ep-timesheet-action .v3-button-container{font-size:12px;}}
        @media(max-width:850px){#ep13 .ep-hdr:has(.ep-v3-actions) .ep-hdr-right{width:100%;margin-left:0;justify-content:space-between;}#ep13 .ep-v3-actions{justify-content:flex-start;}#ep13 .ep-v3-action{min-height:32px;padding:6px 9px;font-size:12px;}#ep13 .ep-hdr-date{margin-left:auto;}}
        @media(max-width:460px){#ep13 .ep-v3-actions{width:100%;}#ep13 .ep-v3-action{flex:1;padding-inline:5px;}#ep13 .ep-v3-action > span{flex-shrink:0;}#ep13 .ep-hdr-date{margin-left:auto;}}
        /* OFFICE PLANNER — v20.0 accessible sizing and readable hour values */
        #ep13 .ep-planner-toggle{margin-top:8px;display:flex;align-items:center;gap:10px;padding:11px 16px;background:${T.surface};border:1px solid ${T.border};border-radius:10px;cursor:pointer;user-select:none;transition:background .15s;}
        #ep13 .ep-planner-toggle:hover{background:${T.isDark?'rgba(255,255,255,0.06)':'rgba(0,0,0,0.04)'};}
        #ep13 .ep-planner-toggle-label{flex:1;font-size:15px;line-height:1.5;font-weight:700;letter-spacing:.45px;text-transform:uppercase;color:${T.text};min-width:0;}
        #ep13 .ep-planner-toggle-sub{font-size:13px;font-weight:500;color:${T.muted};opacity:1;letter-spacing:0;text-transform:none;}
        #ep13 .ep-planner-panel{overflow:hidden;max-height:0;opacity:0;transition:max-height .35s ease,opacity .25s ease,margin-top .25s ease;margin-top:0;}
        #ep13 .ep-planner-panel.open{max-height:4000px;opacity:1;margin-top:8px;}
        #ep13 .ep-planner-inner{background:${T.surface};border:1px solid ${T.border};border-radius:10px;padding:18px 20px;display:flex;flex-direction:column;gap:18px;min-width:0;}

        /* SCHEDULE */
        #ep13 .ep-sched-section{display:flex;flex-direction:column;gap:14px;min-width:0;}
        #ep13 .ep-sched-hdr{display:flex;align-items:center;gap:7px;flex-wrap:wrap;font-size:13px;line-height:1.5;font-weight:700;letter-spacing:.4px;text-transform:uppercase;color:${T.muted};}
        #ep13 .ep-sched-hdr strong{font-size:14px;font-weight:800;font-variant-numeric:tabular-nums;}
        #ep13 .ep-sched-legend{display:flex;gap:12px;flex-wrap:wrap;}
        #ep13 .ep-sched-leg-item{display:flex;align-items:center;gap:6px;font-size:12px;line-height:1.4;color:${T.text};font-weight:500;}
        #ep13 .ep-sched-leg-dot{width:11px;height:11px;border-radius:3px;flex-shrink:0;}
        #ep13 .ep-cal-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;min-width:0;}
        #ep13 .ep-cal-dow{font-size:12px;font-weight:800;letter-spacing:.5px;text-transform:uppercase;color:${T.muted};text-align:center;padding:3px 0 5px;}
        #ep13 .ep-cal-day{min-width:0;min-height:60px;padding:6px 3px;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:15px;line-height:1.2;font-weight:700;position:relative;transition:transform .1s;flex-direction:column;gap:4px;font-variant-numeric:tabular-nums;}
        #ep13 .ep-cal-day.ep-cal-empty{background:transparent;}
        #ep13 .ep-cal-day.ep-cal-weekend{background:${T.chipBg};color:${T.muted};opacity:.65;}
        #ep13 .ep-cal-day.ep-cal-absent{background:${T.chipBg};color:${T.muted};opacity:.75;}
        #ep13 .ep-cal-day.ep-cal-done-off{background:rgba(34,197,94,.18);color:${T.isDark?'#86efac':'#166534'};border:1px solid rgba(34,197,94,.3);}
        #ep13 .ep-cal-day.ep-cal-done-wfh{background:rgba(168,85,247,.15);color:${T.isDark?'#d8b4fe':'#7e22ce'};border:1px solid rgba(168,85,247,.25);}
        #ep13 .ep-cal-day.ep-cal-done-any{background:rgba(100,116,139,.15);color:${T.muted};}
        #ep13 .ep-cal-day.ep-cal-plan-off{background:rgba(59,130,246,.18);color:${T.isDark?'#93c5fd':'#1d4ed8'};border:1px solid rgba(59,130,246,.35);}
        #ep13 .ep-cal-day.ep-cal-plan-wfh{background:${T.chipBg};color:${T.muted};border:1px solid ${T.border};}
        #ep13 .ep-cal-day.ep-cal-today{outline:2px solid #f59e0b;outline-offset:1px;}
        #ep13 .ep-cal-day .ep-cal-hrs{display:block;max-width:100%;padding:2px 3px;border-radius:3px;background:${T.isDark?'rgba(0,0,0,.22)':'rgba(255,255,255,.56)'};font-size:13px;font-weight:800;opacity:1;line-height:1.25;text-align:center;overflow-wrap:anywhere;}
        #ep13 .ep-week-rows{display:flex;flex-direction:column;gap:8px;}
        #ep13 .ep-week-row{display:flex;align-items:center;gap:9px;min-width:0;}
        #ep13 .ep-week-label{font-size:13px;color:${T.muted};font-weight:700;min-width:32px;letter-spacing:.3px;}
        #ep13 .ep-week-days{display:flex;gap:5px;flex:1;min-width:0;}
        #ep13 .ep-week-day-pill{flex:1;min-width:0;min-height:54px;padding:7px 3px;border-radius:6px;text-align:center;font-size:13px;line-height:1.3;font-weight:800;letter-spacing:.15px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;}
        #ep13 .ep-week-day-pill .ep-pill-sub{font-size:12px;font-weight:750;line-height:1.3;opacity:1;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;max-width:100%;}
        #ep13 .ep-week-day-pill.ep-wp-office{background:rgba(59,130,246,.2);color:${T.isDark?'#93c5fd':'#1d4ed8'};}
        #ep13 .ep-week-day-pill.ep-wp-done{background:rgba(34,197,94,.18);color:${T.isDark?'#86efac':'#166534'};}
        #ep13 .ep-week-day-pill.ep-wp-wfh{background:${T.chipBg};color:${T.muted};}
        #ep13 .ep-week-day-pill.ep-wp-off{background:transparent;color:${T.muted};opacity:.65;}
        #ep13 .ep-week-day-pill.ep-wp-absent{background:${T.chipBg};color:${T.muted};opacity:.75;font-size:12px;}
        /* Stronger visual separation: non-working/weekend days are NOT unplanned workdays. */
        #ep13 .ep-cal-day.ep-cal-weekend,
        #ep13 .ep-week-day-pill.ep-wp-off{
            background:${T.isDark?'#2d4c70':'#cfe5ff'};
            color:${T.isDark?'#c7e2ff':'#1e40af'};
            border:1px solid ${T.isDark?'#4b78a4':'#93c5fd'};
            opacity:1;
        }
        #ep13 .ep-cal-day.ep-cal-absent,
        #ep13 .ep-week-day-pill.ep-wp-absent{
            background:${T.isDark?'#473e2d':'#fff0c7'};
            color:${T.isDark?'#ffe4a3':'#854d0e'};
            border:1px solid ${T.isDark?'#705b36':'#fcd34d'};
            opacity:1;
        }
        #ep13 .ep-cal-day.ep-cal-vacation,
        #ep13 .ep-week-day-pill.ep-wp-vacation{
            background:${T.isDark?'#56351f':'#ffdfb7'};
            color:${T.isDark?'#ffd5a3':'#9a3412'};
            border:1px solid ${T.isDark?'#a45c26':'#fb923c'};
            opacity:1;
        }
        #ep13 .ep-cal-day.ep-cal-holiday,
        #ep13 .ep-week-day-pill.ep-wp-holiday{
            background:${T.isDark?'#52282f':'#ffe2e5'};
            color:${T.isDark?'#fecdd3':'#991b1b'};
            border:1px solid ${T.isDark?'#964253':'#fca5a5'};
            opacity:1;
        }
        #ep13 .ep-week-row-summary{font-size:13px;line-height:1.4;color:${T.muted};min-width:113px;text-align:right;white-space:nowrap;}
        #ep13 .ep-week-row-summary span{color:${T.text};font-weight:800;font-variant-numeric:tabular-nums;}
        #ep13 .ep-hours-progress{display:flex;flex-direction:column;gap:7px;}
        #ep13 .ep-hours-prog-hdr{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:13px;font-weight:600;color:${T.muted};}
        #ep13 .ep-hours-prog-hdr span:last-child{font-size:14px;font-weight:800!important;font-variant-numeric:tabular-nums;}
        #ep13 .ep-hours-prog-track{height:8px;background:${T.barTrack};border-radius:6px;overflow:hidden;display:flex;}
        #ep13 .ep-hours-prog-done{height:100%;background:linear-gradient(90deg,#22c55e,#84cc16);}
        #ep13 .ep-hours-prog-plan{height:100%;background:linear-gradient(90deg,#3b82f6,#6366f1);}
        #ep13 .ep-sched-stat{background:${T.chipBg};border:1px solid ${T.border};border-radius:8px;padding:12px 10px;text-align:center;}
        #ep13 .ep-sched-stat-val{font-size:22px;font-weight:800;line-height:1.15;font-variant-numeric:tabular-nums;}
        #ep13 .ep-sched-stat-lbl{font-size:12px;font-weight:600;color:${T.muted};text-transform:uppercase;letter-spacing:.4px;margin-top:5px;line-height:1.3;}
        @media(max-width:760px){
            #ep13 .ep-planner-inner{padding:14px 12px;gap:15px;}
            #ep13 .ep-week-row{flex-wrap:wrap;column-gap:6px;row-gap:4px;}
            #ep13 .ep-week-days{flex:1 1 calc(100% - 42px);}
            #ep13 .ep-week-row-summary{flex:1 1 100%;text-align:right;min-width:0;padding-right:2px;}
            #ep13 .ep-cal-day{min-height:53px;font-size:14px;padding:5px 2px;}
            #ep13 .ep-cal-day .ep-cal-hrs{font-size:12px;}
        }
        @media(max-width:420px){
            #ep13 .ep-planner-toggle{padding:10px 11px;}
            #ep13 .ep-planner-toggle-label{font-size:14px;}
            #ep13 .ep-planner-toggle-sub{font-size:12px;}
            #ep13 .ep-cal-grid{gap:3px;}
            #ep13 .ep-cal-day{min-height:48px;font-size:13px;gap:3px;padding:4px 1px;}
            #ep13 .ep-cal-day .ep-cal-hrs{font-size:11px;padding:1px 2px;line-height:1.25;}
            #ep13 .ep-week-day-pill{font-size:12px;min-height:50px;padding:5px 2px;}
            #ep13 .ep-week-day-pill .ep-pill-sub{font-size:11px;}
        }
        #ep13 .ep-btn:hover{background:${T.isDark?'#fff':'#F0F0F0'}!important;color:${T.isDark?'#111':'inherit'}!important;border-color:${T.isDark?'#fff':'#bcc1c2'}!important;}


        /* ═══════════════════════════════════════════════════════════
           v19.3 — SITE-WIDE THEME / RELOCATED CONTROLS
        ═══════════════════════════════════════════════════════════ */
        #ep13 .ep-hdr{display:none!important;}
        #timesheetMonthHeader h2 .ep-enhanced-text,
        #main_content_wrapper .edays-vue3 [class*="_title-container_"] .ep-enhanced-text{
            margin-left:-12px;
            font-weight:800;
            background:linear-gradient(90deg,#3b82f6 0%,#a855f7 35%,#22d3ee 65%,#3b82f6 100%);
            background-size:260% 100%;
            background-position:0% 50%;
            -webkit-background-clip:text;
            background-clip:text;
            color:transparent!important;
            -webkit-text-fill-color:transparent;
            animation:ep-enhanced-gradient 4.8s ease-in-out infinite;
            will-change:background-position;
        }
        @keyframes ep-enhanced-gradient{
            0%{background-position:0% 50%;}
            50%{background-position:100% 50%;}
            100%{background-position:0% 50%;}
        }
        @media (prefers-reduced-motion: reduce){
            #timesheetMonthHeader h2 .ep-enhanced-text,
            #main_content_wrapper .edays-vue3 [class*="_title-container_"] .ep-enhanced-text{
                animation:none!important;
                background-position:50% 50%;
            }
        }
        ${SiteTheme.getSiteCSS('base')}

        /* SETTINGS MODAL */
        .ep-settings-overlay{position:fixed;inset:0;z-index:999999;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.55);}
        .ep-settings-modal{width:min(420px,calc(100vw - 32px));background:${T.bg};color:${T.text};border:1px solid ${T.border};border-radius:12px;box-shadow:${T.shadow};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;overflow:hidden;}
        .ep-settings-hdr{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid ${T.border};}
        .ep-settings-title{font-size:15px;font-weight:700;flex:1;}
        .ep-settings-close{border:0;background:transparent;color:${T.muted};font-size:22px;line-height:1;cursor:pointer;padding:4px 6px;border-radius:6px;}
        .ep-settings-close:hover{background:${T.faint};color:${T.text};}
        .ep-settings-body{padding:16px;display:flex;flex-direction:column;gap:14px;}
        .ep-settings-field{display:flex;flex-direction:column;gap:5px;}
        .ep-settings-label{font-size:12px;font-weight:700;color:${T.text};}
        ${SiteTheme.getSiteCSS('refinement')}

        .ep-settings-help{font-size:11px;color:${T.muted};line-height:1.4;}
        .ep-settings-input-wrap{display:flex;align-items:center;gap:8px;}
        .ep-settings-input{flex:1;min-width:0;background:${T.surface};color:${T.text};border:1px solid ${T.border};border-radius:7px;padding:8px 10px;font-size:14px;outline:none;}
        .ep-settings-input:focus{border-color:#3b82f6;box-shadow:0 0 0 2px rgba(59,130,246,.15);}
        .ep-settings-unit{font-size:12px;color:${T.muted};min-width:54px;}
        .ep-settings-error{display:none;font-size:12px;color:#ef4444;background:rgba(239,68,68,.08);border:1px solid rgba(239,68,68,.2);border-radius:7px;padding:8px 10px;}
        .ep-settings-actions{display:flex;justify-content:space-between;gap:8px;padding:12px 16px;border-top:1px solid ${T.border};}
        .ep-settings-actions-right{display:flex;gap:8px;margin-left:auto;}
        .ep-settings-btn{border:1px solid ${T.border};background:${T.surface};color:${T.text};border-radius:7px;padding:7px 10px;font-size:12px;font-weight:600;cursor:pointer;}
        .ep-settings-btn:hover{background:${T.faint};}
        .ep-settings-btn.primary{background:#3b82f6;border-color:#3b82f6;color:#fff;}
        .ep-settings-btn.primary:hover{background:#2563eb;}

        /* v20.8 mockup: Timesheet already owns the app title and toolbar actions. */
        #ep13:not(.ep-mini-mode){box-sizing:border-box;background:${T.isDark?'#181a1b':'#ffffff'};border:0;border-radius:14px;padding:12px;box-shadow:none;}
        #ep13 .ep-today-strip,#ep13 .ep-outlook-strip,#ep13 .ep-card,#ep13 .ep-planner-toggle{
            box-sizing:border-box;background:${T.isDark?'#202324':'#fff'};border:1px solid ${T.border};
            border-radius:14px;box-shadow:${T.isDark?'0 3px 14px rgba(0,0,0,.22)':'0 3px 14px rgba(15,23,42,.065)'};
        }
        #ep13 .ep-today-strip{margin:0 0 12px;padding:16px 20px;gap:20px;align-items:center;min-height:108px;}
        #ep13 .ep-today-label{align-self:center;margin-top:0;gap:9px;}
        #ep13 .ep-today-label-text{font-size:13px;font-weight:800;letter-spacing:.85px;}
        #ep13 .ep-today-centre{gap:7px;}
        #ep13 .ep-today-nums-row{align-items:center;gap:6px 9px;}
        #ep13 .ep-today-done{font-size:26px;font-weight:850;letter-spacing:-.7px;}
        #ep13 .ep-today-sep,#ep13 .ep-today-total{font-size:15px;}
        #ep13 .ep-today-rem{font-size:13px;font-weight:500;margin-left:10px;padding-left:15px;line-height:1.5;border-left:1px solid ${T.border};white-space:normal;}
        #ep13 .ep-today-track{height:8px;border-radius:9px;}
        #ep13 .ep-today-fill{border-radius:9px;}
        #ep13 .ep-today-standard{font-size:12px;line-height:1.45;gap:3px 10px;}
        #ep13 .ep-today-actions{align-self:stretch;align-items:center;padding-left:18px;margin-left:0;border-left:1px solid ${T.border};}
        #ep13 .ep-buffer-toggle{border-radius:9px!important;padding:5px 10px!important;min-height:32px;margin:0!important;background:${T.isDark?'#2a2e31':'#f8fafc'}!important;font-size:12px;font-weight:600;}
        /* Buffer & Outlook: compact horizontal row below Today. */
        #ep13 .ep-outlook-strip{
            display:grid;grid-template-columns:minmax(120px,.87fr) minmax(205px,1.6fr) repeat(4,minmax(96px,.88fr)) minmax(155px,1.25fr);
            align-items:stretch;gap:9px;padding:16px 17px;margin:0 0 14px;width:100%;
        }
        #ep13 .ep-outlook-strip.ep-flexible-outlook{grid-template-columns:minmax(120px,.87fr) minmax(205px,1.6fr) repeat(2,minmax(96px,.88fr)) minmax(155px,1.25fr);}
        #ep13 .ep-outlook-heading{align-self:center;display:flex;align-items:center;flex-direction:row;gap:7px;min-width:0;color:${T.muted};font-size:12px;line-height:1.4;font-weight:800;text-transform:uppercase;letter-spacing:1.05px;}
        #ep13 .ep-outlook-heading-text{display:flex;flex-direction:column;min-width:0;line-height:1.25;}
        #ep13 .ep-outlook-buffer{min-width:0;box-sizing:border-box;border-radius:10px;padding:10px;display:flex;align-items:center;justify-content:center;gap:7px;border:1px solid ${T.border};background:${T.chipBg};}
        #ep13 .ep-outlook-buffer.neg{background:${T.isDark?'rgba(239,68,68,.12)':'rgba(239,68,68,.055)'};border-color:rgba(239,68,68,.12);}
        #ep13 .ep-outlook-buffer.pos{background:${T.isDark?'rgba(34,197,94,.12)':'rgba(34,197,94,.055)'};border-color:rgba(34,197,94,.12);}
        #ep13 .ep-outlook-buffer-value{color:${T.text};font-size:21px;line-height:1.1;font-weight:850;letter-spacing:-.5px;white-space:nowrap;font-variant-numeric:tabular-nums;}
        #ep13 .ep-outlook-buffer.neg .ep-outlook-buffer-value{color:${T.isDark?'#f87171':'#ef4444'};}
        #ep13 .ep-outlook-buffer.pos .ep-outlook-buffer-value{color:${T.isDark?'#86efac':'#16a34a'};}
        #ep13 .ep-outlook-buffer-caption{min-width:0;color:${T.muted};font-size:11px;line-height:1.35;}
        #ep13 .ep-outlook-kpi{box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:5px;min-width:0;min-height:78px;padding:10px 6px;border:1px solid ${T.border};border-radius:10px;background:${T.chipBg};text-align:center;}
        #ep13 .ep-outlook-value{font-size:clamp(13px,1.2vw,19px);font-weight:850;letter-spacing:-.3px;line-height:1.1;font-variant-numeric:tabular-nums;white-space:nowrap;color:${T.text};}
        #ep13 .ep-outlook-blue{color:${T.isDark?'#93c5fd':'#1776cf'};}
        #ep13 .ep-outlook-orange{color:${T.isDark?'#fbbf24':'#e88a00'};}
        #ep13 .ep-outlook-purple{color:${T.isDark?'#c4b5fd':'#a855f7'};}
        #ep13 .ep-outlook-label{color:${T.muted};font-size:9px;line-height:1.25;font-weight:700;letter-spacing:.7px;text-transform:uppercase;overflow-wrap:anywhere;}
        #ep13 .ep-outlook-kpi.ep-office-celebration{display:block;position:relative;min-height:78px;overflow:hidden;padding:0!important;}
        #ep13 .ep-outlook-month{display:flex;min-width:0;flex-direction:column;justify-content:center;gap:8px;padding-left:12px;border-left:1px solid ${T.border};}
        #ep13 .ep-outlook-month-head{display:flex;justify-content:space-between;align-items:center;gap:6px;color:${T.muted};font-size:12px;line-height:1.3;}
        #ep13 .ep-outlook-month-head strong{color:${T.text};font-size:13px;font-weight:800;font-variant-numeric:tabular-nums;}
        #ep13 .ep-outlook-month .ep-prog-track{height:8px;border-radius:10px;}
        #ep13 .ep-outlook-month .ep-prog-fill{border-radius:10px;}
        #ep13 .ep-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;}
        #ep13 .ep-grid.ep-flexible-grid{grid-template-columns:repeat(2,minmax(0,1fr));}
        #ep13 .ep-card{min-height:300px;padding:18px 20px;gap:10px;}
        #ep13 .ep-card-title{font-size:13px;font-weight:800;letter-spacing:1.05px;}
        #ep13 .ep-ring-card{align-items:stretch;text-align:left;}
        #ep13 .ep-ring-wrap{width:148px;height:148px;margin:4px auto 2px;}
        #ep13 .ep-ring-wrap svg{width:148px;height:148px;}
        #ep13 .ep-ring-pct{font-size:29px;}
        #ep13 .ep-stat-row{gap:12px;line-height:1.4;}
        #ep13 .ep-stat-v{text-align:right;}
        #ep13 .ep-hint{justify-content:center;text-align:center;margin-top:auto;}
        #ep13 .ep-act-row{gap:10px;margin-top:6px;}
        #ep13 .ep-act-name{font-size:14px;}
        #ep13 .ep-bar{height:5px;margin-top:6px;}
        #ep13 .ep-divider{margin-top:8px;}
        #ep13 .ep-total-row{margin-top:4px;}
        #ep13 .ep-planner-toggle{margin-top:14px;padding:14px 17px;}
        @media(max-width:1160px){
            #ep13 .ep-outlook-strip{grid-template-columns:repeat(12,minmax(0,1fr));}
            #ep13 .ep-outlook-strip.ep-flexible-outlook{grid-template-columns:repeat(12,minmax(0,1fr));}
            #ep13 .ep-outlook-strip.ep-flexible-outlook .ep-outlook-month{grid-column:1 / -1;}
            #ep13 .ep-outlook-heading{grid-column:span 2;}
            #ep13 .ep-outlook-buffer{grid-column:span 4;}
            #ep13 .ep-outlook-kpi{grid-column:span 3;}
            #ep13 .ep-outlook-month{grid-column:span 6;min-height:65px;}
        }
        @media(max-width:920px){
            #ep13 .ep-grid{grid-template-columns:repeat(2,minmax(0,1fr));}
            #ep13 .ep-grid:not(.ep-flexible-grid) .ep-card:first-child{grid-column:1 / -1;min-height:unset;}
            #ep13 .ep-today-strip{flex-wrap:wrap;column-gap:14px;}
            #ep13 .ep-today-centre{flex:1 1 65%;}
            #ep13 .ep-today-actions{align-self:center;padding-left:13px;}
        }
        @media(max-width:650px){
            #ep13:not(.ep-mini-mode){padding:8px;}
            #ep13 .ep-today-strip{align-items:flex-start;padding:14px;gap:10px;}
            #ep13 .ep-today-label{width:100%;margin:0;}
            #ep13 .ep-today-centre{flex:1 1 100%;}
            #ep13 .ep-today-rem{margin-left:0;padding-left:0;border:0;}
            #ep13 .ep-today-actions{border:0;padding:0;align-self:flex-start;}
            #ep13 .ep-outlook-strip{padding:12px;gap:8px;grid-template-columns:repeat(2,minmax(0,1fr));}
            #ep13 .ep-outlook-strip.ep-flexible-outlook{grid-template-columns:repeat(2,minmax(0,1fr));}
            #ep13 .ep-outlook-heading{grid-column:1 / -1;flex-direction:row;gap:5px;}
            #ep13 .ep-outlook-buffer{grid-column:1 / -1;}
            #ep13 .ep-outlook-kpi{grid-column:auto;}
            #ep13 .ep-outlook-month{grid-column:1 / -1;padding:8px 0 0;border:0;border-top:1px solid ${T.border};}
            #ep13 .ep-outlook-value{font-size:17px;}
            #ep13 .ep-grid{grid-template-columns:1fr;}
            #ep13 .ep-grid.ep-flexible-grid{grid-template-columns:1fr;}
            #ep13 .ep-grid .ep-card:first-child{grid-column:auto;}
            #ep13 .ep-card{min-height:unset;padding:16px;}
        }
        @media(prefers-reduced-motion:reduce){#ep13 .ep-today-fill{transition:none;}}
        /* Today v20.9: standard finish, overtime and break coverage share one line. */
        #ep13 .ep-today-status-line{display:flex;align-items:center;flex-wrap:nowrap;min-width:0;gap:0 9px;white-space:nowrap;}
        #ep13 .ep-today-status-line > span{flex-shrink:0;}
        #ep13 .ep-today-status-line .ep-today-break-inline{flex:0 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}

        /* v20.8 same-version compact refinement: reduce overall height while
           preserving hierarchy, matching colors, and responsive layouts. */
        /* Match the 24px inset of the native month navigator below. */
        #ep13:not(.ep-mini-mode){padding:7px 24px 8px;}
        #ep13 .ep-today-strip{min-height:86px;padding:11px 14px;gap:14px;margin-bottom:8px;border-radius:11px;}
        #ep13 .ep-today-label{margin-top:0;gap:7px;}
        #ep13 .ep-today-label-text{font-size:11px;letter-spacing:.75px;}
        #ep13 .ep-today-centre{gap:5px;}
        #ep13 .ep-today-nums-row{gap:4px 8px;}
        #ep13 .ep-today-done{font-size:23px;}
        #ep13 .ep-today-sep,#ep13 .ep-today-total{font-size:13px;}
        #ep13 .ep-today-rem{font-size:12px;margin-left:7px;padding-left:11px;}
        #ep13 .ep-today-track{height:6px;}
        #ep13 .ep-today-standard{font-size:11px;line-height:1.35;gap:2px 9px;}
        #ep13 .ep-today-actions{padding-left:12px;}
        #ep13 .ep-buffer-toggle{min-height:29px;padding:4px 8px!important;font-size:11px;}
        #ep13 .ep-outlook-strip{gap:7px;padding:10px 11px;margin-bottom:10px;border-radius:11px;}
        #ep13 .ep-outlook-heading{font-size:11px;letter-spacing:.8px;}
        #ep13 .ep-outlook-buffer{padding:7px 9px;gap:6px;border-radius:8px;}
        #ep13 .ep-outlook-buffer-value{font-size:19px;}
        #ep13 .ep-outlook-buffer-caption{font-size:10px;}
        #ep13 .ep-outlook-kpi{min-height:62px;padding:7px 5px;gap:3px;border-radius:8px;}
        #ep13 .ep-outlook-value{font-size:clamp(12px,1.05vw,17px);}
        #ep13 .ep-outlook-label{font-size:8.5px;letter-spacing:.6px;}
        #ep13 .ep-outlook-kpi.ep-office-celebration{min-height:62px;}
        #ep13 .ep-outlook-month{gap:6px;padding-left:9px;}
        #ep13 .ep-outlook-month-head{font-size:11px;}
        #ep13 .ep-outlook-month-head strong{font-size:12px;}
        #ep13 .ep-outlook-month .ep-prog-track{height:6px;}
        #ep13 .ep-grid{gap:10px;}
        #ep13 .ep-card{min-height:257px;padding:12px 14px;gap:6px;border-radius:11px;}
        #ep13 .ep-card-title{font-size:11.5px;letter-spacing:.9px;}
        #ep13 .ep-ring-wrap{width:120px;height:120px;margin:1px auto;}
        #ep13 .ep-ring-wrap svg{width:120px;height:120px;}
        #ep13 .ep-ring-pct{font-size:25px;}
        #ep13 .ep-ring-lbl{font-size:9px;}
        #ep13 .ep-stat-row{gap:9px;line-height:1.3;}
        #ep13 .ep-stat-k,#ep13 .ep-stat-v{font-size:11px;}
        #ep13 .ep-hint{font-size:11px;line-height:1.35;}
        #ep13 .ep-act-row{gap:8px;margin-top:3px;}
        #ep13 .ep-act-name{font-size:12.5px;}
        #ep13 .ep-act-meta{font-size:11px;}
        #ep13 .ep-bar{height:4px;margin-top:4px;}
        #ep13 .ep-divider{margin-top:5px;}
        #ep13 .ep-total-row{margin-top:2px;}
        #ep13 .ep-total-label,#ep13 .ep-total-val{font-size:11.5px;}
        #ep13 .ep-planner-toggle{margin-top:10px;padding:10px 13px;border-radius:11px;}
        #ep13 .ep-planner-toggle-label{font-size:14px;}
        #ep13 .ep-planner-toggle-sub{font-size:12px;}

        /* Minimized is the same dashboard family: white cards, restrained
           shadows, consistent accents, no outer grey panel or clipped text. */
        #ep13.ep-mini-mode{
            box-sizing:border-box;
            background:${T.isDark?'#181a1b':'#ffffff'}!important;
            padding:2px 24px 7px!important;
            margin:0 0 8px!important;
            border:0!important;
            border-radius:0!important;
            box-shadow:none!important;
        }
        #ep13.ep-mini-mode .ep-mini-grid{
            display:grid;
            grid-template-columns:minmax(270px,1.36fr) repeat(3,minmax(165px,1fr));
            align-items:stretch;
            gap:8px;
        }
        #ep13.ep-mini-mode .ep-mini-grid.ep-flexible-mini-grid{grid-template-columns:minmax(270px,1.36fr) repeat(2,minmax(165px,1fr));}
        #ep13.ep-mini-mode .ep-mini-tile{
            box-sizing:border-box;
            min-width:0;
            min-height:84px;
            padding:9px 11px;
            gap:3px;
            border-radius:11px;
            border:1px solid ${T.border};
            background:${T.isDark?'#202324':'#ffffff'};
            box-shadow:${T.isDark?'0 2px 10px rgba(0,0,0,.2)':'0 2px 10px rgba(15,23,42,.055)'};
        }
        #ep13.ep-mini-mode .ep-mini-heading{min-height:15px;gap:6px;}
        #ep13.ep-mini-mode .ep-mini-label{font-size:10px;font-weight:800;letter-spacing:.7px;}
        #ep13.ep-mini-mode .ep-mini-value{font-size:17px;font-weight:850;line-height:1.15;letter-spacing:-.25px;}
        #ep13.ep-mini-mode .ep-mini-details{
            font-size:10.5px;
            line-height:1.3;
            color:${T.muted};
            white-space:normal;
            overflow:visible;
            text-overflow:clip;
            overflow-wrap:anywhere;
        }
        #ep13.ep-mini-mode .ep-mini-standard{font-weight:500;color:${T.muted};}
        #ep13.ep-mini-mode .ep-mini-today .ep-mini-value{color:${T.text};}
        #ep13.ep-mini-mode .ep-mini-buffer{
            box-sizing:border-box;
            display:inline-flex;
            align-items:center;
            justify-content:center;
            min-height:21px;
            padding:3px 8px;
            font-size:10px;
            font-weight:700;
            border-radius:999px;
            background:${T.isDark?'#30343a':'#f1f5f9'};
            color:${T.text};
            border:1px solid ${T.border};
        }
        #ep13.ep-mini-mode .ep-mini-buffer.is-on{background:#1d4ed8;color:#fff;border-color:#3b82f6;}
        #ep13.ep-mini-mode .ep-mini-meter{
            height:4px;
            margin-top:auto;
            flex:0 0 4px;
            border-radius:5px;
        }
        #ep13.ep-mini-mode .ep-mini-meter>span{border-radius:5px;}

        /* v30.0 — compact comet tip: clipped to the 6px Today progress track.
           No detached neon glow; shared only by the two Today progress bars. */
        #ep13 .ep-today-track{
            position:relative;
            isolation:isolate;
            overflow:hidden;
            border-radius:999px;
            background:${T.isDark?'rgba(165,185,215,.20)':'#e8edf5'};
        }
        #ep13 .ep-today-work-lane{
            position:relative;
            height:100%;
            width:100%;
            border-radius:inherit;
            overflow:hidden;
        }
        #ep13 .ep-today-track.ep-half-day .ep-today-work-lane{width:50%;}
        #ep13 .ep-today-track.ep-half-am .ep-today-work-lane{margin-left:50%;}
        #ep13 .ep-today-track.ep-half-am .ep-today-work-lane,
        #ep13 .ep-today-track.ep-half-am .ep-today-fill{border-top-left-radius:0;border-bottom-left-radius:0;}
        #ep13 .ep-today-track.ep-half-pm .ep-today-work-lane,
        #ep13 .ep-today-track.ep-half-pm .ep-today-fill.ep-comet-complete{border-top-right-radius:0;border-bottom-right-radius:0;}
        #ep13 .ep-today-absence-segment{
            position:absolute;top:0;bottom:0;right:0;width:50%;
            background:${T.isDark?'#69717d':'#a0a9b5'};
            pointer-events:none;
        }
        #ep13 .ep-half-am .ep-today-absence-segment{left:0;right:auto;}
        #ep13.ep-mini-mode .ep-mini-today .ep-today-track{height:4px;flex:0 0 4px;}
        #ep13.ep-mini-mode .ep-mini-today .ep-today-fill::after{width:6px;height:6px;}
        #ep13 .ep-today-fill{
            position:relative;
            isolation:isolate;
            height:100%;
            border-radius:inherit;
            background:linear-gradient(90deg,#1877ff 0%,#0b67f6 38%,#0b8dff 72%,#4fd6ff 100%);
            box-shadow:inset 0 1px 0 rgba(255,255,255,.22),
                       0 0 4px rgba(24,119,255,.14);
            transition:width .4s ease;
        }
        #ep13 .ep-today-fill::before{
            content:'';
            pointer-events:none;
            position:absolute;
            inset:0;
            z-index:1;
            border-radius:inherit;
            opacity:.9;
            background:
                linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent) -50% 35% / 34% 1px no-repeat,
                linear-gradient(90deg,transparent,rgba(130,236,255,.72),transparent) -80% 70% / 46% 1px no-repeat;
            animation:ep-today-comet-trails 2.4s linear infinite;
        }
        #ep13 .ep-today-fill::after{
            content:'';
            pointer-events:none;
            position:absolute;
            z-index:2;
            width:8px;
            height:8px;
            right:-1px;
            top:50%;
            transform:translateY(-50%);
            border-radius:50%;
            background:radial-gradient(
                circle at 40% 40%,
                #ffffff 0%,
                #f2feff 26%,
                #b8f4ff 52%,
                #6edcff 74%,
                rgba(42,168,255,.40) 88%,
                transparent 100%
            );
            box-shadow:0 0 0 1px rgba(255,255,255,.18),
                       0 0 4px rgba(108,228,255,.45),
                       0 0 8px rgba(24,119,255,.16);
            animation:ep-today-comet-glow 1.9s ease-in-out infinite;
        }
        @keyframes ep-today-comet-trails{
            from{background-position:-50% 35%,-80% 70%;}
            to{background-position:145% 35%,170% 70%;}
        }
        @keyframes ep-today-comet-glow{
            0%,100%{transform:translateY(-50%) scale(.96);opacity:.92;}
            50%{transform:translateY(-50%) scale(1.04);opacity:1;}
        }
        /* Chronological gradient shares one uninterrupted comet track. */
        #ep13 .ep-today-fill.ep-pause-tip::after{
            background:radial-gradient(circle at 40% 40%,#fff,#fff3b0 30%,#fde047 60%,#f59e0b 85%,transparent);
            box-shadow:0 0 4px rgba(253,224,71,.65);
        }
        #ep13 .ep-today-fill.ep-pause-tip::before{
            background:
                linear-gradient(90deg,transparent,rgba(255,255,234,.9),transparent) -50% 35% / 34% 1px no-repeat,
                linear-gradient(90deg,transparent,rgba(255,228,127,.95),transparent) -80% 70% / 46% 1px no-repeat;
        }
        /* Keep the original complete/empty and reduced-motion behavior. */
        #ep13 .ep-today-fill.ep-comet-complete{
            background:linear-gradient(90deg,#16a34a,#22c55e);
            box-shadow:none;
        }
        #ep13 .ep-today-fill.ep-comet-complete::before,
        #ep13 .ep-today-fill.ep-comet-complete::after,
        #ep13 .ep-today-fill.ep-comet-empty::before,
        #ep13 .ep-today-fill.ep-comet-empty::after{display:none;}
        #ep13 .ep-today-fill.ep-comet-empty{box-shadow:none;}
        @media(prefers-reduced-motion:reduce){
            #ep13 .ep-today-fill{transition:none;}
            #ep13 .ep-today-fill::before,
            #ep13 .ep-today-fill::after{animation:none!important;}
            #ep13 .ep-today-fill::before{background-position:52% 35%,68% 70%;}
        }

        @media(max-width:1100px){
            #ep13.ep-mini-mode .ep-mini-grid{grid-template-columns:repeat(2,minmax(0,1fr));}
            #ep13.ep-mini-mode .ep-mini-grid.ep-flexible-mini-grid{grid-template-columns:repeat(2,minmax(0,1fr));}
        }
        @media(max-width:650px){
            /* Keep both layouts aligned and readable on narrow screens. */
            #ep13:not(.ep-mini-mode){padding:7px 12px 8px;}
            #ep13.ep-mini-mode{padding:2px 12px 7px!important;}
            #ep13 .ep-today-strip{padding:10px 12px;}
            #ep13 .ep-outlook-strip{padding:10px;gap:7px;}
            #ep13 .ep-card{min-height:unset;padding:12px;}
            #ep13.ep-mini-mode .ep-mini-grid{grid-template-columns:1fr;}
            #ep13.ep-mini-mode .ep-mini-grid.ep-flexible-mini-grid{grid-template-columns:1fr;}
            #ep13.ep-mini-mode .ep-mini-tile{min-height:76px;}
        }

        /* v31.6: the dashboard belongs to the scrolling body, not the sticky
           titlebar. Apply native horizontal insets once, in both modes. */
        #ep13.ep-v3-body-mounted,#ep-christmas-overview.ep-v3-body-mounted{
            position:relative!important;z-index:0!important;box-sizing:border-box;
            width:100%;min-width:0;max-width:100%;flex:0 0 auto;align-self:stretch;
        }
        #ep13.ep-v3-body-mounted{
            padding-left:var(--ep-v3-inset-left,0px)!important;
            padding-right:var(--ep-v3-inset-right,0px)!important;
        }
        #ep-christmas-overview.ep-v3-body-mounted{
            padding-inline:var(--ep-v3-inset-left,0px) var(--ep-v3-inset-right,0px);
            --ep-tree-inset:0px;
        }
        #ep-christmas-overview.ep-v3-body-mounted > #ep13{
            padding-left:0!important;padding-right:0!important;
        }
        /* v30.5: Flexible rota has ONE compact, full-width, Today-like analytics strip.
           Do not alter the regular three-card grid or any underlying calculations. */
        #ep13 .ep-grid.ep-flexible-grid{
            display:grid;
            grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);
            align-items:stretch;
            gap:0;
            margin:0 0 10px;
            padding:11px 14px;
            background:${T.isDark?'#202324':'#ffffff'};
            border:1px solid ${T.border};
            border-radius:11px;
            box-shadow:${T.isDark?'0 3px 14px rgba(0,0,0,.22)':'0 3px 14px rgba(15,23,42,.065)'};
        }
        #ep13 .ep-grid.ep-flexible-grid .ep-card{
            min-height:0!important;
            min-width:0;
            border:0!important;
            box-shadow:none!important;
            background:transparent!important;
            border-radius:0!important;
            padding:4px 13px!important;
            gap:6px;
        }
        #ep13 .ep-grid.ep-flexible-grid .ep-card:first-child{
            grid-column:auto!important;
            display:flex;
            flex-direction:row;
            flex-wrap:wrap;
            align-content:center;
            align-items:center;
            gap:7px 13px;
            padding-left:0!important;
        }
        #ep13 .ep-grid.ep-flexible-grid .ep-card:first-child .ep-card-title{flex:0 0 100%;}
        #ep13 .ep-grid.ep-flexible-grid .ep-card:first-child .ep-act-row{
            flex:1 1 155px;
            min-width:140px;
            max-width:100%;
            margin:0;
        }
        #ep13 .ep-grid.ep-flexible-grid .ep-card:first-child .ep-divider{flex:0 0 100%;margin:1px 0;}
        #ep13 .ep-grid.ep-flexible-grid .ep-card:first-child .ep-total-row{flex:0 0 100%;margin:0;}
        #ep13 .ep-grid.ep-flexible-grid .ep-card:first-child > .ep-bar:last-child{flex:0 0 100%;margin:0;}
        #ep13 .ep-grid.ep-flexible-grid .ep-card-title{font-size:11px;letter-spacing:.75px;}
        #ep13 .ep-grid.ep-flexible-grid .ep-act-name{font-size:11.5px;}
        #ep13 .ep-grid.ep-flexible-grid .ep-act-meta{font-size:10.5px;}
        #ep13 .ep-grid.ep-flexible-grid .ep-ring-card{
            display:grid;
            grid-template-columns:108px minmax(0,1fr);
            grid-template-rows:auto repeat(5,minmax(0,auto));
            align-content:center;
            align-items:center;
            column-gap:14px;
            row-gap:5px;
            border-left:1px solid ${T.border}!important;
            padding-left:19px!important;
        }
        #ep13 .ep-grid.ep-flexible-grid .ep-ring-card .ep-card-title{
            grid-column:1 / -1;
            grid-row:1;
            margin-bottom:1px;
        }
        #ep13 .ep-grid.ep-flexible-grid .ep-ring-card .ep-ring-wrap{
            grid-column:1;
            grid-row:2 / span 5;
            width:108px;
            height:108px;
            margin:0 auto;
        }
        #ep13 .ep-grid.ep-flexible-grid .ep-ring-card .ep-ring-wrap svg{width:108px;height:108px;}
        #ep13 .ep-grid.ep-flexible-grid .ep-ring-card .ep-ring-pct{font-size:23px;}
        #ep13 .ep-grid.ep-flexible-grid .ep-ring-card .ep-stat-row{
            grid-column:2;
            margin:0;
            min-width:0;
            gap:9px;
        }
        @media(max-width:1010px){
            #ep13 .ep-grid.ep-flexible-grid{grid-template-columns:minmax(0,1fr);}
            #ep13 .ep-grid.ep-flexible-grid .ep-card:first-child{padding-right:0!important;}
            #ep13 .ep-grid.ep-flexible-grid .ep-ring-card{
                border-left:0!important;
                border-top:1px solid ${T.border}!important;
                padding:11px 0 2px!important;
                margin-top:9px;
            }
        }
        @media(max-width:430px){
            #ep13 .ep-grid.ep-flexible-grid{padding:10px 12px;}
            #ep13 .ep-grid.ep-flexible-grid .ep-ring-card{grid-template-columns:90px minmax(0,1fr);column-gap:9px;}
            #ep13 .ep-grid.ep-flexible-grid .ep-ring-card .ep-ring-wrap,
            #ep13 .ep-grid.ep-flexible-grid .ep-ring-card .ep-ring-wrap svg{width:90px;height:90px;}
            #ep13 .ep-grid.ep-flexible-grid .ep-ring-card .ep-ring-pct{font-size:20px;}
        }
        `;
    };

    /* ═══════════════════════════════════════════════════════════════
       ACTIVITY CONFIG
    ═══════════════════════════════════════════════════════════════ */
    const ACT_CFG = {
        'Office': {
            icon: 'office',
            grad: 'linear-gradient(135deg,#3b82f6,#06b6d4)',
            bg: '#1776cf'
        },
        'Mobile Working': {
            icon: 'laptop',
            grad: 'linear-gradient(135deg,#ec4899,#f97316)',
            bg: '#9d174d'
        },
        'Business Travel': {
            icon: 'flight',
            grad: 'linear-gradient(135deg,#a855f7,#7c3aed)',
            bg: '#6b21a8'
        },
        'No Activity': {
            icon: 'block',
            grad: 'linear-gradient(135deg,#374151,#111827)',
            bg: '#374151'
        },
    };
    const FALLBACK_CFG = {
        icon: 'timer',
        grad: 'linear-gradient(135deg,#64748b,#334155)',
        bg: '#475569'
    };
    /* ═══════════════════════════════════════════════════════════════
       SCHEDULE SECTION HTML
    ═══════════════════════════════════════════════════════════════ */
    const buildScheduleSection = ({
        T,
        days,
        officeHoursNeeded,
        alreadyDoneOfficeHours
    }) => {
        const stillNeeded = round1(Math.max(0, officeHoursNeeded - alreadyDoneOfficeHours));
        const plannedMap = buildHoursSchedulePlan({
            days,
            officeHoursStillNeeded: stillNeeded
        });
        const plannedTotalH = round1(
            [...plannedMap.values()].reduce(
                (a, b) => a + b, 0));
        const totalWorkableHours = round1(days.reduce(
            (sum, d) => sum + d.workTargetMins, 0) / 60);
        const donePct = officeHoursNeeded > 0 ? (alreadyDoneOfficeHours / officeHoursNeeded) * 100 : 0;
        const planPct = officeHoursNeeded > 0 ? (plannedTotalH / officeHoursNeeded) * 100 : 0;
        const totalOfficeH = round1(alreadyDoneOfficeHours + plannedTotalH);
        const nonOfficeH = round1(Math.max(0, totalWorkableHours - totalOfficeH));
        const pctOffice = totalWorkableHours > 0 ? Math.round(
            (totalOfficeH / totalWorkableHours) * 100) : 0;
        let html = `
            <div class="ep-sched-section">
                <div class="ep-sched-hdr">
                    ${icon('calendar',12,T.muted)}
                    Office Schedule
                    &nbsp;·&nbsp;
                    <strong style="color:${T.text}">
                        ${fmtHours(officeHoursNeeded)}h needed
                    </strong>
                    &nbsp;·&nbsp;
                    ${fmtHours(alreadyDoneOfficeHours)}h done
                    &nbsp;·&nbsp;
                    ${fmtHours(stillNeeded)}h remaining
                </div>

                <div class="ep-hours-progress">
                    <div class="ep-hours-prog-hdr">
                        <span>Hours progress</span>
                        <span style="color:${T.text};font-weight:600;">
                            ${fmtHours(alreadyDoneOfficeHours)}h /
                            ${fmtHours(officeHoursNeeded)}h
                        </span>
                    </div>

                    <div class="ep-hours-prog-track">
                        <div
                            class="ep-hours-prog-done"
                            style="width:${clamp(donePct,0,100).toFixed(1)}%;"
                        ></div>

                        <div
                            class="ep-hours-prog-plan"
                            style="width:${clamp(Math.min(planPct,100-donePct),0,100).toFixed(1)}%;"
                        ></div>
                    </div>

                    <div class="ep-sched-legend">
                        <span class="ep-sched-leg-item">
                            <span class="ep-sched-leg-dot" style="background:#22c55e;"></span>
                            Done (${fmtHours(alreadyDoneOfficeHours)}h)
                        </span>

                        <span class="ep-sched-leg-item">
                            <span class="ep-sched-leg-dot" style="background:#3b82f6;"></span>
                            Planned (${fmtHours(plannedTotalH)}h)
                        </span>

                        <span class="ep-sched-leg-item">
                            <span class="ep-sched-leg-dot" style="background:#a855f7;"></span>
                            WFH done
                        </span>

                        <span class="ep-sched-leg-item">
                            <span
                                class="ep-sched-leg-dot"
                                style="background:${T.isDark?'rgba(255,255,255,0.15)':'rgba(0,0,0,0.12)'};"
                            ></span>
                            Non-office/flex
                        </span>
                    </div>
                </div>
        `;
        html += `<div class="ep-cal-grid">`;
        ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach(d => html += `<div class="ep-cal-dow">${d}</div>`);
        const firstDow = days[0]?.dayOfWeek ?? 1;
        const colOffset = firstDow === 0 ? 6 : firstDow - 1;
        for (let i = 0; i < colOffset; i++) {
            html += `<div class="ep-cal-day ep-cal-empty"></div>`;
        }
        days.forEach(d => {
            if (!d.dateNum) {
                html += `<div class="ep-cal-day ep-cal-empty"></div>`;
                return;
            }
            let cls = 'ep-cal-day ';
            let hrsLbl = '';
            if (d.isWeekend) {
                cls += 'ep-cal-weekend';
            } else if (d.isAbsent || d.isHoliday) {
                cls += 'ep-cal-absent';
            } else if (d.hasOffice) {
                cls += 'ep-cal-done-off';
                const extraPlanH = plannedMap.get(d.key) || 0;
                hrsLbl = `<span class="ep-cal-hrs">` + `${fmtHours(d.officeMins / 60)}h` + `${extraPlanH > 0 ? ` +${fmtHours(extraPlanH)}h` : ''}` + `</span>`;
            } else if (d.hasWFH && (d.isPast || d.isToday)) {
                cls += 'ep-cal-done-wfh';
            } else if (d.isPast || d.isToday) {
                cls += 'ep-cal-done-any';
            } else if (plannedMap.has(d.key)) {
                cls += 'ep-cal-plan-off';
                hrsLbl = `<span class="ep-cal-hrs">` + `${fmtHours(plannedMap.get(d.key))}h` + `</span>`;
            } else {
                cls += 'ep-cal-plan-wfh';
            }
            if (d.isHoliday) cls += ' ep-cal-holiday';
            else if (/\bvacation\b/i.test(d.absenceText || '')) cls += ' ep-cal-vacation';
            if (!hrsLbl && d.isHalfDay) {
                hrsLbl = `<span class="ep-cal-hrs">` + `${d.halfDayPart} vac` + `</span>`;
            }
            if (d.isToday) {
                cls += ' ep-cal-today';
            }
            const title = d.absenceText ? `${d.label} · ${d.absenceText} · ${fmt(d.workTargetMins)} work target` : d.label;
            html += `<div class="${cls}" title="${title}">` + `${d.dateNum}${hrsLbl}` + `</div>`;
        });
        html += `</div>`;
        const weekBuckets = new Map();
        days.forEach(d => {
            if (d.isWeekend || !d.dateNum) {
                return;
            }
            const wk = d.weekIndex;
            if (!weekBuckets.has(wk)) {
                weekBuckets.set(wk,
                    []);
            }
            weekBuckets.get(wk).push(d);
        });
        const DNAMES = {
            1: 'Mon',
            2: 'Tue',
            3: 'Wed',
            4: 'Thu',
            5: 'Fri'
        };
        html += `<div class="ep-week-rows">`;
        let wn = 0;
        weekBuckets.forEach(wdays => {
            wn++;
            const offDoneH = wdays.reduce(
                (s, d) => s + (d.officeMins || 0), 0) / 60;
            const plannedH = wdays.reduce(
                (s, d) => s + (plannedMap.get(d.key) || 0), 0);
            const slotMap = new Map(wdays.map(d => [
                d.dayOfWeek,
                d
            ]));
            html += `<div class="ep-week-row">` + `<div class="ep-week-label">W${wn}</div>` + `<div class="ep-week-days">`;
            [1, 2, 3, 4, 5].forEach(dow => {
                const d = slotMap.get(dow);
                if (!d) {
                    html += `<div class="ep-week-day-pill ep-wp-off">—</div>`;
                    return;
                }
                let cls = 'ep-week-day-pill ';
                let sub = '';
                if (d.isAbsent || d.isHoliday) {
                    cls += 'ep-wp-absent';
                } else if (d.hasOffice) {
                    cls += 'ep-wp-done';
                    const extraPlanH = plannedMap.get(d.key) || 0;
                    sub = `<span class="ep-pill-sub">` + `${fmtHours(d.officeMins / 60)}h` + `${extraPlanH > 0 ? ` +${fmtHours(extraPlanH)}h` : ''}` + `${d.isHalfDay ? ' · ½ day' : ''}` + `</span>`;
                } else if (plannedMap.has(d.key)) {
                    cls += 'ep-wp-office';
                    sub = `<span class="ep-pill-sub">` + `${fmtHours(plannedMap.get(d.key))}h` + `${d.isHalfDay ? ' · ½ day' : ''}` + `</span>`;
                } else if (d.hasWFH) {
                    cls += 'ep-wp-wfh';
                    sub = `<span class="ep-pill-sub">` + `WFH` + `${d.isHalfDay ? ' · ½ day' : ''}` + `</span>`;
                } else {
                    cls += 'ep-wp-wfh';
                    if (d.isHalfDay) {
                        sub = `<span class="ep-pill-sub">` + `${d.halfDayPart} vac · 4h` + `</span>`;
                    }
                }
                if (d.isHoliday) cls += ' ep-wp-holiday';
                else if (/\bvacation\b/i.test(d.absenceText || '')) cls += ' ep-wp-vacation';
                html += `<div class="${cls}" title="${d.label}${d.absenceText ? ' · ' + d.absenceText : ''}">` + `${DNAMES[dow]}` + `${sub}` + `</div>`;
            });
            html += `</div>` + `<div class="ep-week-row-summary">` + `<span>${fmtHours(round1(offDoneH + plannedH))}h</span> office` + `</div>` + `</div>`;
        });
        html += `</div>`;
        html += `
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <div class="ep-sched-stat" style="flex:1;min-width:70px;">
                    <div class="ep-sched-stat-val" style="color:#22c55e;">
                        ${fmtHours(alreadyDoneOfficeHours)}h
                    </div>
                    <div class="ep-sched-stat-lbl">Done ✓</div>
                </div>

                <div class="ep-sched-stat" style="flex:1;min-width:70px;">
                    <div class="ep-sched-stat-val" style="color:#3b82f6;">
                        ${fmtHours(plannedTotalH)}h
                    </div>
                    <div class="ep-sched-stat-lbl">Planned</div>
                </div>

                <div class="ep-sched-stat" style="flex:1;min-width:70px;">
                    <div class="ep-sched-stat-val" style="color:#a855f7;">
                        ${fmtHours(nonOfficeH)}h
                    </div>
                    <div class="ep-sched-stat-lbl">Non-office/Flex</div>
                </div>

                <div class="ep-sched-stat" style="flex:1;min-width:70px;">
                    <div
                        class="ep-sched-stat-val"
                        style="color:${pctOffice >= offTarget ? '#22c55e' : '#f59e0b'};"
                    >
                        ${pctOffice}%
                    </div>
                    <div class="ep-sched-stat-lbl">vs target</div>
                </div>
            </div>
        </div>`;
        return html;
    };
    /* ═══════════════════════════════════════════════════════════════
       OFFICE PLANNER PANEL HTML
    ═══════════════════════════════════════════════════════════════ */
    const buildOfficePlannerPanel = ({
        T,
        ds,
        days
    }) => {
        const isOpen = localStorage.getItem(LS.PLANNER_OPEN) === 'true';
        const officeHoursNeeded = round1(
            (ds.realRota * (offTarget / 100)) / 60);
        const alreadyDoneOfficeHours = round1(days.filter(d => d.hasOffice && (d.isPast || d.isToday)).reduce(
            (s, d) => s + d.officeMins, 0) / 60);
        let html = `
            <div
                class="ep-planner-toggle"
                data-action="planner-toggle"
                role="button"
                tabindex="0"
            >
                ${iconBadge(
                    'calendar',
                    'linear-gradient(135deg,#3b82f6,#a855f7)',
                    26
                )}

                <span class="ep-planner-toggle-label">
                    Office Planner
                    <span class="ep-planner-toggle-sub">
                        · ${fmtHours(officeHoursNeeded)}h needed this month
                    </span>
                </span>

                ${icon(
                    isOpen
                        ? 'chevron_up'
                        : 'chevron_down',
                    14,
                    T.muted
                )}
            </div>

            <div
                class="ep-planner-panel${isOpen ? ' open' : ''}"
                id="ep-planner-panel"
            >
                <div class="ep-planner-inner">
        `;
        html += buildScheduleSection({
            T,
            days,
            officeHoursNeeded,
            alreadyDoneOfficeHours
        });
        html += `</div></div>`;
        return html;
    };
    // Visual-only timeline. Use row date as the anchor, and unwrap an
    // explicit overnight interval or a subsequent midnight rollover.
    const buildTodayTimeline = (periods, nowMinute, remaining, running, allowPause) => {
        const intervals = [];
        let dayOffset = 0, previousStart = null, previousEnd = null;
        for (const p of periods) {
            if (!p.start) continue;
            const startClock = timeToMinutes(p.start);
            if (!Number.isFinite(startClock)) continue;
            if (previousStart !== null && previousStart - startClock > 720 &&
                previousEnd !== null && previousEnd >= dayOffset + 1080) dayOffset += 1440;
            const start = startClock + dayOffset;
            let end = p.end ? timeToMinutes(p.end) + dayOffset : nowMinute;
            if (p.end && end < start) end += 1440;
            end = Math.min(end, nowMinute);
            // An open period starts with zero elapsed whole minutes. Keep
            // that clock-in boundary so the preceding pause remains visible
            // immediately, even before the first minute of new work accrues.
            if (end > start || (!p.end && end === start)) intervals.push({start,end});
            previousStart = startClock;
            previousEnd = Math.max(start, end);
        }
        intervals.sort((a,b)=>a.start-b.start);
        const merged = [];
        for (const p of intervals) {
            const last = merged[merged.length-1];
            if (last && p.start <= last.end) last.end = Math.max(last.end,p.end);
            else merged.push({...p});
        }
        const segments = [];
        const add = (kind,start,end) => {if(end>start) segments.push({kind,start,end,minutes:end-start});};
        for (const p of merged) {
            const last = segments[segments.length-1];
            if(last) add('break',last.end,p.start);
            add('work',p.start,p.end);
        }
        const last = segments[segments.length-1];
        if(last && !running && allowPause && remaining>0) add('break',last.end,nowMinute);
        const elapsed = segments.reduce((sum,p)=>sum+p.minutes,0);
        // Remaining target already includes uncovered mandatory break; elapsed
        // pauses are not credited a second time toward net working hours.
        return {segments,elapsed,total:elapsed+Math.max(0,remaining)};
    };
    const getTodayVisualTimeline = (today, remaining) => {
        const now = new Date();
        const date = parseDayDate(getDayLabel(today.el)) || now;
        const dayDelta = (Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()) -
            Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())) / 86400000;
        const nowMinute = dayDelta*1440 + now.getHours()*60 + now.getMinutes();
        return buildTodayTimeline(getTimesheetPeriods(today.el).map(getPeriodTimeValues),
            nowMinute, remaining, today.isRunning, today.ongoingGapMinutes>0);
    };
    // One visual renderer for both layouts. The grey absence is a reserved
    // half of the normal working day, not additional worked time or a break.
    const renderTodayProgress = (today, grossTarget, remaining, compact = false) => {
        const trackClass = 'ep-today-track' + (compact ? ' ep-mini-meter' : '');
        if (!today) return '<div class="'+trackClass+'" aria-label="No Today entry"></div>';
        const isDayOff = today.targetMinutes === 0;
        const todayDone = isDayOff || remaining === 0;
        const todayWorked = today.workedMinutes;
        const timeline = getTodayVisualTimeline(today,remaining);
        const hasTimeline = timeline.elapsed > 0;
        const todayPct = hasTimeline ? clamp(timeline.elapsed / timeline.total * 100,0,100)
            : isDayOff || grossTarget<=0 ? 100 : clamp(todayWorked/grossTarget*100,0,100);
        const clockLabel = minute => {
            const m = ((minute%1440)+1440)%1440;
            return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')+
                (minute>=1440?' (+1 day)':'');
        };
        const breakVisualLabel = hasTimeline ? timeline.segments.map(p=>
            (p.kind==='work'?'Work':'Pause')+' '+clockLabel(p.start)+'–'+clockLabel(p.end)).join(' · ')
            : 'Work: '+fmt(todayWorked);
        let cursor = 0;
        const stops = [];
        for (const p of timeline.segments) {
            const start = cursor/timeline.elapsed*100;
            cursor += p.minutes;
            const end = cursor/timeline.elapsed*100;
            const color = p.kind==='break'?'#fbbf24':'#168aff';
            const fade = Math.min(.25,(end-start)/4);
            stops.push(color+' '+(start+fade).toFixed(4)+'%',color+' '+(end-fade).toFixed(4)+'%');
        }
        const timelineGradient = stops.length ? 'background:linear-gradient(90deg,'+stops.join(',')+');' : '';
        const endsInBreak = timeline.segments.at(-1)?.kind==='break';

        const halfDay = today.isHalfDay && today.targetMinutes > 0;
        const absenceAM = halfDay && today.halfDayPart === 'AM';
        const absenceLabel = halfDay
            ? ' · '+fmt(HALF_DAY_MINUTES)+' half-day absence'+(today.halfDayPart ? ' ('+today.halfDayPart+')' : ' (AM/PM unspecified)')
            : '';
        const fill = `<div class="ep-today-fill${todayDone ? ' ep-comet-complete' : todayPct <= 0 ? ' ep-comet-empty' : ''}${endsInBreak ? ' ep-pause-tip' : ''}"
            style="width:${todayPct.toFixed(1)}%;${timelineGradient}"></div>`;
        return `<div class="${trackClass}${halfDay ? ' ep-half-day'+(absenceAM ? ' ep-half-am' : ' ep-half-pm') : ''}" role="progressbar"
            aria-label="Today chronological work and pause progress${halfDay ? ', working half of day' : ''}"
            title="${breakVisualLabel}${absenceLabel}"
            aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(todayPct)}">
            ${halfDay ? '<div class="ep-today-absence-segment" aria-hidden="true"></div>' : ''}
            <div class="ep-today-work-lane">${fill}</div>
        </div>`;
    };

    const buildTodayStrip = ({
        T,
        ds
    }) => {
        const today = getTodayInfo();
        if (!today) return '';
        const todayBufOn = localStorage.getItem(LS.TODAY_BUF) === 'true';
        const scheduledTarget = today.targetMinutes;
        let effTarget = scheduledTarget;
        if (todayBufOn && scheduledTarget > 0) {
            effTarget = Math.max(0, scheduledTarget - ds.priorBufferMinutes);
            if (today.isHalfDay) {
                effTarget = Math.min(scheduledTarget, effTarget);
            }
        }
        // Net work target plus only the still-uncovered mandatory break.
        // Breaks longer than 30m never increase the 8h work requirement.
        const todayWorked = today.workedMinutes;
        const isDayOff = scheduledTarget === 0;
        const grossTarget = effTarget > 0 ? effTarget + today.breakMinutes : 0;
        const todayRemaining = Math.max(0, grossTarget - todayWorked);
        const todayDone = isDayOff || todayRemaining === 0;
        const standard = getTodayStandardStatus(today);
        const breakCaption = getTodayBreakCaption(today);
        // Keep standard finish/overtime and mandatory-break status in ONE row.
        // The break caption is the flexible segment, truncated only when narrow.
        const standardHtml = standard || breakCaption
            ? `<div class="ep-today-standard ep-today-status-line">
                ${standard ? (standard.overtimeMinutes > 0
                    ? `<span class="ep-today-standard-label">Standard day: ${fmt(standard.fullGrossTarget)}</span><span class="ep-today-overtime" title="Time above the normal daily target; not necessarily payroll-approved overtime">Overtime vs target: +${fmt(standard.overtimeMinutes)}</span>`
                    : `<span class="ep-today-standard-label">Standard day: ${fmt(standard.fullGrossTarget)}${standard.finishAt ? ` · finish at ${standard.finishAt}` : ''}</span><span>${standard.finishAt ? `Overtime after ${standard.finishAt}` : `Overtime after ${fmt(standard.fullGrossTarget)} elapsed`}</span>`)
                    : ''}
                ${breakCaption ? `<span class="ep-today-break-inline" title="${breakCaption}">· ${breakCaption}</span>` : ''}
            </div>`
            : '';
        const leaveAt = today.isRunning && todayRemaining > 0 ? new Date(Date.now() + todayRemaining * 60000) : null;
        let statusHtml;
        if (isDayOff) {
            statusHtml = `<span class="ep-today-rem done">` + `${icon('check',12,'#22c55e')} ` + `${today.absenceText || 'Non-working day'}` + `</span>`;
        } else if (grossTarget === 0 && todayBufOn) {
            statusHtml = `<span class="ep-today-rem done">` + `${icon('check',12,'#22c55e')} ` + `Covered by buffer` + `</span>`;
        } else if (todayDone) {
            const completionLabel = todayBufOn && standard && standard.remaining > 0
                ? 'Buffer-adjusted target reached'
                : 'Day complete!';
            statusHtml = `<span class="ep-today-rem done">` + `${icon('check',12,'#22c55e')} ` + completionLabel + `</span>`;
        } else {
            statusHtml = `<span class="ep-today-rem">` + `${icon('timer',12,T.muted)} ` + `${fmt(todayRemaining)} left` + `${leaveAt ? ` - leave at ${formatClock(leaveAt)}` : ''}` + `</span>`;
        }
        const targetSuffix = today.isHalfDay && today.absenceText ? ` <span style="opacity:.75;">· ${today.absenceText}</span>` : '';
        return `
            <div class="ep-today-strip">
                <div class="ep-today-label">
                    ${iconBadge(
                        'timer',
                        '#1776cf',
                        26
                    )}
                    <span class="ep-today-label-text">
                        Today
                    </span>
                </div>

                <div class="ep-today-centre">
                    <div class="ep-today-nums-row">
                        <span class="ep-today-done">
                            ${fmt(todayWorked)}
                        </span>

                        <span class="ep-today-sep">/</span>

                        <span class="ep-today-total">
                            ${fmt(grossTarget)}${targetSuffix}
                        </span>

                        ${statusHtml}
                    </div>

                    ${renderTodayProgress(today,grossTarget,todayRemaining)}
                    ${standardHtml}
                </div>

                <div class="ep-today-actions">
                    ${
                        scheduledTarget > 0
                            ? `
                                <span
                                    class="ep-btn ep-btn-pill ep-buffer-toggle ${todayBufOn ? 'is-on' : 'is-off'}"
                                    data-action="buf-toggle"
                                    role="button" tabindex="0" aria-pressed="${todayBufOn}"
                                    aria-label="Include buffer in today's target"
                                >
                                    <span class="ep-toggle-track">
                                        <span
                                            class="ep-toggle-thumb"
                                            style="left:${todayBufOn ? '14px' : '2px'};"
                                        ></span>
                                    </span>
                                    Include buffer
                                </span>
                            `
                            : ''
                    }
                </div>
            </div>
        `;
    };
    let settingsKeyHandler = null;

    const closeSettingsModal = () => {
        document.getElementById('ep-settings-overlay')?.remove();
        if (settingsKeyHandler) {
            document.removeEventListener('keydown', settingsKeyHandler);
            settingsKeyHandler = null;
        }
    };

    const openSettingsModal = () => {
        closeSettingsModal();
        const T = getTheme();
        const v3Mode = isV3Timesheet();
        injectStyles(T);
        const overlay = document.createElement('div');
        overlay.id = 'ep-settings-overlay';
        overlay.className = 'ep-settings-overlay';
        overlay.innerHTML = `
            <form class="ep-settings-modal" id="ep-settings-form">
                <div class="ep-settings-hdr">
                    ${icon('settings',16,T.muted)}
                    <div class="ep-settings-title">Analyzer Settings</div>
                    <button type="button" class="ep-settings-close" id="ep-settings-close" aria-label="Close settings">×</button>
                </div>

                <div class="ep-settings-body">
                    <div class="ep-settings-field">
                        <label class="ep-settings-label" for="ep-setting-office-target">Office target</label>
                        <div class="ep-settings-input-wrap">
                            <input class="ep-settings-input" id="ep-setting-office-target" type="number" min="0" max="100" step="1" value="${offTarget}" required>
                            <span class="ep-settings-unit">%</span>
                        </div>
                        <div class="ep-settings-help">Percentage of rota hours that should be completed in the office.</div>
                    </div>

                    <div class="ep-settings-field">
                        <label class="ep-settings-label" for="ep-setting-break">Mandatory break</label>
                        <div class="ep-settings-input-wrap">
                            <input class="ep-settings-input" id="ep-setting-break" type="number" min="0" max="${MAX_MANDATORY_BREAK_MINUTES}" step="1" value="${mandatoryBreakMinutes}" required>
                            <span class="ep-settings-unit">minutes</span>
                        </div>
                        <div class="ep-settings-help">8h net work plus the mandatory break (30m by default). Off-clock gaps and entered breaks cover the requirement without adding it twice. Range 0–480m.</div>
                    </div>

                    <div class="ep-settings-field">
                        <label class="ep-settings-label" for="ep-setting-snowfall" style="display:flex;align-items:center;gap:8px;cursor:pointer;">
                            <input id="ep-setting-snowfall" type="checkbox" style="accent-color:#3b82f6;" ${ChristmasEffects?.isSnowfallEnabled()?'checked':''}>
                            Christmas effects
                        </label>
                        <div class="ep-settings-help">Seasonal snowfall across e-Days (default: December–February). Christmas tree on the expanded Time Tracking overview only, December 14–31. Respects reduced-motion preferences. Loaded module: ${ChristmasEffects?.build || 'Older or unavailable Christmas module'}.</div>
                    </div>
                    <div class="ep-settings-error" id="ep-settings-error" role="alert"></div>
                </div>

                <div class="ep-settings-actions">
                    <button type="button" class="ep-settings-btn" id="ep-settings-reset">Reset defaults</button>
                    <div class="ep-settings-actions-right">
                        <button type="button" class="ep-settings-btn" id="ep-settings-cancel">Cancel</button>
                        <button type="submit" class="ep-settings-btn primary">Save</button>
                    </div>
                </div>
            </form>
        `;
        document.body.appendChild(overlay);

        const form = overlay.querySelector('#ep-settings-form');
        const officeInput = overlay.querySelector('#ep-setting-office-target');
        const breakInput = overlay.querySelector('#ep-setting-break');
        const snowfallInput = overlay.querySelector('#ep-setting-snowfall');
        const errorEl = overlay.querySelector('#ep-settings-error');

        const showError = message => {
            errorEl.textContent = message;
            errorEl.style.display = 'block';
        };

        const applyAndClose = () => {
            closeSettingsModal();
            ChristmasEffects?.syncSnowfall();
            renderUI();
        };

        form.addEventListener('submit', e => {
            e.preventDefault();
            const nextOffTarget = Number(officeInput.value);
            const nextBreak = Number(breakInput.value);

            if (!Number.isFinite(nextOffTarget) || nextOffTarget < 0 || nextOffTarget > 100) {
                showError('Office target must be between 0 and 100%.');
                officeInput.focus();
                return;
            }

            if (!Number.isFinite(nextBreak) || nextBreak < 0 || nextBreak > MAX_MANDATORY_BREAK_MINUTES) {
                showError(`Mandatory break must be between 0 and ${MAX_MANDATORY_BREAK_MINUTES} minutes.`);
                breakInput.focus();
                return;
            }

            offTarget = nextOffTarget;
            mandatoryBreakMinutes = Math.round(nextBreak);
            localStorage.setItem(LS.OFF_TARGET, String(offTarget));
            localStorage.setItem(LS.MANDATORY_BREAK, String(mandatoryBreakMinutes));
            ChristmasEffects?.setSnowfallEnabled(snowfallInput.checked);
            applyAndClose();
        });

        overlay.querySelector('#ep-settings-reset').addEventListener('click', () => {
            localStorage.removeItem(LS.OFF_TARGET);
            localStorage.removeItem(LS.MANDATORY_BREAK);
            ChristmasEffects?.resetSnowfall();
            offTarget = DEFAULT_OFF_TARGET;
            mandatoryBreakMinutes = DEFAULT_MANDATORY_BREAK_MINUTES;
            applyAndClose();
        });

        overlay.querySelector('#ep-settings-close').addEventListener('click', closeSettingsModal);
        overlay.querySelector('#ep-settings-cancel').addEventListener('click', closeSettingsModal);
        overlay.addEventListener('click', e => {
            if (e.target === overlay) closeSettingsModal();
        });

        settingsKeyHandler = e => {
            if (e.key === 'Escape') closeSettingsModal();
        };
        document.addEventListener('keydown', settingsKeyHandler);

        officeInput.focus();
        officeInput.select();
    };

    /* ═══════════════════════════════════════════════════════════════
       INTERACTIONS
    ═══════════════════════════════════════════════════════════════ */

    // Preserve the live Today controls instead of tearing down the switch
    // on every tick or before its 200ms transition has finished.
    const setBufferToggleVisualState = (toggle, enabled) => {
        if (!toggle) return;
        toggle.classList.toggle('is-on', enabled);
        toggle.classList.toggle('is-off', !enabled);
        toggle.setAttribute('aria-pressed', String(enabled));
        const thumb = toggle.querySelector('.ep-toggle-thumb');
        const left = enabled ? '14px' : '2px';
        if (thumb && thumb.style.left !== left) thumb.style.left = left;
    };

    const commitAnalyzerMarkup = (container, markup) => {
        const previousToday = [...container.children]
            .find(el => el.classList.contains('ep-today-strip'));
        if (!previousToday) {
            container.innerHTML = markup;
            return;
        }
        const draft = document.createElement('template');
        draft.innerHTML = markup;
        const upcomingToday = [...draft.content.childNodes]
            .find(node => node.nodeType === 1 && node.classList.contains('ep-today-strip'));
        if (!upcomingToday) {
            container.replaceChildren(draft.content);
            return;
        }
        const previousActions = previousToday.querySelector('.ep-today-actions');
        const upcomingActions = upcomingToday.querySelector('.ep-today-actions');
        if (!previousActions || !upcomingActions) {
            container.replaceChildren(draft.content);
            return;
        }
        // Keep Today attached. Refresh only changing figures and labels.
        for (const selector of ['.ep-today-label', '.ep-today-centre']) {
            const previous = previousToday.querySelector(selector);
            const upcoming = upcomingToday.querySelector(selector);
            if (previous && upcoming && previous.outerHTML !== upcoming.outerHTML)
                previous.replaceWith(upcoming);
        }
        const liveToggle = previousActions.querySelector('.ep-buffer-toggle');
        const draftToggle = upcomingActions.querySelector('.ep-buffer-toggle');
        if (liveToggle && draftToggle) {
            setBufferToggleVisualState(liveToggle, draftToggle.classList.contains('is-on'));
        } else if (!!liveToggle !== !!draftToggle) {
            previousActions.replaceWith(upcomingActions);
        }
        // Other dashboard sections can update without detaching Today's toggle.
        const newNodes = [...draft.content.childNodes];
        for (const node of [...container.childNodes]) {
            if (node !== previousToday) node.remove();
        }
        let afterToday = false;
        for (const node of newNodes) {
            if (node === upcomingToday) {
                afterToday = true;
            } else if (afterToday) {
                container.appendChild(node);
            } else {
                container.insertBefore(node, previousToday);
            }
        }
    };
    const boundAnalyzerActions = new WeakSet();

    const bindInteractions = container => {
        container.querySelectorAll('[data-action]').forEach(el => {
            if (boundAnalyzerActions.has(el)) return;
            boundAnalyzerActions.add(el);
            if (el.matches('.ep-mini-buffer, .ep-buffer-toggle')) {
                el.addEventListener('keydown', e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        el.click();
                    }
                });
            }
            el.addEventListener('click', e => {
                e.preventDefault();
                const action = el.dataset.action;
                if (action === 'jump-today') {
                    jumpToToday();
                }
                if (action === 'jump-analyzer') {
                    jumpToAnalyzer();
                }
                if (action === 'nav-toggle') {
                    const target = getTimesheetNavState();
                    if (target === 'today') {
                        if (!isV3Timesheet()) timesheetNavForcedTarget = 'top';
                        jumpToToday();
                    } else {
                        if (!isV3Timesheet()) timesheetNavForcedTarget = 'today';
                        jumpToAnalyzer();
                    }
                    scheduleTimesheetNavUpdate();
                }
                if (action === 'mini-toggle') {
                    miniMode = !miniMode;
                    localStorage.setItem(LS.MINI_MODE, String(miniMode));
                    renderUI();
                    updateTimesheetNavButton();
                }
                if (action === 'settings-open') {
                    openSettingsModal();
                }
                if (action === 'theme-toggle') {
                    SiteTheme.setTheme(el.dataset.theme);
                    applySiteTheme();
                    ensureSiteThemeAction();
                    renderUI();
                }
                if (action === 'buf-toggle') {
                    const enabled = localStorage.getItem(LS.TODAY_BUF) !== 'true';
                    localStorage.setItem(LS.TODAY_BUF, String(enabled));
                    if (el.classList.contains('ep-buffer-toggle'))
                        setBufferToggleVisualState(el, enabled);
                    renderUI();
                }
                if (action === 'planner-toggle') {
                    localStorage.setItem(LS.PLANNER_OPEN, String(localStorage.getItem(LS.PLANNER_OPEN) !== 'true'));
                    renderUI();
                }
            });
        });
    };
    /* ═══════════════════════════════════════════════════════════════
       MAIN RENDER
    ═══════════════════════════════════════════════════════════════ */
    function renderMiniDashboard(T,summary){
        const ds=getDayStats(summary);
        const days=getDetailedDayData();
        const officeMinutes=days.reduce((v,d)=>v+((d.hasOffice&&(d.isPast||d.isToday))?d.officeMins:0),0);
        const officeTarget=ds.realRota*(offTarget/100);
        const officeRemaining=Math.max(0,Math.ceil(officeTarget-officeMinutes));
        const officePct=officeTarget>0?Math.round(officeMinutes/officeTarget*100):0;
        const monthPct=ds.realRota>0?Math.round(ds.progressPct):0;
        const today=getTodayInfo();
        const includeBuffer=localStorage.getItem(LS.TODAY_BUF)==='true';
        let todayValue='—',todayDetails='No Today entry in this month',todayProgress=renderTodayProgress(null,0,0,true),todayStandardDetails='',todayFullDetails='';
        if(today){
            const dailyTarget=today.targetMinutes;
            let target=dailyTarget;
            if(includeBuffer&&dailyTarget>0){
                target=Math.max(0,dailyTarget-ds.priorBufferMinutes);
                if(today.isHalfDay)target=Math.min(dailyTarget,target);
            }
            const grossTarget=target>0?target+today.breakMinutes:0;
            const remaining=Math.max(0,grossTarget-today.workedMinutes);
            const leaveAt=today.isRunning&&remaining>0?formatClock(new Date(Date.now()+remaining*60000)):null;
            const standard=getTodayStandardStatus(today);
            todayValue=`${fmt(today.workedMinutes)} / ${fmt(grossTarget)}`;
            todayDetails=dailyTarget===0?(today.absenceText||'Non-working day')
                :grossTarget===0&&includeBuffer&&remaining===0?'Covered by buffer'
                :remaining===0?(includeBuffer&&standard&&standard.remaining>0?'Buffer-adjusted target reached':'Day complete')
                :`${fmt(remaining)} left${leaveAt?` · leave at ${leaveAt}`:''}`;
            todayProgress=renderTodayProgress(today,grossTarget,remaining,true);
            // Keep the full explanation in the tooltip, but do not repeat
            // the leave-time line or truncate a long sentence in minimized mode.
            if(standard){
                todayFullDetails=standard.overtimeMinutes>0
                    ? `Overtime vs target +${fmt(standard.overtimeMinutes)} · standard ${fmt(standard.fullGrossTarget)}`
                    : standard.finishAt
                        ? `Standard finish ${standard.finishAt} · overtime after ${standard.finishAt}`
                        : `Standard daily target ${fmt(standard.fullGrossTarget)}`;
            }
            const breakCaption=getTodayBreakCaption(today);
            if(breakCaption) todayFullDetails+=(todayFullDetails?' · ':'')+breakCaption;
            todayStandardDetails=today.requiredBreakMinutes>0
                ? today.missingMandatoryBreakMinutes>0
                    ? `Break needed: ${fmt(today.missingMandatoryBreakMinutes)}`
                    : today.offClockGapMinutes>0
                        ? `Break covered · ${fmt(today.offClockGapMinutes)} gap`
                        : 'Break covered'
                : standard?.overtimeMinutes>0
                    ? `Overtime +${fmt(standard.overtimeMinutes)}`
                    : (standard?.finishAt ? `Overtime after ${standard.finishAt}` : '');
        }
        const buffer=ds.bufferMinutes;
        const bufferColor=buffer>0?'#22c55e':buffer<0?'#ef4444':T.text;
        const bufferHint=ds.flexibleRota
            ? (buffer>0?'Ahead of completed shifts':buffer<0?'Behind completed shifts':'On completed-shift target')
            : (buffer>0?'Ahead of schedule':buffer<0?'Behind schedule':'On schedule');
        return `
            <div class="ep-mini-grid${ds.flexibleRota ? ' ep-flexible-mini-grid' : ''}" aria-label="Compact timesheet summary">
                <div class="ep-mini-tile ep-mini-today">
                    <div class="ep-mini-heading">
                        <span class="ep-mini-label">Today</span>
                        ${today&&today.targetMinutes>0?`<span class="ep-mini-buffer ${includeBuffer?'is-on':''}" data-action="buf-toggle" role="button" tabindex="0" aria-pressed="${includeBuffer}" title="Include banked buffer in today's target">Buffer ${includeBuffer?'on':'off'}</span>`:''}
                    </div>
                    <div class="ep-mini-value">${todayValue}</div>
                    <div class="ep-mini-details" title="${todayDetails}">${todayDetails}</div>
                    ${todayStandardDetails ? `<div class="ep-mini-details ep-mini-standard" title="${todayFullDetails || todayStandardDetails}">${todayStandardDetails}</div>` : ''}
                    ${todayProgress}
                </div>
                ${ds.flexibleRota ? '' : `
                <div class="ep-mini-tile ep-mini-office">
                    <div class="ep-mini-heading"><span class="ep-mini-label">Office target · ${offTarget}%</span></div>
                    <div class="ep-mini-value" style="color:${officeTarget>0&&officeRemaining===0?'#22c55e':T.text}">${officeTarget>0?`${officePct}%`:'—'}</div>
                    <div class="ep-mini-details">${fmt(officeMinutes)} / ${fmt(officeTarget)}${officeTarget<=0?' · not set':officeRemaining>0?` · ${fmt(officeRemaining)} needed`:' · target met'}</div>
                    <div class="ep-mini-meter"><span style="width:${clamp(officePct,0,100)}%;background:#3b82f6"></span></div>
                </div>
                `}
                <div class="ep-mini-tile ep-mini-buffer-card">
                    <div class="ep-mini-heading"><span class="ep-mini-label">Buffer</span></div>
                    <div class="ep-mini-value" style="color:${bufferColor}">${fmt(buffer)}</div>
                    <div class="ep-mini-details">${bufferHint}</div>
                    <div class="ep-mini-meter"><span style="width:${buffer>0?100:buffer<0?50:0}%;background:${bufferColor}"></span></div>
                </div>
                <div class="ep-mini-tile ep-mini-month">
                    <div class="ep-mini-heading"><span class="ep-mini-label">Month progress</span></div>
                    <div class="ep-mini-value">${monthPct}%</div>
                    <div class="ep-mini-details">${fmt(summary.recorded)} / ${fmt(ds.realRota)} · ${fmt(ds.remainingMinutes)} left</div>
                    <div class="ep-mini-meter"><span style="width:${clamp(ds.progressPct,0,100).toFixed(1)}%;background:linear-gradient(90deg,#3b82f6,#a855f7)"></span></div>
                </div>
            </div>
        `;
    }

    // The original GIF bytes are embedded to avoid Tenor scripts, iframes and requests.
    const OFFICE_CELEBRATION_GIF_URL = 'https://media.tenor.com/harNA7X24MUAAAAj/congratulations.gif';
    const OFFICE_CELEBRATION_GIF_DATA_URI = 'data:image/gif;base64,' +
        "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";

    const initializeOfficeCelebrationGif = container => {
        const image = container.querySelector('.ep-office-celebration .ep-office-gif-image');
        if (!image || image.dataset.epGifBound === '1') return;
        image.dataset.epGifBound = '1';
        image.addEventListener('error', () => {
            image.hidden = true;
            const fallback = image.parentElement?.querySelector('.ep-office-gif-fallback');
            if (fallback) fallback.hidden = false;
        }, {once:true});
        image.src = OFFICE_CELEBRATION_GIF_DATA_URI;
    };

    // Vue 3 Analyzer controls are mounted only in the native Timesheet toolbar.
    const renderUI = () => {
        // Theme activation runs at boot and on mode changes. Repeating
        // DarkReader.enable/disable each tick rebuilt the active stylesheet.
        const T = document.getElementById(STYLE_ID) ? getTheme() : applySiteTheme();
        // Run on every fresh/month-switched Vue render. Class changes are
        // guarded, avoiding a mutation-observer feedback loop.
        markV3WeekendCards();
        // Mount the entire enhanced module directly UNDER the native
        // Timesheet toolbar, and before Vue's month navigator.
        const v3Header = isV3Timesheet() ? findV3TimesheetHeader() : null;
        if (isV3Timesheet() && !v3Header) return;
        const v3Body = v3Header ? findV3TimesheetBody(v3Header) : null;
        if (v3Header && !v3Body) return;
        const mainPanel = v3Body || document.getElementById('mainTimesheetPanel')
            || getTimesheetDays()[0]?.parentElement;
        if (!mainPanel) return;
        let container = document.getElementById('ep13');
        if (!container) {
            container = document.createElement('div');
            container.id = 'ep13';
        }
        // Seasonal layout owns only our injected Analyzer; the native
        // Timesheet header and remaining day cards keep their original place.
        // Set the mode before the seasonal layout hook, so minimizing restores
        // the original full-width overview immediately, without a second render.
        container.classList.toggle('ep-mini-mode', miniMode);
        const overviewMount = ChristmasEffects?.getOverviewMount?.(container) || container;
        container.classList.toggle('ep-v3-body-mounted',!!v3Body);
        overviewMount.classList.toggle('ep-v3-body-mounted',!!v3Body);
        if (overviewMount.parentElement !== mainPanel || overviewMount !== mainPanel.firstElementChild) {
            mainPanel.insertBefore(overviewMount,mainPanel.firstChild);
        }
        if (v3Body) alignV3Overview();
        // Keep a hydrated GIF/iframe intact across the 30-second Analyzer redraw.
        const existingOfficeGif = container.querySelector('.ep-office-celebration .ep-office-gif-shell');
        if (!isSummaryReady()) {
            container.innerHTML = '<div class="ep-v3-estimate" role="status">Loading Timesheet analytics…</div>';
            return;
        }
        const summary = getSummaryData();
        const estimateBanner = summary.estimated
            ? '<div class="ep-v3-estimate">Estimated from visible day cards — monthly rota, absences and difference may differ from eDays. Verify against the official monthly summary.</div>'
            : '';
        const {
            actMap,
            rawTotal
        } = getActivityData();
        const dateStr = new Date().toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        }).toUpperCase();
        const v3 = isV3Timesheet();
        if (miniMode) {
            container.classList.add('ep-mini-mode');
            container.innerHTML = estimateBanner + renderMiniDashboard(T, summary);
            bindInteractions(container);
            return;
        }
        container.classList.remove('ep-mini-mode');
        if (!summary.recorded && !rawTotal) {
            const ds = getDayStats(summary);
            const detailedDays = getDetailedDayData();
            const nextTheme = T.isDark ? 'light' : 'dark';
            let emptyMarkup = buildTodayStrip({T,ds}) + `
                <div class="ep-empty">
                    <div class="ep-empty-icon">
                        ${icon(
                            'calendar',
                            22,
                            T.muted
                        )}
                    </div>

                    <div class="ep-empty-title">
                        New month — no entries yet
                    </div>

                    <div class="ep-empty-sub">
                        Start logging time in eDays and the dashboard will populate automatically. The Office Planner is still available below.
                    </div>
                </div>
            `;
            if (!ds.flexibleRota) emptyMarkup += buildOfficePlannerPanel({
                T,
                ds,
                days: detailedDays
            });
            commitAnalyzerMarkup(container, emptyMarkup);
            bindInteractions(container);
            return;
        }
        const realRota = Math.max(0, summary.rota - summary.absences - summary.holidays);
        const days = getDetailedDayData();
        /*
         * FIX:
         * Exact Office minutes are authoritative.
         * They are read directly from the individual Office periods
         * and are not scaled by the raw/summary reconciliation factor.
         */
        const officeMins = days.reduce(
            (s, d) => (d.hasOffice && (d.isPast || d.isToday)) ? s + d.officeMins : s, 0);
        /*
         * FIX:
         * Reconcile all NON-OFFICE activity around the exact Office
         * value so Activity Breakdown always totals exactly the same
         * number of minutes as eDays "Time recorded".
         */
        const recordedMins = Math.round(summary.recorded);
        const remainingRecordedMins = Math.max(0, recordedMins - officeMins);
        const nonOfficeRaw = Object.entries(actMap).filter(
            ([name, mins]) => name !== 'Office' && mins > 0);
        const rawNonOfficeTotal = nonOfficeRaw.reduce(
            (s, [, mins]) => s + mins, 0);
        let nonOfficeActs = [];
        if (rawNonOfficeTotal > 0 && remainingRecordedMins > 0) {
            const scaled = nonOfficeRaw.map(
                (
                    [name, mins], index) => {
                    const exact = (mins / rawNonOfficeTotal) * remainingRecordedMins;
                    const adj = Math.floor(exact);
                    return {
                        name,
                        adj,
                        remainder: exact - adj,
                        index
                    };
                });
            /*
             * Largest-remainder distribution:
             * after flooring the scaled non-Office categories,
             * distribute any missing minute(s) to the categories
             * with the largest fractional remainder.
             */
            let leftover = remainingRecordedMins - scaled.reduce(
                (s, a) => s + a.adj, 0);
            [...scaled].sort(
                (a, b) => (b.remainder - a.remainder) || (a.index - b.index)).forEach(a => {
                if (leftover <= 0) {
                    return;
                }
                a.adj += 1;
                leftover -= 1;
            });
            nonOfficeActs = scaled.map(
                ({
                    name,
                    adj
                }) => ({
                    name,
                    adj
                }));
        } else if (remainingRecordedMins > 0) {
            /*
             * Safety fallback:
             * if eDays has recorded minutes but no identifiable
             * non-Office category, preserve the exact total as
             * "No Activity".
             */
            nonOfficeActs = [{
                name: 'No Activity',
                adj: remainingRecordedMins
            }];
        }
        const acts = [...(officeMins > 0 ? [{
            name: 'Office',
            adj: officeMins
        }] : []), ...nonOfficeActs].filter(a => a.adj > 0).sort(
            (a, b) => b.adj - a.adj);
        const totalActMins = acts.reduce(
            (s, a) => s + a.adj, 0);
        const targetMins = realRota * (offTarget / 100);
        const officePct = targetMins > 0 ? (officeMins / targetMins) * 100 : 0;
        const officeActPct = realRota > 0 ? (officeMins / realRota) * 100 : 0;
        const rotaPct = realRota > 0 ? (summary.recorded / realRota) * 100 : 0;
        const ds = getDayStats(summary);
        const offColor = getOffColor(officePct);
        const rotaColor = rotaPct >= 100 ? '#22c55e' : rotaPct >= 80 ? '#3b82f6' : '#f59e0b';
        const nextTheme = T.isDark ? 'light' : 'dark';
        let html = `<div class="ep-grid${ds.flexibleRota ? ' ep-flexible-grid' : ''}">`;
        /* Card 1 */
        const totalActPct = realRota > 0 ? (totalActMins / realRota) * 100 : 0;
        html += `<div class="ep-card">` + `<div class="ep-card-title">Activity Breakdown</div>`;
        acts.forEach(({
            name,
            adj
        }) => {
            const cfg = ACT_CFG[name] || FALLBACK_CFG;
            const pct = realRota > 0 ? (adj / realRota) * 100 : 0;
            html += `<div class="ep-act-row">` + `${iconBadge(cfg.icon,cfg.bg,26)}` + `<div class="ep-act-info">` + `<div class="ep-act-name">${name}</div>` + `<div class="ep-act-meta">${fmt(adj)} · ${pct.toFixed(0)}%</div>` + `<div class="ep-bar">` + `<div class="ep-bar-fill" style="width:${clamp(pct,0,100)}%;background:${cfg.grad};"></div>` + `</div>` + `</div>` + `</div>`;
        });
        html += `<div class="ep-divider"></div>` + `<div class="ep-total-row">` + `<span class="ep-total-label">Total logged</span>` + `<span class="ep-total-val">${fmt(totalActMins)} (${totalActPct.toFixed(0)}%)</span>` + `</div>` + `<div class="ep-bar">` + `<div class="ep-bar-fill" style="width:${clamp(totalActPct,0,100)}%;background:linear-gradient(90deg,#3b82f6,#a855f7);"></div>` + `</div>` + `</div>`;
        /* Card 2 */
        const offRemMins = Math.max(0, Math.ceil(targetMins - officeMins));
        const offRemDays = offRemMins > 0 ? round1(Math.ceil(offRemMins / HALF_DAY_MINUTES) / 2) : 0;
        const officeChipVal = fmtDaysAndTime(offRemMins);
        if (!ds.flexibleRota) html += `
            <div class="ep-card ep-ring-card">
                <div class="ep-card-title">
                    Office Target · ${offTarget}%
                </div>

                <div class="ep-ring-wrap">
                    ${ring({
                        r: 54,
                        pct: officePct,
                        color: offColor,
                        sw: 6,
                        trackColor: T.ringTrack
                    })}

                    <div class="ep-ring-center">
                        <span
                            class="ep-ring-pct"
                            style="color:${offColor}"
                        >
                            ${officePct.toFixed(0)}%
                        </span>

                        <span class="ep-ring-lbl">
                            of target
                        </span>
                    </div>
                </div>

                <div class="ep-stat-row">
                    <span class="ep-stat-k">
                        Actual
                    </span>

                    <span class="ep-stat-v">
                        ${officeActPct.toFixed(0)}% of rota
                    </span>
                </div>

                <div class="ep-stat-row">
                    <span class="ep-stat-k">
                        Logged
                    </span>

                    <span class="ep-stat-v">
                        ${fmt(officeMins)}
                    </span>
                </div>

                <div class="ep-stat-row">
                    <span class="ep-stat-k">
                        Target
                    </span>

                    <span class="ep-stat-v">
                        ${fmt(targetMins)}
                    </span>
                </div>

                ${
                    officePct < 100
                        ? `
                            <div class="ep-hint">
                                ${icon(
                                    'today',
                                    12,
                                    T.muted
                                )}

<span>
    ${officeChipVal} needed in office to hit ${offTarget}%
</span>
                            </div>
                        `
                        : `
                            <div
                                class="ep-hint"
                                style="color:#22c55e"
                            >
                                ${icon(
                                    'check',
                                    12,
                                    '#22c55e'
                                )}

                                <span>
                                    Office target met!
                                </span>
                            </div>
                        `
                }
            </div>
        `;
        /* Card 3 */
        html += `
            <div class="ep-card ep-ring-card">
                <div class="ep-card-title">
                    Time vs Rota
                </div>

                <div class="ep-ring-wrap">
                    ${ring({
                        r: 54,
                        pct: rotaPct,
                        color: rotaColor,
                        sw: 6,
                        trackColor: T.ringTrack
                    })}

                    <div class="ep-ring-center">
                        <span
                            class="ep-ring-pct"
                            style="color:${rotaColor}"
                        >
                            ${rotaPct.toFixed(0)}%
                        </span>

                        <span class="ep-ring-lbl">
                            rota
                        </span>
                    </div>
                </div>

                <div class="ep-stat-row">
                    <span class="ep-stat-k">
                        Recorded
                    </span>

                    <span class="ep-stat-v">
                        ${fmt(summary.recorded)}
                    </span>
                </div>

                <div class="ep-stat-row">
                    <span class="ep-stat-k">
                        Real Rota
                    </span>

                    <span class="ep-stat-v">
                        ${fmt(realRota)}
                    </span>
                </div>

                <div class="ep-stat-row">
                    <span class="ep-stat-k">
                        Absences
                    </span>

                    <span class="ep-stat-v">
                        ${fmt(summary.absences)}
                    </span>
                </div>

                <div class="ep-stat-row">
                    <span class="ep-stat-k">
                        Holidays
                    </span>

                    <span class="ep-stat-v">
                        ${fmt(summary.holidays)}
                    </span>
                </div>

                <div class="ep-stat-row">
                    <span class="ep-stat-k">
                        Days worked
                    </span>

                    <span class="ep-stat-v">
                        ${ds.workedDays}d
                    </span>
                </div>
            </div>
        `;
        /* v20.8 — three cards only, followed by a separately composed outlook row. */
        const cardsHtml = html + '</div>';
        const officeTargetReached = !ds.flexibleRota && targetMins > 0 && offRemMins === 0;
        const officeChipLbl = officeTargetReached ? 'Office Target Met'
            : offRemMins <= STANDARD_DAY_MINUTES ? 'Office Time Needed' : 'Office Days Needed';
        const wfhAvailableMins = Math.max(0, ds.remainingMinutes - offRemMins);
        const wfhChipVal = fmtDaysAndTime(wfhAvailableMins);
        const wfhChipLbl = wfhAvailableMins <= STANDARD_DAY_MINUTES
            ? 'WFH Time Available' : 'WFH Days Available';
        const bc = ds.bufferMinutes > 0 ? 'pos' : ds.bufferMinutes < 0 ? 'neg' : 'zer';
        const bi = ds.bufferMinutes > 0 ? 'trending_up'
            : ds.bufferMinutes < 0 ? 'trending_down' : 'trending_flat';
        const bCol = ds.bufferMinutes > 0 ? '#22c55e'
            : ds.bufferMinutes < 0 ? '#ef4444' : T.muted;

        const officeWidgets = ds.flexibleRota ? '' : `
                <div class="ep-outlook-kpi ${officeTargetReached ? 'ep-chip ep-office-celebration' : ''}"
                     title="${officeChipVal || '0h'} · ${officeChipLbl}">
                    ${officeTargetReached ? `
                        <div class="ep-office-celebration-head">${officeChipLbl}</div>
                        <div class="ep-office-gif-shell">
                            <img class="ep-office-gif-image" alt="Congratulations! Office target achieved" decoding="async">
                            <a class="ep-office-gif-fallback" hidden href="${OFFICE_CELEBRATION_GIF_URL}" target="_blank" rel="noopener noreferrer">🎉 Well done!</a>
                        </div>` : `
                        <strong class="ep-outlook-value ep-outlook-blue">${officeChipVal || '0h'}</strong>
                        <span class="ep-outlook-label">${officeChipLbl}</span>`}
                </div>
                <div class="ep-outlook-kpi" title="${wfhChipVal} · ${wfhChipLbl}">
                    <strong class="ep-outlook-value ep-outlook-orange">${wfhChipVal || '0h'}</strong>
                    <span class="ep-outlook-label">${wfhChipLbl}</span>
                </div>
        `;
        const outlookHtml = `
            <section class="ep-outlook-strip${ds.flexibleRota ? ' ep-flexible-outlook' : ''}" aria-label="Buffer and Outlook">
                <div class="ep-outlook-heading">
                    ${iconBadge('analytics','#1776cf',26)}
                    <span class="ep-outlook-heading-text">Buffer &amp;<span>Outlook</span></span>
                </div>
                <div class="ep-outlook-buffer ${bc}"
                     title="${ds.flexibleRota
                         ? 'Flexible rota: compare net logged time with an 8h net target per completed shift (4h for a documented half-day). Weekends count exactly like weekdays. Unworked dates are not presumed scheduled. Today is not debited while its shift is open and unfinished. This is not approved payroll overtime.'
                         : 'Net recorded hours versus net daily rota targets'}">
                    ${icon(bi,20,bCol)}
                    <strong class="ep-outlook-buffer-value">${fmt(ds.bufferMinutes)}</strong>
                    <span class="ep-outlook-buffer-caption">${ds.bufferMinutes > 0 ? 'ahead of' :
                        ds.bufferMinutes < 0 ? 'behind' : 'on'} ${ds.flexibleRota
                            ? 'completed-shift target' : 'scheduled daily target to date'}</span>
                </div>
                <div class="ep-outlook-kpi">
                    <strong class="ep-outlook-value">${ds.workableDays}</strong>
                    <span class="ep-outlook-label" title="${ds.flexibleRota
                         ? 'Contracted 8h-equivalent shifts for the month, from the official net rota'
                         : 'Eligible calendar workdays'}">${ds.flexibleRota ? 'Rota shifts' : 'Workable'}</span>
                </div>
                <div class="ep-outlook-kpi">
                    <strong class="ep-outlook-value ep-outlook-purple">${ds.daysLeft}</strong>
                    <span class="ep-outlook-label">Days left</span>
                </div>
                ${officeWidgets}
                <div class="ep-outlook-month"
                     title="${fmt(summary.recorded)} recorded of ${fmt(ds.realRota)} rota; ${fmt(ds.remainingMinutes)} remaining">
                    <div class="ep-outlook-month-head"><span>Month progress</span><strong>${ds.progressPct.toFixed(0)}%</strong></div>
                    <div class="ep-prog-track">
                        <div class="ep-prog-fill" style="width:${clamp(ds.progressPct,0,100).toFixed(1)}%"></div>
                    </div>
                </div>
            </section>
        `;
        html = buildTodayStrip({T, ds}) + outlookHtml + cardsHtml;
        if (!ds.flexibleRota) html += buildOfficePlannerPanel({
            T,
            ds,
            days
        });
        commitAnalyzerMarkup(container, estimateBanner + html);
        if (officeTargetReached) {
            const placeholder = container.querySelector('.ep-office-celebration .ep-office-gif-shell');
            if (existingOfficeGif && placeholder) {
                placeholder.replaceWith(existingOfficeGif);
            }
            initializeOfficeCelebrationGif(container);
        }
        bindInteractions(container);
    };
    /* ═══════════════════════════════════════════════════════════════
       UNIFIED TIMESHEET NAVIGATION
    ═══════════════════════════════════════════════════════════════ */
    const TIMESHEET_NAV_BUTTON_ID = 'ep-timesheet-nav';
    const TIMESHEET_SETTINGS_BUTTON_ID = 'ep-timesheet-settings';
    const TIMESHEET_MINIMIZE_BUTTON_ID = 'ep-timesheet-minimize';
    // Legacy navigation keeps a click override for month-end clamped scroll.
    // Vue 3 instead follows actual scroll geometry, so manual scrolling can
    // never be masked by a stale target selected on an earlier button click.
    let timesheetNavForcedTarget = null;
    let timesheetNavScrollParent = null;
    let timesheetNavObserver = null;
    let timesheetNavRaf = 0;

    const getTimesheetHeader = () => document.getElementById('timesheetMonthHeader');


    const enhanceTimesheetHeading = () => {
        const heading = getTimesheetHeader()?.querySelector('h2');
        if (!heading || heading.querySelector('.ep-enhanced-text')) return;
        const text = heading.textContent.replace(/\s+/g, ' ').trim();
        if (!/^time tracking$/i.test(text)) return;

        heading.textContent = 'Time Tracking ';
        const enhanced = document.createElement('span');
        enhanced.className = 'ep-enhanced-text';
        enhanced.textContent = 'Enhanced';
        heading.appendChild(enhanced);
    };

    const createTimesheetSettingsButton = () => {
        const button = document.createElement('c3-button');
        button.id = TIMESHEET_SETTINGS_BUTTON_ID;
        button.className = 'disallow-impersonation-action';
        button.setAttribute('icon', 'settings');
        button.setAttribute('title', 'Analyzer settings');
        button.setAttribute('aria-label', 'Analyzer settings');
        button.addEventListener('click', event => {
            event.preventDefault();
            openSettingsModal();
        });
        return button;
    };

    const createTimesheetMinimizeButton = () => {
        const button = document.createElement('c3-button');
        button.id = TIMESHEET_MINIMIZE_BUTTON_ID;
        button.className = 'disallow-impersonation-action';
        // eDays custom buttons capture text at insertion time.
        button.textContent = miniMode ? 'Expand' : 'Minimize';
        button.dataset.epMiniState = miniMode ? 'mini' : 'full';
        button.setAttribute('title', miniMode ? 'Show full Analyzer dashboard' : 'Show compact Analyzer summary');
        button.setAttribute('aria-label', miniMode ? 'Expand Analyzer dashboard' : 'Minimize Analyzer dashboard');
        button.addEventListener('click', event => {
            event.preventDefault();
            miniMode = !miniMode;
            localStorage.setItem(LS.MINI_MODE, String(miniMode));
            renderUI();
            ensureTimesheetNavButton();
        });
        return button;
    };

    const ensureTimesheetMinimizeButton = settingsButton => {
        let button = document.getElementById(TIMESHEET_MINIMIZE_BUTTON_ID);
        const wantedState = miniMode ? 'mini' : 'full';
        if (!button || button.tagName.toLowerCase() !== 'c3-button' || button.dataset.epMiniState !== wantedState) {
            const replacement = createTimesheetMinimizeButton();
            if (button) button.replaceWith(replacement);
            button = replacement;
        }
        if (settingsButton.nextElementSibling !== button) {
            settingsButton.insertAdjacentElement('afterend', button);
        }
    };

    const ensureTimesheetSettingsButton = navButton => {
        if (!navButton) return;
        let settingsButton = document.getElementById(TIMESHEET_SETTINGS_BUTTON_ID);
        if (!settingsButton || settingsButton.tagName.toLowerCase() !== 'c3-button') {
            settingsButton?.remove();
            settingsButton = createTimesheetSettingsButton();
        }
        if (navButton.nextElementSibling !== settingsButton) {
            navButton.insertAdjacentElement('afterend', settingsButton);
        }
        ensureTimesheetMinimizeButton(settingsButton);
    };


    const getSubmitMonthButton = () => {
        const header = getTimesheetHeader();
        if (!header) return null;
        const buttons = [...header.querySelectorAll('.button_container c3-button')];
        return buttons.find(button => button.textContent.trim() === 'Submit month')
            || header.querySelector('.button_container c3-button[accesskey="s"]');
    };

    const getTodayRow = () => getTimesheetDays().find(isTodayDay) || null;

    const getScrollMetrics = (element, scrollParent = getScrollParent(element)) => {
        if (scrollParent === window) {
            return {
                scrollParent,
                current: window.scrollY,
                target: element.getBoundingClientRect().top + window.scrollY
            };
        }
        return {
            scrollParent,
            current: scrollParent.scrollTop,
            target: element.getBoundingClientRect().top
                - scrollParent.getBoundingClientRect().top - scrollParent.clientTop
                + scrollParent.scrollTop
        };
    };

    const getTimesheetNavState = () => {
        if (isV3Timesheet()) {
            const home = getV3Home();
            if (!home) return 'today';
            const homeRoot = getScrollParent(home);
            const day = getTodayRow() || getTimesheetDays()[0];
            const dayRoot = day && getScrollParent(day);
            // Handle an independently scrolling day list as well as a shared body.
            if (dayRoot && dayRoot !== homeRoot) {
                const current = dayRoot === window ? window.scrollY : dayRoot.scrollTop;
                if (current > 8) return 'top';
            }
            const metrics = getScrollMetrics(home,homeRoot);
            return metrics.current > Math.max(0,metrics.target-getV3ScrollOffset(homeRoot))+8
                ? 'top' : 'today';
        }
        if (timesheetNavForcedTarget) return timesheetNavForcedTarget;
        const todayRow = getTodayRow();
        if (!todayRow) return 'today';
        const metrics = getScrollMetrics(todayRow);
        const home = document.getElementById('ep13');
        const homeMetrics = home ? getScrollMetrics(home) : null;
        const sameScrollRoot = homeMetrics && homeMetrics.scrollParent === metrics.scrollParent;
        const homeScroll = sameScrollRoot ? Math.max(0, homeMetrics.target - 75) : 0;
        if (sameScrollRoot && metrics.current <= homeScroll + 8) return 'today';
        const visibleTop = metrics.scrollParent === window ? 0 : metrics.scrollParent.getBoundingClientRect().top;
        const visibleBottom = metrics.scrollParent === window ? window.innerHeight : metrics.scrollParent.getBoundingClientRect().bottom;
        const todayRect = todayRow.getBoundingClientRect();
        const visiblyReached = todayRect.top < visibleBottom - 48 && todayRect.bottom > visibleTop + 48;
        return visiblyReached || metrics.current >= Math.max(0, metrics.target - 100)
            ? 'top' : 'today';
    };

    const getTimesheetNavLabel = target => target === 'today'
        ? '↓ To today'
        : '↑ To home';

    // Use the same <svg class="v3-icon"> container and 20px sizing as eDays.
    // Glyphs use the Analyzer's material-style SVG paths.
    const setV3ActionIcon = (button, name) => {
        if (!button) return;
        let svg = button.querySelector('svg.v3-icon');
        if (!svg) {
            svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            svg.classList.add('v3-icon');
            button.insertBefore(svg, button.querySelector('.label'));
        }
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        svg.setAttribute('fill', 'currentColor');
        svg.style.height = '20px';
        svg.style.width = '20px';
        svg.style.verticalAlign = 'middle';
        if (svg.dataset.epGlyph === name) return;
        const glyphHost = document.createElement('span');
        glyphHost.innerHTML = ICONS[name] || '';
        const glyph = glyphHost.querySelector('svg');
        if (glyph) svg.replaceChildren(...[...glyph.children].map(child => child.cloneNode(true)));
        svg.dataset.epGlyph = name;
    };
    const enhanceV3TimesheetHeading = (result = findV3TimesheetHeader()) => {
        const container = result?.title;
        if (!container) return;
        // Match the exact typography of Vue's native Timesheet <span>.
        // eDays uses hashed CSS-module class names which change on updates.
        const nativeTitle = [...container.children].find(el =>
            el.matches?.('span[class*="_title_"]') && !el.classList.contains('ep-enhanced-text'));
        if (!nativeTitle) return;
        let enhanced = container.querySelector('.ep-enhanced-text');
        if (!enhanced) {
            enhanced = document.createElement('span');
            enhanced.textContent = 'Enhanced';
            container.appendChild(enhanced);
        }
        const nativeClass = nativeTitle.getAttribute('class') || '';
        const expectedClass = (nativeClass + ' ep-enhanced-text').trim();
        if (enhanced.className !== expectedClass)
            enhanced.className = expectedClass;
    };

    const configureTimesheetNavButton = (button, target) => {
        const description = target === 'today'
            ? 'Jump to today in the current timesheet'
            : 'Back to the top of the timesheet';

        button.dataset.epTarget = target;
        button.setAttribute('title', description);
        button.setAttribute('aria-label', description);
    };

    const createTimesheetNavButton = target => {
        const button = document.createElement('c3-button');
        button.id = TIMESHEET_NAV_BUTTON_ID;
        button.className = 'disallow-impersonation-action';

        // eDays' c3-button initializes its visible content when connected.
        // Give it the label first, then attach it to the document.
        button.textContent = getTimesheetNavLabel(target);
        configureTimesheetNavButton(button, target);

        button.addEventListener('click', event => {
            event.preventDefault();
            if (button.dataset.epTarget === 'today') {
                timesheetNavForcedTarget = 'top';
                jumpToToday();
            } else {
                timesheetNavForcedTarget = 'today';
                jumpToAnalyzer();
            }
            // Update the native c3-button immediately, not only when a scroll
            // event fires; at month-end the scroll may be clamped to its limit.
            updateTimesheetNavButton();
        });

        return button;
    };

    const updateTimesheetNavButton = () => {
        // The sticky header can remain on screen after the Analyzer scrolls
        // away. Hide Minimize/Expand there; keep the navigation action usable.
        // Reuse the v3 geometry-based state rather than estimating scrollY.
        const minimizeShell = document.getElementById('ep-v3-header-minimize-shell');
        if (minimizeShell) {
            const hideMinimize = getTimesheetNavState() !== 'today';
            const wantedDisplay = hideMinimize ? 'none' : '';
            if (minimizeShell.style.display !== wantedDisplay)
                minimizeShell.style.display = wantedDisplay;
        }
        const target = isV3Timesheet() || getTodayRow() ? getTimesheetNavState() : 'today';
        const v3Button = document.getElementById('ep-v3-submit-nav');
        if (v3Button) {
            const label = getTimesheetNavLabel(target).replace(/^[↑↓]\s*/, '');
            setV3ActionIcon(v3Button, target === 'today' ? 'arrow_down' : 'arrow_up');
            const description = target === 'today'
                ? 'Jump to today in the Timesheet'
                : 'Back to the Analyzer dashboard';
            if (v3Button.dataset.epTarget !== target) v3Button.dataset.epTarget = target;
            const labelNode = v3Button.querySelector('.label');
            if (labelNode && labelNode.textContent !== label) labelNode.textContent = label;
            if (v3Button.title !== description) v3Button.title = description;
            if (v3Button.getAttribute('aria-label') !== description)
                v3Button.setAttribute('aria-label', description);
            return;
        }
        const button = document.getElementById(TIMESHEET_NAV_BUTTON_ID);
        if (!button) return;

        // Never rewrite text on an already-connected c3-button. Recreate it only
        // when the target actually changes, with its new label set before insertion.
        if (button.dataset.epTarget !== target) {
            button.replaceWith(createTimesheetNavButton(target));
            return;
        }

        configureTimesheetNavButton(button, target);
    };

    const scheduleTimesheetNavUpdate = () => {
        if (timesheetNavRaf) return;
        timesheetNavRaf = requestAnimationFrame(() => {
            timesheetNavRaf = 0;
            updateTimesheetNavButton();
        });
    };

    const bindTimesheetNavScroll = () => {
        const target = getTodayRow() || document.getElementById('ep13') || document.getElementById('mainTimesheetPanel');
        const nextScrollParent = target ? getScrollParent(target) : window;
        if (nextScrollParent === timesheetNavScrollParent) return;

        if (timesheetNavScrollParent) {
            timesheetNavScrollParent.removeEventListener('scroll', scheduleTimesheetNavUpdate);
        }

        timesheetNavScrollParent = nextScrollParent;
        timesheetNavScrollParent.addEventListener('scroll', scheduleTimesheetNavUpdate, { passive: true });
    };

    // Locate the real rendered native Vue titlebar; <v3-timesheet> is gone.
    const findV3SubmitMonthButton = () => {
        const header = findV3TimesheetHeader();
        if (!header) return null;
        return [...header.actions.querySelectorAll('button')].find(button => {
            if (button.closest('.ep-timesheet-action')) return false;
            return /^submit\s+month$/i.test((button.querySelector('.label')?.textContent || button.textContent || '').replace(/\s+/g,' ').trim());
        }) || null;
    };
    let v3MonthLabel = null;
    let pendingV3TodayScroll = false;
    const ensureV3SiteSettingsButton = () => {
        const themeHost = document.getElementById('ep-site-theme-action');
        if (!themeHost) return;
        const id = 'ep-v3-site-settings';
        let host = document.getElementById(id);
        if (!host || !host.querySelector('button')) {
            host?.remove();
            host = themeHost.cloneNode(true);
            host.id = id;
            host.removeAttribute('data-ep-theme');
            const button = host.querySelector('button');
            if (!button) return;
            button.id = 'ep-v3-site-settings-button';
            button.type = 'button';
            button.removeAttribute('disabled');
            button.setAttribute('title', 'Analyzer settings');
            button.setAttribute('aria-label', 'Analyzer settings');
            const label = host.querySelector('.label');
            if (label) label.textContent = 'Settings';
            const svg = host.querySelector('svg');
            if (svg) {
                const symbol = document.createElement('span');
                symbol.innerHTML = ICONS.settings;
                svg.innerHTML = symbol.querySelector('svg')?.innerHTML || '';
                svg.setAttribute('viewBox', '0 0 24 24');
                svg.setAttribute('fill', 'currentColor');
                svg.removeAttribute('data-ep-theme-icon');
            }
            button.addEventListener('click', event => {
                event.preventDefault();
                event.stopPropagation();
                openSettingsModal();
            });
        }
        if (themeHost.nextElementSibling !== host)
            themeHost.insertAdjacentElement('afterend', host);
    };

    const NAV_PRIMARY_STYLE_ID = 'ep-v3-nav-primary-styles';
    const ensureV3NavPrimaryStyles = () => {
        if (document.getElementById(NAV_PRIMARY_STYLE_ID)) return;
        const style = document.createElement('style');
        style.id = NAV_PRIMARY_STYLE_ID;
        // The native button can mount before Vue's scoped template is ready.
        // This stylesheet must outlive DarkReader's removable style nodes.
        style.textContent = `
            #ep-v3-submit-nav-shell #ep-v3-submit-nav.v3-button-container{
                background:#1776cf!important;
                background-color:#1776cf!important;
                border:1px solid #1264aa!important;
                color:#fff!important;
                font-weight:700!important;
            }
            #ep-v3-submit-nav-shell #ep-v3-submit-nav.v3-button-container .label,
            #ep-v3-submit-nav-shell #ep-v3-submit-nav.v3-button-container .v3-icon,
            #ep-v3-submit-nav-shell #ep-v3-submit-nav.v3-button-container .v3-icon path{
                color:#fff!important;
                fill:#fff!important;
            }
            #ep-v3-submit-nav-shell #ep-v3-submit-nav.v3-button-container:hover{
                background:#1261a9!important;
                background-color:#1261a9!important;
                border-color:#0f528d!important;
            }
        `;
        document.head.appendChild(style);
    };
    const ensureV3Toolbar = () => {
        if (!isV3Timesheet()) return;
        ensureV3NavPrimaryStyles();
        document.getElementById('ep-v3-toolbar')?.remove();
        document.querySelectorAll('#ep-timesheet-nav,#ep-timesheet-settings,#ep-timesheet-minimize,#ep-v3-nav,#ep-v3-settings,#ep-v3-minimize')
            .forEach(button=>button.remove());
        const header = findV3TimesheetHeader();
        if (!header) return;
        // The page-level theme control may hydrate after the Timesheet.
        // Re-run on DOM mutations; the guard prevents re-insertion loops.
        ensureSiteThemeAction();
        ensureV3SiteSettingsButton();
        document.getElementById('ep-v3-header-settings-shell')?.remove();
        enhanceV3TimesheetHeading(header);
        const submit = findV3SubmitMonthButton();
        const nativeButtons = [...header.actions.querySelectorAll('button')]
            .filter(button => !button.closest('.ep-timesheet-action'));
        const buttonLabel = button => (button.querySelector('.label')?.textContent || button.textContent || '')
            .replace(/\s+/g, ' ').trim();
        const saveMonth = nativeButtons.find(button => /^save\s+month$/i.test(buttonLabel(button)));
        const auditLog = nativeButtons.find(button => /^audit\s+log$/i.test(buttonLabel(button)));
        const shellOf = button => button?.closest('.v3-button') || button;
        const submitShell = shellOf(submit);
        const auditShell = shellOf(auditLog);
        // Reposition the ORIGINAL native action, preserving Vue event handlers.
        if (submitShell && auditShell && submitShell !== auditShell &&
            submitShell.parentElement === auditShell.parentElement &&
            submitShell.nextElementSibling !== auditShell) {
            auditShell.insertAdjacentElement('beforebegin', submitShell);
        }
        // Ensure Save month is the final original native action, then append
        // To today/To home immediately to its right. Never recreate or click
        // the Vue-owned Save button; only reposition its existing wrapper.
        const saveShell = shellOf(saveMonth);
        if (saveShell && saveShell.parentElement === header.actions) {
            const nativeShells = nativeButtons.map(shellOf)
                .filter((shell, index, all) => shell && all.indexOf(shell) === index
                    && shell.parentElement === header.actions);
            const lastNativeShell = nativeShells[nativeShells.length - 1];
            if (lastNativeShell && lastNativeShell !== saveShell)
                lastNativeShell.insertAdjacentElement('afterend', saveShell);
        }
        const referenceButton = saveMonth || submit || nativeButtons[nativeButtons.length - 1];
        const placementButton = auditLog || submit || saveMonth || nativeButtons[nativeButtons.length - 1];
        if (!placementButton) return;
        const monthText = header.view.querySelector('[class*="_header-label_"]')?.textContent?.trim() || null;
        if (monthText && v3MonthLabel && monthText !== v3MonthLabel) timesheetNavForcedTarget = null;
        if (monthText) v3MonthLabel = monthText;
        let anchor = placementButton.closest('.v3-button') || placementButton;
        const referenceShell = referenceButton?.closest('.v3-button.ECL3');
        const action = (id, label, title, glyph, handler) => {
            let shell = document.getElementById(id + '-shell');
            if (!shell) {
                // Cloning eDays' Save month keeps the native data-v-*
                // scope attributes, dimensions, spacing and font styling.
                // Copy Submit month for the blue primary navigation control;
                // other custom controls retain Save month's secondary style.
                shell = (id === 'ep-v3-submit-nav' ? submitShell : referenceShell)
                    ?.cloneNode(true) || document.createElement('div');
                shell.id = id + '-shell';
                shell.className = 'v3-button ECL3 ep-timesheet-action';
                if (!shell.querySelector('.v3-button-margin-box')) {
                    shell.innerHTML = '<div class="v3-button-margin-box"><button type="button" target="" class="v3-button-container secondary icon-left"><svg class="v3-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"></svg><span class="label"></span></button></div>';
                }
                const button = shell.querySelector('button');
                if (button) {
                    button.id = id;
                    button.type = 'button';
                    button.className = id === 'ep-v3-submit-nav'
                        ? 'v3-button-container primary icon-left'
                        : 'v3-button-container secondary icon-left';
                    button.removeAttribute('disabled');
                    button.removeAttribute('aria-disabled');
                    button.setAttribute('target', '');
                    button.addEventListener('click', event => {
                        event.preventDefault();
                        event.stopPropagation();
                        handler(button);
                    });
                }
            }
            const button = shell.querySelector('button');
            // Native scoped attributes may be missing on a fallback shell
            // created before Save/Submit month hydrated.
            const native = id === 'ep-v3-submit-nav'
                ? (submitShell || referenceShell) : referenceShell;
            const inheritScope = (to, from) => {
                if (!to || !from) return;
                for (const attr of from.attributes) {
                    if (attr.name.startsWith('data-v-') && !to.hasAttribute(attr.name))
                        to.setAttribute(attr.name, attr.value);
                }
            };
            inheritScope(shell, native);
            inheritScope(shell.querySelector('.v3-button-margin-box'),
                native?.querySelector('.v3-button-margin-box'));
            inheritScope(button, native?.querySelector('button'));
            inheritScope(button?.querySelector('svg'), native?.querySelector('svg'));
            inheritScope(button?.querySelector('.label'), native?.querySelector('.label'));
            const text = button?.querySelector('.label');
            if (text && text.textContent !== label) text.textContent = label;
            if (button && button.title !== title) button.title = title;
            if (button && button.getAttribute('aria-label') !== title)
                button.setAttribute('aria-label', title);
            setV3ActionIcon(button, glyph);
            if (anchor.nextElementSibling !== shell)
                anchor.insertAdjacentElement('afterend', shell);
            anchor = shell;
            return button;
        };
        // Minimize/Expand stays in the toolbar while viewing the Analyzer.
        action('ep-v3-header-minimize', miniMode ? 'Expand' : 'Minimize',
            miniMode ? 'Expand Analyzer' : 'Minimize Analyzer',
            miniMode ? 'chevron_down' : 'chevron_up', () => {
            miniMode=!miniMode;
            localStorage.setItem(LS.MINI_MODE,String(miniMode));
            renderUI();ensureV3Toolbar();
        });
        // The blue navigation action belongs immediately after Save month,
        // at the far right of the Timesheet action row.
        if (saveShell?.isConnected) anchor = saveShell;
        const target=getTimesheetNavState();
        action('ep-v3-submit-nav', getTimesheetNavLabel(target).replace(/^[↑↓]\s*/, ''),
            target === 'today' ? 'Jump to today' : 'Back to Analyzer',
            target === 'today' ? 'arrow_down' : 'arrow_up', btn => {
            if (getTimesheetNavState() === 'top') {
                jumpToAnalyzer();scheduleTimesheetNavUpdate();return;
            }
            if (!getTodayRow()) {
                const nativeToday=[...header.view.querySelectorAll('[class*="_today-button_"] button')]
                    .find(b=>(b.querySelector('.label')?.textContent||b.textContent||'').trim()==='Today'&&!b.disabled&&!b.classList.contains('disabled'));
                if (nativeToday){pendingV3TodayScroll=true;nativeToday.click();}
                return;
            }
            // Use the current physical scroll position, not a button label
            // that may have missed a scroll event between renders.
            if (getTimesheetNavState() === 'today') jumpToToday();
            else jumpToAnalyzer();
            scheduleTimesheetNavUpdate();
        });
        updateTimesheetNavButton();bindTimesheetNavScroll();
        if(pendingV3TodayScroll&&getTodayRow()){
            pendingV3TodayScroll=false;
            requestAnimationFrame(()=>{jumpToToday();scheduleTimesheetNavUpdate();});
        }
    };
    const ensureTimesheetNavButton = () => {
        if (isV3Timesheet()) { ensureV3Toolbar(); return; }
        const submitButton = getSubmitMonthButton();
        if (!submitButton) { ensureV3Toolbar(); return; }

        let button = document.getElementById(TIMESHEET_NAV_BUTTON_ID);
        if (!button || button.tagName.toLowerCase() !== 'c3-button') {
            button?.remove();
            button = createTimesheetNavButton(getTimesheetNavState());
        }

        if (submitButton.nextElementSibling !== button) {
            submitButton.insertAdjacentElement('afterend', button);
        }

        enhanceTimesheetHeading();
        ensureTimesheetSettingsButton(button);
        bindTimesheetNavScroll();
        updateTimesheetNavButton();
    };

    const initTimesheetNavigation = () => {
        ensureTimesheetNavButton();

        if (!timesheetNavObserver) {
            timesheetNavObserver = new MutationObserver(() => {
                ensureTimesheetNavButton();
            });
            timesheetNavObserver.observe(document.body, {
                childList: true,
                subtree: true
            });
            // The redesigned Timesheet can scroll on window OR within a
            // nested element. Capturing scroll on document covers both.
            document.addEventListener('scroll', scheduleTimesheetNavUpdate,
                { capture: true, passive: true });
            window.addEventListener('scroll', scheduleTimesheetNavUpdate,
                { passive: true });
            window.addEventListener('resize', () => {
                alignV3Overview();bindTimesheetNavScroll();scheduleTimesheetNavUpdate();
            }, { passive: true });
            // A user-initiated scroll should also release the older
            // Timesheet's click-only override (without affecting the
            // programmatic smooth-scroll animation).
            const releaseLegacyNavOverride = () => {
                if (!isV3Timesheet() && timesheetNavForcedTarget) {
                    timesheetNavForcedTarget = null;
                    scheduleTimesheetNavUpdate();
                }
            };
            document.addEventListener('wheel', releaseLegacyNavOverride,
                { capture: true, passive: true });
            document.addEventListener('touchstart', releaseLegacyNavOverride,
                { capture: true, passive: true });
            document.addEventListener('keydown', event => {
                if (['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' ']
                    .includes(event.key)) releaseLegacyNavOverride();
            }, true);
        }
    };
    /* ═══════════════════════════════════════════════════════════════
       BOOT
    ═══════════════════════════════════════════════════════════════ */
    const boot = () => {
        // @run-at document-start is required for the anti-flash bootstrap. Defer
        // the normal application boot until eDays has created head and body.
        if (!document.head || !document.body) {
            requestAnimationFrame(boot);
            return;
        }

        initSiteEnhancements();
        ChristmasEffects?.init();
        const tick = setInterval(
            () => {
                if ((document.querySelector('.tt_day_container') && document.querySelector('.desktop_summary'))
                    || document.querySelector('[id^="timesheet-day-"]')) {
                    clearInterval(tick);
                    renderUI();
                    initTimesheetNavigation();
                    let debounce = null;
                    const requestRender = () => {
                        clearTimeout(debounce);
                        debounce = setTimeout(renderUI, 600);
                    };
                    const observer = new MutationObserver(mutations => {
                        const ep = document.getElementById('ep13');
                        if (mutations.every(m => ep && (ep.contains(m.target) || ep === m.target))) {
                            return;
                        }
                        requestRender();
                    });
                    const panel = document.getElementById('mainTimesheetPanel')
                        || document.getElementById('main_content_wrapper')
                        || getTimesheetDays()[0]?.parentElement;
                    if (panel) {
                        observer.observe(panel, {
                            childList: true,
                            subtree: true,
                            characterData: true
                        });
                        // Vue updates controlled input properties without always
                        // changing DOM attributes or text nodes.
                        panel.addEventListener('input', requestRender, true);
                        panel.addEventListener('change', requestRender, true);
                    }
                    setInterval(renderUI, 30000);
                }
            }, 800);
    };
    boot();
})();
