"""Package the mobile changes from the previous standalone build, preserving the solver."""
from pathlib import Path
s=Path('dist/WaveG-v23.4-Studio.html').read_text()
def rep(a,b,count=1):
 global s
 if s.count(a)<count: raise RuntimeError('Missing patch anchor: '+a[:100])
 s=s.replace(a,b,count)
# Lazy WebGL context for the two inactive labs. Store initialization calls
# without allocating GPU resources before the user opens them.
rep("window.makeWaveRenderer=function(options){\n const cv=options.canvas;",
"""window.makeWaveRenderer=function(options){
 const cv=options.canvas;
 if(cv.id!=='c'&&!options.wgEager){
  let real=null,dpr=window.wgNativeDPR(),size=[1,1,false],clear=null;
  const deferred={domElement:cv,get software(){return !!real?.software},get capabilities(){return real?.capabilities||{}},
   getPixelRatio:()=>real?.getPixelRatio()||dpr,setPixelRatio(v){dpr=v;if(real)real.setPixelRatio(v)},
   setSize(...v){size=v;if(real)real.setSize(...v)},setClearColor(...v){clear=v;if(real)real.setClearColor(...v)}};
  function ensure(){if(!real){const {wgEager,...o}={...options,wgEager:true};real=window.makeWaveRenderer({...o,wgEager:true});
   real.setPixelRatio(dpr);real.setSize(...size);if(clear)real.setClearColor(...clear);real.sample=deferred.sample;}return real}
  for(const k of ['setRenderTarget','setScissorTest','setScissor','setViewport','clear','render'])deferred[k]=(...args)=>ensure()[k](...args);
  return deferred
 }
 """)
