# Run after the existing patches in namespace containing s (HTML).
from pathlib import Path
comparison_css="""
#v17comparepanel{position:fixed;z-index:20000;inset:0;background:#09121fec;color:#e4f0ff;padding:clamp(14px,3vw,35px);overflow:auto;box-sizing:border-box;overscroll-behavior:contain}
#v17comparepanel[hidden]{display:none}
#v17comparepanel header{display:flex;justify-content:space-between;align-items:flex-start;gap:15px}
#v17comparepanel h2,#v17comparepanel h3{margin:0 0 8px;color:#f2f7ff}
#v17comparepanel p{color:#a9c4dc;line-height:1.5;margin:8px 0}
#v17comparepanel button{padding:9px 12px;color:#e4f0ff;background:#172b40;border:1px solid #45647e;border-radius:8px;cursor:pointer}
#v17comparepanel button[aria-pressed=true]{background:#2a586b}
#v17comparepanel button:disabled{opacity:.5}
#v17comparepanel .lctool{display:flex;gap:7px;flex-wrap:wrap;margin:14px 0}
#lc_status{min-height:2em;color:#f9d387;font-size:13px}
#v17comparepanel .lcgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px}
#v17comparepanel article{border:1px solid #425875;padding:14px;border-radius:12px;background:#132035;font-size:13px;color:#bcd0e4}
#v17comparepanel .lcmetric{display:grid;grid-template-columns:repeat(auto-fit,minmax(88px,1fr));gap:6px;margin:12px 0}
#v17comparepanel .lcmetric div{background:#22344b;border-radius:7px;padding:9px 6px}
#v17comparepanel .lcmetric small{display:block;font-size:10px}
#v17comparepanel .lcmetric b{font-size:16px;color:white}
#v17comparepanel canvas{width:100%;height:auto;display:block;border:1px solid #425875;margin:9px 0}
#v17comparepanel .lccaveat{max-width:960px}
@media(max-width:740px){#v17comparepanel .lcgrid{grid-template-columns:1fr}}
"""
# Expose existing water visual refresh only (no physics change).
anchor='window.WLW={P,run:n=>{for(let q=0;q<n;q++)step()},rebuild:()=>{build();reset()}};'
assert anchor in s
s=s.replace(anchor,anchor+'window.WLW.refreshComparison=()=>{upd();drawEnv()};',1)
# Append to last existing script; keep baseline script indices intact.
i=s.rfind('</script>')
assert i!=-1
s=s[:i]+'\n'+Path('work/comparison-v17.js').read_text()+'\n'+s[i:]
s=s.replace('</body>','<style>'+comparison_css+'</style></body>',1)
