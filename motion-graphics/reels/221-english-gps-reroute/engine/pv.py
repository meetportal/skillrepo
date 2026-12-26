"""A small desert renderer: moderngl on the CPU, every frame the sum of passes with another moment, lens point, sun and sky direction."""
import sys,time,numpy as np,cv2,moderngl
import os
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.dirname(HERE))
WORK=os.environ.get('GPS_WORK',os.path.join(HERE,'../../../out/221'))+'/'  # scans, fonts and models, made by setup.sh
import desert as D
N=np.linalg.norm
def nrm(v): return v/np.maximum(N(v,axis=-1,keepdims=True),1e-9)
def look(eye,to,fov,asp,near=.15,far=3000):
    f=nrm(np.subtract(to,eye).astype(float));r=nrm(np.cross(f,[0,0,1.]));u=np.cross(r,f)
    V=np.eye(4);V[0,:3]=r;V[1,:3]=u;V[2,:3]=-f;V[:3,3]=-V[:3,:3]@np.array(eye,float)
    t=1/np.tan(np.radians(fov)/2);P=np.zeros((4,4));P[0,0]=t/asp;P[1,1]=t;P[2,2]=-(far+near)/(far-near);P[2,3]=-2*far*near/(far-near);P[3,2]=-1
    return P,V
