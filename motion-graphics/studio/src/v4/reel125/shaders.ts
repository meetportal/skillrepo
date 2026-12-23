export const HEAD = `#version 300 es
`;

export const COMMON = `
precision highp float;
precision highp int;
uniform vec3 uEye, uSun, uSunCol, uFill, uSky, uRoom, uLampAt, uLampCol;
uniform vec3 uKeyL, uKeyR, uMoodL, uMoodR, uGlowCol, uPilotCol;
uniform vec4 uLaserN, uLaser;
uniform float uDawn, uT, uSeed;
uniform mat3 uBasis;
uniform vec3 uLens;
uniform mat4 uVP;
uniform sampler2D uBalls, uNoise, uEnv, uAtlas;
uniform int uCount;
uniform vec4 uJars[2];
uniform vec4 uJarB[2];
const vec3 KEY = vec3(-0.46, 0.50, 0.73);
const vec3 PILOT = vec3(0.93, -0.15, 1.56);
float sq(float x){ return x * x; }
vec4 nz(vec2 p){ return texture(uNoise, p); }
vec4 nl(vec2 p, float l){ return textureLod(uNoise, p, l); }
vec4 ball(int i){ return texelFetch(uBalls, ivec2(i, 0), 0); }
vec4 row(int i, int r){ return texelFetch(uBalls, ivec2(i, r), 0); }
vec3 spin(vec4 q, vec3 v){ return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

vec3 key(vec3 p){
  vec3 L = normalize(uSun);
  vec2 q = p.xz + L.xz * ((1.3 - p.y) / L.y);
  float d = min(length(q - vec2(-0.93, 0.0)), length(q - vec2(0.93, 0.0)));
  float pool = smoothstep(1.32, 1.24, d) * (1.0 - 0.35 * smoothstep(0.7, 1.3, d));
  float wide = uDawn * smoothstep(9.0, 1.0, length(q - vec2(1.6, 0.0)));
  return mix(uKeyL, uKeyR, smoothstep(-0.12, 0.12, q.x)) * mix(pool, max(pool, 0.9), wide);
}
vec3 mood(vec3 p){ return mix(uMoodL, uMoodR, smoothstep(-0.35, 0.35, p.x)); }

float laserAt(vec3 p, float width){
  float d = dot(p, uLaserN.xyz) - uLaser.x;
  float side = mix(1.0, smoothstep(0.25, -0.25, p.x), uLaser.w);
  return exp(-sq(d / width)) * uLaser.z * side;
}
vec3 laser(vec3 p, vec3 n){
  if (uLaser.z <= 0.0) return vec3(0.0);
  float e = laserAt(p, uLaser.y);
  float wash = laserAt(p, uLaser.y * 9.0);
  float face = 0.45 + 0.55 * max(dot(n, normalize(vec3(0.1, 0.6, 0.6))), 0.0);
  return (vec3(7.0, 0.30, 0.16) * e + vec3(0.22, 0.005, 0.003) * wash) * face;
}

vec3 envDirect(vec3 d){
  vec3 c = uRoom * (1.0 + 0.8 * d.y);
  if (d.y > 0.05) {
    vec2 s = d.xz / d.y;
    float top = smoothstep(0.06, 0.0, abs(s.x + 0.35) - 0.62) * smoothstep(0.05, 0.0, abs(s.y + 0.30) - 0.26);
    c += uFill * vec3(1.0, 0.99, 0.96) * 6.0 * top;
  }
  if (d.z > 0.0) {
    vec2 s = d.xy / max(d.z, 0.02);
    float box = smoothstep(0.05, 0.0, abs(s.x + 1.02) - 0.26) * smoothstep(0.07, 0.0, abs(s.y - 1.05) - 0.80);
    c += uFill * vec3(1.0, 0.99, 0.97) * 3.0 * box;
    c += uFill * 0.05 * smoothstep(-0.2, 1.0, d.y);
  }
  float az = atan(d.x, d.z);
  float el = d.y / max(length(d.xz), 0.01);
  float side = smoothstep(0.03, 0.0, abs(az + 1.80) - 0.10) * smoothstep(0.05, 0.0, abs(el - 0.55) - 0.75);
  float other = smoothstep(0.05, 0.0, abs(az - 1.84) - 0.05) * smoothstep(0.1, 0.0, abs(el - 0.5) - 0.7);
  c += uFill * vec3(0.94, 0.98, 1.0) * (5.0 * side + 2.6 * other);
  float screen = smoothstep(0.1, 0.0, abs(az - sign(az) * 3.14159) - 0.42) * smoothstep(0.1, 0.0, abs(el - 0.75) - 0.38);
  c += uGlowCol * screen;
  float low = exp(-max(d.y, 0.0) * 2.6) * smoothstep(-0.12, 0.02, d.y);
  float right = 0.35 + 0.65 * smoothstep(-0.7, 0.9, d.x);
  c += uDawn * (vec3(1.45, 0.52, 0.16) * low * right + vec3(0.18, 0.09, 0.16) * smoothstep(-0.1, 0.9, d.y));
  c = mix(c, uFill * 0.045 + uRoom * 0.4 + uDawn * vec3(0.10, 0.045, 0.02), smoothstep(0.02, -0.10, d.y));
  float s = max(dot(d, normalize(uSun)), 0.0);
  c += uSunCol * (smoothstep(0.9940, 0.9965, s) * 9.0 + pow(s, 160.0) * 0.5);
  return c;
}

vec3 env(vec3 d, float lod){
  vec2 uv = vec2(atan(d.x, -d.z) / 6.2831853 + 0.5, asin(clamp(d.y, -1.0, 1.0)) / 3.14159265 + 0.5);
  return textureLod(uEnv, uv, lod).rgb;
}

float jarEdge(vec4 j, vec4 k, float y){
  float neckY = k.y - k.w, bodyY = neckY - k.z;
  float u = clamp((y - bodyY) / max(k.z, 0.001), 0.0, 1.0);
  return mix(j.w, k.x, u * u * (3.0 - 2.0 * u));
}

vec4 sunAt(vec3 p, int skip, bool floorLight){
  vec3 L = normalize(uSun);
  vec3 T = vec3(1.0), C = vec3(0.0);
  for (int j = 0; j < uCount; j++) {
    if (j == skip) continue;
    vec4 b = ball(j);
    vec3 v = b.xyz - p;
    float s = dot(v, L);
    if (s < -b.w * 0.5) continue;
    float rho = length(v - L * s) / b.w;
    if (rho > 1.35) continue;
    vec3 g = row(j, 2).rgb;
    float k = s / b.w;
    vec3 tint = mix(g * g * g, vec3(dot(g, vec3(0.3))), 0.10);
    float soft = 0.02 + 0.012 * k;
    T *= mix(tint * 0.62 + 0.03, vec3(1.0), smoothstep(1.0 - soft, 1.0 + soft, rho));
    if (floorLight) {
      float rb = abs(1.0 - k / 2.1) + 0.10 + 0.02 * k;
      float core = smoothstep(rb * 1.15, rb * 0.55, rho) / (rb * rb * 5.0 + 0.24);
      float rim = exp(-sq((rho - rb * 0.92) / 0.09)) * 0.7;
      C += g * g * (core + rim) * exp(-k * 0.10) * 1.25;
    }
  }
  if (floorLight) {
    for (int j = 0; j < 2; j++) {
      vec4 a = uJars[j], k = uJarB[j];
      vec2 h = normalize(L.xz);
      vec2 v = a.xz - p.xz;
      float s = dot(v, h);
      if (s < -a.w) continue;
      float side = v.x * h.y - v.y * h.x;
      float rise = L.y / length(L.xz);
      float y = p.y - a.y + s * rise;
      if (y < -0.3 || y > k.y + 0.4 || p.y < a.y - 0.05) continue;
      float r = jarEdge(a, k, y);
      float u = abs(side) / r;
      float inside = smoothstep(1.02, 0.98, u) * smoothstep(k.y + 0.02, k.y - 0.02, y);
      float wall = exp(-sq((u - 0.955) / 0.030));
      float line = exp(-sq((u - 0.88) / 0.018)) + 0.8 * exp(-sq((u - 1.025) / 0.012));
      T *= mix(1.0, 0.84, inside) * (1.0 - 0.62 * wall * smoothstep(k.y + 0.02, k.y - 0.02, y));
      float web = pow(1.0 - abs(nl(vec2(side * 0.23, y * 0.09) + 0.2, 0.0).x - 0.5) * 2.0, 9.0);
      C += vec3(1.0, 0.98, 0.92) * (line * 0.62 * step(y, k.y) + web * inside * 0.42) * smoothstep(-0.2, 0.3, y);
    }
  }
  float shade = dot(T, vec3(0.333));
  return vec4(T + C * (0.45 + 0.75 * shade), shade);
}

float occlude(vec3 p, vec3 n, int skip){
  float ao = 1.0;
  for (int j = 0; j < uCount; j++) {
    if (j == skip) continue;
    vec4 b = ball(j);
    vec3 v = b.xyz - p;
    float d2 = dot(v, v);
    if (d2 > b.w * b.w * 26.0) continue;
    float d = sqrt(d2);
    ao *= 1.0 - clamp(dot(n, v) / d * 0.8 + 0.2, 0.0, 1.0) * min(b.w * b.w / d2, 1.0) * 0.92;
  }
  return ao;
}

vec3 lampOn(vec3 p, vec3 n, float wrap){
  vec3 v = uLampAt - p;
  float d2 = dot(v, v);
  vec3 c = uLampCol * max((dot(n, v / sqrt(d2)) + wrap) / (1.0 + wrap), 0.0) / (d2 + 0.25);
  v = PILOT - p;
  d2 = dot(v, v);
  return c + uPilotCol * max((dot(n, v / sqrt(d2)) + wrap) / (1.0 + wrap), 0.0) / (d2 * d2 * 14.0 + d2 * 3.0 + 0.12) * 0.06;
}

int nearest(vec3 ro, vec3 rd, int skip, out float t){
  t = 1e5; int id = -1;
  for (int j = 0; j < uCount; j++) {
    if (j == skip) continue;
    vec4 b = ball(j);
    vec3 v = b.xyz - ro;
    float s = dot(v, rd);
    if (s < 0.0) continue;
    float h2 = b.w * b.w - (dot(v, v) - s * s);
    if (h2 <= 0.0) continue;
    float q = s - sqrt(h2);
    if (q > -0.001 && q < t) { t = q; id = j; }
  }
  return id;
}

vec3 glance(int j, vec3 p, vec3 rd){
  vec4 b = ball(j);
  vec4 g = row(j, 2), c = row(j, 3), a = row(j, 4);
  vec3 n = (p - b.xyz) / b.w;
  vec3 L = normalize(uSun);
  float band = 0.5 + 0.5 * sin(dot(spin(row(j, 1) * vec4(-1.0, -1.0, -1.0, 1.0), n), vec3(3.0, 7.0, 2.0)) + a.w * 6.0);
  vec3 col = mix(c.rgb, a.rgb, band * 0.45);
  float back = max(dot(n, L) * 0.5 + 0.5, 0.0);
  float glow = pow(max(dot(n, -L), 0.0), 3.0);
  vec3 lit = (uFill * (0.28 + 0.4 * max(dot(n, KEY), 0.0)) + uSky * 0.6) * mood(b.xyz) + uSunCol * key(b.xyz) * (0.14 * back + 0.28 * glow) + lampOn(p, n, 0.4);
  vec3 o = col * lit;
  float dens = g.w < 0.5 ? 0.45 : g.w < 1.5 ? 0.9 : 0.12;
  o = mix(env(refract(rd, n, 0.9), 2.0) * mood(b.xyz) * g.rgb * g.rgb * 0.7, o, dens);
  float f = 0.04 + 0.96 * pow(1.0 - max(dot(-rd, n), 0.0), 5.0);
  return mix(o, env(reflect(rd, n), 1.0) * mood(b.xyz), f) + laser(p, n) * 0.6;
}

vec3 look(vec3 ro, vec3 rd, int skip, float lod){
  float t;
  int j = nearest(ro, rd, skip, t);
  if (j < 0) return env(rd, lod) * mood(ro);
  return glance(j, ro + rd * t, rd);
}

vec3 rayAt(vec2 px){ return normalize(uBasis * vec3((px.x - uLens.y) / uLens.x, (uLens.z - px.y) / uLens.x, -1.0)); }
`;

