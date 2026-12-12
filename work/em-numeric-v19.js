// V18.1 independent validation: each run uses a frozen candidate and private sweep buffers.
const EM19=(()=>{
 const $id=id=>document.getElementById(id),db=p=>10*Math.log10(Math.max(p,1e-16)),num=(v,n=2)=>Number.isFinite(v)?v.toFixed(n):'—';
 const panel=$id('v16optimizer'),box=document.createElement('section');
 box.id='em19validation';box.innerHTML=`
 <h4>Numerical candidate validation <span class="accent">FDTD</span></h4>
 <p>Rank designs above, then select up to three implementable candidates. The independent 2D pulse sweep uses frozen ranking geometry and band; it does not apply or modify the live model.</p>
 <label>Ranked candidates (Ctrl/⌘ to select multiple)<select id="em19pick" multiple size="5" aria-label="Candidates for numerical validation" disabled></select></label>
 <div class="btns"><button id="em19run" disabled>Validate selected</button><button id="em19csv" disabled>Export validation CSV</button></div>
 <p id="em19status" role="status" aria-live="polite">Rank broadband candidates first.</p>
 <div id="em19result"></div>`;
 panel.appendChild(box);
 const style=document.createElement('style');style.textContent='#em19validation{margin-top:12px;border-top:1px solid rgba(94,225,255,.25);padding-top:10px}#em19pick{width:100%;max-width:100%;height:auto}#em19result canvas{width:100%;height:auto;border:1px solid #38566a;border-radius:6px;background:#091522}#em19result table{font-size:10px;width:100%;border-collapse:collapse}#em19result th,#em19result td{padding:4px 2px;text-align:left;white-space:normal}#em19result article{margin-top:10px;border-top:1px solid #365167;padding-top:6px}';document.head.appendChild(style);
 const pick=$id('em19pick'),run=$id('em19run'),status=$id('em19status'),out=$id('em19result');
 let ranking=null,candidates=[],results=[],active=false,stop=false;
 function candidate(r,x){
  const cfg=Object.freeze({...r.cfg,prof:x.profile,L:x.profile==='qw'||x.profile==='abrupt'?r.cfg.L:x.length});
  return Object.freeze({cfg,name:x.name,profile:x.profile,length:x.length,mm:x.mm,lo:r.lo,hi:r.hi,goal:r.goal,higher:r.higher,higherCutoff:Math.min(...[WS,WS*r.cfg.rat].flatMap(w=>[2*74.95/(we(w)*DX),299.8/(2*10.16*we(w)/WS)])),fs:Object.freeze([...r.fqs]),power:Object.freeze([...x.power])});
 }
 function theory(c,f){
  const v=(f-c.lo)/(c.hi-c.lo)*(c.fs.length-1),i=Math.max(0,Math.min(c.fs.length-1,Math.floor(v))),j=Math.min(i+1,c.fs.length-1),t=Math.max(0,Math.min(1,v-i));
  return db(c.power[i]*(1-t)+c.power[j]*t);
 }
 function analyse(c,r){
  const rows=r.f.map((f,i)=>{
   const s=r.s11[i],tr=r.s21[i],e=r.en[i],a=theory(c,f),refl=Number.isFinite(s)&&s>=0?db(s*s):null,tran=Number.isFinite(tr)&&tr>=0?db(tr*tr):null;
   const near=f<1.04*Math.max(r.fci,r.fco),reasons=[];
   if(refl===null)reasons.push('no usable incident/reflection sample');
   if(near)reasons.push('near either port cutoff');
   if(r.warn||tran===null||!Number.isFinite(e))reasons.push('output/closure unavailable');
   if(Number.isFinite(e)&&Math.abs(e-1)>.15)reasons.push('modal power deviation >15%');
   if(f>=c.higherCutoff)reasons.push('higher modes may propagate at this frequency');
   const valid=reasons.length===0;
   return {f,a,refl,tran,e:Number.isFinite(e)?e:null,valid,reason:reasons.join('; '),delta:refl===null?null:refl-a};
  });
  const vs=rows.filter(x=>x.valid),worst=vs.length?vs.reduce((a,b)=>a.refl>b.refl?a:b):null;
  const err=vs.length?vs.reduce((a,b)=>a+Math.abs(b.delta),0)/vs.length:null;
  return {c,r,rows,vs,worst,err};
 }
 function draw(a,canvas){
  const g=canvas.getContext('2d'),W=canvas.width,H=canvas.height,L=38,T=15,R=W-10,B=H-25,lo=Math.min(-60,a.c.goal-10),hi=Math.max(0,...a.rows.filter(x=>x.refl!==null).map(x=>Math.ceil(x.refl/10)*10)),X=f=>L+(R-L)*(f-a.c.lo)/(a.c.hi-a.c.lo),Y=d=>T+(B-T)*(hi-Math.max(lo,Math.min(hi,d)))/(hi-lo);
  g.clearRect(0,0,W,H);g.font='9px system-ui';g.fillStyle='#a8bfd7';g.textAlign='right';
  for(let d=hi;d>=lo;d-=10){g.strokeStyle='#273c50';g.beginPath();g.moveTo(L,Y(d));g.lineTo(R,Y(d));g.stroke();g.fillText(d+' dB',L-3,Y(d)+3)}
  g.textAlign='center';g.fillText(num(a.c.lo)+' GHz',L+14,H-6);g.fillText(num(a.c.hi)+' GHz',R-12,H-6);
  function line(key,color,dash){g.strokeStyle=color;g.lineWidth=1.6;g.setLineDash(dash);g.beginPath();let seen=false;for(const x of a.rows){const val=key==='validRefl'?(x.valid?x.refl:null):x[key];if(val===null||!Number.isFinite(val)){seen=false;continue}if(seen)g.lineTo(X(x.f),Y(val));else g.moveTo(X(x.f),Y(val));seen=true;}g.stroke();g.setLineDash([])}
  line('a','#ffbd72',[4,3]);line('validRefl','#53d9ff',[]);
  g.fillStyle='#e9a8a5';for(const x of a.rows){if(!x.valid&&x.refl!==null){g.beginPath();g.arc(X(x.f),Y(x.refl),2,0,Math.PI*2);g.fill()}}
  g.strokeStyle='#83a78c';g.setLineDash([2,3]);g.beginPath();g.moveTo(L,Y(a.c.goal));g.lineTo(R,Y(a.c.goal));g.stroke();g.setLineDash([]);
 }
 function render(){
  out.replaceChildren();
  for(const a of results){
   const el=document.createElement('article'),all=a.vs.length===a.rows.length,passed=all&&a.worst&&a.worst.refl<=a.c.goal;
   const h=document.createElement('h4');h.textContent=a.c.name+' · '+num(a.c.mm,1)+' mm';el.append(h);
   const p=document.createElement('p');p.textContent=`${a.vs.length}/${a.rows.length} usable samples · ${all?(passed?'Meets sampled target':'Does not meet sampled target'):'Band target not established'} · ${a.worst?'worst usable S11 '+num(a.worst.refl,1)+' dB at '+num(a.worst.f)+' GHz':'no reliable comparison'} · mean absolute theory difference ${a.err===null?'not available':num(a.err,1)+' dB'}.`;el.append(p);
   const meta=document.createElement('p');meta.textContent=`Frozen ratio ×${num(a.c.cfg.rat,3)}, ${a.c.cfg.rev?'big → small':'small → big'}, design ${num(a.c.cfg.f)} GHz; port cutoffs ${num(a.r.fci)} / ${num(a.r.fco)} GHz. ${a.c.higher?'Higher-mode band warning. ':''}Usability requires both ports ≥4% above cutoff and modal power closure within ±15%. This is a screening heuristic, not a convergence or accuracy certification.`;el.append(meta);
   const canvas=document.createElement('canvas');canvas.width=320;canvas.height=178;canvas.setAttribute('aria-label','Analytical and numerical S11 comparison');el.append(canvas);draw(a,canvas);
   const legend=document.createElement('p');legend.textContent='Orange dashed: interpolated analytical S11 · cyan: usable FDTD S11 · pink points: flagged FDTD samples · green dashed: target.';el.append(legend);
   const flags=[...new Set(a.rows.flatMap(x=>x.reason?x.reason.split('; '):[]))];if(flags.length){const flag=document.createElement('p');flag.textContent='Excluded from target and error metrics: '+flags.join('; ')+'. Missing values are omitted, not zero.';el.append(flag);}
   out.append(el);
  }
  $id('em19csv').disabled=results.length===0;
 }
 function sync(){
  if(active)return;ranking=OPT18.result();pick.replaceChildren();results=[];render();
  if(!ranking){candidates=[];pick.disabled=run.disabled=true;status.textContent='Rank broadband candidates first.';return}
  candidates=ranking.rows.filter(x=>x.apply).map(x=>candidate(ranking,x));
  candidates.forEach((c,i)=>{const opt=document.createElement('option');opt.value=String(i);opt.textContent=c.name+' · '+num(c.mm,1)+' mm · theory '+num(Math.max(...c.power.map(db)),1)+' dB';pick.append(opt)});
  if(candidates.length)pick.options[0].selected=true;pick.disabled=run.disabled=!candidates.length;status.textContent='Ready: '+candidates.length+' implementable ranked candidates. Prototype families are excluded.';
 }
 function execute(c,cb){
  const opts={lo:c.lo,hi:c.hi,th:false,cancelled:()=>stop,prog:q=>cb.progress(q),cancel:cb.cancel,error:cb.error,done:r=>cb.done(analyse(c,r))};
  // Existing sweepRun snapshots physics synchronously; it then restores live state
  // between chunks. Nested binding gives it the candidate without any rebuild.
  withPhysics(c.cfg,()=>sweepRun(opts));
 }
 function finish(msg){active=false;stop=false;run.textContent='Validate selected';pick.disabled=false;status.textContent=msg;render();}
 async function start(){
  const chosen=[...pick.selectedOptions].map(o=>candidates[+o.value]);
  if(!chosen.length||chosen.length>3){status.textContent='Select one to three candidates.';return}
  results=[];render();active=true;stop=false;pick.disabled=true;run.textContent='Cancel validation';
  for(let i=0;i<chosen.length;i++){
   if(stop){finish('Cancelled. Completed candidates retained.');return}
   const c=chosen[i];
   try{
    const result=await new Promise((resolve,reject)=>execute(c,{progress:q=>status.textContent=`Validating ${i+1}/${chosen.length}: ${c.name} · ${Math.round(q*100)}%`,cancel:()=>resolve(null),error:reject,done:resolve}));
    if(!result){finish('Cancelled. Completed candidates retained.');return}results.push(result);render();
   }catch(e){finish('Validation failed: '+e.message+'. Completed candidates retained.');return}
  }
  finish('Finished independent sweeps. Review usability and closure before interpreting results.');
 }
 run.onclick=()=>{if(active){stop=true;status.textContent='Cancelling…'}else start()};
 $id('v16rank').addEventListener('click',()=>{if(active){status.textContent='Validation continues with its frozen inputs; re-rank again after it finishes to update this selection.'}else sync()});
 function csv(rs){
  const header=['profile','length_mm','ratio','direction','design_GHz','band_lo_GHz','band_hi_GHz','target_dB','frequency_GHz','analytical_interpolated_S11_dB','FDTD_S11_dB','FDTD_S21_dB','modal_power_sum','usable','exclusion_reason','difference_dB','input_cutoff_GHz','output_cutoff_GHz','input_grid_cell','output_grid_cell'];
  const rows=rs.flatMap(a=>a.rows.map(x=>[a.c.profile,a.c.mm,a.c.cfg.rat,a.c.cfg.rev?'big to small':'small to big',a.c.cfg.f,a.c.lo,a.c.hi,a.c.goal,x.f,x.a,x.refl,x.tran,x.e,x.valid,x.reason,x.delta,a.r.fci,a.r.fco,...a.r.port]));
  return [header,...rows].map(r=>r.map(x=>'"'+String(x??'').replace(/"/g,'""')+'"').join(',')).join('\n');
 }
 $id('em19csv').onclick=()=>{const u=URL.createObjectURL(new Blob([csv(results)],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download='WAVEG-EM-numerical-validation.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2500)};
 return {analyse,candidate,theory,csv,execute,result:()=>results.slice(),sync};
})();
window.WL.numericValidation=EM19;
