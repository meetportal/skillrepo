import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, snap, tween } from "./premium";

export const X = {
  film: "#04090D",
  glow: "#8FE3F2",
  bone: "#ECFBFF",
  red: "#E5262F",
  green: "#12A05C",
  ink: "#10181D",
  label: "#F1F6F5",
  pen: "#1B2F8F",
};

export type Cam = { x: number; y: number; s: number };

const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;

const FRAG = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uRes;
uniform vec3 uCam;
uniform int uScene;
uniform float uT;
uniform float uExpo;
uniform float uDimBelow;
uniform float uDimAbove;
uniform float uDim;
uniform float uBar;
uniform float uEnvGreen;
uniform float uEnvRed;
uniform float uGreen;
uniform float uRed;
uniform float uRedR;
uniform float uCrack;
uniform float uRun;
uniform float uSwing;
uniform float uTrio;
uniform vec3 uFill;
uniform vec3 uLit;

float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float ns(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*ns(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return v; }
float ridge(vec2 p){ float v=0., a=.5; for(int i=0;i<4;i++){ v+=a*(1.-abs(2.*ns(p)-1.)); p=mat2(1.7,1.1,-1.1,1.7)*p; a*=.5; } return v; }
float gauss(float x, float s){ return exp(-(x*x)/(s*s)); }

float shell(float q, float c, float k){
  q = abs(q);
  if (q >= 1.) return 0.;
  float ri = 1.-c;
  float inn = q < ri ? sqrt(ri*ri-q*q) : 0.;
  return sqrt(1.-q*q) - k*inn;
}

float bone(vec2 p, vec2 a, vec2 b, float rs, float rh, float bow, float seed, out vec2 uv){
  vec2 d = b-a; float L = length(d); d /= L;
  float u = dot(p-a,d);
  float v = dot(p-a, vec2(-d.y,d.x));
  uv = vec2(u/L, v);
  v += bow*sin(3.14159*clamp(u/L,0.,1.));
  if (u < -rh || u > L+rh || abs(v) > rh*1.4) return 0.;
  float side = u < L*.5 ? 1. : -1.;
  float e = min(u, L-u);
  float lob = rh*.30*gauss(v - side*rh*.10, rh*.30);
  e -= lob;
  if (e <= 0.) return 0.;
  float hl = rh*2.5;
  float hw = 1.-smoothstep(rh*.35, hl, e);
  float R = mix(rs, rh, hw*hw);
  float rc = rh*.72;
  float cap = e < rc ? sqrt(1.-pow(1.-e/rc,2.)) : 1.;
  R *= mix(.55,1.,cap)*min(1.,cap*1.6);
  R *= 1.+.035*(fbm(vec2(u*.012+seed, seed))-.5);
  float q = v/max(R,.001);
  if (abs(q) >= 1.) return 0.;
  float c = mix(.34,.10,hw);
  float k = mix(.80,.42,hw);
  float dens = shell(q,c,k)*mix(1.,R/rs,.25);
  float fib = ridge(vec2(u*.012+seed*3., v*.075));
  float net = ridge(vec2(u,v)*.055+seed);
  dens *= mix(.74+.5*fib, .56+.8*net, hw);
  dens += .10*gauss(e-rc*.55, 5.)*hw*step(abs(q),.86);
  return dens*1.25;
}

float ellD(vec2 p, vec2 ab){ float k0=length(p/ab), k1=length(p/(ab*ab)); return k0*(k0-1.)/max(k1,1e-5); }
float rbox(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }

float vert(vec2 p, float w, float h){
  float waist = 1.-.14*(1.-pow(min(1.,abs(p.y)/h),2.));
  float d = rbox(p, vec2(w*waist,h), 12.);
  float v = 0.;
  if (d < 0.) v += .42 + .3*ridge(p*.07)*.5;
  v += .55*gauss(d, 4.5);
  vec2 e = vec2(abs(p.x)-w*.58, p.y+h*.18);
  float de = length(e/vec2(1.,1.35))-12.;
  v += .55*gauss(de, 4.);
  float sp = rbox(p-vec2(0.,h*.35), vec2(6.,h*.42), 6.);
  v += .4*smoothstep(3.,-3.,sp);
  float tr = rbox(vec2(abs(p.x)-w*1.32, p.y+h*.12+abs(p.x)*.05), vec2(w*.42, 13.), 11.);
  v += .28*smoothstep(3.,-6.,tr)+.18*gauss(tr,4.);
  return v;
}

float chest(vec2 p, out float lungs){
  float ax = p.x-540.;
  float s = sign(ax); float m = abs(ax);
  float dn = 0.;
  vec2 lp = vec2(m-262., p.y-800.);
  float lw = 214.+ 40.*smoothstep(-500.,350.,lp.y);
  float lung = smoothstep(1.06,.86, length(vec2(lp.x/lw, lp.y/ (lp.y<0.? 560. : 520.))));
  float dome = 1270.+ 70.*pow((m-250.)/230.,2.) - (s>0.? 0.:46.);
  lung *= smoothstep(dome+10., dome-14., p.y);
  lungs = lung;
  float cloud = fbm(p*.006);
  float body = smoothstep(585.+ 40.*sin(p.y*.004), 540., m);
  dn += mix(.27+.20*cloud, .03+.10*cloud, lung)*body;
  dn += .16*lung*pow(ridge(vec2(m*.012,p.y*.012)),3.)*smoothstep(420.,60.,m);
  dn += .24*gauss(m,92.)*smoothstep(-260.,120.,p.y);
  vec2 hp = p-vec2(610.,1010.);
  dn += .30*smoothstep(1.1,.72,length(hp/vec2(235.,250.)))*lung;
  dn += .20*smoothstep(dome-6.,dome+30.,p.y)*body*smoothstep(1720.,1300.,p.y);
  for (int i=0;i<10;i++){
    float fi=float(i);
    float t=fi/9.;
    float W = mix(205., 236., smoothstep(0.,.55,t)) * (i==0? .72:1.);
    float H = mix(70.,150.,smoothstep(0.,.7,t));
    vec2 c = vec2(W+34., 372.+fi*98. + 44. + t*34.);
    vec2 q = vec2(m,p.y)-c;
    float an = mix(.16,.46,t);
    q = mat2(cos(an),-sin(an),sin(an),cos(an))*q;
    if (abs(q.x) > W+40. || abs(q.y) > H+40.) continue;
    float d = ellD(q, vec2(W,H));
    float wd = mix(17.,22.,smoothstep(0.,.5,t));
    float post = smoothstep(18.,-26.,q.y);
    float ant = (1.-post)*.62*smoothstep(-W*.55, W*.2, q.x);
    float tex = .78+.44*ridge(vec2(atan(q.y,q.x)*7.+fi, d*.06));
    dn += shell(d/wd,.36,.66)*(post*.86+ant)*tex*(1.-.2*t);
  }
  for (int i=0;i<23;i++){
    float y = -290.+float(i)*100.;
    if (abs(p.y-y) > 70.) continue;
    float g = .86+float(i)*.028;
    dn += vert(vec2(ax,p.y-y), 50.*g, 41.)*(i<17? .66 : .84);
  }
  vec2 uv;
  vec2 mp = vec2(540.+m, p.y);
  dn += .82*bone(mp, vec2(585.,356.), vec2(1035.,236.), 21., 34., 20., 4., uv);
  dn += .95*bone(mp, vec2(1085.,215.), vec2(1130.,1500.), 48., 100., 0., 9., uv);
  float sc = ellD(vec2(m-470., p.y-470.), vec2(110.,220.));
  dn += .16*smoothstep(8.,-20.,sc)+.16*gauss(sc,6.);
  float pel = ellD(vec2(m-330., p.y-1900.), vec2(290.,250.));
  dn += (.16+.2*ridge(p*.03))*smoothstep(6.,-30.,pel) + .42*gauss(pel,9.);
  return dn;
}

float envelope(vec2 p, vec2 c, vec2 b){
  vec2 q = p-c;
  float d = rbox(q,b,34.);
  if (d > 20.) return 0.;
  float v = .50*smoothstep(2.,-2.,d);
  v += 1.7*gauss(d+7.,8.);
  float m = abs(q.x)/b.x;
  float fy = -b.y + 20. + (1.-pow(m,1.08))*b.y*1.16;
  float ins = step(d,-4.);
  float slope = 1./sqrt(1.+pow(b.y*1.16/b.x,2.));
  v += 1.6*gauss((q.y-fy)*slope,8.)*ins;
  v += .26*smoothstep(3.,-3.,(q.y-fy))*ins;
  float ly = b.y - 18. - (1.-m)*b.y*1.12;
  v += .8*gauss((q.y-ly)*slope,5.)*ins*smoothstep(.10,.34,m);
  v *= .9+.2*fbm(p*.03);
  return v;
}

float jag(float y, float sd){ return (ns(vec2(y*.021,sd))-.5)*56. + (ns(vec2(y*.075,sd+7.))-.5)*26. + (abs(fract(y*.013+sd)-.5)-.25)*34.; }

vec3 ramp(float v, vec3 lo, vec3 mid, vec3 hi){
  vec3 c = mix(vec3(.013,.028,.040), lo, smoothstep(0.,.34,v));
  c = mix(c, mid, smoothstep(.26,.70,v));
  return mix(c, hi, smoothstep(.62,1.,v));
}

void main(){
  vec2 scr = vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y)*(1080./uRes.x);
  vec2 p = (scr-vec2(540.,960.))/uCam.z + uCam.xy;
  float dn = 0., red = 0., grn = 0., hot = 0.;
  vec2 uv;
  if (uScene == 0) {
    float lungs;
    dn = chest(p,lungs)*.80;
    grn = uGreen;
    float ev = envelope(p, vec2(540.,690.), vec2(400.,276.));
    float inside = smoothstep(4.,-4.,rbox(p-vec2(540.,690.),vec2(400.,276.),34.));
    dn = mix(dn, dn*.42, inside) + ev;
    float halo = rbox(p-vec2(540.,690.),vec2(400.,276.),34.);
    float near = max(inside, .55*gauss(max(halo,0.),120.));
    grn = max(grn, uEnvGreen*near);
    red = uEnvRed*near;
    dn += (.10*uEnvGreen+.08*uEnvRed)*gauss(max(halo,0.),150.);
  } else if (uScene == 1) {
    dn += bone(p, vec2(20.,870.), vec2(1060.,850.), 62., 122., 26., 2., uv);
    float tis = abs(p.y-860.-24.*sin(p.x*.004));
    dn += (.13+.10*fbm(p*.006))*smoothstep(330.,250.,tis);
    dn += .10*gauss(tis-268.,9.);
    grn = uGreen*smoothstep(1500.,1300.,p.y);
    if (p.y > 1180.) {
      float lungs; vec2 q = (p-vec2(540.,2560.))/1.24+vec2(540.,840.);
      float c = chest(q,lungs)*.62;
      c *= 1.-.68*smoothstep(1.12,.78,length(pow(abs((p-vec2(500.,2140.))/vec2(560.,330.)),vec2(3.))));
      dn = mix(dn, c, smoothstep(1180.,1560.,p.y));
    }
  } else {
    float cy = 812. + (p.x-540.)*.42 + jag(p.x*1.4,3.)*.72;
    float low = step(cy,p.y);
    vec2 hp = p;
    hp.x -= low*uCrack*30.*smoothstep(1035.,830.,p.y);
    float hum = bone(hp, vec2(540.,-1100.), vec2(540.,1035.), 104., 214., 0., 1., uv);
    float g1 = abs(p.y-cy);
    hum *= 1.-uCrack*.96*gauss(g1, 4.+13.*uCrack);
    vec2 ra = vec2(352.,1062.), rb = vec2(238.,2860.);
    vec2 ua = vec2(708.,1048.), ub = vec2(842.,2860.);
    float uln = bone(p, ua, ub, 66., 138., 14., 5., uv);
    float frontY = 812.+uRun*1900.;
    float gate = smoothstep(frontY+20.,frontY-60.,p.y)*step(cy,p.y);
    float k = smoothstep(860.,1180.,p.y);
    float x1 = mix(540., mix(ra.x,rb.x,(p.y-ra.y)/(rb.y-ra.y)), k) + jag(p.y,1.);
    float x2 = mix(540., mix(ua.x,ub.x,(p.y-ua.y)/(ub.y-ua.y))-8., k) + jag(p.y,12.);
    float wid = 10.*(1.-.55*smoothstep(1000.,2300.,p.y));
    float f1 = gauss(p.x-x1,wid)*gate, f2 = gauss(p.x-x2,wid)*gate;
    float br = gauss(p.x-x1-(p.y-1330.)*.55-10.,5.)*step(1330.,p.y)*step(p.y,1440.)*gate + gauss(p.x-x2+(p.y-1470.)*.5,5.)*step(1470.,p.y)*step(p.y,1570.)*gate;
    float arm = hum*(1.-.9*max(f1,f2)*step(p.y,1040.)) + uln*(1.-.94*f2)*(1.-.8*br);
    float r1 = max(0.,gauss(p.x-x1,wid*2.3)-1.15*f1), r2 = max(0.,gauss(p.x-x2,wid*2.3)-1.15*f2);
    hot = max(r1,r2)*gate*uRed*step(.02,uCrack)*1.3*smoothstep(.02,.3,max(hum,max(uln,bone(p,ra,rb,62.,124.,12.,6.,uv))));
    float tr = 0.; float tg = 0.; float tm = 0.;
    for (int i=0;i<3;i++){
      float fi=float(i);
      if (uLit[i] <= 0.) continue;
      float y = 572.+fi*264.;
      float yy = mix(862., y, uTrio);
      vec2 A = mix(ra, vec2(-1570.,yy), uSwing), B = mix(rb, vec2(-630.,yy), uSwing);
      A += vec2(-120.,-260.)*sin(3.14159*uSwing);
      vec2 buv;
      float bd = bone(p, A, B, mix(62.,42.,uSwing), mix(124.,76.,uSwing), 8., 6.+fi*uTrio, buv);
      bd *= 1.-.94*f1*(1.-uSwing);
      bd *= uLit[i];
      float fl = smoothstep(uFill[i]+.012,uFill[i]-.03,buv.x)*step(.001,uFill[i])*step(.001,bd);
      tg = max(tg, fl);
      tr = max(tr, bd*(1.+.25*fl)+ .5*fl*gauss(buv.x-uFill[i],.012)*step(.001,bd));
      tm = max(tm, step(.02,bd));
    }
    float tis = 1.-smoothstep(-70.,30.,abs(p.x-540.)-mix(330.,440.,smoothstep(700.,1300.,p.y))-30.*sin(p.y*.0035));
    dn = arm + tr + (.13+.13*fbm(p*.005))*tis;
    dn += .09*gauss(abs(p.x-540.)-mix(330.,440.,smoothstep(700.,1300.,p.y))-30.*sin(p.y*.0035)+18.,10.);
    float tw = smoothstep(560.,380.,abs(p.y-862.))*smoothstep(-330.,-520.,p.x);
    dn += (.09+.11*fbm(p*.005))*tw;
    if (p.x < -400. && p.y > 1150.) {
      float lungs; vec2 q = vec2(p.x+1640., p.y-1270.);
      dn = mix(dn, chest(q,lungs)*.52, smoothstep(1180.,1480.,p.y)*smoothstep(-400.,-560.,p.x));
    }
    float reach = distance(p, vec2(540.,812.));
    red = uRed*smoothstep(uRedR+220.,uRedR-120.,reach)*(1.-tm*uSwing);
    grn = max(uGreen*smoothstep(-200.,100.,p.x), tg);
  }
  float mott = .5+.5*(ns(p*.42+uT*3.7)-.5) + .5*(ns(p*.9-uT*5.1)-.5);
  dn *= .84+.32*mott;
  dn += .035*fbm(p*.0022+4.);
  float below = smoothstep(uBar-30.,uBar+60.,scr.y), above = smoothstep(uBar+30.,uBar-60.,scr.y);
  float ex;
  if (uScene == 1) below *= smoothstep(1180.,1420.,p.y);
  ex = uExpo*(1.-(1.-uDim)*max(below*uDimBelow, above*uDimAbove));
  float bl = gauss(scr.y-uBar,150.);
  ex *= 1.+.75*bl;
  float v = 1.-exp(-dn*1.55*ex);
  vec3 cy3 = ramp(v, vec3(.030,.165,.215), vec3(.36,.74,.83), vec3(.95,1.,1.));
  vec3 rd3 = ramp(v, vec3(.26,.020,.035), vec3(.90,.13,.15), vec3(1.,.84,.78));
  vec3 gr3 = ramp(v, vec3(.010,.205,.125), vec3(.13,.78,.46), vec3(.90,1.,.93));
  vec3 col = mix(cy3, rd3, clamp(red,0.,1.));
  col = mix(col, gr3, clamp(grn,0.,1.));
  col = mix(col, vec3(1.,.86,.78), clamp(hot,0.,1.)*.75);
  float scratch = smoothstep(.994,1.,ns(vec2(p.x*.9+p.y*.05, p.y*.0035)))*.05;
  col += scratch;
  col += (h21(scr+fract(uT)*91.)-.5)*.012;
  o = vec4(col,1.);
}`;

export type FilmProps = {
  scene: 0 | 1 | 2;
  cam: Cam;
  f: number;
  expo?: number;
  bar?: number;
  dim?: number;
  dimBelow?: number;
  dimAbove?: number;
  envGreen?: number;
  envRed?: number;
  green?: number;
  red?: number;
  redR?: number;
  crack?: number;
  run?: number;
  swing?: number;
  trio?: number;
  fill?: [number, number, number];
  lit?: [number, number, number];
};

type Gl = { gl: WebGL2RenderingContext; prog: WebGLProgram };

const setup = (canvas: HTMLCanvasElement): Gl => {
  const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false });
  if (!gl) throw new Error("webgl2 unavailable");
  const prog = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG],
  ] as const) {
    const sh = gl.createShader(type);
    if (!sh) throw new Error("shader");
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? "compile");
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? "link");
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  return { gl, prog };
};

const RES = { w: 1080, h: 1920 };

export const Film: React.FC<FilmProps> = (props) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const ctx = useRef<Gl | null>(null);
  useLayoutEffect(() => {
    if (!ref.current) return;
    ctx.current ??= setup(ref.current);
    const { gl, prog } = ctx.current;
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const one = (n: string, v: number) => gl.uniform1f(u(n), v);
    gl.viewport(0, 0, RES.w, RES.h);
    gl.uniform2f(u("uRes"), RES.w, RES.h);
    gl.uniform3f(u("uCam"), props.cam.x, props.cam.y, props.cam.s);
    gl.uniform1i(u("uScene"), props.scene);
    one("uT", Math.floor(props.f / 2) * 0.37);
    one("uExpo", props.expo ?? 1);
    one("uBar", props.bar ?? -900);
    one("uDim", props.dim ?? 0.2);
    one("uDimBelow", props.dimBelow ?? 0);
    one("uDimAbove", props.dimAbove ?? 0);
    one("uEnvGreen", props.envGreen ?? 0);
    one("uEnvRed", props.envRed ?? 0);
    one("uGreen", props.green ?? 0);
    one("uRed", props.red ?? 0);
    one("uRedR", props.redR ?? 0);
    one("uCrack", props.crack ?? 0);
    one("uRun", props.run ?? 0);
    one("uSwing", props.swing ?? 0);
    one("uTrio", props.trio ?? 0);
    gl.uniform3fv(u("uFill"), props.fill ?? [0, 0, 0]);
    gl.uniform3fv(u("uLit"), props.lit ?? [1, 0, 0]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.finish();
  });
  return <canvas ref={ref} width={RES.w} height={RES.h} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />;
};

export const World: React.FC<{ cam: Cam; children: React.ReactNode }> = ({ cam, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transformOrigin: "0 0", transform: `translate(540px, 960px) scale(${cam.s}) translate(${-cam.x}px, ${-cam.y}px)` }}>{children}</div>
);

const BAR = {
  cyan: { core: "#F2FEFF", glow: "143,227,242" },
  red: { core: "#FFF1EC", glow: "255,72,62" },
  green: { core: "#F1FFF7", glow: "64,230,150" },
};

export const ScanBar: React.FC<{ y: number; tone?: keyof typeof BAR; power?: number }> = ({ y, tone = "cyan", power = 1 }) => {
  if (y < -260 || y > 2180) return null;
  const c = BAR[tone];
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: 1080, height: 0 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: -230, height: 460, background: `radial-gradient(ellipse 62% 50% at 50% 50%, rgba(${c.glow},${0.42 * power}) 0%, rgba(${c.glow},${0.13 * power}) 42%, rgba(${c.glow},0) 100%)`, mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", left: -20, right: -20, top: -30, height: 60, background: "linear-gradient(180deg, #59666E 0%, #2A343A 14%, #151C20 48%, #0C1114 82%, #2C373D 100%)", boxShadow: "8px 20px 34px rgba(0,0,0,0.6), inset 0 2px 0 rgba(255,255,255,0.28)" }} />
      <div style={{ position: "absolute", left: 96, right: 96, top: -7, height: 14, borderRadius: 7, background: c.core, opacity: 0.35 + 0.65 * power, boxShadow: `0 0 16px 4px rgba(${c.glow},${0.95 * power}), 0 0 60px 14px rgba(${c.glow},${0.5 * power})` }} />
      {[0, 1].map((s) => (
        <div key={s} style={{ position: "absolute", [s ? "right" : "left"]: 0, top: -48, width: 62, height: 96, borderRadius: s ? "14px 0 0 14px" : "0 14px 14px 0", background: "linear-gradient(180deg, #8C9AA2 0%, #4C5A62 22%, #2B363C 70%, #475259 100%)", boxShadow: "6px 14px 24px rgba(0,0,0,0.5), inset 0 2px 0 rgba(255,255,255,0.4)" }}>
          <div style={{ position: "absolute", left: 20, top: 24, width: 22, height: 48, borderRadius: 4, background: "repeating-linear-gradient(180deg, rgba(0,0,0,0.5) 0 4px, rgba(255,255,255,0.14) 4px 8px)" }} />
        </div>
      ))}
    </div>
  );
};

export const Tag: React.FC<{
  f: number;
  at: number;
  outAt?: number;
  x: number;
  y: number;
  size: number;
  tone: string;
  color?: string;
  rot?: number;
  weight?: number;
  anchor?: "left" | "center";
  instant?: boolean;
  bump?: number;
  children: React.ReactNode;
}> = ({ f, at, outAt, x, y, size, tone, color = "#fff", rot = 0, weight = 700, anchor = "left", instant = false, bump, children }) => {
  if (f < at || (outAt !== undefined && f >= outAt + 9)) return null;
  const p = instant ? 1 : snap(f, at);
  const out = outAt === undefined ? 0 : tween(f, outAt, outAt + 9, EASE.in);
  const b = bump === undefined || f < bump ? 0 : Math.max(0, 1 - snap(f, bump));
  const sc = 1 + (1 - p) * 0.22 + b * 0.09;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(${anchor === "center" ? "-50%" : "0"}, ${-out * 60}px) rotate(${rot + (1 - p) * -3}deg) scale(${sc})`,
        transformOrigin: anchor === "center" ? "50% 50%" : "30% 60%",
        opacity: Math.min(1, (instant ? 1 : tween(f, at, at + 3)) * (1 - out)),
        whiteSpace: "nowrap",
        fontFamily: FONT.display,
        fontWeight: weight,
        fontSize: size,
        letterSpacing: "-0.045em",
        lineHeight: 1,
        padding: `${size * 0.17}px ${size * 0.3}px ${size * 0.23}px`,
        borderRadius: size * 0.13,
        color,
        background: tone,
        boxShadow: `${size * 0.05}px ${size * 0.12}px ${size * 0.3}px rgba(0,0,0,0.5), 2px 3px 4px rgba(0,0,0,0.35), inset 0 2px 0 rgba(255,255,255,0.34), inset 0 -3px 0 rgba(0,0,0,0.14)`,
      }}
    >
      {children}
    </div>
  );
};

