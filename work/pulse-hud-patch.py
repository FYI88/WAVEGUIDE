# Integrated water pulse data cannot be presented as CW power readings.
replace('const value=k=>{const x=b[k];return Number.isFinite(x)&&!(!b.ok&&(b.est||!(b.prog>0)))?x:null}', 'const value=k=>{const x=b[k];return Number.isFinite(x)&&!(b.mode===\'pulse\'&&!b.ok)&&!(!b.ok&&(b.est||!(b.prog>0)))?x:null}')
replace("let last=null,lastLab=null;","let last=null,lastLab=null,lastEnergyMode=null;")
replace("if(!b)return;const T=TX[lang];", """if(!b)return;const T=TX[lang];const integrated=b.mode==='pulse';if(lastEnergyMode!==integrated){keys.forEach(k=>hist[k].length=0);lastEnergyMode=integrated}
 q('.et').textContent=integrated?(lang==='fr'?'BILAN IMPULSION INTÉGRÉ':'INTEGRATED PULSE ENERGY'):T.t;
 q('li[data-k=S] .n').textContent=integrated?(lang==='fr'?'Énergie stockée · S':'Stored energy · S'):T.S+' · S';
 q('li[data-k=S]').title=integrated?'Change in control-volume energy / integrated incident energy.':T.hS;
 q('.h2').textContent=integrated?'Fixed control-volume pulse budget from reset through an arrival and quiet-tail window. Not a first-pass scattering coefficient.':T.how2;""")
replace("if(!b.ok){sc='wait';st.textContent=T.meas+' '+Math.round((b.prog||0)*100)+' %'}", "if(!b.ok){sc='wait';st.textContent=integrated?(b.status||T.meas):T.meas+' '+Math.round((b.prog||0)*100)+' %'}")
replace('const has=b.R!=null,v=',"const has=b.R!=null&&(!integrated||b.ok),v=")
replace("const tot=has?(b.R+b.T+(b.A||0)+(b.S||0)):null;", "const tot=has&&b.T!=null?(b.R+b.T+(b.A||0)+(b.S||0)):null;")