export const SCREEN_VERT = `${HEAD}
precision highp float;
in vec3 position;
void main(){ gl_Position = vec4(position.xy, 0.9999995, 1.0); }`;

export const ENV_FRAG = `${HEAD}${COMMON}
out vec4 o;
void main(){
  vec2 uv = gl_FragCoord.xy / vec2(1024.0, 512.0);
  float a = (uv.x - 0.5) * 6.2831853, b = (uv.y - 0.5) * 3.14159265;
  o = vec4(min(envDirect(vec3(sin(a) * cos(b), sin(b), -cos(a) * cos(b))), 40.0), 1.0);
}`;

export const BACK_FRAG = `${HEAD}${COMMON}
out vec4 o;
void main(){
  vec3 rd = rayAt(vec2(gl_FragCoord.x, 1920.0 - gl_FragCoord.y));
  float t = (-4.2 - uEye.z) / min(rd.z, -0.02);
  vec3 p = uEye + rd * t;
  float tex = nl(p.xy * vec2(0.05, 0.05), 0.0).x;
  vec3 c = uRoom * 0.35 + uFill * vec3(0.010, 0.011, 0.013) * (0.6 + 0.8 * tex) * exp(-sq((p.y - 2.2) / 3.4) - sq(p.x / 3.2));
  if (uDawn > 0.0) {
    float h = p.y - 0.4 + (p.x - 1.0) * 0.10;
    vec3 warm = mix(vec3(0.95, 0.30, 0.075), vec3(0.20, 0.085, 0.13), smoothstep(-0.6, 5.6, p.y));
    vec2 q = vec2(p.x - p.y * 0.32 - 0.6, p.y - 3.1 + p.x * 0.18);
    float pane = smoothstep(0.16, -0.16, abs(q.x) - 2.5) * smoothstep(0.16, -0.16, abs(q.y) - 2.7);
    float slat = smoothstep(0.24, 0.40, abs(fract(h * 1.55) - 0.5));
    float mull = smoothstep(0.05, 0.14, abs(q.x));
    c += uDawn * warm * (0.13 + 0.92 * pane * slat * mull) * (0.9 + 0.2 * tex);
  }
  o = vec4(c, 1.0);
}`;

