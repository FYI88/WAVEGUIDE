# Only presentation timing and resolution change; never change numerical time/grid settings.
replace('if(auto)G.th+=dt*.12;','if(auto&&window.WAVEGPerf?.allowsMotion()!==false)G.th+=dt*.12;')
replace('if(auto)G.th+=dt*.1;','if(auto&&window.WAVEGPerf?.allowsMotion()!==false)G.th+=dt*.1;')
i=s.rfind('</script>');assert i!=-1
s=s[:i]+'\n'+Path('work/performance-v19.js').read_text()+'\n'+s[i:]
css='''
#perf19panel[hidden]{display:none!important}#perf19panel{position:fixed;z-index:22000;right:12px;top:65px;width:min(370px,calc(100vw - 24px));max-height:calc(100dvh - 90px);box-sizing:border-box;overflow:auto;padding:16px;border:1px solid #52748c;border-radius:16px;background:#101d2bf4;color:#e3f2ff;box-shadow:0 20px 60px #0009;font:13px system-ui;backdrop-filter:blur(16px)}
#perf19panel header{position:static;inset:auto;z-index:auto;padding:0;margin:0 0 12px;pointer-events:auto;display:flex;align-items:center;justify-content:space-between;gap:12px}#perf19panel header h2{margin:2px 0 0;font-size:21px}#perf19close{flex:0 0 auto;min-width:36px}#perf19panel small{color:#a8c3d7;font-size:10px;letter-spacing:.06em}#perf19panel .perf19grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:8px 0 14px}#perf19panel .perf19grid>div{padding:10px;background:#1b3044;border-radius:8px;min-width:0}#perf19panel b{display:block;font-size:17px;overflow-wrap:anywhere;font-variant-numeric:tabular-nums;margin-top:5px}#perf19panel p{color:#b6cadb;line-height:1.5}#perf19panel label{display:block;margin:10px 0}#perf19panel select{display:block;width:100%;margin-top:6px}#perf19panel button{min-height:32px}#perf19panel button:focus-visible,#perf19open:focus-visible{outline:2px solid #72dfff;outline-offset:2px}
body.waveg-reduced-motion *,body.waveg-reduced-motion *::before,body.waveg-reduced-motion *::after{scroll-behavior:auto!important;animation-duration:.01ms!important;transition-duration:.01ms!important}
@media(max-width:800px){#perf19panel{top:94px;max-height:calc(100dvh - 112px);right:12px}}
'''
s=s.replace('</head>','<style>'+css+'</style></head>',1)
