from pathlib import Path
import re, base64, runpy
root=Path.cwd()
s=Path('source/Waveguide & Water Wave Lab.html').read_text()
def replace(a,b,n=1):
 global s
 count=s.count(a)
 if count<n: raise RuntimeError(f'missing ({count} < {n}): {a[:180]}')
 s=s.replace(a,b,n if n>0 else -1)
def regex(a,b,n=1):
 global s
 s,k=re.subn(a,lambda _:b,s,count=n,flags=re.S)
 if k!=n:raise RuntimeError('missing '+a[:150])
# offline engine & loader under MIT; exact r128 used in prior release
license='''/* Three.js r128 and GLTFLoader: Copyright 2010-2021 Three.js Authors.
MIT License. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE. */\n'''
vendor=license+Path('vendor/three.min.js').read_text()+'\n'+Path('vendor/GLTFLoader.js').read_text()
assert '</script' not in vendor.lower()
replace('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>','<script>\n'+vendor+'</script>')
s=re.sub(r'<link rel="preconnect" href="https://fonts.googleapis.com">.*?<link rel="stylesheet" href="https://fonts.googleapis.com/[^"]+">','',s)
replace('min="1.2" max="2.3" step=".05" value="1.5"','min="1.2" max="2.3" step=".025" value="1.525"')
replace('<title>Waveguide &amp; Water Wave Lab</title>','<title>WAVEG — Waveguide &amp; Wave Laboratory</title>')
replace('</head><body>','<style>\n'+Path('work/workspace.css').read_text()+'\n'+Path('work/classic.css').read_text()+'\n'+Path('work/compact.css').read_text()+'\n</style>\n</head><body>')
replace('<script>window.LAB="E"</script>','<script>window.LAB="E"</script>\n'+Path('work/workspace.html').read_text()+'\n<script>'+Path('work/layout.js').read_text()+'</script>')
replace(' · v15 · bilan d\'énergie',' · v16.2 · bilan d\'énergie')
replace('<h2>Waveguide &amp; Water Wave Lab</h2>','<h2>WAVEG · Wave Laboratory</h2>')
# all five profiles, consistently
replace("['exp','Exponential','#b69cff']];","['exp','Exponential','#b69cff'],['qw','Quarter-wave','#61e6b5']];")
replace("const sims=PR.map(p=>mkS(p[0]));sims.push(mkS('qw'));","const sims=PR.map(p=>mkS(p[0]));")
replace('four transitions (blue/orange','five transitions (blue/orange')
replace('four transitions, same source and frequency','five transitions, same source and frequency')
replace('lh=(H-18)/4','lh=(H-18)/PR.length')
replace('C5.height=380','C5.height=460')
replace('bw=(W-40)/4','bw=(W-40)/PR.length')
replace('for(let n=0;n<4;n++)stepPh(n);for(let n=0;n<4;n++)drawPh(n)','for(let n=0;n<PR.length;n++)stepPh(n);for(let n=0;n<PR.length;n++)drawPh(n)')
# consistent physical quarter-wave length from the design frequency (not sweep f)
replace("const XI=X0-25,slX=()=>Math.min(NX-122-P.dl,X0+(P.prof==='abrupt'?0:P.prof==='qw'?60:P.L)+20);",
 "const XI=X0-25,qLen=()=>{const w=Math.sqrt(WS*WB),v=Math.sqrt(Math.max(.05,1-(fcw(w)/P.f)**2));return (299.8/P.f/DX)/(4*v)},transitionLen=pr=>pr==='abrupt'||pr==='ref'?0:pr==='qw'?qLen():P.L,slX=(pr=P.prof)=>Math.round(Math.min(NX-122-P.dl,X0+transitionLen(pr)+20));")
