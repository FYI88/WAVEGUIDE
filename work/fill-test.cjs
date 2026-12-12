const assert=require('node:assert/strict'), fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('work/fill-v19.js','utf8');
const source=src.slice(src.indexOf(' const c='),src.indexOf(' const panel='));
const modal=vm.runInNewContext(source+';modal',{DX:.5715}),a=.02286,fc=299792458/(2*a);
let m=modal(a,8e9,1),q=modal(a,8e9,4);
assert(Math.abs(m.fc-fc)<1e-6);
assert(Math.abs(q.fc*2-fc)<1e-6);
assert(q.beta>m.beta&&q.lambda<m.lambda&&q.Z<m.Z&&q.vg<299792458/2);
assert(modal(a,5e9,1).evanescent&&modal(a,5e9,4).propagating);
assert(modal(a,fc,1).beta===null);
assert(Math.abs(q.gridFc/q.fc-1)<.002);
assert(Math.abs(q.gridBeta/q.beta-1)<.01);
// TE wave dispersion and group velocity derivative identity.
const df=1e5,der=(modal(a,8e9+df,4).beta-modal(a,8e9-df,4).beta)/(2*df);
assert(Math.abs(2*Math.PI/der/q.vg-1)<1e-7);
console.log('Homogeneous modal verification passed: cutoff, propagation, impedance, group velocity and Yee dispersion.');
