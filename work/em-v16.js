// ---- v16: field explorer, optical-only cutaway, GLB reference and matching assistant
const V16=(()=>{const ui=id=>$(id),on=(b,v)=>b.setAttribute('aria-pressed',String(v)),tog=(id,fn)=>{const b=ui(id);b.onclick=()=>{const v=b.getAttribute('aria-pressed')!=='true';on(b,v);fn(v)}};
const state={glow:true,grid:true,trueHeight:false,clip:false,flip:false,clipx:160,field:'off',size:1,slice:false,x:160,quantity:'E',pick:false,asset:null,reference:false,quality:1};
const clipPlane=new THREE.Plane(new THREE.Vector3(1,0,0),0);R.localClippingEnabled=true;
function clipUpdate(){const sign=state.flip?-1:1;clipPlane.normal.set(sign,0,0);clipPlane.constant=-sign*X(state.clipx);
 if(tube)tube.traverse(o=>{if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.clippingPlanes!==(state.clip?clipPlanes:null)){m.clippingPlanes=state.clip?clipPlanes:null;m.needsUpdate=true}})}});
 ui('v16clipval').textContent=(state.clipx*DX).toFixed(1)+' mm'}
const clipPlanes=[clipPlane],oldBuild=buildTube;buildTube=function(){oldBuild();clipUpdate()};
tog('v16glow',v=>state.glow=v);tog('v16grid',v=>{state.grid=v;grid.visible=v});
tog('v16scale',v=>{state.trueHeight=v;P.trueHeight=v;buildTube()});
tog('v16clip',v=>{state.clip=v;clipUpdate()});tog('v16flip',v=>{state.flip=v;clipUpdate()});
ui('v16clipx').oninput=e=>{state.clipx=+e.target.value;clipUpdate()};ui('v16quality').onchange=e=>{state.quality=+e.target.value;R.setPixelRatio(Math.max(.5,Math.min(devicePixelRatio||1,state.quality)));resize()};
// Only the luminous field primitives contribute to the low-resolution glow buffer.
// A separable screen-space approximation uses a small 13-tap weighted kernel.
for(const o of[fm,rmesh,PP.o,PHP.o,trl])o.layers.enable(2);
const glowRT=new THREE.WebGLRenderTarget(1,1,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:true,stencilBuffer:false});
const screen=new THREE.Scene(),screenCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
const glowMat=new THREE.ShaderMaterial({uniforms:{t:{value:glowRT.texture},px:{value:new THREE.Vector2(1,1)},strength:{value:.42}},depthTest:false,depthWrite:false,transparent:true,blending:THREE.AdditiveBlending,toneMapped:false,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D t;uniform vec2 px;uniform float strength;varying vec2 v;
 void main(){vec3 c=texture2D(t,v).rgb*.10;
 c+=(texture2D(t,v+vec2(px.x*2.,0.)).rgb+texture2D(t,v-vec2(px.x*2.,0.)).rgb+texture2D(t,v+vec2(0.,px.y*2.)).rgb+texture2D(t,v-vec2(0.,px.y*2.)).rgb)*.11;
 c+=(texture2D(t,v+px*2.).rgb+texture2D(t,v-px*2.).rgb+texture2D(t,v+vec2(px.x,-px.y)*2.).rgb+texture2D(t,v+vec2(-px.x,px.y)*2.).rgb)*.075;
 c+=(texture2D(t,v+vec2(px.x*4.,0.)).rgb+texture2D(t,v-vec2(px.x*4.,0.)).rgb+texture2D(t,v+vec2(0.,px.y*4.)).rgb+texture2D(t,v-vec2(0.,px.y*4.)).rgb)*.04;
 gl_FragColor=vec4(c*strength,1.);}`});
screen.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),glowMat));
function draw(){const rect=WLLayout.prepare(cam),restore=[];
 if(state.reference&&state.asset){for(const o of sc.children)if(o!==state.asset&&o!==grid&&!o.isLight){restore.push([o,o.visible]);o.visible=false}}
 // No halo in closed-lid or reference-only modes: avoids glowing through opaque metal.
 const glow=state.glow&&!state.reference&&P.lid!=='solid'&&rmode!=='water'&&tick>0;
 if(glow){const w=Math.max(1,Math.round(rect.width*.4)),h=Math.max(1,Math.round(rect.height*.4));if(glowRT.width!==w||glowRT.height!==h){glowRT.setSize(w,h);glowMat.uniforms.px.value.set(1/w,1/h)}
  const bg=sc.background,mask=cam.layers.mask;
  try{sc.background=new THREE.Color(0);cam.layers.set(2);R.setRenderTarget(glowRT);R.setScissorTest(false);R.setClearColor(0,1);R.clear();R.render(sc,cam)}
  finally{cam.layers.mask=mask;sc.background=bg;R.setRenderTarget(null)}}
 WLLayout.draw(R,sc,cam);
 if(glow){const auto=R.autoClear;R.autoClear=false;WLLayout.scissor(R,rect);R.render(screen,screenCam);R.setScissorTest(false);R.autoClear=auto}
 restore.forEach(([o,v])=>o.visible=v);
}
const ray=new THREE.Raycaster(),surface=new THREE.Plane(new THREE.Vector3(0,1,0),0),hit=new THREE.Vector3(),mouse=new THREE.Vector2();
let down=null;cv.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});
cv.addEventListener('pointerup',e=>{if(!state.pick||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>7)return;
 const r=WLLayout.rect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return;
 mouse.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(mouse,cam);
 if(ray.ray.intersectPlane(surface,hit)){setX(Math.round((hit.x-X(0))/S));state.slice=true;on(ui('v16sliceon'),true);state.pick=false;on(ui('v16pick'),false);cv.style.cursor='';WLLayout.showInstruments()}}
);
function setX(x){state.x=clamp(Math.round(x),1,NX-2);ui('v16x').value=state.x;ui('v16xval').textContent=(state.x*DX).toFixed(1)+' mm'}
ui('v16x').oninput=e=>setX(+e.target.value);ui('v16quantity').onchange=e=>state.quantity=e.target.value;
tog('v16pick',v=>{state.pick=v;cv.style.cursor=v?'crosshair':''});tog('v16sliceon',v=>state.slice=v);
document.querySelectorAll('[data-station]').forEach(b=>b.onclick=()=>{setX(b.dataset.station==='input'?90:b.dataset.station==='output'?Math.min(NX-121,Math.round(X0+transitionLen(P.prof)+45)):X0+transitionLen(P.prof)/2);state.slice=true;on(ui('v16sliceon'),true)});
document.querySelectorAll('[data-field]').forEach(b=>b.onclick=()=>{state.field=b.dataset.field;document.querySelectorAll('[data-field]').forEach(x=>on(x,x===b))});
ui('v16vecsize').oninput=e=>{state.size=+e.target.value;ui('v16vecval').textContent=state.size.toFixed(1)+'×'};
// Samples are approximate Yee-centred values; all values are in normalized solver units.
function sample(i,j){i=clamp(Math.round(i),1,NX-2);j=clamp(Math.round(j),1,NY-2);const k=i+j*NX;if(!M.ins[k])return null;
 const e=M.Ez[k],h=.5*(M.Hx[k]+M.Hx[k-NX]),hy=.5*(M.Hy[k]+M.Hy[k-1]),er=.5*(M.Er[k]+M.Er[k-1]),sg=j>=YC?1:-1,eps=P.slOn&&i>=slX()&&i<slX()+P.dl?P.er:1;
 if(P.circ){const em=Math.hypot(e,er),hm=Math.abs(h);return{e,em,hm,sx:er*h,u:.5*(eps*em*em+h*h),E:[e,0,-sg*er],H:[0,sg*h,0],S:[er*h,0,sg*e*h]}}
 return{e,em:Math.abs(e),hm:Math.hypot(h,hy),sx:-e*hy,u:.5*(eps*e*e+h*h+hy*hy),E:[0,e,0],H:[h,0,-hy],S:[-e*hy,0,-e*h]}}
const ag=new THREE.BufferGeometry(),maxArrows=1600,pa=new Float32Array(maxArrows*18),ca=new Float32Array(maxArrows*18);
ag.setAttribute('position',new THREE.BufferAttribute(pa,3).setUsage(THREE.DynamicDrawUsage));ag.setAttribute('color',new THREE.BufferAttribute(ca,3).setUsage(THREE.DynamicDrawUsage));ag.setDrawRange(0,0);
const arrows=new THREE.LineSegments(ag,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.95,depthTest:true}));arrows.frustumCulled=false;arrows.renderOrder=9;arrows.visible=false;sc.add(arrows);
function updateArrows(){const f=state.field;arrows.visible=f!=='off'&&!state.reference;if(!arrows.visible)return;
 const data=[];let max=0;
 for(let i=XS+8;i<NX-120;i+=12){for(let j=5;j<NY-4;j+=7){const s=sample(i,j);if(!s)continue;const v=s[f],m=Math.hypot(...v);max=Math.max(max,m);data.push([i,j,v,m])}}
 let n=0;const vec=new THREE.Vector3(),side=new THREE.Vector3(),end=new THREE.Vector3(),base=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3(),col=new THREE.Color();
 const put=(p,c)=>{pa[n]=p.x;ca[n++]=c.r;pa[n]=p.y;ca[n++]=c.g;pa[n]=p.z;ca[n++]=c.b};
 for(const[i,j,v,m]of data){if(m<Math.max(max*.025,1e-10)||n+18>pa.length)continue;
 const len=.25*state.size*Math.sqrt(m/Math.max(max,1e-10));vec.set(...v).normalize();base.set(X(i),.025,(YC-j)*S);end.copy(base).addScaledVector(vec,len);
 side.crossVectors(vec,Math.abs(vec.y)>.9?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0)).normalize();a.copy(end).addScaledVector(vec,-len*.27).addScaledVector(side,len*.15);b.copy(end).addScaledVector(vec,-len*.27).addScaledVector(side,-len*.15);
 col.set(f==='E'?(v[1]<0?0x43b8ff:0xffbf63):f==='H'?0xbea0ff:v[0]<0?0xff638c:0x58f5c6);put(base,col);put(end,col);put(end,col);put(a,col);put(end,col);put(b,col)}
 ag.setDrawRange(0,n/3);ag.attributes.position.needsUpdate=ag.attributes.color.needsUpdate=true;
}
// Cross-section displayed in the 3D scene and in an independent quantitative 2D plot.
const sliceCanvas=mkCan(96,72),sliceCtx=sliceCanvas.getContext('2d'),sliceTex=new THREE.CanvasTexture(sliceCanvas);sliceTex.minFilter=sliceTex.magFilter=THREE.LinearFilter;
const sliceMesh=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateY(Math.PI/2),new THREE.MeshBasicMaterial({map:sliceTex,transparent:true,opacity:.83,side:THREE.DoubleSide,depthWrite:false,toneMapped:false}));sliceMesh.renderOrder=8;sliceMesh.visible=false;sc.add(sliceMesh);
const sliceEdge=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(1,1).rotateY(Math.PI/2)),new THREE.LineBasicMaterial({color:0x6ae3fb,transparent:true,opacity:.8}));sc.add(sliceEdge);sliceEdge.visible=false;
const slicePlot=ui('v16slice'),plot= slicePlot.getContext('2d'),im=sliceCtx.createImageData(96,72);
function updateSlice(){
 let i=state.x,w=we(hw(i)),half=P.circ?w*S:hv(i),rows=[],mxE=0,mxH=0,net=0,ma=0;
 for(let j=0;j<NY;j++){const s=sample(i,j);if(s){mxE=Math.max(mxE,s.em);mxH=Math.max(mxH,s.hm);net+=s.sx*(P.circ?Math.abs(j-YC)*Math.PI:1);ma=Math.max(ma,Math.abs(state.quantity==='E'?s.e:state.quantity==='H'?s.hm:state.quantity==='S'?s.sx:s.u))}rows.push(s)}
 const div=Math.max(ma,1e-9),col=(v,diverging)=>{const a=Math.pow(clamp(Math.abs(v),0,1),.65),c=diverging?(v<0?[51,153,255]:[255,166,70]):[94,225,255];return[9+(c[0]-9)*a,18+(c[1]-18)*a,32+(c[2]-32)*a]};
 for(let y=0;y<72;y++)for(let x=0;x<96;x++){const xx=2*(x+.5)/96-1,yy=2*(y+.5)/72-1,r=Math.hypot(xx,yy),q=P.circ?r*w:xx*w,j=clamp(Math.round(YC+q),0,NY-1),s=rows[j],off=(y*96+x)*4;if((P.circ&&r>=1)||!s){im.data.set([9,18,32,0],off);continue}const v=state.quantity==='E'?s.e:state.quantity==='H'?s.hm:state.quantity==='S'?s.sx:s.u;const c=col(v/div,state.quantity==='E'||state.quantity==='S');im.data.set([c[0],c[1],c[2],255],off)}
 sliceCtx.putImageData(im,0,0);sliceTex.needsUpdate=true;sliceMesh.visible=state.slice&&!state.reference;sliceEdge.visible=sliceMesh.visible&&!P.circ;
 for(const o of[sliceMesh,sliceEdge]){o.position.set(X(i),0,0);o.scale.set(1,half*2,w*S*2)}
 const W=slicePlot.width,H=slicePlot.height;plot.fillStyle='#09111e';plot.fillRect(0,0,W,H);plot.font='11px system-ui';plot.fillStyle='#9ab0c8';plot.textAlign='left';plot.fillText((state.quantity==='E'?(P.circ?'Axial Ez':'Signed Ez'):state.quantity==='H'?'|H|':state.quantity==='S'?'Axial E × H':'Energy density')+' · local scale',9,15);
 const tw=P.circ?88:W-30,th=88,xx=(W-tw)/2;plot.drawImage(sliceCanvas,xx,24,tw,th);plot.strokeStyle='#5f819e';if(P.circ){plot.beginPath();plot.ellipse(W/2,68,tw/2,th/2,0,0,Math.PI*2);plot.stroke()}else plot.strokeRect(xx,24,tw,th);
 const gy=142;const grad=plot.createLinearGradient(15,0,W-15,0);if(state.quantity==='E'||state.quantity==='S'){grad.addColorStop(0,'#3399ff');grad.addColorStop(.5,'#091220');grad.addColorStop(1,'#ffa646')}else{grad.addColorStop(0,'#091220');grad.addColorStop(1,'#5ee1ff')}plot.fillStyle=grad;plot.fillRect(15,gy,W-30,7);plot.fillStyle='#91a6bf';plot.textAlign='left';plot.fillText(state.quantity==='E'||state.quantity==='S'?'-'+ma.toExponential(1):'0',15,164);plot.textAlign='right';plot.fillText(ma.toExponential(1),W-15,164);
 ui('v16ep').textContent=mxE.toExponential(2);ui('v16hp').textContent=mxH.toExponential(2);ui('v16sp').textContent=net.toExponential(2);ui('v16wp').textContent=(2*w*DX).toFixed(2)+' mm';
 ui('v16fieldnote').textContent=P.circ?'Normalized units · axisymmetric TM₀₁ reconstruction. Radial weighting for net flux. Instantaneous, not time-averaged.':'Normalized units · H-plane extrusion (height is not solved). Net Sₓ is a cell sum, not watts. Instantaneous, not time-averaged.';
}
let fr=0;function update(){document.body.classList.toggle('reference-only',!!state.reference);ui('v16viewmode').textContent=state.reference?'CAD REFERENCE · VISUAL ONLY':state.field==='E'?'E VECTORS · NORMALIZED':state.field==='H'?'H VECTORS · NORMALIZED':state.field==='S'?'INSTANTANEOUS E × H':rmode==='field'?'BLUE − / ORANGE +':rmode.toUpperCase();if(fr++%4===0){updateArrows();updateSlice()}}
// Standalone local GLB: reject external resources and unsupported compressed meshes.
let assetSerial=0,assetScale=1;
function disposeAsset(o){const geos=new Set(),mats=new Set(),textures=new Set();o.traverse(n=>{if(n.geometry)geos.add(n.geometry);if(n.material)(Array.isArray(n.material)?n.material:[n.material]).forEach(m=>{mats.add(m);for(const v of Object.values(m))if(v&&v.isTexture&&v!==ENVP)textures.add(v)})});geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());textures.forEach(t=>t.dispose())}
function clearAsset(){if(state.asset){sc.remove(state.asset);disposeAsset(state.asset);state.asset=null}state.reference=false;on(ui('v16assetview'),false);ui('v16assetview').disabled=ui('v16remove').disabled=true;ui('v16assetstatus').textContent='No model loaded.'}
function transformAsset(){const scale=+ui('v16assetScale').value,rot=+ui('v16assetRot').value,offset=+ui('v16assetOffset').value;ui('v16assetScaleVal').textContent=scale.toFixed(2)+'×';ui('v16assetRotVal').textContent=rot+'°';ui('v16assetOffsetVal').textContent=offset.toFixed(1);if(state.asset){state.asset.scale.setScalar(assetScale*scale);state.asset.rotation.y=rot*Math.PI/180;state.asset.position.x=offset}}
for(const id of['v16assetScale','v16assetRot','v16assetOffset'])ui(id).oninput=transformAsset;
ui('v16remove').onclick=()=>{assetSerial++;clearAsset();ui('v16file').value=''};
tog('v16assetview',v=>{state.reference=v&&!!state.asset});
async function loadGlb(file){const serial=++assetSerial;ui('v16assetstatus').textContent='Reading '+file.name+'…';
 try{if(file.size>50*1024*1024)throw new Error('Choose a GLB smaller than 50 MB.');const bytes=await file.arrayBuffer(),d=new DataView(bytes);if(d.byteLength<20||d.getUint32(0,true)!==0x46546c67||d.getUint32(4,true)!==2)throw new Error('This is not a glTF 2.0 binary file.');
 const len=d.getUint32(12,true);if(d.getUint32(16,true)!==0x4e4f534a||20+len>bytes.byteLength)throw new Error('Invalid GLB JSON chunk.');
 const j=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,len)));if([...(j.buffers||[]),...(j.images||[])].some(x=>x.uri&&!x.uri.startsWith('data:')))throw new Error('External resources are not supported; export an embedded GLB.');
 if((j.extensionsRequired||[]).some(x=>/DRACO|meshopt|basisu/.test(x)))throw new Error('Compressed model needs decoding; export uncompressed GLB.');
 const gltf=await new Promise((ok,no)=>new THREE.GLTFLoader().parse(bytes,'',ok,no));if(serial!==assetSerial){disposeAsset(gltf.scene);return}
 const model=gltf.scene;model.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(model),sz=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3()),span=Math.max(sz.x,sz.y,sz.z);if(!Number.isFinite(span)||span<1e-9){disposeAsset(model);throw new Error('Model has no usable mesh bounds.')}
 clearAsset();const root=new THREE.Group();model.position.sub(center);root.add(model);model.traverse(o=>{if(o.isMesh&&o.material){for(const m of(Array.isArray(o.material)?o.material:[o.material]))if(m.isMeshStandardMaterial){m.envMap=ENVP;m.envMapIntensity=1.1;m.needsUpdate=true}}});state.asset=root;assetScale=NX*S*.86/span;sc.add(root);
 ui('v16assetScale').value=1;ui('v16assetRot').value=0;ui('v16assetOffset').value=0;transformAsset();ui('v16assetview').disabled=ui('v16remove').disabled=false;state.reference=true;on(ui('v16assetview'),true);
 ui('v16assetstatus').textContent=file.name+' · '+(file.size/1048576).toFixed(2)+' MB · auto-fitted · visual reference only';setView('orbit')
 }catch(e){if(serial===assetSerial)ui('v16assetstatus').textContent='Could not import: '+(e.message||String(e))}}
ui('v16import').onclick=()=>ui('v16file').click();
ui('v16file').onchange=e=>{const f=e.target.files[0];if(f)loadGlb(f);e.target.value=''};
function bandDefaults(){ui('v16flo').value=P.circ?11:7;ui('v16fhi').value=P.circ?14:8.2}
$('gsel').addEventListener('change',bandDefaults);
ui('v16maxl').oninput=e=>ui('v16maxval').textContent=(+e.target.value*DX).toFixed(1)+' mm';
let rankSnapshot=null,rankRows=[];
function rank(lo,hi,max){if(P.circ)throw new Error('The matching assistant currently supports rectangular TE₁₀ only.');if(P.slOn||P.irOn)throw new Error('Disable slab / iris for taper-only optimization.');if(!Number.isFinite(lo)||!Number.isFinite(hi)||lo>=hi)throw new Error('Enter a valid increasing frequency band.');
 const A=we(P.rev?WB:WS),B=we(P.rev?WS:WB);if(lo<=Math.max(fcw(A),fcw(B))*1.01)throw new Error('The band starts too close to or below a port cutoff.');if(hi>14)throw new Error('Band end must be ≤14 GHz.');
 const saved=P.L,rows=[];try{for(const p of PR){let best=null;const lengths=p[0]==='abrupt'||p[0]==='qw'?[saved]:Array.from(new Set([10,...Array.from({length:Math.max(0,Math.floor((max-10)/5))},(_,i)=>15+i*5),max]));
  for(const l of lengths){P.L=l;const len=transitionLen(p[0]);if(len>max+.001)continue;let worst=0,avg=0;for(let k=0;k<31;k++){const f=lo+(hi-lo)*k/30,g=s11(p[0],f),pw=g*g;worst=Math.max(worst,pw);avg+=pw/31}
   if(Number.isFinite(worst)&&(!best||worst<best.worst))best={prof:p[0],name:p[1],l,len,worst,avg}}
  if(best)rows.push(best)}}finally{P.L=saved}return rows.sort((a,b)=>a.worst-b.worst||a.len-b.len)}
ui('v16rank').onclick=()=>{const result=ui('v16rankresult');try{const lo=+ui('v16flo').value,hi=+ui('v16fhi').value,max=+ui('v16maxl').value;rankRows=rank(lo,hi,max);rankSnapshot=physicsKey();
 result.innerHTML='<p>'+lo.toFixed(2)+'–'+hi.toFixed(2)+' GHz · ≤ '+(max*DX).toFixed(1)+' mm · 31 samples per candidate</p><table><thead><tr><th>Profile</th><th>Length</th><th>Worst S11</th><th></th></tr></thead><tbody>'+rankRows.map((r,i)=>'<tr><td>'+r.name+'</td><td>'+(r.len*DX).toFixed(1)+' mm</td><td>'+ (10*Math.log10(Math.max(r.worst,1e-10))).toFixed(1)+' dB</td><td><button data-apply="'+i+'">Apply</button></td></tr>').join('')+'</tbody></table><p>Predicted worst-band reflection; not a full-wave optimization.'+(hi>=2*Math.min(fcw(we(WS)),fcw(we(WB)))?' Higher modes may propagate.':'')+'</p>';
 result.querySelectorAll('[data-apply]').forEach(b=>b.onclick=()=>{if(rankSnapshot!==physicsKey()){result.innerHTML='<p>Model changed. Rank candidates again.</p>';return}
  const r=rankRows[+b.dataset.apply];P.prof=r.prof;P.L=r.l;$('prof').value=P.prof;$('L').value=P.L;labels();rebuild();result.insertAdjacentHTML('beforeend','<p class="accent">Applied '+r.name+'. Run S-parameters for numerical validation.</p>');rankSnapshot=physicsKey()})
 }catch(e){result.textContent=e.message}};
// Reproducible settings files and a report-ready viewport capture.
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000)}
function snapshot(){return{schema:'wave-lab-setup-v16',physics:physicsConfig(),visual:{mode:rmode,lid:P.lid,gain:P.gain,speed:P.speed,cw:P.cw,view:document.querySelector('#views button[data-v][aria-pressed="true"]')?.dataset.v||'orbit',field:state.field,slice:state.slice,x:state.x,trueHeight:state.trueHeight,material:matCur==='custom'?'silver':matCur}}}
function restoreSetup(o){if(!o||o.schema!=='wave-lab-setup-v16'||!o.physics||!o.visual)throw Error('Not a compatible WAVEG settings file.');
 const c=o.physics,b=o.visual,num=(v,lo,hi,n)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<lo||v>hi)throw Error('Invalid '+n);return v},boo=(v,n)=>{if(typeof v!=='boolean')throw Error('Invalid '+n);return v},choice=(v,arr,n)=>{if(!arr.includes(v))throw Error('Invalid '+n);return v};
 const cfg={prof:choice(c.prof,PR.map(p=>p[0]),'profile'),L:num(c.L,10,150,'length'),f:num(c.f,c.circ?10:4.5,c.circ?14:8.2,'frequency'),rat:num(c.rat,1.2,2.3,'ratio'),rev:boo(c.rev,'direction'),circ:boo(c.circ,'guide'),slOn:boo(c.slOn,'slab'),er:num(c.er,1.2,6,'permittivity'),dl:num(c.dl,4,80,'slab length'),sg:num(c.sg,0,.15,'slab loss'),irOn:boo(c.irOn,'iris'),ia:num(c.ia,4,19,'aperture')},
 vis={mode:choice(b.mode,['field','water','part','phot','refl','split'],'render mode'),lid:choice(b.lid,['cut','solid','glass'],'lid'),gain:num(b.gain,.3,2.2,'gain'),speed:num(b.speed,1,14,'speed'),cw:boo(b.cw,'source'),view:choice(b.view,Object.keys(V),'camera'),field:choice(b.field,['off','E','H','S'],'overlay'),slice:boo(b.slice,'slice'),x:num(b.x,1,NX-2,'position'),trueHeight:boo(b.trueHeight,'scale'),material:choice(b.material,Object.keys(MATLIB).filter(x=>x!=='custom'),'material')};
 // All validation happens before changing the live model.
 setCmp(false);setGuide(cfg.circ);Object.assign(P,cfg,{gain:vis.gain,speed:vis.speed,cw:vis.cw,lid:vis.lid,trueHeight:vis.trueHeight});matCur=vis.material;state.trueHeight=vis.trueHeight;state.field=vis.field;state.slice=vis.slice;state.reference=false;on(ui('v16assetview'),false);setX(vis.x);
 for(const[id,k]of[['R','rat'],['L','L'],['F','f'],['prof','prof'],['o_er','er'],['o_dl','dl'],['o_sg','sg'],['o_ia','ia'],['G','gain'],['S','speed'],['lid','lid']])ui(id).value=P[k];
 ui('matsel').value=matCur;ui('mode').value=P.cw?'cw':'pulse';ui('revb').textContent=P.rev?'Big → small':'Small → big';on(ui('revb'),P.rev);on(ui('o_sl'),P.slOn);on(ui('o_ir'),P.irOn);on(ui('v16scale'),state.trueHeight);on(ui('v16sliceon'),state.slice);document.querySelectorAll('[data-field]').forEach(x=>on(x,x.dataset.field===state.field));labels();olab();bandDefaults();rebuild();rmode=vis.mode;ui('rmode').value=rmode;applyMode();setView(vis.view)
}
ui('v16save').onclick=()=>{download(new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'}),'WAVEG-setup.json');ui('v16filestatus').textContent='Experiment settings exported.'};
ui('v16load').onclick=()=>ui('v16exportinput').click();
ui('v16exportinput').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>50000)throw Error('Settings file is too large.');restoreSetup(JSON.parse(await f.text()));ui('v16filestatus').textContent='Settings loaded: '+f.name}catch(err){ui('v16filestatus').textContent='Could not load setup: '+err.message}finally{e.target.value=''}};
ui('v16png').onclick=()=>{try{if(cmp)throw Error('Close Compare to capture the 3D scene.');draw();const r=WLLayout.rect(),dp=R.getPixelRatio(),out=mkCan(Math.round(r.width*dp),Math.round(r.height*dp));out.getContext('2d').drawImage(cv,Math.round(r.left*dp),Math.round(r.top*dp),out.width,out.height,0,0,out.width,out.height);out.toBlob(b=>{if(b)download(b,'WAVEG-viewport.png');else ui('v16filestatus').textContent='PNG encoding failed.'},'image/png');ui('v16filestatus').textContent='Viewport capture prepared.'}catch(e){ui('v16filestatus').textContent='Could not capture: '+e.message}};
clipUpdate();setX(state.x);
return{state,draw,update,sample,rank,loadGlb,clearAsset,updateSlice,updateArrows,clipUpdate,snapshot,restoreSetup};
})();
