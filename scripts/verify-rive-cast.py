"""Capture native Rive performances and generate fallback SVGs and delivery manifests.

This script never writes RML. Artwork and controllers are edited directly; the
official Rive SVG importer is used only during initial artwork preparation.
"""
from pathlib import Path
from copy import deepcopy
import concurrent.futures as futures
import csv, json, subprocess, xml.etree.ElementTree as E
from PIL import Image, ImageDraw, ImageFont, ImageChops

ROOT=Path(__file__).resolve().parents[1]
CLI=Path.home()/'.rive/bin/rive.exe'
OUT=ROOT/'output/adventure-cast'
SRC=ROOT/'assets/rive'
EXPRESSIONS=['normal','happy','focused','surprised','sad','wink']
BASE=['tryAgain','cheer','hintWink','greet','reset']
CAST={
 'byte':{'name':'Byte','views':['Front','Side','TopDown'],'sources':['front','side','topdown'],'actions':['hop','collect','bump','splash','edge']},
 'dash':{'name':'Dash','views':['Front','TopDown'],'sources':['front','topdown'],'actions':['hop','collect','bump','edge']},
 'gigi':{'name':'Gigi','views':['Front','Side'],'sources':['front','side'],'actions':['hop','jump','climb','collect','pick','drop','plank','bump','splash','edge']},
 'milo':{'name':'Milo','views':['Front'],'sources':['front'],'actions':['greet','check','add','serve']},
 'fix':{'name':'Fix','views':['Front','Side'],'sources':['front','side'],'actions':['call','place','paint','pack']},
 'nova':{'name':'Nova','views':['Front','Side'],'sources':['front','side'],'actions':['dig','say','nextRound']},
 'pip':{'name':'Pip','views':['Front'],'sources':['front'],'actions':['flap','caught','missed']},
 'customers':{'name':'Customer','views':['Monkey','Rabbit','Bear','Owl','Deer','Elephant'],
              'sources':['monkey','rabbit','bear','owl','deer','elephant'],'actions':['walkIn','wait','happy','sad','leave']},
}
DURATIONS={'hop':.6,'jump':.65,'climb':.9,'collect':.32,'bump':.45,'splash':.55,'edge':.4,'tryAgain':.7,
 'cheer':.95,'hintWink':.3,'reset':0,'pick':.5,'drop':.55,'plank':.7,'greet':.45,'check':.4,'add':.5,
 'serve':.75,'call':.6,'place':.5,'paint':.65,'pack':.7,'dig':.75,'say':.55,'nextRound':.5,'flap':.28,
 'caught':.6,'missed':.65,'walkIn':.65,'wait':0,'happy':.65,'sad':.65,'leave':.65}

def same(a,b):
 return ImageChops.difference(Image.open(a).convert('RGB'),Image.open(b).convert('RGB')).getbbox() is None

