import sys,cv2,numpy as np
n=int(sys.argv[2]);h=int(sys.argv[3]);a=[]
for f in sys.argv[4:]:
    im=cv2.imread(f);im=cv2.resize(im,(int(im.shape[1]*h/im.shape[0]),h),interpolation=cv2.INTER_AREA);cv2.putText(im,f.split('/')[-1][:-4],(6,18),0,.55,(255,255,255),3);cv2.putText(im,f.split('/')[-1][:-4],(6,18),0,.55,(0,0,0),1);a.append(im)
while len(a)%n:a.append(np.zeros_like(a[0]))
cv2.imwrite(sys.argv[1],np.vstack([np.hstack(a[i:i+n]) for i in range(0,len(a),n)]))
