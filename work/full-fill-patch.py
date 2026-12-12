# Add after homogeneous modal panel; no live FDTD state is mutated.
replace('requestAnimationFrame(loop);\n})();\n</script><script>',Path('work/full-fill-v19.js').read_text()+'\nrequestAnimationFrame(loop);\n})();\n</script><script>')