export const FilmText: React.FC<{ x: number; y: number; size: number; lines: string[]; lh?: number; weight?: number }> = ({ x, y, size, lines, lh = 1.08, weight = 620 }) => (
  <div style={{ position: "absolute", left: x, top: y, whiteSpace: "nowrap", fontFamily: FONT.display, fontWeight: weight, fontSize: size, lineHeight: lh, letterSpacing: "-0.04em", color: X.bone, textShadow: "0 0 5px rgba(4,9,13,0.9), 0 0 26px rgba(120,220,240,0.55)" }}>
    {lines.map((l) => (
      <div key={l}>{l}</div>
    ))}
  </div>
);

export const Rail: React.FC = () => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 196 }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 118, height: 34, background: "linear-gradient(180deg, #DDF6FB, #F6FEFF)", boxShadow: "0 0 50px 12px rgba(190,240,250,0.28)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 120, background: "linear-gradient(180deg, #11181C 0%, #2C383E 46%, #56646B 78%, #222C31 100%)", boxShadow: "0 12px 26px rgba(0,0,0,0.55), inset 0 -2px 0 rgba(255,255,255,0.24)" }} />
    {[210, 790].map((x) => (
      <div key={x} style={{ position: "absolute", left: x, top: 74, width: 104, height: 108, borderRadius: "10px 10px 16px 16px", background: "linear-gradient(105deg, #A9B6BC 0%, #E4EDF0 26%, #7E8C93 52%, #4A575E 100%)", boxShadow: "8px 16px 22px rgba(0,0,0,0.55), inset 0 2px 0 rgba(255,255,255,0.7), inset 0 -3px 0 rgba(0,0,0,0.3)" }}>
        <div style={{ position: "absolute", left: 14, right: 14, top: 24, height: 5, borderRadius: 3, background: "rgba(0,0,0,0.35)", boxShadow: "0 2px 0 rgba(255,255,255,0.4)" }} />
        <div style={{ position: "absolute", left: 14, right: 14, top: 40, height: 5, borderRadius: 3, background: "rgba(0,0,0,0.35)", boxShadow: "0 2px 0 rgba(255,255,255,0.4)" }} />
      </div>
    ))}
  </div>
);

