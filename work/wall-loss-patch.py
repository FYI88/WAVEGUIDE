# Apply after materials module; existing solver remains PEC.
replace(" copper:{n:'Cuivre brossé'", " darkcopper:{n:'Cuivre brun foncé',t:()=>brushed({seed:37,base:'#78513d',rough:.38,blot:16,blotAmt:.24,n:2900,grain:.9,nStr:1.4}),m:.95,e:1.15,ns:.32},\n copper:{n:'Cuivre brossé'")
replace('requestAnimationFrame(loop);\n})();\n</script><script>','\n'.join(Path('work',m).read_text() for m in ('wall-loss-v19.js','taper-loss-v20.js','taper-loss-ui-v20.js'))+'\nrequestAnimationFrame(loop);\n})();\n</script><script>')
