# Run after all existing EM modules, before final HTML write.
replace('requestAnimationFrame(loop);\n})();\n</script><script>',Path('work/fill-v19.js').read_text()+'\nrequestAnimationFrame(loop);\n})();\n</script><script>')