def capture_actor(slug,config):
 folder=OUT/'checks'/slug;folder.mkdir(parents=True,exist_ok=True)
 def rel(p):return p.relative_to(ROOT).as_posix()
 commands=[]
 for view in config['views']:
  board=config['name']+view
  commands += [f'artboard {board}','viewport 320x320','data reducedMotion=true','data expression=0','advance 1',f'screenshot {rel(folder/(view+"-normal.png"))}',
               'viewport 64x64',f'screenshot {rel(folder/(view+"-64.png"))}','viewport 320x320']
  for n in range(1,6):commands += [f'data expression={n}',f'screenshot {rel(folder/(view+"-"+EXPRESSIONS[n]+".png"))}']
  commands += ['data expression=0','advance 120',f'screenshot {rel(folder/(view+"-reduced.png"))}',
               'data cheer=true','advance 20',f'screenshot {rel(folder/(view+"-reduced-cheer.png"))}']
 commands += [f'artboard {config["name"]+config["views"][0]}','data reducedMotion=false','data expression=0']
 for action in BASE+config['actions']:
  commands += ['data isMoving=false','data reset=true',f'data {action}=true','advance 10',f'screenshot {rel(folder/(action+".png"))}']
 commands += ['reload',f'artboard {config["name"]+config["views"][0]}','viewport 320x320',
              'data cheer=true','advance 6','data collect=true','advance 1',f'screenshot {rel(folder/"priority-a.png")}',
              'reload',f'artboard {config["name"]+config["views"][0]}','viewport 320x320',
              'data cheer=true','advance 8',f'screenshot {rel(folder/"priority-b.png")}',
              'data isMoving=true','data collect=true','data reset=true','data isMoving=false','data reducedMotion=true','data expression=0','advance 3',f'screenshot {rel(folder/"reset.png")}',
              'advance 120',f'screenshot {rel(folder/"reset-still.png")}',
              'data reducedMotion=false','data isMoving=true','advance 8','data isPaused=true',f'screenshot {rel(folder/"pause-before.png")}',
              'advance 120',f'screenshot {rel(folder/"pause-after.png")}','data isPaused=false','advance 8',f'screenshot {rel(folder/"pause-resumed.png")}',
              'data reset=true',
              'data reducedMotion=false','data playbackRate=2.5','data cheer=true','advance 30',f'screenshot {rel(folder/"fast-complete.png")}',
              f'data-dump {rel(folder/"controller.json")}', 'quit']
 path=folder/'capture.commands';path.write_text('\n'.join(commands)+'\n',encoding='utf-8')
 p=subprocess.run([str(CLI),str(SRC/slug),f'--commands={path}','--fit=contain'],cwd=ROOT,capture_output=True,text=True,encoding='utf-8')
 (folder/'capture.log').write_text(p.stdout+p.stderr,encoding='utf-8')
 if p.returncode or '\nerr ' in p.stdout or 'runtime error' in p.stderr.lower():raise RuntimeError(slug+'\n'+p.stdout+p.stderr)
 checks={}
 for view in config['views']:
  checks[view+'_reduced_still']=same(folder/(view+'-normal.png'),folder/(view+'-reduced.png'))
  checks[view+'_reduced_ignores_cheer']=same(folder/(view+'-normal.png'),folder/(view+'-reduced-cheer.png'))
  checks[view+'_expressions_differ']=not same(folder/(view+'-normal.png'),folder/(view+'-happy.png'))
  checks[view+'_wink_visible']=not same(folder/(view+'-normal.png'),folder/(view+'-wink.png'))
 checks['reset_stays_still']=same(folder/'reset.png',folder/'reset-still.png')
 checks['pause_freezes_pose']=same(folder/'pause-before.png',folder/'pause-after.png')
 checks['resume_advances_pose']=not same(folder/'pause-after.png',folder/'pause-resumed.png')
 checks['collect_cannot_interrupt_cheer']=same(folder/'priority-a.png',folder/'priority-b.png')
 (folder/'results.json').write_text(json.dumps(checks,indent=2)+'\n',encoding='utf-8')
 return slug,checks

def fallback(slug,config):
 ns='{http://www.w3.org/2000/svg}';E.register_namespace('',ns[1:-1])
 out=SRC/slug/'fallback';out.mkdir(exist_ok=True)
 for view,source in zip(config['views'],config['sources']):
  src=SRC/'_shared'/((('customer-'+source) if slug=='customers' else slug+'-'+source)+'.svg')
  original=E.parse(src).getroot()
  for index,name in enumerate(EXPRESSIONS):
   root=deepcopy(original);by_id={x.get('id'):x for x in root.iter() if x.get('id')}
   for hidden in ['eyes-happy','mouth-sad']:
    if hidden in by_id:by_id[hidden].set('visibility','hidden')
   def scale(key,x,y):
    if key in by_id:
     node=by_id[key];node.set('transform',node.get('transform','')+f' scale({x} {y})')
   if index==1:
    if 'eyes-happy' in by_id:
     by_id['eyes-happy'].set('visibility','visible')
     for key in ['left-eye','right-eye']:
      if key in by_id:by_id[key].set('visibility','hidden')
    else:scale('left-eye',1,.45);scale('right-eye',1,.45)
   elif index==2:scale('left-eye',1,.65);scale('right-eye',1,.65)
   elif index==3:scale('left-eye',1.1,1.35);scale('right-eye',1.1,1.35)
   elif index==4:
    if 'mouth' in by_id and 'mouth-sad' in by_id:by_id['mouth'].set('visibility','hidden');by_id['mouth-sad'].set('visibility','visible')
    scale('left-eye',1,.7);scale('right-eye',1,.7)
   elif index==5:scale('right-eye' if 'right-eye' in by_id else 'left-eye',1,.08)
   title=root.find(ns+'title')
   if title is not None:title.text=config['name']+view+' '+name
   E.ElementTree(root).write(out/(config['name']+view+'-'+name+'.svg'),encoding='utf-8',xml_declaration=True)

