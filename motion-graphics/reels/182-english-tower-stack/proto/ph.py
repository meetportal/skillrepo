import json,sys,urllib.request,os,pathlib
R=pathlib.Path('/tmp/w/assets'); R.mkdir(exist_ok=True)
def get(u,p):
    p=pathlib.Path(p); p.parent.mkdir(parents=True,exist_ok=True)
    if p.exists(): return
    r=urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}); p.write_bytes(urllib.request.urlopen(r,timeout=300).read())
def files(a): return json.loads(urllib.request.urlopen(urllib.request.Request(f'https://api.polyhaven.com/files/{a}',headers={'User-Agent':'Mozilla/5.0'}),timeout=60).read())
def model(a,res='2k'):
    f=files(a)['blend']; res=res if res in f else sorted(f)[0]; b=f[res]['blend']; d=R/a; get(b['url'],d/f'{a}.blend')
    for k,v in b.get('include',{}).items(): get(v['url'],d/k)
    print('model',a,res)
def tex(a,res='2k'):
    f=files(a); d=R/a
    for m in ('Diffuse','Rough','nor_gl','Displacement'):
        if m in f:
            x=f[m].get(res) or f[m]['1k']; e='jpg' if 'jpg' in x else 'png'; get(x[e]['url'],d/f'{m}.{e}')
    print('tex',a,list(f)[:12])
def hdr(a,res='2k'):
    f=files(a)['hdri'][res]; get(f['hdr']['url'],R/a/f'{a}.hdr'); print('hdr',a)
if __name__=='__main__':
    for x in sys.argv[1:]:
        k,a=x.split(':')[:2]; r=(x.split(':')+['2k'])[2]
        try: dict(m=model,t=tex,h=hdr)[k](a,r)
        except Exception as e: print('FAIL',x,repr(e)[:200])
