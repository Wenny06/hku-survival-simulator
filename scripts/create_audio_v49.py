"""Original synthesized UI/story effects and a gentle journal loop; no speech or sampled recordings."""
from pathlib import Path
import math,wave,struct,json,random
OUT=Path(__file__).resolve().parents[1]/'public/assets/v49/audio';OUT.mkdir(parents=True,exist_ok=True)
RATE=22050;rng=random.Random(702549)
rows=[]
def save(key,seconds,fn,kind='sfx'):
 values=[max(-.9,min(.9,fn(i/RATE))) for i in range(round(seconds*RATE))]
 with wave.open(str(OUT/(key+'.wav')),'wb') as f:f.setparams((1,2,RATE,0,'NONE','not compressed'));f.writeframes(b''.join(struct.pack('<h',round(v*32767)) for v in values))
 rows.append(dict(key=key,url='/assets/v49/audio/'+key+'.wav',kind=kind,origin='Original game-synthesized tones/noise; no human voice or official recording',duration=seconds))
def tone(t,f,decay=8):return math.sin(math.tau*f*t)*math.exp(-decay*t)
def bell(t,f):return .45*tone(t,f,5)+.12*tone(t,f*2,9)+.05*tone(t,f*3,13)
for key,notes in [('sfx_v49_unlock',[523.25,659.25,783.99,1046.5]),('sfx_v49_equip',[659.25,987.77,1318.5]),('sfx_v49_assist',[392,523.25,659.25]),('sfx_v49_victory',[523.25,659.25,783.99,1046.5,1318.5])]:
 def fn(t,notes=notes):return sum(bell(t-i*.10,f)*.32 for i,f in enumerate(notes) if t>=i*.10)
 save(key,1.15,fn)
save('sfx_v49_page',.32,lambda t:(rng.random()-.5)*.32*math.sin(math.pi*t/.32)**2+.07*tone(t,520,15))
save('sfx_v49_stamp',.22,lambda t:(rng.random()-.5)*.6*math.exp(-42*t)+.15*tone(t,105,24))
save('sfx_v49_callout',.72,lambda t:.22*tone(t,110,6)+.14*math.sin(math.tau*(440*t+420*t*t))*math.exp(-7*t)+(.14*bell(t-.16,932) if t>.16 else 0))
save('sfx_v49_caught',1.05,lambda t:sum(.24*tone(t-i*.15,f,8) for i,f in enumerate([440,392,329.63,261.63]) if t>=i*.15))
save('sfx_v49_expire',.16,lambda t:.14*bell(t,880))
save('sfx_v49_notify',.22,lambda t:.18*bell(t,659.25))
melody=[523.25,659.25,783.99,659.25,587.33,698.46,880,698.46,659.25,783.99,987.77,783.99,587.33,698.46,783.99,523.25]
beat=.6;seconds=beat*32
def music(t):
 n=int(t/beat)%32;local=t%beat;f=melody[(n//2)%16];note=.13*bell(local,f) if n%2==0 else .07*bell(local,f*1.5)
 bass=[130.81,146.83,164.81,130.81][(n//8)%4];pad=.025*math.sin(math.tau*bass*t)+.012*math.sin(math.tau*bass*1.5*t)
 fade=min(1,t/.1,(seconds-t)/.1);return (note+pad)*fade
save('bgm_journal',seconds,music,'loop')
(OUT/'manifest.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
print(f'{len(rows)} original synthesized local audio tracks')
