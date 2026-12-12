// V17 materials laboratory: physical parameters intentionally separate from cosmetic finishes.
const MAT17=(()=>{
 const wall={
  pec:['Perfect conductor (PEC)',Infinity,'silver','#d4dce7'],
  silver:['Silver',63,'silver','#c8d5e5'],
  copper:['Copper',58,'copper','#e4a272'],
  aluminum:['Aluminium',35,'steel','#d0d9db'],
  gold:['Gold',41,'gold','#dcb85f'],
  brass:['Brass (representative)',16,'brass','#e1b66e'],
  stainless:['304 stainless (nonmagnetic approx.)',1.4,'steel','#899bb0'],
  tungsten:['Tungsten (representative)',18,'steel','#8c9ba7'],
  bronze:['Phosphor bronze (representative)',8,'brass','#c17b4c'],
  titanium:['Titanium (representative)',2.4,'chrome','#b0b4c4'],
  custom:['Custom nonmagnetic conductor',null,null,'#a5b6d2']
 };
 // Illustrative grade-dependent microwave parameters. P.sg is dimensionless: σ_SI Δx/(ε0 c).
 const insm={
  air:['Air / no insert',1,0,'#94a3b8'],
  ptfe:['PTFE',2.1,.0002,'#b8f5e0'],
  pe:['Polyethylene',2.3,.0005,'#9ad9ff'],
  quartz:['Fused silica',3.8,.0004,'#a99df9'],
  ps:['Polystyrene (illustrative)',2.55,.0005,'#afdbff'],
  peek:['PEEK (illustrative)',3.2,.004,'#e6c490'],
  fr4:['FR-4 (illustrative)',4.3,.02,'#8eb35a'],
  lossy:['Lossy dielectric (model)',3,.10,'#ffab5c'],
  custom:['Custom insert',null,null,'#70baff']
 };
 const eps0=8.8541878128e-12,c0=299792458,mu0=4*Math.PI*1e-7,eta=Math.sqrt(mu0/eps0),mm=DX/1000;
 const sgFrom=(er,tan,f)=>2*Math.PI*f*1e9*mm/c0*er*tan;
 const sigmaSI=sg=>sg*eps0*c0/mm;
 const dB=v=>v==null?'Below cutoff':v.toFixed(3)+' dB/m';
 let selected='pec',customSigma=10,lastSlab='air';
 let panel=document.createElement('section');panel.className='vsection';panel.id='v17materials';
 panel.innerHTML=`<h3>Materials laboratory <span class="accent">EM</span></h3>
 <div class="mat17head"><span id="mat17wallswatch"></span><strong>Conductive walls</strong><small>ANALYTICAL</small></div>
 <label>Wall conductor <select id="mat17wall">${Object.entries(wall).map(([k,v])=>'<option value="'+k+'">'+v[0]+'</option>').join('')}</select></label>
 <label id="mat17customrow" hidden>Conductivity (MS/m) <input id="mat17custom" type="number" min=".01" max="100" step=".1" value="10"></label>
 <div class="mat17metrics"><div><span>Conductivity</span><b id="mat17sigma">—</b></div><div><span>Skin depth</span><b id="mat17skin">—</b></div><div><span>Surface resistance</span><b id="mat17rs">—</b></div><div><span>Input loss estimate</span><b id="mat17alpha">—</b></div></div>
 <div class="mat17compare" id="mat17compare" aria-label="Analytic comparison of wall loss estimates"></div><p id="mat17note">FDTD walls remain PEC. The analytical loss is not applied to the live fields or S-parameters.</p>
 <div class="mat17head"><span id="mat17insertswatch"></span><strong>Dielectric insert</strong><small>FDTD</small></div>
 <label>Axial insert material <select id="mat17insert">${Object.entries(insm).map(([k,v])=>'<option value="'+k+'">'+v[0]+'</option>').join('')}</select></label>
 <label>Relative permittivity εr <input id="mat17er" type="number" min="1.2" max="6" step=".01" value="2.2"></label>
 <label>Loss tangent at current f <input id="mat17tan" type="number" min="0" max=".4" step=".0001" value="0"></label>
 <label>Axial length <b id="mat17lenvalue">—</b><input id="mat17len" type="range" min="4" max="80" step="1" value="30"></label>
 <div class="mat17metrics"><div><span>Conductivity σ</span><b id="mat17isigma">—</b></div><div><span>εr</span><b id="mat17ieps">—</b></div></div>
 <p id="mat17insertnote">A finite region fills the local cross-section; air remains elsewhere. Loss is an ohmic, frequency-independent approximation, not a dispersive material model.</p>`;
 const host=$('v16em');host.insertBefore(panel,host.firstChild);
 const ui=id=>$(id),vals={};
 const materialCSS=document.createElement('style');materialCSS.textContent=`
 #v17materials{--material-line:rgba(113,175,207,.23)}
 .mat17head{display:flex;align-items:center;gap:7px;margin:11px 0 7px;flex-wrap:wrap}
 .mat17head>span{width:14px;height:14px;border:1px solid #ffffff6b;border-radius:4px;box-shadow:0 0 9px #ffffff27}
 .mat17head>strong{font-size:11px;color:inherit}.mat17head>small{font-size:8px;letter-spacing:.07em;margin-left:auto;opacity:.6}
 .mat17metrics{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin:8px 0}
 .mat17metrics>div{padding:7px 6px;border:1px solid var(--material-line);border-radius:7px;min-width:0}
 .mat17metrics span,.mat17metrics b{display:block;font-size:10px;overflow-wrap:anywhere}.mat17metrics span{opacity:.68;margin-bottom:4px}.mat17metrics b{font-size:11px;font-variant-numeric:tabular-nums}
 .mat17compare{margin-top:8px;display:grid;gap:5px}.mat17row{display:grid;grid-template-columns:70px minmax(10px,1fr) 57px;align-items:center;gap:5px;font-size:9px}.mat17track{height:6px;border-radius:8px;background:#172838;overflow:hidden}.mat17track i{height:100%;display:block;border-radius:8px}.mat17compare>small{color:#abc0d3;font-size:10px;line-height:1.4}.mat17row b{text-align:right;font-variant-numeric:tabular-nums}
 #v17materials label[hidden]{display:none!important}
 #v17materials select,#v17materials input[type=number]{width:100%;min-width:0;box-sizing:border-box}
 `;document.head.appendChild(materialCSS);
 function matchInsert(){if(!P.slOn)return'air';if(lastSlab!=='custom'&&lastSlab!=='air'){const m=insm[lastSlab];if(Math.abs(P.er-m[1])<1e-6&&Math.abs(P.sg-vals.sg)<1e-8)return lastSlab}
 return'custom'}
 function rectLoss(sig){const a=2*we(hw(XS))*mm,b=10.16e-3*we(hw(XS))/WS,h=c0/(2*a*P.f*1e9),rs=Math.sqrt(Math.PI*P.f*1e9*mu0/sig);return h>=1?null:8.685889638*rs/(eta*b)*(1+2*b/a*h*h)/Math.sqrt(1-h*h)}
 function refresh(){
  const f=P.f*1e9,sig=selected==='custom'?customSigma*1e6:wall[selected][1]*1e6,d=selected==='pec'?0:Math.sqrt(1/(Math.PI*f*mu0*sig)),rs=selected==='pec'?0:Math.sqrt(Math.PI*f*mu0/sig);
  ui('mat17wallswatch').style.background=wall[selected][3];ui('mat17sigma').textContent=sig===Infinity?'∞ (PEC)':(sig/1e6).toFixed(2)+' MS/m';
  ui('mat17skin').textContent=(d*1e6).toFixed(3)+' µm';ui('mat17rs').textContent=(rs*1000).toFixed(3)+' mΩ';
  ui('mat17alpha').textContent=P.circ?'TE₁₀ only':dB(rectLoss(sig));
  ui('mat17customrow').hidden=selected!=='custom';
  const rows=Object.entries(wall).filter(([k])=>k!=='pec'&&k!=='custom').map(([k,m])=>({k,name:m[0].split(' (')[0],color:m[3],loss:rectLoss(m[1]*1e6)}));
  const max=Math.max(1e-9,...rows.map(r=>r.loss||0));
  ui('mat17compare').innerHTML=P.circ||rows.some(r=>r.loss==null)?'<small>Conductor comparison unavailable for this mode/frequency.</small>':'<small>Smooth-wall attenuation comparison · dB/m (not live R/T)</small>'+rows.map(r=>'<div class="mat17row"><span>'+r.name+'</span><span class="mat17track"><i style="width:'+100*r.loss/max+'%;background:'+r.color+'"></i></span><b>'+r.loss.toFixed(3)+'</b></div>').join('');
  ui('mat17note').textContent=(P.circ?'Rectangular attenuation formula not applied to circular TM₀₁.':'Uniform air-filled input TE₁₀ estimate; smooth, thick, nonmagnetic walls and nominal WR-90 height scaled with width. Near cutoff the approximation degrades.')+' Live FDTD walls remain PEC; this loss is NOT included in live fields or S-parameters.';
  const i=matchInsert(),tan=P.sg/(2*Math.PI*f*mm/c0*P.er);
  lastSlab=i;ui('mat17insert').value=i;ui('mat17insertswatch').style.background=insm[i][3];
  for(const[k,v]of[['mat17er',P.er],['mat17tan',tan.toFixed(5)],['mat17len',P.dl]])if(document.activeElement!==ui(k))ui(k).value=v;
  ui('mat17lenvalue').textContent=(P.dl*DX).toFixed(1)+' mm';
  ui('mat17isigma').textContent=P.slOn?sigmaSI(P.sg).toFixed(4)+' S/m':'0 S/m';
  ui('mat17ieps').textContent=P.slOn?P.er.toFixed(2):'1.00 (air)';
  ui('mat17insertnote').textContent=(P.slOn?'Finite region from '+(slX()*DX).toFixed(1)+' to '+((slX()+P.dl)*DX).toFixed(1)+' mm; fills local cross-section.':'Air only: no dielectric region in the solver.')+' Loss tangent is evaluated at the current frequency; conductivity stays constant when f changes. Values are illustrative and grade-dependent.';
 }
 function applyInsert(er,tan,enabled=true){
  const sg=sgFrom(er,tan,P.f);if(sg>.15+1e-9){ui('mat17insertnote').textContent='Requested loss exceeds this solver’s normalized conductivity limit. Reduce loss tangent.';return false}
  P.er=er;P.sg=clamp(sg,0,.15);P.slOn=enabled;vals.sg=P.sg;
  $('o_er').value=P.er;$('o_sg').value=P.sg;$('o_dl').value=P.dl;$('o_sl').setAttribute('aria-pressed',String(enabled));
  olab();rebuild();refresh();return true;
 }
 ui('mat17wall').onchange=()=>{selected=ui('mat17wall').value;const finish=wall[selected][2];if(finish&&MATLIB[finish]&&matCur!==finish){ui('matsel').value=finish;ui('matsel').onchange()}refresh()};
 ui('mat17custom').onchange=()=>{const n=+ui('mat17custom').value;if(Number.isFinite(n)&&n>=.01&&n<=100)customSigma=n;ui('mat17custom').value=customSigma;refresh()};
 ui('mat17insert').onchange=()=>{const k=ui('mat17insert').value,m=insm[k];lastSlab=k;if(k==='air'){P.slOn=false;$('o_sl').setAttribute('aria-pressed','false');rebuild();refresh()}else if(k==='custom'){applyInsert(P.er,P.sg/(2*Math.PI*P.f*1e9*mm/c0*P.er))}else if(!applyInsert(m[1],m[2])){lastSlab='custom';ui('mat17insert').value='custom'}};
 const custom=()=>{const er=+ui('mat17er').value,tan=+ui('mat17tan').value;if(!Number.isFinite(er)||er<1.2||er>6||!Number.isFinite(tan)||tan<0||tan>.4)return;lastSlab='custom';applyInsert(er,tan)};
 ui('mat17er').onchange=ui('mat17tan').onchange=custom;
 ui('mat17len').oninput=()=>{P.dl=+ui('mat17len').value;$('o_dl').value=P.dl;olab();if(P.slOn)rebuild();refresh()};
 const oldBuild=buildTube;buildTube=function(){oldBuild();if(tube&&P.slOn){const col=insm[matchInsert()][3];tube.traverse(o=>{if(o.name==='v17-dielectric'){o.material.color.set(col);o.material.opacity=.38;o.material.side=THREE.DoubleSide;}})}refresh()};
 ui('matsel').title='Appearance only · separate from conductivity';
 // Keep synchronized with original controls, presets, and restored setup even when paused.
 const oldLabels=labels;labels=function(){oldLabels();refresh()};
 const oldOlab=olab;olab=function(){oldOlab();refresh()};
 refresh();return{wall,insm,rectLoss,sgFrom,sigmaSI,refresh,state:()=>({selected,customSigma,lastSlab}),setWall:k=>{ui('mat17wall').value=k;ui('mat17wall').onchange()}};
})();
window.WL.materials=MAT17;
