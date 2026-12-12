const assert=require('node:assert/strict');const {run,model,fromLive}=require('./water-validation-v19');
const close=(a,b,tol)=>assert(Math.abs(a-b)<tol,`${a} vs ${b}, tolerance ${tol}`);
const rows=[];
for(const p of [{scenario:'straight'},{scenario:'width',profile:'abrupt'},{scenario:'shelf',profile:'abrupt'},{scenario:'straight',friction:.01},{dimension:2,dx:2,profile:'abrupt'},{dimension:2,dx:1,profile:'abrupt'},{dimension:2,dx:2,profile:'abrupt',portOffset:12},{dimension:2,dx:2,profile:'abrupt',period:120},{dimension:2,dx:2,profile:'abrupt',cfl:.35}]){
 const r=run(p);assert(r.valid);assert(Number.isFinite(r.R));assert(Math.abs(r.res)<.03);rows.push(r);console.log(JSON.stringify({dimension:r.dimension,scenario:r.scenario,profile:r.profile,friction:r.friction,dx:r.dx,cfl:r.cfl,period:r.period,port:r.portOffset,R:r.R,T:r.T,A:r.A,S:r.S,res:r.res,ideal:r.ideal,transverse:r.transverse}));
}
close(rows[0].R,0,.003);close(rows[0].T,1,.02);close(rows[1].R,1/9,.003);close(rows[2].R,rows[2].ideal,.003);assert(rows[3].A>.5);close(rows[4].R,rows[5].R,.01);close(rows[4].R,rows[8].R,.01);assert(Math.abs(rows[4].R-rows[6].R)>.001);assert(Math.abs(rows[4].R-rows[7].R)>.01);
assert.throws(()=>model({scenario:'beach'}));assert.throws(()=>model({dx:.1}));assert.throws(()=>model({cfl:.8}));console.log('water reference tests passed');

const live={sc:'width',w1:36,w2:72,T:60,depth:.3,L:80,prof:'lin',friction:0},adapted=fromLive(live);
assert.equal(adapted.profile,'linear');assert.equal(live.prof,'lin');const line=run(adapted);assert(line.valid&&Number.isFinite(line.R)&&Math.abs(line.res)<.03);console.log('Live linear profile adapter and actual reference run',JSON.stringify({R:line.R,T:line.T,res:line.res}));