export const MESH_VERT = `${HEAD}${COMMON}
in vec3 position;
in vec3 normal;
in vec2 uv;
uniform mat4 modelMatrix;
out vec3 vP; out vec3 vN; out vec2 vUv; out vec3 vL; out vec3 vM;
void main(){
  vec4 p = modelMatrix * vec4(position, 1.0);
  vP = p.xyz; vL = position; vUv = uv; vM = normal;
  vN = mat3(modelMatrix) * normal;
  gl_Position = uVP * p;
}`;

const SCRATCH = `
float scratches(vec2 g){
  float a = nz(vec2(g.x * 0.009, g.y * 6.3)).x;
  float b = nz(vec2(g.x * 0.021 + 0.3, g.y * 12.7)).y;
  float c = nz(vec2(g.x * 0.004 + 0.7, g.y * 3.1)).z;
  return (a - 0.5) * 0.34 + (b - 0.5) * 0.30 + (c - 0.5) * 0.10;
}`;

export const TOP_FRAG = `${HEAD}${COMMON}${SCRATCH}
in vec3 vP; in vec3 vN; in vec2 vUv; in vec3 vL; in vec3 vM;
out vec4 o;
uniform sampler2D uMirror;
uniform float uEdge;
void main(){
  vec3 rd = normalize(vP - uEye);
  vec3 n = vec3(0.0, 1.0, 0.0);
  float br = scratches(vP.xz);
  float smudge = nz(vP.xz * 0.13 + 0.2).w;
  vec2 uv = gl_FragCoord.xy / vec2(1080.0, 1920.0);
  vec3 mir = vec3(0.0); float sum = 0.0;
  float reach = 0.0085 + 0.010 * smudge;
  for (int i = -5; i <= 5; i++) {
    float k = float(i) / 5.0;
    float w = exp(-k * k * 2.2);
    mir += textureLod(uMirror, uv + vec2(br * 0.0035, k * reach + br * 0.004), 1.1).rgb * w;
    sum += w;
  }
  mir /= sum;
  float c = max(-rd.y, 0.0);
  float f = 0.44 + 0.56 * pow(1.0 - c, 5.0);
  vec3 steel = vec3(0.60, 0.62, 0.65);
  float ao = occlude(vP, n, -1);
  float jarAo = 1.0;
  for (int j = 0; j < 2; j++) {
    float d = length(vP.xz - uJars[j].xz) - uJars[j].w * 0.93;
    jarAo *= 1.0 - 0.6 * exp(-max(d, 0.0) / 0.07);
  }
  vec3 L = normalize(uSun);
  vec3 col = steel * f * (mir + env(reflect(rd, normalize(n + vec3(0.0, 0.0, br * 0.12))), 4.6) * 0.30 * mood(vP)) * (0.82 + br * 0.8) * mix(1.0, 0.72, smudge * smudge);
  vec4 s = sunAt(vP + n * 0.001, -1, true);
  vec3 lit = key(vP);
  col += vec3(0.090, 0.094, 0.10) * (1.0 + br * 1.3) * uSunCol * lit * s.rgb * L.y;
  col += vec3(0.030, 0.031, 0.034) * (1.0 + br) * (uFill * mood(vP) + uSky) * ao;
  col += vec3(0.22) * (1.0 + br) * lampOn(vP, n, 0.1);
  col *= mix(1.0, jarAo * mix(1.0, ao, 0.5), 0.85);
  col += laser(vP, n) * (0.34 + 0.5 * br);
  float lip = smoothstep(0.030, 0.0, uEdge - vP.z);
  col += lip * (uFill * 0.16 * mood(vP) + uSunCol * lit * 0.05) * (1.0 + br);
  o = vec4(max(col, 0.0), 1.0);
}`;

