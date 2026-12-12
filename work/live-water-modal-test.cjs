// Diagnostic: exact live CW water stepping, with rendering stubs only.
// Neumann DCT modes and discrete staggered dispersion; no live solver changes.
// Only zero-friction, uniform-port, abrupt cases are assessed. No convergence certificate.
const fs=require('node:fs'),assert=require('node:assert/strict');
function waterModalAudit(html){
 const start=html.indexOf("const NX=300,NY=100"),end=html.indexOf("window.WLW={",start);
 if(start<0||end<0)throw Error("Live water solver markers missing");
 const s=html.slice(start,end), take=(a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);if(i<0||j<0)throw Error("Missing anchor "+a);return s.slice(i,j)};
 // Retain exact live update and wet mask construction. Stub rendering arrays only.
 const core=take("const NX=300,NY=100","// ---- three")+take("function build(){","function reset(){")+take("function step(){","function upd(){");
 const factory=Function("const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};"+core+`
 const X=i=>(i-NX/2+.5)*S,Z=j=>(j-NY/2+.5)*S;
 const bp=new Float32Array(N*3),bc=new Float32Array(N*3),aW=new Float32Array(N),aD=new Float32Array(N);
 const bg={attributes:{position:{},color:{}},computeVertexNormals(){}},wg={attributes:{aWet:{},aDep:{}}};
 return {P,build,step,eta,u,fu,NX,NY,DT};`);
 const cases=[{sc:"straight",T:60},{sc:"width",T:60},{sc:"width",T:120},{sc:"shelf",T:60}];
 const rows=[];
 for(const cfg of cases){
  const m=factory(),{P,NX,NY,DT,eta,u,fu}=m;
  Object.assign(P,{prof:"abrupt",w1:36,w2:72,depth:.3,amp:.04,friction:0,cw:true},cfg);m.build();
  const w=2*Math.PI/P.T,ports=[70,85,100,132,150,175].map(x=>{
   const ids=[];for(let j=0;j<NY;j++)if(fu[x+j*NX]>0)ids.push(x+j*NX);
   if(!ids.length)throw Error("Empty port");
   const h=fu[ids[0]];
   if(ids.some((k,i)=>fu[k]!==h||(i&&k-ids[i-1]!==NX)))throw Error("Port not uniform");
   return {x,ids,h,er:new Float64Array(ids.length),ei:new Float64Array(ids.length),ur:new Float64Array(ids.length),ui:new Float64Array(ids.length)};
  });
  const warm=3600, samples=Math.round(8*P.T/DT);
  for(let n=1;n<=warm+samples;n++){
   m.step();if(n<=warm)continue;
   const c=Math.cos(w*n*DT),si=-Math.sin(w*n*DT),cu=Math.cos(w*(n-.5)*DT),su=-Math.sin(w*(n-.5)*DT);
   for(const p of ports)for(let j=0;j<p.ids.length;j++){
    const k=p.ids[j],e=(eta[k]+eta[k-1])/2,vel=u[k];
    p.er[j]+=e*c;p.ei[j]+=e*si;p.ur[j]+=vel*cu;p.ui[j]+=vel*su;
   }
  }
  const metrics=ports.map(p=>{
   let F=0,B=0,net=0,higherF=0,higherB=0,modes=[];
   const W=p.ids.length,h=p.h,sw=Math.sin(w*DT/2);
   for(let k=0;k<W;k++){
    const a=sw*sw/(h*DT*DT)-Math.sin(Math.PI*k/(2*W))**2;
    if(a<=1e-10||a>=1-1e-10)continue;
    const y=DT*Math.sqrt(a)/sw,cos=Math.sqrt(1-a),norm=Math.sqrt((k===0?1:2)/W);
    let er=0,ei=0,ur=0,ui=0;
    for(let j=0;j<W;j++){const basis=norm*Math.cos(Math.PI*k*(j+.5)/W);
     er+=basis*p.er[j];ei+=basis*p.ei[j];ur+=basis*p.ur[j];ui+=basis*p.ui[j];}
    er*=2/samples/cos;ei*=2/samples/cos;ur*=2/samples;ui*=2/samples;
    const weight=.5*h*y*cos;
    const f=weight*((er+ur/y)**2+(ei+ui/y)**2)/4,b=weight*((er-ur/y)**2+(ei-ui/y)**2)/4;
    F+=f;B+=b;net+=f-b;if(k){higherF+=f;higherB+=b;}modes.push({k,F:f,B:b});
   }
   if(!(F>0)||![F,B,net].every(Number.isFinite))throw Error("Invalid port");
   return {x:p.x,W,F,B,net,R:B/F,higherF:higherF/F,higherB:higherB/F,modes};
  });
  rows.push({cfg,steps:warm+samples,ports:metrics});
 }
 return rows;
}
const rows=waterModalAudit(fs.readFileSync('index.html','utf8'));
const straight=rows[0].ports,width=rows[1].ports,long=rows[2].ports;
assert(straight.every(p=>p.R<.03&&p.higherF<1e-6));
assert(width.slice(3).some(p=>p.higherF>.01));
assert(long.slice(3).every(p=>p.higherF<1e-6));
console.log(JSON.stringify(rows,null,2));
console.log('Live water modal diagnostic checks passed');
