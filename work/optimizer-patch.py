# Run after all earlier EM modules, before final output; uses the original patch helper.
replace('requestAnimationFrame(loop);\n})();\n</script><script>',Path('work/optimizer-v18.js').read_text()+'\nrequestAnimationFrame(loop);\n})();\n</script><script>')