export const Ruler: React.FC<{ offset?: number }> = ({ offset = 0 }) => (
  <svg width={60} height={1920} style={{ position: "absolute", right: 0, top: 0, opacity: 0.55 }}>
    {Array.from({ length: 50 }, (_, i) => {
      const y = ((((i * 44 - offset) % 2200) + 2200) % 2200) - 100;
      const long = i % 5 === 0;
      return <line key={i} x1={60} x2={long ? 22 : 40} y1={y} y2={y} stroke={X.glow} strokeWidth={long ? 4 : 3} />;
    })}
  </svg>
);

export const Check: React.FC<{ size: number; p?: number; fill?: string }> = ({ size, p = 1, fill = X.green }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: "none", transform: `scale(${0.8 + 0.2 * p})`, opacity: Math.min(1, p * 2) }}>
    <circle cx={12} cy={12} r={12} fill={fill} />
    <path d="M6.6 12.4 L10.3 16 L17.6 8.4" fill="none" stroke="#fff" strokeWidth={2.9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, p)} />
  </svg>
);

export const ReplyCard: React.FC<{ f: number; at: number; y: number; name: string; role: string; text: string; tint: string; outAt: number }> = ({ f, at, y, name, role, text, tint, outAt }) => {
  if (f < at || f > outAt) return null;
  const p = tween(f, at, at + 11);
  return (
    <div style={{ position: "absolute", left: 60, top: y, width: 960, height: 186, boxSizing: "border-box", padding: "0 38px", display: "flex", alignItems: "center", gap: 32, borderRadius: 22, background: "linear-gradient(170deg, #FFFFFF, #EEF4F3)", color: X.ink, fontFamily: FONT.ui, transform: `translateX(${(1 - p) * 620}px) rotate(${(1 - p) * 3}deg)`, opacity: Math.min(1, p * 3), boxShadow: "12px 22px 44px rgba(0,0,0,0.5), 2px 4px 6px rgba(0,0,0,0.3), inset 0 2px 0 #fff" }}>
      <div style={{ width: 104, height: 104, borderRadius: 52, background: tint, color: "#fff", display: "grid", placeItems: "center", fontWeight: 700, fontSize: 44, letterSpacing: "-0.02em", flex: "none" }}>{name.split(" ").map((s) => s[0]).join("")}</div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 40, fontWeight: 600, color: "#55646C", letterSpacing: "-0.015em", whiteSpace: "nowrap" }}>
          {name}, {role}
        </div>
        <div style={{ fontSize: 60, fontWeight: 680, letterSpacing: "-0.035em", marginTop: 4, whiteSpace: "nowrap" }}>{text}</div>
      </div>
    </div>
  );
};

