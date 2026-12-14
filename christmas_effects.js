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


    let initialized = false;
    const init = () => {
        syncSnowfall();
        if(initialized) return;
        initialized = true;
        document.addEventListener('visibilitychange',syncSnowfall);
        window.addEventListener('storage',event=>{
            if(event.key===SNOWFALL_KEY || event.key===null) syncSnowfall();
        });
    };
    const setSnowfallEnabled = enabled => {
        if(enabled !== isSnowfallEnabled())
            localStorage.setItem(SNOWFALL_KEY,String(enabled));
    };
    const resetSnowfall = () => localStorage.removeItem(SNOWFALL_KEY);
    globalThis.EPChristmasEffects = Object.freeze({
        init, syncSnowfall, isSnowfallEnabled, setSnowfallEnabled, resetSnowfall
    });
})();
