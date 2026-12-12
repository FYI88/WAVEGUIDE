const assert=require('node:assert/strict'),gpu=require('./gpu-eval-v20.js');
const n=64,a=gpu.initial(n),b=new Float32Array(a.length),initial=a.slice(),m=x=>{let s=0;for(let i=0;i<x.length;i+=4)s+=x[i];return s};
for(let i=0;i<100;i++)gpu.cpuStep(a,b,n);assert(a.every(Number.isFinite));assert(Math.abs(m(a)-m(initial))<1e-4);assert(gpu.compare(a,a).pass);const c=a.slice();c[0]+=.001;assert(!gpu.compare(a,c).pass);assert(!gpu.compare(a,new Float32Array(a.length).fill(NaN)).pass);console.log('GPU evaluator CPU periodic mass conservation and strict comparison checks passed (GPU not executed)');
