// V19 pulse diagnostics: independent, time-integrated control-volume budget.
// The staggered velocity is centered in time with the prior free-surface level.
const pulseMonitor={state:null};
function pulseInit(){
 const ip=85,io=P.sc==='straight'?X0+12:ewIo();
 // For a beach the volume includes the dry shoreline, so there is no output port.
 const beach=P.sc==='beach';
 let distance=0;
 for(let i=ip;i<io;i++){const k=i+49*NX;if(!wet[k])break;distance+=1/Math.sqrt(h[k])}
 const travel=XS<ip?ip-XS:0;
 return {ip,io,beach,arrival:null,outArrival:null,last:null,finished:false,steps:0,
   minEnd:3*P.T+4*1.4*P.T+travel+2*distance,
   maxEnd:3*P.T+4*1.4*P.T+travel+2*distance+12*P.T+400,
   quiet:0,inc:0,ref:0,out:0,back:0,diss:0,W0:0,W:0,pk:0,pkOut:0,
   peakW:0,peakPort:0,priorEta:new Float32Array(NY*4),priorU:new Float32Array(NY*2)};
}
function pulseBefore(s){
 for(let j=0;j<NY;j++){
  let a=s.ip+j*NX,b=s.io+j*NX;
  s.priorEta[4*j]=eta[a-1];s.priorEta[4*j+1]=eta[a];
  s.priorEta[4*j+2]=eta[b-1];s.priorEta[4*j+3]=eta[b];
  s.priorU[2*j]=u[a];s.priorU[2*j+1]=u[b];
 }
}
function pulsePlane(s,x,which){
 let f=0,b=0;
 for(let j=0;j<NY;j++){const k=x+j*NX,hf=fu[k];if(!hf)continue;
 const e=(s.priorEta[4*j+2*which]+s.priorEta[4*j+2*which+1])/2;
 const c=Math.sqrt(hf),uu=(s.priorU[2*j+which]+u[k])/2;
 f+=c*((e+c*uu)/2)**2;b+=c*((e-c*uu)/2)**2;}
 return [f,b];
}
function pulseVolume(s){
 let W=0,A=0;
 for(let j=0;j<NY;j++)for(let i=s.ip;i<=s.io;i++){const k=j*NX+i;
  if(i<s.io&&wet[k])W+=.5*eta[k]**2;
  if(fu[k]){const weight=(i===s.ip||i===s.io)?.5:1,q=1-DT*dr[k],ke=.5*weight*fu[k]*u[k]**2;W+=ke;A+=ke*(1/(q*q)-1)}
  if(i<s.io&&fv[k]){const q=1-DT*dr[k],ke=.5*fv[k]*v[k]**2;W+=ke;A+=ke*(1/(q*q)-1)}
 }
 return [W,A];
}
function pulseAfter(s){
 const [f,b]=pulsePlane(s,s.ip,0),[o,r]=pulsePlane(s,s.io,1);
 const [W,A]=pulseVolume(s),t=tick*DT;
 s.steps++;s.inc+=f*DT;s.ref+=b*DT;s.out+=o*DT;s.back+=r*DT;s.diss+=A;s.W=W;
 s.pk=Math.max(s.pk,f);s.pkOut=Math.max(s.pkOut,o);s.peakW=Math.max(s.peakW,W);s.peakPort=Math.max(s.peakPort,f+b+o+r);
 const threshold=Math.max(1e-12,P.amp**2*P.w1*.0001);
 if(s.arrival===null&&f>threshold)s.arrival=t;
 if(s.outArrival===null&&o>threshold)s.outArrival=t;
 const quiet=s.arrival!==null&&t>=s.minEnd&&f+b+o+r<Math.max(1e-12,s.peakPort*.002)&&W<Math.max(1e-12,s.peakW*.01);
 s.quiet=quiet?s.quiet+DT:0;
 if(s.quiet>=Math.max(P.T,60)){s.finished=true;s.last=t}
 else if(t>=s.maxEnd){s.finished=true;s.timedOut=true;s.last=t}
}
const pulseCW=window.EB_W;
window.EB_W=function(){
 if(P.cw)return {...pulseCW(),mode:'cw',method:'CW time-averaged plane flux'};
 const s=pulseMonitor.state;
 const base={lab:'W',mode:'pulse',pulse:true,method:'Integrated staggered long-wave plane characteristics, net output, friction and storage',ok:false,prog:0};
 if(!s)return {...base,status:'awaiting source'};
 const t=tick*DT,den=s.inc,R=s.ref/den,T=(s.out-s.back)/den,A=s.diss/den,S=(s.W-s.W0)/den,res=1-R-T-A-S;
 const finite=den>1e-10&&[R,T,A,S,res].every(Number.isFinite);
 const status=!s.finished?(s.arrival===null?'awaiting input arrival':t<s.minEnd?'integrating arrival and return':'waiting for port flux and stored energy to settle'):s.timedOut?'settling timeout':!finite?'insufficient incident energy':(!s.beach&&s.outArrival===null)?'no observed output arrival':Math.abs(res)>.05?'poor energy closure':s.back/den>.05?'substantial downstream return':'settled';
 return {...base,ok:status==='settled',settled:s.finished&&!s.timedOut,status,prog:s.finished?1:Math.min(.98,t/s.minEnd),
   ports:{upstream:s.ip,downstream:s.io},arrival:s.arrival,outArrival:s.outArrival,window:{start:0,end:s.last??t,minEnd:s.minEnd,quiet:s.quiet},
   incidentEnergy:den,reflectedEnergy:s.ref,forwardOutputEnergy:s.out,backwardOutputEnergy:s.back,frictionEnergy:s.diss,storageEnergy:s.W,
   R:finite?R:null,T:finite?T:null,A:finite?A:null,S:finite?S:null,res:finite?res:null,
   warnings:['Long-wave characteristic split is approximate for transverse modes or near-fields.','Multiple crossings and source/boundary echoes are included; this is a control-volume budget, not an isolated first-pass scattering coefficient.',...(s.beach?['Dry shoreline: downstream net flux may be zero; no transmitted traveling-wave port.']:[]),...(status==='settled'?[]:[status])]};
};
window.WLW.pulseBudget=()=>P.cw?null:window.EB_W();
{const prev=step;step=function(){
 if(P.cw){prev();return}
 if(!pulseMonitor.state||tick===0||tick<pulseMonitor.state.steps)pulseMonitor.state=pulseInit();
 const s=pulseMonitor.state;
 if(!s.finished)pulseBefore(s);
 prev();
 if(!s.finished)pulseAfter(s);
}}
{const prev=reset;reset=function(){pulseMonitor.state=null;prev();}
 // The original reset button holds a reference to the old reset function.
 $('rst').onclick=reset;
}
{const prev=meter;meter=function(){if(P.cw){prev();return}
 const e=window.EB_W(),p=x=>Number.isFinite(x)?(x*100).toFixed(1)+'%':'—';
 $('met').textContent=e.ok?'Integrated pulse budget · reflected '+p(e.R)+' · net output '+p(e.T)+' · friction '+p(e.A)+' · residual '+p(e.res):'Pulse energy · '+e.status+(e.window?' · t '+e.window.end.toFixed(0):'');
}}
