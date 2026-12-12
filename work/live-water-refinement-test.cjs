// Diagnostic: exact live CW water core, transformed only for refinement.
// r = cells per original cell; physical duration is unchanged. Source spans original source cell; sponge damping scaled by dt. Geometry preserved in original cell units.
// Zero friction, abrupt and cosine transitions, uniform ports; fixed physical warmup and window. No convergence certificate.
const fs=require('node:fs'),assert=require('node:assert/strict');
function waterModalAudit(html){
 const start=html.indexOf("const NX=300,NY=100"),end=html.indexOf("window.WLW={",start);
 if(start<0||end<0)throw Error("Live water solver markers missing");
 const s=html.slice(start,end), take=(a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);if(i<0||j<0)throw Error("Missing anchor "+a);return s.slice(i,j)};
 // Retain exact live update and wet mask construction. Stub rendering arrays only.
 const exactCore=take("const NX=300,NY=100","// ---- three")+take("function build(){","function reset(){")+take("function step(){","function upd(){");
 const standardCases=[
 ...["straight","width","shelf"].flatMap(sc=>[{sc,r:1,dt:.5},{sc,r:1,dt:.25},{sc,r:2,dt:.25}]),
 {sc:"width",r:2,dt:.125},
 ...["width","shelf"].flatMap(sc=>[{sc,prof:"cos",r:1,dt:.5},{sc,prof:"cos",r:2,dt:.25}])
 ];
 // Opt-in expensive third grid: WATER_REFINE_THIRD=only (2 runs), =1 (16 runs).
 const thirdCases=[{sc:"width",r:3,dt:1/6},{sc:"width",prof:"cos",r:3,dt:1/6}];
 const cases=process.env.WATER_REFINE_THIRD==="only"?thirdCases:process.env.WATER_REFINE_THIRD==="1"?standardCases.concat(thirdCases):standardCases;
 const rows=[];
 for(const cfg of cases){
  const {r,dt}=cfg;
  // Ensure source anchors actually match the released core.
  for(const anchor of ["const NX=300,NY=100,S=.03,YC=49.5,XS=30,X0=120,DT=.5","i<28","(28-i)/28","NX-32","/32)**2","gs[i]=s","const a=DT;","eta[k]-DT*(","const k=XS+j*NX;if(wet[k])eta[k]+=P.amp*s","49*NX","50*NX"]) assert(exactCore.includes(anchor),"Missing critical anchor "+anchor);
  const core=exactCore
   .replace("const NX=300,NY=100,S=.03,YC=49.5,XS=30,X0=120,DT=.5", "const NX="+300*r+",NY="+100*r+",S="+.03/r+",YC="+(100*r-1)/2+",XS="+30*r+",X0="+120*r+",DT="+dt)
   .replace("i<28","i<"+28*r).replaceAll("(28-i)/28","("+28*r+"-i)/"+28*r)
   .replaceAll("NX-32","NX-"+32*r).replace("/32)**2","/"+32*r+")**2")
   .replace("gs[i]=s","gs[i]=s**(DT/.5)")
   .replace("const a=DT;","const a=DT*"+r+";")
   .replace("eta[k]-DT*(","eta[k]-DT*"+r+"*(")
   .replace("const k=XS+j*NX;if(wet[k])eta[k]+=P.amp*s","for(let ii=0;ii<"+r+";ii++){const k=XS+ii+j*NX;if(wet[k])eta[k]+=P.amp*s*DT/.5}")
   .replace("49*NX","("+50*r+"-1)*NX").replace("50*NX","("+50*r+")*NX");
  const factory=Function("const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};"+core+`
 const X=i=>(i-NX/2+.5)*S,Z=j=>(j-NY/2+.5)*S;
 const bp=new Float32Array(N*3),bc=new Float32Array(N*3),aW=new Float32Array(N),aD=new Float32Array(N);
 const bg={attributes:{position:{},color:{}},computeVertexNormals(){}},wg={attributes:{aWet:{},aDep:{}}};
 return {P,build,step,eta,u,fu,NX,NY,DT};`);
  const m=factory(),{P,NX,NY,DT,eta,u,fu}=m;
  Object.assign(P,{prof:cfg.prof||"abrupt",L:80*r,w1:36*r,w2:72*r,depth:.3,amp:.04,friction:0,cw:true,T:60,sc:cfg.sc});m.build();
  const w=2*Math.PI/P.T,ports=(cfg.prof==="cos"?[70,85,100,220,235,250]:[70,85,100,132,150,175]).map(x0=>{const x=x0*r;
   const ids=[];for(let j=0;j<NY;j++)if(fu[x+j*NX]>0)ids.push(x+j*NX);
   if(!ids.length)throw Error("Empty port");
   const h=fu[ids[0]];
   if(ids.some((k,i)=>fu[k]!==h||(i&&k-ids[i-1]!==NX)))throw Error("Port not uniform");
   return {x,ids,h,er:new Float64Array(ids.length),ei:new Float64Array(ids.length),ur:new Float64Array(ids.length),ui:new Float64Array(ids.length)};
  });
  const warm=Math.round(1800/DT), samples=Math.round(8*P.T/DT);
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
    const a=sw*sw/(h*DT*DT*r*r)-Math.sin(Math.PI*k/(2*W))**2;
    if(a<=1e-10||a>=1-1e-10)continue;
    const y=DT*r*Math.sqrt(a)/sw,cos=Math.sqrt(1-a),norm=Math.sqrt((k===0?1:2)/W);
    let er=0,ei=0,ur=0,ui=0;
    for(let j=0;j<W;j++){const basis=norm*Math.cos(Math.PI*k*(j+.5)/W);
     er+=basis*p.er[j];ei+=basis*p.ei[j];ur+=basis*p.ur[j];ui+=basis*p.ui[j];}
    er*=2/samples/cos;ei*=2/samples/cos;ur*=2/samples;ui*=2/samples;
    const weight=.5*h*y*cos/r;
    const f=weight*((er+ur/y)**2+(ei+ui/y)**2)/4,b=weight*((er-ur/y)**2+(ei-ui/y)**2)/4;
    F+=f;B+=b;net+=f-b;if(k){higherF+=f;higherB+=b;}modes.push({k,F:f,B:b});
   }
   if(!(F>0)||![F,B,net].every(Number.isFinite))throw Error("Invalid port");
   return {x:p.x/r,W:W/r,F,B,net,R:B/F,higherF:higherF/F,higherB:higherB/F,modes};
  });
  const row={cfg,steps:warm+samples,ports:metrics};
  rows.push(row);report(row);
  if(cfg.sc==="straight")assert(metrics.every(p=>p.R<.03&&p.higherF<1e-6),"Straight control");
  if(cfg.sc==="width"&&!cfg.prof)assert(metrics.slice(3).every(p=>p.higherF>.01),"Abrupt width mode conversion");
  if(cfg.sc==="shelf")assert(metrics.every(p=>p.higherF<1e-6),"No cross-width mode conversion for depth-only shelf");
 }
 return rows;
}
function report(row){
 const up=row.ports.slice(0,3),dn=row.ports.slice(3),rng=(ps,k)=>[Math.min(...ps.map(p=>p[k])),Math.max(...ps.map(p=>p[k]))];
 console.log(JSON.stringify({cfg:row.cfg,steps:row.steps,R:rng(up,"R"),T:[Math.min(...dn.map(p=>p.net/up[1].F)),Math.max(...dn.map(p=>p.net/up[1].F))],higherF:rng(dn,"higherF"),ports:row.ports.map(p=>({x:p.x,R:p.R,F:p.F,net:p.net,higherF:p.higherF}))}));
}
const rows=waterModalAudit(fs.readFileSync('index.html','utf8'));
assert(rows.every(row=>row.ports.every(p=>Number.isFinite(p.R)&&p.R>=0&&p.R<1&&p.F>0&&Number.isFinite(p.net)&&p.net>0)));
console.log("Sensitivity diagnostic complete; no convergence threshold asserted.");
