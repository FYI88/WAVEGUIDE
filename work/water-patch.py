from pathlib import Path

def water_patch(s):
    def replace(a,b):
        nonlocal s
        assert a in s,a
        s=s.replace(a,b,1)
    replace('<option value="width">Narrow → wide channel</option>', '<option value="straight">Uniform channel reference</option><option value="width" selected>Narrow → wide channel</option>')
    replace('Wave height <b id="w_vG">','Visual height <b id="w_vG">')
    replace('<div id="w_info"></div><div id="w_met"></div>', '''<div id="w_info"></div><div id="w_met"></div><button id="w_workbench" aria-expanded="false">Field explorer &amp; experiment controls</button>''')
    replace("sc:'width',prof:'cos',L:80,T:60,cw:true,gain:1,speed:3,play:true,env:true", "sc:'width',prof:'cos',L:80,T:60,cw:true,gain:1,speed:3,play:true,env:true,w1:36,w2:72,depth:.3,amp:.08,friction:.002,foam:true")
    replace("let hw=24,dep=1;", "let hw=waterWidth(i)/2,dep=1;")
    replace("if(P.sc==='width')hw=18+18*s;else if(P.sc==='shelf')dep=1-.7*s;else{hw=44;dep=1-s}", "if(P.sc==='shelf')dep=1+(P.depth-1)*s;else if(P.sc==='beach')dep=1-s")
    replace("dr[k]=.002+", "dr[k]=P.friction+")
    replace("hwid=beach?44:(P.sc==='width'?18+18*sh(i):24)", "hwid=waterWidth(i)/2")
    replace("eta[k]+=.08*s", "eta[k]+=P.amp*s")
    replace("const TH={width:", "const TH={straight:'Uniform channel reference: ideally no junction reflection.',width:")
    replace("an abrupt wall bounces back almost <span>100 %</span>; a gentle slope slows, steepens and breaks the waves, so little returns", "fixed shoreline; shallow-region damping and numerical effects alter reflection. No physical breaking is simulated")
    replace("const tt=t%1100;", "const tt=t;")
    replace("function reset(){eta.fill", "function waterWidth(i){if(P.sc==='beach')return 88;if(P.sc==='width')return P.w1+(P.w2-P.w1)*sh(i);return P.w1} function reset(){eta.fill")
    replace("function meter(){const m=$('met');", "function meter(){const m=$('met');")
    replace("passed on <span>${(100-rp).toFixed(1)} %</span>", "standing-wave estimate (not independent transmitted power)")
    replace("const ok=P.cw&&tick>=1000;", "const en=window.EB_W();const ok=en.ok;")
    replace("const sw=hi/Math.max(lo,1e-9),g=(sw-1)/(sw+1),rp=g*g*100,G=window.GFc,Cc=G.C,rl=rp>0?-10*Math.log10(rp/100):null,v={};if(ok){v.rp=rp;v.sw=sw;v.rl=rl;v.tr=100-rp;{const b=window.EB_W&&EB_W();if(b&&b.ok)v.tr=b.T*100}}", "const rp=en.R*100,sw=en.swr,G=window.GFc,Cc=G.C,rl=rp>0?-10*Math.log10(rp/100):null,v={};if(ok){v.rp=rp;v.sw=sw;v.rl=rl;v.tr=en.T*100}")
    replace("const ewIo=()=>Math.min(X0+P.L+12,262);", "const ewIo=()=>Math.min((P.prof==='abrupt'?X0:X0+P.L)+12,262);")
    replace("function reset(){eta.fill(0);u.fill(0);v.fill(0);env.fill(0);tick=0}", "function reset(){eta.fill(0);u.fill(0);v.fill(0);env.fill(0);tick=0;if(window.WLW){ewReset();EW.lt=0;if(window.WLW.clearProbes)window.WLW.clearProbes();upd();drawEnv()}}")
    replace("depthWrite:false,side:THREE.DoubleSide,\nvertexShader:", "depthWrite:false,side:THREE.DoubleSide,uniforms:{foamOn:{value:1}},\nvertexShader:")
    replace("fragmentShader:`varying float vW,vD,vR;", "fragmentShader:`uniform float foamOn;varying float vW,vD,vR;")
    replace("float foam=clamp(smoothstep(.4,.8,vR)+shore*.55,0.,1.);", "float foam=foamOn*clamp(smoothstep(.4,.8,vR)+shore*.55,0.,1.);")
    replace("const R=Math.min(1,EW.B2.b/Fm)", "const R=EW.B2.b/Fm")
    replace("return{lab:'W',ok:tick>=need,prog,pulse:!P.cw,R,T,A,S", "return{lab:'W',ok:P.cw&&tick>=need&&Fm>1e-9,prog,pulse:!P.cw,R,T,A,S")
    old="note:TH[P.sc]}};\nrequestAnimationFrame(loop);\n})();"
    replace(old,"note:TH[P.sc]}};\n"+(Path(__file__).parent/'water-v17.js').read_text()+"\nrequestAnimationFrame(loop);\n})();")
    replace("Narrow → wide: like the waveguide width step. An abrupt step is predicted to bounce back <span>11 %</span> of the wave energy", "Narrow → wide: the ideal abrupt long-wave estimate depends on the selected widths; see Field explorer.")
    replace("Deep → shallow: waves slow down (speed = √(g·depth)), like a change of wave impedance. Abrupt prediction: <span>8.5 %</span> bounces back", "Depth transition: waves slow down (speed = √(g·depth)). See Field explorer for the selected depth-ratio prediction.")
    return s

if __name__=='__main__':
    import sys
    src,dst=map(Path,sys.argv[1:]);dst.write_text(water_patch(src.read_text()))