replace("if(pr==='qw'){const Wm=Math.sqrt(A*B),fc=fcw(Wm),lg=(299.8/P.f/DX)/Math.sqrt(Math.max(.05,1-(fc/P.f)**2));return x<X0?A:x<X0+lg/4?Wm:B}","if(pr==='qw'){const Wm=Math.sqrt(A*B);return x<X0?A:x<X0+qLen()?Wm:B}")
replace("if(P.prof==='qw'){const A=P.rev?WB:WS,B=P.rev?WS:WB,Wm=Math.sqrt(A*B),fc=fcw(Wm),lg=(299.8/P.f/DX)/Math.sqrt(Math.max(.05,1-(fc/P.f)**2));kinks.push(X0+lg/4)}","if(P.prof==='qw'){kinks.push(X0+qLen())}")
# separate mask creation so sweep doesn't edit live buffers and preserves losses
regex(r'function maskAll\(\)\{WB=WS\*P\.rat;.*?\nfunction reset\(\)',"""function maskOne(sm,sponge){const sx=slX(sm.prof);for(let i=0;i<NX;i++){const w=hw(i,sm.prof);for(let j=0;j<NY;j++){const k=i+j*NX;let m=Math.abs(j-YC)<w?1:0;if(P.irOn&&sm.prof!=='ref'&&m&&(i===XI||i===XI+1)&&Math.abs(j-YC)>=P.ia)m=0;sm.ins[k]=m;const sl=P.slOn&&sm.prof!=='ref'&&m&&i>=sx&&i<sx+P.dl,xx=sl?P.sg*.25/P.er:0;sm.gE[k]=m*sponge[i]*(1-xx)/(1+xx);sm.ce[k]=sl?1/(P.er*(1-xx)):1}}}
function maskAll(){WB=WS*P.rat;ebSponge();for(const sm of sims)maskOne(sm,P.circ?gHc:gH)}
function reset()""")
replace('stepC(sm,srcA(),gH);','stepC(sm,srcA(),gHc);')
replace('*(ins[k]&ins[k+1])*gh[i];Er.copyWithin','*(ins[k]&ins[k+1])*gE[k];Er.copyWithin')
# Use the same effective grid width for live rectangular source as sweep
replace('const ww=hw(XS,sm.prof),lo=YC-ww;','const ww=we(hw(XS,sm.prof)),lo=YC-ww;')
regex(r'function sweepRun\(o\)\{.*?\n// theory:',Path('work/sweep.js').read_text()+'\n// theory:')
replace("const sg=P.circ?-1:1;if(pr==='abrupt')","if(f<=Math.max(fcw(A),fcw(B)))return [1,0];const sg=P.circ?-1:1;if(pr==='abrupt')")
replace('lq=(299.8/f/DX)/Math.sqrt(Math.max(.05,1-(fcw(Wm)/f)**2))/4','lq=qLen()')
replace('hv=x=>(8.9+4.9*(hw(x)-WS)/(WB-WS))*1.5*S','hv=x=>(P.trueHeight?(10.16/(2*DX))*hw(x)/WS:(8.9+4.9*(hw(x)-WS)/(WB-WS))*1.5)*S')
# update camera aspect and main viewport
replace("R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.outputEncoding","R.setPixelRatio(Math.min(devicePixelRatio||1,1));R.outputEncoding")
replace("if(window.LAB==='W'){requestAnimationFrame(loop);return}","if(window.LAB!=='E'){requestAnimationFrame(loop);return}")
replace("if(!cmp)stepModes();\n if(cmp)","if(cmp)")
replace("if(!cmp){R.render(sc,cam);if(window.LENS3D)LENS3D()}","if(!cmp){WLLayout.prepare(cam);cam.updateMatrixWorld(true);stepModes();V16.update();V16.draw();if(window.LENS3D)LENS3D()}")
replace("rl.style.display=rlv.z<1?'block':'none';rl.style.left=(rlv.x*.5+.5)*innerWidth+'px';rl.style.top=(1-(rlv.y*.5+.5))*innerHeight+'px';","WLLayout.project(rlv,rl);")
replace("e.style.display=rlv.z<1?'block':'none';e.style.left=(rlv.x*.5+.5)*innerWidth+'px';e.style.top=(1-(rlv.y*.5+.5))*innerHeight+'px';","WLLayout.project(rlv,e);")
replace('R.render(sc,cam);requestAnimationFrame(loop)}','WLLayout.draw(R,sc,cam);requestAnimationFrame(loop)}')
replace('ren.render(sc,cam)}','WLLayout.draw(ren,sc,cam)}')
# restore field clearing even when paused
replace("tick=0;ref=.02}","tick=0;ref=.02;if(typeof ebReset==='function')ebReset();if(M&&typeof rmode!=='undefined'){upload();drawEnv()}}")
# update damping masks on frequency inputs even for non-QW and restart
replace("labels();if(P.prof==='qw')rebuild();else if(P.cw)reset()","labels();if(P.prof==='qw')rebuild();else{maskAll();reset();calc();olab()}")
# use consistent profile length in compare / dashboard and lens
replace("const y0=5+lh","const y0=5+lh") # assertion
replace("const sel=PR[sims.indexOf(M)]","const sel=PR[sims.indexOf(M)]")
replace("P.prof==='abrupt'?0:P.L/2","transitionLen(P.prof)/2",2)
replace("const on=L.open&&window.LAB==='E';pn.hidden=!on;","const on=L.open&&window.LAB==='E'&&!cmp&&!document.body.classList.contains('instruments-off');pn.hidden=!on;")
replace("const gOn=()=>L.open&&window.LAB==='E'&&!cmp;","const gOn=()=>L.open&&window.LAB==='E'&&!cmp&&!document.body.classList.contains('instruments-off');")
# prevent screen scissor pass on hidden or zero-sized panel
replace('if(r.width<20)return;','if(r.width<20||r.height<20)return;')
# modern sweep UI
replace("const sw={run:false,res:null,open:false}","const sw={run:false,res:null,open:false,stop:false}")
replace('<button id="sw_run">Run sweep</button><button id="sw_csv">Copy CSV</button>','<button id="sw_run">Run sweep</button><button id="sw_csv" disabled>Export CSV</button>')
replace("db=x=>20*Math.log10(Math.max(x,1e-4))","db=x=>x==null?null:20*Math.log10(Math.max(x,1e-4))")
replace('const fcn=fcw(we(P.rev?WB:WS))*1.04','const fcn=r.fci*1.04')
replace("if(v==null)return;const x=X(r.f[i]),y=Y(v);","if(v==null||!Number.isFinite(v)){st=0;return}const x=X(r.f[i]),y=Y(v);")
replace("if(r.th[0]!=null)ln(r.th.map(v=>db(v))","if(r.th.some(v=>v!=null))ln(r.th.map(v=>db(v))")
replace("r.en.map(v=>10*Math.log10(Math.max(v,1e-4)))","r.en.map(v=>v==null?null:10*Math.log10(Math.max(v,1e-4)))")
replace("if(P.f>=f0&&P.f<=f1){","if(r.cfg.f>=f0&&r.cfg.f<=f1){")
replace('X(P.f)+.5,t','X(r.cfg.f)+.5,t',2)
replace("r.th[0]!=null?'theory |Γ|'","r.th.some(v=>v!=null)?'theory |Γ|'")
regex(r'\s+let wi=0,wen=0,wf=0;.*?\n\s+\$\(\'o_sw\'\)\.onclick=',"""   const loss=r.cfg.slOn&&r.cfg.sg>0,valid=r.f.map((f,i)=>i).filter(i=>r.s11[i]!=null&&r.f[i]>=fcn),worst=valid.length?valid.reduce((a,b)=>r.s11[a]>r.s11[b]?a:b):null,errs=valid.filter(i=>r.en[i]!=null).map(i=>Math.abs(r.en[i]-1)),maxerr=errs.length?Math.max(...errs):null;
   const st=JSON.stringify(r.cfg)!==physicsKey()?' · saved experiment (live model changed)':'';
   $('sw_n').textContent=(worst==null?'No valid incident-mode samples.':'Worst S11 '+db(r.s11[worst]).toFixed(1)+' dB at '+r.f[worst].toFixed(2)+' GHz')+(maxerr==null?'':' · '+(loss?'max missing or excess modal power ':'max modal power deviation ')+(maxerr*100).toFixed(1)+'%')+(r.warn?' · output port too close to transition/slab; S21 omitted':'')+(r.cfg.circ?' · circular TM01: modal estimate':'')+st}
  $('sw_run').onclick=()=>{if(sw.run){sw.stop=true;$('sw_s').textContent='Cancelling…';return}sw.run=true;sw.stop=false;$('sw_run').textContent='Cancel';$('sw_csv').disabled=true;sw.res=null;g2.clearRect(0,0,760,330);$('sw_n').textContent='';const finish=()=>{sw.run=false;$('sw_run').textContent='Run sweep';$('sw_csv').disabled=!sw.res};
   const o={lo:P.circ?10.2:P.rev?5:6.6,hi:P.circ?14:8.4,th:!P.slOn&&!P.irOn&&!(P.circ&&(P.prof==='abrupt'||P.prof==='qw')),cancelled:()=>sw.stop,prog:q=>$('sw_s').textContent='Running frozen experiment… '+Math.round(q*100)+' %',cancel:()=>{finish();$('sw_s').textContent='Cancelled.'},error:e=>{finish();$('sw_s').textContent='Sweep failed: '+e.message},done:r=>{sw.res=r;finish();$('sw_s').textContent='Done: '+r.cfg.prof+(r.cfg.rev?', big → small':', small → big')+' · '+r.cfg.f.toFixed(2)+' GHz design';draw()}};sweepRun(o)};
  $('sw_csv').onclick=()=>{const r=sw.res;if(!r)return;const fx=(v,n)=>v==null?'':v.toFixed(n);const t='# '+JSON.stringify(r.cfg)+'\\nf_GHz,S11_dB,S21_dB,S11sq+S21sq,theory_S11_dB\\n'+r.f.map((f,i)=>[f.toFixed(3),fx(db(r.s11[i]),2),fx(db(r.s21[i]),2),fx(r.en[i],4),fx(db(r.th[i]),2)].join(',')).join('\\n');const url=URL.createObjectURL(new Blob([t],{type:'text/csv'})),a=document.createElement('a');a.href=url;a.download='WAVEG-sweep.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2500);$('sw_s').textContent='CSV exported'};
  $('o_sw').onclick=""")
