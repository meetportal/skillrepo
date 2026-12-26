import sys,time;sys.path.insert(0,'tools/quest3d')
from core import *
import cv2
s=Scene()
s.G[:]=[1,6,6,2.4,1.5,4.8,8,7,1,.75,0,1]
s.WL[0]=1;s.WL[1]=.25;s.WL[2]=.12
s.sun=(np.array([.5,.7,.55]),.62)
s.new(); s.box((0,3,-3),(.5,.36,.1),20)
s.new()
pts=[(math.sin(t*1.1)*3,1+t*1.6,-4.6-abs(math.cos(t))*.2) for t in np.linspace(0,7,60)]
for i in range(59): s.cap(pts[i],pts[i+1],.38,10,u=(i*.2,i*.2+.2),ref=(0,0,1))
cam=camera((3,9,17),(0,7.5,-6),40)
b=s.render(cam)
for k in range(3):
    t=time.time();b=s.render(cam);print(time.time()-t)
sky=np.zeros((H,W,3))+[120,190,220]
im=shade(b,sky=sky)
cv2.imwrite('/tmp/t.png',cv2.resize(im[...,::-1].astype('uint8'),None,fx=3,fy=3,interpolation=0))
