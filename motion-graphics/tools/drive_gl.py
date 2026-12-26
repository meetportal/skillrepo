"""Renderer of the drive films: a rasteriser on moderngl (llvmpipe is fine, no GPU needed).

One frame is the mean of N passes. Pass i has its own moment inside the shutter, its own place on the lens, its own sun
direction inside the solar disc, its own sky direction with a cached shadow map, its own group of street lamps and its own
alpha threshold. The same set is used for every frame, so nothing crawls. World positions stay flat in the shading; only the
vertex stage bends them (`curl`)."""
import json
import math
import pathlib

import cv2
import moderngl
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = ROOT / "out/drive/cache"
W, H = 1080, 1920
FMT, ATT = "3f4 3f4 2f4 4f4 3f4", ("pos", "nrm", "uv", "ext", "tint")   # ext: material, ao, seed, aux
STRIDE = 60
DECALS = ["emblem", "envelope", "invoice", "needles", "leaves", "grass", "puff", "arrow", "stamp", "paper", "emblemw"]
NCAR, NLAMP, NDYN = 8, 12, 12

COMMON = """
#version 430
#define PI 3.14159265
struct Mat { vec4 a; vec4 b; vec4 c; };
layout(std430, binding=0) readonly buffer Mats { Mat mats[]; };
uniform vec3 uCam; uniform vec4 uCurl0; uniform vec4 uCurl1; uniform vec4 uCurl2;   // origin.xyz, curvature ; dir.xy, start, thetamax ; zoom out, flatten, map, map from
vec3 curl(vec3 p, out float th, out float sc){
  th = 0.; sc = 1.; float k = uCurl0.w; if(k < 1e-6) return p;
  vec2 d = uCurl1.xy; float a = dot(p.xy-uCurl0.xy, d) - uCurl1.z; if(a <= 0.) return p;
  float a0 = a; if(uCurl2.x > 1e-6){ sc = 1./(1.+uCurl2.x*a); a = log(1.+uCurl2.x*a)/uCurl2.x; vec2 sd = vec2(d.y,-d.x); float l = dot(p.xy-uCurl0.xy, sd); p.xy = uCurl0.xy + sd*l*sc + d*(a+uCurl1.z); p.z *= sc; }
  th = min(a*k, uCurl1.w); float rest = a - th/k; float z = p.z; float R = 1./k;
  float al = (R - z)*sin(th) + rest*cos(th); float up = R - (R - z)*cos(th) + rest*sin(th);
  vec2 q = p.xy + d*(al - a); return vec3(q, up); }
"""

VERT = COMMON + """
in vec3 pos; in vec3 nrm; in vec2 uv; in vec4 ext; in vec3 tint;
uniform mat4 uVP; uniform mat4 uM; uniform float uNear; uniform vec3 uPaint; uniform vec3 uPaint2; uniform float uTime; uniform vec3 uGlow; uniform float uWind;
out vec3 vW; out vec3 vN; out vec2 vUV; flat out vec4 vX; out vec3 vT; out vec3 vV; out float vAO; out float vTh; out float vSc;
void main(){
  vec4 w = uM*vec4(pos,1.); int m = int(ext.x+.5); float kind = mats[m].b.w;
  if(kind > 3.5 && kind < 4.5){ float s = sin(uTime*1.7+ext.z*40.+w.x*.3)*uWind; w.xy += vec2(s, s*.6)*.05*max(ext.w,0.); }
  vec3 n = mat3(uM)*nrm; float th; vec3 q = w.xyz; if(uCurl2.y > 0.){ float t2; float s2; curl(vec3(q.xy,0.), t2, s2); q.z *= 1.-uCurl2.y*smoothstep(uCurl2.w-.1, uCurl2.w+.45, t2); } vec3 p = curl(q, th, vSc);
  vec3 v = uCam - p; float a = dot(v.xy, uCurl1.xy); vec2 side = v.xy - uCurl1.xy*a;
  float c = cos(th), s = sin(th); vec3 vl = vec3(side + uCurl1.xy*(a*c + v.z*s), -a*s + v.z*c);
  vW = w.xyz; vN = n; vUV = uv; vX = ext; vT = tint; vV = th > 0. ? vl : v; vAO = ext.y; vTh = th;
  gl_Position = uVP*vec4(p,1.); gl_Position.z -= mats[m].c.w*(.0015+.0002*gl_Position.w)*2.*uNear/max(gl_Position.w,.2);
  gl_ClipDistance[0] = w.z - CLIPZ;
}
"""