# Fix title label for inferred passage, old meter not falsely implying measured T
replace(" · passed on <span>"," · not reflected (estimate) <span>")
# fix angle chart quarter wave support & compare liveness, dynamic frequency chart ranges
replace("const v=[];for(let f=6.8;f<=10.001;f+=.04)","const v=[],lo=P.circ?10.2:6.8,hi=P.circ?14:10;for(let f=lo;f<=hi+.001;f+=.04)")
replace("x0:6.8,x1:10,y0:-60,y1:0,d:0","x0:P.circ?10.2:6.8,x1:P.circ?14:10,y0:-60,y1:0,d:0")
replace("x0:6.8,x1:10,y0:-60,y1:0,xl:","x0:P.circ?10.2:6.8,x1:P.circ?14:10,y0:-60,y1:0,xl:")
replace("fs=[];for(let f=6.8;f<=10.001;f+=.05)","fs=[];for(let f=P.circ?10.2:6.8;f<=(P.circ?14:10)+.001;f+=.05)")
replace("Reflection coefficient Γ(f), 6.8 → 10 GHz · centre = perfect match · dot = current f","Reflection coefficient Γ(f) · centre = perfect match · dot = current f")
replace("Worst 6.8–10 GHz","Worst in sweep")
replace("1-mode cascade theory (TE₁₀).","1-mode cascade approximation.")
replace("ep:[P.rat,P.L,P.f,P.rev,P.prof].join('|')","ep:physicsKey()")
# V16 code after EM definitions just before initial raf, after symbols exist
replace("requestAnimationFrame(loop);\n})();\n</script><script>",Path('work/em-v16.js').read_text()+"\nwindow.WL.v16=V16;window.WL._dbg.physicsConfig=physicsConfig;window.WL._dbg.sweepRun=sweepRun;window.WL._dbg.sims=sims;window.WL._dbg.tick=()=>tick;window.WL._dbg.hw=hw;window.WL._dbg.s11=s11;window.WL._dbg.transitionLen=transitionLen;\nrequestAnimationFrame(loop);\n})();\n</script><script>")
# energy HUD: correct misleading donut normalizing missing / excess measured power, retain raw signed stored term
replace("const sum=v.R+v.T+v.A+v.S||1;let acc=0;","const sum=Math.max(1,v.R+Math.max(0,v.T)+v.A+v.S);let acc=0;")
replace("const f=v[k]/sum,len=","const f=Math.max(0,v[k])/sum,len=")
replace("na?'–':pc(v[k]);","na?'–':pc(k==='S'?b.S:v[k]);")
# compare new right dock label on mobile
replace('<div class="r" id="obsr">','<div class="r" id="obsr">')
# Make uncertain energy closure visible without silently forcing 100%.
replace("else if(b.est){sc='est';st.textContent=T.est}else if(b.cut)", "else if(b.est){sc='est';st.textContent=T.est}else if(b.res!=null&&Math.abs(b.res)>.03){sc='wait';st.textContent=lang==='fr'?'écart à vérifier':'check closure'}else if(b.cut)")
# compact instrument cards use the same energy/HUD reading; no solver changes
exec(Path('work/compact-patch.py').read_text())
# v17 feature modules, kept independently testable
for module in ('materials-patch.py','optimizer-patch.py','em-numeric-patch.py','fill-patch.py','full-fill-patch.py','wall-loss-patch.py','reflection-patch.py'):
    exec(Path('work',module).read_text())