# Attach the fallback projection functions for deferred renderers before context activation.
rep('if(R.software){let lastI=-1,j=49;R.sample=', '{let lastI=-1,j=49;R.sample=')
rep('if(ren.software)ren.sample=', 'ren.sample=')
# Avoid allocations and uploads to the water mesh while its context is inactive.
# Its existing numerical initialisation and grid remain intact.
# Add phasor math before the separate EM script.
rep('const U={uT:{value:tex},uD:{value:.22},uB:{value:.75}};',
"""const U={uT:{value:tex},uD:{value:.22},uB:{value:.75},uPreview:{value:0},uPC:{value:1},uPS:{value:0}};
"""+Path('work/mobile-cw-preview.js').read_text()+"""
const previewBuf=new Uint8Array(N*4),previewTex=new THREE.DataTexture(previewBuf,NX,NY,THREE.RGBAFormat);
previewTex.minFilter=previewTex.magFilter=THREE.LinearFilter;
let previewEpoch=-1,previewKind='',previewSample=null,previewPhase=0,previewTick=-1,lastFit=-Infinity;
let previewEnabled=(()=>{try{const saved=localStorage.getItem('waveg.cw.preview');return saved===null?window.wgCompact():saved==='1'}catch{return window.wgCompact()}})();
const sourceOmega=()=>Math.PI*P.f*DX/300;
function packPreview(a,b,peak){
 const inv=1/Math.max(1e-9,peak);
 for(let k=0,o=0;k<N;k++,o+=4){previewBuf[o]=128+127*clamp(a[k]*inv,-1,1);previewBuf[o+1]=ins[k]?255:0;previewBuf[o+2]=128+127*clamp(b[k]*inv,-1,1);previewBuf[o+3]=255}
 previewTex.needsUpdate=true;
}
function analyticPreview(){
 // Adiabatic, forward TE10 illustration only. Use discrete guide widths
 // and the selected frequency, with local phase accumulation.
 const a=new Float32Array(N),b=new Float32Array(N);
 let phase=0;
 for(let i=0;i<NX;i++){
  const w=we(hw(i)),q=Math.sqrt(Math.max(0,1-(fcw(w)/P.f)**2));
  phase+=2*sourceOmega()*q;
  const cs=-Math.sin(phase),sn=Math.cos(phase);
  for(let j=0;j<NY;j++){
   const k=i+j*NX,v=ins[k]?Math.cos(Math.PI*(j-YC)/(2*w)):0;
   a[k]=v*cs;b[k]=v*sn;
  }
 }
 packPreview(a,b,1);previewKind='Analytic preview'
}
function setPreviewStatus(kind){
 if(window.wgVisualKind!==kind){window.wgVisualKind=kind;window.wgWake?.()}
}
function previewFrame(now,dt){
 const allowed=previewEnabled&&P.gain>0&&P.cw&&!cmp&&!P.circ&&!P.slOn&&!P.irOn&&P.f>Math.max(fcw(we(WS)),fcw(we(WB)))*1.01&&rmode==='field'&&P.lid!=='solid'&&!V16.state.reference&&!V16.state.slice&&V16.state.field==='off'&&!window._LP?.open;
 if(!allowed){
  if(U.uPreview.value){U.uPreview.value=0;U.uT.value=tex;upload()}
  setPreviewStatus('');return false
 }
 if(previewEpoch!==epoch){
  previewEpoch=epoch;previewSample=null;previewTick=-1;lastFit=-Infinity;previewPhase=sourceOmega()*tick;
  analyticPreview();
 }
 // Use two exact, settled snapshots when the phase difference is well conditioned.
 // They are copied, so the renderer never mutates the integrator.
 if(tick>=3600&&tick>=lastFit+180&&tick!==previewTick){
  previewTick=tick;
  if(previewSample){
   const delta=(tick-previewSample.tick)*sourceOmega();
   if(Math.abs(Math.sin(delta))>=.45){
    const result=window.wgCWMath.fit(Ez,previewSample.field,tick*sourceOmega(),delta);
    if(result&&result.peak>1e-8){packPreview(result.a,result.b,result.peak);previewKind='FDTD phase playback';lastFit=tick}
    previewSample=null
   }else if(tick-previewSample.tick>150)previewSample={tick,field:Ez.slice()}
  }else previewSample={tick,field:Ez.slice()}
 }
 U.uT.value=previewTex;U.uPreview.value=1;
 if(P.play){previewPhase=(previewPhase+dt*sourceOmega()*P.speed*60)%(2*Math.PI);window.wgVisualSeq=(window.wgVisualSeq||0)+1}
 U.uPC.value=Math.cos(previewPhase);U.uPS.value=Math.sin(previewPhase);
 setPreviewStatus(previewKind);return P.play
}
window.wgPlayback={get enabled(){return previewEnabled},get kind(){return previewKind},set(v){previewEnabled=!!v;try{localStorage.setItem('waveg.cw.preview',v?'1':'0')}catch{}window.wgWake?.()}};
""")
rep('vertexShader:`uniform sampler2D uT;uniform float uD;varying vec2 vUv;varying float vE;\nvoid main(){vUv=uv;vec4 t=texture2D(uT,uv);vE=(t.r*255.-128.)/127.*step(.5,t.g);',
'''vertexShader:`uniform sampler2D uT;uniform float uD,uPreview,uPC,uPS;varying vec2 vUv;varying float vE;
void main(){vUv=uv;vec4 t=texture2D(uT,uv);float raw=(t.r*255.-128.)/127.;float q=(t.b*255.-128.)/127.;vE=mix(raw,raw*uPC+q*uPS,uPreview)*step(.5,t.g);''')
rep('fragmentShader:`uniform sampler2D uT;uniform float uB;varying vec2 vUv;varying float vE;',
    'fragmentShader:`uniform sampler2D uT;uniform float uB,uPreview,uPC,uPS;varying vec2 vUv;varying float vE;')