export const APRON_FRAG = `${HEAD}${COMMON}${SCRATCH}
in vec3 vP; in vec3 vN; in vec2 vUv; in vec3 vL; in vec3 vM;
out vec4 o;
uniform sampler2D uSheet;
uniform vec4 uPlate;
uniform vec4 uCut;
uniform vec4 uRows;
void main(){
  vec3 rd = normalize(vP - uEye);
  float br = scratches(vP.xy + 3.7);
  float down = -vP.y;
  vec3 n = normalize(vec3(0.0, br * 0.10, 1.0));
  float bev = smoothstep(0.045, 0.0, down);
  n = normalize(n + vec3(0.0, 0.9, 0.0) * bev);
  float seam = smoothstep(0.012, 0.004, abs(down - 2.36));
  vec3 L = normalize(uSun);
  vec3 r = reflect(rd, n);
  float fall = exp(-down * 0.42);
  vec3 m = mix(uMoodL, uMoodR, smoothstep(-1.5, 1.3, vP.x));
  vec3 col = vec3(0.60, 0.62, 0.65) * env(r, 4.4) * 0.40 * m;
  col += vec3(0.046, 0.049, 0.054) * uFill * m * (0.25 + 0.75 * max(dot(n, KEY), 0.0)) * (1.0 + br * 1.5);
  float sheen = exp(-sq((vP.x + 0.9 + down * 0.35) / 1.5));
  col += vec3(0.060, 0.062, 0.066) * uFill * m * sheen * (1.0 + br * 2.0);
  col += uDawn * (vec3(0.026, 0.026, 0.034) + vec3(0.20, 0.092, 0.038) * exp(-sq((down - 0.04) / 0.22)) + vec3(0.13, 0.060, 0.030) * exp(-sq((vP.x - 3.5 + down * 0.5) / 1.1))) * (1.0 + br * 1.2);
  col *= mix(0.12, 1.0, fall);
  col += lampOn(vP, n, 0.1) * vec3(0.20) * (1.0 + br);
  col *= 1.0 - 0.8 * seam;
  col += bev * uFill * 0.12 * m;
  col += laser(vP, n) * 0.16;
  vec2 q = (vP.xy - uPlate.xy) / uPlate.zw;
  if (uCut.w > 0.0 && q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) {
    vec2 g = vec2(q.x, q.y);
    vec4 t = texture(uSheet, g);
    float cut = t.a;
    vec2 e = vec2(0.0022, 0.0022 * uPlate.z / uPlate.w);
    float ul = texture(uSheet, g + vec2(-e.x, e.y)).a, dr = texture(uSheet, g + vec2(e.x, -e.y)).a;
    float rowAt = 1.0 - q.y;
    float head = rowAt < uRows.x ? uCut.x : rowAt < uRows.y ? uCut.y : uCut.z;
    float on = smoothstep(head + 0.002, head - 0.002, q.x) * step(0.0001, head);
    float back = head - q.x;
    float active_ = step(0.0001, head) * step(head, 1.05);
    float heat = exp(-max(back, 0.0) * 9.0) * active_;
    vec3 paint = pow(max(t.rgb, 0.0), vec3(2.2)) * (0.80 + 0.35 * uDawn);
    float deep = 0.0;
    for (int i = 1; i <= 5; i++) deep += (1.0 - texture(uSheet, g + vec2(-e.x, e.y) * float(i) * 0.75).a) * (1.2 - float(i) * 0.2);
    paint *= 1.0 - 0.82 * clamp(deep / 3.0, 0.0, 1.0);
    paint *= 1.0 + br * 0.35;
    vec3 hot = mix(vec3(3.4, 0.55, 0.08), vec3(7.0, 4.4, 1.9), smoothstep(0.80, 1.0, heat));
    vec3 inner = mix(paint, hot, clamp(heat * 1.15, 0.0, 1.0));
    col += vec3(0.55, 0.42, 0.30) * clamp(ul - cut, 0.0, 1.0) * on * 0.8;
    col *= 1.0 - 0.6 * clamp(dr - cut, 0.0, 1.0) * on;
    col = mix(col, inner, cut * on);
  }
  if (uCut.w > 0.0) {
    for (int i = 0; i < 3; i++) {
      float head = i == 0 ? uCut.x : i == 1 ? uCut.y : uCut.z;
      if (head <= 0.0 || head > 1.05) continue;
      float a0 = i == 0 ? 0.0 : i == 1 ? uRows.x : uRows.y, a1 = i == 0 ? uRows.x : i == 1 ? uRows.y : 1.0;
      vec2 at = uPlate.xy + uPlate.zw * vec2(head, 1.0 - mix(a0, a1, 0.46));
      vec2 v = vP.xy - at;
      v.y = max(abs(v.y) - (a1 - a0) * uPlate.w * 0.34, 0.0);
      float d = length(v);
      float fade = smoothstep(0.0, 0.04, head) * smoothstep(1.05, 0.98, head);
      col += (vec3(5.0, 2.2, 0.7) * exp(-d * d * 5200.0) + vec3(0.95, 0.24, 0.05) * exp(-d * 11.0) + vec3(0.16, 0.04, 0.01) * exp(-d * 3.0)) * fade * (1.0 + br);
    }
  }
  o = vec4(max(col, 0.0), 1.0);
}`;

