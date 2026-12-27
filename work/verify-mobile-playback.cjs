'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const previous=read('dist/WaveG-v23.4-Studio.html'),current=read('dist/WaveG-v23.5-Studio.html');
assert.equal(current.match(/^const workerSource=(.+);$/m)[1],previous.match(/^const workerSource=(.+);$/m)[1], 'Worker physics must remain identical');
const scope={window:{}};vm.createContext(scope);vm.runInContext(read('work/mobile-cw-preview.js'),scope);
const {fit}=scope.window.wgCWMath;
const a=[.4,-.3,1,0],b=[.7,.8,-.1,0];
for(const theta of [0,.4,1.2,3,8,120000]){
 const delta=.73;
 const at=t=>a.map((x,i)=>x*Math.cos(t)+b[i]*Math.sin(t));
 const result=fit(at(theta),at(theta-delta),theta,delta);
 for(let i=0;i<a.length;i++){assert.ok(Math.abs(result.a[i]-a[i])<1e-6);assert.ok(Math.abs(result.b[i]-b[i])<1e-6)}
}
assert.equal(fit([1],[1],1,.001),null);
console.log('CW quadrature recovery and identical worker source passed');