export const HandLine: React.FC<{ text: string; p: number; x: number; y: number; size: number; color?: string; seed: string; weight?: number; spread?: number }> = ({ text, p, x, y, size, color = X.pen, seed, weight = 700, spread = -0.01 }) => {
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, whiteSpace: "pre", fontFamily: FONT.hand, fontWeight: weight, fontSize: size, lineHeight: 1.1, letterSpacing: `${spread}em`, color, clipPath: `inset(-20% ${(1 - p) * 100}% -20% -4%)`, filter: "url(#penink)" }}>
      {[...text].map((ch, i) => (
        <span key={i} style={{ display: "inline-block", whiteSpace: "pre", transform: `translateY(${(random(`${seed}y${i}`) - 0.5) * size * 0.05}px) rotate(${(random(`${seed}r${i}`) - 0.5) * 5}deg) scale(${0.97 + random(`${seed}s${i}`) * 0.06})` }}>
          {ch}
        </span>
      ))}
    </div>
  );
};

export const PenInk: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      <filter id="penink" x="-5%" y="-20%" width="110%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={4} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={5} />
      </filter>
      <filter id="plaster" x="0%" y="0%" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.05 0.11" numOctaves={3} seed={8} />
        <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.40  0 0 0 0 0.42  0 0 0 0.9 -0.28" />
      </filter>
      <filter id="fibre" x="0%" y="0%" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves={4} seed={3} />
        <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.26  0 0 0 0.4 -0.15" />
      </filter>
    </defs>
  </svg>
);