export const METAL_FRAG = `${HEAD}${COMMON}${SCRATCH}
in vec3 vP; in vec3 vN; in vec2 vUv; in vec3 vL; in vec3 vM;
out vec4 o;
uniform vec4 uTone;
uniform vec4 uGlow;
uniform float uDisc;
void main(){
  vec3 rd = normalize(vP - uEye);
  vec3 n = normalize(vN);
  if (dot(n, rd) > 0.0) n = -n;
  float br = uDisc > 0.5 ? nz(vec2(length(vL.xz) * 4.0, 0.3)).x - 0.5 : scratches(vec2(vP.y + vP.x * 0.3, vP.x * 0.6 + vP.z));
  vec3 bn = normalize(n + vec3(br * 0.06, br * 0.05, 0.0));
  vec3 L = normalize(uSun);
  vec3 r = reflect(rd, bn);
  vec3 m = mood(vP);
  float f = 0.62 + 0.38 * pow(1.0 - max(dot(-rd, bn), 0.0), 5.0);
  vec3 lit = key(vP) * uSunCol;
  float spec = pow(max(dot(r, L), 0.0), 26.0);
  float ao = occlude(vP + n * 0.01, n, -1);
  vec3 col = uTone.rgb * (env(r, uTone.w) * f * m * mix(0.5, 1.0, ao) + lit * (0.16 * max(dot(bn, L), 0.0) + 0.7 * spec) + uFill * m * 0.12 * (0.3 + max(dot(bn, KEY), 0.0)) + lampOn(vP, bn, 0.2) * 1.1 * mix(0.35, 1.0, ao) + uDawn * vec3(0.16, 0.06, 0.02));
  col *= 1.0 + br * 0.5;
  col += laser(vP, bn) * 0.55;
  col += uGlow.rgb * (0.55 + 0.45 * pow(max(dot(-rd, n), 0.0), 2.0));
  o = vec4(max(col, 0.0), 1.0);
}`;

export const SIGN_FRAG = `${HEAD}${COMMON}
in vec3 vP; in vec3 vN; in vec2 vUv; in vec3 vL; in vec3 vM;
out vec4 o;
uniform sampler2D uSheet;
uniform vec4 uKind;
void main(){
  vec3 n = normalize(vN);
  vec3 rd = normalize(vP - uEye);
  vec3 a = pow(texture(uSheet, vUv).rgb, vec3(2.2));
  float f = 0.04 + 0.5 * pow(1.0 - max(dot(-rd, n), 0.0), 5.0);
  vec3 col = a * uKind.x + vec3(0.006) * uFill + env(reflect(rd, n), 2.5) * f * 0.35 * mood(vP);
  col += a * uKind.y * uFill * mood(vP);
  o = vec4(col, 1.0);
}`;

export const BALL_VERT = `${HEAD}${COMMON}
in vec3 position;
flat out int vId;
out vec3 vW;
void main(){
  vId = gl_InstanceID;
  vec4 b = ball(vId);
  vec3 v = b.xyz - uEye;
  float d = max(length(v), b.w * 1.02);
  v /= length(v);
  vec3 x = normalize(cross(v, vec3(0.0, 1.0, 0.0001)));
  vec3 y = cross(x, v);
  float s = b.w * d / sqrt(max(d * d - b.w * b.w, 1e-5)) * 1.01;
  vW = b.xyz + (x * position.x + y * position.y) * s;
  gl_Position = uVP * vec4(vW, 1.0);
}`;

