// v19: separate homogeneous dielectric-filled rectangular TE10 modal experiment.
// No modification of the air-port FDTD transition, material insert or sweep.
const V19Fill=(()=>{
 const c=299792458,mu0=4*Math.PI*1e-7,eta0=376.730313668;
 // Ideal PEC straight guide, scalar lossless nondispersive relative permittivity,
 // mu_r=1 and TE10. a, f in SI. grid optional: (dx in m, normalized Courant).
 function modal(a,f,er,dx=DX/1000,C=.5){
  if(!(a>0&&f>0&&er>=1&&er<=6&&dx>0&&C>0&&C<=1/Math.sqrt(2)))throw Error('Invalid modal parameters');
  const fc=c/(2*a*Math.sqrt(er)),k0=2*Math.PI*f/c,kc=Math.PI/a;
  const b2=er*k0*k0-kc*kc;
  const propagating=b2>0 && f>fc*(1+1e-12),evanescent=f<fc*(1-1e-12);
  const beta=propagating?Math.sqrt(b2):null,alpha=evanescent?Math.sqrt(-b2):null;
  const dt=C*dx/c,sy=Math.sin(kc*dx/2);
  const gridFc=Math.asin(C*sy/Math.sqrt(er))/(Math.PI*dt);
  const sx2=er*Math.sin(Math.PI*f*dt)**2/C**2-sy**2;
  const gridBeta=sx2>0&&sx2<1?2*Math.asin(Math.sqrt(sx2))/dx:null;
  return {fc,propagating,evanescent,beta,alpha,lambda:beta?2*Math.PI/beta:null,Z:beta?2*Math.PI*f*mu0/beta:null,vg:beta?c/Math.sqrt(er)*Math.sqrt(1-(fc/f)**2):null,gridFc,gridBeta,eta:eta0/Math.sqrt(er)};
 }
 const panel=document.createElement('section');panel.id='v19fill';panel.className='vsection';
 panel.innerHTML=`<h3>Whole-guide dielectric <span class="accent">TE₁₀</span></h3>
 <p>Independent straight rectangular-guide modal experiment. Not the live FDTD transition, finite insert or its S-parameter sweep. Ideal PEC walls, lossless uniform εr, μr = 1.</p>
 <label>Guide width <b id="v19fillwidth">—</b><select id="v19fillstation"><option value="input">Input width</option><option value="output">Output width</option></select></label>
 <label>Uniform relative permittivity εr <select id="v19filler"><option value="1">Air · 1.00</option><option value="2.1">PTFE approximation · 2.10</option><option value="2.3">PE approximation · 2.30</option><option value="3.8">Silica approximation · 3.80</option><option value="4.3">FR-4 approximation · 4.30</option><option value="custom">Custom lossless</option></select></label>
 <label id="v19customrow" hidden>Custom εr <input id="v19fillcustom" type="number" min="1" max="6" step=".01" value="2.2"></label>
 <div class="mat17metrics"><div><span>Air cutoff</span><b id="v19airfc">—</b></div><div><span>Filled cutoff</span><b id="v19fillfc">—</b></div><div><span>Propagation at current f</span><b id="v19fillstate">—</b></div><div><span>Guided wavelength</span><b id="v19filllambda">—</b></div><div><span>TE wave impedance</span><b id="v19fillz">—</b></div><div><span>Group velocity</span><b id="v19fillvg">—</b></div></div>
 <canvas id="v19fillplot" width="320" height="125" style="width:100%;height:auto" aria-label="Air and uniformly filled straight-guide modal propagation constant versus frequency"></canvas>
 <p id="v19fillgrid"></p><p id="v19fillstatus" role="status"></p>`;
 const host=$('v16em');host.appendChild(panel);
 const u=id=>$(id),set=(id,v)=>{u(id).textContent=v},fmt=(v,n=2)=>v==null?'—':v.toFixed(n);
 let er=1;
 function refresh(){
  const input=u('v19fillstation').value==='input',a=2*we(hw(input?XS:NX-121))*DX/1000,f=P.f*1e9;
  const disabled=P.circ;
  for(const id of ['v19fillstation','v19filler','v19fillcustom'])u(id).disabled=disabled;
  set('v19fillstatus',disabled?'Unavailable for circular TM₀₁. Switch to a rectangular guide.':'The fill is uniform over an ideal straight guide of the selected width; no dielectric boundaries, insertion loss, launch or transition scattering are modeled.');
  const a0=modal(a,f,1),m=modal(a,f,er);
  set('v19fillwidth',disabled?'—':fmt(a*1000)+' mm');set('v19airfc',disabled?'—':fmt(a0.fc/1e9,3)+' GHz');set('v19fillfc',disabled?'—':fmt(m.fc/1e9,3)+' GHz');
  set('v19fillstate',disabled?'—':m.propagating?'Propagating':m.evanescent?'Evanescent':'At cutoff');
  set('v19filllambda',disabled||!m.lambda?'—':fmt(m.lambda*1000)+' mm');set('v19fillz',disabled||!m.Z?'—':fmt(m.Z,1)+' Ω');
  set('v19fillvg',disabled||!m.vg?'—':fmt(m.vg/c,3)+' c');
  set('v19fillgrid',disabled?'':`Yee-grid dispersion prediction (Δ = ${DX} mm, Courant = 0.5): cutoff ${fmt(m.gridFc/1e9,3)} GHz${m.gridBeta?', β = '+fmt(m.gridBeta,2)+' rad/m':''}. This is a discrete dispersion relation, not a time-domain simulation.${m.alpha?' Ideal evanescent decay α = '+fmt(m.alpha,2)+' Np/m.':''}`);
  const cv=u('v19fillplot'),g=cv.getContext('2d'),W=cv.width,H=cv.height;
  g.clearRect(0,0,W,H);g.fillStyle='#081725';g.fillRect(0,0,W,H);if(disabled)return;
  const l=39,r=W-12,t=17,b=H-25,hi=Math.max(2*a0.fc/1e9,P.f*1.1),max=modal(a,hi*1e9,er).beta;
  g.strokeStyle='#647c90';g.beginPath();g.moveTo(l,t);g.lineTo(l,b);g.lineTo(r,b);g.stroke();
  g.font='10px sans-serif';g.fillStyle='#bdd2e2';g.fillText('β (rad/m)',4,11);g.fillText('0',l-12,b+3);g.fillText(fmt(max,0),2,t+6);g.fillText('0',l,b+13);g.fillText(fmt(hi,1)+' GHz',r-43,b+13);
  for(const [e,col] of [[1,'#afbdd1'],[er,'#58f3c5']]){
   g.beginPath();g.strokeStyle=col;g.lineWidth=2;let started=false;
   for(let i=1;i<=160;i++){const fi=hi*i/160,mi=modal(a,fi*1e9,e);if(!mi.beta)continue;const x=l+(r-l)*fi/hi,y=b-(b-t)*mi.beta/max;if(!started){g.moveTo(x,y);started=true}else g.lineTo(x,y)}g.stroke();
  }
  const x=l+(r-l)*P.f/hi;g.strokeStyle='#f6b75d';g.beginPath();g.moveTo(x,t);g.lineTo(x,b);g.stroke();
  g.fillStyle='#afbdd1';g.fillText('Air',l+6,11);g.fillStyle='#58f3c5';g.fillText('Filled',l+37,11);g.fillStyle='#f6b75d';g.fillText('Current f',l+88,11);
 }
 u('v19fillstation').onchange=refresh;u('v19filler').onchange=()=>{u('v19customrow').hidden=u('v19filler').value!=='custom';er=u('v19filler').value==='custom'?+u('v19fillcustom').value:+u('v19filler').value;refresh()};
 u('v19fillcustom').onchange=()=>{const n=+u('v19fillcustom').value;if(Number.isFinite(n)&&n>=1&&n<=6)er=n;u('v19fillcustom').value=er;refresh()};
 const prior=labels;labels=function(){prior();refresh()};
 refresh();return {modal,refresh};
})();window.WL.fill=V19Fill;
