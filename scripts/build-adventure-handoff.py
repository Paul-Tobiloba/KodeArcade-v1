"""Build game-view sheets and a short Word delivery guide. Never writes RML."""
from pathlib import Path
import json, runpy
from PIL import Image,ImageDraw,ImageFont
from docx import Document
from docx.shared import Inches,Pt,RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT,WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'output/adventure-cast'
CAST=runpy.run_path(str(Path(__file__).with_name('verify-rive-cast.py')))['CAST']
font=ImageFont.truetype(str(ROOT/'public/fonts/Nunito-SemiBold.ttf'),32)
small=ImageFont.truetype(str(ROOT/'public/fonts/Nunito-SemiBold.ttf'),20)
sheetdir=OUT/'model-sheets';sheetdir.mkdir(exist_ok=True)
for slug,c in CAST.items():
 if slug=='customers':continue
 page=Image.new('RGB',(1120,790),'#1d1d1d');d=ImageDraw.Draw(page)
 d.text((32,22),c['name']+' game views and expressions',font=font,fill='#fff4df')
 d.text((32,70),'KodeArcade Adventure   /   editable flat vector first pass',font=small,fill='#d6ccfa')
 for n,view in enumerate(c['views']):
  pic=Image.open(OUT/'checks'/slug/(view+'-normal.png')).convert('RGB')
  page.paste(pic,(24+n*350,110));d.text((42+n*350,430),view,font=small,fill='#fff4df')
 for n,expression in enumerate(['normal','happy','focused','surprised','sad','wink']):
  pic=Image.open(OUT/'checks'/slug/('Front-'+expression+'.png')).convert('RGB').resize((176,176))
  page.paste(pic,(24+n*180,492));d.text((32+n*180,676),expression,font=small,fill='#fff4df')
 d.text((32,742),'Game views supplied; full back-view turnaround is outside this pack.',font=small,fill='#d6ccfa')
 page.save(sheetdir/(slug+'-model.png'))

doc=Document();sec=doc.sections[0]
sec.page_width=Inches(8.27);sec.page_height=Inches(11.69)
sec.top_margin=Inches(.65);sec.bottom_margin=Inches(.65);sec.left_margin=Inches(.7);sec.right_margin=Inches(.7)
for name in ['Normal','Title','Subtitle','Heading 1','Heading 2']:
 s=doc.styles[name];s.font.name='Calibri';s.font.color.rgb=RGBColor(0,0,0)
 s.font.italic=False
 s.paragraph_format.space_after=Pt(7)
 for node in list(s.element.iter(qn('w:pBdr')))+list(s.element.iter(qn('w:spacing'))):
  if node.tag==qn('w:pBdr') or node.getparent().tag==qn('w:rPr'):node.getparent().remove(node)
doc.styles['Normal'].font.size=Pt(11)
doc.styles['Normal'].paragraph_format.line_spacing=1.05
doc.styles['Title'].font.size=Pt(28)
doc.styles['Subtitle'].font.size=Pt(12)
doc.styles['Heading 1'].font.size=Pt(19)
doc.styles['Heading 2'].font.size=Pt(13)
doc.core_properties.title='KodeArcade Adventure asset handoff'
doc.core_properties.author='KodeArcade'
doc.core_properties.subject='Native Rive cast and asset integration guide'

