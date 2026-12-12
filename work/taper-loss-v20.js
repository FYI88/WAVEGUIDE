// Reduced weak conductor-loss TE10 cascade. PEC modal junction impedance,
// e^(-alpha dz - i beta dz) propagation. Not a surface-impedance FDTD boundary.
// A real reference impedance makes the ideal junction a lossless reciprocal
// two-port: omitted effects include higher/evanescent modes and junction losses.
const TAPERLOSS20=(()=>{
 const c=299792458,mu=4*Math.PI*1e-7,eta=mu*c;
 const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
 const mul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]];
 const scale=(a,v)=>[a[0]*v,a[1]*v],abs2=a=>a[0]**2+a[1]**2;
 const div=(a,b)=>scale(mul(a,[b[0],-b[1]]),1/abs2(b));
 const one=[1,0];
 function solve({aIn,aOut,bIn,bOut=bIn,f,sigma,L,er=1,profile='lin',N=100,gamma=0,gridSections=null}){
  const fail=reason=>({valid:false,reason});
  if(![aIn,aOut,bIn,bOut,f,L,er,gamma].every(Number.isFinite)||Math.min(aIn,aOut,bIn,bOut,f)<=0||L<0||er<1||!(sigma>0)||Math.abs(gamma)>1||!Number.isInteger(N)||N<1||N>4000)return fail('Invalid physical parameters.');
  const shapes={lin:t=>t,cos:t=>(1-Math.cos(Math.PI*t))/2,cubic:t=>t*t*(3-2*t),quintic:t=>t*t*t*(10+t*(-15+6*t))};
  if(!['abrupt','qw','exp',...Object.keys(shapes)].includes(profile))return fail('Unsupported taper profile.');
  const k=2*Math.PI*f*Math.sqrt(er)/c,rs=sigma===Infinity?0:Math.sqrt(Math.PI*f*mu/sigma),skin=sigma===Infinity?0:Math.sqrt(1/(Math.PI*f*mu*sigma));
  function mode(a,b){
   const fc=c/(2*a*Math.sqrt(er)),h=fc/f;
   if(h>=.98||skin/Math.min(a,b)>.01)return null;
   const beta=k*Math.sqrt(1-h*h),alpha=rs*Math.sqrt(er)/(eta*b)*(1+2*b/a*h*h)/Math.sqrt(1-h*h);
   if(alpha/beta>.01)return null;
   return {a,b,fc,fcNext:Math.min(2*fc,c/(2*b*Math.sqrt(er))),beta,alpha};
  }
  const ports=[mode(aIn,bIn),mode(aOut,bOut)];
  if(ports.some(m=>!m))return fail('Below or near cutoff, or outside weak conductor-loss skin-effect regime.');
  // Optional equal-length grid sections preserve caller's sampled cross sections.
  if(gridSections!==null&&(!Array.isArray(gridSections)||gridSections.length>4000||gridSections.some(g=>!g||![g.a,g.b].every(Number.isFinite)||Math.min(g.a,g.b)<=0)))return fail('Invalid sampled section geometry.');
  let count=profile==='abrupt'||L===0?0:gridSections!==null?gridSections.length:profile==='qw'?1:N;
  if(L>0&&profile!=='abrupt'&&!count)return fail('No taper sections supplied.');
  const mid=Array.from({length:count},(_,i)=>{
   if(gridSections!==null)return mode(gridSections[i].a,gridSections[i].b);
   const t=(i+.5)/count,s=profile==='exp'||profile==='qw'?null:shapes[profile](t);
   return mode(s==null?aIn*(aOut/aIn)**t:aIn+(aOut-aIn)*s,s==null?bIn*(bOut/bIn)**t:bIn+(bOut-bIn)*s);
  });
  if(mid.some(m=>!m))return fail('A taper section is outside the propagating weak-loss regime.');
  const modes=[ports[0],...mid,ports[1]],d=count?L/count:0;
  const prop=mid.map(m=>{const r=Math.exp(-m.alpha*d),p=m.beta*d;return [r*Math.cos(p),-r*Math.sin(p)]});
  // Junction j connects modes j and j+1. Since Z_TE=omega*mu/beta,
  // g=(Zright-Zleft)/(Zright+Zleft)=(betaLeft-betaRight)/(betaLeft+betaRight).
  // In sqrt(power) waves [left-out,right-out]=[[g,t],[t,-g]] [left-in,right-in].
  // Load gamma, if chosen, is directly at the output plane; no lossy output lead.
  const stages=[];let load=[gamma,0];
  for(let j=count;j>=0;j--){
   const l=modes[j].beta,r=modes[j+1].beta,g=(l-r)/(l+r),t=2*Math.sqrt(l*r)/(l+r);
   const q=j===count?load:mul(mul(prop[j],prop[j]),load);
   const den=add(one,scale(q,g));
   if(abs2(den)<1e-30)return fail('Modal cascade singularity.');
   const u=div([t,0],den);
   const refl=add([g,0],mul(scale(q,t),u));
   stages[j]={g,t,q,u,refl};load=refl;
  }
  // Forward pass: integrate distributed heat independently, not by 1-R-T.
  // Each directional wave deposits the fractional power -expm1(-2 alpha dz).
  let inc=one,A=0;
  const sections=[];
  for(let j=0;j<=count;j++){
   const out=mul(stages[j].u,inc);
   if(j===count){
    const R=abs2(load),T=(1-gamma*gamma)*abs2(out),res=1-R-T-A;
    return {valid:true,R,T,A,res,sections,multimode:modes.some(m=>f>=m.fcNext),fcIn:ports[0].fc,fcOut:ports[1].fc,rs,skin,lossModel:'Weak-loss PEC phase/impedance; ideal single-mode junctions'};
   }
   const next=mul(prop[j],out),back=mul(stages[j+1].refl,next);
   const heat=-Math.expm1(-2*mid[j].alpha*d)*(abs2(out)+abs2(back));
   A+=heat;
   sections.push({...mid[j],z0:j*d,z1:(j+1)*d,heat,forwardAtLeft:abs2(out),backwardAtRight:abs2(back)});
   inc=next;
  }
 }
 return {solve};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=TAPERLOSS20;
if(typeof window!=='undefined'&&window.WL)window.WL.taperLoss=TAPERLOSS20;