export const Pen: React.FC<{ x: number; y: number; rot?: number; lift?: number }> = ({ x, y, rot = 0, lift = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0 }}>
    <svg width={700} height={700} viewBox="0 0 700 700" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", transformOrigin: "0 0", transform: `rotate(${rot}deg)` }}>
      <defs>
        <linearGradient id="penbody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4B5A8F" />
          <stop offset="0.25" stopColor="#23305F" />
          <stop offset="0.7" stopColor="#121A38" />
          <stop offset="1" stopColor="#2A3664" />
        </linearGradient>
        <linearGradient id="pensteel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F4F7F8" />
          <stop offset="0.35" stopColor="#B9C3C8" />
          <stop offset="0.7" stopColor="#6F7B82" />
          <stop offset="1" stopColor="#C6CFD3" />
        </linearGradient>
        <filter id="penshadow" x="-20%" y="-60%" width="140%" height="260%">
          <feGaussianBlur stdDeviation={9 + lift * 8} />
        </filter>
      </defs>
      <g transform={`translate(${18 + lift * 26} ${30 + lift * 40}) rotate(48)`} opacity={0.3 - lift * 0.1} filter="url(#penshadow)">
        <path d="M0 0 L70 -20 L560 -24 L560 24 L70 20 Z" fill="#1A1A2A" />
      </g>
      <g transform="rotate(42)">
        <path d="M0 0 L22 -6 L22 6 Z" fill="#2B3138" />
        <path d="M18 -6 L84 -23 L84 23 L18 6 Z" fill="url(#pensteel)" />
        <rect x={84} y={-25} width={330} height={50} rx={4} fill="url(#penbody)" />
        <rect x={252} y={-26} width={14} height={52} fill="url(#pensteel)" />
        <rect x={414} y={-25} width={120} height={50} rx={6} fill="url(#pensteel)" />
        <rect x={534} y={-12} width={34} height={24} rx={8} fill="url(#pensteel)" />
        <path d="M392 -30 L520 -30 L520 -22 L392 -16 Z" fill="#DDE4E7" />
        <rect x={96} y={-17} width={300} height={7} rx={3.5} fill="rgba(255,255,255,0.28)" />
      </g>
    </svg>
  </div>
);

