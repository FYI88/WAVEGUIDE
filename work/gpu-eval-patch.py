# Opt-in isolated GPU numerical equivalence, appended to diagnostics script.
i=s.rfind('</script>');assert i!=-1
s=s[:i]+'\n'+Path('work/gpu-eval-v20.js').read_text()+'\n'+s[i:]