VS='''#version 330
in vec3 p;in vec3 n;in vec3 c;in vec2 uv;uniform mat4 VP;uniform mat4 M;out vec3 wp;out vec3 wn;out vec3 col;out vec2 t;
void main(){vec4 w=M*vec4(p,1);wp=w.xyz;wn=mat3(M)*n;col=c;t=uv;gl_Position=VP*w;}'''
SKY='''vec3 skyc(vec3 d){float el=asin(clamp(d.z,-1.,1.))/3.14159265;float az=atan(d.x,d.y)/6.2831853;vec3 a=textureLod(sk1,vec2(az+skr.x,.5+max(el,.002)),0.).rgb*skr.z,b=textureLod(sk2,vec2(az+skr.y,.5+max(el,.002)),0.).rgb;return mix(a,b,skm);}'''
FS='''#version 330
in vec3 wp;in vec3 wn;in vec3 col;in vec2 t;out vec4 o;
uniform vec3 eye,sun,sunc,sky,hz;uniform float fog,kind,em;uniform vec3 tint;uniform mat4 SM;uniform sampler2DShadow sh;uniform sampler2DShadow sh2;uniform mat4 SM2;uniform vec3 skd;uniform sampler2D rk,rkn,sd,sdn,as_,asn,sk1,sk2;uniform vec3 skr;uniform float skm;uniform vec4 rt;SKYFNuniform sampler2D tex;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3-2*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1)),f.x),f.y);}
void main(){vec3 N=normalize(wn),V=normalize(eye-wp);if(dot(N,V)<0&&kind!=0)N=-N;vec3 a=col;float dist=length(eye-wp);
 if(kind==0){float st=smoothstep(.93,.80,N.z+.0);vec3 sa=mix(texture(sd,wp.xy/3.1).rgb,texture(sd,wp.yx/13.7).rgb,.5)/vec3(.315,.20,.10);vec3 sn=texture(sdn,wp.xy/3.1).rgb*2.-1.;
  vec2 q1=vec2(wp.x+wp.y*.0,wp.z),q2=vec2(wp.y,wp.z);float wx=smoothstep(.35,.65,abs(N.x)/(abs(N.x)+abs(N.y)+1e-4));vec3 ra=mix(mix(texture(rk,q1/9.).rgb,texture(rk,q2/9.).rgb,wx),mix(texture(rk,q1/31.).rgb,texture(rk,q2/31.).rgb,wx),.45)/vec3(.40,.19,.075);vec3 r1=texture(rkn,q1/9.).rgb*2.-1.,r2=texture(rkn,q2/9.).rgb*2.-1.;
  a*=mix(vec3(1),mix(clamp(sa,0.,2.),mix(vec3(dot(ra,vec3(.33))),ra,.55),st),.9);vec3 bump=mix(vec3(sn.xy,0),mix(vec3(r1.x,0,r1.y),vec3(0,r2.x,r2.y),wx),st);N=normalize(N+bump*mix(.55,1.1,st));}
 if(kind==1){float w0=abs(t.x);vec3 A=mix(texture(as_,t/3.3).rgb,texture(as_,t.yx/9.1).rgb,.4);a=A*.62;N=normalize(N+.35*vec3(texture(asn,t/3.3).rg*2.-1.,0));a*=1.-.22*smoothstep(.75,.2,abs(w0-1.95));float inn=smoothstep(-.25,-.55,col.b);float w=abs(t.x);float ln=smoothstep(.09,.06,abs(w-3.9*col.r))*.8*(1.-inn)+smoothstep(.09,.06,abs(t.x))*step(fract(t.y/9.),.45)*(1.-col.g);ln*=.65+.35*vn(t*6.);a=mix(a,vec3(.75,.7,.58),clamp(ln,0.,1.));a=mix(a,vec3(.62,.40,.24),smoothstep(.35,.75,(w/(4.5*col.r)-.93)*5.+vn(t*vec2(.6,.23))*.55+vn(t*vec2(2.7,1.9))*.35+vn(t*9.)*.2)*.85*(1.-inn));}
 if(kind==2){vec4 q=texture(tex,t);if(q.a<.4)discard;a=q.rgb;}
 a*=tint;
 vec4 s=SM*vec4(wp+N*.08,1);vec3 q=s.xyz*.5+.5;float vis=1.;if(all(greaterThan(q,vec3(0)))&&all(lessThan(q,vec3(1))))vis=texture(sh,vec3(q.xy,q.z-.0006));
 vec4 s2=SM2*vec4(wp+N*.12,1);vec3 q2_=s2.xyz*.5+.5;float v2=1.;if(all(greaterThan(q2_,vec3(0)))&&all(lessThan(q2_,vec3(1))))v2=texture(sh2,vec3(q2_.xy,q2_.z-.0008));
 float gs=max(dot(N,skd),0.)*2.*v2;vec3 L=sunc*max(dot(N,sun),0.)*vis+sky*mix(gs,.6+.4*N.z,.25)+vec3(.30,.16,.09)*(sunc.r*.16+sky.g*.25)*(1.-N.z*.6);
 vec3 c=a*L;
 if(kind==6)c+=a*em;
 if(kind==6||kind==8||kind==9){vec3 M=N;if(kind==9)M=normalize(N+.05*vec3(vn(wp.xy*1.7+em)-.5,vn(wp.xy*1.7+7.-em)-.5,0));vec3 r=reflect(-V,M);float F=(kind==6?.04:.05)+.95*pow(1.-max(dot(M,V),0.),5.);if(kind==6)F*=.7;vec3 e=r.z>0?skyc(r):vec3(.45,.27,.17)*(sky.g+sunc.r*.18);e+=sunc*(kind==6?1.2:4.)*pow(max(dot(r,sun),0.),kind==6?90.:500.)*vis;c=c+(e-c*(kind==6?0.:.5))*F;}
 if(kind==10){float d=t.y-rt.y;float ch=fract((t.y+abs(t.x)*1.1-em*9.)/5.);float A=smoothstep(1.,.93,abs(t.x))*smoothstep(rt.x-.1,rt.x+2.,t.y)*smoothstep(rt.y,rt.y-1.,t.y);if(A<.02)discard;float g=smoothstep(.0,.06,ch)*smoothstep(.42,.36,ch);c=mix(tint*rt.z,vec3(1)*rt.z*.9,g*.6)*(.8+.2*L/(sunc+sky));o=vec4(mix(c,hz,1.-exp(-dist*fog)),A*.86);return;}
 if(kind==11){float r=length(t-.5)*2.;float nn=vn(t*3.+em*17.)*.6+vn(t*7.-em*9.)*.4;float A=smoothstep(1.,.15,r+nn*.5-.12)*col.r;vec3 cc=vec3(.74,.50,.33)*(sunc*.42*vis+sky*.8);o=vec4(mix(cc,hz,1.-exp(-dist*fog)),A);return;}
 if(kind==7)c=col*tint*em+c*.4;
 if(kind==3){vec4 q=texture(tex,t);c=c*0+q.rgb*tint*L;if(q.a<.5)discard;}c=mix(c,hz*(1.+.9*pow(max(dot(-V,sun),0.),6.)*sunc/3.),1.-exp(-dist*fog));o=vec4(c,1);}'''
