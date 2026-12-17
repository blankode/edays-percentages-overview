/* eDays Analyzer Pro — Christmas effects
 * Extracted from v31.4. Keep visual effects separate from the Analyzer.
 * Production @require must be pinned to a verified commit; use the
 * christmas-effects-testing branch for unpublished changes.
 */
(function(){
    'use strict';
    if(globalThis.EPChristmasEffects) return;
    const SNOWFALL_KEY = 'ep-snowfall';
    const BUILD = 'Christmas 31.6 — Scroll-body Layout Compatibility';
    // Site-wide seasonal decoration, independent of the Analyzer's render
    // cycle and Dark Reader stylesheet lifecycle. Never touch timesheet data.
    const isWinterSnowSeason = (date = new Date()) => [11,0,1].includes(date.getMonth());
    const isSnowfallEnabled = () => {
        const saved = localStorage.getItem(SNOWFALL_KEY);
        return saved === null ? isWinterSnowSeason() : saved === 'true';
    };
    // Require a native Timesheet day card, not merely our injected overview.
    // The visibility check also excludes retained, hidden SPA views.
    const isTimeTrackingPage = () => [...document.querySelectorAll(
        '[id^="timesheet-day-"], .tt_day_container'
    )].some(day => day.getClientRects().length > 0);
    // The tree is a Christmas-only feature, unlike the winter snowfall.
    const isChristmasTreeSeason = (date = new Date()) =>
        date.getMonth() === 11 && date.getDate() >= 14 && date.getDate() <= 31;
    const treeActive = () => isSnowfallEnabled() && isChristmasTreeSeason() && isTimeTrackingPage();
    const syncSnowfall = () => {
        const id = 'ep-site-snowfall';
        let host = document.getElementById(id);
        // Snowfall is site-wide; only the tree depends on the Timesheet.
        if (!isSnowfallEnabled()) {
            host?.remove();
            return;
        }
        if (!document.documentElement || !document.body) return;
        if (!host) {
            host = document.createElement('div');
            host.id = id;
            host.setAttribute('aria-hidden','true');
            host.setAttribute('inert','');
            // Dark Reader traverses accessible (open) shadow roots. A closed
            // root keeps the snow's own colors and animation styles intact.
            const shadow = host.attachShadow({mode:'closed'});
            const style = document.createElement('style');
            style.textContent = `
                :host{position:fixed!important;inset:0!important;
                    width:100vw!important;height:100vh!important;height:100dvh!important;
                    margin:0!important;padding:0!important;border:0!important;
                    z-index:2147483646!important;display:block;
                    background:transparent!important;filter:none!important;
                    overflow:hidden;pointer-events:none!important;contain:strict;}
                :host([hidden]){display:none!important;}
                .flake{position:absolute;top:-14px;left:var(--x);width:var(--size);
                    height:var(--size);border-radius:50%;pointer-events:none;
                    background:radial-gradient(circle at 38% 35%,#fff 0%,#fff 44%,#e0f2ff 78%,#c7e4f9 100%);
                    box-shadow:0 0 1px 0.6px rgba(105,144,177,.72),0 0 4px rgba(225,243,255,.48);
                    opacity:var(--alpha);
                    animation:ep-snow-fall var(--duration) linear var(--delay) infinite;}
                @keyframes ep-snow-fall{
                    0%{transform:translate3d(0,0,0);}
                    25%{transform:translate3d(var(--drift),25vh,0);}
                    50%{transform:translate3d(0,50vh,0);}
                    75%{transform:translate3d(calc(var(--drift) * -1),75vh,0);}
                    100%{transform:translate3d(0,calc(100vh + 24px),0);}
                }
                :host([hidden]) .flake{animation-play-state:paused;}
                @media(max-width:700px){.flake:nth-of-type(n+33){display:none;animation:none;}}
                @media(prefers-reduced-motion:reduce){
                    :host{display:none!important;}
                    .flake{animation:none!important;}
                }
            `;
            shadow.appendChild(style);
            // Stable set of flakes. No JS animation loop or DOM updates per frame.
            for(let i=0;i<88;i++){
                const flake=document.createElement('span');
                flake.className='flake';
                flake.style.setProperty('--x',((i*37.13+7)%100).toFixed(2)+'%');
                flake.style.setProperty('--size',(3+(i*7%9)*.65).toFixed(1)+'px');
                flake.style.setProperty('--alpha',(0.55+(i*3%7)*.065).toFixed(2));
                flake.style.setProperty('--drift',((i%2===0?1:-1)*(12+i*11%38))+'px');
                const duration=9+(i*7%13);
                flake.style.setProperty('--duration',duration+'s');
                flake.style.setProperty('--delay',(-duration*((i*0.61803398875)%1)).toFixed(2)+'s');
                shadow.appendChild(flake);
            }
            host.hidden=document.hidden;
            // Outside the app and body stacking/scroll containers: the
            // fixed layer spans the viewport even in nested scrolling pages.
            document.documentElement.appendChild(host);
        } else {
            if(host.parentNode!==document.documentElement)
                document.documentElement.appendChild(host);
            if(host.hidden!==document.hidden) host.hidden=document.hidden;
        }
    };



    // Christmas tree — isolated from site styles and Dark Reader, like the snow.
    // The existing seasonal preference is the master switch for both effects.
    const treeId = 'ep-christmas-tree';
    let treeHost = null, treeDialog = null, overviewLayout = null, effectsFrame = 0;
    const reflections = [
        {title:'The small victories', past:'A year is made of more than its milestones. The small things you kept doing, even on ordinary days, deserve a moment of recognition.', next:'Make room for steady progress. Small, consistent choices can take you further than a perfect plan.', color:'#b82c45', ribbon:'#f8d477'},
        {title:'The lessons', past:'Not every plan works out. The difficult moments of a year can reveal what needs to change and what is worth keeping.', next:'Carry the lessons forward, not the weight of every setback. Give yourself permission to try a different approach.', color:'#246d9e', ribbon:'#e5f3ff'},
        {title:'The people', past:'Think of the people who made the year a little lighter: a helpful colleague, a friend, or someone who simply listened.', next:'Invest time in the relationships that matter. A thoughtful message or a small act of kindness can mean more than you expect.', color:'#cb8626', ribbon:'#fff0af'},
        {title:'A moment to rest', past:'Between deadlines, routines and busy days, it is easy to forget how valuable an ordinary, peaceful moment can be.', next:'Protect time for yourself as deliberately as you protect time for your responsibilities. Rest belongs in the plan, too.', color:'#226a50', ribbon:'#f8da94'},
        {title:'A new beginning', past:'The year does not need to end with everything resolved. Some stories are still being written, and some doors have only just opened.', next:'Choose one meaningful direction for the year ahead. You do not need to know every step before you begin.', color:'#7950a1', ribbon:'#f5dfef'}
    ];
    const treeArt = () => {
        const lights = [
            [92,48],[80,67],[106,78],[65,93],[87,104],[120,109],
            [52,124],[74,137],[102,138],[133,144],[39,155],[64,165],
            [90,173],[116,166],[145,179],[29,190],[55,202],[81,194],
            [107,207],[135,201],[158,212]
        ];
        const colors = ['#ffda79','#ff7891','#8be9ff','#fff5ca','#a9f4ad'];
        return `<svg class="tree-art" viewBox="0 0 190 255" aria-hidden="true" focusable="false">
            <defs>
                <linearGradient id="pine" x1="0" x2="1" y1="0" y2="1">
                    <stop stop-color="#438e68"/><stop offset=".46" stop-color="#176345"/><stop offset="1" stop-color="#0b382c"/>
                </linearGradient>
                <linearGradient id="pine-light" x1="0" x2="1" y1="0" y2="1">
                    <stop stop-color="#67ac7e"/><stop offset="1" stop-color="#1b6045"/>
                </linearGradient>
                <linearGradient id="trunk" x1="0" x2="1"><stop stop-color="#855c3c"/><stop offset="1" stop-color="#493125"/></linearGradient>
                <linearGradient id="gold" x1="0" x2="1" y1="0" y2="1">
                    <stop stop-color="#fff5bf"/><stop offset=".47" stop-color="#ffd56b"/><stop offset="1" stop-color="#c88a29"/>
                </linearGradient>
            </defs>
            <ellipse cx="95" cy="244" rx="72" ry="7" fill="#263e3a" opacity=".17"/>
            <rect x="83" y="206" width="24" height="36" rx="4" fill="url(#trunk)"/>
            <path d="M95 77 Q70 128 11 219 L33 216 27 226 52 222 48 231 75 225 95 234 117 225 142 231 137 222 163 226 157 216 179 219 Q120 128 95 77Z" fill="url(#pine)" stroke="#164d38" stroke-width="1"/>
            <path d="M95 48 Q74 96 24 171 L42 168 39 178 63 174 60 183 95 184 131 183 127 174 151 178 148 168 166 171 Q117 96 95 48Z" fill="url(#pine)" stroke="#164d38" stroke-width="1"/>
            <path d="M95 24 Q80 68 43 114 L60 111 56 121 77 118 95 128 114 118 134 121 130 111 147 114 Q109 68 95 24Z" fill="url(#pine-light)" stroke="#286f51" stroke-width="1"/>
            <path d="M95 29 Q86 76 52 110 L66 107 M93 69 Q73 121 32 166 L48 161 M94 108 Q70 167 20 212 L40 205" fill="none" stroke="#a2d4a3" stroke-width="1.8" opacity=".38" stroke-linecap="round"/>
            <path d="M73 80 Q96 96 118 92 M52 131 Q89 152 139 144 M32 183 Q91 211 157 195" stroke="#dab260" stroke-width="1.65" fill="none" opacity=".78" stroke-linecap="round"/>
            ${[[80,91],[115,117],[58,150],[100,154],[134,188],[69,188],[112,222]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="4.3" fill="${['#c64f58','#e5b963','#b3dce7'][i%3]}" stroke="#f8e6ab" stroke-width=".7"/><circle cx="${x-1.3}" cy="${y-1.4}" r="1" fill="#fff" opacity=".7"/>`).join('')}
            ${lights.map(([x,y],i)=>`<circle class="bulb" cx="${x}" cy="${y}" r="${i%4===0?2.9:2.2}" fill="${colors[i%colors.length]}" style="--bulb-delay:-${(i*1.73%9).toFixed(2)}s;--bulb-color:${colors[i%colors.length]}"/>`).join('')}
            <path class="star" d="M95 3 100 15 113 16 103 24 106 37 95 30 84 37 87 24 77 16 90 15Z" fill="url(#gold)" stroke="#fff1b1" stroke-width="1"/>
        </svg>`;
    };

    const layoutId = 'ep-christmas-overview';
    const ensureLayoutStyles = () => {
        if(document.getElementById('ep-christmas-overview-style')) return;
        const style=document.createElement('style');
        style.id='ep-christmas-overview-style';
        style.textContent=`
            #ep-christmas-overview{
                display:grid;grid-template-columns:clamp(136px,calc(13% + 24px),204px) minmax(0,1fr);
                gap:10px;align-items:stretch;width:100%;min-width:0;box-sizing:border-box;
                container:ep-christmas-layout / inline-size;
            }
            #ep-christmas-overview > #ep13{width:100%;min-width:0;box-sizing:border-box;
                padding-left:0!important;
                container:ep-christmas-content / inline-size;}
            /* Keep gift hover layers inside the tree's own stacking context.
               They must scroll under the native sticky Timesheet header. */
            #ep-christmas-overview > #ep-christmas-tree{
                min-width:0;width:100%;align-self:stretch;
                position:relative;z-index:0;isolation:isolate;
            }
            /* Safety fallback until the wrapper is removed by the mount hook. */
            #ep-christmas-overview:has(> #ep13.ep-mini-mode){grid-template-columns:minmax(0,1fr);}
            #ep-christmas-overview:has(> #ep13.ep-mini-mode) > #ep-christmas-tree{display:none!important;}
            #ep-christmas-overview > #ep13.ep-mini-mode{grid-column:1 / -1;padding-left:12px!important;}
            @container ep-christmas-layout (max-width:820px){
                #ep-christmas-overview > #ep-christmas-tree{display:none!important;}
                #ep-christmas-overview > #ep13{grid-column:1 / -1;padding-left:24px!important;}
            }
            @container ep-christmas-content (max-width:1160px){
                #ep-christmas-overview #ep13 .ep-outlook-strip,
                #ep-christmas-overview #ep13 .ep-outlook-strip.ep-flexible-outlook{grid-template-columns:repeat(12,minmax(0,1fr));}
                #ep-christmas-overview #ep13 .ep-outlook-heading{grid-column:span 2;}
                #ep-christmas-overview #ep13 .ep-outlook-buffer{grid-column:span 4;}
                #ep-christmas-overview #ep13 .ep-outlook-kpi{grid-column:span 3;}
                #ep-christmas-overview #ep13 .ep-outlook-month{grid-column:span 6;min-height:65px;}
                #ep-christmas-overview #ep13 .ep-outlook-strip.ep-flexible-outlook .ep-outlook-month{grid-column:1 / -1;}
            }
            @container ep-christmas-content (max-width:1010px){
                #ep-christmas-overview #ep13 .ep-grid.ep-flexible-grid{grid-template-columns:minmax(0,1fr);}
                #ep-christmas-overview #ep13 .ep-grid.ep-flexible-grid .ep-card:first-child{padding-right:0!important;}
                #ep-christmas-overview #ep13 .ep-grid.ep-flexible-grid .ep-ring-card{border-left:0!important;padding:11px 0 2px!important;margin-top:9px;}
                #ep-christmas-overview #ep13.ep-mini-mode .ep-mini-grid,
                #ep-christmas-overview #ep13.ep-mini-mode .ep-mini-grid.ep-flexible-mini-grid{grid-template-columns:repeat(2,minmax(0,1fr));}
            }
            @container ep-christmas-content (max-width:920px){
                #ep-christmas-overview #ep13 .ep-grid:not(.ep-flexible-grid){grid-template-columns:repeat(2,minmax(0,1fr));}
                #ep-christmas-overview #ep13 .ep-grid:not(.ep-flexible-grid) .ep-card:first-child{grid-column:1 / -1;min-height:unset;}
                #ep-christmas-overview #ep13 .ep-today-strip{flex-wrap:wrap;column-gap:14px;}
                #ep-christmas-overview #ep13 .ep-today-centre{flex:1 1 65%;}
                #ep-christmas-overview #ep13 .ep-today-actions{align-self:center;padding-left:13px;}
            }
            @container ep-christmas-content (max-width:650px){
                #ep-christmas-overview #ep13 .ep-grid,
                #ep-christmas-overview #ep13 .ep-grid:not(.ep-flexible-grid),
                #ep-christmas-overview #ep13 .ep-grid.ep-flexible-grid{grid-template-columns:minmax(0,1fr);}
                #ep-christmas-overview #ep13 .ep-outlook-strip,
                #ep-christmas-overview #ep13 .ep-outlook-strip.ep-flexible-outlook{grid-template-columns:repeat(2,minmax(0,1fr));}
                #ep-christmas-overview #ep13 .ep-outlook-heading,
                #ep-christmas-overview #ep13 .ep-outlook-buffer,
                #ep-christmas-overview #ep13 .ep-outlook-month{grid-column:1 / -1;}
                #ep-christmas-overview #ep13 .ep-outlook-kpi{grid-column:auto;}
                #ep-christmas-overview #ep13 .ep-today-label,
                #ep-christmas-overview #ep13 .ep-today-centre{flex:1 1 100%;}
                #ep-christmas-overview #ep13 .ep-today-actions{border:0;padding:0;}
                #ep-christmas-overview #ep13.ep-mini-mode .ep-mini-grid,
                #ep-christmas-overview #ep13.ep-mini-mode .ep-mini-grid.ep-flexible-mini-grid{grid-template-columns:minmax(0,1fr);}
            }
        `;
        document.head.appendChild(style);
    };
    const removeTree = () => {
        if(treeDialog?.open) treeDialog.close();
        // Unwrap only our injected Analyzer; never move native Vue elements.
        if(overviewLayout){
            const overview=[...overviewLayout.children].find(el=>el.id==='ep13');
            if(overview && overviewLayout.parentNode)
                overviewLayout.parentNode.insertBefore(overview,overviewLayout);
            overviewLayout.remove();
        }
        overviewLayout=null;
        treeHost=null;
        treeDialog=null;
        document.getElementById('ep-christmas-overview-style')?.remove();
    };

    // A compact, illustrated cabin behind the tree. All decoration is local
    // SVG/CSS, isolated in the same closed shadow root; no external assets.
    const roomArt = () => `<svg class="room-art" viewBox="0 0 180 236" aria-hidden="true" focusable="false">
        <defs>
            <linearGradient id="room-wall" x1="0" x2="1" y1="0" y2="1">
                <stop stop-color="#544034"/><stop offset=".52" stop-color="#81604a"/><stop offset="1" stop-color="#493125"/>
            </linearGradient>
            <linearGradient id="room-floor" x1="0" y1="0" x2="0" y2="1">
                <stop stop-color="#946849"/><stop offset="1" stop-color="#4f3026"/>
            </linearGradient>
            <linearGradient id="room-window" x1="0" y1="0" x2="0" y2="1">
                <stop stop-color="#192f4c"/><stop offset="1" stop-color="#628ca9"/>
            </linearGradient>
            <linearGradient id="room-stone" x1="0" x2="1" y1="0" y2="1">
                <stop stop-color="#d9b795"/><stop offset=".45" stop-color="#b58a6a"/><stop offset="1" stop-color="#79503c"/>
            </linearGradient>
            <radialGradient id="room-glow">
                <stop stop-color="#ffc16d" stop-opacity=".68"/><stop offset=".5" stop-color="#f6a14a" stop-opacity=".24"/><stop offset="1" stop-color="#f59b46" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="room-flame" x1="0" y1="1" x2="0" y2="0">
                <stop stop-color="#fff3ac"/><stop offset=".45" stop-color="#ffba48"/><stop offset="1" stop-color="#eb672d"/>
            </linearGradient>
            <clipPath id="room-window-clip"><rect x="14" y="23" width="48" height="65" rx="3"/></clipPath>
        </defs>
        <rect width="180" height="236" fill="url(#room-wall)"/>
        <g opacity=".17" stroke="#291c18" stroke-width="1">
            ${[20,40,60,80,100,120,140,160].map(x=>`<path d="M${x} 0 V183"/>`).join('')}
        </g>
        <rect x="0" y="0" width="180" height="9" fill="#36251f" opacity=".7"/>
        <rect x="0" y="178" width="180" height="6" fill="#694531"/>
        <rect y="184" width="180" height="52" fill="url(#room-floor)"/>
        <path d="M0 198H180 M0 218H180 M20 184L0 236 M69 184L53 236 M119 184L136 236 M158 184L180 236" stroke="#402a20" stroke-width=".8" opacity=".48"/>
        <ellipse cx="70" cy="219" rx="62" ry="15" fill="#772b31" opacity=".88"/>
        <ellipse cx="70" cy="219" rx="54" ry="11" fill="none" stroke="#c89d68" stroke-width="1" opacity=".72"/>
        <rect x="10" y="19" width="56" height="73" rx="4" fill="#432b21" stroke="#b48b69" stroke-width="2"/>
        <rect x="14" y="23" width="48" height="65" rx="3" fill="url(#room-window)"/>
        <g clip-path="url(#room-window-clip)">
            <circle cx="49" cy="36" r="8" fill="#e2ecf4" opacity=".9"/>
            <path d="M9 85L30 53 47 85Z M32 88L55 60 72 88Z" fill="#243f49"/>
            <path d="M8 84Q35 75 68 84V94H8Z" fill="#c4dce8"/>
            <g class="window-snow" fill="#edf8ff">
                ${Array.from({length:22},(_,i)=>{
                    const duration=5+(i*7%8)*.65;
                    return `<circle class="window-flake" cx="${(13+(i*17.37%50)).toFixed(2)}" cy="15" r="${(.55+(i*3%5)*.19).toFixed(2)}" style="--window-duration:${duration.toFixed(2)}s;--window-delay:-${(duration*((i*.61803398875)%1)).toFixed(2)}s;--window-drift:${i%2===0?3:-3}px;--window-alpha:${(.45+(i%5)*.12).toFixed(2)}"/>`;
                }).join('')}
            </g>
        </g>
        <path d="M38 23V88 M14 55H62" stroke="#bd9b7f" stroke-width="2.5"/>
        <path d="M8 92H68" stroke="#d3ad88" stroke-width="4" stroke-linecap="round"/>
        <ellipse cx="146" cy="149" rx="59" ry="69" fill="url(#room-glow)" class="hearth-glow"/>
        <rect x="110" y="76" width="59" height="112" rx="4" fill="#412c24" opacity=".33"/>
        <rect x="106" y="81" width="60" height="108" rx="3" fill="url(#room-stone)"/>
        <g stroke="#765343" opacity=".48" stroke-width=".7">
            ${[94,107,120,133,146,159,172].map(y=>`<path d="M107 ${y}H165"/><path d="M${(y%2?124:143)} ${y-13}V${y}"/>`).join('')}
        </g>
        <rect x="102" y="79" width="68" height="7" rx="2" fill="#c49b71" stroke="#775239" stroke-width=".7"/>
        <path d="M118 177V144Q118 124 136 124Q154 124 154 144V177Z" fill="#271c1a" stroke="#72503d" stroke-width="2"/>
        <ellipse cx="136" cy="168" rx="22" ry="24" fill="url(#room-glow)" class="hearth-glow"/>
        <g class="hearth-flames">
            <path d="M124 170Q120 161 129 151Q129 159 135 151Q140 142 138 135Q152 149 148 161Q151 169 143 173Z" fill="#de672b"/>
            <path d="M130 171Q126 164 134 155Q133 164 138 159Q142 154 140 149Q149 160 143 170Z" fill="url(#room-flame)"/>
            <path d="M135 170Q134 165 139 161Q143 167 140 171Z" fill="#fff1b1"/>
        </g>
        <path d="M123 173L148 177 M126 177L150 171" stroke="#70412c" stroke-width="4.3" stroke-linecap="round"/>
        <path d="M120 179H153" stroke="#ef9a4c" stroke-width="1" opacity=".74"/>
        <rect x="102" y="187" width="68" height="5" rx="2" fill="#bb9371"/>
        <path d="M105 87Q136 106 166 87" fill="none" stroke="#2b5b40" stroke-width="4" stroke-linecap="round"/>
        <g fill="#eac66b"><circle cx="114" cy="91" r="1.8"/><circle cx="136" cy="97" r="1.8"/><circle cx="157" cy="91" r="1.8"/></g>
        <path d="M148 87V101Q153 108 160 104L159 99H154V87Z" fill="#a83c42" stroke="#e5c4a0" stroke-width=".7"/>
        <path d="M147 87H155" stroke="#f1dfbf" stroke-width="3" stroke-linecap="round"/>
        <rect x="0" y="231" width="180" height="5" fill="#523326"/>
    </svg>`;

    // Three visible box faces, wrapping ribbon and sculpted bow.
    // The SVG stays inside each real button so keyboard/click behavior is unchanged.
    const giftArt = () => `<svg class="gift-art" viewBox="0 0 52 50" aria-hidden="true" focusable="false">
        <ellipse cx="27" cy="45" rx="23" ry="3" fill="#211710" opacity=".34"/>
        <path class="gift-paper" d="M4 20 34 22 34 44 4 41Z" stroke="#291c19" stroke-opacity=".35" stroke-width=".65"/>
        <path class="gift-paper" d="M34 22 48 13 48 35 34 44Z" stroke="#291c19" stroke-opacity=".35" stroke-width=".65"/>
        <path d="M34 22 48 13 48 35 34 44Z" fill="#21131b" opacity=".31"/>
        <path class="gift-paper" d="M4 20 18 11 48 13 34 22Z" stroke="#fff" stroke-opacity=".26" stroke-width=".65"/>
        <path d="M4 20 18 11 48 13 34 22Z" fill="#fff5df" opacity=".24"/>
        <path class="gift-ribbon" d="M15 20.7 22 21.2 22 42.8 15 42.1Z M15 20.7 29 11.7 36 12.2 22 21.2Z"/>
        <path class="gift-ribbon" d="M4 28 34 30.5 48 21.5 48 26 34 35 4 32.5Z"/>
        <path d="M34 30.5 48 21.5 48 26 34 35Z" fill="#28190c" opacity=".20"/>
        <path class="gift-ribbon" d="M10 16.2 40 18.2 45 15 15 13Z"/>
        <path d="M5 21 5 40 M5 21 33 23 M35 23 47 15" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width=".7" stroke-linecap="round"/>
        <g stroke="var(--ribbon)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
            <path d="M25 15C9 14 12 3 19 7Q24 10 25 15Z" fill="var(--ribbon)" fill-opacity=".29"/>
            <path d="M25 15C29 3 42 5 36 12Q32 16 25 15Z" fill="var(--ribbon)" fill-opacity=".29"/>
            <path d="M25 15Q20 18 18 25L22 23 23 26Q25 19 27 16" fill="var(--ribbon)" stroke-width=".6"/>
            <path d="M26 15Q32 16 37 21L33 21 32 24Q30 19 25 16" fill="var(--ribbon)" stroke-width=".6"/>
            <ellipse cx="25.6" cy="15" rx="3.1" ry="2.3" fill="var(--ribbon)" stroke-width=".8"/>
        </g>
        <path d="M15 8Q18 7 22 12 M29 12Q34 7 36 8" stroke="#fff" stroke-opacity=".65" stroke-width=".8" fill="none" stroke-linecap="round"/>
    </svg>`;

    const createTree = () => {
            const host = document.createElement('div');
            host.id=treeId;
            host.setAttribute('data-ep-christmas-build', BUILD);
            const shadow=host.attachShadow({mode:'closed'});
            const style=document.createElement('style');
            style.textContent=`
                :host{display:flex;position:relative!important;min-width:0;width:100%;
                    z-index:0!important;isolation:isolate!important;
                    background:transparent!important;filter:none!important;
                    pointer-events:none!important;margin:0!important;padding:7px 0 24px var(--ep-tree-inset,24px)!important;border:0!important;
                    box-sizing:border-box;
                    font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#eef6f1;}
                .scene{position:relative;display:flex;flex-direction:column;flex:1 1 auto;
                    width:100%;max-width:180px;margin:0 0 0 auto;
                    box-sizing:border-box;pointer-events:none;user-select:none;
                    border:1px solid #a17d5a;border-radius:11px;
                    background:repeating-linear-gradient(90deg,transparent 0 19px,#34201929 19px 20px),
                        linear-gradient(155deg,#544034,#81604a 48%,#493125);
                    box-shadow:0 6px 16px #281a1b24,inset 0 0 0 1px #e6c6a324;
                    padding:0;}
                /* Fill the otherwise empty upper wall, with no separate backing. */
                .upper-wall{flex:1 0 56px;display:grid;place-items:center;min-width:0;
                    background:transparent;}
                .scene:focus{outline:none;}
                .greeting{position:relative;width:100%;box-sizing:border-box;text-align:center;padding:4px 5px;
                    background:transparent;
                    font-family:Georgia,'Times New Roman',serif;font-size:clamp(16px,1.35vw,22px);
                    font-weight:700;font-style:italic;line-height:1.04;color:#ffe4a0;
                    text-shadow:0 1px 5px #f7bd5970;pointer-events:none;}
                .greeting-text{display:inline-block;}
                .greeting-text span{display:block;}
                @supports ((background-clip:text) or (-webkit-background-clip:text)){
                    .greeting-text{background:linear-gradient(112deg,#e1a34b 0%,#ffe4a0 22%,
                        #fff8df 31%,#f4c667 39%,#e1a34b 50%,#ffe4a0 72%,#fff8df 81%,#f4c667 89%,#e1a34b 100%);
                        background-size:200% 100%;background-clip:text;-webkit-background-clip:text;
                        color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;
                        filter:drop-shadow(0 1px 2px #3f231c) drop-shadow(0 0 4px #f7bd5970);
                        animation:ep-greeting-shimmer 5.5s linear infinite;}
                }
                .greeting::before,.greeting::after{content:'✦';position:absolute;top:34%;
                    color:#fff3ce;font:11px/1 Georgia,serif;text-shadow:0 0 6px #ffcf7e;
                    animation:ep-greeting-sparkle 3.4s ease-in-out infinite;}
                .greeting::before{left:6px;}.greeting::after{right:6px;animation-delay:-1.7s;}
                @keyframes ep-greeting-shimmer{from{background-position:0% 50%;}to{background-position:200% 50%;}}
                @keyframes ep-greeting-sparkle{0%,100%{opacity:.35;transform:scale(.75);}50%{opacity:1;transform:scale(1.12);}}
                .room-stage{position:relative;flex:0 1 auto;min-height:0;aspect-ratio:180/236;
                    overflow:hidden;border-radius:0 0 10px 10px;
                    background:transparent;}
                /* Anchor the room, tree and presents to the same floor,
                   even when the overview stretches the panel vertically. */
                .room-composition{position:absolute;left:0;bottom:0;width:100%;aspect-ratio:180/236;}
                .room-art{position:absolute;left:0;bottom:0;width:100%;height:auto;display:block;}
                .tree-art{position:absolute;left:0;bottom:2%;display:block;width:77%;
                    height:auto;overflow:visible;filter:drop-shadow(2px 3px 4px rgba(10,25,18,.45));}
                .hearth-glow{animation:ep-hearth-glow 2.4s ease-in-out infinite;}
                .hearth-flames{transform-box:fill-box;transform-origin:center bottom;
                    animation:ep-hearth-flame 1.65s ease-in-out infinite;}
                @keyframes ep-hearth-glow{0%,100%{opacity:.74;}50%{opacity:1;}}
                @keyframes ep-hearth-flame{0%,100%{transform:scale(1,.93) skewX(-2deg);}
                    45%{transform:scale(.94,1.08) skewX(3deg);}70%{transform:scale(1.02,.98) skewX(-1deg);}}
                .window-flake{opacity:var(--window-alpha);
                    animation:ep-window-snow var(--window-duration) linear var(--window-delay) infinite;}
                @keyframes ep-window-snow{
                    0%{transform:translate(0,0);}
                    25%{transform:translate(var(--window-drift),20px);}
                    50%{transform:translate(0,40px);}
                    75%{transform:translate(calc(var(--window-drift) * -1),60px);}
                    100%{transform:translate(0,80px);}
                }
                .bulb{color:var(--bulb-color);fill:currentColor;filter:drop-shadow(0 0 2.5px currentColor);
                    animation:ep-tree-colors 9s linear infinite,ep-tree-twinkle 2.8s ease-in-out infinite;
                    animation-delay:var(--bulb-delay),var(--bulb-delay);}
                @keyframes ep-tree-colors{
                    0%,100%{color:#ffda79;}
                    20%{color:#ff557c;}
                    40%{color:#68deff;}
                    60%{color:#a7ff91;}
                    80%{color:#d39aff;}
                }
                .star{filter:drop-shadow(0 0 5px #f6c95d);animation:ep-tree-star 3.8s ease-in-out infinite;}
                @keyframes ep-tree-twinkle{0%,100%{opacity:.55;}50%{opacity:1;}}
                @keyframes ep-tree-star{0%,100%{opacity:.88;}50%{opacity:1;}}
                .gifts{position:absolute;inset:0;z-index:2;pointer-events:none;}
                .gift{position:absolute;display:block;padding:0;border:0;background:none;
                    height:auto;aspect-ratio:52/50;cursor:pointer;pointer-events:auto;
                    -webkit-tap-highlight-color:transparent;overflow:visible;
                    transform-origin:center 85%;transition:transform .18s ease,filter .18s ease;}
                /* Two larger packages at the back, three smaller ones in front.
                   All positions are relative to the illustrated room's floor. */
                .gift:nth-child(1){left:12%;bottom:10%;width:24%;z-index:1;transform:rotate(-5deg);}
                .gift:nth-child(2){left:43%;bottom:10%;width:23%;z-index:1;transform:rotate(4deg);}
                .gift:nth-child(3){left:3%;bottom:2.8%;width:23%;z-index:2;transform:rotate(-4deg);}
                .gift:nth-child(4){left:27%;bottom:2%;width:27%;z-index:3;transform:rotate(2deg);}
                .gift:nth-child(5){left:54%;bottom:2.8%;width:21%;z-index:2;transform:rotate(5deg);}
                .gift-art{display:block;width:100%;height:auto;overflow:visible;pointer-events:none;
                    filter:drop-shadow(1px 2px 1.5px #20150f80);}
                .gift-paper{fill:var(--gift-color);}
                .gift-ribbon{fill:var(--ribbon);}
                .gift:hover,.gift:focus-visible{transform:translateY(-3px) scale(1.09);
                    filter:brightness(1.18);z-index:5;}
                .gift:focus-visible{outline:2px solid #fff3ad;outline-offset:1px;border-radius:4px;}
                dialog{pointer-events:auto;box-sizing:border-box;width:min(420px,calc(100vw - 36px));
                    max-height:calc(100vh - 40px);overflow:auto;border:1px solid #bba06c;
                    border-radius:17px;padding:0;background:#fcfaf4;color:#263a30;
                    box-shadow:0 18px 70px #0005;font:inherit;}
                dialog::backdrop{background:rgba(15,27,22,.45);}
                .letter{padding:25px 26px 23px;}
                .letter-head{display:flex;align-items:center;justify-content:space-between;gap:12px;}
                .eyebrow{font-size:11px;letter-spacing:1.6px;text-transform:uppercase;font-weight:700;color:#86672d;}
                .close{border:0;background:transparent;color:inherit;font-size:26px;line-height:1;cursor:pointer;padding:4px 7px;border-radius:6px;}
                h2{font-size:25px;line-height:1.2;margin:13px 0 18px;font-weight:750;color:#234d38;}
                .year{font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#86672d;font-weight:750;margin:16px 0 5px;}
                p{font-size:14px;line-height:1.65;margin:0;color:#35443b;}
                .rule{height:1px;background:#d9cdb6;margin-top:17px;}
                .done{display:block;width:100%;margin-top:22px;border:0;background:#246045;color:#fff;
                    padding:10px 14px;border-radius:8px;font:inherit;font-weight:650;font-size:13px;cursor:pointer;}
                .close:focus-visible,.done:focus-visible{outline:2px solid #bc8e3b;outline-offset:2px;}
                @media(prefers-reduced-motion:reduce){
                    .bulb,.star,.hearth-glow,.hearth-flames,.greeting-text,.greeting::before,.greeting::after{animation:none;}
                    .window-flake{animation:none;display:none;}
                    .gift{transition:none;}
                }
            `;
            shadow.appendChild(style);
            const scene=document.createElement('div');
            scene.className='scene';
            scene.tabIndex=-1;
            scene.innerHTML='<div class="upper-wall"><div class="greeting"><span class="greeting-text"><span>Merry</span> <span>Christmas!</span></span></div></div><div class="room-stage"><div class="room-composition">'+roomArt()+treeArt()+'<div class="gifts" role="group" aria-label="Christmas presents"></div></div></div>';
            const gifts=scene.querySelector('.gifts');
            const dialog=document.createElement('dialog');
            dialog.setAttribute('aria-labelledby','ep-reflection-title');
            dialog.innerHTML='<div class="letter"><div class="letter-head"><span class="eyebrow">A Christmas reflection</span><button type="button" class="close" aria-label="Close reflection">×</button></div><h2 id="ep-reflection-title"></h2><div class="year past-year"></div><p class="past"></p><div class="rule"></div><div class="year next-year"></div><p class="next"></p><button type="button" class="done">Close present</button></div>';
            let lastGift=null, keyboardOpened=false;
            const close=()=>{if(dialog.open) dialog.close();};
            dialog.querySelector('.close').addEventListener('click',close);
            dialog.querySelector('.done').addEventListener('click',close);
            dialog.addEventListener('click',event=>{if(event.target===dialog) close();});
            dialog.addEventListener('close',()=>{
                // Native dialog closure (including Escape) can restore keyboard
                // focus styling to a mouse-clicked gift. Return pointer users
                // to the neutral scene; retain accessible focus for keyboard users.
                if(keyboardOpened && lastGift?.isConnected) lastGift.focus({preventScroll:true});
                else if(scene.isConnected) scene.focus({preventScroll:true});
                lastGift=null;
                keyboardOpened=false;
            });
            reflections.forEach((note,i)=>{
                const button=document.createElement('button');
                button.type='button';
                button.className='gift';
                button.setAttribute('aria-label','Open Christmas present '+(i+1));
                button.title='Open a Christmas present';
                button.style.setProperty('--gift-color',note.color);
                button.style.setProperty('--ribbon',note.ribbon);
                button.innerHTML=giftArt();
                button.addEventListener('click',event=>{
                    if(dialog.open) return;
                    keyboardOpened=event.detail===0;
                    const now=new Date();
                    // January/February still belong to the preceding festive season.
                    const year=now.getFullYear()-(now.getMonth()<2?1:0);
                    dialog.querySelector('h2').textContent=note.title;
                    dialog.querySelector('.past-year').textContent='Looking back at '+year;
                    dialog.querySelector('.past').textContent=note.past;
                    dialog.querySelector('.next-year').textContent='Looking ahead to '+(year+1);
                    dialog.querySelector('.next').textContent=note.next;
                    lastGift=button;
                    button.setAttribute('aria-label','Reopen Christmas present '+(i+1));
                    if(!dialog.open) dialog.showModal();
                });
                gifts.appendChild(button);
            });
            shadow.appendChild(scene);
            shadow.appendChild(dialog);
            treeHost=host;
            treeDialog=dialog;
            return host;
    };
    // Return the stable mount node to renderUI, so subsequent analytics
    // refreshes do not detach the overview from its Christmas column.
    const getOverviewMount = overview => {
        if(!treeActive() || overview.classList.contains('ep-mini-mode')){
            if(overviewLayout) removeTree();
            return overview;
        }
        if(overviewLayout && overview.parentNode===overviewLayout) return overviewLayout;
        if(overviewLayout) removeTree();
        ensureLayoutStyles();
        const layout=document.createElement('div');
        layout.id=layoutId;
        if(overview.parentNode) overview.parentNode.insertBefore(layout,overview);
        layout.appendChild(createTree());
        layout.appendChild(overview);
        overviewLayout=layout;
        return layout;
    };
    const syncEffects = () => {
        syncSnowfall();
        if(!treeActive()){
            if(overviewLayout) removeTree();
            return;
        }
        const overview=document.getElementById('ep13');
        if(overview?.isConnected) getOverviewMount(overview);
        else if(overviewLayout && !overviewLayout.isConnected) removeTree();
    };
    const scheduleEffects = () => {
        if(effectsFrame) return;
        effectsFrame=requestAnimationFrame(()=>{
            effectsFrame=0;
            syncEffects();
        });
    };

    let initialized = false;
    const init = () => {
        syncEffects();
        if(initialized) return;
        initialized = true;
        document.addEventListener('visibilitychange',syncEffects);
        // eDays uses SPA navigation; re-evaluate the actual page after route
        // changes or native DOM replacements, coalescing mutations per frame.
        const pageObserver=new MutationObserver(scheduleEffects);
        pageObserver.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class','style']});
        window.addEventListener('popstate',scheduleEffects);
        window.addEventListener('hashchange',scheduleEffects);
        window.addEventListener('resize',scheduleEffects,{passive:true});
        window.addEventListener('storage',event=>{
            if(event.key===SNOWFALL_KEY || event.key===null) syncEffects();
        });
    };
    const setSnowfallEnabled = enabled => {
        if(enabled !== isSnowfallEnabled())
            localStorage.setItem(SNOWFALL_KEY,String(enabled));
    };
    const resetSnowfall = () => localStorage.removeItem(SNOWFALL_KEY);
    globalThis.EPChristmasEffects = Object.freeze({
        build: BUILD, init, getOverviewMount, syncSnowfall: syncEffects, isSnowfallEnabled, setSnowfallEnabled, resetSnowfall
    });
})();