export const BALL_FRAG = `${HEAD}${COMMON}
flat in int vId;
in vec3 vW;
out vec4 o;

float dither(){ return fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))) + uSeed); }

vec2 fbm(vec3 q){
  vec4 a = nl(q.xy * 0.16 + q.z * 0.071, 0.5), b = nl(q.zy * 0.17 + q.x * 0.053 + 0.4, 0.5);
  return vec2(a.x + b.y, a.z + b.w) * 0.5;
}

void vanes(vec3 q, vec4 c, vec4 a, out vec3 col, out float d){
  float rr = length(q.xz), rad = length(q);
  float an = atan(q.z, q.x) + q.y * 2.1 + a.w * 6.28;
  float w = fbm(q * 1.4 + a.w).x - 0.5;
  float v = abs(sin(an * 1.5 + w * 1.6));
  float th = 0.085 / (rr + 0.09);
  float env_ = smoothstep(0.80, 0.60, rad) * smoothstep(0.86, 0.5, abs(q.y));
  d = smoothstep(th, th * 0.25, v) * env_ * 15.0;
  col = mix(c.rgb, a.rgb, smoothstep(0.30, 0.52, rr + w * 0.2));
}

void swirls(vec3 q, vec4 c, vec4 a, out vec3 col, out float d){
  float rad = length(q);
  vec3 u = q * 0.9 + a.w * 3.0;
  float f = nl(u.xy * 0.15 + u.z * 0.07, 3.0).x + nl(u.zy * 0.16 + u.x * 0.05 + 0.4, 3.0).y - 1.0;
  float g = nl(u.xz * 0.30 + u.y * 0.11, 2.2).z - 0.5;
  float an = atan(q.z, q.x);
  float s = q.y * 1.1 + f * 2.2 + g * 0.6 + sin(an + a.w * 6.0 + q.y * 2.4) * 0.42;
  float w1 = 0.5 + 0.5 * sin(s * 5.0);
  float ribbon = smoothstep(0.74, 0.84, w1);
  col = mix(c.rgb, a.rgb, ribbon * 0.9);
  col *= 0.82 + 0.36 * smoothstep(-0.5, 0.5, f * 2.0 + g);
  float shell = smoothstep(0.93, 0.83, rad);
  float gap = smoothstep(0.10, 0.02, w1);
  d = shell * mix(1.0, 0.16, gap) * 14.0 * c.w;
}

float focusSun(vec3 q, vec3 l){
  float a = dot(q, -l);
  vec3 pr = q + l * a;
  float w = mix(0.80, 0.20, smoothstep(-0.3, 0.95, a));
  return 0.42 + 2.9 * exp(-dot(pr, pr) / (w * w)) * smoothstep(-0.25, 0.85, a);
}

vec4 ink(vec3 q, vec4 rect, float arc, float aspect){
  float s = q.z < 0.0 ? -1.0 : 1.0;
  vec2 uv = vec2(atan(q.x * s, q.z * s) / arc, asin(clamp(q.y, -1.0, 1.0)) / arc * aspect) + 0.5;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec4(0.0);
  vec2 g = rect.xy + vec2(uv.x, 1.0 - uv.y) * rect.zw;
  float l = max(0.0, log2(length(vec2(dFdx(uv.x), dFdy(uv.y))) * rect.z * 4096.0) - 0.6);
  return textureLod(uAtlas, g, min(l, 4.0));
}

void main(){
  vec3 rd = normalize(vW - uEye);
  vec4 b = ball(vId);
  vec3 v = b.xyz - uEye;
  float s = dot(v, rd);
  float h2 = b.w * b.w - (dot(v, v) - s * s);
  if (h2 <= 0.0) discard;
  vec3 p = uEye + rd * (s - sqrt(h2));
  vec4 clip = uVP * vec4(p, 1.0);
  gl_FragDepth = clip.z / clip.w * 0.5 + 0.5;
  vec3 n = (p - b.xyz) / b.w;
  vec4 q = row(vId, 1), g = row(vId, 2), c = row(vId, 3), a = row(vId, 4), rect = row(vId, 5);
  vec4 qi = q * vec4(-1.0, -1.0, -1.0, 1.0);
  float arc = floor(rect.w) * 0.01;
  vec4 box = vec4(rect.xyz, fract(rect.w));
  float aspect = box.w > 0.0 ? box.z * 2.0 / box.w : 1.0;
  int kind = int(g.w + 0.5);
  vec3 L = normalize(uSun);
  vec3 probe = b.xyz + L * b.w * 0.75 + (p - b.xyz) * 0.55;
  vec4 sh = sunAt(probe, vId, false);
  float open = occlude(p, n, vId);
  vec3 m = mood(b.xyz);
  vec3 sun = uSunCol * sh.rgb * key(b.xyz);
  vec3 amb = m * (uFill * (0.16 + 0.62 * max(dot(n, KEY), 0.0)) * mix(0.10, 1.0, open) + uSky * (0.55 + 0.5 * n.y) * mix(0.12, 1.0, open));
  vec3 lamp = lampOn(p, n, 0.5);

  vec3 d1 = refract(rd, n, 1.0 / 1.5);
  float len = -2.0 * dot(d1, n);
  vec3 lo = spin(qi, n), ld = spin(qi, d1), ll = spin(qi, L);
  vec3 absorb = -log(clamp(g.rgb, 0.02, 0.995)) * 0.55;
  vec3 tr = vec3(1.0), acc = vec3(0.0);
  float dt = len / 14.0, di = dither();
  if (kind < 3) {
    for (int i = 0; i < 14; i++) {
      vec3 x = lo + ld * (float(i) + di) * dt;
      vec3 col; float dens;
      if (kind == 0) vanes(x, c, a, col, dens); else swirls(x, c, a, col, dens);
      float k = 1.0 - exp(-dens * dt);
      vec3 li = sun * focusSun(x, ll) * 0.30 + amb * 1.05 + lamp * 1.4;
      acc += tr * k * col * li;
      acc += tr * g.rgb * g.rgb * sun * focusSun(x, ll) * 0.014 * dt * 8.0;
      tr *= (1.0 - k) * exp(-absorb * dt);
      if (tr.g + tr.r + tr.b < 0.01) break;
    }
  } else {
    float ts = -lo.z / ld.z;
    vec3 x = lo + ld * ts;
    vec2 half_ = vec2(0.76, 0.76 / aspect);
    if (ts > 0.0 && ts < len && all(lessThan(abs(x.xy), half_))) {
      vec2 uv = x.xy / half_ * 0.5 + 0.5;
      float back = step(0.0, ld.z);
      vec3 pc = textureLod(uAtlas, box.xy + vec2(uv.x, 1.0 - uv.y) * box.zw, 0.0).rgb;
      pc = mix(pow(pc, vec3(2.4)), vec3(0.72, 0.66, 0.55), back);
      vec3 pn = spin(q, vec3(0.0, 0.0, back > 0.5 ? -1.0 : 1.0));
      acc = pc * (m * uFill * (0.62 + 0.75 * max(dot(pn, KEY), 0.0)) + sun * 0.10 + uSky * 0.4 + lamp + uDawn * vec3(0.30, 0.17, 0.09));
      tr = vec3(0.0);
    }
    float wisp = 0.0;
    for (int i = 0; i < 12; i++) {
      vec3 y = lo + ld * (float(i) + di) * len / 12.0;
      float an = atan(y.y, y.x) + y.z * 2.6 + 0.6;
      float rr = length(y.xy);
      wisp += smoothstep(0.10, 0.0, abs(rr - 0.86 - 0.02 * sin(an * 3.0))) * smoothstep(0.35, 0.0, abs(sin(an))) * smoothstep(0.7, 0.2, abs(y.z)) * len / 12.0;
    }
    acc += c.rgb * (sun * 0.35 + amb) * min(wisp * 2.2, 1.0) * 0.8;
    tr *= 1.0 - min(wisp, 1.0) * 0.6;
    tr *= exp(-absorb * len);
    acc += sun * 0.02 * focusSun(lo + ld * len * 0.9, ll);
  }
  vec3 p2 = p + d1 * len * b.w;
  vec3 n2 = (p2 - b.xyz) / b.w;
  vec3 d2 = refract(d1, -n2, 1.5);
  if (tr.r + tr.g + tr.b > 0.015) acc += tr * look(p2 + n2 * 0.0005, d2, vId, 1.0) * 0.95;
  vec3 r = reflect(rd, n);
  float f = 0.04 + 0.96 * pow(1.0 - max(dot(-rd, n), 0.0), 5.0);
  vec3 mir = look(p + n * 0.0005, r, vId, 0.6);
  vec3 col = acc;
  if (rect.z > 0.0 && kind != 3) col = mix(col, vec3(0.010, 0.009, 0.008) * (uFill * m + sun * 0.3), ink(spin(qi, n), box, arc, aspect).a);
  col = mix(col, mir, f * mix(0.55, 1.0, open));
  col += laser(p, n) * (0.9 + 0.7 * open);
  o = vec4(min(col, 24.0), 1.0);
}`;

