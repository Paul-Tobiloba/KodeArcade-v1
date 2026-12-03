"""Export the current signed Rive cast to web-ready and editable project folders.

With --from-web, the official Rive CLI imports isolated snapshots of the linked
editor files. This helper never generates or changes hand-authored RML.
"""
from pathlib import Path
from datetime import datetime, timezone
import argparse,concurrent.futures,hashlib,json,re,shutil,subprocess,zipfile

ROOT=Path(__file__).resolve().parents[1]
CLI=Path.home()/'.rive/bin/rive.exe'
SLUGS=['byte','dash','gigi','milo','fix','nova','pip','customers','props']

def package_exports():
 public=ROOT/'public/rive/adventure';editable=ROOT/'assets/rive/exports';props=ROOT/'public/images/adventure-props'
 runtime_manifest=json.loads((public/'manifest.json').read_text(encoding='utf-8'))
 editor_manifest=json.loads((editable/'manifest.json').read_text(encoding='utf-8'))
 for folder,rows in [(public,runtime_manifest['runtimeFiles']),(editable,editor_manifest['files'])]:
  assert len(rows)==9
  for row in rows:
   data=(folder/row['file']).read_bytes()
   assert len(data)==row['bytes'] and hashlib.sha256(data).hexdigest()==row['sha256']
 assert len(list((public/'fallback').rglob('*.svg')))==114
 assert len(list(props.glob('*.svg')))==52
 target=editable/'adventure-project-assets.zip'
 with zipfile.ZipFile(target,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as archive:
  for folder,prefix in [(public,'public/rive/adventure'),(props,'public/images/adventure-props')]:
   for path in sorted(folder.rglob('*')):
    if path.is_file():archive.write(path,prefix+'/'+path.relative_to(folder).as_posix())
  for path in sorted(editable.iterdir()):
   if path.suffix=='.rev' or path.name in ['manifest.json','README.md']:archive.write(path,'editable/'+path.name)
  for path in sorted((ROOT/'examples/rive').glob('*.tsx')):archive.write(path,'examples/rive/'+path.name)
  archive.write(ROOT/'docs/USING_RIVE_ASSETS.md','USING_RIVE_ASSETS.md')
 with zipfile.ZipFile(target) as archive:assert archive.testzip() is None
 report={'runtimeFiles':9,'editorFiles':9,'artboards':sum(len(r['artboards']) for r in runtime_manifest['runtimeFiles']),
  'fallbackSVGs':114,'propSVGs':52,'allHashesMatch':True,'archiveCRC':'passed','archiveBytes':target.stat().st_size,
  'archiveSHA256':hashlib.sha256(target.read_bytes()).hexdigest()}
 (editable/'export-checks.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')
 print(json.dumps(report,indent=2),flush=True)

def main():
 parser=argparse.ArgumentParser();parser.add_argument('--from-web',action='store_true');parser.add_argument('--package-only',action='store_true');args=parser.parse_args()
 if args.package_only:
  package_exports();return
 stamp=datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ')
 stage=ROOT.parent/'.build/rive-project-exports'/stamp;stage.mkdir(parents=True)
 def run(command,log):
  p=subprocess.run([str(CLI),*map(str,command)],cwd=ROOT,capture_output=True,text=True,encoding='utf-8')
  log.write_text(p.stdout+p.stderr,encoding='utf-8')
  if p.returncode:raise RuntimeError(str(log)+' reports a failed Rive command')
  return p.stdout
 def export(slug):
  source=ROOT/'assets/rive'/slug
  config=(source/'rive.yaml').read_text(encoding='utf-8')
  match=re.search(r'fileId:\s*(\d+)',config)
  file_id=int(match.group(1)) if match else None
  project=source
  if args.from_web:
   if not file_id:raise RuntimeError(slug+' is not linked to an editor file')
   project=stage/'source'/slug
   run(['create',project,'--from-remote-file='+str(file_id)],stage/(slug+'-import.log'))
  publish=stage/'published'/slug;editor=stage/'editable'/(slug+'.rev');editor.parent.mkdir(exist_ok=True)
  run([project,'--publish','--output-dir='+str(publish),'--rev='+str(editor),'--format=json'],stage/(slug+'-export.log'))
  candidates=list(publish.glob('*.riv'))
  if len(candidates)!=1:raise RuntimeError(slug+' did not produce exactly one runtime file')
  runtime=candidates[0]
  if runtime.stat().st_size>=300000:raise RuntimeError(slug+' exceeds the 300 KB runtime budget')
  if runtime.read_bytes()[:4]!=b'RIVE':raise RuntimeError(slug+' runtime header is invalid')
  inspected=json.loads(run(['inspect',project,'--summary','--json'],stage/(slug+'-inspect.json')))
  if inspected.get('problems'):raise RuntimeError(slug+' has native inspection problems')
  manifest=json.loads((source/(slug+'.manifest.json')).read_text(encoding='utf-8'))
  expected=[a['name'] if isinstance(a,dict) else a for a in manifest['artboards']]
  artboards=[a['name'] for a in inspected['artboards']]
  if sorted(expected)!=sorted(artboards):raise RuntimeError(slug+' editor artboards differ from its integration manifest')
  print(slug+': signed export and native inspection passed',flush=True)
  return {'slug':slug,'runtime':runtime,'editor':editor,'manifest':manifest,'artboards':artboards,'fileId':file_id}
 with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:rows=list(pool.map(export,SLUGS))
 public=ROOT/'public/rive/adventure';editable=ROOT/'assets/rive/exports'
 public.mkdir(parents=True,exist_ok=True);editable.mkdir(parents=True,exist_ok=True)
 inventory=[]
 for row in rows:
  slug=row['slug'];target=public/(slug+'.riv');shutil.copy2(row['runtime'],target)
  shutil.copy2(row['editor'],editable/(slug+'.rev'))
  (public/(slug+'.manifest.json')).write_text(json.dumps(row['manifest'],indent=2)+'\n',encoding='utf-8')
  fallbacks=ROOT/'assets/rive'/slug/'fallback'
  if fallbacks.exists():shutil.copytree(fallbacks,public/'fallback'/slug,dirs_exist_ok=True)
  inventory.append({'file':slug+'.riv','url':'/rive/adventure/'+slug+'.riv','bytes':target.stat().st_size,
   'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'artboards':row['artboards']})
 props=ROOT/'public/images/adventure-props';props.mkdir(parents=True,exist_ok=True)
 for p in (ROOT/'assets/adventure-props').iterdir():
  if p.suffix in ['.svg','.mjs']:shutil.copy2(p,props/p.name)
 result={'exportedUTC':datetime.now(timezone.utc).isoformat(),'source':'web-editor' if args.from_web else 'local-source',
  'includesRiveSplash':True,'runtimeFiles':inventory,'fallbackSVGs':len(list((public/'fallback').rglob('*.svg'))),
  'propSVGs':len(list(props.glob('*.svg'))),'productionAppIntegrated':False}
 (public/'manifest.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf-8')
 (editable/'manifest.json').write_text(json.dumps({'exportedUTC':result['exportedUTC'],'source':result['source'],
  'files':[{'file':r['slug']+'.rev','fileId':r['fileId'],'bytes':(editable/(r['slug']+'.rev')).stat().st_size,
            'sha256':hashlib.sha256((editable/(r['slug']+'.rev')).read_bytes()).hexdigest()} for r in rows]},indent=2)+'\n',encoding='utf-8')
 assert result['fallbackSVGs']==114 and result['propSVGs']==52
 print('Exported 9 runtime files, 9 editor files, 114 fallback SVGs and 52 props into KodeArcade.',flush=True)
 package_exports()

if __name__=='__main__':main()
