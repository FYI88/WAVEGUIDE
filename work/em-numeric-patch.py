# Execute after optimizer-patch.py; embeds private candidate validation UI and logic.
replace('requestAnimationFrame(loop);\n})();\n</script><script>',Path('work/em-numeric-v19.js').read_text()+'\nrequestAnimationFrame(loop);\n})();\n</script><script>')
