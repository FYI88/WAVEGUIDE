// V18: immutable broadband TE10 matching search. No new numerical solver is claimed.
const OPT18=(()=>{
 const ui=id=>$(id),K=100,NF=81,details=[
 ['abrupt','Abrupt step',null,true,'#ff7777'],
 ['lin','Linear taper',t=>t,true,'#ffd166'],
 ['cos','Raised cosine',t=>(1-Math.cos(Math.PI*t))/2,true,'#5ee1ff'],
 ['exp','Exponential',t=>t,true,'#b69cff'],
 ['qw','Quarter-wave',null,true,'#61e6b5'],
 ['cubic','Cubic smoothstep',t=>t*t*(3-2*t),false,'#fa9cd8'],
 ['quintic','Quintic smoothstep',t=>t*t*t*(10+t*(-15+6*t)),false,'#a3c3ff'],
 ['logz','Log-impedance taper',t=>t,false,'#efa972']
 ];
 const db=x=>10*Math.log10(Math.max(x,1e-16)),fmt=(v,n=2)=>Number(v).toFixed(n),fc=w=>74.95/(w*DX);
 function model(cfg,lo,hi,min,max,step,extra,goal){
  if(cfg.circ)throw Error('This search is only for rectangular TE₁₀. Switch to the rectangular guide.');
  if(cfg.slOn||cfg.irOn)throw Error('Disable the dielectric insert and iris for this air-filled taper search.');
  if(![lo,hi,min,max,step,goal].every(Number.isFinite)||hi<=lo||hi>14||min<10||max>150||max<min||step<1||step>25||goal>=0||goal< -100)throw Error('Check band, length bounds, sampling step and target.');
  const A0=cfg.rev?WS*cfg.rat:WS,B0=cfg.rev?WS:WS*cfg.rat,A=we(A0),B=we(B0),fcut=Math.max(fc(A),fc(B));
  if(lo<=1.01*fcut)throw Error('Band must begin at least 1% above both TE₁₀ port cutoffs ('+fmt(fcut)+' GHz).');
  const fqs=Array.from({length:NF},(_,i)=>lo+(hi-lo)*i/(NF-1)),lens=[];
  for(let l=min;l<=max;l+=step)lens.push(l);
  if(lens.at(-1)!==max)lens.push(max);
  const mid=Math.sqrt(A0*B0),q=(299.8/cfg.f/DX)/(4*Math.sqrt(Math.max(.05,1-(fc(mid)/cfg.f)**2)));
  // Beta in rad/mm. The log-Z taper targets exponential TE impedance variation at
  // the frozen design frequency, then converts it to physical width and rounds to solver grid.
  const bet=(w,f)=>2*Math.PI*f/299.8*Math.sqrt(Math.max(0,1-(fc(w)/f)**2));
  const f0=cfg.f,canLog=f0>fcut;
  const rows=[];
  function widths(spec){
   if(spec[0]==='abrupt')return [A,B];
   if(spec[0]==='qw')return [A,we(mid),B];
   return [A,...Array.from({length:K},(_,i)=>{
    const t=(i+.5)/K,shape=spec[2](t);
    if(spec[0]==='exp')return we(A0*Math.pow(B0/A0,t));
    if(spec[0]==='logz'){
     const u=bet(A,f0)/(2*Math.PI*f0/299.8),v=bet(B,f0)/(2*Math.PI*f0/299.8),w=u*Math.pow(v/u,t);
     return we((74.95/(DX*f0))/Math.sqrt(Math.max(1e-12,1-w*w)));
    }
    return we(A0+(B0-A0)*shape);
   }),B];
  }
  function reflected(ws,L,f){
   const b=ws.map(w=>bet(w,f)),last=b.length-2,d=last?L*DX/last:0;let gr=0,gi=0;
   for(let j=last;j>=0;j--){
    const sum=b[j]+b[j+1];if(sum<=0)return 1;
    const g=(b[j]-b[j+1])/sum;
    if(j===last){gr=g;continue}
    const z=2*b[j+1]*d,c=Math.cos(z),s=-Math.sin(z),tr=gr*c-gi*s,ti=gr*s+gi*c,nr=g+tr,ni=ti,dr=1+g*tr,di=g*ti,q=dr*dr+di*di;
    if(q<=0)return 1;
    gr=(nr*dr+ni*di)/q;gi=(ni*dr-nr*di)/q;
   }return Math.max(0,Math.min(1,gr*gr+gi*gi));
  }
  function evaluated(spec,l,ws){
   let worst=-1,avg=0,at=lo,pass=0;
   const power=fqs.map(f=>{const x=reflected(ws,l,f);if(x>worst){worst=x;at=f}avg+=x;if(db(x)<=goal)pass++;return x});
   return {profile:spec[0],name:spec[1],apply:spec[3],color:spec[4],length:l,mm:l*DX,worst,avg:avg/NF,worstAt:at,pass:pass/NF,power};
  }
  for(const spec of details){if(!spec[3]&&!extra||spec[0]==='logz'&&!canLog)continue;
   const ws=widths(spec),ls=spec[0]==='abrupt'?[0]:spec[0]==='qw'?(q<=max+.001?[q]:[]):lens;
   for(const l of ls)rows.push(evaluated(spec,l,ws));
  }
  rows.sort((a,b)=>a.worst-b.worst||a.length-b.length||a.avg-b.avg);
  const best=details.map(p=>rows.find(r=>r.profile===p[0])).filter(Boolean).sort((a,b)=>a.worst-b.worst);
  const pareto=[];let low=Infinity;for(const r of rows.slice().sort((a,b)=>a.length-b.length||a.worst-b.worst)){if(r.worst<low-1e-12){pareto.push(r);low=r.worst}}
  const baseSpec=details.find(x=>x[0]===cfg.prof),baseline=baseSpec&&evaluated(baseSpec,cfg.prof==='abrupt'?0:cfg.prof==='qw'?q:cfg.L,widths(baseSpec));
  const higher=Math.min(2*fc(A),2*fc(B),299.8/(2*10.16*we(A0)/WS),299.8/(2*10.16*we(B0)/WS));
  return {cfg,lo,hi,min,max,step,goal,extra,NF,fqs,rows,best,pareto,baseline,higher:hi>=higher,logzSkipped:extra&&!canLog};
 }
 const panel=ui('v16optimizer');
 panel.querySelector('h3').innerHTML='Broadband matching designer <span class="accent">THEORY</span>';
 panel.querySelector('p').textContent='Compare hundreds of physical taper lengths across a frequency band. Rank by minimum worst-case reflection; verify selected designs using the separate FDTD sweep.';
 ui('v16rank').textContent='Rank broadband candidates';
 const ctl=document.createElement('div');ctl.innerHTML=`
 <label>Minimum taper length <b id="opt18minval">5.7 mm</b><input id="opt18min" type="range" min="10" max="150" value="10"></label>
 <label>Length sampling step <select id="opt18step"><option value="10">5.72 mm</option><option value="5" selected>2.86 mm</option><option value="2">1.14 mm</option><option value="1">0.57 mm</option></select></label>
 <label>Target |S11| (dB) <input id="opt18goal" type="number" min="-60" max="-1" step="1" value="-20"></label>
 <label class="opt18check"><input id="opt18extra" type="checkbox" checked> Include 3 analytical prototype families</label>
 <p>Fixed geometries: abrupt step and quarter-wave transformer (length set by live design frequency); minimum taper length applies to variable-length families.</p>`;
 panel.insertBefore(ctl,ui('v16rank'));
 const extra=document.createElement('div');extra.innerHTML=`
 <div class="btns"><button id="opt18csv" disabled>Export ranking CSV</button><button id="opt18curves" disabled>Export curves CSV</button></div>
 <canvas id="opt18chart" width="300" height="172" aria-label="Broadband analytical reflection curves"></canvas>
 <div id="opt18legend"></div>`;
 panel.appendChild(extra);
 const st=document.createElement('style');st.textContent=`
 #v16optimizer .opt18check{display:flex!important;align-items:center;gap:7px}
 #v16optimizer .opt18check input{width:15px!important;height:15px!important}
 #opt18chart{width:100%;height:auto;background:rgba(5,14,26,.65);border:1px solid rgba(94,225,255,.18);border-radius:8px;margin-top:8px}
 #opt18legend{font-size:10px;display:flex;gap:5px;flex-wrap:wrap;margin-top:5px}
 #opt18legend span{display:inline-flex;align-items:center;gap:4px}
 #opt18legend i{display:inline-block;width:10px;height:3px;border-radius:2px}
 #v16rankresult{overflow-x:auto}#v16rankresult table{font-size:10px;width:100%;border-collapse:collapse}
 #v16rankresult td,#v16rankresult th{white-space:normal;text-align:left;padding:4px 2px}
 #v16rankresult td button{font-size:9px;padding:4px 5px;min-height:22px}
 .opt18kpi{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin:8px 0}
 .opt18kpi div{border:1px solid rgba(94,225,255,.18);border-radius:6px;padding:6px;font-size:10px}
 .opt18kpi strong{display:block;font-size:13px;color:#70def5}
 `;document.head.appendChild(st);
 ui('opt18min').oninput=()=>ui('opt18minval').textContent=fmt(+ui('opt18min').value*DX,1)+' mm';
 let last=null,key='';
 function display(r){
  const rs=ui('v16rankresult'),best=r.rows[0],app=r.rows.find(x=>x.apply),shortest=r.rows.filter(x=>db(x.worst)<=r.goal).sort((a,b)=>a.length-b.length||a.worst-b.worst)[0];
  rs.innerHTML='<div class="opt18kpi"><div>Best worst-band |S11|<strong>'+fmt(db(best.worst),1)+' dB</strong>'+best.name+(best.apply?'':' · prototype')+'</div><div>Best implementable<strong>'+fmt(db(app.worst),1)+' dB</strong>'+app.name+' · '+fmt(app.mm,1)+' mm</div></div><p>'+r.rows.length+' candidates · '+r.NF+' frequency samples each · '+fmt(r.lo)+'–'+fmt(r.hi)+' GHz · '+r.pareto.length+' nondominated length/reflection tradeoffs.</p>'+
  '<p>'+(shortest?'Shortest sampled design meeting '+fmt(r.goal,0)+' dB target: '+shortest.name+' · '+fmt(shortest.mm,1)+' mm'+(shortest.apply?'':' (prototype)')+'.':'No sampled design meets '+fmt(r.goal,0)+' dB at every sampled frequency.')+'</p>'+
  '<table><thead><tr><th>Best per family</th><th>Length</th><th>Worst dB</th><th>Band pass</th><th></th></tr></thead><tbody>'+r.best.map((x,i)=>'<tr><td>'+x.name+'</td><td>'+fmt(x.mm,1)+'</td><td>'+fmt(db(x.worst),1)+'</td><td>'+fmt(x.pass*100,0)+'%</td><td>'+(x.apply?'<button data-opt18apply="'+i+'">Apply</button>':'<span title="Analytical-only; not implemented in FDTD">Theory</span>')+'</td></tr>').join('')+'</tbody></table>'+
  '<p>Worst means worst among sampled frequencies; no global-continuous optimum guarantee. '+(r.higher?'Higher guide modes may propagate in this band. ':'')+(r.logzSkipped?'Log-impedance prototype omitted because live design frequency is below cutoff. ':'')+'Prototype geometries cannot be applied to the FDTD solver. Analytical estimates omit wall loss, evanescent-mode coupling and numerical effects.</p>';
  rs.querySelectorAll('[data-opt18apply]').forEach(b=>b.onclick=()=>{
   if(key!==physicsKey()){rs.insertAdjacentHTML('beforeend','<p>Model changed. Rank again before applying a saved candidate.</p>');return}
   const x=r.best[+b.dataset.opt18apply];if(!x.apply)return;
   P.prof=x.profile;if(x.profile!=='qw'&&x.profile!=='abrupt')P.L=x.length;
   $('prof').value=P.prof;$('L').value=P.L;labels();rebuild();key=physicsKey();
   rs.insertAdjacentHTML('beforeend','<p class="accent">Applied '+x.name+'. Run the independent S-parameter sweep to validate it.</p>');
  });draw(r);
 }
 function draw(r){
  const c=ui('opt18chart'),g=c.getContext('2d'),W=c.width,H=c.height,L=34,R=W-10,T=12,B=H-25,top=0,bottom=Math.min(-50,r.goal-10),X=(i)=>L+(R-L)*i/(r.NF-1),Y=d=>T+(B-T)*(top-Math.max(bottom,Math.min(top,d)))/(top-bottom);
  g.clearRect(0,0,W,H);g.font='9px sans-serif';g.lineWidth=1;g.fillStyle='#a8bfd7';g.textAlign='right';
  for(let d=0;d>=bottom;d-=10){const y=Y(d);g.strokeStyle='rgba(133,183,220,.15)';g.beginPath();g.moveTo(L,y);g.lineTo(R,y);g.stroke();g.fillText(d,L-4,y+3)}
  g.textAlign='center';g.fillText(fmt(r.lo)+' GHz',L+12,H-6);g.fillText(fmt(r.hi)+' GHz',R-12,H-6);
  g.strokeStyle='#d0b26f';g.setLineDash([4,3]);g.beginPath();g.moveTo(L,Y(r.goal));g.lineTo(R,Y(r.goal));g.stroke();g.setLineDash([]);
  const selected=[...(r.baseline?[{...r.baseline,name:'Starting geometry',color:'#b7c2d0',base:true}]:[]),...r.best.slice(0,3)];
  const app=r.rows.find(x=>x.apply);if(!selected.some(x=>!x.base&&x.profile===app.profile))selected.push(app);
  for(const x of selected){g.strokeStyle=x.color;g.lineWidth=x.base?1:1.8;g.setLineDash(x.base?[3,3]:[]);g.beginPath();x.power.forEach((p,i)=>{const px=X(i),py=Y(db(p));if(i)g.lineTo(px,py);else g.moveTo(px,py)});g.stroke();g.setLineDash([])}
  ui('opt18legend').innerHTML=selected.map(x=>'<span><i style="background:'+x.color+'"></i>'+x.name+'</span>').join('');
 }
 function csvQuote(v){const t=String(v);return '"'+t.replace(/"/g,'""')+'"'}
 function csv(r,curves=false){
  const meta=['profile','geometry_status','length_mm','direction','ratio','design_f_GHz','band_lo_GHz','band_hi_GHz','samples','target_dB','worst_S11_dB','worst_f_GHz','mean_reflected_power','sample_pass_percent','pareto'];
  const header=curves?['profile','geometry_status','length_mm','f_GHz','S11_dB']:meta;
  const rows=curves?r.best.flatMap(x=>r.fqs.map((f,i)=>[x.name,x.apply?'applicable':'analytical prototype',fmt(x.mm,6),fmt(f,6),fmt(db(x.power[i]),6)])):
   r.rows.map(x=>[x.name,x.apply?'applicable':'analytical prototype',fmt(x.mm,6),r.cfg.rev?'big to small':'small to big',r.cfg.rat,r.cfg.f,r.lo,r.hi,r.NF,r.goal,fmt(db(x.worst),6),fmt(x.worstAt,6),fmt(x.avg,9),fmt(x.pass*100,3),r.pareto.includes(x)]);
  return '# WAVEG V18 · sampled, lossless single-mode analytical TE10 estimates; not numerical FDTD results\n'+[header,...rows].map(row=>row.map(csvQuote).join(',')).join('\n');
 }
 function exportCSV(curves){if(!last)return;const url=URL.createObjectURL(new Blob([csv(last,curves)],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=curves?'WAVEG-matching-curves.csv':'WAVEG-matching-ranking.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2500)}
 ui('opt18csv').onclick=()=>exportCSV(false);ui('opt18curves').onclick=()=>exportCSV(true);
 ui('v16rank').onclick=()=>{try{const cfg=physicsConfig();last=model(cfg,+ui('v16flo').value,+ui('v16fhi').value,+ui('opt18min').value,+ui('v16maxl').value,+ui('opt18step').value,ui('opt18extra').checked,+ui('opt18goal').value);key=physicsKey();display(last);ui('opt18csv').disabled=ui('opt18curves').disabled=false}catch(e){last=null;ui('v16rankresult').textContent=e.message;ui('opt18csv').disabled=ui('opt18curves').disabled=true;ui('opt18legend').textContent='';const c=ui('opt18chart');c.getContext('2d').clearRect(0,0,c.width,c.height)}};
 return {model,csv,result:()=>last};
})();
window.WL.optimizer=OPT18;
