/* WAVEG v16.2 — two interchangeable workspaces, one live simulation. */
(()=>{const $=id=>document.getElementById(id);
const tabs=$('tabs'),body=document.body,frame=$('wlframe'),KEY='waveg.workspace.v1';
const btn=(id,label,help)=>{const b=document.createElement('button');b.id=id;b.textContent=label;b.title=help||label;b.setAttribute('aria-pressed','false');tabs.insertBefore(b,$('gfb'));return b};
const glass=btn('v16glass','Glass','Classic: full-screen viewport with floating glass panels'),
 workbench=btn('v16dock','Docked','Engineering workbench: separate parameter and instrument rails'),
 controls=btn('v16controls','Parameters','Show or hide parameters'),instruments=btn('v16instruments','Instruments','Show or hide instruments'),focus=btn('v16focus','Focus','Hide both panels temporarily');
const tools=$('v16tools'),min=$('v16min'),dock=$('v16right');
const defaultPanes=()=>({left:true,right:innerWidth>800});
let pref={layout:'classic',classic:defaultPanes(),docked:defaultPanes(),tools:false,minimized:false};
try{const saved=JSON.parse(localStorage.getItem(KEY)||'null');if(saved&&typeof saved==='object'){
 if(['classic','docked'].includes(saved.layout))pref.layout=saved.layout;
 for(const name of['classic','docked'])for(const k of['left','right'])if(typeof saved[name]?.[k]==='boolean')pref[name][k]=saved[name][k];
 for(const k of['tools','minimized'])if(typeof saved[k]==='boolean')pref[k]=saved[k];
}}catch(e){}
let focused=false;const current=()=>pref[pref.layout],visible=()=>({left:!focused&&current().left,right:!focused&&current().right});
function store(){try{localStorage.setItem(KEY,JSON.stringify(pref))}catch(e){}}
function sync(){const {left,right}=visible(),classic=pref.layout==='classic';
 body.classList.toggle('classic-layout',classic);body.classList.toggle('docked-layout',!classic);
 body.classList.toggle('controls-off',!left);body.classList.toggle('instruments-off',!right);body.classList.toggle('focus-mode',focused);
 body.classList.toggle('classic-tools-open',classic&&pref.tools);body.classList.toggle('classic-instruments-min',classic&&pref.minimized);
 glass.setAttribute('aria-pressed',classic);workbench.setAttribute('aria-pressed',!classic);
 controls.textContent=classic?'Parameters':'Controls';controls.setAttribute('aria-pressed',left);instruments.setAttribute('aria-pressed',right);focus.setAttribute('aria-pressed',focused);
 tools.textContent=pref.tools?'Less':'Tools';tools.setAttribute('aria-expanded',String(classic&&pref.tools&&!pref.minimized));tools.setAttribute('aria-pressed',String(classic&&pref.tools&&!pref.minimized));
 min.textContent=pref.minimized?'+':'−';min.title=pref.minimized?'Expand instruments':'Minimize instruments';min.setAttribute('aria-label',min.title);min.setAttribute('aria-expanded',String(!pref.minimized));
 $('v16brandmode').textContent=classic?'GLASS WORKSPACE · V16.2':'ENGINEERING WORKBENCH · V16.2';
 store();if(window.EBHUD)window.EBHUD.draw();
}
function setLayout(name){if(name!=='classic'&&name!=='docked')return;pref.layout=name;sync()}
glass.onclick=()=>setLayout('classic');workbench.onclick=()=>setLayout('docked');
function togglePane(key){const p=current(),wasFocused=focused;focused=false;p[key]=wasFocused?true:!p[key];
 // The narrow docked workbench uses one rail at a time; the classic floating
 // panels remain independently collapsible.
 if(pref.layout==='docked'&&innerWidth<=800&&p[key])p[key==='left'?'right':'left']=false;
 sync()}
controls.onclick=()=>togglePane('left');instruments.onclick=()=>togglePane('right');focus.onclick=()=>{focused=!focused;sync()};
tools.onclick=()=>{if(pref.minimized){pref.minimized=false;pref.tools=true}else pref.tools=!pref.tools;sync()};
min.onclick=()=>{pref.minimized=!pref.minimized;sync()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&focused){focus.click()}});
let rect={left:0,top:0,right:innerWidth,bottom:innerHeight,width:innerWidth,height:innerHeight};
function prepare(cam){const r=pref.layout==='classic'?{left:0,top:0,right:innerWidth,bottom:innerHeight,width:innerWidth,height:innerHeight}:frame.getBoundingClientRect();
 rect={left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:Math.max(1,r.width),height:Math.max(1,r.height)};
 const aspect=rect.width/rect.height,zoom=Math.min(1,aspect/1.32);if(cam.aspect!==aspect||cam.zoom!==zoom){cam.aspect=aspect;cam.zoom=zoom;cam.updateProjectionMatrix()}return rect}
