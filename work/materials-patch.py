# Run with exec(Path('work/materials-patch.py').read_text()) after v16 patches,
# before writing the final HTML. Uses patch.py's replace helper.
replace("b.position.set((x0+x1)/2,0,0);tube.add(b)", "b.name='v17-dielectric';b.position.set((x0+x1)/2,0,0);tube.add(b)")
# Existing controls should not silently coerce the fine values exposed by the materials lab.
replace('id="o_er" type="range" min="1.2" max="6" step=".1"', 'id="o_er" type="range" min="1.2" max="6" step=".01"')
replace('id="o_sg" type="range" min="0" max=".15" step=".005"', 'id="o_sg" type="range" min="0" max=".15" step="any"')
replace('requestAnimationFrame(loop);\n})();\n</script><script>',Path('work/materials-v17.js').read_text()+'\nrequestAnimationFrame(loop);\n})();\n</script><script>')