SF='''#version 330
void main(){}'''
SKV='''#version 330
in vec2 p;out vec2 q;void main(){q=p;gl_Position=vec4(p,.99999,1);}'''
SKF='''#version 330
in vec2 q;out vec4 o;uniform mat4 I;uniform vec3 eye,sun,sunc,skyt,hz;uniform sampler2D sk1,sk2;uniform vec3 skr;uniform float skm;SKYFN
void main(){vec4 a=I*vec4(q,1,1);vec3 d=normalize(a.xyz/a.w-eye);float e=max(d.z,0.);vec3 c=mix(hz,skyc(d),1.-.75*exp(-e*11.));float m=max(dot(d,sun),0.);c+=sunc*(.05*pow(m,8.)+.25*pow(m,150.));o=vec4(c,1);}'''
class R:
    def __init__(s,w=540,h=960):
        global FS,SKF;FS=FS.replace('SKYFN',SKY);SKF=SKF.replace('SKYFN',SKY);s.x=moderngl.create_standalone_context(backend='egl');s.w,s.h=w,h;s.p=s.x.program(vertex_shader=VS,fragment_shader=FS);s.sp=s.x.program(vertex_shader=VS.replace('out vec3 wp;out vec3 wn;out vec3 col;out vec2 t;','').replace('wp=w.xyz;wn=mat3(M)*n;col=c;t=uv;','').replace('in vec3 n;in vec3 c;in vec2 uv;',''),fragment_shader=SF)
        s.kp=s.x.program(vertex_shader=SKV,fragment_shader=SKF);s.q=s.x.vertex_array(s.kp,[(s.x.buffer(np.array([-1,-1,3,-1,-1,3],'f4')),'2f','p')])
        s.f=s.x.framebuffer([s.x.texture((w,h),4,dtype='f4')],s.x.depth_renderbuffer((w,h)));s.d=s.x.depth_texture((2048,2048));s.d.compare_func='<=';s.sf=s.x.framebuffer(depth_attachment=s.d);s.d2=s.x.depth_texture((1024,1024));s.d2.compare_func='<=';s.sf2=s.x.framebuffer(depth_attachment=s.d2);s.loadtex();s.af=s.x.framebuffer([s.x.texture((w,h),4,dtype='f4')]);s.ap=s.x.program(vertex_shader='#version 330\nin vec2 p;void main(){gl_Position=vec4(p,0,1);}',fragment_shader='#version 330\nuniform sampler2D a;out vec4 o;void main(){vec3 c=texelFetch(a,ivec2(gl_FragCoord.xy),0).rgb;o=vec4(any(isnan(c))?vec3(0):min(c,vec3(12)),1);}');s.aq=s.x.vertex_array(s.ap,[(s.x.buffer(np.array([-1,-1,3,-1,-1,3],'f4')),'2f','p')]);s.items=[];s.x.enable(moderngl.DEPTH_TEST)
    def loadtex(s):
        P=WORK+'ph/';s.tx={}
        for i,(k,f) in enumerate(dict(rk='cliff_side_diff',rkn='cliff_side_nor_gl',sd='gravelly_sand_diff',sdn='gravelly_sand_nor_gl',as_='asphalt_02_diff',asn='asphalt_02_nor_gl').items()):
            a=cv2.imread(P+f+'.jpg')[::-1,:,::-1];a=a.astype('f4')/255;a=a if k.endswith('n') else a**2.2;t=s.x.texture(a.shape[1::-1],3,(np.clip(a,0,1)*65535).astype('u2').tobytes(),dtype='u2' if 0 else 'f2') if 0 else s.x.texture(a.shape[1::-1],3,a.astype('f2').tobytes(),dtype='f2',alignment=1);t.build_mipmaps();t.anisotropy=4;s.tx[k]=(t,4+i)
        for i,(k,f) in enumerate(dict(sk1='kloofendal_48d_partly_cloudy_puresky',sk2='belfast_sunset_puresky').items()):
            a=np.clip(cv2.imread(P+f+'.hdr',-1)[::-1,:,::-1],0,7);t=s.x.texture(a.shape[1::-1],3,a.astype('f2').tobytes(),dtype='f2',alignment=1);t.filter=(moderngl.LINEAR,moderngl.LINEAR);t.repeat_y=False;s.tx[k]=(t,10+i)
    def free(s,ms):
        for m in ms:
            for q in m.get('own',()):q.release()
    def mesh(s,v,f,c,n=None,uv=None):
        v=np.asarray(v,'f4');f=np.asarray(f,'i4')
        if n is None: # flat
            v=v[f].reshape(-1,3);c=np.broadcast_to(c,(len(f),3)) if np.ndim(c)<2 else np.asarray(c);c=np.repeat(c,3,0) if len(c)==len(f) else c
            n=np.repeat(nrm(np.cross(v[1::3]-v[::3],v[2::3]-v[::3])),3,0);f=np.arange(len(v)).reshape(-1,3)
            uv=uv.reshape(-1,2) if uv is not None else None
        c=np.broadcast_to(c,v.shape)
        uv=np.zeros((len(v),2)) if uv is None else uv
        b=s.x.buffer(np.hstack([v,n,c,uv]).astype('f4').tobytes());i=s.x.buffer(f.astype('i4').tobytes())
        va,vs=s.x.vertex_array(s.p,[(b,'3f 3f 3f 2f','p','n','c','uv')],i),s.x.vertex_array(s.sp,[(b,'3f 32x','p')],i);return dict(own=(va,vs,b,i),a=va,sa=vs,lo=v.min(0),hi=v.max(0))
        return dict(a=s.x.vertex_array(s.p,[(b,'3f 3f 3f 2f','p','n','c','uv')],i),sa=s.x.vertex_array(s.sp,[(b,'3f 32x','p')],i),lo=v.min(0),hi=v.max(0))
    def add(s,m,kind=5,M=None,tex=None): m=dict(m,kind=kind,M=np.eye(4) if M is None else M,tex=tex);s.items.append(m);return m
    def tex(s,im): t=s.x.texture(im.shape[1::-1],4,im[::-1].tobytes());t.build_mipmaps();t.anisotropy=8;return t
    def render(s,cam,L,extra=(),n=6,seed=0):
        s.af.use();s.af.clear();rng=np.random.default_rng(seed)
        for k in range(n):
            j=(rng.random(2)-.5) if n>1 else np.zeros(2);c=cam(k/n) if callable(cam) else cam
            if c.get('ap'):
                e=np.array(c['at'],float);d=nrm(np.subtract(c['to'],e));foc_=e+d*c['focus'];rr=c['ap']*np.sqrt((k+.5)/n);th=k*2.39996;ri=nrm(np.cross(d,[0,0,1.]));u_=np.cross(ri,d);c=dict(c,at=e+rr*(np.cos(th)*ri+np.sin(th)*u_),to=foc_)
            P,V=look(c['at'],c['to'],c['fov'],s.w/s.h);P[0,2]+=2*j[0]/s.w;P[1,2]+=2*j[1]/s.h;VP=P@V
            sd=nrm(np.array(L['sun'],float)+rng.normal(0,.008,3));foc=np.array(c['at'])+nrm(np.subtract(c['to'],c['at']))*L.get('sr',70)*.8
            _,SV=look(foc+sd*600,foc,40,1);r=L.get('sr',70);O=np.diag([1/r,1/r,-1/600,1.]);O[2,3]=-1;S=O@SV
            ze=np.arccos(np.sqrt(1-(k+rng.random())/n*.96));az=(k*2.39996+seed*0)%6.2832;kd=np.array([np.sin(ze)*np.cos(az),np.sin(ze)*np.sin(az),np.cos(ze)]);_,SV2=look(foc+kd*600,foc,40,1);r2=r*.8;O2=np.diag([1/r2,1/r2,-1/600,1.]);O2[2,3]=-1;S2=O2@SV2
            it=[m for m in s.items if not m.get('off')]+list(extra(k/n) if callable(extra) else extra);vis=[]
            for m in it:
                a=np.array([[x,y,z,1] for x in(m['lo'][0],m['hi'][0]) for y in(m['lo'][1],m['hi'][1]) for z in(m['lo'][2],m['hi'][2])])@m['M'].T
                q=a@VP.T;vis.append((not any(((q[:,i]*sg)>q[:,3]).all() for i in(0,1) for sg in(1,-1)),not any(((a@S.T)[:,i]*sg>1).all() for i in(0,1) for sg in(1,-1))))
            for fb,Sx,sz in((s.sf,S,2048),(s.sf2,S2,1024)):
                fb.use();s.x.viewport=(0,0,sz,sz);fb.clear(depth=1.);s.sp['VP'].write(Sx.T.astype('f4').tobytes());Rr=1.
                for m,_ in zip(it,vis):
                    if m['kind'] in(2,9,10,11):continue
                    a=np.array([[x,y,z,1] for x in(m['lo'][0],m['hi'][0]) for y in(m['lo'][1],m['hi'][1]) for z in(m['lo'][2],m['hi'][2])])@m['M'].T@Sx.T
                    if any((a[:,i]*sg>1).all() for i in(0,1) for sg in(1,-1)):continue
                    s.sp['M'].write(m['M'].T.astype('f4').tobytes());m['sa'].render()
            s.f.use();s.x.viewport=(0,0,s.w,s.h);s.f.clear(0,0,0,1,1.)
            def U(p):
                for a,b in dict(eye=c['at'],sun=sd,sunc=L['sunc'],sky=L['sky'],hz=L['hz'],skyt=L['skyt'],fog=L['fog']).items():
                    if a in p:p[a].value=tuple(b) if np.ndim(b) else b
            azs=np.arctan2(sd[0],sd[1])/6.2831853
            for p in(s.kp,s.p):
                for nm,(tt,un) in s.tx.items():
                    if nm in p:tt.use(un);p[nm].value=un
                p['skr'].value=(214.1/360-azs,217.6/360-azs,1.0);p['skm'].value=L.get('dusk',0.)
            U(s.kp);s.kp['I'].write(np.linalg.inv(VP).T.astype('f4').tobytes())
            U(s.p);s.p['VP'].write(VP.T.astype('f4').tobytes());s.p['SM'].write(S.T.astype('f4').tobytes());s.d.use(0);s.p['sh'].value=0;s.d2.use(2);s.p['sh2'].value=2;s.p['SM2'].write(S2.T.astype('f4').tobytes());s.p['skd'].value=tuple(kd);s.p['tex'].value=1
            od=sorted([m for m,(v,_) in zip(it,vis) if v],key=lambda m:m['kind']*1e6 if m['kind']>=10 or m['kind']==2 else N((m['M']@np.r_[(m['lo']+m['hi'])/2,1])[:3]-c['at']))
            sk=False
            for m in od+[None]:
                if not sk and (m is None or m['kind']>=10):sk=True;s.x.depth_func='<=';s.q.render();s.x.depth_func='<'
                if m is None:break
                if m['kind']>=10:s.x.enable(moderngl.BLEND);s.x.blend_func=moderngl.SRC_ALPHA,moderngl.ONE_MINUS_SRC_ALPHA;s.f.depth_mask=False
                if m['tex']:m['tex'].use(1)
                for a_,b_ in(('kind',float(m['kind'])),('em',float(m.get('em',0.))),('tint',tuple(m.get('tint',(1,1,1)))),('rt',tuple(m.get('rt',(0,0,0,0))))):s.p[a_].value=b_
                s.p['M'].write(m['M'].T.astype('f4').tobytes());m['a'].render()
            s.f.depth_mask=True;s.x.disable(moderngl.BLEND)
            s.af.use();s.f.color_attachments[0].use(3);s.ap['a'].value=3;s.x.disable(moderngl.DEPTH_TEST);s.x.enable(moderngl.BLEND);s.x.blend_func=moderngl.ONE,moderngl.ONE;s.aq.render();s.x.disable(moderngl.BLEND);s.x.enable(moderngl.DEPTH_TEST)
        acc=np.frombuffer(s.af.read(components=3,dtype='f4'),'f4').reshape(s.h,s.w,3)[::-1]
        x=acc/n*L.get('ev',1);x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);return (np.clip(x,0,1)**(1/2.2)*255).astype('u1')[...,::-1]