function scissor(renderer,r=rect){renderer.setViewport(r.left,innerHeight-r.bottom,r.width,r.height);renderer.setScissor(r.left,innerHeight-r.bottom,r.width,r.height);renderer.setScissorTest(true)}
function draw(renderer,scene,cam){prepare(cam);renderer.setRenderTarget(null);renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight);renderer.setClearColor(0x080e18,1);renderer.clear(true,true,true);scissor(renderer);renderer.render(scene,cam);renderer.setScissorTest(false)}
function project(v,el){const r=rect;if(v.z>1||v.z< -1||Math.abs(v.x)>.98||Math.abs(v.y)>.93){el.style.display='none';return}el.style.display='block';el.style.left=(r.left+(v.x*.5+.5)*r.width)+'px';el.style.top=(r.top+(1-(v.y*.5+.5))*r.height)+'px'}
function lab(){const l=window.LAB||'E';body.classList.remove('lab-E','lab-W','lab-M');body.classList.add('lab-'+l);$('v16viewtitle').textContent=l==='E'?'EM · LIVE FDTD':l==='W'?'WATER · SHALLOW-WATER SOLVER':'MODES · ANALYTICAL';
 $('v16viewmode').textContent=l==='E'?'ELECTROMAGNETIC FIELD':l==='W'?'LINEAR WAVES':'DISPERSION';if(window.EBHUD)window.EBHUD.draw();}
function showInstruments(expandTools=false){focused=false;current().right=true;if(pref.layout==='docked'&&innerWidth<=800)current().left=false;if(pref.layout==='classic'){pref.minimized=false;if(expandTools)pref.tools=true}sync()}
function attach(){const eb=$('eb'),head=$('v16inshead');if(eb&&eb.parentNode!==dock)dock.insertBefore(eb,head.nextSibling);lab();tabs.querySelectorAll('[data-lab]').forEach(b=>b.addEventListener('click',lab));
 const loupe=$('o_lp');if(loupe)loupe.addEventListener('click',()=>{if(loupe.getAttribute('aria-pressed')==='true')showInstruments()});
 setInterval(()=>{const el=$('lens'),open=window.LAB==='E'&&el&&!el.hidden&&visible().right;body.classList.toggle('loupe-open',!!open);
 const l=window.LAB,b=l==='E'?$('play'):l==='W'?$('w_play'):$('m_play'),live=b&&b.getAttribute('aria-pressed')==='true',id=l==='E'?'info':l==='W'?'w_info':'m_info';
 const info=$(id);$('v16statusleft').textContent=(live?'● RUNNING':'Ⅱ PAUSED')+'  |  '+(info?info.textContent.replace(/\s+/g,' ').trim():'Simulation initialized')},350)}
if(document.readyState==='complete'||document.readyState==='interactive')attach();else document.addEventListener('DOMContentLoaded',attach,{once:true});
sync();lab();window.WLLayout={prepare,scissor,draw,project,rect:()=>rect,setLayout,showInstruments:()=>showInstruments(true),get state(){return{...visible(),focused,layout:pref.layout,tools:pref.tools,minimized:pref.minimized}}};
})();