def para(text):doc.add_paragraph(text)
def heading(text):doc.add_heading(text,1)
def table(headers,rows,widths):
 t=doc.add_table(rows=1,cols=len(headers));t.alignment=WD_TABLE_ALIGNMENT.CENTER;t.autofit=False
 for c,w in zip(t.columns,widths):c.width=Inches(w)
 for c,text in zip(t.rows[0].cells,headers):c.text=text
 header=OxmlElement('w:tblHeader');t.rows[0]._tr.get_or_add_trPr().append(header)
 for row in rows:
  for c,text in zip(t.add_row().cells,row):c.text=str(text)
 for ri,row in enumerate(t.rows):
  for c,w in zip(row.cells,widths):
   c.width=Inches(w);c.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER
   pr=c._tc.get_or_add_tcPr();borders=OxmlElement('w:tcBorders')
   for edge in ['top','left','bottom','right']:
    e=OxmlElement('w:'+edge);e.set(qn('w:val'),'single');e.set(qn('w:sz'),'4');e.set(qn('w:color'),'D9D9D9');borders.append(e)
   pr.append(borders);shade=OxmlElement('w:shd');shade.set(qn('w:fill'),'24324A' if ri==0 else ('F2F5F8' if ri%2==0 else 'FFFFFF'));pr.append(shade)
   margins=OxmlElement('w:tcMar')
   for edge in ['top','left','bottom','right']:
    e=OxmlElement('w:'+edge);e.set(qn('w:w'),'90');e.set(qn('w:type'),'dxa');margins.append(e)
   pr.append(margins)
   for p in c.paragraphs:
    p.paragraph_format.space_after=Pt(2);p.paragraph_format.line_spacing=1.02
    for r in p.runs:
     r.font.size=Pt(10)
     if ri==0:r.font.bold=True;r.font.color.rgb=RGBColor(255,255,255)
 doc.add_paragraph().paragraph_format.space_after=Pt(0)

doc.add_paragraph('KodeArcade Adventure asset handoff','Title')
doc.add_paragraph('Rive cast and supporting props   |   2 December 2026','Subtitle')
para('The seven heroes, six smoothie customers, bolt and charging dock are built as editable native Rive assets. This guide helps an animator inspect the source and a developer connect the game events. The production web app has not been wired to this pack.')
doc.add_picture(str(OUT/'cast-lineup.png'),width=Inches(6.7))
para('Nine signed runtime files and nine editable exports accompany 21 artboards, 114 static expression fallbacks and 52 SVG props. The flat model-sheet style uses rounded navy outlines and gentle reactions; Byte remains mouthless.')
para('The current Rive account plan adds a splash screen to all runtime exports. No plan upgrade or public web publication was made.')

doc.add_page_break();heading('Files and editable structure')
table(['File','Artboards'],[
 ['byte.riv','ByteFront, ByteSide, ByteTopDown'],['dash.riv','DashFront, DashTopDown'],
 ['gigi.riv','GigiFront, GigiSide'],['milo.riv','MiloFront'],['fix.riv','FixFront, FixSide'],
 ['nova.riv','NovaFront, NovaSide'],['pip.riv','PipFront'],
 ['customers.riv','CustomerMonkey, CustomerRabbit, CustomerBear, CustomerOwl, CustomerDeer, CustomerElephant'],
 ['props.riv','Bolt, ChargingDock']],[1.4,5.3])
para('Use runtime/*.riv in a Rive runtime that supports signed scripts and View Model data binding. Open runtime/*.rev in Rive for editing. Source projects include editable RML geometry, controllers and Luau scripts. Each character folder has a manifest and expression fallback SVGs.')
para('The new performances use shared Luau pose scripts. They are not individual keyframed timeline clips. Keep semantic node names stable, and synchronize shared script copies before exporting. The earlier robot-city Byte timeline prototype remains separate and uses a different adapter contract.')
heading('Bind the controls')
para('Create a separate default View Model instance for each displayed character and bind it to the selected artboard and its named state machine. Use View Model properties, rather than legacy state machine inputs. Exact names and supported trigger subsets are in each JSON manifest.')
table(['Control','Purpose'],[
 ['isMoving / isTurning','Walk or turn attitude while the host moves the character'],
 ['playbackRate / actionProgress','1 normal, 2.5 fast; progress -1 automatic or 0 to 1 for hop/jump/climb'],
 ['expression','0 normal, 1 happy, 2 focused, 3 surprised, 4 sad, 5 wink'],
 ['checkResult / actionOk','Set before check or outcome actions'],
 ['reducedMotion / isPaused','Static expression or frozen pose']],[2.35,4.35])

