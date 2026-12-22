import { useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";

const VERT = `#version 300 es
in vec2 a; out vec2 uv;
void main(){ uv = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }`;

const COMMON = `#version 300 es
precision highp float;
in vec2 uv;
const vec2 REGION_MIN = vec2(-80., -10.);
const float REGION = 160.;
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float s = 0., a = .5; for(int i=0;i<5;i++){ s += a*noise(p); p = mat2(1.6,1.2,-1.2,1.6)*p; a *= .5; } return s; }
float prof(float s, float c){ float q = s < c ? s/c : (1.-s)/(1.-c); return q*q*(1.7-.7*q); }
float dunes(vec2 p){
  vec2 w = p + 9.*(vec2(noise(p*.045+3.1), noise(p*.045+17.7))-.5) + 2.2*(vec2(noise(p*.16+7.), noise(p*.16+31.))-.5);
  float a = dot(w, normalize(vec2(1., .42)))/19. + .30;
  float big = prof(fract(a), .72) * (2.0 + 3.4*noise(p*.032+vec2(5.2, 9.4)));
  float b = dot(w, normalize(vec2(1., -.35)))/7.7 + .13;
  float mid = prof(fract(b), .7) * 1.15*smoothstep(.3,.8,noise(p*.06+41.));
  return big + mid + 4.2*noise(p*.018+2.);
}`;

const HEIGHT = `${COMMON}
out vec4 o;
void main(){ o = vec4(dunes(REGION_MIN + uv*REGION), 0., 0., 1.); }`;

const GBUF = `${COMMON}
layout(location=0) out vec4 oPos; layout(location=1) out vec4 oNor;
uniform vec2 res; uniform vec3 cam; uniform float pitch;
void main(){
  vec2 q = (uv - .5) * vec2(1., res.y/res.x) * 2.;
  vec3 rd = normalize(vec3(q.x*.36, q.y*.36, 1.));
  float cp = cos(pitch), sp = sin(pitch);
  rd = vec3(rd.x, rd.y*cp + rd.z*sp, rd.z*cp - rd.y*sp);
  float t = .6; float last = t; bool hit = false;
  for(int i=0;i<420;i++){
    vec3 p = cam + rd*t;
    float d = p.y - dunes(p.xz);
    if(d < .0008*t){ hit = true; break; }
    if(t > 135. || (rd.y > .0 && p.y > 13.)) break;
    last = t;
    t += clamp(d*.42, .004*t, 1.6);
  }
  if(!hit){ oPos = vec4(rd, -1.); oNor = vec4(0.,1.,0.,1.); return; }
  float lo = last, hi = t;
  for(int i=0;i<12;i++){ float m = .5*(lo+hi); vec3 p = cam + rd*m; if(p.y < dunes(p.xz)) hi = m; else lo = m; }
  t = hi;
  vec3 p = cam + rd*t;
  float e = max(.015, .0016*t);
  float hx = dunes(p.xz+vec2(e,0.)) - dunes(p.xz-vec2(e,0.));
  float hz = dunes(p.xz+vec2(0.,e)) - dunes(p.xz-vec2(0.,e));
  vec3 n = normalize(vec3(-hx, 2.*e, -hz));
  float fade = 1. - smoothstep(9., 34., t);
  vec2 rp = p.xz + .9*(vec2(noise(p.xz*.55), noise(p.xz*.55+13.))-.5);
  float ph = dot(rp, normalize(vec2(.86,.5)))*15. + 3.5*noise(p.xz*.9+4.);
  float wind = smoothstep(.35,.62,noise(p.xz*.13+8.))*.7+.3;
  float rip = cos(ph) + .35*cos(2.*ph+.8);
  n = normalize(n + fade*wind*.15*rip*vec3(.86,0.,.5) + fade*.10*(vec3(hash(floor(p.xz*170.)), .5, hash(floor(p.xz*170.)+9.))-.5));
  float avg = 0.;
  for(int i=0;i<8;i++){ float an = 6.2832*float(i)/8.; avg += dunes(p.xz + 1.8*vec2(cos(an), sin(an))); }
  float ao = clamp(1. - .55*(avg/8. - dunes(p.xz)), .35, 1.15);
  oPos = vec4(p, t); oNor = vec4(n, ao);
}`;

const SHADE = `${COMMON}
out vec4 o;
uniform sampler2D tPos, tNor, tH;
uniform vec2 res; uniform vec3 cam; uniform float pitch;
uniform vec3 sunDir, sunCol, zenith, horizon, haze, sand, fillCol;
uniform float exposure, stars, drift, glow;
float hAt(vec2 p){ return texture(tH, (p-REGION_MIN)/REGION).r; }
float shadow(vec3 p){
  float j = hash(gl_FragCoord.xy + 7.);
  float s = 1., t = .08 + .1*j;
  for(int i=0;i<84;i++){
    vec3 q = p + sunDir*t;
    float d = q.y - hAt(q.xz);
    s = min(s, .5 + 13.*d/t);
    if(s < 0. || q.y > 14.) break;
    t += clamp(d*.55, .04 + .016*t, 1.3)*(.7 + .6*j);
  }
  s = clamp(s, 0., 1.);
  return s*s*(3.-2.*s);
}
vec3 sky(vec3 rd){
  float y = max(rd.y, 0.);
  vec3 c = mix(horizon, zenith, 1.-exp(-y*4.6));
  float m = max(dot(rd, sunDir), 0.);
  c += sunCol*glow*(.34*pow(m, 9.) + .5*pow(m, 60.) + 3.*pow(m, 1400.));
  vec2 cp = rd.xz/(y+.13)*vec2(.42, 1.5) + vec2(drift, 0.);
  float cl = smoothstep(.5, .92, fbm(cp + .6*fbm(cp*1.7)));
  cl *= smoothstep(.03, .2, y)*(1.-smoothstep(.36,.66,y));
  c = mix(c, mix(horizon, sunCol*.55+horizon*.5, .5+.5*pow(m,3.)), cl*.38);
  vec2 sp = floor(rd.xy/rd.z*420.);
  float st = hash(sp);
  c += stars*step(.9965, st)*(.25+.75*hash(sp+4.))*smoothstep(.1,.4,y);
  return c;
}
void main(){
  vec4 P = texture(tPos, uv); vec4 N = texture(tNor, uv);
  vec3 col;
  if(P.w < 0.){
    vec3 rd = normalize(P.xyz);
    col = sky(rd);
    float el = rd.y/length(rd.xz), az = atan(rd.x, rd.z);
    for(int k=0;k<3;k++){
      float fk = float(k);
      float r = .058 - .016*fk + (.05 - .010*fk)*(fbm(vec2(az*(4.5+fk*2.6)+fk*11.3, fk*7.)) - .35) + .006*fbm(vec2(az*38.+fk*5., 2.));
      float a = smoothstep(r+.0007, r-.0007, el);
      vec3 mcol = mix(mix(haze, fillCol*.42, .24+.15*fk), sunCol*sand*.2, .10);
      mcol = mix(mcol, haze, .55*smoothstep(r, r-.055, el));
      col = mix(col, mcol, a);
    }
  } else {
    vec3 rd = normalize(P.xyz - cam);
    float nl = dot(N.xyz, sunDir);
    float sh = nl > 0. ? shadow(P.xyz) : 0.;
    float wrap = max(nl, 0.);
    float amb = N.w*(.5 + .5*N.y);
    float tone = .9 + .2*noise(P.xz*.5) ;
    vec3 alb = sand*tone;
    float back = pow(max(dot(rd, sunDir), 0.), 5.);
    vec3 hv = normalize(sunDir - rd);
    float spec = pow(max(dot(N.xyz, hv), 0.), 26.);
    col = alb*(sunCol*wrap*sh*1.25*(1.+.7*back) + fillCol*amb);
    col += sunCol*spec*sh*.10;
    float bounce = max(dot(N.xyz, normalize(vec3(-sunDir.x, .15, -sunDir.z))), 0.);
    col += alb*sunCol*bounce*.09*N.w;
    float fg = 1. - exp(-pow(P.w/82., 1.35));
    vec3 hz = haze + sunCol*glow*.22*pow(max(dot(rd, sunDir), 0.), 6.);
    col = mix(col, hz, fg);
  }
  col *= exposure;
  col = (col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);
  col = pow(clamp(col, 0., 1.), vec3(1./2.2));
  col = mix(col, col*col*(3.-2.*col), .22);
  col += (hash(gl_FragCoord.xy) - .5)/160.;
  o = vec4(col, 1.);
}`;

type V3 = [number, number, number];
type Look = { sun: [number, number]; sunCol: V3; zenith: V3; horizon: V3; haze: V3; sand: V3; fill: V3; exposure: number; stars: number; glow: number };

const hex = (h: string): V3 => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2) as V3;
const mul = (c: V3, k: number): V3 => [c[0] * k, c[1] * k, c[2] * k];

