"""Read-only measurements for fixed per-identity render scale, not per-frame stretching."""
from pathlib import Path
import json,statistics
from PIL import Image
ROOT=Path(__file__).resolve().parents[1];base=ROOT/'public/assets/v49'
meta=json.loads((base/'motion-a/motion-metadata.json').read_text())['identities'];factors={id:row['renderScaleCorrection'] for id,row in meta.items() if id.startswith('U')}
old=json.loads((ROOT/'public/assets/v47/cast-b/manifest.json').read_text());new=json.loads((base/'motion-b/manifest.json').read_text())
for n in range(6,11):
 id=f'U{n:02}';standing=next(x for x in old if x['key']==f'char-{id}-idle_right');im=Image.open(ROOT/('public'+standing['url']));box=im.getchannel('A').getbbox();target=box[3]-box[1]
 heights=[]
 for f in [0,1,3,4]:
  row=next(x for x in new if x['key']==f'v49-{id}-run{f}');im=Image.open(ROOT/('public'+row['url']));b=im.getchannel('A').getbbox();heights.append(b[3]-b[1])
 factors[id]=round(min(1.15,max(.90,target/statistics.median(heights))),6)
(base/'motion-render.json').write_text(json.dumps(factors,indent=2)+'\n');print(factors)