export const JAR_FRAG = `${HEAD}${COMMON}
in vec3 vP; in vec3 vN; in vec2 vUv; in vec3 vL; in vec3 vM;
out vec4 o;
uniform sampler2D uCopy;
uniform vec2 uCopySize;
uniform vec4 uAt;
uniform vec4 uForm;
uniform vec3 uTint;
uniform float uBack;

vec3 behind(vec3 p, float lod){
  vec4 c = uVP * vec4(p, 1.0);
  vec2 uv = clamp(c.xy / max(c.w, 0.01) * 0.5 + 0.5, 0.002, 0.998);
  return textureLod(uCopy, uv, lod).rgb;
}

void main(){
  vec3 rd = normalize(vP - uEye);
  vec3 n = normalize(vN);
  vec3 q = vP - uAt.xyz;
  vec3 m = mood(uAt.xyz);
  float facing = dot(n, rd);
  if (uBack > 0.5) {
    if (facing < 0.0) discard;
    n = -n;
    float c = max(dot(-rd, n), 0.0);
    float f = 0.04 + 0.96 * pow(1.0 - c, 5.0);
    vec3 col = env(reflect(rd, n), 0.6) * m * f * 1.1;
    float a = 0.08 + 0.50 * pow(1.0 - c, 3.0);
    float lip = smoothstep(0.10, 0.0, uForm.x - q.y);
    col += uSunCol * key(vP) * 0.040 * lip + laser(vP, n) * 0.22;
    o = vec4(col, a);
    return;
  }
  if (facing > 0.0) discard;
  float R = max(length(q.xz), 0.05);
  float th = atan(q.x, q.z);
  float smear = nl(vec2(th * 0.12, q.y * 0.09), 0.5).x;
  vec3 wob = vec3(nl(vec2(th * 0.05, q.y * 0.04) + 0.3, 1.0).xy - 0.5, 0.0) * 0.03;
  vec3 gn = normalize(n + wob * vec3(1.0, 1.0, 0.0));
  float c = max(dot(-rd, gn), 0.0);
  float f = 0.04 + 0.96 * pow(1.0 - c, 5.0);
  vec3 d1 = refract(rd, gn, 1.0 / 1.5);
  float ri = q.y < uForm.z ? 0.0 : R - uForm.y;
  vec2 dd = d1.xz;
  float A = max(dot(dd, dd), 1e-5), B = dot(q.xz, dd), C = dot(q.xz, q.xz) - ri * ri;
  float disc = B * B - A * C;
  float path; vec3 col;
  if (disc > 0.0 && ri > 0.0) {
    float t = (-B - sqrt(disc)) / A;
    path = t;
    vec3 p2 = q + d1 * t;
    vec2 h2 = normalize(p2.xz) * length(n.xz);
    vec3 n2 = normalize(vec3(h2.x, n.y, h2.y));
    vec3 d2 = refract(d1, n2, 1.5);
    if (dot(d2, d2) < 0.01) d2 = reflect(d1, n2);
    col = behind(p2 + uAt.xyz + d2 * mix(0.35, 0.8, smoothstep(0.7, 0.3, c)), smear * 0.5);
    float f2 = 0.04 + 0.96 * pow(1.0 - max(dot(-d1, n2), 0.0), 5.0);
    col = mix(col, env(reflect(rd, normalize(mix(n, n2, 0.6))), 1.0) * m, min(f2, 1.0) * 0.30);
  } else {
    float t = -2.0 * B / A;
    path = min(t, uAt.w * 1.2);
    vec3 p2 = q + d1 * t;
    vec3 n2 = normalize(vec3(p2.x, 0.0, p2.z));
    vec3 d2 = refract(d1, -n2, 1.5);
    if (dot(d2, d2) < 0.01) d2 = reflect(d1, -n2);
    col = mix(behind(p2 + uAt.xyz + d2 * 1.6, 1.0), env(d2, 1.4) * m, ri > 0.0 ? 0.65 : 0.45);
  }
  col *= exp(-path * (vec3(1.0) - uTint) * 3.0);
  col += (uSky * 0.05 * m + uSunCol * key(vP) * 0.010) * smoothstep(0.02, 0.5, path);
  vec3 mir = env(reflect(rd, gn), 0.4 + smear * 0.8) * m;
  col = mix(col, mir, f) + mir * 0.018;
  float lip = smoothstep(0.13, 0.02, uForm.x - q.y);
  col += lip * uSunCol * key(vP) * 0.06 * pow(max(dot(gn, normalize(vec3(-0.5, 0.75, 0.3))), 0.0), 3.0);
  col += laser(vP, gn) * (0.10 + 0.5 * f);
  o = vec4(min(col, 24.0), 1.0);
}`;

