const physicsKeys=['prof','L','f','rat','rev','circ','slOn','er','dl','sg','irOn','ia'];
function physicsConfig(){return Object.freeze(Object.fromEntries(physicsKeys.map(k=>[k,P[k]])))}
function physicsKey(){return JSON.stringify(physicsConfig())}
// Model functions use P and WB. Temporarily bind the snapshot only for each
// synchronous batch; restore live parameters in finally before any async yield.
function withPhysics(cfg,fn){const live=physicsConfig(),wb=WB;Object.assign(P,cfg);WB=WS*cfg.rat;try{return fn()}finally{Object.assign(P,live);WB=wb}}
function sweepRun(o){const cfg=physicsConfig(),lo=o.lo,hi=o.hi,NF=61,NS=8000,tA=mkS(cfg.prof),rA=mkS('ref'),sponge=cfg.circ?gHc:gHs;
 for(const q of[tA,rA]){q.ph=new Float32Array(N);q.pe=new Float32Array(N)}
 let XP1=90,XP2,tl,fci,fco;
 withPhysics(cfg,()=>{maskOne(tA,sponge);maskOne(rA,sponge);tl=transitionLen(cfg.prof);XP2=Math.min(cfg.slOn?slX()+cfg.dl+8:Math.round(X0+tl+50),380);fci=fcw(we(hw(XP1,cfg.prof)));fco=fcw(we(hw(XP2,cfg.prof)))});
 const I=new Float64Array(NS),RR=new Float64Array(NS),T=new Float64Array(NS),w0=2*Math.PI*((lo+hi)/2)*DX/300,tau=90,t0=3.2*tau;let n=0;
 const be=(w,f)=>Math.sqrt(Math.max(0,1-(fcw(w)/f)**2))*2*Math.PI*f/299.8;
 const win=new Float64Array(NS).map((_,m)=>m<.35*NS?1:Math.cos(Math.PI/2*(m-.35*NS)/(.65*NS))**2);
 const dft=(x,w)=>{let re=0,im=0;for(let m=0;m<NS;m++){const q=w*m*.5,v=x[m]*win[m];re+=v*Math.cos(q);im-=v*Math.sin(q)}return Math.hypot(re,im)};
 const fin=()=>{const r=withPhysics(cfg,()=>{const a1=we(hw(XP1,cfg.prof)),a2=we(hw(XP2,cfg.prof)),r={f:[],s11:[],s21:[],en:[],th:[],warn:XP2<X0+tl+8||cfg.slOn&&XP2<slX()+cfg.dl+3,cfg,fci,fco,port:[XP1,XP2]};
  const ws=Array.from({length:NF},(_,k)=>2*Math.PI*(lo+(hi-lo)*k/(NF-1))*DX/300),inc=ws.map(w=>dft(I,w)),peak=Math.max(...inc);
  for(let k=0;k<NF;k++){const f=lo+(hi-lo)*k/(NF-1),w=ws[k],i=inc[k],b1=be(a1,f),b2=be(a2,f),valid=i>Math.max(peak*1e-3,1e-12)&&f>fci*1.01;
   r.f.push(f);r.s11.push(valid?dft(RR,w)/i:null);r.s21.push(valid&&!r.warn?b2>0?dft(T,w)/i*Math.sqrt(cfg.circ?a2**4*b2/(a1**4*b1):a2*b2/(a1*b1)):0:null);
   r.en.push(r.s11[k]!=null&&r.s21[k]!=null?r.s11[k]**2+r.s21[k]**2:null);r.th.push(o.th&&valid?Math.hypot(...s11c(cfg.prof,f)):null)}
  return r});o.done(r)};
 const chunk=()=>{if(o.cancelled&&o.cancelled()){o.cancel();return}try{
  withPhysics(cfg,()=>{const start=performance.now();for(let c=0;c<160&&n<NS&&(c<4||performance.now()-start<24);c++,n++){const t=n*.5,a=Math.sin(w0*(t-t0))*Math.exp(-(((t-t0)/tau)**2));
   if(cfg.circ){stepC(tA,a,gHc);stepC(rA,a,gHc)}else{stepS(tA,a);stepS(rA,a)}const i1=projE(rA,XP1);I[n]=i1;RR[n]=projE(tA,XP1)-i1;T[n]=projE(tA,XP2)}});
  o.prog(n/NS);if(n<NS)setTimeout(chunk,0);else fin()
 }catch(e){o.error(e)}};chunk()
}
