/* Render-only diagnostics; the numerical solver always stays on the CPU. */
(()=>{
 const $=id=>document.getElementById(id),tab=$('tabs'),layout=window.WLLayout;
 if(!tab||!layout)return;
 const button=document.createElement('button');button.id='perf19open';button.textContent='Performance';button.title='Rendering diagnostics and low-motion controls';button.setAttribute('aria-expanded','false');tab.insertBefore(button,$('gfb'));
 const panel=document.createElement('section');panel.id='perf19panel';panel.hidden=true;panel.setAttribute('role','region');panel.setAttribute('aria-label','Rendering performance');
 panel.innerHTML=`<header><div><small>WAVEG / SYSTEM</small><h2>Render diagnostics</h2></div><button id="perf19close" aria-label="Close render diagnostics">×</button></header><div class="perf19grid"><div><small>Rendered FPS</small><b id="perf19fps">—</b></div><div><small>Frame interval</small><b id="perf19ms">—</b></div><div><small>Render buffer</small><b id="perf19buffer">—</b></div><div><small>Graphics context</small><b id="perf19context">—</b></div></div><label>Render pixel ratio <select id="perf19quality"><option value="inherit">Workspace default</option><option value="auto">Adaptive resolution</option><option value=".65">Economy · 0.65×</option><option value="1">Balanced · 1×</option><option value="2">High DPI · 2× maximum</option></select></label><button id="perf19motion" aria-pressed="false">Reduce camera motion</button><p id="perf19note">Adaptive resolution adjusts drawing-buffer density only, not grid size, solver steps, time step or measurements. Comparison mode may not be represented in the statistics.</p><p><strong>GPU evaluation:</strong> WAVEG renders with WebGL; the FDTD and shallow-water solvers use CPU arrays. WebGL availability alone does not validate a GPU physics backend. FPS is the observed render interval, not a GPU timer or hardware benchmark.</p>`;
 document.body.append(panel);
 const readPref=()=>{try{return JSON.parse(localStorage.getItem('waveg.render.v1')||'null')||{}}catch(e){return{}}},cfg=readPref(),allowed=['inherit','auto','.65','1','2'];let mode=allowed.includes(cfg.mode)?cfg.mode:'inherit',reduce=typeof cfg.reduce==='boolean'?cfg.reduce:matchMedia('(prefers-reduced-motion: reduce)').matches;
 let last=0,intervals=[],frames=0,cap=1,renderer=null,lab=null,loss=false,context='—',size='—',fps=0,ms=0;const defaults=new WeakMap(),overridden=new WeakSet();
 const store=()=>{try{localStorage.setItem('waveg.render.v1',JSON.stringify({mode,reduce}))}catch(e){}};
 function update(){const motion=$('perf19motion');motion.setAttribute('aria-pressed',String(reduce));motion.textContent=reduce?'Reduced camera motion ✓':'Reduce camera motion';$('perf19quality').value=mode;document.body.classList.toggle('waveg-reduced-motion',reduce);store()}
 function stats(){if(panel.hidden)return;$('perf19fps').textContent=fps?fps.toFixed(1):'—';$('perf19ms').textContent=ms?ms.toFixed(1)+' ms':'—';$('perf19buffer').textContent=size;$('perf19context').textContent=loss?'Context lost':context}
 function setMode(v){if(!allowed.includes(v))return;mode=v;cap=1;frames=0;intervals=[];last=0;if(renderer&&mode==='inherit'&&defaults.has(renderer)){renderer.setPixelRatio(defaults.get(renderer));overridden.delete(renderer)}update()}
 const open=()=>{panel.hidden=!panel.hidden;button.setAttribute('aria-expanded',String(!panel.hidden));stats();if(!panel.hidden)$('perf19close').focus?.()};button.onclick=open;$('perf19close').onclick=()=>{if(!panel.hidden)open();button.focus?.()};
 $('perf19quality').onchange=e=>setMode(e.target.value);$('perf19motion').onclick=()=>{reduce=!reduce;update()};document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){open();button.focus?.()}});
 for(const id of ['c','w_c','m_c']){const cv=$(id);if(cv){cv.addEventListener('webglcontextlost',()=>{loss=true;fps=ms=0;stats()});cv.addEventListener('webglcontextrestored',()=>{loss=false;last=0;stats()})}}
 function monitor(r,t=performance.now()){
  if(!r)return;renderer=r;if(lab!==window.LAB){lab=window.LAB;last=0;intervals=[];frames=0;fps=ms=0;cap=1}
  let dpr=r.getPixelRatio?.()||1;if(!defaults.has(r))defaults.set(r,dpr);if(mode==='inherit'){if(overridden.has(r)){r.setPixelRatio(defaults.get(r));overridden.delete(r);dpr=r.getPixelRatio?.()||1}defaults.set(r,dpr)}context=r.capabilities?.isWebGL2?'WebGL 2':'WebGL 1';
  if(last&&t>last&&t-last<1000){intervals.push(t-last);if(intervals.length>90)intervals.shift()}last=t;frames++;
  if(intervals.length>=10){ms=intervals.reduce((a,b)=>a+b,0)/intervals.length;fps=1000/ms}
  if(mode==='auto'&&frames%90===0&&intervals.length>=45){if(fps<26)cap=Math.max(.5,cap-.15);else if(fps>52)cap=Math.min(1.5,cap+.1)}
  if(mode!=='inherit'){overridden.add(r);const want=Math.min(devicePixelRatio||1,mode==='auto'?cap:+mode);if(Math.abs(dpr-want)>.01)r.setPixelRatio(want)}
  size=(r.domElement?.width||'—')+' × '+(r.domElement?.height||'—');if(frames%15===0)stats();
 }
 const draw=layout.draw;layout.draw=function(r,...args){monitor(r);return draw.call(layout,r,...args)};
 update();window.WAVEGPerf={monitor,setMode,allowsMotion:()=>!reduce,get state(){return{mode,reduce,fps,ms,cap,context,loss}}};
})();
