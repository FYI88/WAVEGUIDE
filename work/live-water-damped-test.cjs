// Exact live CW stepping; diagnostic only, no production solver or flux partition changes.
// Harmonic convention Re[E exp(i theta n) exp(-i k x)]; velocity at n-1/2.
// q=1-dt*dr, D=exp(i theta/2)-q exp(-i theta/2).
// Momentum: D U=2i*q*dt*sin(k/2) E. Continuity: 2i*sin(theta/2) E=2i*dt*h*sin(k/2) U.
// Thus a=sin(k/2)^2 = -i*sin(theta/2)*D/(2*q*h*dt^2)
// (equivalently sin(theta/2)*D/(2i*q*h*dt^2)).
// Transverse Neumann DCT mode m in W cells subtracts sin(pi*m/(2W))^2 from a.
const fs=require('node:fs'),assert=require('node:assert/strict');
const C=(r,i=0)=>[r,i],add=(a,b)=>C(a[0]+b[0],a[1]+b[1]),scale=(a,s)=>C(a[0]*s,a[1]*s),
 mul=(a,b)=>C(a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]),
 abs=a=>Math.hypot(...a),div=(a,b)=>scale(mul(a,C(b[0],-b[1])),1/abs(b)**2),
 sqrt=a=>C(Math.sqrt(Math.max(0,(abs(a)+a[0])/2)),Math.sign(a[1])*Math.sqrt(Math.max(0,(abs(a)-a[0])/2)));
const html=fs.readFileSync('index.html','utf8');
const start=html.indexOf('const NX=300,NY=100'),end=html.indexOf('window.WLW={',start);
assert(start>=0&&end>start);
const s=html.slice(start,end),take=(a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i,a);return s.slice(i,j)};
const core=take('const NX=300,NY=100','// ---- three')+take('function build(){','function reset(){')+take('function step(){','function upd(){');
const factory=Function("const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};"+core+`
 const X=i=>(i-NX/2+.5)*S,Z=j=>(j-NY/2+.5)*S;
 const bp=new Float32Array(N*3),bc=new Float32Array(N*3),aW=new Float32Array(N),aD=new Float32Array(N);
 const bg={attributes:{position:{},color:{}},computeVertexNormals(){}},wg={attributes:{aWet:{},aDep:{}}};
 return {P,build,step,eta,u,fu,dr,gs,NX,NY,DT};`);
function solution(theta,dt,h,dr,m=0,W=1){
 const q=1-dt*dr,sw=Math.sin(theta/2),D=C((1-q)*Math.cos(theta/2),(1+q)*sw);
 const a=add(mul(C(0,-sw/(2*q*h*dt*dt)),D),C(-(Math.sin(Math.PI*m/(2*W))**2))),sn=sqrt(a),cs=sqrt(add(C(1),scale(a,-1)));
 const r=add(add(C(1),scale(a,-2)),mul(C(0,-2),mul(sn,cs)));
 const Y=div(mul(C(0,2*q*dt),sn),D);
 assert(abs(r)<=1+1e-12,'Forward root must attenuate or conserve amplitude');
 return {r,Y,cs};
}
for(const friction of [0,.002,.01]){
 const m=factory(),{P,NX,NY,DT,eta,u,fu,dr,gs}=m;
 Object.assign(P,{sc:'straight',prof:'abrupt',w1:36,w2:72,amp:.04,friction,cw:true,T:60});m.build();
 const theta=2*Math.PI/P.T*DT,ports=[70,85,100,132,150,175,205,235].map(x=>{
  const ids=[];for(let j=0;j<NY;j++)if(fu[x+j*NX]>0)ids.push(x+j*NX);
  assert(ids.length&&gs[x]===1&&gs[x-1]===1);
  const h=fu[ids[0]],drag=dr[ids[0]];
  assert(ids.every(k=>fu[k]===h&&dr[k]===drag)); assert(Math.abs(drag-friction)<1e-8);
  return {x,ids,h,drag,E:C(0),U:C(0)};
 });
 const warm=6000,samples=Math.round(12*P.T/DT);
 for(let n=1;n<=warm+samples;n++){
  m.step();if(n<=warm)continue;
  const phE=C(Math.cos(theta*n),-Math.sin(theta*n)),phU=C(Math.cos(theta*(n-.5)),-Math.sin(theta*(n-.5)));
  for(const p of ports){
    let e=0,v=0;for(const k of p.ids){e+=(eta[k]+eta[k-1])/2;v+=u[k]}
    p.E=add(p.E,scale(phE,e/p.ids.length));p.U=add(p.U,scale(phU,v/p.ids.length));
  }
 }
 const model=solution(theta,DT,ports[0].h,ports[0].drag);
 for(const p of ports){
  assert(p.h===ports[0].h&&p.drag===ports[0].drag,'Uniform guide required');
  const e=scale(div(p.E,model.cs),2/samples),v=scale(div(p.U,model.Y),2/samples);
  p.F=scale(add(e,v),.5); p.B=scale(add(e,scale(v,-1)),.5);
 }
 const f0=ports[0].F,b0=ports[0].B;let predicted=C(1),last=ports[0].x;
 const rows=ports.map(p=>{
  for(let i=last;i<p.x;i++)predicted=mul(predicted,model.r);last=p.x;
  const observed=div(p.F,f0),error=abs(add(div(observed,predicted),C(-1)));
  const backError=abs(add(mul(div(p.B,b0),predicted),C(-1)));
  assert(Number.isFinite(error)&&error<.005,'Complex forward propagation discrepancy '+error);
  assert(Number.isFinite(backError)&&backError<.005,'Complex backward propagation discrepancy '+backError);
  return {x:p.x,observedAmplitude:abs(observed),predictedAmplitude:abs(predicted),complexRelativeError:error,backwardComplexRelativeError:backError,backwardAmplitudeRatio:abs(div(p.B,p.F))};
 });
 console.log(JSON.stringify({friction,amplitudePerCell:abs(model.r),rows}));
}
console.log('Live damped straight-guide complex-amplitude checks passed. No power-partition claim.');