rep('float value=(field.r*255.-128.)/127.;','float raw=(field.r*255.-128.)/127.;float q=(field.b*255.-128.)/127.;float value=mix(raw,raw*uPC+q*uPS,uPreview);')
rep('f=(buf[4*(j*NX+i)]-128)/127;', '''o=4*(j*NX+i),f=U.uPreview.value?((previewBuf[o]-128)*U.uPC.value+(previewBuf[o+2]-128)*U.uPS.value)/127:(buf[o]-128)/127;''')
# Avoid CPU texture upload of exact snapshot while physics is displayed
# through the independent CW shader. Exact mode always restores it.
rep("const advanced=advance(now);\n if(fc>0&&!advanced", "const advanced=advance(now),playback=previewFrame(now,previewElapsed);\n if(fc>0&&!advanced&&!playback")
rep("if(advanced&&!cmp){upload();drawEnv()}", "if(advanced&&!cmp){if(!U.uPreview.value)upload();else{let peak=0;for(let k=0;k<N;k++)peak=Math.max(peak,Math.abs(Ez[k]));ref=Math.max(ref,peak)}drawEnv()}")
# A real-time display clock is independent of delayed solver frames.
rep("function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;", "function loop(now){const previewElapsed=Math.max(0,Math.min(1,(now-last)/1000)),dt=Math.min(.05,previewElapsed);last=now;")
# Defer the worker's first computation until the initial scene is drawn.
rep("V16.update();V16.draw(true);if(window.LENS3D)", "V16.update();V16.draw(true);window.wgInitialFrame=true;if(window.LENS3D)")
# The numerical sweep is calculated only when a chart consumes it.
rep("let S1=[];function calc(){S1=PR.map", "let S1=[];function calc(){S1=[]}function ensureSweep(){if(S1.length)return;S1=PR.map")
rep("function charts(){const xs=", "function charts(){ensureSweep();const xs=")
rep("function score(){const rows=", "function score(){ensureSweep();const rows=")
rep("window.GF_E=()=>{const ok=", "window.GF_E=()=>{ensureSweep();const ok=")
# Give layout and input a chance to run between large texture-generation stages.
rep("im.onload=()=>{const S=512,M=", "im.onload=async()=>{const yieldUI=()=>new Promise(r=>setTimeout(r,0));await yieldUI();const S=512,M=")
rep("  const sq=mkCan(O,O),sg=", "  await yieldUI();const sq=mkCan(O,O),sg=")
rep("  a.putImageData(ad,0,0);r.putImageData(rd,0,0);", "  a.putImageData(ad,0,0);r.putImageData(rd,0,0);await yieldUI();")
rep("  blurWrap(hBuf,W,H,7);let sd=", "  blurWrap(hBuf,W,H,7);await yieldUI();let sd=")
# Keep worker submission out of animation loop. A timer and message completion
# dispatch serial batches; physics remains identical and speed is still the user's.
rep("let measuredAt=performance.now(),completed=0,stepCost=0;", "let measuredAt=performance.now(),completed=0,stepCost=0,pumpTimer=0;\nfunction schedulePump(delay=4){if(!engine||pumpTimer)return;pumpTimer=setTimeout(()=>{pumpTimer=0;pump(performance.now())},delay)}")
rep("function stopEngine(){engine?.terminate();", "function stopEngine(){clearTimeout(pumpTimer);pumpTimer=0;engine?.terminate();")
rep("const j=job;job=null;spare=d.fields;", "const j=job;job=null;spare=d.fields;schedulePump(0);")
rep("window.wgThread='Worker';completed+=j.count;", "window.wgThread='Worker';completed+=j.count;")
rep("  };\n }catch(e){stopEngine()}finally{if(url)URL.revokeObjectURL(url)}", "  };schedulePump(0);\n }catch(e){stopEngine()}finally{if(url)URL.revokeObjectURL(url)}")
rep("const done=received;received=0;\n if(!P.play){clock.run(now,0,false,()=>{});window.wgSolverRate=0;completed=0;measuredAt=now;return done}", """const done=received;received=0;return done
}
function pump(now){
 if(!engine)return;
 if(!window.wgInitialFrame){schedulePump(50);return}
 if(cmp){schedulePump(100);return}
 if(!P.play||document.hidden||window.LAB!=='E'){clock.run(now,0,false,()=>{});window.wgSolverRate=0;completed=0;measuredAt=now;schedulePump(100);return}
 if(job)return;""")
