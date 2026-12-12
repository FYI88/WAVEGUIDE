const assert=require('node:assert/strict'),{solve}=require('./taper-loss-v20.js');
const c=299792458,mu=4*Math.PI*1e-7,base={aIn:.02286,aOut:.02286,bIn:.01016,f:10e9,sigma:5.8e7,L:1,er:1,gamma:0};
function near(a,b,tol=2e-12){assert.ok(Math.abs(a-b)<tol,`${a} vs ${b}`)}
function passive(r){assert.ok(r.valid,r.reason);for(const k of ['R','T','A'])assert.ok(r[k]>=0&&r[k]<=1+1e-11,k);near(r.R+r.T+r.A,1,2e-11);}
for(const gamma of [-1,-.5,0,.5,1]){
 const x=solve({...base,gamma}),{aIn:a,bIn:b,f,sigma,L}=base,h=c/(2*a*f),alpha=Math.sqrt(Math.PI*f*mu/sigma)/(mu*c*b)*(1+2*b/a*h*h)/Math.sqrt(1-h*h),p=Math.exp(-2*alpha*L);
 passive(x);near(x.R,gamma**2*p*p);near(x.T,(1-gamma**2)*p);near(x.A,-Math.expm1(-2*alpha*L)*(1+gamma**2*p));
}
const varying={...base,aOut:.018,bOut:.008,L:.12};
for(const profile of ['lin','cos','cubic','quintic','exp','qw','abrupt'])for(const sigma of [Infinity,5.8e7,1.4e6])for(const gamma of [-1,0,.5,1]){
 const x=solve({...varying,profile,sigma,gamma});passive(x);
 if(sigma===Infinity||profile==='abrupt')near(x.A,0);
 else assert.ok(x.A>0);
}
const x=solve({...varying,profile:'abrupt'}),b=a=>Math.sqrt(1-(c/(2*a*varying.f))**2);
near(x.R,((b(varying.aIn)-b(varying.aOut))/(b(varying.aIn)+b(varying.aOut)))**2);near(x.T,1-x.R);
const low=solve({...base,f:4e9});assert.ok(!low.valid);
for(const profile of ['lin','cos','exp']){
 const r=solve({...varying,profile,N:200}),s=solve({...varying,profile,N:400});near(r.R,s.R,1e-5);near(r.T,s.T,1e-5);
}
// Independent lossless single-layer closed-form Fabry–Perot reflection check.
const q=solve({...varying,profile:'qw',sigma:Infinity}),m=Math.sqrt(varying.aIn*varying.aOut),beta=a=>2*Math.PI*varying.f/c*b(a),g=(beta(varying.aIn)-beta(m))/(beta(varying.aIn)+beta(m)),h=(beta(m)-beta(varying.aOut))/(beta(m)+beta(varying.aOut)),ph=Math.cos(2*beta(m)*varying.L);
near(q.R,(g*g+h*h+2*g*h*ph)/(1+g*g*h*h+2*g*h*ph));
// Exact sampled-section adapter, including equal cross-section equivalence.
const sections=Array.from({length:3},()=>({a:base.aIn,b:base.bIn}));
const sampled=solve({...base,gridSections:sections});
const uniform=solve(base);
passive(sampled);near(sampled.R,uniform.R);near(sampled.T,uniform.T);near(sampled.A,uniform.A);
assert.equal(sampled.sections.length,3);
assert.ok(!solve({...base,gridSections:[{a:0,b:.01}]}).valid);
assert.ok(!solve({...base,gridSections:[]}).valid);
console.log('taper-loss tests passed: uniform closed forms, lossless/abrupt, single-layer analytic, passive closure, convergence and cutoff');
