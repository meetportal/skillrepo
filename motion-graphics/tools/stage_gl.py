"""The stage renderer: a raster renderer that behaves like a camera. Every frame is the mean of many whole pictures; each of them
looks through another point of the lens, at another moment of the shutter, with every lamp lit from another point of its disc and the
room light from another direction with its own shadow map. The mean has true soft shadows, room occlusion, lens blur, motion blur,
glossy floor reflections and clean edges, and no noise: the same points are used in every frame, so nothing crawls.
Runs on the processor (Mesa llvmpipe); no GPU needed."""
import math

import moderngl
import numpy as np

W, H = 1080, 1920
ROWS = 8           # texels per object: matrix (3), base+rough, metal/coat/sheen/type, emission+print, texture, params
MAXL = 10
TYPES = {"std": 0, "eye": 1, "paper": 2, "bulb": 3, "floor": 4, "grille": 5, "velvet": 6}

VS = """
in vec3 in_pos; in vec3 in_nrm; in vec2 in_uv; in float in_obj;
uniform mat4 VP; uniform sampler2D objs; uniform float zsign; uniform float clock;
invariant gl_Position;
out vec3 wp; out vec3 wn; out vec3 lp; out vec3 ln; out vec2 uv; flat out int obj;
void main(){
  int o=int(in_obj+.5); obj=o;
  vec4 a=texelFetch(objs,ivec2(0,o),0),b=texelFetch(objs,ivec2(1,o),0),c=texelFetch(objs,ivec2(2,o),0);
  vec4 q=texelFetch(objs,ivec2(7,o),0); const float ty=float(TY);
  vec3 p=in_pos, n=in_nrm;
  if(ty>1.5&&ty<2.5&&(q.x!=0.||q.y!=0.)){            // paper: q.x bends along x, q.y along y (radians per metre)
    float k=q.x; if(abs(k)>1e-3){float t=p.x*k; float r=1./k-p.z; vec3 u=vec3(sin(t)*r,p.y,1./k-cos(t)*r); n=vec3(n.x*cos(t)-n.z*sin(t),n.y,n.x*sin(t)+n.z*cos(t)); p=u;}
    k=q.y; if(abs(k)>1e-3){float t=p.y*k; float r=1./k-p.z; vec3 u=vec3(p.x,sin(t)*r,1./k-cos(t)*r); n=vec3(n.x,n.y*cos(t)-n.z*sin(t),n.y*sin(t)+n.z*cos(t)); p=u;}
  }
  if(ty>5.5){ float s=q.x*sin(clock*1.1+p.x*1.7)*(1.-clamp(p.z/6.,0.,1.)); p.y+=s; }
  mat3 M=mat3(vec3(a.x,b.x,c.x),vec3(a.y,b.y,c.y),vec3(a.z,b.z,c.z));
  mat3 N=mat3(cross(M[1],M[2]),cross(M[2],M[0]),cross(M[0],M[1]));
  wp=M*p+vec3(a.w,b.w,c.w); wn=N*n; lp=in_pos; ln=in_nrm; uv=in_uv;
  gl_Position=VP*vec4(wp.xy,wp.z*zsign,1.); gl_ClipDistance[0]=zsign<0.?wp.z-.002:1.;
}"""

FS_DEPTH = "void main(){}"

