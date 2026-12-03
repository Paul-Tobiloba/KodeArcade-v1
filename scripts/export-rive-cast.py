"""Export signed local Rive artifacts. Requires the user's existing CLI login.

Uses the official publisher for script signing; never publishes a public URL.
"""
from pathlib import Path
import concurrent.futures, subprocess, shutil, json, hashlib
ROOT=Path(__file__).resolve().parents[1]
CLI=Path.home()/'.rive/bin/rive.exe'
OUT=ROOT/'output/adventure-cast'
SLUGS=['byte','dash','gigi','milo','fix','nova','pip','customers','props']
def export(slug):
 project=ROOT/'assets/rive'/slug
 p=subprocess.run([str(CLI),str(project),'--publish',f'--rev={OUT/"runtime"/(slug+".rev")}','--format=json'],cwd=ROOT,capture_output=True,text=True,encoding='utf-8')
 (OUT/(slug+'-export.log')).write_text(p.stdout+p.stderr,encoding='utf-8')
 if p.returncode:raise RuntimeError(slug+' export failed; inspect local log')
 source=project/'build'/(slug+'.riv');target=OUT/'runtime'/source.name
 shutil.copy2(source,target)
 if target.stat().st_size>=300000:raise AssertionError(slug+' exceeds size budget')
 return {'file':target.name,'bytes':target.stat().st_size,'sha256':hashlib.sha256(target.read_bytes()).hexdigest()}
if __name__=='__main__':
 (OUT/'runtime').mkdir(parents=True,exist_ok=True)
 with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
  results=list(pool.map(export,SLUGS))
 (OUT/'runtime-manifest.json').write_text(json.dumps({'includesRiveSplash':True,'publiclyPublished':False,'files':results},indent=2)+'\n',encoding='utf-8')
 for row in results:print(row['file'],row['bytes'],'bytes',flush=True)
