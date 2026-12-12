// V17: scientific controls and field views inside the existing solver closure.
const workbench=document.createElement('section');
workbench.id='water-workbench';workbench.hidden=true;
workbench.style.cssText='position:fixed;z-index:98;top:70px;right:12px;width:min(510px,calc(100vw - 24px));max-height:calc(100dvh - 95px);overflow:auto;padding:16px;background:#101e30f5;border:1px solid #476682;border-radius:14px;box-shadow:0 12px 40px #0009;color:#eaf4ff;font:13px system-ui';
workbench.innerHTML=`<div style="display:flex;align-items:center;justify-content:space-between;gap:10px"><strong style="font-size:18px">Water field explorer</strong><button id="w_closebox">Close</button></div>
<p style="color:#aabbce">Linear shallow-water model · normalized grid and time · g = 1 · Δt = 0.5 · Δx = 1</p>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px" id="w_params"></div>
<div style="display:flex;gap:6px;flex-wrap:wrap;margin:10px 0"><button id="w_step">Single step</button><button id="w_foam" aria-pressed="true">Foam on</button><button id="w_snapshot">Copy experiment</button></div>
<div id="w_ideal" style="padding:10px;background:#081321;border-radius:8px;line-height:1.6"></div>
<p><label>Field <select id="w_layer"><option value="eta">Surface elevation η</option><option value="h">Depth h</option><option value="c">Wave speed √h</option><option value="u">Flow velocity (magnitude + arrows)</option><option value="q">Discharge (magnitude + arrows)</option><option value="E">Instantaneous energy density</option><option value="F">Axial instantaneous energy flux</option></select></label></p>
<canvas id="w_map" width="450" height="160" style="display:block;width:100%;border:1px solid #476682;touch-action:none" aria-label="Water field heatmap. Drag near either colored vertical line to reposition probe."></canvas>
<div id="w_scale" style="color:#b9cadc;font-size:11px"></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">
<label>Probe A (upstream) <input id="w_pA" type="range" min="40" max="115" value="85" style="width:100%"></label>
<label>Probe B (downstream) <input id="w_pB" type="range" min="125" max="265" value="212" style="width:100%"></label>
<label>Slice <select id="w_sliceaxis"><option value="cross">Transverse at x</option><option value="axial">Axial at y</option></select></label>
<label>Slice position <input id="w_slice" type="range" value="120" min="0" max="299" style="width:100%"></label></div>
<canvas id="w_section" width="450" height="106" style="width:100%;display:block" aria-label="Selected field cross section"></canvas>
<div id="w_probes" style="line-height:1.6;font-size:12px"></div>
<canvas id="w_signals" width="450" height="120" style="width:100%;display:block" aria-label="Probe elevation and axial velocity history"></canvas>
<p style="font-size:11px;color:#aabbce">Probe traces are local samples, not plane power measurements. Flux monitor uses separate fixed port planes and CW averages. Finite-width modes, damped boundaries, near-field components and poor closure limit junction predictions. Pulse coefficients withheld pending integrated-arrival validation.</p>`;
document.body.appendChild(workbench);
const wbOpen=v=>{workbench.hidden=!v;$('workbench').setAttribute('aria-expanded',String(v))};
$('workbench').onclick=()=>wbOpen(workbench.hidden);$('closebox').onclick=()=>wbOpen(false);
const params=[['w1','Input width (cells)',12,80,2],['w2','Output width (cells)',12,88,2],['depth','Shelf depth ratio',.15,1,.05],['amp','Source amplitude / step',.005,.1,.005],['friction','Bottom friction / time',0,.025,.001]];
for(const [k,label,min,max,ds] of params){const el=document.createElement('label');el.textContent=label+' ';const b=document.createElement('b');el.append(b);const inp=document.createElement('input');inp.type='range';inp.min=min;inp.max=max;inp.step=ds;inp.value=P[k];inp.style.width='100%';inp.id='w_cfg_'+k;b.textContent=Number(P[k]).toFixed(ds<1?3:0);inp.oninput=()=>{P[k]=+inp.value;b.textContent=Number(P[k]).toFixed(ds<1?3:0);rebuild()};el.append(inp);$('params').append(el)}
$('foam').onclick=()=>{P.foam=!P.foam;wm.material.uniforms.foamOn.value=P.foam?1:0;$('foam').textContent=P.foam?'Foam on':'Foam off';$('foam').setAttribute('aria-pressed',String(P.foam))};
$('step').onclick=()=>{if(P.play)$('play').click();step();upd();drawEnv();drawWorkbench()};
$('snapshot').onclick=async()=>{const cfg=JSON.stringify({model:'WAVEG v17 normalized shallow-water',settings:P,probeA:+$('pA').value,probeB:+$('pB').value,tick,energy:EB_W()},null,2);try{await navigator.clipboard.writeText(cfg);$('snapshot').textContent='Copied'}catch{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([cfg],{type:'application/json'}));a.download='water-experiment.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}};
const wt={A:[],B:[],last:-1,arrivalA:null,arrivalB:null};
window.WLW.clearProbes=()=>{wt.A=[];wt.B=[];wt.last=-1;wt.arrivalA=wt.arrivalB=null};
const probe=(x)=>{const k=49*NX+x;return {eta:eta[k],u:(u[k]+u[k+1])*.5,h:h[k],wet:!!wet[k]}};
const probeSample=()=>{if(tick===wt.last)return;wt.last=tick;for(const n of ['A','B']){const d=probe(+$('p'+n).value);if(!d.wet)continue;if(wt['arrival'+n]===null&&Math.abs(d.eta)>P.amp*.025)wt['arrival'+n]=tick*DT;wt[n].push([tick*DT,d.eta,d.u]);if(wt[n].length>360)wt[n].shift()}};
{const prev=step;step=function(){prev();if(tick%4===0)probeSample()}}
for(const n of ['A','B'])$('p'+n).oninput=()=>{wt[n]=[];wt['arrival'+n]=null;drawWorkbench()};
$('sliceaxis').onchange=()=>{$('slice').max=$('sliceaxis').value==='cross'?NX-1:NY-1;$('slice').value=$('sliceaxis').value==='cross'?X0:49;drawWorkbench()};
$('layer').onchange=$('slice').oninput=()=>drawWorkbench();
const map=$('map');let dragProbe=null;map.addEventListener('pointerdown',e=>{const b=map.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*NX;dragProbe=Math.abs(x-(+$('pA').value))<Math.abs(x-(+$('pB').value))?'A':'B';map.setPointerCapture(e.pointerId);moveProbe(e)});
function moveProbe(e){if(!dragProbe)return;const b=map.getBoundingClientRect(),p=$('p'+dragProbe);p.value=Math.round(clamp((e.clientX-b.left)/b.width*NX,+p.min,+p.max));p.oninput()}
map.addEventListener('pointermove',moveProbe);map.addEventListener('pointerup',()=>dragProbe=null);map.addEventListener('pointercancel',()=>dragProbe=null);
const fmt=(v,d=3)=>Number.isFinite(v)?v.toFixed(d):'—',pct=v=>Number.isFinite(v)?(100*v).toFixed(2)+'%':'—';
function cellVal(i,j,mode){const k=j*NX+i;if(!wet[k])return NaN;const e=eta[k],d=h[k],a=(u[k]+(i<NX-1?u[k+1]:0))/2,b=(v[k]+(j<NY-1?v[k+NX]:0))/2;switch(mode){case'eta':return e;case'h':return d;case'c':return Math.sqrt(d);case'u':return Math.hypot(a,b);case'q':return d*Math.hypot(a,b);case'E':return .5*(e*e+d*(a*a+b*b));default:return e*d*a}}
const canvasGraph=(canvas,series,xLabel)=>{const c=canvas.getContext('2d'),W=canvas.width,H=canvas.height;c.clearRect(0,0,W,H);c.fillStyle='#081321';c.fillRect(0,0,W,H);let max=1e-9;for(const [s] of series)for(const y of s)if(Number.isFinite(y))max=Math.max(max,Math.abs(y));c.strokeStyle='#53667a';c.beginPath();c.moveTo(8,H/2);c.lineTo(W-8,H/2);c.stroke();for(const [s,color] of series){c.strokeStyle=color;c.beginPath();let pen=false;s.forEach((y,i)=>{if(!Number.isFinite(y)){pen=false;return}const px=8+(W-16)*i/Math.max(1,s.length-1),py=H/2-y/max*(H/2-18);pen?c.lineTo(px,py):c.moveTo(px,py);pen=true});c.stroke()}c.font='11px system-ui';c.fillStyle='#afc5da';c.fillText(xLabel+' · ±'+fmt(max),8,H-4)};
const mc=map.getContext('2d');
function drawWorkbench(){if(workbench.hidden||window.LAB!=='W')return;
const ideal=P.sc==='beach'?null:((P.w1-(P.sc==='width'?P.w2:P.w1)*Math.sqrt(P.sc==='shelf'?P.depth:1))/(P.w1+(P.sc==='width'?P.w2:P.w1)*Math.sqrt(P.sc==='shelf'?P.depth:1)))**2;
const eb=EB_W();$('ideal').textContent='Ideal abrupt long-wave R: '+pct(ideal===null?NaN:ideal)+' · '+(P.prof==='abrupt'||P.sc==='straight'?'reference estimate':'not a taper prediction')+' | Numerical CW port R: '+(eb.ok?pct(eb.R):'not settled / unavailable')+' · T: '+(eb.ok?pct(eb.T):'—')+' · A: '+(eb.ok?pct(eb.A):'—')+' · storage: '+(eb.ok?pct(eb.S):'—')+' · residual: '+(eb.ok?pct(eb.res):'—')+' | CFL bound ≤ 0.71'+(eb.ok&&Math.abs(eb.res)>.05?' · poor closure':'');
const mode=$('layer').value,signed=mode==='eta'||mode==='F',W=map.width,H=map.height,field=new Float32Array(N);let m=0;
for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*NX+i,y=cellVal(i,j,mode);field[k]=y;if(Number.isFinite(y))m=Math.max(m,Math.abs(y))}if(mode==='h'||mode==='c')m=1;m=Math.max(1e-9,m);
mc.fillStyle='#202d3b';mc.fillRect(0,0,W,H);
const image=mc.createImageData(W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const z=field[Math.floor(y/H*NY)*NX+Math.floor(x/W*NX)],p=4*(y*W+x),a=Math.min(1,Math.abs(z)/m),col=!Number.isFinite(z)?[47,51,55]:z<0?[53,147,250]:[255,173,65];image.data[p]=Number.isFinite(z)?12+(col[0]-12)*a:col[0];image.data[p+1]=Number.isFinite(z)?24+(col[1]-24)*a:col[1];image.data[p+2]=Number.isFinite(z)?43+(col[2]-43)*a:col[2];image.data[p+3]=255}mc.putImageData(image,0,0);
if(mode==='u'||mode==='q')for(let j=5;j<NY;j+=10)for(let i=8;i<NX;i+=12){const k=j*NX+i;if(!wet[k])continue;const a=(u[k]+u[k+1])/2,b=(v[k]+v[k+NX])/2,g=mode==='q'?h[k]:1,dx=a*g/m*9,dy=b*g/m*9,x=i/NX*W,y=j/NY*H;mc.strokeStyle='#fff';mc.beginPath();mc.moveTo(x,y);mc.lineTo(x+dx,y+dy);mc.lineTo(x+dx*.65-dy*.22,y+dy*.65+dx*.22);mc.stroke()}
const line=(x,color,label)=>{mc.strokeStyle=color;mc.fillStyle=color;mc.beginPath();mc.moveTo(x/NX*W,0);mc.lineTo(x/NX*W,H);mc.stroke();mc.fillText(label,x/NX*W+3,12)};mc.font='11px system-ui';line(X0,'#ffffff','J');if(P.prof!=='abrupt'&&P.sc!=='straight')line(X0+P.L,'#ffffff','End');line(+$('pA').value,'#49e8dd','A');line(+$('pB').value,'#dc9cff','B');$('scale').textContent=(signed?'Blue −':'Dark 0')+' · gold +'+fmt(m)+' · normalized · x: 0–299 cells';
const cross=$('sliceaxis').value==='cross',at=+$('slice').value,arr=Array.from({length:cross?NY:NX},(_,i)=>cross?field[i*NX+at]:field[at*NX+i]);canvasGraph($('section'),[[arr,'#ffc76a']],(cross?'Across y at x=':'Along x at y=')+at);
const ap=probe(+$('pA').value),bp=probe(+$('pB').value);
$('probes').textContent='A: η '+(ap.wet?fmt(ap.eta):'dry')+' · u '+fmt(ap.u)+' · arrival '+fmt(wt.arrivalA,1)+' | B: η '+(bp.wet?fmt(bp.eta):'dry')+' · u '+fmt(bp.u)+' · arrival '+fmt(wt.arrivalB,1)+' | time '+fmt(tick*DT,1);
canvasGraph($('signals'),[[wt.A.map(a=>a[1]),'#49e8dd'],[wt.A.map(a=>a[2]),'#158a95'],[wt.B.map(a=>a[1]),'#dc9cff'],[wt.B.map(a=>a[2]),'#9462c0']],'History · cyan A / purple B · darker velocity');
}
window.WLW.experiment=()=>({params:{...P},tick,idealR:P.sc==='beach'?null:((P.w1-(P.sc==='width'?P.w2:P.w1)*Math.sqrt(P.sc==='shelf'?P.depth:1))/(P.w1+(P.sc==='width'?P.w2:P.w1)*Math.sqrt(P.sc==='shelf'?P.depth:1)))**2});
setInterval(()=>{if(window.LAB!=='W'&&!workbench.hidden)wbOpen(false);drawWorkbench()},180);
// Cosmetic flume apparatus. All positions use the existing display scale and bed;
// these objects do not participate in the wet mask or the numerical solution.
const apparatus=new THREE.Group();apparatus.name='Laboratory flume (cosmetic)';sc.add(apparatus);
const metal=new THREE.MeshStandardMaterial({color:0x36536b,metalness:.5,roughness:.48});
const glass=new THREE.MeshBasicMaterial({color:0x84dffc,transparent:true,opacity:.14,depthWrite:false,side:THREE.DoubleSide});
const rim=new THREE.LineBasicMaterial({color:0x8cbcd2,transparent:true,opacity:.75});
const markerMat=new THREE.LineBasicMaterial({color:0xffd58a});
const shaftMat=new THREE.MeshStandardMaterial({color:0xa7bac3,metalness:.75,roughness:.3});
function flumeBox(w,hh,d,x,y,z,mat){const o=new THREE.Mesh(new THREE.BoxGeometry(w,hh,d),mat);o.position.set(x,y,z);apparatus.add(o);return o}
function flumeLine(pts,mat){const g=new THREE.BufferGeometry().setFromPoints(pts.map(p=>new THREE.Vector3(...p)));const l=new THREE.Line(g,mat);apparatus.add(l);return l}
const flumeRails=[[],[]],glassBanks=[];
for(let side=0;side<2;side++){const z=(side?1:-1)*1.51;glassBanks.push(flumeBox(9.04,.84,.018,0,-.12,z,glass));flumeBox(9.08,.055,.065,0,.30,z,metal);flumeBox(9.08,.06,.075,0,-.55,z,metal);for(let i=0;i<5;i++)flumeBox(.048,.85,.05,-4.45+2.225*i,-.125,z,shaftMat);flumeLine([[-4.5,.33,z],[4.5,.33,z]],rim)}
flumeBox(.06,.11,3.08,-4.49,-.55,0,metal);flumeBox(.06,.11,3.08,4.49,-.55,0,metal);
const paddle=flumeBox(.035,.57,.85,X(XS),-.23,0,shaftMat);paddle.material=paddle.material.clone();paddle.material.color.setHex(0x7a9ba8);
const paddleRod=flumeBox(.88,.045,.045,X(XS)-.45,.13,0,shaftMat);
function junctionMarker(){const o=new THREE.Group();apparatus.add(o);for(const z of [-1.54,1.54]){const k=new THREE.Mesh(new THREE.BoxGeometry(.034,.37,.034),shaftMat);k.position.set(0,.47,z);o.add(k)}const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,.65,-1.54),new THREE.Vector3(0,.65,1.54)]),l=new THREE.Line(g,markerMat);o.add(l);return o}
const junctionStart=junctionMarker(),junctionEnd=junctionMarker();
// Depth gauge on far bank, scaled to the rendered bed (DD per normalized unit).
for(let i=0;i<=10;i++){const y=-i*DD/10;flumeLine([[-3.72,y,-1.535],[-3.72+(i%5===0?.22:.11),y,-1.535]],rim)}
flumeLine([[-3.72,0,-1.535],[-3.72,-DD,-1.535]],rim);
const tankSwitch=document.createElement('button');tankSwitch.id='w_tank';tankSwitch.textContent='Lab flume';tankSwitch.setAttribute('aria-pressed','true');
$('views').appendChild(tankSwitch);
P.tank=true;tankSwitch.onclick=()=>{P.tank=!P.tank;apparatus.visible=P.tank;tankSwitch.setAttribute('aria-pressed',String(P.tank));tankSwitch.textContent=P.tank?'Lab flume':'Scientific view'};
const syncApparatus=()=>{paddle.scale.z=waterWidth(XS)*S/.85;junctionStart.visible=P.sc!=='straight';junctionStart.position.x=X(X0);junctionEnd.visible=P.sc!=='straight'&&P.prof!=='abrupt';junctionEnd.position.x=X(Math.min(NX-1,X0+P.L))};
{const old=build;build=function(){old();syncApparatus()}}
syncApparatus();
const oldUpdateApparatus=upd;upd=function(){oldUpdateApparatus();if(P.tank){const t=tick*DT,activity=P.cw?1-Math.exp(-t/120):Math.exp(-(((t-3*P.T)/(1.4*P.T))**2));paddle.position.x=X(XS)+.045*Math.sin(2*Math.PI*t/P.T)*activity;paddleRod.position.x=paddle.position.x-.45}};
