import sys;sys.path.insert(0,'tools/quest3d')
from look import *; from core import *; import cv2
o=[]
for i,k in enumerate(SKIES):
    c=camera((0,2,10),(0,4,0),45); im=sky(c,k,sun=(8,14),stars=k=='night')
    im=word(im,'SAANP!',108,70,44,[15,27,12,16,28,17][i],t=2+i); im=word(im,'mailinfra.co',108,130,fit('mailinfra.co',30),28); im=word(im,'WARM-UP',108,180,fit('WARM-UP',44),27,heat=.5); o.append(im)
cv2.imwrite('/tmp/t.png',np.hstack([cv2.resize(i[...,::-1].astype('uint8'),None,fx=1.5,fy=1.5,interpolation=0) for i in o]))