FRAG = COMMON + """
in vec3 vW; in vec3 vN; in vec2 vUV; flat in vec4 vX; in vec3 vT; in vec3 vV; in float vAO; in float vTh; in float vSc;
layout(location=0) out vec4 oC;
uniform sampler2DArray tDiff; uniform sampler2DArray tNor; uniform sampler2DArray tDec; uniform sampler2D tMirror; uniform sampler2D tNoise;
uniform sampler2D tSky; uniform sampler2D tSky2; uniform samplerCube tProbe;
uniform sampler2DShadow tSun; uniform sampler2DShadow tHemi; uniform mat4 uSunVP; uniform mat4 uHemiVP;
uniform vec3 uSunDir, uSunCol, uHemiDir, uHemiCol, uSkyAvg, uFogCol, uFogSun; uniform vec4 uFog;   // density, height falloff, base z, mie
uniform vec4 uSkyP; uniform vec4 uSkyP2; uniform float uSkyMix; uniform vec3 uSkyTint, uSkyTint2, uHazeCol; uniform float uHaze;
uniform vec4 uWet;    // wetness, puddles, ripple, mirror on
uniform vec3 uPaint, uPaint2, uGlow; uniform float uBase, uTime, uAlpha, uLod, uWin; uniform vec2 uRes; uniform vec2 uJit;
uniform int uNL; uniform vec4 uLP[NL]; uniform vec4 uLC[NL];       // pos, radius ; colour, weight
uniform int uND; uniform vec4 uDP[ND]; uniform vec4 uDC[ND]; uniform vec4 uDD[ND];   // dynamic: pos,radius ; colour ; dir, cos
uniform int uNV; uniform vec4 uVP0[NC]; uniform vec4 uVP1[NC];     // vehicles: pos, half length ; dir.xy, half width, height
uniform vec4 uRt[8]; uniform vec4 uRc[8];   // routes: head, tail, width, pulse ; colour, search
uniform float uMap, uMapFrom, uLampGlow, uRgl; uniform vec3 uMarch;
float hash(float n){ return fract(sin(n*127.1)*43758.5453); }
float hash2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
vec2 eq(vec3 d){ return vec2(atan(d.x,d.y)/(2.*PI)+.5, .5-asin(clamp(d.z,-1.,1.))/PI); }
vec3 skyOne(sampler2D t, vec4 p, vec3 tint, vec3 d, float lod){ vec2 u = eq(d); u.x = fract(u.x+p.x); return textureLod(t,u,lod).rgb*tint; }
vec3 sky(vec3 d, float lod){ vec3 q = vec3(d.xy, abs(d.z)); vec3 c = skyOne(tSky,uSkyP,uSkyTint,q,lod); if(uSkyMix > 0.) c = mix(c, skyOne(tSky2,uSkyP2,uSkyTint2,q,lod), uSkyMix);
  float h = exp(-max(q.z,0.)*uHaze); return mix(c, uHazeCol, h*.92); }
float at_(float x){ float a = abs(x); float r = 1.5707963*a*(.596227+a)/(1.+a*(1.192454+a)); return x < 0. ? -r : r; }   // quick arc tangent
float inscat(vec3 q, vec3 rd, float D){ float b = dot(q,rd); float h = sqrt(max(dot(q,q)-b*b,.02)); float ih = 1./h; return (at_((D-b)*ih)+at_(b*ih))*ih; }
vec3 fogged(vec3 c, vec3 rd, float D, vec3 V0){   // V0 camera in shading space
  float z0 = V0.z - uFog.z, dz = rd.z*D; float k = uFog.y; float f = abs(dz*k) > .001 ? (1.-exp(-dz*k))/(dz*k) : 1.;
  float tau = uFog.x*D*exp(-max(z0,0.)*k)*f; float T = exp(-min(tau,30.));
  float mu = max(dot(rd,uSunDir),0.); vec3 ins = uFogCol + uFogSun*(pow(mu,8.)*.5+pow(mu,64.)*1.5+.08);
#ifdef MAIN
  if(uMarch.x > 0.){ float lit = 0.; float far = min(D,uMarch.y); for(int i=0;i<3;i++){ vec3 p = V0+rd*far*(float(i)+uMarch.z)/3.; vec4 s = uSunVP*vec4(p,1.); vec3 u = s.xyz*.5+.5; lit += any(greaterThan(abs(s.xyz),vec3(.99))) ? 1. : texture(tSun,vec3(u.xy,u.z-.0006)); } ins = uFogCol + uFogSun*(pow(mu,8.)*.5+pow(mu,64.)*1.5+.08)*mix(1.,lit/3.,uMarch.x); }
#endif
  c = c*T + ins*(1.-T);
  vec3 g = vec3(0.); float Dg = min(D, 160.);
  for(int i=0;i<uNL;i++){ vec3 q = uLP[i].xyz - V0; g += uLC[i].rgb*uLC[i].w*inscat(q,rd,Dg)*exp(-length(q)*uFog.x*.8); }
  for(int i=0;i<uND;i++){ vec3 q = uDP[i].xyz - V0; float sp = uDD[i].w > -.5 ? .12 : .5; g += uDC[i].rgb*inscat(q,rd,Dg)*sp; }
  return c + g*uLampGlow; }
vec3 lampSum(vec3 P, vec3 N, vec3 V, float rough, float f0, out vec3 spec){ vec3 s = vec3(0.); spec = vec3(0.);
  float a2 = max(rough*rough,.02); a2 *= a2;
  for(int i=0;i<uNL;i++){ vec3 l = uLP[i].xyz-P; float d2 = dot(l,l); float r = uLP[i].w; if(d2 > r*r) continue; l /= sqrt(d2); float w = 1.-d2/(r*r); vec3 c = uLC[i].rgb*uLC[i].w*w*w/(d2+.6);
    float nl = max(dot(N,l),0.); s += c*(nl*.9+.02); vec3 h = normalize(l+V); float nh = max(dot(N,h),0.); float q = nh*nh*(a2-1.)+1.; spec += c*nl*f0*min(a2/(q*q)*.25,30.); }
  for(int i=0;i<uND;i++){ vec3 l = uDP[i].xyz-P; float d2 = dot(l,l); float r = uDP[i].w; if(d2 > r*r) continue; l /= sqrt(d2); float w = 1.-d2/(r*r); float sp = 1.;
    if(uDD[i].w > -.5){ float c = dot(-l,uDD[i].xyz); sp = smoothstep(uDD[i].w, mix(uDD[i].w,1.,.75), c); }
    vec3 c = uDC[i].rgb*sp*w*w/(d2+.5); float nl = max(dot(N,l),0.); s += c*nl; vec3 h = normalize(l+V); float nh = max(dot(N,h),0.); float q = nh*nh*(a2-1.)+1.; spec += c*nl*f0*min(a2/(q*q)*.25,30.); }
  return s; }
float carShade(vec3 P){ float o = 1.; for(int i=0;i<uNV;i++){ vec3 q = P-uVP0[i].xyz; if(dot(q.xy,q.xy) > 60.) continue; vec2 d = uVP1[i].xy; float al = abs(dot(q.xy,d)) - uVP0[i].w, ac = abs(q.x*d.y-q.y*d.x) - uVP1[i].z;
    float e = length(max(vec2(al,ac),0.)); float in_ = min(max(al,ac),0.); float z = max(q.z,0.); float k = exp(-e*e/(.25+z*.6))*.55 + .35*smoothstep(0.,-.35,in_); o *= 1.-k*exp(-z*1.6)*1.0; } return o; }
float shadow(sampler2DShadow t, mat4 m, vec3 P, float bias){ vec4 s = m*vec4(P,1.); if(any(greaterThan(abs(s.xyz),vec3(.99)))) return 1.; vec3 u = s.xyz*.5+.5; return texture(t, vec3(u.xy,u.z-bias)); }
vec3 room(vec2 uv, vec2 size, vec3 vd, float seed, out float lit){   // vd: view ray in window space (x right, y up, z into the room)
  float r = seed > 999. ? -1. : seed < 0. ? 2. : hash(seed); lit = step(r, uWin); seed = abs(seed); vec3 warm = mix(vec3(1.,.62,.28), vec3(.75,.88,1.), step(.8,hash(seed+3.))); warm = mix(warm, vec3(1.,.45,.2), step(.9,hash(seed+5.)));
  float dep = 3.2+2.*hash(seed+1.); vec3 o = vec3((uv-.5)*size,0.); vec3 half_ = vec3(max(size.x*.5+.5,1.7),1.45,dep);
  o.y -= .1; vec3 tt = vec3((sign(vd.x)*half_.x-o.x)/(abs(vd.x)<1e-4?1e-4:vd.x), (sign(vd.y)*half_.y-o.y)/(abs(vd.y)<1e-4?1e-4:vd.y), dep/max(vd.z,1e-3));
  float t = min(tt.x,min(tt.y,tt.z)); vec3 h = o+vd*t; vec3 wall = mix(vec3(.75,.68,.58), vec3(.5,.6,.62)*1.1, hash(seed+7.)); float l;
  vec3 lp = vec3((hash(seed+9.)-.5)*1.5, 1.0, dep*.55); float d2 = dot(h-lp,h-lp); l = 1.1/(.5+d2)+.12; vec3 c = wall*l;
  if(t == tt.z){ float sh = step(.5,hash(floor(h.x*1.3)+seed*7.))*step(h.y,-.1-.5*hash(floor(h.x*1.3)+seed)); c *= mix(1.,.25,sh); float pic = step(abs(h.x-.6),.38)*step(abs(h.y-.35),.28); c = mix(c, vec3(hash(seed+11.),.4,.35)*l*.7, pic); }
  else if(t == tt.y && vd.y < 0.) c *= vec3(.5,.36,.26); 
  float cur = hash(seed+13.); if(cur > .45){ float e = abs(uv.x-.5)*2.; float cv = smoothstep(.55+.35*hash(seed+15.),.6+.35*hash(seed+15.),e); float fold = .75+.25*sin(uv.x*60.); c = mix(c, warm*.55*fold, cv*.92); }
  if(cur < .18){ float bl = step(uv.y, 1.) * step(1.-uv.y, .3+.6*hash(seed+17.)); c = mix(c, vec3(.62,.55,.45)*(.8+.2*sin(uv.y*90.)), bl); }
  return c*warm*(.35+.9*hash(seed+21.)); }
void main(){
  int mi = int(vX.x+.5); Mat m = mats[mi]; float kind = m.b.w; vec3 V = normalize(vV); float D = length(vV); vec3 rd = -V; vec3 V0 = vW + vV; vec3 N = normalize(vN); vec3 P = vW;
  if(!gl_FrontFacing && kind != 8.) N = -N; vec3 Ng = N; vec3 alb = m.a.rgb*vT; float rough = m.b.x, metal = m.b.y; vec3 emit = m.c.rgb*vT; float cc = 0.; float ao = vAO; float f0 = .04; float trans = 0.;
  if(kind == 8.){   // route light: uv = across in metres, along in metres ; aux = route index
    int ri = int(vX.w+.5); vec4 r = uRt[ri]; float s = vUV.y; if(s > r.x || s < r.y) discard; float wd = r.z/max(vSc,.16); float x = abs(vUV.x)/wd; if(x > 3.4) discard;
    float aw = clamp(fwidth(x)*.8,.01,.5); float edge = smoothstep(.16+aw,.10,abs(x-.86)); float inn = smoothstep(1.,.96,x); float far = clamp(D/60.,0.,1.)*step(vSc,.999)+smoothstep(50.,110.,D);
    float per = 3.4; float c0 = fract((s - uTime*r.w + abs(vUV.x)*.75)/per); float ch = smoothstep(.0,.05,c0)*smoothstep(.46,.41,c0); ch = mix(ch,.62,clamp(far,0.,1.));
    float gl = (exp(-x*x*.9)*.16 + exp(-abs(x)*1.2)*.05)*smoothstep(3.3,1.2,x)*uRgl; float head = exp(-(r.x-s)*.10)*uRc[ri].w; float fade = smoothstep(0.,3.,s-r.y);
    float I = max(edge*.9, inn*ch*(.55+.45*x)) + inn*.10; float al = clamp(I*1.15,0.,1.); vec3 rc = uRc[ri].rgb; vec3 c = rc*(I + gl)*(1.+2.5*head)*fade + vec3(dot(rc,vec3(.33)))*edge*.10*fade;
    c *= smoothstep(0.,1.6,r.x-s)*exp(-uFog.x*D*mix(.6,.2,uMap)); al = clamp(I*.8,0.,.85)*fade*clamp(max(rc.r,max(rc.g,rc.b))*1.5,0.,1.); oC = vec4(c, al); return; }   // drawn after everything else, laid over the street
  vec2 tuv = vUV; vec3 T = vec3(1,0,0), B = vec3(0,1,0); 
  if(m.a.w >= 0. && kind != 6. && kind != 4.){ vec3 an = abs(Ng); if(m.b.z > 0.){ if(an.z > an.x && an.z > an.y){ tuv = P.xy; } else if(an.x > an.y){ tuv = P.yz; T = vec3(0,1,0); B = vec3(0,0,1); } else { tuv = P.xz; B = vec3(0,0,1); } }
    float sc = abs(m.b.z); tuv *= sc; vec4 t = texture(tDiff, vec3(tuv,m.a.w), uLod); alb *= t.rgb*t.rgb; rough = clamp(rough*(t.a*1.4+.25),.05,1.);
    float mac = texture(tNoise, tuv*.037+.3).r; if(kind != 3.) alb *= .68+.64*mac;
#ifdef MAIN
    if(m.b.z > 0. && D < 70.){ vec3 nt = texture(tNor, vec3(tuv,m.a.w), uLod).rgb*2.-1.; N = normalize(Ng*max(nt.z,.2)+(T*nt.x+B*nt.y)*(kind==1.?.5:.9)); }
#endif
  }
  float dec = 1.;
  if(kind == 4. || kind == 6.){ vec4 t = texture(tDec, vec3(vUV,m.a.w), kind == 4. ? -1.2 : uLod); dec = t.a; if(t.a < uAlpha*.96+.02) discard; alb *= t.rgb*t.rgb; if(kind == 4.){ trans = .55; } }
  if(kind == 9.){ float n = texture(tNoise, P.xy*.55).r*.6+texture(tNoise,P.xy*2.3).g*.4; if(n < .30+.12*uAlpha) discard; alb *= .75+.5*n; }   // worn road paint
  if(kind == 5.){ alb = (vX.w > .5 ? uPaint2 : uPaint)*vT; cc = 1.; float dirt = smoothstep(.95,.25,P.z-uBase)*texture(tNoise,vUV*.7+P.z*.3).r; alb = mix(alb, vec3(.09,.08,.07), dirt*.3); rough = mix(rough,.8,dirt*.4); }
  if(kind == 12.) cc = 1.;
  if(kind == 7.){ emit = m.c.rgb*uGlow[int(vX.w+.5)]; cc = 1.; }   // vehicle lamps: aux 0 tail 1 brake 2 head
  float wet = 0., pud = 0.;
  if(kind == 10.){   // land: grass, dry grass, rock by slope and noise
    vec4 g = texture(tDiff, vec3(P.xy*.22,m.a.w), uLod); vec4 g2 = texture(tDiff, vec3(P.xy*.13,m.c.x), uLod); vec4 rk = texture(tDiff, vec3(P.xy*.08,m.c.y), uLod); float n = texture(tNoise,P.xy*.013).r*.65+texture(tNoise,P.xy*.09).g*.35;
    vec3 a = mix(g.rgb*g.rgb, g2.rgb*g2.rgb, smoothstep(.42,.62,n)); a = mix(a, rk.rgb*rk.rgb, smoothstep(.86,.74,Ng.z)); float far = texture(tNoise,P.xy*.0021).r; alb = m.a.rgb*vT*a*(.6+.8*far); rough = .95; emit = vec3(0.); 
#ifdef MAIN
    vec3 nt = texture(tNor, vec3(P.xy*.22,m.a.w), uLod).rgb*2.-1.; N = normalize(Ng*max(nt.z,.2)+vec3(nt.xy,0.)*exp(-D*.02)); trans = .25;
#endif
  }
#ifndef PROBE
  if(Ng.z > .75 && P.z < .45 && P.z > -.3 && kind != 6. && kind != 5. && kind != 4.){ wet = uWet.x; float n = texture(tNoise,P.xy*.031).r*.6+texture(tNoise,P.xy*.11).g*.3+texture(tNoise,P.xy*.7).b*.1; pud = smoothstep(.62-.34*uWet.y,.70-.30*uWet.y,n)*step(P.z,.12)*uWet.y; alb *= mix(1.,.42,wet); rough = mix(rough, mix(.34,.04,pud), wet); }
#endif
  if(uMap > 0. && vTh >= 0.){ }
  // windows
  if(kind == 2.){ vec3 nx = normalize(cross(vec3(0,0,1),Ng)); vec3 vd = vec3(dot(rd,nx), rd.z, -dot(rd,Ng)); vec2 size = vec2(fract(vX.w)*10., floor(vX.w)*.1); float lit; vec3 c = room(vUV,size,vd,vX.z,lit);
    float fr = max(smoothstep(.02,.0,abs(vUV.x-.5)-.0), 0.); fr = step(abs(vUV.x-.5),.018/max(size.x,.5)*1.2)+step(abs(vUV.y-.62),.02/max(size.y,.5)*1.2)*step(size.y,2.6); fr += step(.5-.035/max(size.x,.5)*1.6,abs(vUV.x-.5))+step(.5-.035/max(size.y,.5)*1.6,abs(vUV.y-.5)); fr = min(fr,1.);
    emit = c*lit*3.*(1.-fr)*vT; alb = mix(vec3(.015,.018,.022), vec3(.16,.15,.14), fr); rough = mix(.05,.5,fr); cc = 1.-fr; if(uWin < .02) emit = vec3(0.); }
  if(kind == 11.){  // far facade: windows drawn from metres in uv
    vec2 cell = floor(vUV/vec2(2.9,3.3)); vec2 f = fract(vUV/vec2(2.9,3.3)); float w = step(.22,f.x)*step(f.x,.78)*step(.25,f.y)*step(f.y,.8); float sd = hash2(cell+vX.z*91.); float on = step(sd,uWin*.8);
    vec3 warm = mix(vec3(1.,.6,.27), vec3(.7,.85,1.), step(.85,hash(sd*77.))); emit = w*on*warm*(.25+1.3*hash(sd*33.))*(.5+.5*f.y)*step(.02,uWin); alb = mix(alb, vec3(.02), w); rough = mix(rough,.12,w); cc = w*.7; }
  if(uMap > 0.){   // the map itself: calm flat colours that glow a little
    vec3 mc; if(kind == 1.) mc = vec3(.050,.085,.185); else if(kind == 9.) mc = vec3(.07,.11,.22); else if(kind == 10.) mc = vec3(.02,.075,.07); else if(kind == 4.) mc = vec3(.03,.13,.09); else { float t = clamp(P.z/40.,0.,1.); mc = mix(vec3(.010,.018,.046), vec3(.022,.040,.095), t)*(.55+.75*max(Ng.z,0.)+.25*abs(Ng.x)); }
    float mm = uMap*smoothstep(uMapFrom, uMapFrom+.45, vTh+(uMapFrom<0.?9.:0.)); if(kind == 3. && m.c.w > 11.5) mm = 0.; if(mm >= .999){ oC = vec4(mc,D); return; } if(mm > uAlpha){ oC = vec4(fogged(mc,rd,D*.3,V0),D); return; } }
  float ndv = max(dot(N,V),.001);
  if(metal > .5) f0 = .7; float fr = f0+(1.-f0)*pow(1.-ndv,5.)*(1.-rough*.7);
  // sky, one direction per pass, with its own shadow map
  float hv = 1.;
#ifndef PROBE
  hv = shadow(tHemi,uHemiVP,P+Ng*.12,.0012);
#endif
  float cs = (Ng.z > .5 || P.z < 1.2) && kind != 5. && kind != 7. ? carShade(P) : 1.;
  vec3 E = uHemiCol*max(dot(N,uHemiDir)*(1.-trans)+trans*.5,0.)*2.*hv*ao*cs + uSkyAvg*(.5-.5*N.z)*.22*ao;
  // sun
  if(uSunCol.r+uSunCol.g > .0005){ float nl = dot(N,uSunDir); float wrap = trans > 0. ? max(nl,0.)*.6+trans*max(-nl*.5+.5,0.)*(.6+1.6*pow(max(dot(rd,uSunDir),0.),4.)) : max(nl,0.); if(wrap > 0.){ float s = 1.;
#ifndef PROBE
      s = shadow(tSun,uSunVP,P+Ng*.05,.0005);
#endif
      E += uSunCol*wrap*s; vec3 h = normalize(uSunDir+V); if(trans == 0.) emit += uSunCol*s*max(nl,0.)*(f0*pow(max(dot(N,h),0.),mix(400.,8.,sqrt(rough)))*mix(12.,.3,sqrt(rough))); } }
  vec3 sp; vec3 L = lampSum(P,N,V,rough,metal > .5 ? .6 : .05,sp); E += L*ao*mix(1.,cs,.7);
  vec3 col = alb*E*(1.-metal*.85) + sp*mix(vec3(1.),alb*3.,metal)*cs + emit;
  vec3 R = reflect(rd,N);
  if(cc > 0. || metal > .5){ float lod = sqrt(rough)*6.; float F = metal > .5 ? 1. : .04+.96*pow(1.-ndv,5.); F *= mix(1.,cc,1.-step(.5,metal)); vec3 e;
#ifdef PROBE
    e = sky(R,2.);
#else
    e = textureLod(tProbe,R,lod).rgb;
#endif
    col += e*F*(metal > .5 ? alb*1.6 : vec3(1.))*mix(.5,1.,ao); }
#ifdef MAIN
  if(wet > 0. && uWet.w > 0.){   // the wet street: mirror picture, smeared along the view by roughness, broken by ripples
    vec2 rp = (texture(tNoise,P.xy*1.9+uTime*vec2(.13,.21)).rg+texture(tNoise,P.xy*2.7-uTime*vec2(.19,.11)).ba-1.)*uWet.z; vec2 su = gl_FragCoord.xy/uRes; vec2 nn = (N.xy-Ng.xy)*(1.-pud)*.10 + rp*.05*(.25+pud); float gr = mix(.055,.006,pud); 
    vec3 mr = vec3(0.); float lod = mix(3.0,.4,pud); for(int i=0;i<3;i++){ float k = (float(i)-1.+uJit.x)*.9; vec2 o = nn*vec2(.55,1.6)+vec2(uJit.y*gr*.35, k*gr); mr += textureLod(tMirror, su+o, lod).rgb; }
    float F = .03+.97*pow(1.-max(dot(Ng,V),0.),4.2); F = mix(F*.75,F,pud); F = min(F*1.25+.03*pud,.95); col = mix(col, mr/3., F*wet*mix(.4,1.,cs)); }
#endif
  oC = vec4(fogged(col,rd,D,V0), D);
}
"""