rep("stepCost?Math.max(1,Math.floor(13/stepCost)):6", "stepCost?Math.max(1,Math.floor(24/stepCost)):12")
rep(" return done\n}\nlaunch();", " if(!job)schedulePump(4)\n}\nlaunch();")
# Keep exact solver updates separate from visible visual frames.
rep("window.WLW={P,run:n=>", "window.WLW={P,tick:()=>tick,run:n=>")
rep("let fpsAt=0,last=0,intervals=[],frames=0,", "let fpsAt=0,last=0,intervals=[],frames=0,windowFrames=0,windowFresh=0,windowVisual=0,lastStamp=null,lastVisual=null,")
rep("return{mode,reduce,fps,ms,cap,context,loss}", "return{mode,reduce,fps,ms,cap,context,loss,fieldRate,visualRate}")
rep("const draw=layout.draw;layout.draw=function(r,...args){monitor(r);return draw.call(layout,r,...args)};", """const draw=layout.draw;layout.draw=function(r,...args){const result=draw.call(layout,r,...args);monitor(r);return result};""")
rep("sampleFrames(t);renderer=r;if(lab!==window.LAB){lab=window.LAB;last=0;intervals=[];frames=0;fps=ms=0;cap=window.wgNativeDPR()}", """sampleFrames(t);renderer=r;if(lab!==window.LAB){lab=window.LAB;last=0;intervals=[];frames=0;fps=ms=0;cap=window.wgNativeDPR();windowFrames=windowFresh=windowVisual=0;lastStamp=lastVisual=null}
  const stamp=lab==='E'?window.WL?._dbg.tick():lab==='W'?window.WLW?.tick():null;
  const visual=lab==='E'&&window.wgVisualKind?window.wgVisualSeq:stamp;
  windowFrames++;if(stamp!=null&&stamp!==lastStamp){windowFresh++;lastStamp=stamp}
  if(lab==='M'||visual!==lastVisual){windowVisual++;lastVisual=visual}""")
a=s.index("if(intervals.length){ms=intervals.reduce")
b=s.index("\n  size=",a)
s=s[:a]+"""if(intervals.length)ms=intervals.reduce((a,b)=>a+b,0)/intervals.length;"""+s[b:]
rep(" // Measure actual submission intervals, separately counting fresh solver", """ // Report completed draws and changed displayed fields in wall-clock windows.
 let rateAt=performance.now(),fieldRate=0,visualRate=0;
 setInterval(()=>{
  const now=performance.now(),elapsed=(now-rateAt)/1000;
  fps=windowFrames/elapsed;fieldRate=windowFresh/elapsed;visualRate=windowVisual/elapsed;
  windowFrames=windowFresh=windowVisual=0;rateAt=now;
  const badge=$('fps');if(!probe&&badge){
   badge.textContent=Math.round(window.LAB==='M'?fps:visualRate)+' fps';
   badge.title=fps.toFixed(1)+' completed draw submissions/s · '+visualRate.toFixed(1)+' changing visual frames/s · '+(window.LAB==='M'?'analytical mode':fieldRate.toFixed(1)+' fresh solver states displayed/s');
  }
  if(!panel.hidden){stats();$('rates25').textContent=fps.toFixed(1)+' draws/s · '+visualRate.toFixed(1)+' visual frames/s'+(window.LAB==='M'?'':' · '+fieldRate.toFixed(1)+' fresh solver states displayed/s')}
 },1000);
 const rates=document.createElement('p');rates.id='rates25';rates.style.cssText='font:12px system-ui;color:var(--softtxt,#aaa);margin:8px 0';panel.querySelector('.perf19grid').after(rates);
 // Measure actual submission intervals, separately counting fresh solver""")