def terrain(r):
    lines=np.vstack([l[::4,:2] for l in D.LINES.values()]);S=64
    for x0 in range(-896,1200,S):
        for y0 in range(-640,1536,S):
            d=N(lines-[x0+S/2,y0+S/2],axis=1).min();st=1 if d<62 else 2 if d<130 else 4 if d<330 else 8
            g=np.arange(-st,S+st+.1,st);X,Y=np.meshgrid(x0+g,y0+g);Z=D.height(X,Y);gy,gx=np.gradient(Z,st);n=nrm(np.stack([-gx,-gy,np.ones_like(Z)],-1));c=D.colour(X,Y,Z,n[...,2])
            X,Y,Z,n,c=[a[1:-1,1:-1] for a in(X,Y,Z,n,c)];Z=Z.copy();k=len(X)
            # skirts: border verts doubled below
            i=np.arange(k*k).reshape(k,k);f=np.concatenate([np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:]],-1).reshape(-1,3),np.stack([i[:-1,:-1],i[1:,1:],i[1:,:-1]],-1).reshape(-1,3)])
            v=np.stack([X,Y,Z],-1).reshape(-1,3);n=n.reshape(-1,3);c=c.reshape(-1,3);ring=np.concatenate([i[0],i[1:,-1],i[-1,-2::-1],i[-2::-1,0]]);b=len(v);v=np.vstack([v,v[ring]-[0,0,3]]);n=np.vstack([n,n[ring]]);c=np.vstack([c,c[ring]]);q=np.arange(len(ring)-1)
            f=np.vstack([f,np.stack([ring[q],b+q,b+q+1],1),np.stack([ring[q],b+q+1,ring[q+1]],1)]);r.add(r.mesh(v,f,c,n),0)
