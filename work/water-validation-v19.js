// Independent, normalized linear shallow-water reference and 2-D staggered-grid diagnostic.
// Deliberately does not mutate the interactive solver. g=1, dx=dy, cell-centred eta,
// face-centred velocities. 1D solves area-weighted continuity, 2D resolves solid banks.
(function(root){
'use strict';
const defaults={scenario:'width',w1:36,w2:72,depth:.3,length:80,profile:'cos',period:60,friction:0,dx:1,cfl:.5,dimension:1,portOffset:30};
function model(input={}){
 const p={...defaults,...input};
 if(!['straight','width','shelf'].includes(p.scenario)||!['abrupt','linear','cos'].includes(p.profile)||![1,2].includes(p.dimension)||!(p.dx>0&&p.dx<=2&&p.cfl>0&&p.cfl<=.7&&p.period>=12&&p.period<=200&&p.w1>=4&&p.w1<=88&&p.w2>=4&&p.w2<=88&&p.depth>=.15&&p.depth<=1&&p.length>=0&&p.length<=120&&p.friction>=0&&p.friction<=.025&&p.portOffset>=8&&p.portOffset<=60))throw Error('Unsupported reference configuration');
 if(p.dx<.5)throw Error('Grid spacing below 0.5 is not supported in this reference');
 const d=p.dx,dt=d*p.cfl,nx=Math.round(600/d),ny=p.dimension===1?1:Math.round(96/d),N=nx*ny,J=250,le=p.profile==='abrupt'?0:p.length,src=J-100,ip=Math.round((J-p.portOffset)/d),op=Math.round((J+le+p.portOffset)/d);
 const eta=new Float64Array(N),u=new Float64Array(N),v=new Float64Array(N),area=new Float64Array(N),ax=new Float64Array(N),ay=new Float64Array(N),h=new Float64Array(N),sponge=new Float64Array(nx);
 const sh=x=>{const q=le?Math.max(0,Math.min(1,(x-J)/le)):x>=J?1:0;return p.profile==='cos'?(1-Math.cos(Math.PI*q))/2:q};
 for(let i=0;i<nx;i++){const x=(i+.5)*d;sponge[i]=Math.exp(-dt*.15*Math.max(0,(90-x)/90,(x-510)/90)**2);
 const b=p.scenario==='width'?p.w1+(p.w2-p.w1)*sh(x):p.w1,H=p.scenario==='shelf'?1+(p.depth-1)*sh(x):1;
 for(let j=0;j<ny;j++){const k=j*nx+i;h[k]=H;area[k]=ny===1?b:Math.abs((j+.5)*d-ny*d/2)<b/2?d:0;}}
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*nx+i;if(i&&area[k]&&area[k-1])ax[k]=(area[k]*h[k]+area[k-1]*h[k-1])/2;if(j&&area[k]&&area[k-nx])ay[k]=d*(h[k]+h[k-nx])/2;}
 const timeStart=3*p.period+Math.max(0,(src-90))+((J+le+p.portOffset-src)/Math.sqrt(p.scenario==='shelf'?p.depth:1))+5*p.period;
 const end=timeStart+4*p.period,steps=Math.ceil(end/dt),begin=steps-Math.round(4*p.period/dt);
 const oldIn=new Float64Array(ny),oldOut=new Float64Array(ny);
 const sums={F:0,B:0,T:0,A:0,net:0,mode:0},w=2*Math.PI/p.period,phase=Math.exp(-dt*p.friction),sx=Math.round(src/d);
 let n=0,E0=0,E1=0;
 function energy(){let E=0;for(let j=0;j<ny;j++)for(let i=ip;i<op;i++){const k=j*nx+i;E+=area[k]*eta[k]**2+.5*(ax[k]*u[k]**2+ax[k+1]*u[k+1]**2);if(ny>1)E+=ay[k]*v[k]**2;}return E*d/2}
 function plane(i,old){let F=0,B=0,net=0,mean=0,eta2=0,weight=0;for(let j=0;j<ny;j++){const k=j*nx+i,a=ax[k];if(!a)continue;const H=(h[k]+h[k-1])/2,e=(eta[k]+eta[k-1]+old[j]*2)/4,c=Math.sqrt(H),f=(e+c*u[k])/2,b=(e-c*u[k])/2;F+=a/c*f*f;B+=a/c*b*b;net+=a*e*u[k];mean+=a*e;eta2+=a*e*e;weight+=a;}return {F,B,net,mode:weight&&eta2?Math.max(0,1-mean*mean/(weight*eta2)):0};}
 function step(){let loss=0;for(let j=0;j<ny;j++)for(let i=1,k=j*nx+1;i<nx;i++,k++)if(ax[k]){const b=u[k]-dt/d*(eta[k]-eta[k-1]);u[k]=b*phase*sponge[i];if(i>=ip&&i<=op)loss+=ax[k]*b*b*(1-phase*phase)*(i===ip||i===op?.5:1)}
 if(ny>1)for(let j=1;j<ny;j++)for(let i=0,k=j*nx;i<nx;i++,k++)if(ay[k]){const b=v[k]-dt/d*(eta[k]-eta[k-nx]);v[k]=b*phase*sponge[i];if(i>=ip&&i<op)loss+=ay[k]*b*b*(1-phase*phase)}
 if(n===begin)E0=energy();
 if(n>=begin)for(let j=0;j<ny;j++){const k=j*nx+ip,l=j*nx+op;oldIn[j]=(eta[k]+eta[k-1])/2;oldOut[j]=(eta[l]+eta[l-1])/2;}
 const source=.01*Math.sin(w*n*dt)*(1-Math.exp(-n*dt/(2*p.period)))*dt/d;
 for(let j=0;j<ny;j++)for(let i=0,k=j*nx;i<nx;i++,k++)if(area[k]){const qr=i+1<nx?ax[k+1]*u[k+1]:0,qt=j+1<ny?ay[k+nx]*v[k+nx]:0;eta[k]=(eta[k]-dt/(d*area[k])*(qr-ax[k]*u[k]+qt-ay[k]*v[k]))*sponge[i];if(i===sx)eta[k]+=source}
 if(n>=begin){const a=plane(ip,oldIn),b=plane(op,oldOut);sums.F+=a.F;sums.B+=a.B;sums.T+=b.net;sums.net+=a.net;sums.mode+=a.mode;sums.A+=loss*d/(2*dt)}
 n++;
 }
 function finish(){E1=energy();const F=sums.F,R=sums.B/F,T=sums.T/F,A=sums.A/F,S=(E1-E0)/(dt*F),res=1-R-T-A-S;const z=(p.scenario==='width'?p.w2:p.w1)*Math.sqrt(p.scenario==='shelf'?p.depth:1),ideal=((p.w1-z)/(p.w1+z))**2;return { ...p,R,T,A,S,res,ideal,transverse:sums.mode/(steps-begin),incident:F/(steps-begin),valid:Number.isFinite(res)&&F>1e-10&&Math.abs(res)<.05&&T>=-.01&&R<=1.01,steps,actualInputPort:ip*d,actualOutputPort:op*d};}
 return {step,finish,steps,get progress(){return n/steps}};
}
function run(p){const m=model(p);for(let i=0;i<m.steps;i++)m.step();return m.finish();}
function fromLive(P){return {scenario:P.sc,w1:P.w1,w2:P.w2,period:P.T,depth:P.depth,length:P.L,profile:P.prof==='lin'?'linear':P.prof,friction:P.friction}}
const api={defaults,model,run,fromLive};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.WaterValidation=api;
})(typeof window==='undefined'?globalThis:window);
if(typeof document!=='undefined'&&window.WLW){
 const button=document.createElement('button');button.textContent='Water design sweep / validation';button.id='water-validation-open';document.getElementById('w_workbench').after(button);
 const panel=document.createElement('section');panel.hidden=true;panel.style.cssText='position:fixed;z-index:105;top:70px;right:12px;width:min(620px,calc(100vw - 24px));max-height:calc(100dvh - 90px);overflow:auto;padding:14px;background:#101e30f5;color:#eaf4ff;border:1px solid #476682;border-radius:12px;font:13px system-ui';
 panel.innerHTML='<div style="display:flex;justify-content:space-between"><strong>Independent water reference</strong><button id="wv-close">Close</button></div><p>Linear shallow-water, g=1; separate model, not a measurement of the live scene. 1-D area-weighted or 2-D bank-resolving finite differences. This reference is CW-only; the live pulse budget is a separate experiment.</p><label>Diagnostic <select id="wv-kind"><option value="period">1-D period sweep</option><option value="width">2-D width sweep</option><option value="port">2-D port spacing</option><option value="grid">2-D grid refinement</option><option value="time">2-D timestep refinement</option><option value="damping">1-D friction sensitivity</option></select></label> <button id="wv-run">Run</button> <button id="wv-csv" disabled>CSV</button><p id="wv-status" role="status"></p><div id="wv-table"></div><p>R, T, A, S and residual are fractions of incident CW power. R uses a local long-wave split (higher modes can contaminate it); transverse variation is a warning metric, not modal power. Closure alone does not establish accuracy. Ports and mesh are fixed in physical coordinates; exterior sponge is excluded from the balance. Abrupt ideal R is not a taper prediction.</p>';
 document.body.append(panel);const get=id=>panel.querySelector('#wv-'+id);button.onclick=()=>{panel.hidden=false};setInterval(()=>{if(window.LAB!=='W'&&!panel.hidden){panel.hidden=true;cancel=true}},300);get('close').onclick=()=>{panel.hidden=true;cancel=true};
 let rows=[],busy=false,cancel=false;const finish=()=>{busy=false;get('run').textContent='Run';get('csv').disabled=!rows.length};
 function render(){const cols=['dimension','period','w2','dx','cfl','portOffset','friction','R','T','A','S','res','transverse','valid'];get('table').innerHTML='<div style="overflow:auto"><table style="border-collapse:collapse;font-size:11px"><thead><tr>'+cols.map(x=>'<th style="padding:4px">'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+cols.map(x=>'<td style="padding:4px">'+(typeof r[x]==='number'?r[x].toFixed(3):r[x])+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
 get('run').onclick=async()=>{if(busy){cancel=true;return}const base=window.WaterValidation.fromLive(window.WLW.P);if(!['straight','width','shelf'].includes(base.scenario)){get('status').textContent='Beach / shoreline is not supported by this reference.';return}if(base.profile!=='abrupt'&&base.profile!=='cos'&&base.profile!=='linear'){get('status').textContent='This transition profile is not supported.';return}const kind=get('kind').value,variants={period:[.5,.75,1,1.25,1.5].map(q=>({period:Math.max(12,Math.min(200,base.period*q))})),width:[.6,1,1.4].map(q=>({dimension:2,scenario:'width',w2:Math.max(4,Math.min(88,base.w2*q)),dx:2})),port:[12,30,50].map(portOffset=>({dimension:2,dx:2,portOffset})),grid:[2,1].map(dx=>({dimension:2,dx})),time:[.7,.35].map(cfl=>({dimension:2,dx:2,cfl})),damping:[0,.002,.01].map(friction=>({friction}))}[kind];busy=true;cancel=false;rows=[];render();get('run').textContent='Cancel';get('csv').disabled=true;
 try{for(let i=0;i<variants.length&&!cancel;i++){const m=window.WaterValidation.model({...base,...variants[i]});while(m.progress<1&&!cancel){for(let j=0;j<8&&m.progress<1;j++)m.step();get('status').textContent='Case '+(i+1)+' / '+variants.length+' · '+Math.round(m.progress*100)+'%';await new Promise(r=>setTimeout(r,0))}if(!cancel){rows.push(m.finish());render()}}get('status').textContent=cancel?'Cancelled; completed rows retained.':'Finished; inspect residual and transverse variation.'}catch(e){get('status').textContent=e.message}finish()};
 get('csv').onclick=()=>{if(!rows.length)return;const keys=Object.keys(rows[0]),csv=[keys.join(','),...rows.map(r=>keys.map(k=>r[k]).join(','))].join('\n'),url=URL.createObjectURL(new Blob([csv],{type:'text/csv'})),a=document.createElement('a');a.href=url;a.download='WAVEG-water-validation.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
}