FS = """
layout(early_fragment_tests) in;
in vec3 wp; in vec3 wn; in vec3 lp; in vec3 ln; in vec2 uv; flat in int obj;
layout(location=0) out vec4 col;
uniform sampler2D objs; uniform sampler2DArray tex; uniform sampler2DArray nrmtex; uniform sampler2DArray prints;
uniform sampler2DShadow smap; uniform sampler2D cube; uniform sampler2D refl;
uniform vec3 eye; uniform vec3 fwd; uniform float zsign; const int mode=MODE;  // 0 picture 1 mirror 2 cube
uniform int nl; uniform vec3 Lp[4]; uniform vec3 Ld[4]; uniform vec3 Lc[4]; uniform vec4 Ls[4]; uniform mat4 Lm[4];
uniform vec3 Ad; uniform mat4 Am; uniform vec3 Aup; uniform vec3 Amid; uniform vec3 Adn; uniform float Aw; uniform int Ai;
uniform vec4 jit; uniform vec2 res; uniform float clock; uniform vec3 probe; uniform vec3 boxmin; uniform vec3 boxmax;
const float PI=3.14159265;
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 amb(vec3 d){return d.z>0.?mix(Amid,Aup,d.z):mix(Amid,Adn,-d.z);}
vec3 spec(vec3 n,vec3 v,vec3 l,float r,vec3 f0){
 vec3 h=normalize(v+l);float a=r*r,a2=a*a,nh=max(dot(n,h),0.),nv=max(dot(n,v),1e-3),nl_=max(dot(n,l),0.);
 float d=nh*nh*(a2-1.)+1.;float D=a2/(PI*d*d);float k=(r+1.)*(r+1.)/8.;
 float G=1./((nv*(1.-k)+k)*(nl_*(1.-k)+k));vec3 F=f0+(1.-f0)*pow(1.-max(dot(v,h),0.),5.);
 return F*min(D,400.)*G*.25*nl_;}
vec3 envs(vec3 p,vec3 r,float rough){
 vec3 a=(boxmax-p)/r,b=(boxmin-p)/r,m=max(a,b);float t=min(min(m.x,m.y),m.z);vec3 d=p+r*t-probe;
 d=normalize(d);return textureLod(cube,vec2(atan(d.y,d.x)/(2.*PI)+.5,acos(clamp(d.z,-1.,1.))/PI),rough*5.).rgb;}
float shadow(int i,mat4 M,vec3 p){vec4 q=M*vec4(p,1.);vec3 s=q.xyz/q.w*.5+.5;
 if(s.z>1.||any(lessThan(s.xy,vec2(0)))||any(greaterThan(s.xy,vec2(1))))return 1.;
 float e=.8/textureSize(smap,0).x;s.xy=(clamp(s.xy,.002,.998)+vec2(i%2,i/2))*.5;if(mode!=0)return texture(smap,vec3(s.xy,s.z));return .5*(texture(smap,vec3(s.xy+vec2(e,e*.4),s.z))+texture(smap,vec3(s.xy-vec2(e,e*.4),s.z)));}
void main(){
 vec4 A=texelFetch(objs,ivec2(3,obj),0),B=texelFetch(objs,ivec2(4,obj),0),E=texelFetch(objs,ivec2(5,obj),0),T=texelFetch(objs,ivec2(6,obj),0),Q=texelFetch(objs,ivec2(7,obj),0);
 vec3 e=eye; if(mode==1)e.z=-e.z;
 vec3 n=dot(wn,wn)>1e-20?normalize(wn):vec3(0,0,1),v=normalize(e-wp); const int ty=TY;
 if(dot(n,v)<0.&&(ty==2||ty==6))n=-n;
 vec3 base=A.rgb; float rough=A.w,metal=B.x,coat=B.y,sheen=B.z; vec3 emi=E.rgb;
 vec3 gn=n;
 if(T.x>=0.){                                        // surface texture on the main axis of the object
  vec3 an=abs(ln);vec2 st;vec3 tx,ty_; vec3 s=lp; if(ty==4)s=wp;
  if(an.z>an.x&&an.z>an.y){st=s.xy;tx=vec3(1,0,0);ty_=vec3(0,1,0);}else if(an.x>an.y){st=s.yz;tx=vec3(0,1,0);ty_=vec3(0,0,1);}else{st=s.xz;tx=vec3(1,0,0);ty_=vec3(0,0,1);}
  st*=T.y; vec4 c=texture(tex,vec3(st,T.x)); base*=mix(vec3(1),c.rgb*2.,ty==4?1.:.85); rough=clamp(rough*(.45+1.1*c.a),.05,1.);
  if(T.z>0.){vec3 k=texture(nrmtex,vec3(st,T.x)).xyz*2.-1.; vec3 a=texelFetch(objs,ivec2(0,obj),0).xyz,b=texelFetch(objs,ivec2(1,obj),0).xyz,cc=texelFetch(objs,ivec2(2,obj),0).xyz;
   vec3 wt=normalize(vec3(dot(a,tx),dot(b,tx),dot(cc,tx))),wb=normalize(vec3(dot(a,ty_),dot(b,ty_),dot(cc,ty_)));
   n=normalize(n+T.z*(wt*k.x+wb*k.y));}
 }
 if(ty==0){float wear=.55*ns(lp*3.7+wp*.2+7.)+.45*ns(lp*17.);rough=clamp(rough*(.75+.55*wear),.04,1.);base*=.88+.24*wear;}
 float trans=0.;
 if(E.w>=0.){vec4 p=texture(prints,vec3(uv,E.w)); if(uv.x>=0.&&uv.x<=1.){ base=mix(base,p.rgb,p.a); if(Q.w>0.)emi+=p.rgb*p.a*Q.w; }}
 if(ty==2){base*=.93+.1*ns(lp*vec3(90,90,1))+.05*ns(lp*11.);trans=.35;}
 if(ty==5){                                          // speaker grille: lit bars follow the voice; Q.x level, emi colour
  vec2 g=uv*vec2(9.,5.);vec2 f=abs(fract(g)-.5);float bar=smoothstep(.44,.36,f.x)*smoothstep(.40,.28,f.y);
  float c=abs(floor(g.x)-4.)/4.,r=abs(floor(g.y)-2.)/2.;float on=smoothstep(0.,.25,Q.x*1.25-c*.75-r*Q.y*.45+.05)*step(.03,Q.x+.1);
  emi*=bar*(.05+on);base*=.25+.4*bar;}
 if(ty==1){                                          // the eye: a glass dome over a deep iris. Q.xy gaze, Q.z pupil, Q.w glow
  vec3 a=normalize(texelFetch(objs,ivec2(0,obj),0).xyz),b=normalize(vec3(0));
  vec3 X=normalize(vec3(texelFetch(objs,ivec2(0,obj),0).x,texelFetch(objs,ivec2(1,obj),0).x,texelFetch(objs,ivec2(2,obj),0).x));
  vec3 Y=normalize(vec3(texelFetch(objs,ivec2(0,obj),0).y,texelFetch(objs,ivec2(1,obj),0).y,texelFetch(objs,ivec2(2,obj),0).y));
  vec3 Z=normalize(vec3(texelFetch(objs,ivec2(0,obj),0).z,texelFetch(objs,ivec2(1,obj),0).z,texelFetch(objs,ivec2(2,obj),0).z));
  // local axes: the eye looks along -y; plane of the iris at y=-0.62 of the ball, seen through glass
  vec3 rv=refract(-v,n,1./1.35);vec3 d=vec3(dot(rv,X),dot(rv,Y),dot(rv,Z));
  vec3 g=normalize(vec3(Q.x,-1.,Q.y));vec3 gx=normalize(cross(g,vec3(0,0,1))),gz=cross(gx,g);
  float tt=(.60-dot(lp,g))/min(dot(d,g),-.05);vec3 h=lp+d*max(tt,0.);vec2 k=vec2(dot(h,gx),dot(h,gz));
  float R=length(k),th=atan(k.y,k.x),ir=.50,pu=.20*Q.z;
  float fib=ns(vec3(cos(th)*9.,sin(th)*9.,R*3.))*.6+ns(vec3(cos(th)*26.,sin(th)*26.,R*2.))*.4;
  float u=clamp((R-pu)/(ir-pu),0.,1.);
  vec3 iris=mix(emi*1.25+.02,emi*.35,u)*(.35+1.1*fib)*(1.-.75*smoothstep(.82,1.,u));
  iris+=emi*1.6*smoothstep(.10,.0,abs(u-.18))*fib;
  float ap=0.;for(int i=0;i<1;i++){ap=smoothstep(pu*1.02,pu*.94,R);}
  vec3 scl=vec3(.86,.80,.68)*(.75+.25*smoothstep(1.,.5,R))-.10*vec3(0,1,1)*smoothstep(.6,1.,ns(vec3(k*7.,2.))*smoothstep(.55,.95,R)*1.6);
  float inI=smoothstep(ir+.012,ir-.012,R);
  base=mix(scl,vec3(.012),inI);emi=mix(vec3(0),iris*(1.-ap),inI)*Q.w; emi*=smoothstep(-.1,.5,-dot(normalize(lp),vec3(0,1,0))+.35);
  rough=.055;coat=1.;metal=0.;}
 if(ty==3){float f=pow(max(dot(n,v),0.),1.5);emi*=.55+1.1*f;rough=.12;coat=.8;}
 vec3 f0=mix(vec3(.04),base,metal),dif=base*(1.-metal);
 vec3 L=vec3(0);
 float bias=.012;
 for(int i=0;i<nl;i++){
  vec3 l=Lp[i]-wp;float d2=dot(l,l);l/=sqrt(d2);float c=dot(-l,Ld[i]);float cone=smoothstep(Ls[i].x,Ls[i].y,c);
  if(cone<=0.)continue; float ndl=dot(n,l),g=dot(gn,l);
  float sh=shadow(i,Lm[i],wp+gn*sign(g)*bias+l*.004);
  vec3 I=Lc[i]*cone/d2*(.55+.45*smoothstep(Ls[i].x,1.,c));
  if(g>0.&&ndl>0.){L+=I*sh*(dif/PI*ndl+(TY==6?vec3(0):spec(n,v,l,max(rough,.09),f0)));
   if(TY!=6&&TY!=2&&coat>0.)L+=I*sh*coat*spec(gn,v,l,.10,vec3(.04));
   if((TY==6||TY==0)&&sheen>0.)L+=I*sh*base*sheen*pow(1.-max(dot(n,v),0.),2.5)*ndl*.6;}
  else if(trans>0.)L+=I*sh*dif*vec3(1.,.82,.6)*trans/PI*max(-ndl,0.);
 }
 {float nd=dot(n,Ad);float sh=shadow(Ai,Am,wp+gn*.02);vec3 am=amb(Ad)*4.*Aw;L+=dif*am*max(nd,0.)*sh;
  L+=dif*amb(n)*.10; if(trans>0.)L+=dif*am*trans*max(-nd,0.)*sh;}
 float occ=.45+.55*clamp(wp.z*1.2,0.,1.);
 if(mode!=2&&TY!=6&&TY!=2){
  vec3 r=reflect(-v,n);float fr=pow(1.-max(dot(n,v),0.),5.);
  if(ty==4){
   vec2 s=gl_FragCoord.xy/res; float dist=length(e-wp);
   vec2 o=(n.xy-gn.xy)*vec2(.10,.22)+jit.zw*rough*vec2(.05,.14);
   if(mode==0){vec3 R=textureLod(refl,s+o,rough*3.5).rgb;L+=R*(f0+(1.-f0)*fr)*mix(vec3(1),vec3(1.),metal)*(1.-.55*rough)*1.5+R*coat*(.05+.95*fr)*.75;}
  }else{
   vec3 jv=normalize(r+rough*rough*.8*vec3(jit.z,jit.w,jit.x));
   L+=envs(wp,jv,rough)*(f0+(max(vec3(1.-rough),f0)-f0)*fr)*occ;
   if(coat>0.)L+=envs(wp,reflect(-v,gn),.06)*coat*(.04+.96*fr)*occ;}
 }
 L+=emi; if(any(isnan(L))||any(isinf(L)))L=vec3(0);
 col=vec4(min(L,vec3(60.)),dot(wp-e,mode==1?vec3(fwd.xy,-fwd.z):fwd));
}"""