def road(r,name,w,lift=0):
    l=D.LINES[name];t=nrm(np.gradient(l[:,:2],axis=0));o=np.stack([t[:,1],-t[:,0]],1);s=np.r_[0,np.cumsum(N(np.diff(l[:,:2],axis=0),axis=1))];h=w/2+.5
    lat=np.linspace(-h,h,25);v=np.concatenate([np.concatenate([l[:,:2]+o*a,l[:,2:]+.03+lift],1)[:,None] for a in lat],1).reshape(-1,3);uv=np.stack([np.tile(lat,len(l)),np.repeat(s,25)],1)
    i=np.arange(len(v)).reshape(-1,25);f=np.vstack([np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:]],-1).reshape(-1,3),np.stack([i[:-1,:-1],i[1:,1:],i[1:,:-1]],-1).reshape(-1,3)]);L_=s[-1];nd=np.zeros(len(l));nd[(s>L_-32)&(s<L_-7)]=(name=='today');nd=np.maximum(nd,(name=='setup')*(abs(s-348)<6));r.add(r.mesh(v,f,np.stack([np.full(len(v),w/2/4.5),np.repeat(nd,25),np.min([D.near(v[:,0],v[:,1],q)[0]-hw for q,hw in (((D.LINES['setup'],3.8),) if name!='setup' else ((D.LINES['today'],4.5),(D.LINES['approach'],4.5)))],0)],1),np.tile([0,0,1.],(len(v),1)),uv),1)
DAY=dict(sun=(-.62,-.45,.52),sunc=(3.6,2.7,1.8),sky=(.42,.55,.78),skyt=(.10,.26,.60),hz=(.80,.66,.55),fog=.0011,ev=.62)
if __name__=='__main__':
    t0=time.time();r=R();terrain(r);road(r,'setup',7.6,-.012);road(r,'today',9);road(r,'approach',9,.01);print('build',time.time()-t0)
    cams=[dict(at=(1.5,-46,1.6),to=(-6,60,7),fov=62),dict(at=(4,-60,58),to=(8,60,0),fov=58),dict(at=(-52,235,1.2),to=(-57,345,18),fov=62),dict(at=(215,205,30),to=(130,300,28),fov=60),dict(at=(300,440,42),to=(380,720,8),fov=50),dict(at=(-120,60,60),to=(60,300,10),fov=65)]
    ims=[]
    for c in cams:t=time.time();ims.append(r.render(c,DAY));print(round(time.time()-t,2))
    cv2.imwrite(sys.argv[1],cv2.resize(np.vstack([np.hstack(ims[:3]),np.hstack(ims[3:])]),None,fx=.75,fy=.75,interpolation=cv2.INTER_AREA))
