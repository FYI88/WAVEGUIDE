const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const map={};function el(){return {append(){},appendChild(){},replaceChildren(){},addEventListener(){},setAttribute(){}}}
const document={getElementById:id=>map[id]??=el(),createElement:()=>el(),head:el()};
const ctx=vm.createContext({document,window:{WL:{}},WS:20,DX:.5715,we:w=>Math.ceil(w-.5)+.5});
vm.runInContext(fs.readFileSync('work/em-numeric-v19.js','utf8'),ctx);
const E=ctx.window.WL.numericValidation;
const r={cfg:{prof:'cos',L:90,rat:1.525,f:7.8,rev:false},lo:7,hi:8,goal:-20,higher:false,fqs:[7,7.5,8]};
const c=E.candidate(r,{profile:'lin',name:'Linear',length:80,mm:45.72,power:[.001,.01,.1]});
assert(Object.isFrozen(c)&&Object.isFrozen(c.cfg)&&Object.isFrozen(c.power));
assert.equal(c.cfg.L,80);assert.equal(r.cfg.L,90);
assert.equal(E.theory(c,7.5),-20);
const a=E.analyse(c,{f:[7,7.5,8],s11:[.01,null,.2],s21:[1,null,.1],en:[1.0001,null,.05],fci:6.4,fco:4.3,warn:false,port:[90,270]});
assert.equal(a.vs.length,1);assert.equal(a.worst.f,7);assert.equal(a.rows[1].refl,null);assert.match(a.rows[1].reason,/incident/);assert.match(a.rows[2].reason,/deviation/);
assert.match(E.csv([a]),/analytical_interpolated_S11_dB/);
assert.match(E.csv([a]),/"false","no usable incident/);
console.log('Numerical validation model, frozen input, invalid samples and CSV checks passed');