export const LOOKS = {
  nine: { sun: [-66, 14], sunCol: mul(hex("#FFBE82"), 2.7), zenith: hex("#1D5C86"), horizon: hex("#E8A880"), haze: hex("#C79684"), sand: hex("#CB9468"), fill: mul(hex("#6F95C4"), 0.5), exposure: 0.66, stars: 0, glow: 0.4 },
  noon: { sun: [-52, 47], sunCol: mul(hex("#FFF0D2"), 2.0), zenith: hex("#0E4A92"), horizon: hex("#79ABD0"), haze: hex("#8FAFC4"), sand: hex("#CD9C6E"), fill: mul(hex("#7FA8DC"), 0.4), exposure: 0.62, stars: 0, glow: 0.2 },
  two: { sun: [58, 30], sunCol: mul(hex("#FFB55C"), 2.6), zenith: hex("#2B4468"), horizon: hex("#D08A50"), haze: hex("#B87C52"), sand: hex("#C98850"), fill: mul(hex("#7C80AE"), 0.42), exposure: 0.62, stars: 0, glow: 0.4 },
  crash: { sun: [60, 25], sunCol: mul(hex("#FF6A34"), 2.5), zenith: hex("#0D0F1C"), horizon: hex("#7C3C30"), haze: hex("#452B33"), sand: hex("#B87C5E"), fill: mul(hex("#4A4A78"), 0.5), exposure: 0.7, stars: 0, glow: 0.22 },
  sleep: { sun: [64, 16], sunCol: mul(hex("#A8583F"), 0.8), zenith: hex("#090B14"), horizon: hex("#33232C"), haze: hex("#221920"), sand: hex("#9A6858"), fill: mul(hex("#3A4066"), 0.26), exposure: 0.72, stars: 0.4, glow: 0.3 },
  calm: { sun: [50, 34], sunCol: mul(hex("#FFBE70"), 3.0), zenith: hex("#1A5A8C"), horizon: hex("#F2B27E"), haze: hex("#DDA67E"), sand: hex("#D39A68"), fill: mul(hex("#7E9CCB"), 0.62), exposure: 0.72, stars: 0, glow: 0.42 },
} satisfies Record<string, Look>;