SKYV = "#version 430\nin vec2 p; uniform mat4 uIVP; out vec3 vD; void main(){ gl_Position = vec4(p,.99999,1.); vec4 a = uIVP*vec4(p,1.,1.), b = uIVP*vec4(p,-1.,1.); vD = a.xyz/a.w-b.xyz/b.w; }"
DEPTHV = COMMON + "in vec3 pos; in vec4 ext; uniform mat4 uVP; uniform mat4 uM; void main(){ int m = int(ext.x+.5); float k = mats[m].b.w; gl_Position = uVP*uM*vec4(pos,1.); if(k == 8. || k == 9.) gl_Position = vec4(9.,9.,9.,1.); }"
DEPTHF = "#version 430\nvoid main(){}"
DEPTHV4 = COMMON + "in vec3 pos; in vec2 uv; in vec4 ext; out vec3 vU; uniform mat4 uVP; uniform mat4 uM; void main(){ int m = int(ext.x+.5); float k = mats[m].b.w; vU = vec3(uv, k == 4. ? mats[m].a.w : -1.); gl_Position = uVP*uM*vec4(pos,1.); if(k == 8. || k == 9.) gl_Position = vec4(9.,9.,9.,1.); }"
DEPTHF4 = "#version 430\nin vec3 vU; uniform sampler2DArray tDec; void main(){ if(vU.z >= 0. && texture(tDec,vU,-1.).a < .45) discard; }"

