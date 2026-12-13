"""Normalize generated dialogue busts by alpha components, not equal atlas slices.
Masters and complete imagegen prompts are retained under sources/.
"""
from pathlib import Path
import json, hashlib, csv, math
import numpy as np
from scipy import ndimage
from PIL import Image, ImageDraw

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/assets/v52/expressions'
SOURCES=OUT/'sources'
EMOTIONS=['happy','worried','determined']
IDS=[['M01','F01','M02','F02','U01','U02','U03'],['U04','U05','U06','U07','U08','U09','U10']]
def digest(path):return hashlib.sha256(path.read_bytes()).hexdigest()
rows=[]
for group,ids in zip(['a','b'],IDS):
    source=SOURCES/f'emotion-{group}-master.png'
    original=Image.open(source).convert('RGBA');rgba=np.array(original)
    # Generated transparent fringe pixels with alpha2 contain arbitrary matte
    # RGB. Removing alpha<=8 removes only imperceptible edge residue.
    labels,n=ndimage.label(rgba[:,:,3]>8)
    counts=np.bincount(labels.ravel());slices=ndimage.find_objects(labels)
    majors=[]
    for label,sl in enumerate(slices,1):
        if sl is not None and counts[label]>1500:
            majors.append({'label':label,'box':[sl[1].start,sl[0].start,sl[1].stop,sl[0].stop]})
    assert len(majors)==21,(group,len(majors))
    # Group actual connected components by their vertical band and left order.
    majors.sort(key=lambda m:(m['box'][1]+m['box'][3])/2)
    ordered=[]
    for row in range(3):
        band=sorted(majors[row*7:(row+1)*7],key=lambda m:(m['box'][0]+m['box'][2])/2)
        for col,m in enumerate(band):m.update(id=ids[col],emotion=EMOTIONS[row],labels=[m['label']]);ordered.append(m)
    major_labels={m['label'] for m in majors}
    # Preserve isolated nearby sweat beads, hat stars or feathers; exclude
    # unrelated transparent speckles and neighboring portraits.
    for label,sl in enumerate(slices,1):
        if sl is None or label in major_labels or counts[label]<3:continue
        b=[sl[1].start,sl[0].start,sl[1].stop,sl[0].stop]
        def distance(m):
            q=m['box'];return math.hypot(max(q[0]-b[2],b[0]-q[2],0),max(q[1]-b[3],b[1]-q[3],0))
        m=min(ordered,key=distance)
        if distance(m)<=12:m['labels'].append(label)
    extracted=[]
    for m in ordered:
        pixels=rgba.copy();keep=np.isin(labels,m['labels']);pixels[~keep]=0
        image=Image.fromarray(pixels,'RGBA');box=image.getbbox();assert box
        crop=image.crop(box);extracted.append((m,crop,box))
    for id in ids:
        frames=[(m,crop,box) for m,crop,box in extracted if m['id']==id]
        scale=min(240/max(im.width for _,im,_ in frames),294/max(im.height for _,im,_ in frames))
        for m,crop,box in frames:
            w,h=round(crop.width*scale),round(crop.height*scale)
            canvas=Image.new('RGBA',(256,320));crop=crop.resize((w,h),Image.Resampling.NEAREST)
            anchor=(round((256-w)/2),310-h);canvas.alpha_composite(crop,anchor)
            name=f"{id}-{m['emotion']}.png";path=OUT/name;canvas.save(path,optimize=True)
            alpha=canvas.getchannel('A');assert alpha.getextrema()==(0,255)
            assert alpha.getbbox()[3]==310
            rows.append({'key':f"v52-portrait-{id}-{m['emotion']}",'url':'/assets/v52/expressions/'+name,'width':256,'height':320,'sourceId':'v52-expression-'+id,'sourceFile':str(source.relative_to(ROOT)),'sourceSha256':digest(source),'sourceCrop':list(box),'normalization':'alpha-connected component plus neighboring facial details; alpha<=8 discarded; identity-shared scale; chest baseline310','scale':scale,'anchor':list(anchor),'baseline':310,'emotion':m['emotion'],'runtimeSha256':digest(path),'origin':'Original builtin image_gen; character design referenced from approved game sprites'})
rows.sort(key=lambda a:(sum(IDS,[]).index(a['sourceId'].split('-')[-1]),EMOTIONS.index(a['emotion'])))
(OUT/'manifest.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
docs=ROOT/'docs';(docs/'expressions-v52.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
with (docs/'expressions-v52.csv').open('w',newline='') as f:
    fields=['key','url','sourceId','emotion','sourceFile','sourceSha256','runtimeSha256','baseline','scale'];writer=csv.DictWriter(f,fields);writer.writeheader();writer.writerows({k:r[k] for k in fields} for r in rows)
proof=Image.new('RGB',(14*150,3*205),'#edf4df');draw=ImageDraw.Draw(proof)
for i,r in enumerate(rows):
    col=i//3;row=i%3;im=Image.open(ROOT/'public'/r['url'].lstrip('/'));im.thumbnail((145,180),Image.Resampling.NEAREST);proof.paste(im,(col*150+(150-im.width)//2,row*205+24),im);draw.text((col*150+4,row*205+5),r['key'].replace('v52-portrait-',''),fill='#31584c')
(OUT/'proofs').mkdir(exist_ok=True);proof.save(OUT/'proofs/contact.webp',quality=94)
print(json.dumps({'portraits':len(rows),'identities':14,'emotions':3,'runtimeBytes':sum((ROOT/'public'/r['url'].lstrip('/')).stat().st_size for r in rows)}))
