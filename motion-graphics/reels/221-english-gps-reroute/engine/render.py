import sys,os
from shots import *
out,k,m,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);todo=range(858)
if len(sys.argv)>5:todo=[i for a in sys.argv[5].split(',') for i in range(int(a.split('-')[0]),int(a.split('-')[-1])+1)]
os.makedirs(out,exist_ok=True);f=Shots(1080,1920)
for i in todo:
    p=f'{out}/{i:04d}.png'
    if i%m!=k or os.path.exists(p):continue
    t=time.time();im=f.frame(i,n);cv2.imwrite(p+'.tmp.png',im,[cv2.IMWRITE_PNG_COMPRESSION,2]);os.rename(p+'.tmp.png',p);print(i,round(time.time()-t,2),flush=True)