export type LookName = keyof typeof LOOKS;

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

export const mixLook = (a: Look, b: Look, k: number): Look => ({
  sun: [lerp(a.sun[0], b.sun[0], k), lerp(a.sun[1], b.sun[1], k)],
  sunCol: lerp3(a.sunCol, b.sunCol, k),
  zenith: lerp3(a.zenith, b.zenith, k),
  horizon: lerp3(a.horizon, b.horizon, k),
  haze: lerp3(a.haze, b.haze, k),
  sand: lerp3(a.sand, b.sand, k),
  fill: lerp3(a.fill, b.fill, k),
  exposure: lerp(a.exposure, b.exposure, k),
  stars: lerp(a.stars, b.stars, k),
  glow: lerp(a.glow, b.glow, k),
});

const RES: [number, number] = [1350, 2400];
const CAM: V3 = [0, 9.6, 0];
const PITCH = -0.02;

const program = (gl: WebGL2RenderingContext, frag: string) => {
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    gl.attachShader(prog, s);
  }
  gl.bindAttribLocation(prog, 0, "a");
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? "link");
  return prog;
};

const texture = (gl: WebGL2RenderingContext, w: number, h: number, internal: number, format: number, filter: number) => {
  const t = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, gl.FLOAT, null);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v);
  return t;
};

