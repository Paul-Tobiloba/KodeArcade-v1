"""Assemble a reviewable, account-log-free asset handoff and verify its inventory."""
from pathlib import Path
import hashlib,json,zipfile,xml.etree.ElementTree as E
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'output/adventure-cast'
SLUGS=['byte','dash','gigi','milo','fix','nova','pip','customers','props']
files={}
def add(path,name):
 path=Path(path)
 if name in files:raise AssertionError('Duplicate package name '+name)
 files[name]=path.read_bytes()
def tree(path,dest,allowed):
 for p in sorted(path.rglob('*')):
  relative=p.relative_to(path)
  if p.is_file() and 'build' not in relative.parts and p.suffix in allowed:add(p,dest+'/'+relative.as_posix())
for slug in SLUGS:
 for ext in ['.riv','.rev']:add(OUT/'runtime'/(slug+ext),'runtime/'+slug+ext)
 tree(ROOT/'assets/rive'/slug,'source/'+slug,{'.rml','.luau','.yaml','.md','.json','.svg'})
tree(ROOT/'assets/rive/_shared','source/_shared',{'.svg','.luau'})
add(ROOT/'assets/rive/README.md','source/README.md')
tree(ROOT/'assets/adventure-props','props',{'.svg','.mjs','.md'})
for name in ['cast-lineup.png','customer-lineup.png','cast-motion.gif']:add(OUT/name,'previews/'+name)
tree(OUT/'model-sheets','previews/model-sheets',{'.png'})
tree(OUT/'checks','verification/native',{'.png','.json','.commands'})
for name in ['native-checks.json','prop-checks.json','export-checks.json']:add(OUT/name,'verification/'+name)
add(OUT/'fallback-review.png','verification/fallback-review.png')
for slug in SLUGS:add(OUT/(slug+'-inspect.json'),'verification/inspection/'+slug+'.json')
for name in ['ADVENTURE_ASSET_DELIVERY.md','ADVENTURE_ASSET_DESIGN.md','ADVENTURE_RIVE_ANIMATION_PLAN.md']:add(ROOT/'docs'/name,'handoff/'+name)
add(OUT/'KodeArcade Adventure Asset Handoff.docx','handoff/KodeArcade Adventure Asset Handoff.docx')
add(OUT/'runtime-manifest.json','runtime-manifest.json')
for name in ['verify-rive-cast.py','verify-rive-props.py','verify-rive-exports.py','prepare-rive-review.py','export-rive-cast.py','build-adventure-handoff.py','package-adventure-assets.py']:
 add(ROOT/'scripts'/name,'repository-helpers/'+name)
add(ROOT/'scripts/render-adventure-fallbacks.cjs','repository-helpers/render-adventure-fallbacks.cjs')
files['verification/finish-review.md']=b'''# Standalone asset finish review

Disposition: ship for standalone asset handoff. No blocking findings remain.

Evidence: reviewed the hero/customer lineups, all 19 character views at 64px,
side/top-down views, hero cheer/try-again and sample wink/reset poses. Native
capture assertions pass for expressions, reduced motion, reset, collection
priority, actual pause and resume. Bolt collect/reset/bob and ChargingDock
empty/full/complete/reduced states were captured and reviewed. All nine prop
assertions pass. All nine editable exports reopened and compiled, preserving
21 artboards. All 114 fallback SVGs rasterized successfully and were inspected.

Material findings: none outstanding. Earlier missing prop captures and mislabeled
pause evidence were corrected with actual native captures and assertions.

Limits: this is standalone asset acceptance. Production app integration, runtime
version compatibility, audio and target-device performance are pending. The
SVG prop adapter was reviewed as source, not tested in the production app.
Current account exports add a Rive splash screen.

Documentation: scoped design notes preserve the existing global product system.
The short Word guide was exported through Microsoft Word and all four pages
were visually checked. The packaged LibreOffice renderer was unavailable.
'''
files['README.md']=b'''# KodeArcade Adventure asset handoff

Start with handoff/KodeArcade Adventure Asset Handoff.docx or the full
handoff/ADVENTURE_ASSET_DELIVERY.md specification.

runtime/ contains nine signed .riv files and nine editable .rev exports.
source/ contains editable native RML, View Models, Luau scripts and fallbacks.
previews/ contains native motion and model-sheet samples. props/ contains 52
standalone SVGs plus an optional inline-SVG motion adapter.

These performances are script-driven poses rather than keyframed timeline clips.
All runtime exports carry the current Rive plan's splash screen. Production web
integration remains pending. Full painted background replacements and optional
future-world characters are separate scope; the current app scenery is retained.

Open a .rev in Rive for editing. A runtime with signed-script and View Model
support is required. For local CLI preview, enter a source project and run rive .
The supplied source was built with Rive CLI 1.12.0. The earlier robot-city Byte
timeline prototype is separate from this extended cast contract.

repository-helpers/ are regeneration references for the original KodeArcade
repository layout, not standalone installers. Their imports use the repository's
bundled runtime, fonts and paths. They never generate hand-authored RML.
The official Rive importer alone writes the isolated editor round-trip QA copy.

The design note's global DESIGN.md reference refers to the original repository.
No account/build logs, private app data, or login credentials are included.
File integrity is recorded in package-manifest.json.
'''

assert sum(n.startswith('runtime/') and n.endswith('.riv') for n in files)==9
assert sum(n.startswith('runtime/') and n.endswith('.rev') for n in files)==9
assert sum('/fallback/' in n and n.endswith('.svg') for n in files)==114
assert sum(n.startswith('props/') and n.endswith('.svg') for n in files)==52
assert sum(n.startswith('previews/model-sheets/') for n in files)==7
for name,data in files.items():
 if name.startswith('runtime/') and name.endswith('.riv'):assert len(data)<300000
 if name.endswith('.svg'):E.fromstring(data)
for name in ['native-checks.json','prop-checks.json']:
 result=json.loads((OUT/name).read_text())
 assert all(all(v.values()) if isinstance(v,dict) else v for v in result.values())
inventory={'runtimeFiles':9,'editorFiles':9,'artboards':21,'heroes':7,'customerAnimals':6,'fallbackSVGs':114,'propSVGs':52,'includesRiveSplash':True,'productionAppIntegrated':False,
 'files':[{'path':name,'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest()} for name,data in sorted(files.items())]}
files['package-manifest.json']=(json.dumps(inventory,indent=2)+'\n').encode()
target=ROOT/'output/KodeArcade-adventure-assets-handoff.zip'
with zipfile.ZipFile(target,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
 for name,data in sorted(files.items()):z.writestr(name,data)
with zipfile.ZipFile(target) as z:
 assert z.testzip() is None
 for entry in inventory['files']:assert hashlib.sha256(z.read(entry['path'])).hexdigest()==entry['sha256']
report={'zip':target.name,'bytes':target.stat().st_size,'entries':len(files),'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'inventoryChecks':'passed','crcCheck':'passed','fileHashes':'passed'}
(OUT/'package-checks.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2),flush=True)
