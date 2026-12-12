// Reflection explorer: explanatory model driven by settled live input-plane power.
// Separate from FDTD and rendering; no mutation of physical configuration.
(()=>{
const $=id=>document.getElementById(id), root=document.createElement('section');
root.id='v17reflection';root.className='vsection';
root.innerHTML=`<h3>Reflection explorer <span class="accent">LIVE + MODEL</span></h3>
<div class="r17values"><div>Reflected power R<b id="r17R">—</b></div><div>Amplitude |Γ|<b id="r17G">—</b></div><div>Standing-wave ratio<b id="r17S">—</b></div></div>
<div id="r17status" role="status">Waiting for settled input-plane measurement.</div>
<canvas id="r17canvas" width="560" height="322" aria-label="Illustrative incident and reflected waves, their sum and stationary amplitude envelope"></canvas>
<div class="r17legend"><span style="--c:#35d39a">Incident →</span><span style="--c:#ff5d73">Reflected ←</span><span style="--c:#e9edf6">Sum</span><span style="--c:#ffca68">Envelope</span></div>
<label>Model phase <b id="r17phasevalue">0°</b><input id="r17phase" type="range" min="0" max="360" value="0"></label>
<div class="btns"><button id="r17animate" aria-pressed="true">Animate diagram</button><button id="r17loupe">Open live 3D loupe</button></div>
<p id="r17note">Normalized, idealized single-mode diagram. Uses measured |Γ|, but the reflected phase is illustrative, not measured. Distance is in guided wavelengths; phase and animation speed are visual only.</p>
<details><summary>Reading the waves & geometry</summary><p>R = |Γ|² (power fraction). At a voltage/field maximum, amplitudes add; at a minimum, they subtract. Max/min = (1 + |Γ|)/(1 − |Γ|). Complete cancellation requires equal amplitudes. A standing-wave pattern does not absorb energy.</p><p>Field surface height and vector length are normalized visual amplitudes, not guide height. Blue/orange indicate signed field; vector overlays are instantaneous. A material or CAD appearance is not an electromagnetic boundary model.</p></details>`;
const host=$('v16em'),before=$('v16probes');if(!host||!before)return;host.insertBefore(root,before);
const cv=$('r17canvas'),ctx=cv.getContext('2d');let phase=0,animate=true,raf=0,last=0;
const pct=x=>(100*x).toFixed(1)+'%';
function draw(t){
raf=requestAnimationFrame(draw);if(root.offsetParent===null||window.LAB!=='E'||t-last<45)return;const dt=last?Math.min(100,t-last):0;last=t;
if(animate){phase=(phase+dt*.07)%360;$('r17phase').value=Math.round(phase)}$('r17phasevalue').textContent=Math.round(phase)+'°';
const b=window.EB_E?.(), cfg=window.WL?._dbg?.physicsConfig?.()||{}, supported=b?.ok&&!b.pulse&&!b.est&&!cfg.circ&&Number.isFinite(b.R);
const g=supported?Math.sqrt(Math.max(0,Math.min(1,b.R))):null;
$('r17R').textContent=supported?pct(b.R):'—';
$('r17G').textContent=supported?g.toFixed(3):'—';
$('r17S').textContent=supported?(g<.999?((1+g)/(1-g)).toFixed(2):'∞'):'—';
$('r17status').textContent=cfg.circ?'Circular TM₀₁: TE₁₀ diagram unavailable.':b?.pulse?'Continuous wave required for standing-wave model.':supported?'Input-plane FDTD power · normalized single-mode illustration': 'Settling measurement · '+Math.round((b?.prog||0)*100)+'%';
const W=cv.width,H=cv.height,L=46,R=14,U=28,D=38,w=W-L-R,h=H-U-D, X=x=>L+x*w/2,Y=y=>U+h/2-y*h/4.5;
ctx.clearRect(0,0,W,H);ctx.fillStyle='#101723';ctx.fillRect(0,0,W,H);ctx.font='17px system-ui';ctx.fillStyle='#a1b3cb';ctx.fillText('Relative field amplitude',L,18);
ctx.strokeStyle='#29384a';ctx.lineWidth=1;
for(let x=0;x<=2.01;x+=.25){ctx.beginPath();ctx.moveTo(X(x),U);ctx.lineTo(X(x),H-D);ctx.stroke();if(x%0.5===0){ctx.fillStyle='#a1b3cb';ctx.textAlign='center';ctx.fillText(x.toFixed(1)+'λg',X(x),H-12)}}
ctx.textAlign='right';for(let y=-2;y<=2;y++){ctx.beginPath();ctx.moveTo(L,Y(y));ctx.lineTo(W-R,Y(y));ctx.stroke();ctx.fillStyle='#a1b3cb';ctx.fillText(y,L-8,Y(y)+5)}ctx.textAlign='left';
if(g===null){ctx.fillStyle='#a1b3cb';ctx.textAlign='center';ctx.fillText('No valid settled reflection reading',W/2,H/2);ctx.textAlign='left';return}
const p=phase*Math.PI/180,k=2*Math.PI,I=x=>Math.cos(k*x-p),B=x=>g*Math.cos(k*x+p),A=x=>Math.sqrt(1+g*g+2*g*Math.cos(2*k*x));
function trace(fn,col,width,dash=[]){ctx.beginPath();for(let j=0;j<=400;j++){const x=j/200; j?ctx.lineTo(X(x),Y(fn(x))):ctx.moveTo(X(x),Y(fn(x)))}ctx.setLineDash(dash);ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke();ctx.setLineDash([])}
trace(A,'#ffca68',2,[8,5]);trace(x=>-A(x),'#ffca68',2,[8,5]);trace(I,'#35d39a',2.4);trace(B,'#ff5d73',2.4);trace(x=>I(x)+B(x),'#e9edf6',3);
}
$('r17animate').onclick=()=>{animate=!animate;$('r17animate').setAttribute('aria-pressed',String(animate))};
$('r17phase').oninput=e=>{phase=+e.target.value;animate=false;$('r17animate').setAttribute('aria-pressed','false')};
$('r17loupe').onclick=()=>{const el=$('o_lp');if(el&&el.getAttribute('aria-pressed')!=='true')el.click()};
window.ReflectionV17={get phase(){return phase},get animated(){return animate}};raf=requestAnimationFrame(draw);
})();