doc.add_page_break();heading('Connect the game events')
para('The app owns world position, heading, jump lift, collision coordinates, item removal, values, counts, scoring, speech and audio. Rive performs the local poses. Preserve artboard bounds and the authored ground or foot anchor.')
table(['Event family','Animation response'],[
 ['Byte and Dash movement','Walk or hop during host travel; collect at pickup time; bump, splash or edge at the end'],
 ['Gigi traversal','Walk, jump or climb; pick, drop and plank for workshop actions; fall maps to splash'],
 ['Milo stand','Arrive greets customer; check uses checkResult; add moves fruit; serve uses actionOk and customer happy or sad'],
 ['Fix factory','Call, place, paint and pack; app composes exact parts and color; set actionOk before pack'],
 ['Nova grove','Round maps to nextRound; dig after reaching hollow; say uses actionOk and DOM speech for the value'],
 ['Pip game','Flap once for a frame event with a key; app renders the game objects'],
 ['Pip tests','Mutant accepted as caught when real=false and ok=true; missed when ok=false. A passing real function gets normal or happy validation'],
 ['Result and hints','Cheer once for a win; tryAgain after collision finishes; hintWink while idle; reset for a fresh run']],[1.5,5.2])
para('Idle breathes and blinks; walk uses a 0.6-second cycle. Common reactions are greet 0.45 s, hintWink 0.3 s, tryAgain 0.7 s and cheer 0.95 s. Character-specific timings are in the manifests. Completion callbacks are scheduled by the host; the assets do not emit action-complete events.')
para('Reset interrupts immediately. Cheer takes priority over collisions; collisions take priority over ordinary gestures. Collect is a brief reach overlay and cannot interrupt cheer or a collision. Set isMoving=false before terminal reactions, and cancel old run callbacks before restarting.')
para('For reduced motion, keep the static expression and use accessible app feedback. Pause the actual runtime loop when offscreen, and dispose instances and event subscriptions when a level closes.')

doc.add_page_break();heading('Props and release handoff')
para('The native Bolt idles, shrinks during a 0.32-second collection and stays hidden until reset. ChargingDock uses normalized charge from 0 to 1 for five lights; complete pulses for 0.5 seconds. The host resets charge explicitly and displays exact requirements in text.')
para('The SVG library covers travel items, smoothie ingredients, toy parts and paint variants, grove treasures, and arcade objects. The optional props-motion.mjs adapter works on a mounted inline SVG. It receives elapsed time and state from the host and does not run its own game loop. props/README.md lists all 52 files and options.')
heading('What to keep from the app')
para('The pack supports the nine built worlds: Little Robot City Hops, Compass Canyon, Looping Jungle Jr, Robot City, Looping Jungle, Decision Jungle, Function Factory, Treasure Grove and Game Lab. Current TSX scenery and painted world atlases remain the background sources. Full background paintings, optional future shop characters and complete back-view turnarounds are separate art work.')
heading('Checks completed')
para('Native captures cover all 19 character views, six expressions, 64px readability, supported action samples, reduced motion, reset, collection priority, pause and resume. Native prop checks cover collection, restoration, charge, completion and reduced motion. All nine runtime files are below 300 KB; exact sizes and SHA-256 hashes are in runtime-manifest.json.')
para('The standalone finish review has no blocking findings. Production app integration, browser runtime compatibility and target-device performance still need acceptance after wiring. The SVG prop adapter was reviewed as source; it has not been exercised in the production browser app.')
heading('Read the full specification')
para('handoff/ADVENTURE_ASSET_DELIVERY.md contains the exact event table, file inventory, priorities, timing, ownership rules and release limits. source/<character>/*.manifest.json gives the public API for each character. previews/ includes motion, lineups and seven game-view model sheets. verification/ contains the recorded native evidence.')
para('For local CLI preview, open a source project directory and run rive . when ready to inspect it. Re-export edited scripts with the authorized Rive account so the runtime files remain signed.')

for node in list(doc.element.iter(qn('w:pBdr'))):node.getparent().remove(node)
target=OUT/'KodeArcade Adventure Asset Handoff.docx';doc.save(target)
print(target,flush=True)
