# Execute with namespace containing HTML s; insertion is independent of solver/material patches.
from pathlib import Path
reflection_css = """
#v17reflection .r17values{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
#v17reflection .r17values>div{background:rgba(255,255,255,.045);border:1px solid #41536a;border-radius:7px;padding:7px 5px;color:#bac6d8;font-size:10px;line-height:1.2}
#v17reflection .r17values b{display:block;margin-top:5px;font-size:15px;font-variant-numeric:tabular-nums;color:#edf5ff}
#r17status{font-size:10px;line-height:1.4;margin:7px 0;color:#a9b9ce}
#r17canvas{display:block;width:100%;aspect-ratio:560/322;height:auto;border:1px solid #35475e;border-radius:8px}
#v17reflection .r17legend{display:flex;flex-wrap:wrap;gap:5px 10px;font-size:10px;margin:8px 0;color:#d4def1}
#v17reflection .r17legend span:before{content:'';display:inline-block;width:11px;height:3px;border-radius:3px;background:var(--c);vertical-align:middle;margin-right:4px}
#v17reflection details{font-size:11px;line-height:1.5;color:#b1c1d6;margin-top:8px}
#v17reflection summary{cursor:pointer;color:#e0e9f8}
"""
assert '</body>' in s
s=s.replace('</body>', '<style>'+reflection_css+'</style><script>'+Path('work/reflection-v17.js').read_text()+'</script></body>',1)