s=runpy.run_path('work/water-patch.py')['water_patch'](s)
s=runpy.run_path('work/pulse-energy-patch.py')['pulse_energy_patch'](s)
exec(Path('work/water-validation-patch.py').read_text())
if Path('work/comparison-patch.py').exists(): exec(Path('work/comparison-patch.py').read_text())
exec(Path('work/pulse-hud-patch.py').read_text())
exec(Path('work/performance-patch.py').read_text())
exec(Path('work/gpu-eval-patch.py').read_text())
# Real Chromium inspection: only the scene canvases fill the viewport, never charts.
# replace() enforces unique anchors; the second selector contains the same suffix.
replace("#labW canvas{position:fixed;inset:0;width:100%;height:100%;display:block;touch-action:none}","#labW #w_c{position:fixed;inset:0;width:100%;height:100%;display:block;touch-action:none}")
replace("canvas{position:fixed;inset:0;width:100%;height:100%;display:block;touch-action:none}","canvas{display:block;max-width:100%;height:auto}#c,#w_c,#m_c{position:fixed;inset:0;width:100%;height:100%;display:block;touch-action:none;max-width:none}")
# Supplied logo: embed the small rendition for offline operation, retain original in assets/.
logo='data:image/webp;base64,'+base64.b64encode(Path('assets/logo-mark.webp').read_bytes()).decode('ascii')
replace('<div class="mark" aria-hidden="true">∿</div>', '<div class="mark"><img alt="WAVEG emblem" src="'+logo+'"></div>')
replace('</head>', '<link rel="icon" href="'+logo+'" type="image/webp"><style>#v16brand .mark{overflow:hidden;background:radial-gradient(ellipse at center,#1a3340,#080d14 75%);border:1px solid #51758a;box-shadow:0 0 14px #50c9df29;padding:0}#v16brand .mark img{height:100%;width:100%;object-fit:contain;display:block;filter:drop-shadow(0 0 4px #c2f2ff60)}</style></head>')
s=s.replace('V16.2','V20.2').replace("v16.2 · bilan", "v20.2 · bilan")
# final footer
replace('</body></html>','</body></html>') if '</body></html>' in s else None
p=Path('index.html');p.write_text(s)
Path('dist').mkdir(exist_ok=True)
Path('dist/WAVEG-v20.2.html').write_text(s)
print(p, p.stat().st_size)