VQ = "#version 430\nin vec2 p; out vec2 uv; void main(){uv=p*.5+.5;gl_Position=vec4(p,0,1);}"
FS_ACC = """
#version 430
in vec2 uv; out vec4 col; uniform sampler2D src; uniform vec4 dofp; uniform float w; uniform float rot; uniform vec2 px;
// dofp: aperture*focal in pixels, 1/focus, 1/sqrt(passes), on
float coc(float z){return abs(1./max(z,.05)-dofp.y)*dofp.x;}
void main(){vec4 c=texture(src,uv);
 if(dofp.w>.5){float r=min(coc(c.a)*dofp.z*1.25,14.);
  vec3 s=c.rgb;float n=1.;
  for(int i=0;i<7;i++){float a=rot+float(i)*2.39996;float q=sqrt((float(i)+.6)/7.);
   vec2 o=vec2(cos(a),sin(a))*q; vec4 k=texture(src,uv+o*max(r,2.)*px);float rk=min(coc(k.a)*dofp.z*1.25,14.);
   float g=smoothstep(0.,1.,min(rk,r+2.)-q*max(r,2.)+.5); s+=k.rgb*g;n+=g;}
  c.rgb=s/n;}
 col=vec4(c.rgb,1./max(c.a,.05))*w;}"""
