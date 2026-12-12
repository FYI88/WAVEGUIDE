// Uniform TE10 modal experiment, independent of the PEC-wall FDTD simulation.
const WALL19=(()=>{
 const c=299792458,mu=4*Math.PI*1e-7,eta0=mu*c;
 // α=P_diss/(2P), using PEC-mode H_t and surface resistance for thick smooth metal.
 function solve({a,b,f,sigma,L,er=1,gamma=0}){
  if(![a,b,f,L,er,gamma].every(Number.isFinite)||a<=0||b<=0||f<=0||L<=0||er<1||Math.abs(gamma)>1||!(sigma>0))return {valid:false,reason:'Invalid physical parameters.'};
  const fc=c/(2*a*Math.sqrt(er)),h=fc/f;
  if(h>=1)return {valid:false,fc,reason:'Below TE₁₀ cutoff: propagating-mode model unavailable.'};
  const k=2*Math.PI*f*Math.sqrt(er)/c,beta=k*Math.sqrt(1-h*h),rs=Math.sqrt(Math.PI*f*mu/sigma),skin=Math.sqrt(1/(Math.PI*f*mu*sigma));
  const alpha=rs*Math.sqrt(er)/(eta0*b)*(1+2*b/a*h*h)/Math.sqrt(1-h*h);
  if(h>.98||alpha/beta>.01||skin/Math.min(a,b)>.01)return {valid:false,fc,reason:'Too close to cutoff or outside weak-loss skin-effect approximation.'};
  const p=Math.exp(-2*alpha*L),g2=gamma*gamma,R=g2*p*p,T=(1-g2)*p;
  // Integrate 2α(P_forward+P_backward) over length; independent, stable for small loss.
  const A=-Math.expm1(-2*alpha*L)*(1+g2*p);
  const fcNext=Math.min(c/(a*Math.sqrt(er)),c/(2*b*Math.sqrt(er)));
  return {valid:true,a,b,L,er,f,gamma,fc,fcNext,multimode:f>=fcNext,alpha,beta,rs,skin,R,T,A,res:1-R-T-A,lossDB:20/Math.LN10*alpha*L,dbPerM:20/Math.LN10*alpha,
   sample:(z,phase=0,u=.5)=>{
    const q=Math.max(0,Math.min(L,z)),F=Math.exp(-alpha*q),B=gamma*Math.exp(-alpha*(2*L-q)),af=phase-beta*q,ab=phase-beta*(2*L-q);
    return {forward:F,backward:B,netPower:F*F-B*B,lossDensity:2*alpha*(F*F+B*B),E:Math.sin(Math.PI*u)*(F*Math.cos(af)+B*Math.cos(ab))};
   }};
 }
 const panel=document.createElement('section');panel.className='vsection';panel.id='wall19';
 panel.innerHTML=`<h3>Finite-conductivity propagation <span class="accent">MODAL</span></h3><p>Independent uniform rectangular TE₁₀ experiment. Uses the selected wall conductivity and input-guide cross section; air-filled, no taper or insert. The live FDTD walls remain PEC.</p>
 <label>Uniform guide length (m) <input id="wall19L" type="number" min=".01" max="100" step=".01" value="1"></label>
 <label>Output termination <select id="wall19gamma"><option value="0">Matched (Γ = 0)</option><option value=".5">Partial reflection (Γ = +0.5)</option><option value="-1">Short (Γ = −1)</option><option value="1">Open (Γ = +1)</option></select></label>
 <label>Source phase <input id="wall19phase" type="range" min="0" max="360" step="5" value="0"></label>
 <div class="mat17metrics" id="wall19metrics"></div>
 <canvas id="wall19plot" width="560" height="190" style="display:block;width:100%;height:auto;border:1px solid #42617b;border-radius:6px" aria-label="Modal field and forward and backward envelopes along the guide"></canvas>
 <div id="wall19compare" class="mat17compare"></div>
 <p id="wall19note"></p>`;
 $('v17materials').insertAdjacentElement('afterend',panel);
 const u=id=>$(id),ctx=u('wall19plot').getContext('2d'),pct=v=>(100*v).toFixed(4)+'%';
 const fmt=(label,value)=>'<div><span>'+label+'</span><b>'+value+'</b></div>';
 function current(){
  const st=MAT17.state(),m=MAT17.wall[st.selected],sigma=1e6*(st.selected==='custom'?st.customSigma:m[1]),w=we(hw(XS));
  return {a:2*w*DX/1000,b:10.16e-3*w/WS,f:P.f*1e9,sigma,L:+u('wall19L').value,gamma:+u('wall19gamma').value};
 }
 function draw(r){
  ctx.fillStyle='#091827';ctx.fillRect(0,0,560,190);if(!r.valid)return;
  const x0=42,x1=542,cy=91,amp=67/Math.max(1,1+Math.abs(r.gamma)),phase=+u('wall19phase').value*Math.PI/180;
  ctx.strokeStyle='#385166';ctx.beginPath();ctx.moveTo(x0,cy);ctx.lineTo(x1,cy);ctx.stroke();
  for(const [color,fn,dash] of [['#6ff1d8',v=>v.E,[]],['#ffc189',v=>v.forward,[6,3]],['#9eabff',v=>Math.abs(v.backward),[3,4]]]){
   ctx.strokeStyle=color;ctx.lineWidth=2;ctx.setLineDash(dash);ctx.beginPath();
   // Avoid a misleading aliased trace when the physical guide spans too many wavelengths.
   if(fn(r.sample(0,phase))!==undefined&&!(color==='#6ff1d8'&&r.beta*r.L/(2*Math.PI)>80)){
    for(let i=0;i<=1000;i++){const x=i/1000,y=cy-amp*fn(r.sample(r.L*x,phase));if(i===0)ctx.moveTo(x0,y);else ctx.lineTo(x0+(x1-x0)*x,y)}ctx.stroke();
   }ctx.setLineDash([]);
  }
  ctx.font='12px sans-serif';ctx.fillStyle='#a8c7de';ctx.fillText('0 m',x0,173);ctx.textAlign='right';ctx.fillText(r.L.toFixed(2)+' m',x1,173);ctx.textAlign='left';ctx.fillStyle='#6ff1d8';ctx.fillText(r.beta*r.L/(2*Math.PI)>80?'Field trace omitted: >80 wavelengths':'E / incident amplitude',x0,14);ctx.fillStyle='#ffc189';ctx.fillText('Forward envelope',x0,156);ctx.fillStyle='#9eabff';ctx.fillText('Return envelope',x0+145,156);
 }
 function refresh(){
  const cfg=current(),r=P.circ?{valid:false,reason:'Circular TM₀₁ is not supported by this rectangular modal approximation.'}:solve(cfg);
  u('wall19metrics').innerHTML=r.valid?fmt('Reflected R',pct(r.R))+fmt('Transmitted T',pct(r.T))+fmt('Wall heat A',pct(r.A))+fmt('Closure |1−R−T−A|',Math.abs(r.res).toExponential(1))+fmt('One-way loss',r.lossDB.toFixed(5)+' dB')+fmt('Attenuation',r.dbPerM.toFixed(5)+' dB/m'):fmt('Model unavailable','—');
  u('wall19note').textContent=r.valid?'R/T/A use power-normalized modal waves with a matched source and selected load; T is power delivered to the load, A is wall heat. α from smooth-wall TE₁₀ perturbation; PEC phase constant, no junction reflection, roughness, coating, or dielectric loss. '+(r.multimode?'Above a higher-mode cutoff; assumes pure TE₁₀ excitation.':'Below the next rectangular mode cutoff.'):'Model unavailable. '+r.reason;
  draw(r);const rows=Object.entries(MAT17.wall).filter(([k])=>k!=='custom').map(([k,m])=>({name:m[0],color:m[3],r:solve({...cfg,sigma:m[1]*1e6})}));
  const max=Math.max(1e-12,...rows.filter(v=>v.r.valid).map(v=>v.r.A));
  u('wall19compare').innerHTML=r.valid?'<small>Wall heat at the same length and termination</small>'+rows.filter(v=>v.r.valid).map(v=>'<div class="mat17row"><span>'+v.name.split(' (')[0]+'</span><span class="mat17track"><i style="width:'+100*v.r.A/max+'%;background:'+v.color+'"></i></span><b>'+pct(v.r.A)+'</b></div>').join(''):'';
  return r;
 }
 for(const id of ['wall19L','wall19gamma','wall19phase'])u(id).oninput=refresh;
 for(const id of ['mat17wall','mat17custom'])u(id).addEventListener('change',refresh);
 const oldLabels=labels;labels=function(){oldLabels();refresh()};
 const oldOlab=olab;olab=function(){oldOlab();refresh()};
 // Cosmetic finish does not change conductivity; dark copper is an explicit appearance option.
 refresh();return {solve,current,refresh};
})();
window.WL.wallLoss=WALL19;