PARTV = """
#version 430
in vec2 q; in vec4 a; in vec4 b; in vec4 c;   // corner ; centre, size ; stretch vector, softness ; colour, alpha
uniform mat4 uVP; uniform vec3 uCam; out vec2 vQ; out vec4 vC; flat out float vS;
void main(){ vec3 ax = b.xyz; float L = length(ax); vec3 view = normalize(uCam-a.xyz); vec3 up = L > 1e-4 ? ax/L : normalize(cross(view,vec3(1,0,0))); vec3 si = normalize(cross(up,view)); if(L < 1e-4) up = cross(view,si);
 vec3 p = a.xyz + si*q.x*a.w + up*q.y*(a.w+L*.5); vQ = q; vC = c; vS = b.w; gl_Position = uVP*vec4(p,1.); }"""
PARTF = """
#version 430
in vec2 vQ; in vec4 vC; flat in float vS; uniform sampler2DArray tDec; uniform float uPuff; layout(location=0) out vec4 o;
void main(){ float a; if(vS > 1.5){ vec4 t = texture(tDec, vec3(vQ*.5+.5,uPuff)); a = t.a; } else a = vS > .5 ? exp(-dot(vQ,vQ)*3.5)*step(dot(vQ,vQ),1.) : (1.-abs(vQ.x))*smoothstep(1.,.6,abs(vQ.y)); a *= vC.a; o = vec4(vC.rgb*a, a); }"""


