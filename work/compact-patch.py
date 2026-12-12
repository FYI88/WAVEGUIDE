# Runs within patch.py after prior source patches.
replace('<div class="emini"></div>', '''<div class="emini" aria-label="Live energy summary">
 <div class="emini-metrics">${['R','T'].map(k=>`<div class="emini-tile" data-mini="${k}" style="--mini-c:${COL[k]}"><span class="emini-lab"><span data-mini-label="${k}"></span><i></i></span><b>—</b></div>`).join('')}</div>
 <div class="emini-track" aria-hidden="true">${keys.map(k=>`<span data-mini-seg="${k}" style="--mini-c:${COL[k]}"></span>`).join('')}</div>
 <div class="emini-sub">${['A','S'].map(k=>`<span data-mini="${k}" style="--mini-c:${COL[k]}"><span data-mini-label="${k}"></span> <b>—</b></span>`).join('')}</div>
 <div class="emini-state wait" aria-live="off">—</div>
</div>''')
replace("q('#eb_c').title=min?T.show:T.hide}", """q('#eb_c').title=min?T.show:T.hide;
 const lbl={R:'R · '+T.R,T:'T · '+T.T,A:lang==='fr'?'A abs.':'A absorbed',S:lang==='fr'?'S stock.':'S stored'};keys.forEach(k=>{const e=q('[data-mini-label="'+k+'"]');e.textContent=lbl[k];q('[data-mini="'+k+'"]').title=T['h'+k]})}""")
replace("let last=null,lastLab=null;\nfunction draw()", """let last=null,lastLab=null;
function compactReading(b,T,sc,status){
 const value=k=>{const x=b[k];return Number.isFinite(x)&&!(!b.ok&&(b.est||!(b.prog>0)))?x:null},prec=x=>Math.abs(x*100)<1?2:1,positive=k=>Math.max(0,value(k)??0);
 const denom=Math.max(1,keys.reduce((a,k)=>a+positive(k),0));
 for(const k of keys){const x=value(k),out=q('[data-mini="'+k+'"] b');out.textContent=x===null?'—':(k==='T'&&b.est?'≈ ':'')+nf(x*100,prec(x))+'\\u202f%';out.classList.toggle('is-na',x===null);q('[data-mini-seg="'+k+'"]').style.width=(positive(k)>0?positive(k)/denom*100:0)+'%'}
 const state=q('.emini-state');state.className='emini-state '+sc;
 // Never imply a 100% measured transmission during settling or for inferred estimates.
 state.textContent=status;
 if(b.res!=null&&Number.isFinite(b.res)&&b.ok&&Math.abs(b.res)>.03&&!b.est)state.textContent+=(lang==='fr'?' · écart ':' · gap ')+nf(Math.abs(b.res)*100,1)+'%';
}
function compactModes(){
 if(!document.body.classList.contains('classic-instruments-min')||!window.GF_M)return;
 const p=window.GF_M().vals,fc=$('v16mfc'),vg=$('v16mvg'),st=$('v16mstate');
 fc.textContent=Number.isFinite(p.fc)?nf(p.fc,2)+' GHz':'—';vg.textContent=Number.isFinite(p.vg)?nf(p.vg,2)+' c':'—';
 st.textContent=p.ev?(lang==='fr'?'Sous coupure · évanescent':'Below cutoff · evanescent'):(lang==='fr'?'Mode propagatif':'Propagating mode');st.className='emini-state '+(p.ev?'wait':'live')
}
function draw()""".replace('\\u202f','\u202f'))
replace("if(lab==='M')return;\n if(lab!==lastLab)", "if(lab==='M'){compactModes();return;}\n if(lab!==lastLab)")
replace("q('.emini').innerHTML=has?keys.filter(k=>k!=='S').map(k=>`<span style=\"color:${COL[k]}\">${k} <b>${pc(v[k])}</b></span>`).join(''):'';", "compactReading(b,T,sc,st.textContent);")