def manifest(slug,config):
 triggers={k:DURATIONS[k] for k in BASE+config['actions']}
 data={'file':slug+'.riv','editor':slug+'.rev','artboards':[config['name']+v for v in config['views']],
       'stateMachine':config['name']+'State','viewModel':config['name']+'Controller',
       'implementation':'Editable vector hierarchy with shared Luau pose performance; state machine supplies data context.',
       'properties':{'isMoving':False,'isTurning':False,'moveDirection':1,'reducedMotion':False,'isPaused':False,
                     'playbackRate':1,'actionProgress':-1,'expression':0,'checkResult':True,'actionOk':True},
       'triggersSeconds':triggers,'expressions':dict(zip(EXPRESSIONS,range(6))),
       'anchor':'Ground center for top-down; midpoint between feet for front and side; preserve authored SVG viewBox.',
       'bodyTranslation':'Host app owns world position, heading and jump lift.',
       'contractScope':'The compiled shared controller exposes additional generic triggers; use only this character subset.',
       'productionAppIntegrated':False,'includesRiveSplash':True}
 (SRC/slug/(slug+'.manifest.json')).write_text(json.dumps(data,indent=2)+'\n',encoding='utf-8')
 lines=[f'# {config["name"]} Rive Asset Manifest','',f'Runtime `{slug}.riv` · editor `{slug}.rev`','',
        'Artboards: '+', '.join('`'+x+'`' for x in data['artboards'])+'.',
        f'State machine `{data["stateMachine"]}` · View Model `{data["viewModel"]}`.',
        '',data['implementation'],'','## Controls','', '| Property | Default |','| --- | --- |']
 lines += [f'| `{key}` | `{str(value).lower()}` |' for key,value in data['properties'].items()]
 lines += ['', 'Expression values: '+', '.join(f'{n} {v}' for n,v in enumerate(EXPRESSIONS))+'.',
           '', '## Action timings','', '| Trigger | Seconds at normal speed |','| --- | --- |']
 lines += [f'| `{key}` | {value:g} |' for key,value in triggers.items()]
 lines += ['', 'Idle loops with a blink about every four seconds. Walking uses a 0.6 second cycle. Set `playbackRate=2.5` for fast playback. For app-driven hop/jump/climb, set `actionProgress` from 0 to 1; restore -1 for automatic timing.',
           '', 'Set `isMoving=false` before terminal reactions and reset. Reset interrupts immediately. Collect is a short overlay, coalesces closely spaced pickups, and cannot interrupt cheer or collision reactions. Sound and exact values remain in the host app.',
           '', 'Static expression SVGs are in `fallback/`. The original SVGs and editable RML/Luau sources are included. Names and controller fields are stable integration APIs.',
           '', 'The account plan adds a Rive splash screen. These are signed standalone assets; production app wiring and real-device acceptance remain separate.',
           '', 'Use the JSON manifest for exact artboard names and defaults. The shared controller contains extra generic actions; the table above defines this hero’s supported subset.']
 (SRC/slug/(slug+'.manifest.md')).write_text('\n'.join(lines)+'\n',encoding='utf-8')

if __name__=='__main__':
 OUT.mkdir(exist_ok=True)
 results={}
 with futures.ThreadPoolExecutor(max_workers=3) as pool:
  jobs=[pool.submit(capture_actor,k,v) for k,v in CAST.items()]
  for job in futures.as_completed(jobs):
   slug,checks=job.result();results[slug]=checks;print(slug,json.dumps(checks),flush=True)
 for slug,config in CAST.items():fallback(slug,config);manifest(slug,config)
 (OUT/'native-checks.json').write_text(json.dumps(results,indent=2)+'\n',encoding='utf-8')
 failures=[slug+': '+check for slug,checks in results.items() for check,ok in checks.items() if not ok]
 if failures:raise AssertionError('\n'.join(failures))
 print('Native capture checks passed for',len(results),'asset files.',flush=True)