# ---------------------------------------------------------------- small maths
def norm(v):
    v = np.asarray(v, float)
    return v / max(np.linalg.norm(v), 1e-9)


def look_mat(eye, to, roll=0.0):
    f = norm(np.subtract(to, eye))
    r = norm(np.cross(f, [0, 0, 1])) if abs(f[2]) < 0.9999 else np.array([1.0, 0, 0])
    u = np.cross(r, f)
    if roll:
        c, s = math.cos(roll), math.sin(roll)
        r, u = r * c + u * s, u * c - r * s
    m = np.eye(4)
    m[0, :3], m[1, :3], m[2, :3] = r, u, -f
    m[:3, 3] = -m[:3, :3] @ np.asarray(eye, float)
    return m, r, u, f


def persp(fov, aspect, near, far, sx=0.0, sy=0.0):
    """fov = vertical, in degrees; sx, sy shift the picture in half frames"""
    t = math.tan(math.radians(fov) / 2)
    m = np.zeros((4, 4))
    m[0, 0], m[1, 1] = 1 / (t * aspect), 1 / t
    m[0, 2], m[1, 2] = sx, sy
    m[2, 2], m[2, 3], m[3, 2] = -(far + near) / (far - near), -2 * far * near / (far - near), -1
    return m


def ortho(ext, near, far):
    m = np.eye(4)
    m[0, 0] = m[1, 1] = 1 / ext
    m[2, 2], m[2, 3] = -2 / (far - near), -(far + near) / (far - near)
    return m


