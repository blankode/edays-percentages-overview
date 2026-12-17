<div align="center">

<br/>

```
  ███████╗██████╗  █████╗ ██╗   ██╗███████╗
  ██╔════╝██╔══██╗██╔══██╗╚██╗ ██╔╝██╔════╝
  █████╗  ██║  ██║███████║ ╚████╔╝ ███████╗
  ██╔══╝  ██║  ██║██╔══██║  ╚██╔╝  ╚════██║
  ███████╗██████╔╝██║  ██║   ██║   ███████║
  ╚══════╝╚═════╝ ╚═╝  ╚═╝   ╚═╝   ╚══════╝
```

# eDays Analyzer Pro

**A compact, live eDays timesheet dashboard for tracking today's working time, finish estimates, mandatory breaks, office attendance, buffer, rota progress, and office planning — with an integrated toolbar, minimized view, and dark mode.**

[![Version](https://img.shields.io/badge/version-31.6-6366f1?style=flat-square&labelColor=0f0f0f)](https://github.com/blankode/edays-percentages-overview)
[![Platform](https://img.shields.io/badge/platform-Tampermonkey-f59e0b?style=flat-square&labelColor=0f0f0f)](https://www.tampermonkey.net/)
[![License](https://img.shields.io/badge/license-MIT-22c55e?style=flat-square&labelColor=0f0f0f)](LICENSE)
[![Site](https://img.shields.io/badge/works%20on-e--days.com-3b82f6?style=flat-square&labelColor=0f0f0f)](https://e-days.com)

<br/>

</div>

---

## ✦ What It Does

eDays has no built-in way to track your office attendance percentage, buffer time, or remaining workdays at a glance. This script adds a live, compact dashboard directly under the native Timesheet toolbar. The expanded view starts with **Today**, followed by an inline **Buffer & Outlook** KPI strip, three analytics cards and **Office Planner**. All metrics update automatically as you edit entries.

<br/>

## ◈ Dashboard Layout

The UI follows the approved light-mode mockup while preserving dark-mode support. In **v30.0**, only the expanded Today progress bar has a comet-like animated blue/cyan fill: flowing highlights travel toward a softly glowing leading tip that stays at the actual percentage. Completed days remain green, 0% is quiet, and `prefers-reduced-motion` users see a static effect. **The existing eDays Timesheet title/icon, Settings and Minimize buttons are not duplicated inside the Analyzer.** Today is the first full-width live status row with a thin blue progress bar, normal finish/overtime details, break coverage and the Include buffer toggle. The next row is the horizontal **Buffer & Outlook** KPI strip: buffer, workable days, days left, office time needed, available WFH time and monthly progress. On narrower screens the strip wraps into balanced rows without clipping the values.

### Expanded view — three equally sized cards

### 1 · Activity Breakdown
Breaks down your logged time by activity type — Office, Mobile Working, Business Travel — as both hours and percentage of your real rota. Includes a progress bar per activity and a total logged line with completion percentage.

### 2 · Office Target
Tracks your office attendance against a configurable target (default **60%**). Displays a ring gauge showing how close you are, how many hours you've logged in-office, what the target is in hours, and how much more you need to hit it.

### 3 · Time vs Rota
Shows recorded hours against your real rota (gross rota minus absences and public holidays). Ring gauge, raw numbers, and a breakdown of absences, holidays, and days worked.

<br/>

## ⤢ Compact Dashboard

On the previous eDays layout, the native **Minimize** button remains next to **Analyzer Settings** in the Time Tracking header. On the new Vue 3 layout, **the full Analyzer panel sits inside the scrolling Timesheet body**, before the month selector and day entries, separate from the native sticky toolbar. Both expanded and minimized modes align to the native day-card edges without double padding. To today / To home follows the actual scroll position, including nested scrolling. **To today / To home**, **Settings**, and **Minimize / Expand** are placed after **Submit month** in the native right-side Timesheet action row, without duplicate controls in the Analyzer itself. The Theme switch remains beside eDays' Book time off action; controls are restored after Vue re-renders. Click it to replace the expanded analytics cards and Office Planner with a low-profile four-metric view:

- **Today** — time worked against today's effective target, time remaining, optional leave-at estimate, and a compact **Include buffer** switch.
- **Office Target** — percentage of the configured office target achieved, logged office time, and time still needed.
- **Buffer** — current surplus or deficit relative to the scheduled daily target.
- **Month Progress** — recorded hours against real rota, completion percentage, and remaining hours.

**Today (Vue 3 and legacy):** aim for **8h net work**, plus the **mandatory 30-minute break** (configurable 0–480m) only if it has not already been covered. Before any break, a 09:00 clock-in projects 17:30. A 09:00–13:00 session followed by a **13:00–15:00 clock-out gap** covers the mandatory break; after clocking in at 15:00 the user has 4h to work, so the standard finish moves to **19:00**, not 19:30. Other gaps, even 4h, count toward break coverage without becoming worked hours. The current clock-out gap updates live. **Vue 3's read-only Breaks field often repeats the same clock-out gaps**; v20.7 deliberately ignores that read-only value as an additional break or work requirement. If a Breaks field is manually editable, only the part not already reflected in clock-out gaps is treated as time inside a work period. The expanded and compact Today displays show the break status. **Buffer uses net worked time versus net rota** and never deducts the mandatory break again. Include buffer may move the optional leave estimate, but the standard finish and overtime threshold remain based on 8h work and the actual outstanding break; overtime versus target is not necessarily payroll-approved overtime.

Minimized now uses the same visual language as the expanded layout, with smaller white/dark cards and clearer compact Today messaging; the existing four metrics are preserved. Click **Expand** to restore the complete dashboard. The setting is saved locally and persists after page refreshes. Compact mode uses the same underlying calculations, light/dark theme, spacing/alignment, and metric card borders as the expanded view, without an extra outer border.

<br/>

## ⬡ Installation

### Prerequisites
- [Tampermonkey](https://www.tampermonkey.net/) installed in your browser (Chrome, Firefox, Edge, Safari)

### Steps

**1. Open Tampermonkey**
Click the Tampermonkey icon in your browser toolbar → **Create a new script**

**2. Paste the main script**
Replace the default contents with [`script.js`](https://raw.githubusercontent.com/blankode/edays-percentages-overview/main/script.js). It automatically loads [`theme.js`](https://github.com/blankode/edays-percentages-overview/blob/main/theme.js) and [`christmas_effects.js`](https://github.com/blankode/edays-percentages-overview/blob/main/christmas_effects.js) using Tampermonkey's `@require` directives. Install only `script.js`; no second userscript or manual module installation is needed. Ensure the required GitHub resources are permitted to load.

**3. Save**
`Ctrl + S` — the script is now active. On first installation, Tampermonkey must download its `@require` dependencies.

**4. Navigate to eDays**
Go to your timesheet at `*.e-days.com` — on Vue 3 the dashboard will appear automatically below the Timesheet toolbar

<br/>

## ⧉ File Structure (introduced in v20.4)

The userscript uses three maintained source files. The theme split was introduced in **20.4** and seasonal effects were extracted in **31.4**. The current production version is **31.6**:

| File | Responsibility |
|---|---|
| [`script.js`](https://github.com/blankode/edays-percentages-overview/blob/main/script.js) | Analyzer logic: timesheet parsing, activity/office metrics, Today, buffer, planning, UI, navigation, and Analyzer-specific CSS. |
| [`theme.js`](https://github.com/blankode/edays-percentages-overview/blob/main/theme.js) | Vendored Dark Reader engine (MIT license preserved), early dark-mode anti-flash bootstrap, color palettes, site-wide styling, and Dark/Light toggle. |
| [`christmas_effects.js`](https://github.com/blankode/edays-percentages-overview/blob/main/christmas_effects.js) | Site-wide winter snowfall, seasonal cabin, animated tree and greeting, interactive presents, and responsive seasonal layout. |

`script.js` loads the theme first and then the verified seasonal module via the userscript metadata:

```javascript
// @require      https://raw.githubusercontent.com/blankode/edays-percentages-overview/main/theme.js?release=20.4-theme-split-1
// @require      https://raw.githubusercontent.com/blankode/edays-percentages-overview/4eee1d7f9cfa3013c81d6c3438e24af554ad80b8/christmas_effects.js
```

The theme exposes the `EPTheme` API; seasonal effects expose `EPChristmasEffects`. The theme URL retains its established cache-busting revision because its code is unchanged. The Christmas module is pinned to the exact approved Git commit so development on `christmas-effects-testing` cannot silently change production. When releasing a new seasonal module, update its pinned commit and bump the main userscript version.

**Updating to 31.6:** Production users can update normally in Tampermonkey. If automatic updating is delayed, open the latest [raw `script.js`](https://raw.githubusercontent.com/blankode/edays-percentages-overview/main/script.js) and replace the installed script. If you previously installed the testing branch, replace it once with the production script to restore both update URLs to `main`. Both dependencies are loaded automatically.

**Note:** `@run-at document-start` is preserved, but loading external `@require` dependencies may postpone first execution while the dependency downloads; the anti-flash bootstrap cannot be guaranteed on a cold first install.

<br/>

## ⚙ Configuration

Use **Settings** in the right-side Timesheet actions to configure the office attendance target (**60%** by default). The **Mandatory break** setting is available on both Vue 3 and legacy Timesheet (30 minutes by default, 0–480 minutes). It affects the remaining break allowance in Today projections, not the monthly net-work buffer. The **Christmas effects** checkbox controls the seasonal decorations and displays the loaded module build. Settings are stored in browser LocalStorage.

<br/>

## ↻ Auto-Updates

The script includes auto-update headers pointing to the raw GitHub file:

```
// @updateURL  https://raw.githubusercontent.com/blankode/edays-percentages-overview/main/script.js
// @downloadURL  https://raw.githubusercontent.com/blankode/edays-percentages-overview/main/script.js
// @require      https://raw.githubusercontent.com/blankode/edays-percentages-overview/main/theme.js?release=20.4-theme-split-1
// @require      https://raw.githubusercontent.com/blankode/edays-percentages-overview/4eee1d7f9cfa3013c81d6c3438e24af554ad80b8/christmas_effects.js
```

Tampermonkey detects version bumps such as **31.5 → 31.6** and can prompt you to update. Both update and download URLs must point to `main/script.js` for production. The unchanged theme keeps its existing cache key; the Christmas module uses an immutable commit URL that changes on a new seasonal release. To control how often Tampermonkey checks:

> **Tampermonkey Settings → Updates → Script Update Interval** → set to `Every 12 hours`

<br/>

## ◐ Theme

The userscript now provides a persistent **Dark mode / Light mode** control beside the native eDays **Book time off** action. Dark mode uses the official **Dark Reader Dynamic Theme engine**, now bundled in the separate `theme.js` dependency, so the complete eDays site is themed dynamically across pages and newly rendered components rather than relying on a fixed list of selectors. Analyzer-specific styling, including the custom Today highlight and animated **Enhanced** branding, is preserved with dedicated Dark Reader fixes.

<br/>

## ❄ Seasonal Christmas Effects

- **Winter snowfall:** Site-wide, click-through snowfall enabled by default during December–February; the saved Christmas effects preference can override that default.
- **Christmas cabin:** Visible only on the expanded Time Tracking overview from December 14 through December 31 (local date), with sufficient layout width. Hidden in minimized mode and on narrow layouts.
- **Animated scene:** Cozy wooden cabin with fireplace, snowfall behind the window, multicolor twinkling tree lights and a centered golden shimmering Merry Christmas greeting.
- **Interactive presents:** Five shaded 3D-style gifts under the tree open year-end reflections. Dismiss with Escape, close controls or the backdrop; mouse-opened gifts no longer retain a focus outline. Keyboard focus remains accessible.
- **Isolation:** Closed shadow roots protect decoration colors from Dark Reader; gifts stay below the sticky Timesheet header. Reduced-motion preferences are respected. Decorations do not affect timesheet calculations.

<br/>

## ◻ How Days Are Counted

| Chip | Logic |
|---|---|
| **Workable / Rota shifts** | Normal schedule: eligible weekdays, excluding full-day absences and holidays. When weekend work is recorded, label changes to **Rota shifts**, calculated as the official monthly **net rota ÷ 8h**, i.e. contracted 8-hour shift equivalents, not all potentially available calendar days (144h = 18 shifts). |
| **So Far** | `Workable/Rota shifts − Days Left` (8h-equivalent progress for flexible rota) |
| **Days Left** | Remaining official net rota hours divided by 8h, rounded up to a whole 8h-equivalent day |
| **Worked** | Dates with logged hours up to Today, **including Saturday and Sunday**; a shift in progress counts as started, but its incomplete balance is not debited while clocked in. |

**Real Rota** = Gross rota − absences − public holidays

**Flexible rota buffer (v30.3):** When a worked weekend is detected, Buffer & Outlook measures **surplus against actual worked shifts**, not elapsed calendar weekdays. For each past date with net recorded work it subtracts **8h net** (or **4h** when a half-day absence is documented); Saturdays and Sundays count exactly like weekdays. **Blank dates are not treated as missed shifts**. A currently running shift does not reduce the bank while it remains unfinished, although time exceeding its target can earn positive surplus. When clocked out, the shift's actual net variance is included. For example, eight completed shifts totaling **64h01m** yield **+0h01m** buffer, even if three shifts were on weekends. A ninth shift completed at exactly 8h leaves that bank at +1m. The usual 30m mandatory break affects departure time, not the 8h net shift target.

**Official monthly rota remains separate and authoritative:** The November example's 144h net rota represents **18 eight-hour shift equivalents**. The dashboard still uses official rota and time recorded for month completion, remaining hours and Days Left; the per-completed-shift buffer does **not** tell you whether the employee is ahead of the real shift schedule. Without weekend entries, the existing standard-weekday buffer method is unchanged. When the viewed month lacks Today, eDays' official monthly Difference remains the fallback. Since the eDays markup does not expose the employee's assigned flexible rota, surplus vs completed shifts **is not payroll-approved overtime**, and two partial shifts on separate dates count as two shifts unless an explicit half-day absence applies.

**Saturday/Sunday day-card styling:** Native Vue 3 weekend cards use a subtle cool blue-gray background **only on their header and footer** (light mode: #edf3fc; dark mode: #263544). The entry area and eDays controls are unchanged; the tint adapts when the site theme switches.

<br/>

## ◈ Activity Types Supported

| Activity | Colour |
|---|---|
| Office | Blue |
| Mobile Working | Pink → Orange |
| Business Travel | Purple |
| No Activity | Dark grey |
| Custom / unknown | Slate fallback |

<br/>

## ⟳ Live Updates

The dashboard re-renders automatically via a **MutationObserver** watching the timesheet panel — so edits to time entries and activity dropdowns reflect instantly (600ms debounce). A 30-second fallback poll catches summary-only changes.

<br/>

## ◎ Compatibility

| Browser | Status |
|---|---|
| Chrome | ✅ |
| Firefox | ✅ |
| Edge | ✅ |
| Safari | ✅ (with Tampermonkey) |

Legacy timesheet layout support is retained. Version 31.6 continues to recognize the new v3 day-card layout with stable IDs such as `timesheet-day-2026-10-26`, separate hour/minute inputs, activity selectors, daily totals and editable breaks. The v3 monthly summary is now parsed directly from eDays for **Time recorded, Absences, Public holidays, Rota, and signed Difference**. Only when the official totals are not rendered yet will Analyzer display provisional estimates derived from visible day cards. Browser-specific and complete live-site end-to-end behavior have not yet been re-tested.

<br/>

## ∿ Changelog

| Version | Changes |
|---|---|
| **31.6** | **December 17 Vue 3 compatibility fix:** The native toolbar and scrollable Timesheet body are now separate siblings. Mount the Analyzer/Christmas wrapper before the month navigator inside the day-containing body, not inside the sticky toolbar. Use structural detection with CSS-module prefixes and a sibling fallback, match the horizontal edges of native day cards in expanded/minimized layouts, and update To today / To home from the actual scroll root and sticky-header clearance. Preserve legacy support, Christmas artwork, theme and all time calculations. Updated the pinned Christmas dependency for adaptive spacing. |
| **31.5** | **Christmas release:** Promote the approved seasonal module with the responsive cabin, centered glittering greeting, animated multicolor lights, window snowfall, fireplace, five 3D-style clickable presents, modal focus fix and sticky-header isolation. Tree visible December 14–31 on expanded Time Tracking only; site-wide winter snowfall, light/dark mode and existing calculations preserved. Production update URLs restored to main, with the verified seasonal dependency pinned. |
| **31.4** | Strengthened snowfall with larger/brighter flakes, icy outlines, fixed viewport overlay and a mobile flake cap. Extracted the seasonal module into `christmas_effects.js`. |
| **31.3** | Added site-wide winter snowfall, persistent preference, reduced-motion and hidden-tab support. |
| **31.2** | Shared chronological Today progress across expanded/minimized layouts, with half-day absence track and timeline tooltip. |
| **31.1** | Preserved pause segments immediately after clock-in without crediting unearned work. |
| **31.0** | Rendered chronological work/pause intervals including overnight intervals. |
| **30.9** | Distinguished credited mandatory breaks in yellow from work in blue on Today progress. |
| **30.8** | Stabilized Include buffer toggle across redraws and avoided repeated Dark Reader initialization. |
| **30.7** | Improved native Minimize/Expand visibility and To today/To home action placement and styling. |
| **30.6** | Reordered native actions, rounded Days Left up, and improved absence/weekend colors. |
| **30.5** | Consolidated flexible-rota activity and time metrics into a compact responsive strip. |
| **30.4** | Hid office-dependent metrics and planner for automatically detected flexible rotas. |
| **30.3** | **Flexible shift-based buffer:** Fixed the misleading +8h01m monthly-pace bank for weekend-working colleagues. Counts each date with worked net time as a shift (8h normal, 4h documented half-day), including weekends, and does not charge blank weekdays. Open current shifts do not consume bank until closed/complete. November 11 real-life sample: **8 completed shifts, 64h01 worked, +0h01 surplus**; starting shift nine does not subtract 8h prematurely. Changed flexible Workable to **Rota shifts** based on 144h monthly net rota = 18 contracted 8h equivalents; Days Left and month progress still use eDays official rota and totals. Updated expanded and Minimized captions; kept standard weekday mode, Today mandatory break behavior, weekend styling, light/dark themes, and other features. |
| **30.2** | **Public-holiday buffer correction:** eDays renders `Public Holidays - Romania - Sfântul Andrei : Full Day` on 30 November 2026. The absence parser previously recognized only singular `holiday`, causing the flexible monthly rota to treat that day as an extra 8-hour scheduled slot and incorrectly show **+10h55m**. Holiday detection now recognizes both `holiday` and `holidays`, bringing the November 10 example back to **+8h06m** month-to-date buffer with the official **144h net rota** across **18 actual rota days**. Verified against the supplied November day totals and live Today reading; no changes to other time, break, UI or theme behavior. |
| **30.1** | **Flexible rota / weekend support:** When weekend work is recorded, Buffer & Outlook includes Saturday/Sunday hours and reconciles them against the elapsed weekday share of the authoritative monthly net rota (including unlogged past weekdays), so weekend substitutions are not falsely counted as surplus. Ordinary schedules retain the prior buffer behavior when no weekend work is present. Weekend work counts as a worked day; possible weekend dates are counted as workable in detected flexible mode. Added subtle weekend-only **header and footer** backgrounds to native Vue 3 timesheet cards, with separate light/dark colors; no tint on the day body or activity rows. The buffer caption identifies monthly rota pace in flexible mode. Other Today calculations, dashboard controls and themes are preserved. |
| **30.0** | **Today comet progress bar:** Introduced the animated blue-to-cyan comet tail, traveling streaks and a glowing endpoint positioned at the real percentage. **Same-version tip refinement:** Reduced the head from 12px to 8px, softened its halo and streaks, and clipped the effect inside the existing 6px bar so the tip no longer looks like a detached neon dot. The bar still updates with actual progress, stays green at 100%, is quiet at 0%, supports light/dark themes and respects reduced-motion settings. No changes to the Minimized view, other progress bars, layout, controls or time/break/buffer calculations. |
| **20.9** | Consolidated all v20.8 notes into one release entry and bumped the userscript version for Tampermonkey update detection. **Today:** Standard finish/overtime and mandatory-break coverage now share one horizontal status line; on narrow screens, only the break caption truncates, with the full text in a tooltip. Vertically centered the Today icon and label. **Buffer & Outlook:** Added a blue analytics icon matching the Today badge. Added a concise Tampermonkey **`@description`** describing the live workday tracker, office target, buffer, rota, planner, native toolbar, minimized view, and dark mode. **Unchanged:** break/time calculations, responsive themes, core dashboard layout, and native Timesheet controls. |
| **20.8** | **Dashboard redesign:** Reorganized Expanded with **Today** as the live top status card (progress, remaining work, leave time, overtime, mandatory-break coverage and Include buffer), followed by a compact horizontal **Buffer & Outlook** KPI strip (buffer, workable days, days left, office needed, WFH available, monthly progress); below sit the three equal-height **Activity Breakdown**, **Office Target** and **Time vs Rota** cards and the Office Planner accordion. **Visual refinements:** White light-mode Analyzer background blending with eDays, theme-aware rounded cards and subtle shadows, smaller overall dashboard (shorter cards, donut charts and reduced spacing), preserved responsive dark mode. **Minimized redesign:** Re-styled all four tiles to match Expanded, improved Today width, displayed concise non-truncated break/status lines with detailed tooltips, and retained the buffer toggle. **Alignment and branding:** 24px side insets in Expanded and Minimized to align with native month navigation (12px below 650px); reduced the animated **Enhanced** label spacing to `margin-left: -12px` (13px closer than the earlier +1px position). Kept existing Timesheet title/icon and native Settings/Minimize toolbar controls without duplicates, as well as existing calculations, theme behavior and office-target celebration GIF. |
| **20.7** | Fixed Today incorrectly displaying **9h28 total** when a **1h28 clock-out gap** was already covering the required 30-minute break. Root cause: v20.6 interpreted Vue 3's read-only **Breaks** field as an extra 1h28 of working time. v20.7 distinguishes read-only gap summaries from manually editable breaks, counts real gaps once, and limits the additional time allowance to the **uncovered mandatory break only** (30m by default). After the break, the target is **8h net work**, never 8h plus the full gap. Example from 9 November: **4h01 / 8h**, **3h59 remaining**, rather than 4h01 / 9h28 and 5h27 remaining. Expanded and compact Today, standard finish time, overtime threshold and optional Include buffer all use the same calculation; Buffer & Outlook continues using net time from eDays. Theme and navigation unchanged. |
| **20.6** | Corrected mandatory break calculations for both Vue 3 and legacy timesheets: full-day projections require **8h net work plus 30m mandatory break until covered**, and all actual clock-out gaps (including an ongoing pause) are counted toward that requirement without double-deducting them. After a 09:00–13:00 session and 13:00–15:00 gap, resuming at 15:00 correctly projects a 19:00 finish (4h remaining). Entered Breaks are respected, pause coverage appears in expanded and compact Today, and the normal overtime threshold remains independent of Include buffer. The monthly buffer remains based on eDays net totals only. **To home** also switches on as soon as manual scrolling passes the Analyzer header, rather than only after reaching Today. Existing theme dependency unchanged. |
| **20.5** | Fixed stale **To today / To home** state after manual scrolling in the redesigned Timesheet. Vue 3 now determines the button label and click destination from the actual scroll position instead of keeping a permanent click-forced target; the visible Today day-card and month-end clamped scrolling are handled correctly. Detects the actual vertically scrollable container, watches both window scrolling and nested scroll events, avoids comparing offsets from different scroll roots, and retains the old Timesheet's click override only for legacy navigation. Users no longer need to click twice to switch between Today and Home. `theme.js` remains unchanged. |
| **20.4** | Moved the full Analyzer below the rendered Vue 3 **Timesheet** title/action bar, before monthly navigation. Repaired header detection for the hydrated Vue DOM (where `<v3-timesheet>` no longer exists), and injected a single set of native-styled **To today / To home**, **Settings**, and **Minimize / Expand** controls immediately after **Submit month**. Changed the new Timesheet daily target to **8h of recorded work**, with no automatically added 30-minute mandatory break, across expanded/mini Today, leave-at time, buffer, and overtime. Legacy break settings remain available; Vue 3 labels them as inapplicable. Also recognized new Vue 3 Vacation tags in the planner/day capacity calculations. **Native UI polish:** To today / To home, Settings, and Minimize / Expand now clone eDays' Save month ECL3 button structure, including `secondary icon-left`, Vue-scoped attributes, and 20 px SVG icons; the original animated **Enhanced** gradient now appears beside the Vue 3 **Timesheet** title, without duplicate badges on rerender. **Typography fix:** Enhanced dynamically inherits the exact native Timesheet title CSS-module class, so both words use the same font size even after eDays changes its hashed classes. **Code organization addition:** extracted the vendored Dark Reader engine, anti-flash bootstrap, dark/light palette and site toggle, and theme-only CSS to `theme.js`, required from `script.js` using `@require`. Analyzer logic now stays in a much smaller main file (13,447 → 3,349 lines), with version **20.4** unchanged. Existing 20.4 users must manually replace the script to get same-version changes. |
| **20.3** | Removed the disconnected v3 toolbar and consolidated To today, Settings and Minimize/Expand into one native-style, responsive Analyzer header. Kept the site-wide Theme control next to Book time off instead of duplicating it. Prevented duplicate controls and mounted the dashboard outside Vue-owned day cards; stabilized live refresh across month switches and input edits. **Refactor:** read the official Vue 3 monthly summary (Time recorded, Absences, Public holidays, Rota, signed Difference), retaining estimates only during summary loading. **Navigation fix:** place a single To today / To home eDays-style button directly after Submit month in the Timesheet, and keep Settings / Minimize in Analyzer. |
| **20.2** | Added compatibility for the redesigned eDays v3 timesheet day cards (stable day IDs, HH:MM start/end inputs, daily totals, break field, activity selection and Today detection). Restored dashboard mounting, toolbar, navigation, and activity/office calculations when the old HTML structure is absent. Preserved legacy compatibility. New monthly figures are **explicitly flagged as provisional** if no official month summary is available. Updated README/version history. |
| **20.1** | Fixed Buffer & Outlook showing a false deficit (for example −1h 44m while monthly Difference was zero). Banked time now compares net hours against the net daily rota and does not deduct breaks twice. |
| **20.0** | Increased Office Planner typography and contrast, especially calendar hour values and weekly schedule hours, with responsive behavior on smaller screens. |
| **19.10** | Added separate standard finish time and live overtime-versus-target indicators, while preserving the independent Include buffer early finish. |
| **19.9** | Extended configurable mandatory break from 0–30 to 0–480 minutes throughout input validation, LocalStorage and Today gross target logic. |
| **19.8** | Latest release includes the Office Target Met GIF background and the 30-minute break cap. Additional 19.8 fixes: Today now counts **gross elapsed time starting from zero** against **8h30 by default** (8h work + configured mandatory break), with the same logic in the full and mini views and Buffer. Mandatory-break settings are validated at **0–30 minutes** and update the gross target. Today/Home navigation changes immediately on clicking even when month-end scrolling is clamped, and Buffer & Outlook card content is centered without disturbing the celebration image. |
| **19.7** | Fixed Today time accounting across expanded and compact dashboards: read the break from eDays' **Breaks** selectors when nonzero but **never deduct more than 30 minutes**, even for longer selected breaks. When `00:00` is selected, use the configured mandatory-break default (also capped at 30 minutes). Gaps between working periods do not create additional deductions. Today worked/remaining hours, leave-at estimates, progress, and Buffer projections use this consistent rule. |
| **19.6** | Promoted the tested `script_mini.js` compact layout into the main standalone userscript. Added a persistent native **Minimize / Expand** button immediately to the right of Analyzer Settings. Minimized mode displays only **Today**, **Office Target**, **Buffer**, and **Month Progress**, including a compact **Include buffer** control and the same calculations as the full dashboard. Matched the expanded view's light/dark background, padding, and alignment while keeping metric card borders and removing the unwanted outer border. The separate mini test script was retired. |
| **19.5** | Removed the white flash when refreshing with persistent dark mode enabled by starting at `document-start` with a temporary dark bootstrap that hands off to Dark Reader once the page is ready. Added a fail-safe bootstrap timeout and deferred normal app startup until `<head>`/`<body>` exist. Also fixed the **Include buffer** toggle in dark mode with explicit themed button, track, thumb, hover, and on/off states. |
| **19.4** | Fixed the custom **Today** highlight disappearing after refreshing eDays while persistent Dark Reader mode was already enabled. Analyzer CSS is now established before Dark Reader activates, making cascade order deterministic so the dedicated dark-mode Today row/header/chip overrides render correctly on both fresh loads and manual theme toggles. |
| **19.3** | Expanded light/dark theming from the Analyzer to the full eDays site and moved the theme control beside **Book time off** using native eDays button styling. Replaced the hand-maintained dark CSS with the bundled official **Dark Reader 4.9.133 Dynamic Theme engine** for consistent theming across pages and dynamically rendered components; removed the whole-page theme observer that could slow or freeze the site. Added **Time Tracking Enhanced** branding with an animated blue/purple/cyan gradient, moved Analyzer Settings beside the Today/Home navigation as an icon-only native button, removed the old Analyzer header/separator, and added dedicated Dark Reader fixes so the custom Today row/header/chip styling remains visually distinct in dark mode. |
| **19.2** | Unified Today / Back to top navigation into one native eDays `c3-button` placed immediately after Submit month. The button switches between **To today** and **Back to top** based on scroll position; the old floating button and Today-strip jump action are removed. |
| **19.1** | Added a subtle full-row Today highlight with blue accent, tinted background, and a stronger Today chip for faster visual scanning. |
| **19.0** | Replaced the inline Back to Analyzer button with a floating down-arrow that appears after scrolling and returns to the analyzer. |
| **18.9** |Changelog v18.9: Added persistent Analyzer Settings for Office Target and Mandatory Break, with validation, live recalculation, and reset-to-defaults support. |
| **18.8** | Made the mandatory break configurable and included any missing break in Today buffer calculations, including the predicted post-clock-out deficit. |
| **18.7** | Unified exact office-time calculations across Office Target and Buffer & Outlook, fixed formatter initialization, and added mandatory 30-minute break handling to Today/leave-at time. |
| **18.6** | Buffer & Outlook now show exact days/hours/minutes, keep values on one line without resizing chips, and hide zero-value units such as 0d, 0h, and 0m. |
| **18.5** | Fixed buffer calculation to take only surplus/discrepancy into account. |
| **18.4** | Fixed percentage discrepancy across categories. |
| **18.3** | Fixed Buffer & Outlook to include today’s positive or negative variance in the current banked balance while preserving the pre-today buffer for the “Include buffer” option. |
| **18.2** | Unified and refined button styling, plus fixed Back to Analyzer scrolling to prevent persistent page shifting. |
| **18.1** | Improved office-time accuracy and remaining-time labels. |
| **18.0** | Fixed half-day vacation (AM/PM) handling across daily targets, buffer, Today leave time, remaining hours, and office planner calculations. |
| **17.9** | Corrected buffer calculation. |
| **17.8** | Buttons now use blue styling in the light theme and orange styling in the dark theme. |
| **17.7** | Replaced Office Streak and Worked with Office Days Needed and WFH Days Available in the Buffer & Outlook section. |
| **17.6** | Fixed buffer time accumulation on last day; Fixed Office Planner day date display. |
| **17.5** | Fixed Dark Reader hover styling for Back to analyzer and added TODAY leave-at time after remaining hours. |
| **17.4** | Commute Forecaster removed and transformed it to Office Planner instead. |
| **17.3** | Added smooth scrolling between today and analyzer |
| **17.2** | Cleaned up code, replaced SO FAR with OFFICE STREAK; fixed back to analyzer button bg when in dark mode; fixed anchor points for analyzer/today |
| **17.1** | Fixed infinite loading on empty/new months; added manual address text input for home location alongside GPS detection |
| **17.0** | Completed implementation of commute forecaster with real traffic data based on location; included all Company offices |
| **16.0** | Implemented commute forecaster for Timisoara UBC1 Office; fixed mouse hover issues with the span elements |
| **15.9** | Replaced all <button> elements with <span role="button"> + data-action delegation to fix page refresh caused by form submit; removed stopPropagation; unified scroll offset to −165px above target |
| **15.8** | Redesigned Today row as a full-width horizontal strip below the card grid; added "Jump to today" button in strip and header; added "Back to analyzer" chip injected directly above today's entry in the eDays DOM |
| **15.7** | Added Today's Progress strip with live hours worked vs 8h target, progress bar, and "Include buffer" toggle persisted to localStorage |
| **15.6** | Moved dark/white theme to localStorage |
| **15.5** | Added % to Total Logged in Activity Breakdown |
| **15.4** | Half-day vacations (AM/PM) excluded from absence filter |
| **15.3** | Worked days now counted from DOM, not hour division |
| **15.2** | Weekends excluded from Workable days count |
| **15.1** | Days Left = remaining hours ÷ 8; So Far = Workable − Days Left |
| **15.0** | Added `@updateURL` / `@downloadURL` for auto-updates; MutationObserver replaces fixed poll; So Far counts actual elapsed workdays |
| **14.0** | Initial public release |

<br/>

---

<div align="center">

Made for people who just want to know if they've been in the office enough this month.

</div>