export const Cast: React.FC<{ f: number; at: number; writeAt: number; x: number; y: number }> = ({ f, at, writeAt, x, y }) => {
  if (f < at) return null;
  const WRAPS = 7;
  const h = 58;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 452, height: WRAPS * h + 30, transform: "translateX(-50%)" }}>
      {Array.from({ length: WRAPS }, (_, i) => {
        const p = tween(f, at + i * 3, at + i * 3 + 7);
        if (p <= 0) return null;
        const flip = i % 2 === 0;
        return (
          <div key={i} style={{ position: "absolute", left: -8 + (i % 3) * 4, top: i * h, width: 452 - (i % 3) * 6, height: h + 22, borderRadius: 16, overflow: "hidden", transform: `rotate(${flip ? -2.2 : 1.4}deg)`, clipPath: flip ? `inset(-10% ${(1 - p) * 100}% -40% -10%)` : `inset(-10% -10% -40% ${(1 - p) * 100}%)`, background: "linear-gradient(90deg, #5E7078 0%, #B9C6C9 9%, #EEF3F2 24%, #FFFFFF 42%, #EDF2F1 64%, #A9B7BB 88%, #55666E 100%)", boxShadow: "0 7px 10px rgba(10,20,25,0.38), inset 0 2px 0 rgba(255,255,255,0.8)" }}>
            <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, rgba(60,80,88,0.13) 0 1.5px, transparent 1.5px 7px), repeating-linear-gradient(90deg, rgba(60,80,88,0.11) 0 1.5px, transparent 1.5px 7px)" }} />
            <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.5 }}>
              <rect width="100%" height="100%" filter="url(#plaster)" />
            </svg>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, top: 0, transform: "rotate(-5deg)", transformOrigin: "50% 50%", width: 452, height: "100%" }}>
        <HandLine text="aaram" p={tween(f, writeAt, writeAt + 14, EASE.inOut)} x={36} y={122} size={144} seed="aaram" />
      </div>
    </div>
  );
};