def rot(ax, a):
    x, y, z = norm(ax)
    c, s = math.cos(a), math.sin(a)
    C = 1 - c
    return np.array([[c + x * x * C, x * y * C - z * s, x * z * C + y * s], [y * x * C + z * s, c + y * y * C, y * z * C - x * s], [z * x * C - y * s, z * y * C + x * s, c + z * z * C]])


def mat4(R=None, t=(0, 0, 0), s=1.0):
    m = np.eye(4)
    m[:3, :3] = (np.eye(3) if R is None else R) * s
    m[:3, 3] = t
    return m


def halton(i, b):
    f, r = 1.0, 0.0
    while i:
        f /= b
        r += f * (i % b)
        i //= b
    return r


def b4(m):
    return np.asarray(m, "f4").T.tobytes()


def noise_tex(n=512, seed=3):
    """tiling fractal noise, four different channels, flat histogram"""
    rng = np.random.default_rng(seed)
    out = []
    fx = np.fft.fftfreq(n)[:, None]
    fy = np.fft.fftfreq(n)[None]
    r = np.hypot(fx, fy)
    r[0, 0] = 1
    for c in range(4):
        x = np.fft.ifft2(np.fft.fft2(rng.normal(size=(n, n))) / r ** 1.35 * (r > 1.5 / n)).real
        o = np.argsort(np.argsort(x.ravel())).reshape(n, n) / (n * n - 1)
        out.append(0.5 + (o - 0.5) * 0.98)
    return (np.stack(out, -1) * 255).astype("u1")


class Mesh:
    """collects vertices (numpy) in chunks for culling"""

    def __init__(self):
        self.v, self.i, self.n = [], [], 0

    def add(self, pos, nrm, uv, ext, tint, tri):
        k = len(pos)
        a = np.empty((k, 15), "f4")
        a[:, :3], a[:, 3:6], a[:, 6:8], a[:, 8:12], a[:, 12:] = pos, nrm, uv, ext, tint
        self.v.append(a)
        self.i.append(np.asarray(tri, "i4") + self.n)
        self.n += k

    def data(self):
        if not self.v:
            return np.zeros((0, 15), "f4"), np.zeros((0, 3), "i4")
        return np.concatenate(self.v), np.concatenate(self.i)