export const PAPER_FRAG = `${HEAD}${COMMON}
in vec3 vP; in vec3 vN; in vec2 vUv; in vec3 vL; in vec3 vM;
out vec4 o;
uniform sampler2D uSheet;
void main(){
  vec4 t = texture(uSheet, vUv);
  if (t.a < 0.5) discard;
  vec3 a = pow(t.rgb, vec3(2.2));
  vec3 n = normalize(vN);
  vec3 rd = normalize(vP - uEye);
  if (dot(n, rd) > 0.0) { n = -n; a = vec3(0.5); }
  float fib = nz(vUv * vec2(1.4, 0.9)).x * 0.6 + nz(vUv * 5.0).y * 0.4;
  vec3 L = normalize(uSun);
  vec3 li = mood(vP) * (uFill * (0.28 + 1.0 * max(dot(n, KEY), 0.0)) + uSky * 0.4) + uSunCol * key(vP) * 0.05 + lampOn(vP, n, 0.2) * 0.5 + uDawn * vec3(0.24, 0.12, 0.06);
  vec3 col = a * (0.94 + 0.12 * fib) * li;
  col += laser(vP, n) * 0.6;
  o = vec4(col, 1.0);
}`;

export const HAZE_VERT = `${HEAD}${COMMON}
in vec3 position;
uniform vec3 uC, uU, uV;
out vec2 vC; out vec3 vP;
void main(){
  vC = position.xy;
  vP = uC + uU * position.x + uV * position.y;
  gl_Position = uVP * vec4(vP, 1.0);
}`;

export const HAZE_FRAG = `${HEAD}${COMMON}
in vec2 vC; in vec3 vP;
out vec4 o;
uniform float uThin;
void main(){
  vec3 v = normalize(vP - uEye);
  float graze = abs(dot(v, normalize(uLaserN.xyz)));
  float smoke = nl(vP.zy * 0.13 + vec2(uT * 0.012, -uT * 0.008) + vP.x * 0.05, 0.0).x * 0.7 + nl(vP.xy * 0.31 + uT * 0.01, 0.0).y * 0.5;
  float rim = smoothstep(1.0, 0.55, abs(vC.x)) * smoothstep(1.0, 0.8, abs(vC.y));
  float side = mix(1.0, 0.25 + 0.75 * smoothstep(0.4, -0.4, vP.x), uLaser.w);
  float a = uLaser.z * rim * (0.35 + 0.9 * smoke) * min(uThin / max(graze, 0.03), 2.2) * side;
  o = vec4(vec3(1.0, 0.045, 0.025) * a, 0.0);
}`;

export const DUST_VERT = `${HEAD}${COMMON}
in vec3 position;
uniform float uDust, uFocus;
uniform vec3 uHome;
out vec2 vC; out float vA;
void main(){
  float i = float(gl_InstanceID);
  vec3 h = vec3(hash(vec2(i, 1.0)), hash(vec2(i, 2.0)), hash(vec2(i, 3.0)));
  float wide = uFocus * 1080.0 / uLens.x;
  vec2 at = (h.xy - 0.5) * vec2(1.05, 1.85) + vec2(sin(uT * 0.21 + i), cos(uT * 0.17 + i * 1.7) - uT * 0.3 * h.x) * 0.035;
  vec3 p = uHome + uBasis * vec3(at * wide, -uFocus * (0.86 + 0.2 * h.x));
  float s = (0.0010 + 0.0030 * h.z * h.z * h.z) * wide;
  vA = (0.25 + 0.75 * hash(vec2(i, 5.0))) * (0.6 + 0.4 * sin(uT * 1.1 + i * 2.7)) * uDust;
  vC = position.xy;
  gl_Position = uVP * vec4(p + uBasis * vec3(position.xy * s, 0.0), 1.0);
}`;
export const DUST_FRAG = `${HEAD}${COMMON}
in vec2 vC; in float vA;
out vec4 o;
void main(){ float d = length(vC); o = vec4((uFill * 0.6 + uDawn * vec3(1.2, 0.6, 0.25)) * vA * smoothstep(1.0, 0.1, d) * 0.5, 0.0); }`;

export const PASS_VERT = `${HEAD}precision highp float;
in vec3 position;
void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }`;
export const COPY_FRAG = `${HEAD}precision highp float;
uniform sampler2D uSrc; uniform float uK; out vec4 o;
void main(){ vec4 c = texelFetch(uSrc, ivec2(gl_FragCoord.xy), 0); o = vec4(min(max(c.rgb, 0.0), 24.0) * uK, 1.0); }`;
export const BLUR_FRAG = `${HEAD}precision highp float;
uniform sampler2D uSrc; uniform vec2 uDir, uSize; uniform float uCut; out vec4 o;
void main(){
  vec2 uv = gl_FragCoord.xy / uSize; vec3 acc = vec3(0.0); float sum = 0.0;
  for (int i = -10; i <= 10; i++) {
    float w = exp(-float(i * i) / 36.0);
    vec3 c = textureLod(uSrc, uv + uDir * float(i), 0.0).rgb;
    if (uCut > 0.0) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(uCut, uCut * 2.6, l); c = min(c, 8.0); }
    acc += c * w; sum += w;
  }
  o = vec4(acc / sum, 1.0);
}`;
export const FINAL_FRAG = `${HEAD}precision highp float;
uniform sampler2D uSrc, uB1, uB2; uniform float uExpo, uBloom; out vec4 o;
vec3 film(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main(){
  vec2 uv = gl_FragCoord.xy / vec2(1080.0, 1920.0);
  vec3 c = texelFetch(uSrc, ivec2(gl_FragCoord.xy), 0).rgb;
  c += (texture(uB1, uv).rgb * 0.16 + texture(uB2, uv).rgb * 0.22) * uBloom;
  c *= uExpo;
  float peak = max(c.r, max(c.g, c.b));
  vec3 a = film(c);
  vec3 b = c / max(peak, 1e-4) * film(vec3(peak)).r;
  c = mix(a, b, 0.35);
  o = vec4(pow(c, vec3(1.0 / 2.2)), 1.0);
}`;
