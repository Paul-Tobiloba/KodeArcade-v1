"""Round-trip editor exports through the official importer and inspect them.

RML is written only by the official Rive importer; this helper does not generate
or modify native source. Imported projects are isolated QA copies.
"""
from pathlib import Path
import concurrent.futures, subprocess,json
ROOT=Path(__file__).resolve().parents[1];CLI=Path.home()/'.rive/bin/rive.exe'
OUT=ROOT/'output/adventure-cast';QA=ROOT.parent/'.build/rive-cast-export-check'
def run(args):
 p=subprocess.run([str(CLI),*map(str,args)],cwd=ROOT,capture_output=True,text=True,encoding='utf-8')
 if p.returncode:raise RuntimeError(p.stdout+p.stderr)
 return p.stdout
def check(slug):
 project=QA/slug
 if not project.exists():run(['create',project,'--from-rev='+str(OUT/'runtime'/(slug+'.rev'))])
 run([project,'--verify'])
 inspected=json.loads(run(['inspect',project,'--summary','--json']))
 expected=json.loads((OUT/(slug+'-inspect.json')).read_text(encoding='utf-8-sig'))
 actual=[a['name'] for a in inspected['artboards']]
 if inspected['problems'] or sorted(actual)!=sorted(a['name'] for a in expected['artboards']):raise AssertionError(slug+' round-trip mismatch')
 return slug,{'editorImport':True,'compiled':True,'problems':inspected['problems'],'artboards':actual}
if __name__=='__main__':
 with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
  results=dict(pool.map(check,['byte','dash','gigi','milo','fix','nova','pip','customers','props']))
 (OUT/'export-checks.json').write_text(json.dumps(results,indent=2)+'\n',encoding='utf-8')
 print('Verified all nine editor exports and',sum(len(v['artboards']) for v in results.values()),'artboards.',flush=True)