class GL:
    def __init__(self, passes=16, scale=1.0):
        self.ctx = c = moderngl.create_standalone_context(backend="egl", require=430)
        self.n, self.w, self.h = passes, int(W * scale), int(H * scale)
        d = {"NL": NLAMP, "ND": NDYN, "NC": NCAR}

        def src(s, *defs, clip="-1000."):
            for k, v in d.items():
                s = s.replace(f"[{k}]", f"[{v}]")
            return s.replace("CLIPZ", clip).replace("#version 430", "#version 430\n" + "\n".join(f"#define {x}" for x in defs), 1)
        self.pm = {"main": c.program(vertex_shader=src(VERT), fragment_shader=src(FRAG, "MAIN")),
                   "mirror": c.program(vertex_shader=src(VERT, clip="0.012"), fragment_shader=src(FRAG, "MIRROR")),
                   "probe": c.program(vertex_shader=src(VERT), fragment_shader=src(FRAG, "PROBE"))}
        head = FRAG[:FRAG.index("void main()")].replace("in vec3 vW; in vec3 vN; in vec2 vUV; flat in vec4 vX; in vec3 vT; in vec3 vV; in float vAO; in float vTh; in float vSc;", "in vec3 vD;")
        self.sky = c.program(vertex_shader=SKYV, fragment_shader=src(head + "void main(){ vec3 d = normalize(vD); vec3 nv = vec3(.01,.018,.045); if(uMap > .999){ oC = vec4(nv,9e3); return; } vec3 s = fogged(sky(d,0.),d,1500.,uCam); oC = vec4(mix(s,nv,uMap),9e3); }"))
        self.dep = c.program(vertex_shader=src(DEPTHV), fragment_shader=DEPTHF)
        self.dep4 = c.program(vertex_shader=src(DEPTHV4), fragment_shader=DEPTHF4)
        self.part = c.program(vertex_shader=PARTV, fragment_shader=PARTF)
        self.addp = c.program(vertex_shader="#version 430\nin vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0,1);}", fragment_shader="#version 430\nin vec2 u;uniform sampler2D t;uniform float k;uniform float cap;out vec4 o;void main(){vec4 c=texture(t,u);o=vec4(min(c.rgb,vec3(cap)),min(c.a,9e3))*k;}")
        tri = c.buffer(np.array([-1, -1, 3, -1, -1, 3], "f4"))
        self.va_sky = c.vertex_array(self.sky, [(tri, "2f", "p")])
        self.va_add = c.vertex_array(self.addp, [(tri, "2f", "p")])
        self.quad = c.buffer(np.array([-1, -1, 1, -1, -1, 1, 1, 1], "f4"))
        w, h = self.w, self.h
        self.t_main = c.texture((w, h), 4, dtype="f2")
        self.f_main = c.framebuffer([self.t_main], c.depth_renderbuffer((w, h)))
        self.t_mir = c.texture((w // 2, h // 2), 4, dtype="f2")
        self.t_mir.filter = (moderngl.LINEAR_MIPMAP_LINEAR, moderngl.LINEAR)
        self.t_mir.repeat_x = self.t_mir.repeat_y = False
        self.f_mir = c.framebuffer([self.t_mir], c.depth_renderbuffer((w // 2, h // 2)))
        self.t_acc = c.texture((w, h), 4, dtype="f4")
        self.f_acc = c.framebuffer([self.t_acc])
        self.t_probe = c.texture_cube((192, 192), 4, dtype="f2")
        self.t_probe.filter = (moderngl.LINEAR_MIPMAP_LINEAR, moderngl.LINEAR)
        self.pt = c.texture((192, 192), 4, dtype="f2")
        self.f_probe = c.framebuffer([self.pt], c.depth_renderbuffer((192, 192)))
        self.sun_t, self.f_sun = self._shadow(2048)
        self.hemi = []
        self.t_noise = c.texture((512, 512), 4, noise_tex().tobytes())
        self.t_noise.build_mipmaps()
        self.skies, self.tiles, self.meshes, self.mats = {}, [], {}, {}
        self.matbuf = None
        self._decals()
        c.enable(moderngl.DEPTH_TEST | moderngl.PROGRAM_POINT_SIZE)

    def _shadow(self, n):
        t = self.ctx.depth_texture((n, n))
        t.compare_func = "<="
        t.repeat_x = t.repeat_y = False
        return t, self.ctx.framebuffer(depth_attachment=t)

    # ---------------- textures
    def _decals(self):
        import drive_paint
        n = 1024
        self.dec_i = {k: i for i, k in enumerate(DECALS)}
        self.t_dec = self.ctx.texture_array((n, n, len(DECALS) + 8), 4)
        for k, i in self.dec_i.items():
            self.t_dec.write(drive_paint.make(k, n)[::-1].tobytes(), viewport=(0, 0, i, n, n, 1))
        self.t_dec.build_mipmaps()

    def decal(self, name, rgba):
        """own picture (1024 square RGBA uint8), used as a material with kind decal"""
        i = self.dec_i.setdefault(name, len(self.dec_i))
        self.t_dec.write(cv2.resize(rgba, (1024, 1024), interpolation=cv2.INTER_AREA)[::-1].tobytes(), viewport=(0, 0, i, 1024, 1024, 1))
        self.t_dec.build_mipmaps()
        return i

    def layer(self, name):
        if name not in self.tiles:
            self.tiles.append(name)
        return self.tiles.index(name)

    def load_tiles(self):
        n = 1024
        k = max(len(self.tiles), 1)
        self.t_diff, self.t_nor = self.ctx.texture_array((n, n, k), 4), self.ctx.texture_array((n, n, k), 3)
        for i, name in enumerate(self.tiles):
            d = [cv2.imread(str(CACHE / "tex" / f"{name}_{s}.jpg")) for s in ("diff", "nor", "rough")]
            if d[0] is None:
                import drive_setup
                drive_setup.tex(name)
                d = [cv2.imread(str(CACHE / "tex" / f"{name}_{s}.jpg")) for s in ("diff", "nor", "rough")]
            d = [cv2.resize(x if x is not None else np.full((n, n, 3), (255, 128, 128) if j == 1 else 160, "u1"), (n, n), interpolation=cv2.INTER_AREA) for j, x in enumerate(d)]
            f = d[0].astype("f4")
            f *= (118.0 / max(f.mean(), 1))     # every scan at the same middle grey: the material's tint decides the colour
            rgb = np.clip(f, 0, 255).astype("u1")
            self.t_diff.write(np.dstack([rgb[..., ::-1], d[2][..., 0]])[::-1].tobytes(), viewport=(0, 0, i, n, n, 1))
            self.t_nor.write(d[1][::-1, :, ::-1].tobytes(), viewport=(0, 0, i, n, n, 1))
        self.t_diff.build_mipmaps()
        self.t_nor.build_mipmaps()

    def load_sky(self, name):
        """returns texture, irradiance per hemisphere direction source, sun direction and colour (linear)"""
        if name not in self.skies:
            p = CACHE / "sky" / f"{name}.hdr"
            if not p.exists():
                import drive_setup
                drive_setup.sky(name)
            a = cv2.imread(str(p), cv2.IMREAD_UNCHANGED)[..., ::-1].astype("f4")
            a = cv2.resize(a, (2048, 1024), interpolation=cv2.INTER_AREA)
            lum = a.mean(-1)
            y, x = np.unravel_index(np.argmax(cv2.GaussianBlur(lum[:512], (0, 0), 3)), (512, 2048))
            el, az = math.pi / 2 - (y + 0.5) / 1024 * math.pi, ((x + 0.5) / 2048 - 0.5) * 2 * math.pi
            a = np.minimum(a, np.percentile(lum, 99.7) * 4)
            a /= a[:512].mean()
            t = self.ctx.texture((2048, 1024), 3, a.astype("f2").tobytes(), dtype="f2")
            t.filter = (moderngl.LINEAR_MIPMAP_LINEAR, moderngl.LINEAR)
            t.repeat_y = False
            t.build_mipmaps()
            self.skies[name] = (t, cv2.resize(a, (64, 32), interpolation=cv2.INTER_AREA), az, el)
        return self.skies[name]

    # ---------------- materials and meshes
    def materials(self, table):
        """table: name -> dict(kind, tint, tex, scale, rough, metal, emit, lift); scale < 0 uses the mesh's own uv"""
        self.mats = {k: i for i, k in enumerate(table)}
        a = np.zeros((len(table), 12), "f4")
        for i, m in enumerate(table.values()):
            kind = m.get("kind", 0)
            lay = -1 if not m.get("tex") else (self.dec_i[m["tex"]] if kind in (4, 6) else self.layer(m["tex"]))
            em = list(m.get("emit", (0, 0, 0)))
            if kind == 10:
                em = [self.layer(m["tex2"]), self.layer(m["rock"]), 0]
            a[i] = [*m.get("tint", (1, 1, 1)), lay, m.get("rough", 0.8), m.get("metal", 0), m.get("scale", 0.5), kind, *em, m.get("lift", 0)]
        self.matbuf = self.ctx.buffer(a.tobytes())
        self.matbuf.bind_to_storage_buffer(0)
        self.load_tiles()

    def _vaos(self, vb, ib):
        out = {k: self.ctx.vertex_array(p, [(vb, FMT, *ATT)], ib, skip_errors=True) for k, p in self.pm.items()}
        out["dep"] = self.ctx.vertex_array(self.dep, [(vb, FMT, *ATT)], ib, skip_errors=True)
        out["dep4"] = self.ctx.vertex_array(self.dep4, [(vb, FMT, *ATT)], ib, skip_errors=True)
        return out

    def upload(self, name, verts, tris, cell=0.0):
        """cell > 0: sort triangles into square cells so that views draw only what they can see"""
        verts, tris = np.asarray(verts, "f4"), np.asarray(tris, "i4")
        if not len(tris):
            return
        chunks = []
        if cell:
            c = np.floor(verts[tris[:, 0], :2] / cell).astype(int)
            key = c[:, 0] * 100003 + c[:, 1]
            o = np.argsort(key, kind="stable")
            tris, key = tris[o], key[o]
            cut = np.r_[0, np.flatnonzero(np.diff(key)) + 1, len(key)]
            for a, b in zip(cut[:-1], cut[1:]):
                p = verts[tris[a:b].ravel(), :3]
                lo, hi = p.min(0), p.max(0)
                chunks.append((a * 3, (b - a) * 3, (lo + hi) / 2, np.linalg.norm(hi - lo) / 2))
        else:
            p = verts[:, :3]
            chunks = [(0, len(tris) * 3, (p.min(0) + p.max(0)) / 2, np.linalg.norm(p.max(0) - p.min(0)) / 2)]
        vb, ib = self.ctx.buffer(verts.tobytes()), self.ctx.buffer(tris.tobytes())
        self.meshes[name] = {"vao": self._vaos(vb, ib), "chunks": chunks, "c": np.array([x[2] for x in chunks]), "r": np.array([x[3] for x in chunks]), "tris": len(tris), "buf": (vb, ib)}

    def draw_routes(self, vp, target, curled=False):
        c = self.ctx
        c.enable(moderngl.BLEND)
        c.blend_func = (moderngl.ONE, moderngl.ONE_MINUS_SRC_ALPHA)
        target.depth_mask = False
        self.draw("main", vp, [{"mesh": "routes"}], curled=curled)
        target.depth_mask = True
        c.disable(moderngl.BLEND)

    @staticmethod
    def u(p, **kw):
        for k, v in kw.items():
            if k in p:
                m = p[k]
                if isinstance(v, (bytes, bytearray)):
                    m.write(v)
                elif isinstance(v, np.ndarray):
                    m.write(v.astype("f4").tobytes())
                else:
                    m.value = v

    # ---------------- drawing
    def _cull(self, m, vp, curled, far):
        if curled or len(m["chunks"]) == 1:
            return m["chunks"]
        pl = np.stack([vp[3] + vp[0], vp[3] - vp[0], vp[3] + vp[1], vp[3] - vp[1], vp[3] + vp[2]])
        pl /= np.linalg.norm(pl[:, :3], axis=1)[:, None]
        ok = ((m["c"] @ pl[:, :3].T + pl[:, 3]) > -m["r"][:, None]).all(1)
        if far:
            d = np.linalg.norm(m["c"] - far[0], axis=1) - m["r"]
            i = np.flatnonzero(ok & (d < far[1]))
            return [m["chunks"][k] for k in i[np.argsort(d[i])]]       # near first: hidden walls are never shaded
        return [m["chunks"][i] for i in np.flatnonzero(ok)]

    def draw(self, prog, vp, items, curled=False, far=None):
        p = self.pm.get(prog) or {"dep": self.dep, "dep4": self.dep4}[prog]
        p["uVP"].write(b4(vp))
        for it in items:
            m = self.meshes.get(it["mesh"])
            if m is None or (it.get("hide") and prog in it["hide"]):
                continue
            mm = it.get("m")
            p["uM"].write(b4(np.eye(4) if mm is None else mm))
            if prog not in ("dep", "dep4"):
                self.u(p, uBase=0.0 if mm is None else float(mm[2, 3]), uPaint=tuple(it.get("paint", (0.8, 0.8, 0.8))), uPaint2=tuple(it.get("paint2", (0.1, 0.1, 0.1))), uGlow=tuple(it.get("glow", (0, 0, 0))))
            if mm is not None and not curled:      # moving parts outside the picture are not sent at all
                c4 = np.r_[m["c"][0], 1] @ np.asarray(mm).T
                q = vp @ c4
                if prog not in ("dep", "dep4") and (q[3] < -m["r"][0] or (abs(q[:2]) > q[3] + m["r"][0] * np.linalg.norm(vp[:2, :3], axis=1)).any()):
                    continue
            for a, n, *_ in (self._cull(m, vp, curled, (far[0], 1e9 if it.get("far") == -1 else min(far[1], it.get("far", 1e9))) if far else None) if mm is None else m["chunks"]):
                m["vao"][prog].render(vertices=n, first=a)

    def particles(self, vp, cam, arr, add=True):
        """arr (N,12): centre, size, stretch vector, softness (0 streak, 1 soft, 2 smoke), colour, alpha"""
        if arr is None or not len(arr):
            return
        c = self.ctx
        vb = c.buffer(np.asarray(arr, "f4").tobytes())
        va = c.vertex_array(self.part, [(self.quad, "2f", "q"), (vb, "4f 4f 4f/i", "a", "b", "c")])
        self.u(self.part, uVP=b4(vp), uCam=tuple(cam), uPuff=float(self.dec_i["puff"]))
        self.t_dec.use(2)
        self.part["tDec"].value = 2
        c.enable(moderngl.BLEND)
        c.blend_func = (moderngl.ONE, moderngl.ONE) if add else (moderngl.ONE, moderngl.ONE_MINUS_SRC_ALPHA)
        self.f_main.depth_mask = False
        va.render(moderngl.TRIANGLE_STRIP, vertices=4, instances=len(arr))
        self.f_main.depth_mask = True
        c.disable(moderngl.BLEND)
        va.release()
        vb.release()

    def hemi_maps(self, items, centre, ext):
        """one shadow map per pass from all over the sky, for the still world"""
        while len(self.hemi) < self.n:
            self.hemi.append(self._shadow(1024) + (None, None))
        for i in range(self.n):
            z = 0.12 + 0.88 * math.sqrt((i + 0.5) / self.n)      # more from above than from the edge
            a = i * 2.39996
            r = math.sqrt(max(1 - z * z, 0))
            d = np.array([math.cos(a) * r, math.sin(a) * r, z])
            v, *_ = look_mat(np.asarray(centre) + d * 200, centre)
            vp = ortho(ext, 20, 420) @ v
            t, f = self.hemi[i][:2]
            f.use()
            f.clear(depth=1.0)
            self.dep4["tDec"].value = 2
            self.t_dec.use(2)
            self.draw("dep4", vp, items)
            self.hemi[i] = (t, f, vp, d)