// Abrupt geometry changes can excite transverse modes. Compare their directional
// complex amplitudes in the uniform downstream guide, not their "power fractions":
// complex admittance in a lossy medium allows interference cross terms.
for(const sc of ['width','shelf'])for(const friction of [.002,.01]){
 const m=factory(),{P,NX,NY,DT,eta,u,fu,dr,gs}=m;
 Object.assign(P,{sc,prof:'abrupt',w1:36,w2:72,depth:.3,amp:.04,friction,cw:true,T:60});m.build();
 const theta=2*Math.PI/P.T*DT,ports=[132,150,175,205,235,250].map(x=>{
  const ids=[];for(let j=0;j<NY;j++)if(fu[x+j*NX]>0)ids.push(x+j*NX);
  assert(ids.length&&gs[x]===1&&gs[x-1]===1);
  const h=fu[ids[0]],drag=dr[ids[0]];
  assert(ids.every((k,i)=>fu[k]===h&&dr[k]===drag&&(!i||k-ids[i-1]===NX)));
  assert(Math.abs(drag-friction)<1e-8);
  return {x,ids,h,drag,E:ids.map(()=>C(0)),U:ids.map(()=>C(0))};
 });
 const warm=6000,samples=Math.round(12*P.T/DT);
 for(let n=1;n<=warm+samples;n++){
  m.step();if(n<=warm)continue;
  const phE=C(Math.cos(theta*n),-Math.sin(theta*n)),phU=C(Math.cos(theta*(n-.5)),-Math.sin(theta*(n-.5)));
  for(const p of ports)for(let j=0;j<p.ids.length;j++){
   const k=p.ids[j];p.E[j]=add(p.E[j],scale(phE,(eta[k]+eta[k-1])/2));p.U[j]=add(p.U[j],scale(phU,u[k]));
  }
 }
 const W=ports[0].ids.length,h=ports[0].h,drag=ports[0].drag,modes=[];
 assert(ports.every(p=>p.ids.length===W&&p.h===h&&p.drag===drag));
 for(let k=0;k<W;k++){
  const a0=(Math.sin(theta/2)/DT)**2/h-Math.sin(Math.PI*k/(2*W))**2;
  // Retain modes propagating in the undamped guide. Excludes cutoff/evanescent modes.
  if(a0<=1e-10||a0>=1-1e-10)continue;
  const model=solution(theta,DT,h,drag,k,W),norm=Math.sqrt((k===0?1:2)/W);
  const amps=ports.map(p=>{
   let E=C(0),U=C(0);
   for(let j=0;j<W;j++){
    const basis=norm*Math.cos(Math.PI*k*(j+.5)/W);
    E=add(E,scale(p.E[j],basis));U=add(U,scale(p.U[j],basis));
   }
   E=scale(div(E,model.cs),2/samples);U=scale(div(U,model.Y),2/samples);
   return {x:p.x,F:scale(add(E,U),.5),B:scale(add(E,scale(U,-1)),.5)};
  });
  const referenceRatio=k===0?1:abs(amps[0].F)/modes[0].referenceAmplitude;
  // Reject near-zero channels from relative comparisons (symmetry and numerical noise).
  if(referenceRatio<.001){modes.push({k,referenceRatio,checked:false});continue;}
  let pred=C(1),last=ports[0].x;
  const rows=amps.map(p=>{
   for(let x=last;x<p.x;x++)pred=mul(pred,model.r);last=p.x;
   const observed=div(p.F,amps[0].F),error=abs(add(div(observed,pred),C(-1)));
   assert(Number.isFinite(error)&&error<.005,'Modal complex forward propagation discrepancy '+sc+' '+friction+' '+k+' '+error);
   return {x:p.x,predictedAmplitude:abs(pred),observedAmplitude:abs(observed),complexRelativeError:error,backwardAmplitudeRatio:abs(div(p.B,p.F))};
  });
  modes.push({k,referenceRatio,referenceAmplitude:abs(amps[0].F),checked:true,amplitudePerCell:abs(model.r),rows});
 }
 assert(modes[0].checked);
 if(sc==='width')assert(modes.some(m=>m.k>0&&m.checked),'Expected appreciable higher-mode width conversion');
 if(sc==='shelf')assert(modes.slice(1).every(m=>!m.checked),'Depth-only abrupt shelf should not convert transverse modes');
 console.log(JSON.stringify({sc,friction,W,h,modes}));
}
console.log('Live damped abrupt width/shelf downstream modal complex-amplitude checks passed. No power-partition claim.');