const bake = (canvas: HTMLCanvasElement) => {
  const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false, alpha: false });
  if (!gl) throw new Error("webgl2 is required");
  if (!gl.getExtension("EXT_color_buffer_float") || !gl.getExtension("OES_texture_float_linear")) throw new Error("float targets are required");
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const target = (w: number, h: number, texs: WebGLTexture[], frag: string) => {
    const prog = program(gl, frag);
    gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer());
    texs.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0));
    gl.drawBuffers(texs.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    gl.viewport(0, 0, w, h);
    gl.useProgram(prog);
    gl.uniform2f(gl.getUniformLocation(prog, "res"), ...RES);
    gl.uniform3f(gl.getUniformLocation(prog, "cam"), ...CAM);
    gl.uniform1f(gl.getUniformLocation(prog, "pitch"), PITCH);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const height = texture(gl, 2048, 2048, gl.R32F, gl.RED, gl.LINEAR);
  target(2048, 2048, [height], HEIGHT);
  const pos = texture(gl, ...RES, gl.RGBA32F, gl.RGBA, gl.NEAREST);
  const nor = texture(gl, ...RES, gl.RGBA32F, gl.RGBA, gl.NEAREST);
  target(...RES, [pos, nor], GBUF);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, ...RES);
  const shade = program(gl, SHADE);
  gl.useProgram(shade);
  [pos, nor, height].forEach((t, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.uniform1i(gl.getUniformLocation(shade, ["tPos", "tNor", "tH"][i]!), i);
  });
  return { gl, shade };
};

export const Dunes: React.FC<{ look: Look; drift: number; style?: React.CSSProperties }> = ({ look, drift, style }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const baked = useRef<ReturnType<typeof bake> | null>(null);
  useLayoutEffect(() => {
    if (!ref.current) return;
    baked.current ??= bake(ref.current);
    const { gl, shade } = baked.current;
    const u = (name: string) => gl.getUniformLocation(shade, name);
    const [az, el] = look.sun.map((d) => (d * Math.PI) / 180) as [number, number];
    gl.uniform2f(u("res"), ...RES);
    gl.uniform3f(u("cam"), ...CAM);
    gl.uniform1f(u("pitch"), PITCH);
    gl.uniform3f(u("sunDir"), Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    gl.uniform3f(u("sunCol"), ...look.sunCol);
    gl.uniform3f(u("zenith"), ...look.zenith);
    gl.uniform3f(u("horizon"), ...look.horizon);
    gl.uniform3f(u("haze"), ...look.haze);
    gl.uniform3f(u("sand"), ...look.sand);
    gl.uniform3f(u("fillCol"), ...look.fill);
    gl.uniform1f(u("exposure"), look.exposure);
    gl.uniform1f(u("stars"), look.stars);
    gl.uniform1f(u("glow"), look.glow);
    gl.uniform1f(u("drift"), drift);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.finish();
  }, [look, drift]);
  return (
    <AbsoluteFill style={style}>
      <canvas ref={ref} width={RES[0]} height={RES[1]} style={{ width: "100%", height: "100%", display: "block" }} />
    </AbsoluteFill>
  );
};
