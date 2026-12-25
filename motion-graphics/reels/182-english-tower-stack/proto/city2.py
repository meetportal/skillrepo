import sys; sys.path.insert(0,'/tmp/w'); from proto import *
def city(gy=3.1, lx=2.55, gm=2.9, n=5):
    T=[["leg . leg","plank","cube . cube","plank","cube cube","roof"],["leg2 . leg2","plank","cube cube","brick","cube"],["leg . leg","plank","brick","cube . cube","plank","brick"],["leg2 . leg2","plank","cube . cube","plank","brick"],["leg . leg","plank","cube cube","cube . cube","plank","roof"],["leg2 . leg2","brick","plank","cube cube","plank","cube"]]
    y=11.5
    S=[dict(name='gate',at=[0,y],turn=0,mess=.4,layers=["leg2 . . leg2","long","cube . . cube","long","cube cube","brick"])]
    idx=[(0,1),(3,2),(5,4),(2,3),(1,0),(5,5),(3,5)]
    for i in range(n):
        yy=y-gy*(i+1)+.2
        S.append(dict(name=f'L{i}',at=[-lx+.25*math.sin(i*2.1),yy+.25*math.cos(i*3)],turn=5*math.sin(i*1.7),mess=.6,layers=T[idx[i][0]]))
        S.append(dict(name=f'R{i}',at=[lx+.25*math.sin(i*1.3),yy-.4+.25*math.cos(i*2)],turn=-5*math.sin(i*2.3),mess=.6,layers=T[idx[i][1]]))
    S.append(dict(name='main',at=[0,y-gy*n-gm],turn=0,mess=.2,layers=["leg2 . . leg2","long","cube cube cube","long","cube . cube","plank","cube . cube","plank","brick","brick"]))
    return S
FR=float(__import__('os').environ.get('FR','.5'))
def run(seed,**k):
    B=expand(city(**k),seed); y=11.5
    B.insert(0,dict(name='SEND',shape='slab',dim=(2,.7,4),pos=(0,y+3.0,2.0),rot=0))
    P=sim(B,dict(on='SEND',vel=(0,-1,0),pivot=(0,y+2.65,0),spin=55,frames=40),secs=4.5,friction=FR)
    names=[b['name'] for b in B]; d=np.linalg.norm(P[:,:,:3]-P[0,:,:3],axis=2); rep=[]
    for s in dict.fromkeys(n.split('.')[0] for n in names):
        I=[i for i,n in enumerate(names) if n.split('.')[0]==s]
        w=d[:,I].max(1)>.15; rep.append((s,round(np.argmax(w)/240,2) if w.any() else None,round(float((d[-1,I]>1).mean()),2)))
    sp=np.linalg.norm(np.diff(P[:,:,:3],axis=0),axis=2).max(1)*240
    r=np.nonzero(sp>1)[0]; return B,P,rep,len(B),(r[-1]/240 if len(r) else 0)
if __name__=='__main__':
    for a in sys.argv[1:]:
        s,gy,gm=a.split(','); B,P,rep,n,rest=run(int(s),gy=float(gy),gm=float(gm))
        print(a,n,'rest',round(rest,2),' '.join(f'{a}:{b}/{c}' for a,b,c in rep),flush=True)
        np.save(f'/tmp/w/c2_{s}.npy',P); json.dump(B,open(f'/tmp/w/c2_{s}.json','w'),default=list)
