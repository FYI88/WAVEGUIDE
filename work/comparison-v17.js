/* WAVEG comparison workbench. Uses original, independent EM and water solvers. */
(()=>{
const $=id=>document.getElementById(id),tabs=$('tabs');
if(!tabs||!window.WL||!window.WLW)return;
const launch=document.createElement('button');launch.id='v17compare';launch.textContent='EM ↔ Water';launch.title='Open normalized linked experiments';launch.setAttribute('aria-expanded','false');tabs.insertBefore(launch,$('gfb'));
const panel=document.createElement('section');panel.id='v17comparepanel';panel.hidden=true;panel.setAttribute('role','region');panel.setAttribute('aria-label','Linked EM and water experiments');
const side=(id,title)=>'<article><h3>'+title+'</h3><div id="lc_'+id+'_setup"></div><div class="lcmetric" id="lc_'+id+'_metrics"></div><canvas id="lc_'+id+'_plot" width="480" height="210" aria-label="Centerline instantaneous field and RMS envelope"></canvas><div id="lc_'+id+'_note"></div></article>';
panel.innerHTML='<header><div><h2>EM ↔ Water · linked experiments</h2><p>Independent models, common dimensionless comparison.</p></div><button id="lc_close" aria-label="Close linked comparison">×</button></header><div class="lctool"><button id="lc_link">Match water to EM</button><button id="lc_reset">Reset both</button><button id="lc_play" aria-pressed="false">Run both</button><button id="lc_step">Advance ¼ source cycle</button></div><div id="lc_status" role="status"></div><div class="lcgrid">'+side('e','EM waveguide')+side('w','Water flume')+'</div><p class="lccaveat">The curves use x/λ relative to the start of the transition and independently normalized field and envelope snapshots. Not absolute amplitude; relative field/envelope amplitude is illustrative. Cyan: instantaneous field; gold: RMS-derived envelope. R/T/A/S are independent port estimates; S is a signed storage rate. Pulse readings are not full-packet coefficients. Shallow water is non-dispersive and has no fundamental TE₁₀-style cutoff; EM is dispersive near cutoff. Matching profile and L/λ does not imply matching power coefficients.</p>';
document.body.appendChild(panel);
let running=false,opened=false,wasE=false,wasW=false,progressE=0,progressW=0;
const fmt=(x,d=2)=>Number.isFinite(x)?x.toFixed(d):'—';
const perc=x=>Number.isFinite(x)?(x*100).toFixed(2)+'%':'—';
const profile={abrupt:'Abrupt',lin:'Linear',cos:'Raised cosine',exp:'Exponential',qw:'Quarter-wave'};
const state=()=>{
 const d=WL._dbg,c=d.physicsConfig(),w=WLW.P,eg=GF_E(),wg=GF_W(),ew=EB_E(),ww=EB_W();
 const eLam=eg.vals.vgA>0?eg.vals.lgA/.5715:NaN,eL=d.transitionLen(c.prof),wLam=w.T,wL=w.prof==='abrupt'||w.sc==='straight'?0:w.L;
 return {c,w,eg,wg,ew,ww,eLam,eL,wLam,wL,eRatio:eL/eLam,wRatio:wL/wLam};
};
function displaySide(id,p,b,profileName,setup,L,lam,prog,cw){
 $('lc_'+id+'_setup').textContent=profileName+' · '+setup+' · upstream λ = '+fmt(lam)+' grid cells · L/λ = '+fmt(L/lam)+' · advanced '+fmt(prog,1)+' source cycles';
 const usable=b.ok&&cw&&!b.pulse,values=['R','T','A','S','res'];$('lc_'+id+'_metrics').innerHTML=values.map(k=>'<div><small>'+({R:'Reflected',T:'Transmitted',A:'Absorbed',S:'Stored rate',res:'Closure gap'}[k])+'</small><b>'+(!usable?'—':(k==='T'&&b.est?'≈ ':'')+perc(b[k]))+'</b></div>').join('');
 $('lc_'+id+'_note').textContent=!cw?'Pulse: no integrated full-packet result shown.':!b.ok?'Measuring / inadequate signal · '+fmt((b.prog||0)*100,0)+'% readiness.':b.est?'Estimated from standing wave; T inferred.':Math.abs(b.res)>.03?'Check energy closure before interpreting values.':'Port estimates; interpretation is model-dependent.';
}
function plot(id,snap,lambda,transition,scale,color){
 const cv=$('lc_'+id+'_plot'),g=cv.getContext('2d'),W=cv.width,H=cv.height,lo=-2,hi=3;
 g.fillStyle='#101c2a';g.fillRect(0,0,W,H);
 g.strokeStyle='#41546b';g.lineWidth=1;g.beginPath();g.moveTo(30,H/2);g.lineTo(W-12,H/2);g.stroke();
 const x=v=>30+(v-lo)/(hi-lo)*(W-42),y=v=>H/2-v*(H-48)/2;
 if(!Number.isFinite(lambda)||lambda<=0)return;
 const mark=x(0);g.strokeStyle='#8cabc8';g.beginPath();g.moveTo(mark,16);g.lineTo(mark,H-28);g.stroke();
 g.fillStyle='#91abc6';g.font='11px sans-serif';for(let i=lo;i<=hi;i++)g.fillText(String(i),x(i)-3,H-8);g.fillText('x/λ',W-36,14);
 const A=snap.axis||[],E=snap.xy?.[0]?.series?.[0]?.pts||[],end=snap.axisX?.[1]||1;
 let max=Math.max(1e-9,...E.map(v=>Math.abs(v[1])),...Array.from(A,Math.abs));
 function line(pts,col){g.beginPath();let started=false;for(const [a,b] of pts){if(!Number.isFinite(a)||!Number.isFinite(b)||a<lo||a>hi)continue;started?g.lineTo(x(a),y(b/max)):g.moveTo(x(a),y(b/max));started=true}g.strokeStyle=col;g.lineWidth=1.6;g.stroke()}
 line(Array.from(A,(b,i)=>[(i/A.length*end/scale-transition)/lambda,b]),color);
 line(E.map(([a,b])=>[(a/scale-transition)/lambda,b]),'#ffd47a');
 line(E.map(([a,b])=>[(a/scale-transition)/lambda,-b]),'#ffd47a');
}
function refresh(){
 if(!opened)return;
 const a=state(),{c,w,eg,wg,ew,ww,eLam,eL,wLam,wL}=a;
 displaySide('e',eg,ew,profile[c.prof]||c.prof,c.f.toFixed(2)+' GHz'+(c.circ?' · TM₀₁':' · TE₁₀'),eL,eLam,progressE,$('mode').value==='cw');
 displaySide('w',wg,ww,profile[w.prof]||w.prof,w.sc+' · T='+w.T+' normalized',wL,wLam,progressW,w.cw);
 plot('e',eg,eLam,160,.5715,'#5ee1ff');plot('w',wg,wLam,120,1,'#60dfcb');
}
const setPlay=(id,v)=>{const b=$(id);if((b.getAttribute('aria-pressed')==='true')!==v)b.click()};
function setControl(id,v,kind='change'){const b=$(id);b.value=String(v);b['on'+kind]?.({target:b})}
function runCycle(fraction){
 const a=state(),ne=Math.max(1,Math.round(fraction*600/(a.c.f*.5715))),nw=Math.max(1,Math.round(fraction*a.w.T/.5));
 WL._dbg.run(ne);WLW.run(nw);progressE+=ne*a.c.f*.5715/600;progressW+=nw*.5/a.w.T;
}
function refreshModels(){try{WL._dbg.modes();WLW.refreshComparison?.()}catch(e){}}
function resetBoth(){$('lc_step').disabled=false;$('rst').click();$('w_rst').click();progressE=progressW=0;refresh()}
$('lc_reset').onclick=()=>{running=false;$('lc_play').textContent='Run both';$('lc_play').setAttribute('aria-pressed','false');resetBoth();$('lc_status').textContent='Both independent simulations restarted.'};
$('lc_link').onclick=()=>{
 const a=state(),{c,w,eRatio}=a,b=$('w_L');
 if(c.circ||c.rev||c.slOn||c.irOn||!['abrupt','lin','cos'].includes(c.prof)||!Number.isFinite(eRatio)){ $('lc_status').textContent='Link requires a propagating rectangular EM expansion, without iris/slab, and abrupt/linear/cosine profile.';return}
 const desired=eRatio*w.T,lo=Number(b.getAttribute('min')),hi=Number(b.getAttribute('max'));
 if(c.prof!=='abrupt'&&(desired<lo||desired>hi)){ $('lc_status').textContent='Cannot match L/λ inside water taper slider bounds; adjust EM frequency/length or water period first.';return}
 running=false;$('lc_play').textContent='Run both';$('lc_play').setAttribute('aria-pressed','false');
 setControl('w_sc','width');setControl('w_prof',c.prof);if(c.prof!=='abrupt')setControl('w_L',Math.round(desired),'input');
 setControl('w_mode',$('mode').value);resetBoth();$('lc_status').textContent='Matched expansion, profile, excitation and L/λ (within water grid rounding). Width ratios remain independent.';
};
$('lc_step').onclick=()=>{if(running)return;runCycle(.25);refresh()};
$('lc_play').onclick=()=>{running=!running;$('lc_play').textContent=running?'Pause both':'Run both';$('lc_play').setAttribute('aria-pressed',String(running));$('lc_step').disabled=running};
function open(){
 if(opened)return;opened=true;wasE=$('play').getAttribute('aria-pressed')==='true';wasW=$('w_play').getAttribute('aria-pressed')==='true';setPlay('play',false);setPlay('w_play',false);panel.hidden=false;launch.setAttribute('aria-expanded','true');$('lc_status').textContent='Existing experiments loaded. Reset both to begin a common clock.';progressE=progressW=0;refresh()
}
function close(){opened=false;running=false;panel.hidden=true;launch.setAttribute('aria-expanded','false');$('lc_play').textContent='Run both';$('lc_play').setAttribute('aria-pressed','false');$('lc_step').disabled=false;setPlay('play',wasE);setPlay('w_play',wasW);refreshModels();launch.focus?.()}
launch.onclick=()=>opened?close():open();$('lc_close').onclick=close;document.addEventListener('keydown',e=>{if(opened&&e.key==='Escape')close()});
setInterval(()=>{if(!opened)return;if(running)runCycle(.1);refresh()},100);
window.WLCOMP={state,open,close,refresh,runCycle};
})();
