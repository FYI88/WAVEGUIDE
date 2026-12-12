// Read-only geometry adapter for the reduced finite-conductivity modal cascade.
const TAPERUI20=(()=>{
 const u=id=>$(id),panel=document.createElement('section');panel.className='vsection';panel.id='taperloss20';
 panel.innerHTML=`<h3>Conductive taper <span class="accent">MODAL</span></h3>
 <p>Estimate conductor heat throughout the current air-filled rectangular taper. This experiment samples its grid cross-sections and compares the same ideal TE₁₀ cascade against PEC. The live FDTD walls remain PEC.</p>
 <label>Output termination <select id="taperloss20gamma"><option value="0">Matched (Γ = 0)</option><option value=".5">Partial reflection (Γ = +0.5)</option><option value="-1">Short (Γ = −1)</option><option value="1">Open (Γ = +1)</option></select></label>
 <p id="taperloss20geom"></p><div id="taperloss20bars"></div>
 <div class="mat17metrics" id="taperloss20metrics"></div>
 <canvas width="480" height="200" id="taperloss20chart" aria-label="Average wall heat in each taper section, percent of incident power per meter"></canvas>
 <p id="taperloss20note" role="status"></p><div class="btns"><button id="taperloss20csv" disabled>Export section data CSV</button></div>`;
 u('wall19').insertAdjacentElement('afterend',panel);
 const style=document.createElement('style');style.textContent=`
 #taperloss20{--material-line:rgba(113,175,207,.23)}
 #taperloss20 select{min-width:0;width:100%;box-sizing:border-box}
 #taperloss20geom{font-variant-numeric:tabular-nums}
 #taperloss20chart{display:block;width:100%;height:auto;border:1px solid #42617b;border-radius:7px}
 #taperloss20bars{padding:9px;border:1px solid #35516a;border-radius:7px;background:#101f2e;display:grid;gap:7px;color:#c4d5e3}
 .tl20head,.tl20legend{display:flex;justify-content:space-between;gap:6px;font-size:10px;flex-wrap:wrap}
 .tl20bar{display:flex;height:13px;border-radius:5px;background:#24394d;overflow:hidden}
 .tl20bar>i{display:block;height:100%}
 .tl20legend b{font-variant-numeric:tabular-nums}
 `;document.head.appendChild(style);
 const colors={R:'#ff879a',T:'#56e9c1',A:'#ffc078'},pct=x=>(100*x).toFixed(4)+'%',fmt=(name,value)=>'<div><span>'+name+'</span><b>'+value+'</b></div>';
 let last=null;
 function geometry(){
  if(P.circ)return {reason:'Rectangular TE₁₀ only; circular mode is not supported.'};
  if(P.slOn||P.irOn)return {reason:'Disable the dielectric insert and iris; this approximation assumes an unobstructed air-filled guide.'};
  if(!['abrupt','lin','cos','exp','qw'].includes(P.prof))return {reason:'Selected geometry is not supported.'};
  const selected=MAT17.state(),m=MAT17.wall[selected.selected];
  const sigma=1e6*(selected.selected==='custom'?selected.customSigma:m[1]);
  const cross=w=>{const eff=we(w);return {a:2*eff*DX/1000,b:10.16e-3*eff/WS}};
  // Grid masks use integer longitudinal columns and staggered transverse wall edges.
  const rawIn=P.rev?WS*P.rat:WS,rawOut=P.rev?WS:WS*P.rat;
  const a=cross(rawIn),b=cross(rawOut),n=P.prof==='abrupt'?0:Math.ceil(transitionLen(P.prof));
  const gridSections=Array.from({length:n},(_,i)=>cross(hw(X0+i,P.prof)));
  return {name:m[0],model:{...{aIn:a.a,bIn:a.b,aOut:b.a,bOut:b.b},f:P.f*1e9,sigma,L:n*DX/1000,profile:P.prof,er:1,gamma:+u('taperloss20gamma').value,gridSections}};
 }
 function bar(label,r){
  const titles={R:'Reflected',T:'Delivered',A:'Wall heat'};
  return '<div class="tl20head"><strong>'+label+'</strong><span>incident power = 100%</span></div>'+
  '<div class="tl20bar" role="img" aria-label="'+['R','T','A'].map(k=>titles[k]+' '+pct(r[k])).join(', ')+'">'+['R','T','A'].map(k=>'<i title="'+titles[k]+' '+pct(r[k])+'" style="width:'+100*r[k]+'%;background:'+colors[k]+'"></i>').join('')+'</div>'+
  '<div class="tl20legend">'+['R','T','A'].map(k=>'<span style="color:'+colors[k]+'">'+k+' <b>'+pct(r[k])+'</b></span>').join('')+'</div>';
 }
 function chart(r){
  const g=u('taperloss20chart').getContext('2d'),W=480,H=200,l=79,t=32,b=166,right=462;
  g.fillStyle='#091827';g.fillRect(0,0,W,H);g.fillStyle='#a8c7de';g.font='12px sans-serif';g.fillText('Average section wall heat / incident power (%/m)',12,18);
  if(!r?.valid||!r.sections.length){g.fillStyle='#87a5be';g.fillText(r?.valid?'Zero-length abrupt step: no distributed heat.':'No usable section heat data.',12,85);return}
  const vals=r.sections.map(s=>100*s.heat/(s.z1-s.z0)),max=Math.max(1e-12,...vals),end=r.sections.at(-1).z1;
  const X=x=>l+(right-l)*x/end,Y=y=>b-(b-t)*y/max;
  for(let i=0;i<=4;i++){const v=max*i/4,y=Y(v);g.strokeStyle='#263d52';g.beginPath();g.moveTo(l,y);g.lineTo(right,y);g.stroke();g.fillStyle='#abc0d3';g.textAlign='right';g.fillText(v===0?'0':v.toPrecision(3),l-7,y+4)}
  g.textAlign='left';g.fillText('0 mm',l,185);g.textAlign='right';g.fillText((end*1e3).toFixed(2)+' mm',right,185);g.textAlign='left';
  g.fillStyle='#ffc07855';g.strokeStyle='#ffc078';g.lineWidth=2;g.beginPath();g.moveTo(l,b);
  for(let i=0;i<vals.length;i++){const s=r.sections[i],y=Y(vals[i]);g.lineTo(X(s.z0),y);g.lineTo(X(s.z1),y)}
  g.lineTo(right,b);g.fill();g.stroke();
 }
 function refresh(){
  const c=geometry(),bars=u('taperloss20bars'),metric=u('taperloss20metrics'),note=u('taperloss20note'),geo=u('taperloss20geom');
  last=null;u('taperloss20csv').disabled=true;
  if(c.reason){geo.textContent='';bars.textContent='Model unavailable';metric.innerHTML='';note.textContent=c.reason;chart(null);return}
  const m=c.model,r=TAPERLOSS20.solve(m),pec=TAPERLOSS20.solve({...m,sigma:Infinity});
  geo.textContent=c.name+' · '+(m.sigma===Infinity?'∞ (PEC)':(m.sigma/1e6).toFixed(2)+' MS/m')+' · '+(m.f/1e9).toFixed(2)+' GHz · '+(m.L*1000).toFixed(2)+' mm grid-sampled span';
  if(!r.valid||!pec.valid){bars.textContent='Model unavailable';metric.innerHTML='';note.textContent=r.reason||pec.reason;chart(null);return}
  bars.innerHTML=bar('Selected conductor',r)+bar('PEC reference',pec);
  metric.innerHTML=fmt('Power closure |1−R−T−A|',Math.abs(r.res).toExponential(2))+fmt('Skin depth',(r.skin*1e6).toFixed(4)+' µm')+fmt('Inlet a × b',(m.aIn*1e3).toFixed(2)+' × '+(m.bIn*1e3).toFixed(2)+' mm')+fmt('Outlet a × b',(m.aOut*1e3).toFixed(2)+' × '+(m.bOut*1e3).toFixed(2)+' mm')+fmt('Δ delivered vs PEC',((r.T-pec.T)*100).toFixed(5)+' pp')+fmt('Sections',String(r.sections.length));
  chart(r);note.textContent='R = reflected; T = delivered to load; A = wall heat. Power fractions reference unit incident power. Surface-resistance perturbation gives α ≥ 0 (Np/m), phase uses PEC β (rad/m), propagation e^(−αz−iβz). Only the taper span is included; ideal junctions omit step-edge heat, fringing, higher modes and roughness. '+(r.multimode?'Warning: a higher-mode cutoff is reached; single-mode result is provisional.':'Below modeled higher-mode cutoffs.');
  last={m,r,pec};u('taperloss20csv').disabled=false;
 }
 u('taperloss20csv').onclick=()=>{
  if(!last)return;const {m,r,pec}=last,fields=['z0','z1','a','b','fc','fcNext','beta','alpha','heat','forwardAtLeft','backwardAtRight'];
  const {gridSections,...meta}=m;
  const data='# '+JSON.stringify({...meta,sigma:meta.sigma===Infinity?'PEC':meta.sigma,R:r.R,T:r.T,A:r.A,closureResidual:r.res,pecR:pec.R,pecT:pec.T})+'\n'+fields.join(',')+'\n'+r.sections.map(s=>fields.map(k=>s[k]).join(',')).join('\n');
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([data],{type:'text/csv'}));a.href=url;a.download='WAVEG-conductive-taper.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1200);
 };
 u('taperloss20gamma').onchange=refresh;for(const id of ['mat17wall','mat17custom','mat17insert']){const el=u(id),change=el.onchange;el.onchange=function(...args){change?.apply(this,args);refresh()}}
 const oldLabels=labels;labels=function(){oldLabels();refresh()};const oldOlab=olab;olab=function(){oldOlab();refresh()};
 refresh();return {refresh,geometry};
})();window.WL.taperLossUI=TAPERUI20;