FS_FOG = """
#version 430
in vec2 uv; out vec4 col; uniform sampler2D src; uniform sampler2DShadow smap;
uniform vec3 eye,fwd,rt,up; uniform vec2 tanh_; uniform vec2 shear; uniform int nl; uniform vec3 Lp[4],Ld[4],Lc[4]; uniform vec4 Ls[4]; uniform mat4 Lm[4];
uniform float j; uniform float dens; uniform float w; uniform float clock;
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec2 q=uv*2.-1.;vec3 d=fwd+rt*q.x*tanh_.x+up*q.y*tanh_.y;float z=min(texture(src,uv).a,22.);
 vec3 s=vec3(0);const int N=6;float k=fract(j+fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))));
 for(int i=0;i<N;i++){float t=z*(float(i)+k)/float(N);vec3 p=eye+d*t;
  float m=.35+1.3*ns(p*.8+vec3(clock*.12,0.,-clock*.05))*ns(p*2.3+vec3(0,clock*.1,0));
  for(int l=0;l<nl;l++){vec3 v=Lp[l]-p;float d2=dot(v,v);v/=sqrt(d2);float c=dot(-v,Ld[l]);float cone=smoothstep(Ls[l].x,Ls[l].y,c);if(cone<=0.)continue;
   vec4 h=Lm[l]*vec4(p,1.);vec3 u=h.xyz/h.w*.5+.5;float sh=any(greaterThan(abs(u.xy-.5),vec2(.5)))?1.:texture(smap,vec3((u.xy+vec2(l%2,l/2))*.5,u.z-.0004));
   float hg=.6+.9*pow(max(dot(normalize(d),v),0.),4.);
   s+=Lc[l]*cone*sh*m*hg*Ls[l].z/(d2+1.5);}}
 col=vec4(s*dens*z/float(N)*w,0.);}"""


def look_at(eye, to, roll=0.0):
    f = np.asarray(to, float) - np.asarray(eye, float)
    f /= np.linalg.norm(f) + 1e-9
    up = np.array([0, 0, 1.0]) if abs(f[2]) < 0.995 else np.array([0, 1.0, 0])
    r = np.cross(f, up)
    r /= np.linalg.norm(r)
    u = np.cross(r, f)
    c, s = math.cos(math.radians(roll)), math.sin(math.radians(roll))
    return r * c + u * s, u * c - r * s, f


