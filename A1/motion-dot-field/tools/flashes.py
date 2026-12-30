import subprocess,sys,numpy as np
if len(sys.argv)<2: raise SystemExit('usage: flashes.py film.mp4   lists single frames that differ from both neighbours; [] is right')
f=sys.argv[1]; w,h=108,192
b=subprocess.run(["ffmpeg","-v","error","-threads","4","-i",f,"-vf",f"scale={w}:{h}:flags=area,format=gray","-f","rawvideo","-"],capture_output=True).stdout
a=np.frombuffer(b,np.uint8).reshape(-1,h,w).astype(float)
def d(x,y): return np.abs(x-y).mean((1,2))
prev=d(a[1:-1],a[:-2]); nxt=d(a[1:-1],a[2:]); skip=d(a[2:],a[:-2])
odd=[(i+1,round(float(p),2),round(float(n),2),round(float(s),2)) for i,(p,n,s) in enumerate(zip(prev,nxt,skip)) if min(p,n)>0.6 and s<0.5*min(p,n)]
std=a.std((1,2))
print(f.split("/")[-1],"frames",len(a),"flashes",odd[:20],"flattest",[(int(i),round(float(std[i]),1)) for i in np.argsort(std)[:4]])
