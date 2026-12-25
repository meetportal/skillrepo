from PIL import Image,ImageDraw,ImageFont,ImageFilter
import numpy as np,os,zlib
D='/tmp/w/prints/'; os.makedirs(D,exist_ok=True); F='/tmp/w/fonts/AlfaSlabOne-Regular.ttf'
def worn(a,seed,wear=.5):
    r=np.random.default_rng(seed); h,w=a.shape
    n=np.array(Image.fromarray((r.random((h//40+2,w//10+2))*255).astype(np.uint8)).resize((w,h),3),float)/255; m=np.array(Image.fromarray((r.random((h//3+2,w//3+2))*255).astype(np.uint8)).resize((w,h),2),float)/255
    k=np.clip((n*.6+m*.4-.18*wear-.12)*9,0,1); return (a*(.55*wear*k+(1-.55*wear))*np.where(k<.1,1-.5*wear,1)).astype(np.uint8)
def save(name,a,ink,wear=.5):
    p=D+name+'.png'; a=worn(np.asarray(a),zlib.crc32(name.encode()),wear); im=np.zeros(a.shape+(4,),np.uint8); im[...,:3]=ink; im[...,3]=a; Image.fromarray(im).save(p); return p
def word(txt,ink,w,h,name=None,fill=.86,wear=.4):
    """text squeezed or stretched to fill a face of w x h units"""
    S=260 if w<5 else 200; W,H=int(w*S),int(h*S); f=ImageFont.truetype(F,int(H*1.2)); b=f.getbbox(txt); t=Image.new('L',(b[2]-b[0],b[3]-b[1])); ImageDraw.Draw(t).text((-b[0],-b[1]),txt,font=f,fill=255)
    tw,th=W*fill if w>h*1.3 else W*.74,H*.74; k=min(tw/t.width,th/t.height); sx=min(tw/t.width,k*1.25); sy=min(th/t.height,k*1.7); t=t.resize((int(t.width*sx),int(t.height*sy)),3); a=Image.new('L',(W,H)); a.paste(t,((W-t.width)//2,(H-t.height)//2)); return save(name or 'w_'+txt.replace(' ','_').replace("'",''),a,ink,wear)
def envelope(ink,name):
    a=Image.new('L',(520,520)); d=ImageDraw.Draw(a); d.rounded_rectangle([70,130,450,390],26,outline=255,width=30); d.line([(84,150),(260,285),(436,150)],fill=255,width=30,joint='curve'); return save(name,a,ink,.6)
def invoice(ink,name):
    W,H=1040,1040; a=Image.new('L',(W,H)); d=ImageDraw.Draw(a); d.rounded_rectangle([60,50,980,990],30,outline=255,width=20); f=ImageFont.truetype(F,176); b=f.getbbox('INVOICE'); t=Image.new('L',(b[2],b[3]+20)); ImageDraw.Draw(t).text((0,0),'INVOICE',font=f,fill=255); t=t.crop(t.getbbox()).resize((800,170),3); a.paste(t,(120,120))
    d.rectangle([120,340,920,356],fill=255)
    for i,w in enumerate((560,430,500)): y=420+i*105; d.rounded_rectangle([120,y,120+w,y+38],19,fill=255); d.rounded_rectangle([780,y,920,y+38],19,fill=255)
    d.rectangle([120,745,920,757],fill=255); d.rounded_rectangle([560,810,920,900],18,fill=255); return save(name,a,ink,.35)
def tick(ink,name):
    a=Image.new('L',(800,800)); ImageDraw.Draw(a).line([(170,420),(335,590),(640,235)],fill=255,width=120,joint='curve'); d=ImageDraw.Draw(a); [d.ellipse([x-60,y-60,x+60,y+60],fill=255) for x,y in((170,420),(640,235))]; return save(name,a,ink,.3)
RED=(176,20,14); BLUE=(24,62,122); INK=(38,34,40); CREAM=(250,240,220); GREEN=(20,104,62)
