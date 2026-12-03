"""Prepare SVG prop variants and native-rendered cast review images; never writes RML."""
from pathlib import Path
from copy import deepcopy
import concurrent.futures as futures
import json, subprocess, xml.etree.ElementTree as E
from PIL import Image,ImageDraw,ImageFont

ROOT=Path(__file__).resolve().parents[1];SRC=ROOT/'assets/rive';OUT=ROOT/'output/adventure-cast'
CLI=Path.home()/'.rive/bin/rive.exe';NS='{http://www.w3.org/2000/svg}'
E.register_namespace('',NS[1:-1])
props=ROOT/'assets/adventure-props'
sheet=E.parse(SRC/'_shared/props.svg').getroot()
for art in sheet.find(NS+'defs'):
 name=art.get('id');root=E.Element(NS+'svg',{'width':'160','height':'160','viewBox':'-80 -80 160 160'})
 E.SubElement(root,NS+'title').text=name;root.append(deepcopy(art))
 E.ElementTree(root).write(props/(name+'.svg'),encoding='utf-8',xml_declaration=True)

def variant(source,name,change):
 root=E.parse(props/(source+'.svg')).getroot();root.find(NS+'title').text=name
 change(root);E.ElementTree(root).write(props/(name+'.svg'),encoding='utf-8',xml_declaration=True)
def fills(root,color):
 group=next(x for x in root.iter() if x.get('id')=='fill')
 for node in group.iter():
  if node.get('fill'):node.set('fill',color)
for name,color in {'Red':'#ef5350','Blue':'#3d7fd6','Yellow':'#f6c445','Green':'#3fae55'}.items():
 variant('PaintCan','Paint'+name,lambda root,color=color:fills(root,color))
for name in ['ToyBody','Wheel','Wing','Gear','Light']:
 root=E.parse(props/'PartsBin.svg').getroot();root.find(NS+'title').text='PartsBin'+name
 group=E.SubElement(root,NS+'g',{'transform':'translate(0 -31) scale(.42)'})
 part=E.parse(props/(name+'.svg')).getroot()
 for child in list(part):
  if child.tag!=NS+'title':
   node=deepcopy(child)
   for n in node.iter():
    if n.get('id'):n.set('id','bin-'+n.get('id'))
   group.append(node)
 E.ElementTree(root).write(props/('PartsBin'+name+'.svg'),encoding='utf-8',xml_declaration=True)
def empty_dock(root):
 for node in root.iter():
  if (node.get('id') or '').startswith('charge'):node.set('visibility','hidden')
variant('ChargingDock','DockUncharged',empty_dock)
variant('ChargingDock','DockReady',lambda root:None)
def acorn_basket(root):
 fill=next(x for x in root.iter() if x.get('id')=='fill');fill.clear();fill.set('id','fill')
 acorn=E.parse(props/'Acorn.svg').getroot()
 for x in [-17,8,28]:
  g=E.SubElement(fill,NS+'g',{'transform':f'translate({x} -19) scale(.4)'})
  for node in list(acorn):
   if node.tag!=NS+'title':
    n=deepcopy(node)
    for part in n.iter():
     if part.get('id'):part.attrib.pop('id')
    g.append(n)
variant('Basket','AcornBasket',acorn_basket)

font=ImageFont.truetype(str(ROOT/'public/fonts/Nunito-SemiBold.ttf'),24)
small=ImageFont.truetype(str(ROOT/'public/fonts/Nunito-SemiBold.ttf'),16)
actors=['byte','dash','gigi','milo','fix','nova','pip']
names=['Byte','Dash','Gigi','Milo','Fix','Nova','Pip']
palette={'byte':['#ffffff','#6d4aff','#5fe3d0','#f26b5e','#f6c445'],
 'dash':['#fff4df','#f4dfbd','#0f9f8f','#f0afbd'], 'gigi':['#69c653','#c9ef8b','#6d4aff'],
 'milo':['#a96b3e','#edc69c','#6d4aff'], 'fix':['#ec8236','#fff4df','#0f9f8f'],
 'nova':['#b66137','#f5d5a6','#0f9f8f'], 'pip':['#0f9f8f','#f26b5e','#f6c445']}
