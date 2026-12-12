from pathlib import Path
from html.parser import HTMLParser
import subprocess
from collections import Counter
class Parser(HTMLParser):
    def __init__(self): super().__init__(); self.s=[]; self.in_script=False; self.ids=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a: self.ids.append(a['id'])
        if tag=='script':
            assert not a.get('src'), 'External script in standalone release'
            self.in_script=True; self.s.append('')
    def handle_endtag(self,tag):
        if tag=='script': self.in_script=False
    def handle_data(self,data):
        if self.in_script: self.s[-1]+=data
p=Parser();p.feed(Path('index.html').read_text())
assert all(v==1 for v in Counter(p.ids).values()), 'Duplicate HTML ID'
for i,s in enumerate(p.s):
    path=Path(f'work/script{i}.js')
    path.write_text(s)
    subprocess.run(['node','--check',str(path)],check=True)
print(f'{len(p.s)} scripts parse; {len(p.ids)} unique literal HTML IDs')
