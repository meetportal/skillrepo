"""Cuts the voice of this film from recorded tracks of the same speaker. Run from motion-graphics/."""
import json, numpy as np, soundfile as sf
ID='219-english-xray-scanner'; SR=48000
A='102-english-time-freeze'; B='69-english-lock-screen'
# track, start, end of the sound in the source, pause after it
CUT=[(A,1.29,3.36,.26),(A,3.76,4.86,.30),(A,7.42,8.36,.36),(A,11.42,12.90,.30),
 (A,13.07,13.96,.24),(A,15.33,16.52,.36),(A,17.02,17.99,.14),(A,18.25,20.14,.28),
 (A,20.61,22.24,.40),(A,22.82,24.52,.34),(A,24.77,26.92,.16),(A,26.95,27.70,.26),(A,27.97,29.62,.38),
 (A,31.97,32.80,.34),(A,33.26,34.06,.22),(A,34.45,35.80,.30),(B,39.60,42.24,.12),(B,42.46,43.97,.0)]
src={}
for d in (A,B):
    a,sr=sf.read(f'studio/public/vo/{d}/vo.wav'); assert sr==SR
    src[d]=(a.mean(1) if a.ndim>1 else a, json.load(open(f'studio/public/vo/{d}/words.json')))
out=[];words=[];takes=[];t=0.
for i,(d,s,e,g) in enumerate(CUT):
    a,w=src[d]; p=a[int(s*SR):int(e*SR)].copy()
    # tighten the end to the last audible 10 ms plus 40 ms
    h=480; r=20*np.log10(np.sqrt((p[:len(p)//h*h].reshape(-1,h)**2).mean(1))+1e-7)
    last=np.where(r>-56)[0][-1]; p=p[:min(len(p),(last+5)*h)]
    if d==B: p*=10**(-1.0/20)
    f=240; p[:f]*=np.linspace(0,1,f); p[-f:]*=np.linspace(1,0,f)
    L=len(p)/SR
    ws=[q for q in w if s-.06<=(q['start']+q['end'])/2<=e+.12]
    for q in ws:
        words.append(dict(text=q['text'],start=round(max(t,t+q['start']-s),3),end=round(min(t+L,t+q['end']-s),3),line=i))
    takes.append(dict(line=i,source=d,from_=s,to=round(s+L,3),start=round(t,3),text=' '.join(q['text'] for q in ws)))
    out+= [p,np.zeros(int(g*SR))]; t+=L+int(g*SR)/SR
# two words that the source file places in the pause after them; measured on the sound
for l,a0,b0 in ((7,.75,1.22),(10,1.22,1.69)):
    t0=takes[l]['start']; q=[w for w in words if w['line']==l][-1]; assert q['text']=='domain.'; q['start']=round(t0+a0,3); q['end']=round(t0+b0,3)
v=np.concatenate(out); o=f'studio/public/vo/{ID}/'
sf.write(o+'vo.wav',v,SR,subtype='PCM_16')
json.dump(words,open(o+'words.json','w'),indent=0); json.dump(takes,open(o+'takes.json','w'),indent=1)
print(len(v)/SR)
for x in takes: print(x['start'],x['to'],x['text'])