lineup=Image.new('RGB',(1120,740),'#1d1d1d');d=ImageDraw.Draw(lineup)
for i,(slug,name) in enumerate(zip(actors,names)):
 x=(i%4)*280;y=(i//4)*370;im=Image.open(OUT/'checks'/slug/'Front-normal.png').convert('RGB');im=im.resize((280,280))
 lineup.paste(im,(x,y));d.text((x+18,y+280),name,font=font,fill='#fff4df')
 for j,color in enumerate(palette[slug]):d.rounded_rectangle((x+18+j*29,y+321,x+40+j*29,y+343),radius=5,fill=color)
d.text((860,490),'Adventure cast',font=font,fill='#fff4df');d.text((860,528),'Editable flat vectors',font=small,fill='#d6ccfa');d.text((860,552),'First production pass',font=small,fill='#d6ccfa')
lineup.save(OUT/'cast-lineup.png')
customers=Image.new('RGB',(840,740),'#1d1d1d');d=ImageDraw.Draw(customers)
for i,name in enumerate(['Monkey','Rabbit','Bear','Owl','Deer','Elephant']):
 x=(i%3)*280;y=(i//3)*370;im=Image.open(OUT/'checks/customers'/(name+'-normal.png')).convert('RGB').resize((280,280));customers.paste(im,(x,y));d.text((x+18,y+296),name,font=font,fill='#fff4df')
customers.save(OUT/'customer-lineup.png')

samples={'byte':('ByteSide','hop'),'dash':('DashTopDown','hop'),'gigi':('GigiSide','climb'),
 'milo':('MiloFront','serve'),'fix':('FixSide','paint'),'nova':('NovaSide','dig'),'pip':('PipFront','flap')}
def capture(slug):
 board,action=samples[slug];folder=OUT/'motion'/slug;folder.mkdir(parents=True,exist_ok=True)
 commands=[f'artboard {board}','viewport 280x280','data expression=0',f'data {action}=true']
 for i in range(24):commands += ['advance 3',f'screenshot {(folder/f"{i:02}.png").relative_to(ROOT).as_posix()}']
 commands += ['quit'];cmd=folder/'motion.commands';cmd.write_text('\n'.join(commands)+'\n',encoding='utf-8')
 p=subprocess.run([str(CLI),str(SRC/slug),f'--commands={cmd}','--fit=contain'],cwd=ROOT,capture_output=True,text=True,encoding='utf-8')
 (folder/'capture.log').write_text(p.stdout+p.stderr,encoding='utf-8')
 if p.returncode or '\nerr ' in p.stdout:raise RuntimeError(p.stdout+p.stderr)
 return slug
with futures.ThreadPoolExecutor(max_workers=3) as pool:list(pool.map(capture,actors))
frames=[]
for frame in range(24):
 page=Image.new('RGB',(1120,660),'#1d1d1d');draw=ImageDraw.Draw(page)
 for i,(slug,name) in enumerate(zip(actors,names)):
  x=(i%4)*280;y=(i//4)*330;im=Image.open(OUT/'motion'/slug/f'{frame:02}.png').convert('RGB');page.paste(im,(x,y))
  draw.text((x+16,y+278),name+'  '+samples[slug][1],font=small,fill='#fff4df')
 draw.text((858,470),'Native Rive renders',font=small,fill='#d6ccfa')
 frames.append(page)
frames[0].save(OUT/'cast-motion.gif',save_all=True,append_images=frames[1:],duration=50,loop=0,optimize=False,disposal=2)
print('Prepared cast/customer lineups, native motion GIF, and',len(list(props.glob('*.svg'))),'standalone props.')
