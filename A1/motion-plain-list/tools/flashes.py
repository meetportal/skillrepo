"""Single frames that differ from both neighbours while the neighbours are alike: a dropout or a flash.

.venv/bin/python tools/flashes.py film.mp4      prints (frame, change before, change after, change across). [] is good. Under 1.5 it is a small jump: look at the frame."""
import subprocess,sys,numpy as np
f=sys.argv[1]; w,h=108,192
b=subprocess.run(["ffmpeg","-v","error","-threads","4","-i",f,"-vf",f"scale={w}:{h}:flags=area,format=gray","-f","rawvideo","-"],capture_output=True).stdout
a=np.frombuffer(b,np.uint8).reshape(-1,h,w).astype(float)
def d(x,y): return np.abs(x-y).mean((1,2))
prev=d(a[1:-1],a[:-2]); nxt=d(a[1:-1],a[2:]); skip=d(a[2:],a[:-2])
odd=[(i+1,round(float(p),2),round(float(n),2),round(float(s),2)) for i,(p,n,s) in enumerate(zip(prev,nxt,skip)) if min(p,n)>0.6 and s<0.5*min(p,n)]
std=a.std((1,2))
print(f.split("/")[-1],"frames",len(a),"flashes",odd[:20],"flattest",[(int(i),round(float(std[i]),1)) for i in np.argsort(std)[:4]])
