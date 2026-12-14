/* eDays Analyzer Pro — Christmas effects
 * Extracted from v31.4. Keep visual effects separate from the Analyzer.
 * Production @require must be pinned to a verified commit; use the
 * christmas-effects-testing branch for unpublished changes.
 */
(function(){
    'use strict';
    if(globalThis.EPChristmasEffects) return;
    const SNOWFALL_KEY = 'ep-snowfall';
    // Site-wide seasonal decoration, independent of the Analyzer's render
    // cycle and Dark Reader stylesheet lifecycle. Never touch timesheet data.
    const isWinterSnowSeason = (date = new Date()) => [11,0,1].includes(date.getMonth());
    const isSnowfallEnabled = () => {
        const saved = localStorage.getItem(SNOWFALL_KEY);
        return saved === null ? isWinterSnowSeason() : saved === 'true';
    };
    const syncSnowfall = () => {
        const id = 'ep-site-snowfall';
        let host = document.getElementById(id);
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
            host.hidden=document.hidden;
        }
    };



    // Christmas tree — isolated from site styles and Dark Reader, like the snow.
    // The existing seasonal preference is the master switch for both effects.
    const treeId = 'ep-christmas-tree';
    let treeHost = null, treeScene = null, treeObserver = null, treeFrame = 0;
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
            ${lights.map(([x,y],i)=>`<circle class="bulb" cx="${x}" cy="${y}" r="${i%4===0?2.9:2.2}" fill="${colors[i%colors.length]}" style="--bulb-delay:-${(i*.37).toFixed(2)}s;--bulb-glow:${colors[i%colors.length]}"/>`).join('')}
            <path class="star" d="M95 3 100 15 113 16 103 24 106 37 95 30 84 37 87 24 77 16 90 15Z" fill="url(#gold)" stroke="#fff1b1" stroke-width="1"/>
        </svg>`;
    };

    const positionTree = () => {
        treeFrame = 0;
        if(!treeHost || !treeScene || treeHost.hidden) return;
        // Anchor to the left of the central timesheet when a gutter exists.
        // On tight layouts, use a small edge-mounted tree instead of resizing
        // or modifying any of eDays' application containers.
        const panel = document.querySelector('#ep13')
            || document.querySelector('[id^="timesheet-day-"]')
            || document.querySelector('#mainTimesheetPanel')
            || document.querySelector('#main_content_wrapper .edays-vue3');
        const rect = panel?.getBoundingClientRect();
        const gutter = rect && rect.width>0 ? Math.max(0,rect.left) : 0;
        const width = Math.min(gutter>=220?192:gutter>=160?144:120,
            Math.max(100,Math.floor(window.innerHeight*.29)));
        const left = Math.max(8,Math.floor(gutter-width-12));
        treeScene.style.setProperty('--tree-width',width+'px');
        treeScene.style.setProperty('--tree-left',left+'px');
    };
    const scheduleTreePosition = () => {
        if(treeHost && !treeFrame) treeFrame = requestAnimationFrame(positionTree);
    };
    const removeTree = () => {
        if(treeFrame) cancelAnimationFrame(treeFrame);
        treeFrame=0;
        treeObserver?.disconnect();
        treeObserver=null;
        if(treeHost) window.removeEventListener('resize',scheduleTreePosition);
        treeHost?.remove();
        treeHost=null;
        treeScene=null;
    };
    const syncTree = () => {
        if(!isSnowfallEnabled()){
            removeTree();
            return;
        }
        if(!document.documentElement || !document.body) return;
        if(treeHost && !treeHost.isConnected) removeTree();
        if(!treeHost){
            const host = document.createElement('div');
            host.id=treeId;
            const shadow=host.attachShadow({mode:'closed'});
            const style=document.createElement('style');
            style.textContent=`
                :host{position:fixed!important;inset:0!important;z-index:2147483645!important;
                    display:block;background:transparent!important;filter:none!important;
                    pointer-events:none!important;margin:0!important;padding:0!important;border:0!important;
                    font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#eef6f1;}
                :host([hidden]){display:none!important;}
                .scene{position:absolute;left:var(--tree-left,8px);top:50%;width:var(--tree-width,120px);
                    transform:translateY(-50%);pointer-events:none;user-select:none;}
                .tree-art{display:block;width:100%;height:auto;overflow:visible;
                    filter:drop-shadow(0 3px 4px rgba(12,48,31,.18));}
                .bulb{filter:drop-shadow(0 0 3px var(--bulb-glow));
                    animation:ep-tree-twinkle 2.8s ease-in-out infinite;
                    animation-delay:var(--bulb-delay);}
                .star{filter:drop-shadow(0 0 5px #f6c95d);animation:ep-tree-star 3.8s ease-in-out infinite;}
                @keyframes ep-tree-twinkle{0%,100%{opacity:.55;}50%{opacity:1;}}
                @keyframes ep-tree-star{0%,100%{opacity:.88;}50%{opacity:1;}}
                .gifts{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));
                    gap:4px;align-items:end;margin:-6px 0 0;position:relative;}
                .gift{grid-column:span 2;position:relative;display:block;width:100%;height:clamp(25px,calc(var(--tree-width,120px)*.25),43px);
                    box-sizing:border-box;cursor:pointer;pointer-events:auto;
                    border:1px solid rgba(255,255,255,.26);border-radius:3px;
                    background:linear-gradient(125deg,rgba(255,255,255,.19),transparent 40%,rgba(0,0,0,.22)),var(--gift-color);
                    box-shadow:0 3px 5px #13241c35,inset 0 1px 0 #ffffff35;
                    transition:transform .18s ease,filter .18s ease;}
                .gift:nth-child(1){grid-column:2/span 2;transform:rotate(-5deg);}
                .gift:nth-child(2){grid-column:4/span 2;transform:rotate(4deg);}
                .gift::before,.gift::after{content:'';position:absolute;pointer-events:none;background:var(--ribbon);}
                .gift::before{width:18%;left:41%;top:0;bottom:0;}
                .gift::after{height:20%;top:30%;left:0;right:0;}
                .bow{position:absolute;left:50%;top:-5px;width:46%;height:9px;transform:translateX(-50%);pointer-events:none;}
                .bow::before,.bow::after{content:'';position:absolute;width:50%;height:8px;
                    border:2px solid var(--ribbon);box-sizing:border-box;top:0;}
                .bow::before{left:0;border-radius:70% 70% 0 70%;transform:rotate(18deg);}
                .bow::after{right:0;border-radius:70% 70% 70% 0;transform:rotate(-18deg);}
                .gift:hover,.gift:focus-visible{transform:translateY(-4px) scale(1.05);filter:brightness(1.14);z-index:2;}
                .gift:focus-visible{outline:2px solid #fff3ad;outline-offset:3px;}
                .gift.opened{box-shadow:0 0 0 1px #e1c47b,0 3px 5px #13241c35;}
                .gift.opened .bow{transform:translateX(-50%) rotate(9deg);}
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
                @media(max-width:700px),(max-height:360px){.scene{display:none;}}
                @media(prefers-reduced-motion:reduce){.bulb,.star{animation:none;}.gift{transition:none;}}
            `;
            shadow.appendChild(style);
            const scene=document.createElement('div');
            scene.className='scene';
            scene.innerHTML=treeArt()+'<div class="gifts" role="group" aria-label="Christmas presents"></div>';
            const gifts=scene.querySelector('.gifts');
            const dialog=document.createElement('dialog');
            dialog.setAttribute('aria-labelledby','ep-reflection-title');
            dialog.innerHTML='<div class="letter"><div class="letter-head"><span class="eyebrow">A Christmas reflection</span><button type="button" class="close" aria-label="Close reflection">×</button></div><h2 id="ep-reflection-title"></h2><div class="year past-year"></div><p class="past"></p><div class="rule"></div><div class="year next-year"></div><p class="next"></p><button type="button" class="done">Close present</button></div>';
            let lastGift=null;
            const close=()=>{if(dialog.open) dialog.close();};
            dialog.querySelector('.close').addEventListener('click',close);
            dialog.querySelector('.done').addEventListener('click',close);
            dialog.addEventListener('click',event=>{if(event.target===dialog) close();});
            dialog.addEventListener('close',()=>lastGift?.focus());
            reflections.forEach((note,i)=>{
                const button=document.createElement('button');
                button.type='button';
                button.className='gift';
                button.setAttribute('aria-label','Open Christmas present '+(i+1));
                button.title='Open a Christmas present';
                button.style.setProperty('--gift-color',note.color);
                button.style.setProperty('--ribbon',note.ribbon);
                button.innerHTML='<span class="bow" aria-hidden="true"></span>';
                button.addEventListener('click',()=>{
                    const now=new Date();
                    // January/February still belong to the preceding festive season.
                    const year=now.getFullYear()-(now.getMonth()<2?1:0);
                    dialog.querySelector('h2').textContent=note.title;
                    dialog.querySelector('.past-year').textContent='Looking back at '+year;
                    dialog.querySelector('.past').textContent=note.past;
                    dialog.querySelector('.next-year').textContent='Looking ahead to '+(year+1);
                    dialog.querySelector('.next').textContent=note.next;
                    lastGift=button;
                    button.classList.add('opened');
                    button.setAttribute('aria-label','Reopen Christmas present '+(i+1));
                    if(!dialog.open) dialog.showModal();
                });
                gifts.appendChild(button);
            });
            shadow.appendChild(scene);
            shadow.appendChild(dialog);
            treeHost=host;
            treeScene=scene;
            host.hidden=document.hidden;
            document.documentElement.appendChild(host);
            treeObserver=new MutationObserver(scheduleTreePosition);
            treeObserver.observe(document.body,{childList:true,subtree:true});
            window.addEventListener('resize',scheduleTreePosition,{passive:true});
        }
        treeHost.hidden=document.hidden;
        scheduleTreePosition();
    };
    const syncEffects = () => {
        syncSnowfall();
        syncTree();
    };

    let initialized = false;
    const init = () => {
        syncEffects();
        if(initialized) return;
        initialized = true;
        document.addEventListener('visibilitychange',syncEffects);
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
        init, syncSnowfall: syncEffects, isSnowfallEnabled, setSnowfallEnabled, resetSnowfall
    });
})();
