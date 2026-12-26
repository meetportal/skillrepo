import sys;sys.path.insert(0,'tools/quest3d')
from core import *
from models import *
import cv2
ims=[]
def go(s,cam,**k):
    b=s.render(cam); ims.append(shade(b,sky=np.zeros((H,W,3))+[90,70,130],**k))
s=Scene(); hero(s,(0,0,0),3,yaw=.4,t=.3,wind=.6,legs=(.5,-.5)); s.box((0,-.1,0),(9,.1,9),0); go(s,camera((0,2.4,9),(0,1.2,0),40))
s=Scene(); cobra(s,(0,0,0),1.2,yaw=.35,pitch=.1,jaw=.75,tongue=1,t=.2); snake(s,[(-1-math.sin(a)*2,-1-a,-1.2) for a in np.linspace(3,0,20)],.5,tail=False); go(s,camera((0,-.6,8),(0,-.8,0),40))
s=Scene(); cobra(s,(0,0,0),1.2,yaw=-.7,pitch=.2,jaw=0,hood=.8,tongue=.6); go(s,camera((0,-.6,7),(0,-.6,0),40))
s=Scene(); s.G[:]=[1,6,6,2.4,1.5,4.8,8,7,1,.75,0,1]; s.WL[:3]=[1,.25,.12]
pavilion(s,(0,16.8,-19),1.6); ladder(s,(1,.2,-5),(1,5,-6.6)); ladder(s,(-3,5,-8),(-3,10,-10.5),mat=15); hero(s,(1,2.4,-5.4),1); postbox(s,(-2,2.4,-6),1,up=1)
diya(s,(3,2.4,-6)); flag(s,(4.5,2.4,-6)); go(s,camera((3,12,22),(0,9,-6),44))
cv2.imwrite('/tmp/t.png',np.hstack([cv2.resize(i[...,::-1].astype('uint8'),None,fx=2,fy=2,interpolation=0) for i in ims]))