export const Slip: React.FC<{ y: number; rot: number; children: React.ReactNode }> = ({ y, rot, children }) => (
  <div style={{ position: "absolute", left: 34, top: y, width: 1012, height: 1900, transform: `rotate(${rot}deg)`, transformOrigin: "50% 0%" }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: 8, background: "linear-gradient(158deg, #FFFEFA 0%, #F8F5EC 48%, #ECE7DA 100%)", boxShadow: "0 0 90px rgba(160,230,245,0.18), 26px 40px 90px rgba(0,0,0,0.65), 4px 8px 14px rgba(0,0,0,0.4)" }} />
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.32 }}>
      <rect width="100%" height="100%" filter="url(#fibre)" />
    </svg>
    {children}
    <div style={{ position: "absolute", left: 376, top: -62, width: 260, height: 128 }}>
      <div style={{ position: "absolute", left: 84, top: -46, width: 92, height: 84, borderRadius: 46, border: "15px solid #8D9AA1", boxSizing: "border-box", boxShadow: "inset 2px 3px 0 rgba(255,255,255,0.55), 6px 10px 14px rgba(0,0,0,0.35)" }} />
      <div style={{ position: "absolute", left: 0, top: 24, width: 260, height: 92, borderRadius: "16px 16px 8px 8px", background: "linear-gradient(170deg, #4B565D 0%, #242C31 40%, #12181B 100%)", boxShadow: "8px 18px 22px rgba(0,0,0,0.38), inset 0 3px 0 rgba(255,255,255,0.35), inset 0 -4px 0 rgba(0,0,0,0.4)" }} />
    </div>
  </div>
);

