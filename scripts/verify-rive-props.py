"""Capture native prop states without modifying RML."""
from pathlib import Path
import json, subprocess, runpy
shared=runpy.run_path(str(Path(__file__).with_name('verify-rive-cast.py')))
ROOT,CLI,SRC,OUT,same=(shared[k] for k in ['ROOT','CLI','SRC','OUT','same'])

folder=OUT/'checks/props';folder.mkdir(parents=True,exist_ok=True)
def shot(name):return 'screenshot '+(folder/(name+'.png')).relative_to(ROOT).as_posix()
commands=['artboard Bolt','viewport 320x320','data reducedMotion=true','advance 1',shot('bolt-rest'),
 'advance 120',shot('bolt-reduced'),'data collect=true','advance 1',shot('bolt-collected'),
 'data reset=true','advance 1',shot('bolt-reset'),'data reducedMotion=false','advance 12',shot('bolt-bob'),
 'data collect=true','advance 30',shot('bolt-collect-end'),
 'artboard ChargingDock','viewport 320x320','data reducedMotion=true','data charge=0','advance 1',shot('dock-empty'),
 'data charge=1','advance 1',shot('dock-full'),'advance 120',shot('dock-reduced'),
 'data complete=true','advance 12',shot('dock-reduced-complete'),
 'data reducedMotion=false','data complete=true','advance 10',shot('dock-complete'),'quit']
path=folder/'capture.commands';path.write_text('\n'.join(commands)+'\n',encoding='utf-8')
p=subprocess.run([str(CLI),str(SRC/'props'),f'--commands={path}','--fit=contain'],cwd=ROOT,capture_output=True,text=True,encoding='utf-8')
(folder/'capture.log').write_text(p.stdout+p.stderr,encoding='utf-8')
if p.returncode or '\nerr ' in p.stdout or 'runtime error' in p.stderr.lower():raise RuntimeError(p.stdout+p.stderr)
checks={'bolt_reduced_still':same(folder/'bolt-rest.png',folder/'bolt-reduced.png'),
 'bolt_collect_hides':not same(folder/'bolt-rest.png',folder/'bolt-collected.png'),
 'bolt_reset_restores':same(folder/'bolt-rest.png',folder/'bolt-reset.png'),
 'bolt_bobs':not same(folder/'bolt-rest.png',folder/'bolt-bob.png'),
 'bolt_auto_collect_hides':same(folder/'bolt-collected.png',folder/'bolt-collect-end.png'),
 'dock_charge_changes':not same(folder/'dock-empty.png',folder/'dock-full.png'),
 'dock_reduced_still':same(folder/'dock-full.png',folder/'dock-reduced.png'),
 'dock_reduced_ignores_pulse':same(folder/'dock-full.png',folder/'dock-reduced-complete.png'),
 'dock_complete_pulses':not same(folder/'dock-full.png',folder/'dock-complete.png')}
(OUT/'prop-checks.json').write_text(json.dumps(checks,indent=2)+'\n',encoding='utf-8')
print(json.dumps(checks,indent=2),flush=True)
if not all(checks.values()):raise AssertionError('Native prop check failed')
