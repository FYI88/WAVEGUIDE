const fs=require('fs'),vm=require('vm'),assert=require('assert');
const {parseHTML}=require('linkedom'),{createCanvas,Image}=require('@napi-rs/canvas');
const html=fs.readFileSync('index.html','utf8'),{document,window:dom}=parseHTML(html);
const q=id=>document.getElementById(id);
const canvases=new WeakMap(),getCanvas=node=>{let c=canvases.get(node);const w=Number(node.getAttribute('width'))||node.width||300,h=Number(node.getAttribute('height'))||node.height||150;
if(!c){c=createCanvas(Math.max(1,w),Math.max(1,h));canvases.set(node,c)}if(c.width!==w)c.width=w;if(c.height!==h)c.height=h;return c};
const CanvasProto=Object.getPrototypeOf(q('c'));
CanvasProto.getContext=function(type){if(type!=='2d')return null;const ctx=getCanvas(this).getContext('2d');return new Proxy(ctx,{get(o,k){const v=o[k];if(k==='drawImage')return (src,...a)=>o.drawImage(canvases.has(src)||src?.tagName==='CANVAS'?getCanvas(src):src,...a);if(typeof v==='function')return v.bind(o);return v},set(o,k,v){o[k]=v;return true}})};
const elem=dom.HTMLElement.prototype;
elem.getBoundingClientRect=function(){if(this.id==='wlframe')return {left:310,right:1106,top:72,bottom:852,width:796,height:780};if(this.id==='lens')return {left:1118,top:72,right:1432,bottom:274,width:314,height:202};return {left:0,top:0,right:560,bottom:330,width:560,height:330}};
for(const p of ['clientWidth','offsetWidth','clientHeight','offsetHeight'])Object.defineProperty(elem,p,{configurable:true,get(){return p.endsWith('Width')?560:330}});
elem.setPointerCapture=()=>{};elem.releasePointerCapture=()=>{};elem.scrollIntoView=()=>{};
const selectProto=Object.getPrototypeOf(q('prof'));
Object.defineProperty(selectProto,'value',{configurable:true,get(){return this.__value??this.querySelector('option[selected]')?.getAttribute('value')??this.querySelector('option')?.getAttribute('value')??''},set(x){this.__value=String(x)}});
Object.defineProperty(selectProto,'selectedIndex',{configurable:true,get(){return Array.from(this.querySelectorAll('option')).findIndex(x=>x.value===this.value)},set(x){this.value=this.querySelectorAll('option')[x]?.value}});
const raf=[],intervals=[],timeouts=[];
const localStore=new Map();
if(process.env.INITIAL_LAYOUT==='docked')localStore.set('waveg.workspace.v1',JSON.stringify({layout:'docked',classic:{left:true,right:false},docked:{left:true,right:true},tools:false,minimized:false}));
const sandbox={document,console,innerWidth:process.env.MOBILE?390:1440,innerHeight:process.env.MOBILE?844:900,devicePixelRatio:1,performance,Image,TextDecoder,TextEncoder,URL,Blob,Headers,Request,Response,fetch,atob,btoa,Event:dom.Event,CustomEvent:dom.CustomEvent,DOMParser:dom.DOMParser,
navigator:{clipboard:{writeText:async()=>{}}},localStorage:{getItem:k=>localStore.get(k)||null,setItem:(k,v)=>localStore.set(k,v)},
addEventListener:(...a)=>dom.addEventListener(...a),dispatchEvent:(...a)=>dom.dispatchEvent(...a),removeEventListener:(...a)=>dom.removeEventListener(...a),
requestAnimationFrame:fn=>{raf.push(fn);return raf.length},cancelAnimationFrame:()=>{},setInterval:(fn,t)=>{intervals.push(fn);return intervals.length},clearInterval:()=>{},setTimeout:(fn,t)=>{timeouts.push(fn);return timeouts.length},clearTimeout:()=>{},ResizeObserver:class{constructor(fn){this.fn=fn}observe(){}disconnect(){}},matchMedia:()=>({matches:false})};
sandbox.window=sandbox;sandbox.self=sandbox;const c=vm.createContext(sandbox);
const files=fs.readdirSync('work').filter(x=>/^script\d+\.js$/.test(x)).sort((a,b)=>Number(a.match(/\d+/)[0])-Number(b.match(/\d+/)[0]));
for(const f of files){
 console.log('LOAD',f);vm.runInContext(fs.readFileSync('work/'+f,'utf8'),c,{filename:f});
 if(f==='script3.js'){vm.runInContext(`THREE.WebGLRenderer=class{
 constructor(o){this.domElement=o.canvas;this.autoClear=true;this.capabilities={getMaxAnisotropy:()=>8,isWebGL2:true};this.extensions={has:()=>false};this.info={render:{calls:0}};this._rt=null}
 setPixelRatio(d){this.d=d} setSize(w,h){this.domElement.width=w;this.domElement.height=h}
 render(sc,cam){sc.updateMatrixWorld();cam.updateMatrixWorld();this.info.render.calls++}
 getRenderTarget(){return this._rt} setRenderTarget(t){this._rt=t} setViewport(){} setScissor(){} setScissorTest(){} setClearColor(){} clear(){} compile(){} getPixelRatio(){return this.d||1}
 getDrawingBufferSize(v){return v.set(1440,900)} getSize(v){return v.set(1440,900)} getContext(){return{}}
 }`,c)}
}
const ev=(id,type='click')=>{const el=q(id),event={target:el,currentTarget:el,preventDefault(){}};if(type==='click'){el.onclick?.(event)}else{el['on'+type]?.(event)}};
function workingFrames(n=1){for(let i=0;i<n;i++){const f=raf.splice(0);for(const cb of f)cb(performance.now()+16*i)}}
function providers(){for(const k of['E','W','M']){const p=sandbox['GF_'+k]();assert(p.layout===k);assert(p.tiles.length);console.log('provider',k,p.sub)}}
(async()=>{
 document.dispatchEvent(new dom.Event('DOMContentLoaded'));
 console.log('BOOT OK', sandbox.THREE.REVISION, !!sandbox.WL, !!sandbox.WL.v16);
 const W=sandbox.WL,d=W._dbg,v=W.v16;
 assert.equal(d.sims.length,5);
 if(process.env.V20_ONLY){
  assert(W.taperLoss&&W.taperLossUI&&sandbox.WAVEGGPU);assert.equal(q('w_sc').value,sandbox.WLW.P.sc);assert.equal(sandbox.WaterValidation.fromLive({...sandbox.WLW.P,prof:'lin'}).profile,'linear');
  W.preset('text');const before=JSON.stringify(d.physicsConfig());W.materials.setWall('copper');
  const cfg=W.taperLossUI.geometry();assert(!cfg.reason&&cfg.model.sigma===58e6&&cfg.model.gridSections.length>0);
  const r=W.taperLoss.solve(cfg.model),pec=W.taperLoss.solve({...cfg.model,sigma:Infinity});assert(r.valid&&pec.valid&&r.A>0&&pec.A===0&&Math.abs(r.res)<1e-12);
  assert(q('taperloss20geom').textContent.includes('58.00'));assert(!q('taperloss20csv').disabled);
  W.materials.setWall('pec');assert(q('taperloss20geom').textContent.includes('PEC'));assert.equal(JSON.stringify(d.physicsConfig()),before);
  W.materials.setWall('copper');q('mat17insert').value='ptfe';ev('mat17insert','change');assert(q('taperloss20csv').disabled);assert(W.taperLossUI.geometry().reason);
  q('mat17insert').value='air';ev('mat17insert','change');assert(!q('taperloss20csv').disabled);
  assert(q('gpu20result').textContent.includes('Not executed'));assert.equal(typeof sandbox.WAVEGGPU.run,'function');
  console.log('V20 taper UI, physics independence, unsupported-state gate and GPU opt-in PASS',JSON.stringify({R:r.R,T:r.T,A:r.A,pecR:pec.R,pecT:pec.T,res:r.res}));
  return;
 }
 if(process.env.V19_ONLY){
  assert(W.fill&&W.wallLoss&&W.numericValidation&&sandbox.WaterValidation&&sandbox.WAVEGPerf);
  const f=W.fill.modal(.02286,8e9,4);assert(f.propagating&&Math.abs(f.fc-299792458/(4*.02286))<1e-3);
  const base={a:.02286,b:.01016,f:8e9,L:10,gamma:.5},pec=W.wallLoss.solve({...base,sigma:Infinity}),cu=W.wallLoss.solve({...base,sigma:58e6}),steel=W.wallLoss.solve({...base,sigma:1.4e6});assert(pec.valid&&cu.valid&&steel.valid);assert.equal(pec.A,0);assert(steel.A>cu.A&&cu.A>0);assert(Math.abs(cu.res)<1e-12);assert(Math.abs(steel.res)<1e-12);console.log('V19 wall loss',JSON.stringify({PEC:[pec.R,pec.T,pec.A],copper:[cu.R,cu.T,cu.A],steel:[steel.R,steel.T,steel.A]}));
  let renderer=new sandbox.THREE.WebGLRenderer({canvas:q('c')});const perf=sandbox.WAVEGPerf;perf.setMode('.65');for(let j=1;j<30;j++)perf.monitor(renderer,j*16);assert(Math.abs(renderer.getPixelRatio()-.65)<1e-9);assert(perf.state.fps>60&&perf.state.fps<65);ev('perf19motion');assert(!perf.allowsMotion());ev('perf19open');assert(!q('perf19panel').hidden);ev('perf19close');assert(q('perf19panel').hidden);perf.setMode('inherit');console.log('V19 render diagnostics PASS');
  sandbox.LAB='W';const w=sandbox.WLW;for(const sc of ['straight','shelf','width','beach']){Object.assign(w.P,{sc,prof:'abrupt',w1:36,w2:72,depth:.3,amp:.04,friction:.002,cw:false,T:60});w.rebuild();assert(!sandbox.EB_W().ok);let n=0;while(n<6000&&!sandbox.EB_W().settled){w.run(100);n+=100}const p=sandbox.EB_W();console.log('V19 pulse',sc,JSON.stringify(p));assert(p.settled);assert(Math.abs(p.res)<.025);assert.equal(p.ok,sc!=='width');sandbox.EBHUD.draw();if(!p.ok)assert.equal(q('eb').querySelector('[data-mini="R"] b').textContent,'—');assert(!sandbox.GF_W().ok)}
  console.log('V19 water pulse PASS');
  sandbox.LAB='E';W.preset('text');const cfg=d.physicsConfig(),rank=W.optimizer.model(cfg,7,8.2,10,150,10,true,-20),chosen=rank.rows.find(x=>x.apply),c=W.numericValidation.candidate(rank,chosen);let final,error;const key=JSON.stringify(cfg);W.numericValidation.execute(c,{progress:()=>{},cancel:()=>{throw Error('unexpected cancel')},error:e=>error=e,done:r=>final=r});W.preset('step');const live=JSON.stringify(d.physicsConfig());let count=0;while(!final&&!error&&timeouts.length&&count++<10000){timeouts.shift()();assert.equal(JSON.stringify(d.physicsConfig()),live)}if(error)throw error;assert(final&&final.rows.length===61);assert(final.rows.some(r=>r.refl!==null));assert.equal(JSON.stringify(cfg),key);console.log('V19 actual candidate sweep',JSON.stringify({profile:c.profile,length:c.length,usable:final.vs.length,worst:final.worst,error:final.err,steps:count}));assert(W.fullFill);{const er=2.1,k=Math.sqrt(er),fc=W.fullFill.config(c.cfg,er,c.cfg.f/k,c.lo/k,c.hi/k);assert(Math.abs(fc.cfg.f-c.cfg.f)<1e-10);let fill,err;W.fullFill.compute(fc,{progress:()=>{},cancel:()=>{throw Error('unexpected cancel')},error:e=>err=e,done:r=>fill=r});let steps=0;while(!fill&&!err&&timeouts.length&&steps++<10000){timeouts.shift()();assert.equal(JSON.stringify(d.physicsConfig()),live)}if(err)throw err;assert(fill&&fill.rows.length===61&&fill.rows.every(x=>x.valid));let max=0;for(let i=0;i<61;i++){assert(Math.abs(fill.rows[i].f-final.rows[i].f/k)<1e-10);if(fill.rows[i].R!=null)max=Math.max(max,Math.abs(fill.rows[i].R-final.r.s11[i]**2))}assert(max<1e-8);console.log('V19.1 full filled-guide sweep',JSON.stringify({er,cutoff:fill.cutoffIn,usable:fill.rows.filter(x=>x.valid).length,maxPowerDifference:max}));}console.log('V19 CHECKS PASSED');return;
 }
 if(process.env.V17_ONLY){
  assert(q('v16brand').querySelector('img').getAttribute('src').startsWith('data:image/webp;base64,'));
  assert(q('v17materials'));W.materials.setWall('copper');const lossCu=W.materials.rectLoss(58e6);assert(lossCu>0);assert(W.materials.rectLoss(1.4e6)>lossCu);assert.equal(W.materials.rectLoss(Infinity),0);
  q('mat17insert').value='ptfe';ev('mat17insert','change');assert.equal(d.physicsConfig().er,2.1);assert(d.physicsConfig().sg>0&&d.physicsConfig().slOn);q('mat17insert').value='fr4';ev('mat17insert','change');assert(d.physicsConfig().er>4);q('mat17insert').value='air';ev('mat17insert','change');assert(!d.physicsConfig().slOn);console.log('V17 materials physics/estimates PASS');
  W.preset('text');const c=sandbox.WLCOMP;c.open();ev('lc_link');let state=c.state();assert(Math.abs(state.eRatio-state.wRatio)<.03);let prior=d.tick();c.runCycle(.25);assert(d.tick()>prior);ev('lc_reset');assert.equal(d.tick(),0);c.close();console.log('V17 linked comparison PASS');
  sandbox.LAB='W';const w=sandbox.WLW;for(const [sc,ideal] of [['straight',0],['width',1/9],['shelf',((1-Math.sqrt(.3))/(1+Math.sqrt(.3)))**2]]){Object.assign(w.P,{sc,prof:'abrupt',w1:36,w2:72,depth:.3,amp:.04,friction:0,cw:true});w.rebuild();assert(!sandbox.EB_W().ok);assert(Math.abs(w.experiment().idealR-ideal)<1e-9);w.run(3200);const b=sandbox.EB_W();assert(b.ok);assert([b.R,b.T,b.A,b.S,b.res].every(Number.isFinite));assert.equal(sandbox.GF_W().vals.rp,b.R*100);console.log('V17 water',sc,JSON.stringify(b));if(sc==='straight')assert(b.R<.03)}
  q('w_workbench').click();assert(!q('water-workbench').hidden);for(const mode of ['eta','h','c','u','q','E','F']){q('w_layer').value=mode;ev('w_layer','change')}q('w_tank').click();assert(!w.P.tank);w.P.cw=false;w.rebuild();w.run(200);assert(!sandbox.EB_W().ok);console.log('V17 water workbench PASS');
  sandbox.LAB='E';W.preset('step');d.run(3800);assert(sandbox.GF_E().ok);assert(q('r17canvas'));console.log('V17 settled EM provider PASS');
  console.log('V17 CHECKS PASSED');return;
 }

 const L=sandbox.WLLayout,body=document.body,cam=new sandbox.THREE.PerspectiveCamera(45,1,.1,100);
 assert.equal(L.state.layout,process.env.INITIAL_LAYOUT==='docked'?'docked':'classic');
 assert.equal(q('v16brand').querySelector('strong').textContent,'WAVEG');
 assert.equal(document.title,'WAVEG — Waveguide & Wave Laboratory');
 assert(q('eb').parentNode===q('v16right'));assert.equal(q('v16right').firstElementChild.id,'v16inshead');
 const initialConfig=JSON.stringify(d.physicsConfig()),initialTick=d.tick();
 ev('v16glass');assert.equal(L.state.layout,'classic');assert(body.classList.contains('classic-layout'));
 assert.equal(L.prepare(cam).width,sandbox.innerWidth);assert.equal(L.rect().height,sandbox.innerHeight);
 if(!L.state.right)ev('v16instruments');
 assert(!L.state.tools);ev('v16tools');assert(L.state.tools);assert(body.classList.contains('classic-tools-open'));
 ev('v16min');assert(L.state.minimized);assert.equal(q('v16min').getAttribute('aria-expanded'),'false');
 const emRead=sandbox.EB_E,waterRead=sandbox.EB_W;
 const mini=k=>q('eb').querySelector('[data-mini="'+k+'"] b').textContent;
 const miniStatus=()=>q('eb').querySelector('.emini-state').textContent;
 // Deterministic readout tests (same measurement providers as expanded HUD).
 sandbox.EB_E=()=>({ok:true,R:.0023,T:.961,A:0,S:-.008,res:.0447});
 sandbox.EBHUD.draw();assert(/0[.,]23/.test(mini('R')));assert(/96[.,]1/.test(mini('T')));assert(mini('S').includes('−'));assert(/gap|écart/.test(miniStatus()));
 sandbox.EB_E=()=>({ok:false,prog:.42});sandbox.EBHUD.draw();assert.equal(mini('R'),'—');assert.equal(mini('T'),'—');assert(miniStatus().includes('42'));
 sandbox.EB_E=()=>({ok:true,est:true,R:.13,T:.87,A:null,S:null});sandbox.EBHUD.draw();assert(mini('T').startsWith('≈'));assert.equal(mini('A'),'—');assert.equal(mini('S'),'—');
 sandbox.EB_W=()=>({ok:true,R:.111,T:.889,A:0,S:0,res:0});sandbox.LAB='W';sandbox.EBHUD.draw();assert(/11[.,]1/.test(mini('R')));assert(/88[.,]9/.test(mini('T')));
 sandbox.LAB='M';sandbox.EBHUD.draw();assert(q('v16mfc').textContent.includes('GHz'));assert(q('v16mvg').textContent.includes(' c'));
 sandbox.LAB='E';sandbox.EB_E=emRead;sandbox.EB_W=waterRead;sandbox.EBHUD.draw();
 console.log('Compact instrumentation: tiny reflection, raw signed storage, inferred transmission, missing values, settling, Water and Modes — PASS');

 ev('v16tools');assert(L.state.tools&&!L.state.minimized);
 const f=q('hud').querySelector('.fold'),wfold=q('w_hud').querySelector('.fold'),mfold=q('m_hud').querySelector('.fold');
 for(const b of[f,wfold,mfold]){b.onclick();assert(b.parentNode.classList.contains('folded'))}
 const leftBefore=L.state.left,rightBefore=L.state.right;
 ev('v16controls');assert.notEqual(L.state.left,leftBefore);assert.equal(L.state.right,rightBefore);
 ev('v16dock');assert.equal(L.state.layout,'docked');assert(body.classList.contains('docked-layout'));assert(!body.classList.contains('classic-layout'));assert.equal(L.prepare(cam).width,796);
 ev('v16glass');assert.equal(L.state.left,!leftBefore);assert.equal(L.state.right,rightBefore);assert(f.parentNode.classList.contains('folded'));
 const beforeFocus={left:L.state.left,right:L.state.right};ev('v16focus');assert(!L.state.left&&!L.state.right&&L.state.focused);
 const esc=new dom.Event('keydown');esc.key='Escape';document.dispatchEvent(esc);assert(!L.state.focused);assert.equal(L.state.left,beforeFocus.left);assert.equal(L.state.right,beforeFocus.right);
 ev('v16focus');L.showInstruments();assert(L.state.right&&L.state.tools&&!L.state.focused);
 const savedLayout=JSON.parse(localStore.get('waveg.workspace.v1'));assert.equal(savedLayout.layout,'classic');assert(savedLayout.tools);
 for(const b of[f,wfold,mfold])b.onclick();
 if(!L.state.left)ev('v16controls');
 ev('v16tools');assert(!L.state.tools);
 assert.equal(JSON.stringify(d.physicsConfig()),initialConfig);assert.equal(d.tick(),initialTick);
 console.log('WAVEG theme, layout viewport, independent panes, folds, Tools/minimize, focus/Escape, saved preferences and unchanged physics: PASS');
 if(process.env.LAYOUT_ONLY){console.log('LAYOUT CHECKS PASSED');return}

 workingFrames(3);
 assert(d.tick()>0);
 // actual CPU solver, rectangular, each scenario and mode including quarter-wave
 for(const k of ['text','step','rev','qw','slq','slh','abs','iris']){W.preset(k);d.run(70);d.modes();v.updateSlice();assert(d.sims.every(s=>s.Ez.every(Number.isFinite)));console.log('preset',k,'ok')}
 W.preset('text');d.run(1400);v.updateSlice();console.log('rect energy',sandbox.EB_E(), 'probe',q('v16ep').textContent);
 for(const f of ['field','water','part','phot','refl','split']){W.setRm(f);d.modes();v.draw();console.log('render branch',f,'ok')}
 W.setRm('field');for(const f of ['E','H','S']){v.state.field=f;v.updateArrows();v.updateSlice();v.draw();console.log('vector',f,'ok')}
 ev('v16clip');assert(v.state.clip);q('v16clipx').value=200;ev('v16clipx','input');ev('v16scale');v.state.slice=true;v.draw();
 // Compare all five: force charts and at least one RAF
 W.preset('qw');W.setCmp(true);workingFrames(9);W.refreshCharts();assert(q('hm').children.length===5);console.log('five-profile compare OK');W.setCmp(false);
 providers();
 // inactive EM loop must not advance the EM tick
 const before=d.tick();sandbox.LAB='M';workingFrames(3);assert.equal(d.tick(),before);sandbox.LAB='W';workingFrames(3);assert.equal(d.tick(),before);sandbox.LAB='E';workingFrames(2);assert(d.tick()>before);
 // optimizer sweeps frozen geometry length
 W.preset('text');const key=JSON.stringify(d.physicsConfig()),rank=v.rank(7,8.2,150);assert(rank.length===5);assert(rank.every(x=>Number.isFinite(x.worst)&&x.len<=150));assert.equal(JSON.stringify(d.physicsConfig()),key);console.log('rank',rank.map(r=>[r.prof,r.len,(10*Math.log10(r.worst)).toFixed(2)]));ev('v16rank');
 // sweep snapshot: kick off, change live frequency and profile, drain chunks.
 if(!process.env.FAST){W.preset('abs');const original=d.physicsConfig();let done,err,cancelled=false;
 d.sweepRun({lo:6.6,hi:8.4,th:false,cancelled:()=>cancelled,prog:()=>{},cancel:()=>console.log('cancel branch'),error:e=>err=e,done:r=>done=r});
 W.preset('qw');const changed=JSON.stringify(d.physicsConfig());let count=0;
 while(!done&&!err&&timeouts.length&&count++<10000){timeouts.shift()();assert.equal(JSON.stringify(d.physicsConfig()),changed)}
 if(err)throw err;assert(done);assert.equal(done.cfg.prof,original.prof);assert.equal(done.cfg.sg,original.sg);assert.equal(done.f.length,61);assert(done.s11.some(Number.isFinite));console.log('sweep isolated',count,done.cfg,'finite S11',done.s11.filter(Number.isFinite).length);
 }
 // cancellation
 let wasCancelled=false;d.sweepRun({lo:6.6,hi:8.4,th:false,cancelled:()=>true,prog:()=>{},cancel:()=>wasCancelled=true,error:e=>{throw e},done:()=>{throw Error('cancelled sweep completed')}});assert(wasCancelled);
 // JSON setup round-trip, validation before mutation
 W.preset('abs');const saved=v.snapshot(),beforeSetup=JSON.stringify(saved.physics);W.preset('step');v.restoreSetup(saved);assert.equal(JSON.stringify(d.physicsConfig()),beforeSetup);
 const bad=JSON.parse(JSON.stringify(saved));bad.physics.sg=999;assert.throws(()=>v.restoreSetup(bad));assert.equal(JSON.stringify(d.physicsConfig()),beforeSetup);console.log('setup roundtrip & invalid config rejection OK');
 // rectangular long runs to confirm practical numerical behavior
 W.preset('step');d.run(3800);console.log('abrupt settled',JSON.stringify(sandbox.EB_E()));W.preset('text');d.run(3800);console.log('cosine settled',JSON.stringify(sandbox.EB_E()));
 // circular
 q('gsel').value='circ';ev('gsel','change');d.run(600);v.updateSlice();v.state.field='H';v.updateArrows();v.draw();assert(d.sims.every(s=>s.Ez.every(Number.isFinite)));console.log('circular sampler', v.sample(100,50));providers();
 // GLB file rejection and valid self-contained minimal triangle test
 await v.loadGlb({name:'invalid.glb',size:3,arrayBuffer:async()=>new ArrayBuffer(3)});assert(q('v16assetstatus').textContent.includes('Could not import'));
 const verts=new Float32Array([-1,0,0,1,0,0,0,1,0]),data=Buffer.from(verts.buffer);let j=Buffer.from(JSON.stringify({asset:{version:'2.0'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0}],meshes:[{primitives:[{attributes:{POSITION:0}}]}],buffers:[{byteLength:data.length}],bufferViews:[{buffer:0,byteOffset:0,byteLength:data.length,target:34962}],accessors:[{bufferView:0,componentType:5126,count:3,type:'VEC3',min:[-1,0,0],max:[1,1,0]}]}));
 j=Buffer.concat([j,Buffer.alloc((4-j.length%4)%4,32)]);const b=Buffer.alloc(12+8+j.length+8+data.length);b.writeUInt32LE(0x46546c67,0);b.writeUInt32LE(2,4);b.writeUInt32LE(b.length,8);b.writeUInt32LE(j.length,12);b.writeUInt32LE(0x4e4f534a,16);j.copy(b,20);b.writeUInt32LE(data.length,20+j.length);b.writeUInt32LE(0x004e4942,24+j.length);data.copy(b,28+j.length);
 await v.loadGlb({name:'triangle.glb',size:b.length,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)});console.log('GLB',q('v16assetstatus').textContent);assert(v.state.asset);assert(v.state.reference);v.draw();v.clearAsset();assert(!v.state.asset);
 // update all periodic callbacks once
 for(const cb of intervals)cb();
 console.log('ALL CHECKS PASSED');
})().catch(e=>{console.error(e);process.exitCode=1})