# Measurement probe must count changes of the displayed field, even if canvas is re-rendered.
rep("tick:-1,dt:[],samples:0,last:0,", "tick:-1,visual:-1,dt:[],samples:0,visualSamples:0,last:0,")
rep("const tick=p.lab==='E'?window.WL?._dbg.tick():null;", "const tick=p.lab==='E'?window.WL?._dbg.tick():p.lab==='W'?window.WLW?.tick():null;const vis=p.lab==='E'&&window.wgVisualKind?window.wgVisualSeq:tick;if(p.lab==='M'||vis!==p.visual){p.visualSamples++;p.visual=vis}")
rep("const field=p.lab==='E'?' · '+(1000*p.samples/elapsed).toFixed(1)+' field updates/s':'';", "const field=p.lab!=='M'?' · '+(1000*p.samples/elapsed).toFixed(1)+' fresh solver states displayed/s':'';")
rep("(1000*n/elapsed).toFixed(1)+' rendered FPS'+field", "(1000*n/elapsed).toFixed(1)+' completed draws/s · '+(1000*p.visualSamples/elapsed).toFixed(1)+' changing visual frames/s'+field")
# UX: explicitly identify the approximation, with option for exact snapshots.
rep("text(q('#live23 span'),stopped?'Paused':LAB==='M'?'Analytical':'Live');","text(q('#live23 span'),stopped?'Paused':LAB==='M'?'Analytical':LAB==='E'&&window.wgVisualKind?'Preview':'Live');")
rep(" window.addEventListener('DOMContentLoaded',sync,{once:true});sync()", " window.addEventListener('DOMContentLoaded',sync,{once:true});setInterval(metrics,300);sync()")
# Add a numerical-mode toggle and a persistent visible preview label.
rep('</body>', '''<style>
#preview26{position:fixed;z-index:30;color:#e6b968;left:var(--safe-l);bottom:calc(var(--safe-b) + 126px);font:500 10px system-ui;pointer-events:none;letter-spacing:.03em;background:#11161ce6;padding:5px 6px;border-radius:3px}
#preview26[hidden],body:not(.lab-E) #preview26{display:none!important}
@media(min-width:801px){#preview26{left:50%;transform:translateX(-50%);top:calc(var(--safe-t) + 88px);bottom:auto}}
@media(max-width:800px){#preview26{top:calc(var(--safe-t) + 162px);bottom:auto}body.dash24 #preview26{top:calc(var(--safe-t) + 188px)}}
@media(max-height:520px) and (min-width:651px){#preview26{bottom:calc(var(--safe-b) + 60px)}}
#studio23 #deck23 #options23 #preview26toggle{justify-content:flex-start}
</style><aside id="preview26" hidden aria-live="off"></aside>
<script>(()=>{const el=document.getElementById('preview26'),menu=document.getElementById('options23');
 const label=document.createElement('label');label.innerHTML='<input id="preview26toggle" type="checkbox"> Smooth CW preview';
 menu.insertBefore(label,menu.querySelector('.credits23'));
 const input=label.firstElementChild;input.checked=window.wgPlayback.enabled;
 label.title='Phone default: show an analytical TE10 preview while exact FDTD runs independently. After settling, animate fitted FDTD phase. Disable to show exact instantaneous snapshots.';
 input.onchange=()=>window.wgPlayback.set(input.checked);
 const update=()=>{const kind=window.LAB==='E'&&window.wgVisualKind||'';el.hidden=!kind;el.textContent=kind?kind+' · visual only':'';};
 setInterval(update,200);update()
})()</script></body>''')
s=s.replace('23.4 · ENSA','23.5 · ENSA').replace('V23.4 ·','V23.5 ·')
Path('dist/WaveG-v23.5-Studio.html').write_text(s)