def view(eye, r, u, f):
    m = np.eye(4)
    m[0, :3], m[1, :3], m[2, :3] = r, u, -f
    m[:3, 3] = -m[:3, :3] @ np.asarray(eye, float)
    return m


def persp(tx, ty, near, far, sx=0.0, sy=0.0):
    m = np.zeros((4, 4))
    m[0, 0], m[1, 1] = 1 / tx, 1 / ty
    m[0, 2], m[1, 2] = sx, sy
    m[2, 2], m[2, 3] = -(far + near) / (far - near), -2 * far * near / (far - near)
    m[3, 2] = -1
    return m


def ortho(r, near, far):
    m = np.eye(4)
    m[0, 0] = m[1, 1] = 1 / r
    m[2, 2], m[2, 3] = -2 / (far - near), -(far + near) / (far - near)
    return m


def halton(i, b):
    f, r = 1.0, 0.0
    while i:
        f /= b
        r += f * (i % b)
        i //= b
    return r


def disc(i, n, turn=0.0):
    a = i * 2.399963 + turn
    q = math.sqrt((i + 0.5) / n)
    return q * math.cos(a), q * math.sin(a)


class Renderer:
    def __init__(self, pack, width=W, height=H, shadow=1024):
        self.c = c = moderngl.create_standalone_context(backend="egl", require=430)
        self.w, self.h, self.sr = width, height, shadow
        P = lambda v, f: c.program(vertex_shader=v, fragment_shader=f)
        self.pa, self.pf = P(VQ, FS_ACC), P(VQ, FS_FOG)
        self.pack = pack
        self.n = pack["count"]
        self.objs = c.texture((ROWS, self.n), 4, dtype="f4")
        self.objs.filter = (moderngl.NEAREST, moderngl.NEAREST)
        self.vaos, self.progs = [], {}
        if all("type" in m for m in pack["draws"]):
            self._shapes(None)
        q = c.buffer(np.array([-1, -1, 1, -1, -1, 1, 1, 1], "f4").tobytes())
        self.qa, self.qf = c.vertex_array(self.pa, [(q, "2f", "p")]), c.vertex_array(self.pf, [(q, "2f", "p")])

        def arr(a):
            t = c.texture_array((a.shape[2], a.shape[1], a.shape[0]), 4, a.tobytes())
            t.build_mipmaps()
            t.filter = (moderngl.LINEAR_MIPMAP_LINEAR, moderngl.LINEAR)
            return t
        self.tex, self.nrm, self.prints = arr(pack["tex"]), arr(pack["nrm"]), arr(pack["prints"])
        self.prints.repeat_x = self.prints.repeat_y = False
        self.col = c.texture((width, height), 4, dtype="f2")
        self.fbo = c.framebuffer([self.col], c.depth_renderbuffer((width, height)))
        rw, rh = width // 2, height // 2
        self.rcol = c.texture((rw, rh), 4, dtype="f2")
        self.rfbo = c.framebuffer([self.rcol], c.depth_renderbuffer((rw, rh)))
        self.rcol.repeat_x = self.rcol.repeat_y = False
        self.col.repeat_x = self.col.repeat_y = False
        self.acc = c.texture((width, height), 4, dtype="f4")
        self.afbo = c.framebuffer([self.acc])
        self.fog = c.texture((width // 4, height // 4), 4, dtype="f4")
        self.ffbo = c.framebuffer([self.fog])
        # shadow maps: the lamps of this pass and the room light, four quarters of one picture
        self.smap = c.depth_texture((shadow * 2, shadow * 2))
        self.smap.compare_func = "<="
        self.smap.filter = (moderngl.LINEAR, moderngl.LINEAR)
        self.sfbo = c.framebuffer(depth_attachment=self.smap)
        self.cs = 96
        self.cface = c.texture((self.cs, self.cs), 4, dtype="f2")
        self.cfbo = c.framebuffer([self.cface], c.depth_renderbuffer((self.cs, self.cs)))
        self.env = c.texture((256, 128), 4, dtype="f2")
        self.env.write(np.zeros((128, 256, 4), "f2").tobytes())
        self.env.build_mipmaps()
        self.env.filter = (moderngl.LINEAR_MIPMAP_LINEAR, moderngl.LINEAR)
        self.env.repeat_y = False
        self._env_lookup()

    def _shapes(self, O):
        """buffers and programs; the surface type comes from the shape ("type") or from the first object that uses it"""
        c = self.c
        P = lambda v, f: c.program(vertex_shader=v, fragment_shader=f)
        self.progs = {}                                  # one program per surface type and use: the processor pays for every branch

        def prog(ty, mode):
            if (ty, mode) not in self.progs:
                h = f"#version 430\n#define TY {ty}\n#define MODE {max(mode, 0)}\n"
                self.progs[ty, mode] = P(h + VS, h + (FS if mode >= 0 else FS_DEPTH))
            return self.progs[ty, mode]

        def bind(p, vb, ob):
            f, names = [], []
            for name, k in (("in_pos", 3), ("in_nrm", 3), ("in_uv", 2)):
                if name in p:
                    f.append(f"{k}f")
                    names.append(name)
                else:
                    f.append(f"{k * 4}x")
            return [(vb, " ".join(f), *names), (ob, "1f/i", "in_obj")]
        for m in self.pack["draws"]:
            vb = c.buffer(np.hstack([m["pos"], m["nrm"], m["uv"]]).astype("f4").tobytes())
            ib = c.buffer(m["idx"].astype("i4").tobytes())
            ob = c.buffer(np.asarray(m["objs"], "f4").tobytes())
            os_ = c.buffer(np.asarray(m["objs"], "f4").tobytes())
            ce = (m["pos"].min(0) + m["pos"].max(0)) / 2
            ty = int(m["type"]) if "type" in m else int(O[m["objs"][0], 4, 3] + 0.5)
            mk = lambda mode, o: c.vertex_array(prog(ty, mode), bind(prog(ty, mode), vb, o), ib)
            self.vaos.append({0: mk(0, ob), 1: mk(1, ob), 2: mk(2, ob), "pre": mk(-1, ob), "sh": mk(-1, os_), "ids": np.asarray(m["objs"], int), "shadow": m.get("shadow", True), "ob": ob, "os": os_, "c": ce, "r": float(np.linalg.norm(m["pos"] - ce, axis=1).max()), "nm": 0, "ns": 0})

    FACES = [((1, 0, 0), (0, 0, 1)), ((-1, 0, 0), (0, 0, 1)), ((0, 1, 0), (0, 0, 1)), ((0, -1, 0), (0, 0, 1)), ((0, 0, 1), (0, 1, 0)), ((0, 0, -1), (0, 1, 0))]

    def _env_lookup(self):
        az = ((np.arange(256) + 0.5) / 256 - 0.5) * 2 * np.pi
        el = (np.arange(128) + 0.5) / 128 * np.pi
        A, E = np.meshgrid(az, el)
        d = np.stack([np.cos(A) * np.sin(E), np.sin(A) * np.sin(E), np.cos(E)], -1)
        best, idx = np.full(A.shape, -9.0), np.zeros(A.shape, int)
        for k, (f, up) in enumerate(self.FACES):
            f = np.array(f, float)
            r, u = np.cross(f, up), np.array(up, float)
            z = d @ f
            m = z > best
            best[m] = z[m]
            x = np.clip(((d @ r) / np.maximum(z, 1e-6) * 0.5 + 0.5) * self.cs, 0, self.cs - 1).astype(int)
            y = np.clip(((d @ u) / np.maximum(z, 1e-6) * 0.5 + 0.5) * self.cs, 0, self.cs - 1).astype(int)
            idx[m] = (k * self.cs * self.cs + y * self.cs + x)[m]
        self.eidx = idx

    def _draw(self, which):
        for v in self.vaos:
            n = v["ns" if which == "sh" else "nm"]
            if n:
                v[which].render(instances=n)

    def _cull(self, O, cam, probe_all):
        """only what the lens, the floor mirror or a lamp can see is drawn; hidden things (size 0) never"""
        r, u, f = look_at(cam["at"], cam["to"], cam.get("roll", 0))
        ty = math.tan(math.radians(cam["fov"]) / 2) * 1.08
        tx = ty * self.w / self.h + 0.02
        eye = np.asarray(cam["at"], float)
        for v in self.vaos:
            M = O[v["ids"], :3]
            s = np.sqrt((M[:, :, :3] ** 2).sum(1).max(1))
            p = M[:, :, :3] @ v["c"] + M[:, :, 3]
            R_ = s * v["r"] * (1.15 if v["r"] < 3 else 1.0) + cam["aperture"] * 2 + 0.05
            on = s > 1e-6
            see = np.zeros(len(p), bool)
            for sg in (1, -1):
                q = p * [1, 1, sg] - eye
                z = q @ f
                see |= (z > -R_) & (np.abs(q @ r) < np.maximum(z, 0) * tx + R_ * math.hypot(1, tx)) & (np.abs(q @ u) < np.maximum(z, 0) * ty + R_ * math.hypot(1, ty))
            a = v["ids"][on & see]
            near = np.linalg.norm(p - np.asarray(probe_all), axis=1) - R_ < 15
            b = v["ids"][on & near] if v["shadow"] else []
            v["nm"], v["ns"] = len(a), len(b)
            if len(a):
                v["ob"].write(a.astype("f4").tobytes())
            if len(b):
                v["os"].write(b.astype("f4").tobytes())
            v["all"] = v["ids"][on & near]

    def _all(self, modes, **k):
        for (ty, m), p in self.progs.items():
            if m in modes:
                self._set(p, **k)

    @staticmethod
    def _set(p, **k):
        for n, v in k.items():
            if n in p:
                q = p[n]
                if isinstance(v, np.ndarray):
                    q.write(v.astype("f4").tobytes())
                else:
                    q.value = v

    def frame(self, f, passes=24):
        """f: the picture as numbers. objects(u) -> (n, 8, 4) at shutter position u in 0..1; camera(u) -> dict; lights: list; room, haze, clock, probe, box"""
        c, G = self.c, moderngl
        if not self.vaos:
            self._shapes(f["objects"](0.5))
        cam0 = f["camera"](0.5)
        lights = [l for l in f["lights"] if max(l["color"]) > 1e-4]
        K = len(lights)
        per = min(2, max(K, 1))
        # which lamps burn in which pass; a lamp that is on in m of n passes counts n/m
        order = [[(i * per + k) % K for k in range(per)] if K else [] for i in range(passes)]
        cnt = np.zeros(max(K, 1))
        for o in order:
            for k in o:
                cnt[k] += 1
        seen = np.zeros(max(K, 1), int)
        ty = math.tan(math.radians(cam0["fov"]) / 2)
        self.afbo.clear()
        self.ffbo.clear()
        room = f["room"]
        self.tex.use(1), self.nrm.use(2), self.prints.use(3), self.env.use(5), self.rcol.use(6)
        for p in (*self.progs.values(), self.pf, self.pa):
            self._set(p, objs=0, tex=1, nrmtex=2, prints=3, smap=4, cube=5, refl=6, src=7)
        PIC = (0, 1, 2)
        self._all(PIC, res=(float(self.w), float(self.h)), Aup=tuple(room["up"]), Amid=tuple(room["mid"]), Adn=tuple(room["down"]), probe=tuple(f["probe"]), boxmin=tuple(f["box"][0]), boxmax=tuple(f["box"][1]))
        self._cull(f["objects"](0.5), cam0, f["focus"])
        perm = [(i * 7 + 3) % passes for i in range(passes)] if math.gcd(7, passes) == 1 else [(i * 11 + 3) % passes for i in range(passes)]
        for i in range(-1, passes):
            s = max(i, 0)
            u = (perm[s] + 0.5) / passes
            clock = f["clock"] + (u - 0.5) * f["shutter"]
            self.objs.write(f["objects"](u).astype("f4").tobytes())
            self.objs.use(0)
            cam = f["camera"](u)
            # shadow maps
            c.enable(G.DEPTH_TEST)
            c.disable(G.CULL_FACE | G.BLEND)
            c.depth_func = "<="
            self.sfbo.use()
            self.sfbo.clear(depth=1.0)
            Lp, Ld, Lc, Ls, Lm = (np.zeros((4, 3)), np.zeros((4, 3)), np.zeros((4, 3)), np.zeros((4, 4)), np.zeros((4, 4, 4)))
            self._all((-1,), zsign=1.0, clock=clock)
            use = order[s]
            for k, li in enumerate(use):
                l = lights[li]
                r_, u_, d_ = look_at(l["at"], l["to"])
                a, b = disc(seen[li], int(cnt[li]), li * 1.3)
                if i >= 0:
                    seen[li] += 1
                pos = np.asarray(l["at"], float) + (r_ * a + u_ * b) * l["radius"]
                half = math.radians(l["cone"] / 2)
                r2, u2, d2 = look_at(pos, l["to"])
                m = persp(math.tan(half * 1.04), math.tan(half * 1.04), 0.6, 26) @ view(pos, r2, u2, d2)
                Lp[k], Ld[k], Lc[k], Lm[k] = pos, d2, np.asarray(l["color"]) * (passes / cnt[li] if i >= 0 else K / per), m.T
                Ls[k] = (math.cos(half), math.cos(half * (1 - l.get("soft", 0.25))), l.get("beam", 1.0), 0)
                self.sfbo.viewport = ((k % 2) * self.sr, (k // 2) * self.sr, self.sr, self.sr)
                self._all((-1,), VP=m.T)
                self._draw("sh")
            z = 1 - 2 * (s + 0.5) / passes
            az = s * 2.399963 + 0.7
            q = math.sqrt(1 - z * z)
            ad = np.array([q * math.cos(az), q * math.sin(az), z])
            ctr = np.asarray(f["focus"], float)
            r_, u_, d_ = look_at(ctr + ad * 12, ctr)
            am = ortho(f.get("room_size", 6.0), 1, 26) @ view(ctr + ad * 12, r_, u_, d_)
            self.sfbo.viewport = (self.sr, self.sr, self.sr, self.sr)
            self._all((-1,), VP=am.T)
            self._draw("sh")
            self.smap.use(4)
            nl = len(use)
            jz, jw = disc(perm[s], passes, 0.9)
            self._all(PIC, nl=nl, Lp=Lp, Ld=Ld, Lc=Lc, Ls=Ls, Lm=Lm, Ad=tuple(ad), Am=am.T, Aw=1.0, Ai=3, jit=(halton(s + 1, 5) * 2 - 1, 0.0, jz, jw), clock=clock)
            if i < 0:                                   # what shiny things see: the room around the probe, once a frame
                faces = []
                self._all((2,), zsign=1.0, eye=tuple(f["probe"]))
                for v in self.vaos:
                    v["ob"].write(v["all"].astype("f4").tobytes()) if len(v["all"]) else None
                    v["nm"] = len(v["all"])
                self.cfbo.use()
                for fd, up in self.FACES:
                    self.cfbo.clear(*[x * 0.6 for x in room["mid"]], 30.0, depth=1.0)
                    fd, up = np.array(fd, float), np.array(up, float)
                    vm = persp(1, 1, 0.1, 40) @ view(f["probe"], np.cross(fd, up), up, fd)
                    self._all((2,), VP=vm.T, fwd=tuple(fd))
                    self._draw(2)
                    faces.append(np.frombuffer(self.cfbo.read(components=4, dtype="f2"), "f2").reshape(self.cs, self.cs, 4))
                e = np.stack(faces).reshape(-1, 4)[self.eidx]
                self.env.write(np.minimum(e, 24).astype("f2").tobytes())
                self.env.build_mipmaps()
                self.env.use(5)
                self._cull(f["objects"](0.5), cam0, f["focus"])
                continue
            r, up, fw = look_at(cam["at"], cam["to"], cam.get("roll", 0))
            tx = ty * self.w / self.h
            px, py = halton(s + 1, 2) - 0.5, halton(s + 1, 3) - 0.5
            lx, ly = disc(s, passes)
            R = cam["aperture"]
            fo = cam["focus"]
            eye = np.asarray(cam["at"], float) + (r * lx + up * ly) * R
            sx = -lx * R / (fo * tx) + px * 2 / self.w
            sy = -ly * R / (fo * ty) + py * 2 / self.h
            vp = persp(tx, ty, cam.get("near", 0.08), 60, sx, sy) @ view(eye, r, up, fw)
            self._all((0, 1), eye=tuple(eye), fwd=tuple(fw), VP=vp.T)
            if f.get("mirror", True):
                self.rfbo.use()
                self.rfbo.clear(0, 0, 0, 30, depth=1.0)
                c.enable_direct(0x3000)                  # cut at the floor
                self._all((-1,), VP=vp.T, zsign=-1.0)
                self._all((1,), zsign=-1.0)
                self.rfbo.color_mask = (False,) * 4
                self._draw("pre")
                self.rfbo.color_mask = (True,) * 4
                self._draw(1)
                c.disable_direct(0x3000)
                self.rcol.build_mipmaps()
                self.rcol.filter = (G.LINEAR_MIPMAP_LINEAR, G.LINEAR)
                self.rcol.use(6)
            self.fbo.use()
            self.fbo.clear(0, 0, 0, 40, depth=1.0)
            self._all((-1,), VP=vp.T, zsign=1.0)
            self.fbo.color_mask = (False,) * 4
            self._draw("pre")
            self.fbo.color_mask = (True,) * 4
            c.depth_func = "<="
            self._all((0,), zsign=1.0)
            self._draw(0)
            c.disable(G.DEPTH_TEST)
            c.enable(G.BLEND)
            c.blend_func = G.ONE, G.ONE
            self.col.use(7)
            self.afbo.use()
            ap = R * self.h / (2 * ty)
            self._set(self.pa, dofp=(ap, 1 / fo, 1 / math.sqrt(passes), 1.0 if R > 0 else 0.0), w=1.0 / passes, rot=s * 1.7, px=(1 / self.w, 1 / self.h))
            self.qa.render(G.TRIANGLE_STRIP)
            if f["haze"] > 0:
                self.ffbo.use()
                self._set(self.pf, eye=tuple(eye), fwd=tuple(fw), rt=tuple(r), up=tuple(up), tanh_=(tx, ty), nl=nl, Lp=Lp, Ld=Ld, Lc=Lc, Ls=Ls, Lm=Lm, j=(s * 0.618034) % 1, dens=f["haze"], w=1.0 / passes, clock=clock)
                self.qf.render(G.TRIANGLE_STRIP)
        img = np.frombuffer(self.afbo.read(components=4, dtype="f4"), "f4").reshape(self.h, self.w, 4)[::-1]
        fog = np.frombuffer(self.ffbo.read(components=4, dtype="f4"), "f4").reshape(self.h // 4, self.w // 4, 4)[::-1]
        return img, fog[..., :3]
