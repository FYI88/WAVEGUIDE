# Run after water-patch.py in work/patch.py.
marker='const workbench=document.createElement(\'section\');'
assert marker in s
s=s.replace(marker,Path('work/water-validation-v19.js').read_text()+'\n'+marker,1)
