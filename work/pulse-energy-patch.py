from pathlib import Path
def pulse_energy_patch(s):
    def replace(a,b):
        nonlocal s
        assert a in s,a
        s=s.replace(a,b,1)
    anchor='// V17: scientific controls and field views inside the existing solver closure.'
    replace(anchor,(Path(__file__).parent/'pulse-energy-v19.js').read_text()+'\n'+anchor)
    replace('Pulse coefficients withheld pending integrated-arrival validation.','Pulse budget integrates fixed port flux from reset through a quiet-tail window; coefficients are displayed only when arrival, settling and closure checks pass. Multiple crossings and downstream returns can affect these estimates.')
    replace("' | Numerical CW port R: '","' | '+(P.cw?'Numerical CW port':'Integrated pulse budget')+' R: '")
    replace("'not settled / unavailable'","(eb.status||'not settled / unavailable')")
    # Prevent interpreting pulse energy as CW return loss/SWR in the legacy dashboard.
    replace('const ok=en.ok;let hi','const ok=en.ok&&P.cw;let hi')
    return s
if __name__=='__main__':
    import sys
    src,dst=map(Path,sys.argv[1:]);dst.write_text(pulse_energy_patch(src.read_text()))
