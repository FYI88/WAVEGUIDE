// Compare the shipped v23 worker with the previous standalone serial solver.
// Run from a trusted checkout with Node 22 or newer. No packages required.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { Worker } = require('node:worker_threads');
const release = name => fs.readFileSync(path.join(__dirname, '..', 'dist', name), 'utf8');
const old = release('WaveG-v22.4-Native-Quality.html');
const studio = release('WaveG-v23.5-Studio.html');
const code = JSON.parse(studio.match(/^const workerSource=(.+);$/m)[1]);
function part(a, b) {
  const start = old.indexOf(a);
  const end = old.indexOf(b, start);
  assert(start >= 0 && end > start, 'Missing serial solver section ' + a);
  return old.slice(start, end);
}
const serial = [
  'const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));',
  part('const NX=440', '// ---- S-parameter sweep'),
  part('const we=w=>', 'function stepS('),
  part('function ebSponge(){', 'window._EB=EB;'),
  `return cfg => {
    Object.assign(P, cfg);
    sel(); maskAll(); ebReset();
    return {
      config:P, mask:gH, WS, WB, init:{sim:M, energy:{...EB, sm:null}, same:false},
      run(count) {
        for (let i=0; i<count; i++) { step(M); tick++ }
        return {M, tick, EB};
      }
    };
  }`
].join('\n');
const cases = [
  {prof:'cos'},
  {prof:'lin', rev:true, cw:false},
  {prof:'qw', f:8},
  {prof:'exp', slOn:true, sg:.005, er:2.7},
  {prof:'abrupt', irOn:true, ia:8},
  {prof:'cos', circ:true, f:12}
];
const worker = new Worker(`
  const {parentPort}=require('node:worker_threads');
  global.self={postMessage:(message,transfer)=>parentPort.postMessage(message,transfer)};
  parentPort.on('message',data=>self.onmessage({data}));
` + code, {eval:true});

async function verify() {
  let fields=null, checks=0, bytes=0;
  for (const spec of cases) {
    const {run,...data}=new Function(serial)()(spec);
    let tick=0;
    for (const count of [1,5,6,12,18,64,199,310,446]) {
      const result=require('node:events').once(worker,'message');
      const transfer=fields ? Object.values(fields).map(v=>v.buffer) : [];
      worker.postMessage({...data,fields,count,tick,init:tick ? null : data.init}, transfer);
      const expected=run(count);
      const [actual]=await result;
      fields=actual.fields;
      tick+=count;
      assert.equal(actual.tick,expected.tick);
      assert.equal(tick,actual.tick);
      for (const name of ['Ez','Hx','Hy','Er','env']) {
        const values=Buffer.from(fields[name].buffer);
        const reference=Buffer.from(expected.M[name].buffer);
        assert(values.equals(reference),spec.prof+' '+name+' step '+tick);
        bytes+=values.byteLength;
      }
      if (!spec.circ) assert.deepEqual(actual.energy,{...expected.EB,sm:null});
      checks++;
    }
    console.log(spec.prof, spec.circ ? 'TM01' : 'TE10', tick, 'steps matched');
  }
  console.log(checks,'checkpoints passed,',bytes,'bytes compared');
}
verify().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>worker.terminate());