export const RxMark: React.FC<{ x: number; y: number; h: number; color?: string }> = ({ x, y, h, color = X.ink }) => (
  <svg width={h * 0.9} height={h} viewBox="0 0 90 100" style={{ position: "absolute", left: x, top: y }}>
    <path d="M14 86 V10 H40 C58 10 64 20 64 30 C64 42 56 50 40 50 H14 M36 50 L80 96 M82 52 L46 96" fill="none" stroke={color} strokeWidth={9} strokeLinecap="square" strokeLinejoin="miter" />
  </svg>
);

const DOMAINS = ["trywillowrig.com", "getwillowrig.io", "willowrig.email"];

const Toggle: React.FC<{ p: number }> = ({ p }) => (
  <div style={{ width: 100, height: 58, borderRadius: 29, background: p > 0.5 ? X.green : "#C4CCD0", position: "relative", flex: "none", boxShadow: "inset 0 2px 4px rgba(0,0,0,0.18)" }}>
    <div style={{ position: "absolute", left: 6 + 42 * p, top: 6, width: 46, height: 46, borderRadius: 23, background: "#fff", boxShadow: "1px 3px 5px rgba(0,0,0,0.3)" }} />
  </div>
);

export const SetupCard: React.FC<{ f: number; at: number; outAt: number; steps: number[] }> = ({ f, at, outAt, steps }) => {
  if (f < at || f > outAt + 14) return null;
  const p = tween(f, at, at + 13);
  const out = tween(f, outAt, outAt + 14, EASE.in);
  const row: React.CSSProperties = { display: "flex", alignItems: "center", height: 128, borderTop: "3px solid #E9EDEF" };
  return (
    <div style={{ position: "absolute", left: 26, top: 70, width: 960, boxSizing: "border-box", padding: "18px 42px 22px", borderRadius: 26, background: "#FFFFFF", fontFamily: FONT.ui, color: X.ink, transform: `translate(${out * 1150}px, ${(1 - p) * 240 - out * 90}px) rotate(${0.9 + (1 - p) * 3 + out * 9}deg)`, opacity: Math.min(1, p * 3), boxShadow: "16px 26px 52px rgba(40,34,20,0.3), 3px 5px 8px rgba(40,34,20,0.2), inset 0 0 0 2px #E4E9EB" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 148 }}>
        <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ height: 92 }} />
        <div style={{ fontSize: 42, fontWeight: 600, color: "#5C6A72", letterSpacing: "-0.015em" }}>Sending domains</div>
      </div>
      {DOMAINS.map((d, i) => {
        const h = snap(f, steps[i]!);
        return (
          <div key={d} style={row}>
            <div style={{ fontSize: 62, fontWeight: 650, letterSpacing: "-0.035em" }}>{d}</div>
            <div style={{ marginLeft: "auto", background: X.green, color: "#fff", fontSize: 46, fontWeight: 680, letterSpacing: "-0.02em", padding: "11px 28px 13px", borderRadius: 16, transform: `scale(${0.86 + 0.14 * h})`, opacity: f >= steps[i]! ? 1 : 0 }}>Healthy</div>
          </div>
        );
      })}
      {["Warm-up on", "Safe daily limit"].map((label, i) => (
        <div key={label} style={row}>
          <div style={{ fontSize: 54, fontWeight: 600, letterSpacing: "-0.025em" }}>{label}</div>
          <div style={{ marginLeft: "auto" }}>
            <Toggle p={Math.min(1, snap(f, steps[3 + i]!))} />
          </div>
        </div>
      ))}
    </div>
  );
};

export const Subtitle: React.FC<{ f: number; words: { text: string; start: number; end: number }[]; voAt: number; y: number; size: number }> = ({ f, words, voAt, y, size }) => {
  const at = Math.round((words[0]!.start + voAt) * 30) - 2;
  const p = tween(f, at, at + 5);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ fontFamily: FONT.ui, fontWeight: 650, fontSize: size, letterSpacing: "-0.02em", lineHeight: 1.2, padding: "12px 28px 14px", borderRadius: 16, background: "#0A1318", boxShadow: "0 0 0 2px rgba(143,227,242,0.16), 6px 12px 26px rgba(0,0,0,0.4)", whiteSpace: "nowrap" }}>
        {words.map((w, i) => (
          <span key={i} style={{ color: f / 30 - voAt >= w.start - 0.03 ? "#FFFFFF" : "rgba(255,255,255,0.42)" }}>
            {w.text}
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

export const Backdrop: React.FC<{ opacity: number }> = ({ opacity }) => <AbsoluteFill style={{ background: "#03080B", opacity }} />;
