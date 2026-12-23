export const SEEDS = 120;

const COMMON = `
precision highp float;
precision highp int;
uniform vec3 uEye, uSun, uSunCol, uFill, uSky, uRoom, uLampAt, uLampCol;
uniform float uOutside, uT, uSeed;
uniform mat3 uBasis;
uniform vec3 uLens;
uniform mat4 uVP;
uniform sampler2D uBalls, uNoise, uLeaves, uEnv, uAtlas;
uniform vec4 uShade, uYard, uHaze;
uniform int uCount;
uniform vec4 uJars[6];
uniform vec4 uJarB[6];
uniform int uJarCount;
const vec3 KEY = vec3(-0.46, 0.50, 0.73);
float sq(float x){ return x * x; }
vec4 nz(vec2 p){ return texture(uNoise, p); }
vec4 nl(vec2 p, float l){ return textureLod(uNoise, p, l); }
vec4 ball(int i){ return texelFetch(uBalls, ivec2(i, 0), 0); }
vec4 row(int i, int r){ return texelFetch(uBalls, ivec2(i, r), 0); }
vec3 spin(vec4 q, vec3 v){ return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float leaves(vec3 p, float lod){
  vec3 L = normalize(uSun);
  vec3 U = normalize(vec3(L.z, 0.0, -L.x));
  vec3 V = cross(L, U);
  vec2 q = vec2(dot(p, U), dot(p, V));
  vec2 sway = vec2(sin(uT * 0.9 + q.y * 0.8), cos(uT * 0.7 + q.x * 0.6)) * 0.035;
  float a = textureLod(uLeaves, (q + sway) / 5.2 + uShade.xy, lod).r;
  float b = textureLod(uLeaves, (q.yx * vec2(-1.0, 1.0) - sway * 1.8) / 7.0 + uShade.yx + 0.37, lod + 1.0).r;
  return mix(1.0, mix(0.05, 1.0, a) * mix(0.35, 1.0, b), uShade.z);
}

float gobo(vec3 p, float e){
  if (p.y < uShade.w) return 0.0;
  return leaves(p, 2.0 + e * 12.0);
}

vec3 dirtTone(vec2 g, float lod){
  if (uYard.z > 0.5) return mix(vec3(0.022, 0.050, 0.190), vec3(0.60, 0.54, 0.42), smoothstep(0.62, 0.70, nl(g * 0.9, 1.0).x) * 0.7);
  float a = nl(g * 0.09, lod).x, b = nl(g * 0.37 + 0.3, lod).y;
  return mix(vec3(0.300, 0.150, 0.072), vec3(0.560, 0.345, 0.190), clamp(a * 0.75 + b * 0.55 - 0.15, 0.0, 1.0)) * uYard.w;
}

vec3 wallTone(vec2 p, float lod){
  vec2 r = mat2(0.80, 0.60, -0.60, 0.80) * p;
  float a = nl(r * 0.08, lod).x, b = nl(r * vec2(0.27, 0.16) + 0.2, lod).y;
  vec3 lime = mix(vec3(0.050, 0.245, 0.235), vec3(0.135, 0.420, 0.385), a * 0.7 + b * 0.4);
  vec3 geru = mix(vec3(0.250, 0.062, 0.030), vec3(0.420, 0.130, 0.066), a);
  return mix(geru, lime, smoothstep(0.92, 0.94, p.y));
}

vec3 sky(vec3 d){
  float up = clamp(d.y, 0.0, 1.0);
  vec3 c = mix(vec3(1.25, 0.72, 0.36), vec3(0.34, 0.50, 0.74), smoothstep(0.0, 0.75, up));
  float s = max(dot(d, normalize(uSun)), 0.0);
  c += uSunCol * (pow(s, 6.0) * 0.10 + pow(s, 60.0) * 0.5 + smoothstep(0.9975, 0.9990, s) * 14.0);
  float az = atan(d.x, d.z);
  float roof = 0.30 + 0.16 * step(0.5, fract(az * 0.9 + 0.2)) + 0.05 * step(0.7, fract(az * 3.1));
  float house = smoothstep(0.01, -0.01, up - roof) * step(0.0, d.z + 0.15);
  vec3 plaster = vec3(0.30, 0.17, 0.10) * (0.16 + 0.10 * step(0.72, fract(az * 5.0)) * step(0.12, up) * step(up, 0.22));
  c = mix(c, plaster * uFill, house);
  float tree = smoothstep(0.50, 0.62, nl(vec2(az * 0.17 + 0.1, d.y * 0.30), 0.0).x + 0.35 * nl(vec2(az * 0.9, d.y * 1.4), 0.0).y - 0.16) * smoothstep(0.30, 0.55, up) * smoothstep(-0.9, -0.2, d.x * -1.0 + 0.4);
  c = mix(c, vec3(0.022, 0.034, 0.010), tree * 0.92);
  return c * uOutside;
}

vec3 yardLight(vec3 p, vec3 n){
  vec3 L = normalize(uSun);
  return uSunCol * max(dot(n, L), 0.0) * gobo(p, 0.10) + uFill * (0.20 + 0.30 * max(dot(n, KEY), 0.0)) + uSky * 0.6;
}

vec3 yardView(vec3 ro, vec3 rd, float lod){
  float ty = rd.y < -0.01 ? (uYard.x - ro.y) / rd.y : 1e5;
  float tz = rd.z < -0.01 ? (uYard.y - ro.z) / rd.z : 1e5;
  if (ty > 0.0 && ty < tz && ty < 40.0) {
    vec3 p = ro + rd * ty;
    vec3 c = dirtTone(p.xz, lod) * yardLight(p, vec3(0.0, 1.0, 0.0));
    if (uLampCol.r > 0.0) { vec3 v = uLampAt - p; c += dirtTone(p.xz, lod) * uLampCol * 0.6 / (dot(v, v) + 0.3); }
    return mix(c, uHaze.rgb, 1.0 - exp(-ty * uHaze.w));
  }
  if (tz > 0.0 && tz < 40.0) {
    vec3 p = ro + rd * tz;
    if (p.y < 5.6) {
      vec3 c = wallTone(p.xy, lod) * yardLight(p, vec3(0.0, 0.0, 1.0));
      if (uLampCol.r > 0.0) { vec3 v = uLampAt - p; c += uLampCol * 0.10 / (dot(v, v) + 0.4); }
      return c;
    }
  }
  return sky(rd);
}

vec3 envDirect(vec3 d){
  return yardView(vec3(0.0, uYard.x + 0.5, 0.0), d, 2.0);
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
    float soft = 0.03 + 0.02 * k;
    T *= mix(tint * 0.62 + 0.03, vec3(1.0), smoothstep(1.0 - soft, 1.0 + soft, rho));
    if (floorLight) {
      float rb = abs(1.0 - k / 2.1) + 0.10 + 0.02 * k;
      float core = smoothstep(rb * 1.15, rb * 0.55, rho) / (rb * rb * 5.0 + 0.24);
      float rim = exp(-sq((rho - rb * 0.92) / 0.09)) * 0.7;
      C += g * g * (core + rim) * exp(-k * 0.10) * 1.25;
    }
  }
  if (floorLight) {
    for (int j = 0; j < uJarCount; j++) {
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
      float neck = exp(-sq((y - k.y + 0.05) / 0.035)) * inside;
      T *= mix(1.0, 0.84, inside) * (1.0 - 0.62 * wall * smoothstep(k.y + 0.02, k.y - 0.02, y)) * (1.0 - 0.5 * neck);
      float web = pow(1.0 - abs(nl(vec2(side * 0.23, y * 0.09) + 0.2, 0.0).x - 0.5) * 2.0, 9.0);
      C += vec3(1.0, 0.95, 0.86) * (line * 0.62 * step(y, k.y) + web * inside * 0.42) * smoothstep(-0.2, 0.3, y) ;
    }
  }
  float shade = dot(T, vec3(0.333));
  vec3 r = T + C * (0.45 + 0.75 * shade);
  return vec4(r, shade);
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
  return uLampCol * max((dot(n, v / sqrt(d2)) + wrap) / (1.0 + wrap), 0.0) / (d2 + 0.25);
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
  vec3 lit = uFill * (0.28 + 0.4 * max(dot(n, KEY), 0.0)) + uSky * 0.6 + uSunCol * (0.14 * back + 0.28 * glow) + lampOn(p, n, 0.4);
  vec3 o = col * lit;
  float dens = g.w < 0.5 ? 0.45 : g.w < 1.5 ? 0.9 : 0.12;
  o = mix(env(refract(rd, n, 0.9), 2.0) * g.rgb * g.rgb * 0.7, o, dens);
  float f = 0.04 + 0.96 * pow(1.0 - max(dot(-rd, n), 0.0), 5.0);
  return mix(o, env(reflect(rd, n), 1.0), f);
}

vec3 look(vec3 ro, vec3 rd, int skip, float lod){
  float t;
  int j = nearest(ro, rd, skip, t);
  if (j < 0) return yardView(ro, rd, lod + 0.5);
  return glance(j, ro + rd * t, rd);
}

vec2 cellAt(vec2 id){ return (id + 0.18 + 0.64 * vec2(hash(id + 3.7), hash(id + 9.1))) * 0.36; }
float stoneAt(vec2 id){
  float k = hash(id + 21.3);
  return k < 0.42 ? 0.0 : 0.010 + 0.040 * pow(hash(id + 5.9), 4.0);
}
vec3 rayAt(vec2 px){ return normalize(uBasis * vec3((px.x - uLens.y) / uLens.x, (uLens.z - px.y) / uLens.x, -1.0)); }
`;

export const HEAD = `#version 300 es
`;
export const SCREEN_VERT = `#version 300 es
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
  o = vec4(sky(rayAt(vec2(gl_FragCoord.x, 1920.0 - gl_FragCoord.y))), 1.0);
}`;

export const MESH_VERT = `${HEAD}${COMMON}
in vec3 position;
in vec3 normal;
in vec2 uv;
uniform mat4 modelMatrix;
out vec3 vP; out vec3 vN; out vec2 vUv; out vec3 vL;
void main(){
  vec4 p = modelMatrix * vec4(position, 1.0);
  vP = p.xyz; vL = position; vUv = uv;
  vN = mat3(modelMatrix) * normal;
  gl_Position = uVP * p;
}`;

export const GROUND_FRAG = `${HEAD}${COMMON}
in vec3 vP; in vec3 vN; in vec2 vUv; in vec3 vL;
out vec4 o;
uniform vec4 uRings[2];
uniform vec4 uLine;
uniform vec3 uWear;
uniform vec4 uHand;
uniform vec4 uBlobs[6];
uniform sampler2D uHandSheet;
float earth(vec2 g, out vec4 s){
  s = vec4(nz(g * 0.41 + 0.17).x, nz(g * 1.55 + 0.61).y, nz(g * 4.3 + 0.23).z, nz(vec2(g.x * 0.16 + g.y * 0.05, g.y * 1.1 - g.x * 0.2)).w);
  return s.x * 0.050 + s.y * 0.020 + s.z * 0.0075 + s.w * 0.012;
}
float chalk(float d, float wide, vec2 g, float wear){
  float n = nz(g * 2.3 + 0.4).x * 0.55 + nz(g * 7.0).y * 0.45;
  float edge = smoothstep(wide * 1.15, wide * 0.55, abs(d + (nz(g * 0.8).z - 0.5) * 0.035));
  float halo = smoothstep(wide * 3.4, 0.0, abs(d)) * 0.16;
  return edge * smoothstep(wear - 0.10, wear + 0.14, n) + halo * smoothstep(0.35, 0.7, n);
}
void main(){
  vec2 g = vP.xz;
  vec3 L = normalize(uSun);
  vec3 rd = normalize(vP - uEye);
  vec4 s, sx, sz;
  float h = earth(g, s);
  float e = max(0.004, length(vP - uEye) * 0.0008);
  vec2 slope = vec2(earth(g + vec2(e, 0.0), sx) - h, earth(g + vec2(0.0, e), sz) - h) / e;
  vec3 n = normalize(vec3(-clamp(slope.x, -0.85, 0.85), 1.0, -clamp(slope.y, -0.85, 0.85)));
  vec3 alb = dirtTone(g, 0.0);
  alb *= 0.70 + 0.34 * s.y + 0.30 * s.z;
  alb = mix(alb, alb * vec3(1.35, 1.28, 1.18), smoothstep(0.62, 0.85, s.w) * 0.5);
  float grit = smoothstep(0.74, 0.80, nz(mat2(0.80, 0.60, -0.60, 0.80) * g * 2.3 + 0.77).w) * smoothstep(0.50, 0.72, nz(g * 0.83 + 0.2).x);
  alb = mix(alb, vec3(0.62, 0.50, 0.38) * (0.5 + s.z), grit * 0.55);
  float dusk = 0.0;
  for (int i = 0; i < 2; i++) {
    vec4 r = uRings[i];
    if (r.z <= 0.0) continue;
    vec2 v = g - r.xy;
    float a = fract(atan(v.x, v.y) / 6.2831853 + 0.5);
    dusk = max(dusk, chalk(length(v) - r.z, 0.040, g, i == 0 ? uWear.x : uWear.y) * step(a, r.w));
  }
  if (uWear.z > 0.0) {
    vec2 run = uLine.zw - uLine.xy;
    float l = length(run);
    run /= l;
    float x = dot(g - uLine.xy, run), y = dot(g - uLine.xy, vec2(-run.y, run.x));
    float in_ = smoothstep(-0.01, 0.02, x) * smoothstep(uWear.z * l + 0.02, uWear.z * l - 0.02, x);
    dusk = max(dusk, chalk(y - sin(x * 1.7) * 0.02, 0.046, g, 0.3) * in_);
  }
  alb = mix(alb, vec3(0.93, 0.91, 0.86), clamp(dusk, 0.0, 1.0) * 0.94);
  float ao = occlude(vP, vec3(0.0, 1.0, 0.0), -1);
  for (int j = 0; j < uJarCount; j++) {
    vec4 a = uJars[j];
    float up = max(a.y - vP.y, 0.0);
    float d = length(g - a.xz) - a.w * 0.93;
    ao *= 1.0 - 0.72 * exp(-max(d, 0.0) / (0.10 * a.w + 0.02)) * exp(-up * 9.0);
  }
  for (int j = 0; j < 6; j++) {
    vec4 b = uBlobs[j];
    if (b.w > 0.0) ao *= 1.0 - b.w * smoothstep(b.z, b.z * 0.25, length(g - b.xy));
  }
  ao *= 1.0 - 0.55 * exp(-(vP.z - uYard.y) * 2.6);
  float stone = 1.0;
  vec2 hv = normalize(L.xz);
  float reach = length(L.xz) / max(L.y, 0.12);
  vec2 id0 = floor(g / 0.36);
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
    vec2 id = id0 + vec2(float(i), float(j));
    float k = stoneAt(id);
    if (k <= 0.0) continue;
    vec2 v = g - cellAt(id);
    vec2 q = v + hv * clamp(dot(v, -hv), 0.0, k * reach * 0.8);
    stone = min(stone, smoothstep(k * 0.75, k * 1.12, length(q)));
    ao *= 1.0 - 0.4 * smoothstep(k * 2.2, k * 0.8, length(v));
  }
  vec3 amb = uFill * (0.13 + 0.33 * max(dot(n, KEY), 0.0)) + uSky * (0.30 + 0.62 * n.y);
  vec3 col = alb * amb * ao;
  float ndl = max(dot(n, L), 0.0);
  float hand = 1.0;
  if (uHand.w > 0.0) {
    vec2 uv = (g - uHand.xy) / uHand.z;
    vec2 in_ = step(abs(uv), vec2(0.5));
    hand = 1.0 - uHand.w * textureLod(uHandSheet, vec2(uv.x + 0.5, 0.5 - uv.y), 2.0).a * in_.x * in_.y;
  }
  vec4 sun = sunAt(vP + vec3(0.0, 0.001, 0.0), -1, true);
  col += alb * uSunCol * ndl * gobo(vP, 0.05) * sun.rgb * mix(0.12, 1.0, stone) * hand;
  col += alb * lampOn(vP, n, 0.12) * 1.8 * ao;
  float back = pow(1.0 - max(dot(-rd, vec3(0.0, 1.0, 0.0)), 0.0), 4.0);
  col += alb * uSunCol * 0.05 * back * sun.w * gobo(vP, 0.2) * hand;
  float far = length(vP - uEye);
  col = mix(col, uHaze.rgb, 1.0 - exp(-far * uHaze.w));
  o = vec4(col, 1.0);
}`;

export const STONE_VERT = `${HEAD}${COMMON}
in vec3 position;
uniform vec2 uGrid;
out vec3 vP; out vec3 vN; out vec2 vUv; out vec3 vL;
void main(){
  float i = float(gl_InstanceID);
  vec2 id = vec2(mod(i, uGrid.x), floor(i / uGrid.x)) - floor(uGrid * vec2(0.5, 0.34));
  float k = stoneAt(id);
  vec2 c = cellAt(id);
  float a = hash(id) * 6.28;
  vec3 dir = normalize(position);
  float lump = 0.80 + 0.40 * nl(dir.xy * 0.31 + dir.z * 0.23 + hash(id + 1.0), 1.0).x;
  vec3 v = dir * lump * vec3(1.15, 0.72, 0.95);
  vec3 nn = normalize(dir / vec3(1.15, 0.72, 0.95));
  mat2 r = mat2(cos(a), -sin(a), sin(a), cos(a));
  v.xz = r * v.xz; nn.xz = r * nn.xz;
  vP = vec3(c.x, uYard.x + k * 0.38, c.y) + v * k;
  vN = nn; vL = dir + hash(id + 4.0); vUv = vec2(hash(id + 7.0), hash(id + 8.0));
  gl_Position = k > 0.0 ? uVP * vec4(vP, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
}`;

export const STONE_FRAG = `${HEAD}${COMMON}
in vec3 vP; in vec3 vN; in vec2 vUv; in vec3 vL;
out vec4 o;
void main(){
  vec3 b = vec3(nl(vL.xy * 1.3, 0.0).x, nl(vL.yz * 1.3, 0.0).y, nl(vL.zx * 1.3, 0.0).z) - 0.5;
  vec3 n = normalize(normalize(vN) + b * 0.7);
  vec3 L = normalize(uSun);
  vec3 alb = mix(mix(vec3(0.36, 0.19, 0.10), vec3(0.50, 0.42, 0.33), vUv.x), vec3(0.42, 0.14, 0.07), step(0.8, vUv.y)) * (0.75 + 0.6 * (b.x + 0.5)) * uYard.w;
  vec3 col = alb * (uFill * (0.14 + 0.4 * max(dot(n, KEY), 0.0)) + uSky * (0.4 + 0.4 * n.y)) * smoothstep(-0.9, 0.6, vN.y);
  col += alb * uSunCol * max(dot(n, L), 0.0) * gobo(vP, 0.05) * sunAt(vP, -1, false).rgb;
  col += alb * lampOn(vP, n, 0.1) * 1.6;
  col = mix(col, uHaze.rgb, 1.0 - exp(-length(vP - uEye) * uHaze.w));
  o = vec4(col, 1.0);
}`;

export const WALL_FRAG = `${HEAD}${COMMON}
in vec3 vP; in vec3 vN; in vec2 vUv; in vec3 vL;
out vec4 o;
uniform vec4 uSign, uArch;
uniform float uFade;
uniform sampler2D uSheet;
float archDist(vec2 p){
  if (uArch.w <= 0.0) return 9.0;
  vec2 q = vec2(abs(p.x - uArch.x), p.y - (uArch.z - uArch.y));
  return q.y > 0.0 ? length(q) - uArch.y : q.x - uArch.y;
}
const mat2 TWIST = mat2(0.80, 0.60, -0.60, 0.80);
float skin(vec2 p){
  vec2 r = TWIST * p, s = r * TWIST;
  float peel = nz(p * 0.083 + 0.31).x * 0.75 + nz(p * 0.37 + 0.1).y * 0.25;
  float trowel = nz(r * vec2(0.30, 0.52) + 0.4).z;
  float flake = smoothstep(0.655, 0.668, peel);
  float d = archDist(p);
  float mould = smoothstep(0.0, 0.03, d) * smoothstep(0.17, 0.14, d) * 0.05;
  float band = smoothstep(0.90, 0.915, p.y) * smoothstep(1.02, 1.005, p.y) * 0.02;
  return trowel * 0.050 + nz(r * 1.4).w * 0.012 + nz((TWIST * r) * 4.6).x * 0.004 - flake * 0.024 + mould + band;
}
void main(){
  vec2 p = vP.xy;
  float d = archDist(p);
  if (d < 0.0) discard;
  float h = skin(p), e = 0.007;
  vec2 gr = vec2(skin(p + vec2(e, 0.0)) - h, skin(p + vec2(0.0, e)) - h) / e;
  vec3 n = normalize(vec3(-clamp(gr, -0.8, 0.8), 1.0));
  float n1 = nz(TWIST * p * 0.23).x, n2 = nz(TWIST * p * 0.9 + 0.3).y, n3 = nz(TWIST * (TWIST * p) * 3.4).z;
  float peel = nz(p * 0.083 + 0.31).x * 0.75 + nz(p * 0.37 + 0.1).y * 0.25;
  vec3 paint = wallTone(p, 0.0) * (0.72 + 0.34 * n2 + 0.26 * n3);
  float wash = smoothstep(0.52, 0.74, nz(p * 0.13 + 0.7).w * 0.7 + n2 * 0.3);
  paint = mix(paint, vec3(0.40, 0.52, 0.44) * (0.6 + 0.5 * n3), wash * 0.42 * step(0.93, p.y));
  paint = mix(paint, vec3(0.78, 0.66, 0.42) * (0.6 + 0.5 * n3), smoothstep(0.90, 0.912, p.y) * smoothstep(1.02, 1.008, p.y) * smoothstep(0.28, 0.42, n2));
  vec3 under = mix(vec3(0.40, 0.26, 0.16), vec3(0.56, 0.40, 0.27), n2) * (0.65 + 0.5 * n3);
  float flake = smoothstep(0.658, 0.664, peel);
  vec3 alb = mix(paint, under, flake);
  alb *= 1.0 - 0.45 * smoothstep(0.640, 0.658, peel) * (1.0 - flake);
  float drip = smoothstep(0.50, 0.80, nz(vec2(p.x * 0.55, p.y * 0.035 + 0.2)).x);
  alb *= 1.0 - 0.34 * drip;
  float damp = smoothstep(0.75 + 0.5 * n1, 0.0, p.y);
  alb *= mix(vec3(1.0), vec3(0.46, 0.40, 0.34), damp * 0.8);
  float gloss = 0.0;
  if (uSign.z > 0.0) {
    vec2 uv = (p - uSign.xy) / uSign.zw + 0.5;
    if (uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0) {
      vec4 t = texture(uSheet, uv);
      float scuff = nz(p * 1.9 + 0.2).x * 0.5 + nz(p * 5.2).y * 0.3 + n2 * 0.2;
      float keep = smoothstep(uFade - 0.02, uFade + 0.05, scuff);
      vec3 c = pow(t.rgb / max(t.a, 0.001), vec3(2.2)) * (0.80 + 0.30 * n3 + 0.12 * n2);
      c = mix(c, vec3(dot(c, vec3(0.33))), 0.06) * (1.0 - 0.14 * drip);
      float a = t.a * mix(1.0, keep, 0.92);
      alb = mix(alb, c, a);
      gloss = a * 0.5;
    }
  }
  n = normalize(mix(n, vec3(0.0, 0.0, 1.0), gloss * 1.1));
  if (d < 0.155) alb = mix(vec3(0.52, 0.40, 0.29), vec3(0.34, 0.24, 0.17), n2) * (0.7 + 0.5 * n3) * mix(0.55, 1.0, smoothstep(0.0, 0.05, d));
  vec3 L = normalize(uSun);
  vec3 rd = normalize(vP - uEye);
  float ao = mix(0.50, 1.0, smoothstep(uYard.x - 0.02, uYard.x + 0.7, p.y));
  vec3 col = alb * (uFill * (0.14 + 0.42 * max(dot(n, KEY), 0.0)) + uSky * (0.42 + 0.25 * n.y)) * ao;
  col += alb * uFill * vec3(0.26, 0.13, 0.05) * exp(-(p.y - uYard.x) * 1.5);
  col += alb * uSunCol * max(dot(n, L), 0.0) * gobo(vP, 0.04);
  col += alb * lampOn(vP, n, 0.15) * 1.5;
  float sheen = pow(max(dot(reflect(rd, n), L), 0.0), 12.0);
  col += uSunCol * 0.03 * sheen * gloss;
  col = mix(col, uHaze.rgb, 1.0 - exp(-length(vP - uEye) * uHaze.w));
  o = vec4(col, 1.0);
}`;

export const PROP_FRAG = `${HEAD}${COMMON}
in vec3 vP; in vec3 vN; in vec2 vUv; in vec3 vL;
out vec4 o;
uniform vec4 uMat;
uniform vec3 uTone, uSize;
uniform sampler2D uSheet;
float weave(vec2 c){ return (0.5 + 0.5 * sin(c.x * 420.0)) * (0.5 + 0.5 * sin(c.y * 420.0)); }
void main(){
  vec3 n = normalize(vN);
  vec3 rd = normalize(vP - uEye);
  if (dot(n, rd) > 0.0) n = -n;
  vec3 L = normalize(uSun);
  int m = int(uMat.x + 0.5);
  vec3 an = abs(normalize(vN));
  vec2 g = an.y > 0.6 ? vP.xz : an.z > 0.5 ? vP.xy : vP.zy;
  float n1 = nz(g * 0.33 + uMat.y).x, n2 = nz(g * 1.6 + uMat.y).y, n3 = nz(g * 5.0).z;
  vec3 alb = uTone, bump = vec3(n1 - 0.5, n2 - 0.5, n3 - 0.5);
  float gloss = 0.0, rough = 3.5, glow = 0.0, ao = 1.0;
  if (m == 0) {
    alb *= 0.62 + 0.40 * n2 + 0.30 * n3;
    alb *= 1.0 - 0.4 * smoothstep(0.60, 0.75, nz(g * 0.7).w);
    n = normalize(n + bump * 0.32);
  } else if (m == 1) {
    vec2 c = vec2(g.x / 0.34 + uMat.y, g.y);
    float seam = abs(fract(c.x) - 0.5) * 2.0;
    float grain = nz(vec2(g.x * 2.4, g.y * 0.11) + floor(c.x) * 0.37).x;
    float worn = smoothstep(0.60, 0.68, nz(vec2(g.x * 1.1, g.y * 0.16) + floor(c.x) * 0.21).y);
    alb = mix(uTone * (0.65 + 0.6 * grain), vec3(0.30, 0.19, 0.11) * (0.5 + grain), worn * 0.85);
    alb *= mix(1.0, 0.10, smoothstep(0.955, 0.985, seam));
    n = normalize(n + vec3((grain - 0.5) * 0.4, 0.0, 0.0));
    gloss = 0.35;
  } else if (m == 2) {
    float rust = smoothstep(0.40, 0.68, n1 * 0.5 + n2 * 0.5);
    alb = mix(vec3(0.050, 0.046, 0.044), vec3(0.24, 0.075, 0.026), rust) * (0.7 + 0.6 * n3);
    n = normalize(n + bump * 0.4);
    gloss = 0.7 * (1.0 - rust);
  } else if (m == 3) {
    alb *= 0.85 + 0.25 * n3;
    n = normalize(n + bump * 0.25);
  } else if (m == 4) {
    vec2 c = vec2(vL.x, vL.z - vL.y * 1.2);
    vec2 cell = c / 0.21; cell.x += 0.5 * mod(floor(cell.y), 2.0);
    vec2 u = fract(cell) - 0.5;
    float r = length(u), a = atan(u.y, u.x);
    float flower = smoothstep(0.02, -0.02, r - 0.17 - 0.10 * abs(cos(a * 2.5))) * smoothstep(0.055, 0.075, r);
    float dots = smoothstep(0.05, 0.03, length(abs(u) - vec2(0.42, 0.0)));
    float print = max(flower, dots) * smoothstep(0.22, 0.42, n2 * 0.5 + n3 * 0.5);
    float wv = weave(c);
    alb = mix(uTone * (0.75 + 0.35 * n2), vec3(0.86, 0.78, 0.60), print * 0.92) * (0.82 + 0.30 * wv);
    n = normalize(n + bump * 0.10 + vec3((wv - 0.5) * 0.10, 0.0, 0.0));
    float rim = pow(1.0 - max(dot(-rd, n), 0.0), 3.0);
    alb += uTone * rim * 0.7;
  } else if (m == 5) {
    vec2 b = vec2(g.x / 0.42, g.y / 0.17); b.x += 0.5 * mod(floor(b.y), 2.0);
    vec2 u = abs(fract(b) - 0.5) * 2.0;
    float mortar = max(smoothstep(0.88, 0.96, u.x), smoothstep(0.74, 0.90, u.y));
    alb = mix(vec3(0.40, 0.20, 0.14) * (0.5 + 0.7 * hash(floor(b))), vec3(0.25, 0.22, 0.20), mortar) * (0.6 + 0.6 * n2);
    n = normalize(n + bump * 0.5);
    gloss = 0.5;
  } else {
    vec2 uv = vL.xy / uSize.xy + 0.5;
    vec4 t = texture(uSheet, clamp(uv, 0.001, 0.999));
    bool face = vL.z > uSize.z * 0.45;
    if (face && t.a < 0.5) discard;
    float edge = min(min(uv.x, 1.0 - uv.x) * uSize.x, min(uv.y, 1.0 - uv.y) * uSize.y);
    float chip = smoothstep(0.70, 0.73, nz(g * 0.9 + 0.13).x * 0.6 + nz(g * 3.1).y * 0.4 + 0.22 * exp(-edge * 12.0));
    alb = face ? mix(pow(t.rgb, vec3(2.2)), vec3(0.10, 0.028, 0.012) * (0.5 + n3), chip) : vec3(0.08, 0.03, 0.02);
    gloss = 1.0 - chip; rough = 2.0;
    glow = face ? uMat.z * (1.0 - chip) : 0.0;
  }
  bool top = n.y > 0.45;
  vec4 s = sunAt(vP + n * 0.004, -1, top);
  ao *= occlude(vP, n, -1);
  vec3 col = alb * (uFill * (0.14 + 0.44 * max(dot(n, KEY), 0.0)) + uSky * (0.42 + 0.42 * n.y)) * ao;
  col += alb * uSunCol * max(dot(n, L), 0.0) * gobo(vP, 0.05) * s.rgb * uMat.w;
  col += alb * lampOn(vP, n, 0.15) * 1.8;
  float f = 0.04 + 0.6 * pow(1.0 - max(dot(-rd, n), 0.0), 5.0);
  col += env(reflect(rd, n), rough) * f * gloss;
  col += alb * glow;
  o = vec4(col, 1.0);
}`;

export const PUFF_VERT = `${HEAD}${COMMON}
in vec3 position;
uniform vec4 uPuffs[8];
uniform vec4 uPuffB[8];
out vec2 vC; out float vA; out float vS; out vec3 vP;
void main(){
  int k = gl_InstanceID / 22;
  float i = float(gl_InstanceID);
  vec4 p = uPuffs[k], b = uPuffB[k];
  vec3 h = vec3(hash(vec2(i, 1.3)), hash(vec2(i, 2.9)), hash(vec2(i, 4.1)));
  float a = h.x * 6.2831853;
  float go = 1.0 - exp(-p.w * 4.0);
  vec3 dir = vec3(cos(a) * (0.35 + h.y), 0.10 + 0.75 * h.z * h.z, sin(a) * (0.35 + h.y) * 0.8) + vec3(b.z, 0.0, b.w);
  vec3 c = p.xyz + dir * b.x * go + vec3(0.10 * p.w, 0.16 * p.w * h.y, 0.0);
  float s = b.x * (0.20 + 0.62 * go) * (0.5 + 0.7 * h.z);
  vA = b.y * (0.4 + 0.6 * h.y) * smoothstep(0.0, 0.05, p.w) * pow(max(1.0 - p.w, 0.0), 1.6);
  vC = position.xy; vS = h.x * 9.0 + h.y; vP = c;
  gl_Position = vA > 0.002 ? uVP * vec4(c + uBasis * vec3(position.xy * s, s * 0.6), 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
}`;
export const PUFF_FRAG = `${HEAD}${COMMON}
in vec2 vC; in float vA; in float vS; in vec3 vP;
out vec4 o;
void main(){
  float r = length(vC);
  float n = nl(vC * 0.11 + vS, 1.0).x * 0.65 + nl(vC * 0.33 + vS * 1.7, 1.0).y * 0.35;
  float a = smoothstep(1.0, 0.0, r + (n - 0.5) * 1.1) * vA;
  vec3 c = vec3(0.66, 0.46, 0.29) * (uSunCol * 0.26 * mix(0.35, 1.0, gobo(vP, 0.3)) * (0.7 + 0.5 * vC.y) + uFill * 0.36 + uSky * 0.4 + uLampCol * 0.10);
  o = vec4(c * a, a);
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
  float outer = smoothstep(0.30, 0.52, rr + w * 0.2);
  col = mix(c.rgb, a.rgb, outer);
}

void swirls(vec3 q, vec4 c, vec4 a, out vec3 col, out float d){
  float rad = length(q);
  vec3 u = q * 0.9 + a.w * 3.0;
  float f = nl(u.xy * 0.15 + u.z * 0.07, 3.0).x + nl(u.zy * 0.16 + u.x * 0.05 + 0.4, 3.0).y - 1.0;
  float g = nl(u.xz * 0.30 + u.y * 0.11, 2.2).z - 0.5;
  float an = atan(q.z, q.x);
  float s = q.y * 1.5 + f * 2.6 + g * 0.8 + sin(an + a.w * 6.0 + q.y * 2.4) * 0.42;
  float w1 = 0.5 + 0.5 * sin(s * 7.0);
  float w2 = 0.5 + 0.5 * sin(s * 19.0 + g * 5.0);
  float ribbon = smoothstep(0.70, 0.80, w1);
  float inner = smoothstep(0.90, 0.95, w1);
  float hair = smoothstep(0.86, 0.95, w2) * smoothstep(0.25, 0.5, w1) * 0.55;
  col = mix(c.rgb, a.rgb, clamp(ribbon * 0.72 + hair, 0.0, 1.0));
  col = mix(col, mix(a.rgb, vec3(1.0), 0.45), inner * (c.w > 1.2 ? 0.16 : 0.55));
  col *= 0.80 + 0.40 * smoothstep(-0.5, 0.5, f * 2.0 + g);
  float edge = c.w > 1.2 ? 0.84 : 0.93;
  float shell = smoothstep(edge, edge - 0.10, rad);
  float gap = smoothstep(0.10, 0.02, w1) * step(c.w, 1.2);
  d = shell * mix(1.0, 0.16, gap) * 14.0 * c.w;
}

float focusSun(vec3 q, vec3 l){
  float a = dot(q, -l);
  vec3 pr = q + l * a;
  float w = mix(0.80, 0.20, smoothstep(-0.3, 0.95, a));
  return 0.42 + 2.9 * exp(-dot(pr, pr) / (w * w)) * smoothstep(-0.25, 0.85, a);
}

vec4 ink(vec3 q, vec4 rect, float arc, float aspect){
  vec2 uv = vec2(atan(q.x, q.z) / arc, asin(clamp(q.y, -1.0, 1.0)) / arc * aspect) + 0.5;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec4(0.0);
  vec2 g = rect.xy + vec2(uv.x, 1.0 - uv.y) * rect.zw;
  float l = max(0.0, log2(length(vec2(dFdx(uv.x), dFdy(uv.y))) * rect.z * 4096.0) - 0.6);
  return textureLod(uAtlas, g, min(l, 5.0));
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
  float aspect = box.w > 0.0 ? box.z / box.w : 1.0;
  int kind = int(g.w + 0.5);
  vec3 L = normalize(uSun);
  vec3 probe = b.xyz + L * b.w * 0.75 + (p - b.xyz) * 0.55;
  vec4 sh = sunAt(probe, vId, false);
  float open = occlude(p, n, vId);
  float openBack = occlude(b.xyz + L * b.w, L, vId);
  vec3 sun = uSunCol * sh.rgb * gobo(b.xyz, 0.10);
  vec3 amb = uFill * (0.16 + 0.62 * max(dot(n, KEY), 0.0)) * mix(0.10, 1.0, open) + uSky * (0.55 + 0.5 * n.y) * mix(0.12, 1.0, open);
  vec3 lamp = lampOn(p, n, 0.5);

  vec3 d1 = refract(rd, n, 1.0 / 1.5);
  float len = -2.0 * dot(d1, n);
  vec3 lo = spin(qi, n), ld = spin(qi, d1), ll = spin(qi, L);
  vec3 absorb = -log(clamp(g.rgb, 0.02, 0.995)) * 0.80;
  vec3 tr = vec3(1.0), acc = vec3(0.0);
  float dt = len / 16.0, di = dither();
  if (kind < 3) {
    for (int i = 0; i < 16; i++) {
      vec3 x = lo + ld * (float(i) + di) * dt;
      vec3 col; float dens;
      if (kind == 0) vanes(x, c, a, col, dens);
      else if (kind == 1) swirls(x, c, a, col, dens);
      else { col = vec3(1.0); dens = smoothstep(0.80, 0.86, nl(x.xy * 0.8 + x.z * 0.37 + a.w, 0.0).x) * 3.0; }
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
    vec2 half_ = vec2(0.70, 0.70 / aspect);
    x.x -= 0.0;
    if (ts > 0.0 && ts < len && all(lessThan(abs(x.xy), half_))) {
      vec2 uv = x.xy / half_ * 0.5 + 0.5;
      float back = step(0.0, ld.z);
      vec3 pc = textureLod(uAtlas, box.xy + vec2(uv.x, 1.0 - uv.y) * box.zw, 0.0).rgb;
      pc = mix(pow(pc, vec3(2.4)), vec3(0.72, 0.66, 0.55), back);
      vec3 pn = spin(q, vec3(0.0, 0.0, back > 0.5 ? -1.0 : 1.0));
      acc = pc * (uFill * (0.62 + 0.75 * max(dot(pn, KEY), 0.0)) + sun * 0.10 + uSky * 0.4 + lamp);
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
  if (tr.r + tr.g + tr.b > 0.015) {
    vec3 far = look(p2 + n2 * 0.0005, d2, vId, 1.0);
    if (rect.z > 0.0 && kind != 3) far *= 1.0 - 0.85 * ink(spin(qi, n2), box, arc, aspect).a;
    acc += tr * far * 0.95;
  }
  float pit = nl(lo.xy * 0.19 + lo.z * 0.13 + a.w, 0.0).x * 0.62 + nl(lo.zy * 0.71 + a.w * 2.0, 0.0).y * 0.38;
  float chip = smoothstep(0.725, 0.740, pit) * step(rect.z, 0.0);
  float scuff = smoothstep(0.66, 0.80, nl(vec2(lo.x * 0.16 + lo.z * 0.09, lo.y * 2.6) + a.w, 0.0).z) * 0.06;
  vec3 frost = (uFill * (0.22 + 0.55 * max(dot(n, KEY), 0.0)) * mix(0.3, 1.0, open) + uSky * 0.35 + sun * 0.34 * max(dot(n, L), 0.0) + lamp * 0.8) * mix(g.rgb, vec3(1.0), 0.65);
  acc = mix(acc, frost, chip * 0.62 + scuff * (1.0 - chip));
  vec3 r = reflect(rd, n);
  float f = 0.04 + 0.96 * pow(1.0 - max(dot(-rd, n), 0.0), 5.0);
  vec3 mir = look(p + n * 0.0005, r, vId, 0.6);
  vec3 col = acc;
  if (rect.z > 0.0 && kind != 3) {
    vec3 lc = spin(qi, n);
    vec4 t = ink(lc, box, arc, aspect);
    vec4 t2 = ink(normalize(lc + spin(qi, KEY) * 0.012), box, arc, aspect);
    vec3 paint = vec3(0.93, 0.90, 0.84) * (uFill * (0.42 + 0.95 * max(dot(n, KEY), 0.0)) * mix(0.4, 1.0, open) + uSky * 0.45 + sun * 0.05 + mix(lamp, vec3(max(lamp.r, max(lamp.g, lamp.b))), 0.5) * 1.5);
    col *= 1.0 - 0.45 * t2.a * (1.0 - t.a);
    col = mix(col, paint, t.a);
  }
  col = mix(col, mir, f * mix(0.55, 1.0, open));
  o = vec4(min(col, 24.0), 1.0);
}`;

const GLASS = `
uniform sampler2D uCopy;
vec3 behind(vec3 p, float lod){
  vec4 c = uVP * vec4(p, 1.0);
  vec2 uv = c.xy / max(c.w, 0.01) * 0.5 + 0.5;
  uv = clamp(uv, 0.002, 0.998);
  return textureLod(uCopy, uv, lod).rgb;
}
`;

export const JAR_FRAG = `${HEAD}${COMMON}${GLASS}
in vec3 vP; in vec3 vN; in vec2 vUv; in vec3 vL;
out vec4 o;
uniform vec4 uAt;
uniform vec4 uForm;
uniform vec4 uCrack;
uniform vec4 uHair;
uniform vec3 uTint;
uniform vec2 uSeeds[${SEEDS}];
uniform float uBack;

float zig(float v, float s){
  float i = floor(v * 7.0), f = fract(v * 7.0);
  return mix(hash(vec2(i, s)), hash(vec2(i + 1.0, s)), f) - 0.5;
}

void main(){
  vec3 rd = normalize(vP - uEye);
  vec3 n = normalize(vN);
  vec3 q = vP - uAt.xyz;
  if (uBack > 0.5) {
    n = -n;
    float c = max(dot(-rd, n), 0.0);
    float f = 0.04 + 0.96 * pow(1.0 - c, 5.0);
    vec3 col = env(reflect(rd, n), 0.6) * f * 1.1;
    float a = 0.10 + 0.55 * pow(1.0 - c, 3.0);
    float lip = smoothstep(0.10, 0.0, uForm.x - q.y);
    col += uSunCol * 0.030 * lip + vec3(0.02, 0.03, 0.03) * uFill;
    o = vec4(col, a);
    return;
  }
  float R = max(length(q.xz), 0.05);
  float th = atan(q.x, q.z);
  float smear = nl(vec2(th * 0.12, q.y * 0.09), 0.5).x;
  vec3 wob = vec3(nl(vec2(th * 0.05, q.y * 0.04) + 0.3, 1.0).xy - 0.5, 0.0) * 0.05;
  vec3 gn = normalize(n + wob * vec3(1.0, 1.0, 0.0));
  float crackLine = 0.0, crackGlint = 0.0;
  vec3 kick = vec3(0.0);
  if (uCrack.x > 0.0) {
    vec2 x = vec2(th * uAt.w, q.y);
    x += (nl(x * 0.35, 0.0).xy - 0.5) * 0.035 + (nl(x * 1.7 + 0.3, 0.0).zw - 0.5) * 0.010;
    float d1 = 1e5, d2 = 1e5; vec2 s1 = vec2(0.0), s2 = vec2(0.0); float id = 0.0;
    for (int i = 0; i < ${SEEDS}; i++) {
      vec2 k = uSeeds[i];
      float d = dot(x - k, x - k);
      if (d < d1) { d2 = d1; s2 = s1; d1 = d; s1 = k; id = float(i); } else if (d < d2) { d2 = d; s2 = k; }
    }
    float e = dot(0.5 * (s1 + s2) - x, normalize(s2 - s1));
    float far = length((0.5 * (s1 + s2) + x) * 0.5 - vec2(uCrack.y * uAt.w, uCrack.z));
    float on = smoothstep(0.0, -0.10, far - uCrack.x + 0.12 * (hash(s1 + s2) - 0.5));
    float hz = hash(floor((s1 + s2) * 50.0));
    float thin = mix(0.0030, 0.0075, hz) + uCrack.w;
    crackLine = smoothstep(thin, thin * 0.2, e) * on / (1.0 + uCrack.w * 60.0);
    float along = nl((x + s1) * 0.4, 0.0).y;
    crackGlint = crackLine * (0.10 + 2.6 * pow(hz, 2.5) * smoothstep(0.30, 0.75, along));
    crackGlint += on * smoothstep(0.05, 0.0, e) * pow(hz, 4.0) * 0.16;
    float bruise = exp(-length(x - vec2(uCrack.y * uAt.w, uCrack.z)) * 26.0) * step(0.001, uCrack.x);
    crackGlint += bruise * 1.6;
    kick = vec3(hash(s1) - 0.5, hash(s1 + 3.0) - 0.5, 0.0) * 0.20 * on;
  }
  if (uHair.x > 0.0) {
    float v = q.y / uForm.x;
    float path = 0.40 + zig(v, 1.0) * 0.34 + zig(v * 3.1, 2.0) * 0.07 + (0.95 - v) * 0.35;
    float w = abs(th - path) * R;
    float span = smoothstep(0.655, 0.69, v) * smoothstep(1.0, 0.985, v);
    float line = smoothstep(0.0085, 0.001, w) * span;
    float path2 = 0.40 + (0.95 - 0.80) * 0.35 + zig(0.80, 1.0) * 0.34 + (0.80 - v) * 2.3 + zig(v * 2.0, 4.0) * 0.16;
    float line2 = smoothstep(0.007, 0.001, abs(th - path2) * R) * smoothstep(0.69, 0.71, v) * smoothstep(0.803, 0.795, v);
    float all_ = max(line, line2);
    float gl = exp(-sq((v - uHair.y) / 0.075));
    crackLine = max(crackLine, all_ * uHair.x * 0.8);
    crackGlint = max(crackGlint, all_ * uHair.x * (0.30 + 5.0 * gl));
    crackGlint += uHair.x * gl * exp(-w * 26.0) * 0.16 * span;
  }
  gn = normalize(gn + uBasis * kick);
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
    d2 = normalize(d2 + uBasis * kick * 0.4);
    col = behind(p2 + uAt.xyz + d2 * mix(0.35, 0.8, smoothstep(0.7, 0.3, c)), smear * 0.7);
    float f2 = 0.04 + 0.96 * pow(1.0 - max(dot(-d1, n2), 0.0), 5.0);
    col = mix(col, env(reflect(rd, normalize(mix(n, n2, 0.6))), 1.0), min(f2, 1.0) * 0.30);
  } else {
    float t = -2.0 * B / A;
    path = min(t, uAt.w * 1.2);
    vec3 p2 = q + d1 * t;
    vec3 n2 = normalize(vec3(p2.x, 0.0, p2.z));
    vec3 d2 = refract(d1, -n2, 1.5);
    if (dot(d2, d2) < 0.01) d2 = reflect(d1, -n2);
    col = mix(behind(p2 + uAt.xyz + d2 * 1.6, 1.0), env(d2, 1.4), ri > 0.0 ? 0.65 : 0.45);
  }
  col *= exp(-path * (vec3(1.0) - uTint) * 3.2);
  col += (uSky * 0.05 + uSunCol * 0.010) * smoothstep(0.02, 0.5, path);
  vec3 r = reflect(rd, gn);
  vec3 mir = env(r, 0.4 + smear * 0.8);
  col = mix(col, mir, f) + mir * 0.018;
  float lip = smoothstep(0.13, 0.02, uForm.x - q.y);
  col += lip * uSunCol * 0.045 * pow(max(dot(gn, normalize(vec3(-0.5, 0.75, 0.3))), 0.0), 3.0);
  float dust = smoothstep(0.60, 0.80, nl(vec2(th * 0.9, q.y * 0.8), 0.0).w) * smoothstep(0.5, 0.7, smear);
  col += dust * 0.018 * uFill;
  col = mix(col, col * 0.30, crackLine * 0.7);
  col += crackGlint * (uSunCol * 0.42 + uFill * 0.5);
  o = vec4(min(col, 24.0), 1.0);
}`;

export const SHARD_VERT = `${HEAD}${COMMON}
in vec3 position;
in vec3 normal;
in float aId;
in float aEdge;
uniform sampler2D uMoves;
out vec3 vP; out vec3 vN; out float vEdge; flat out float vId;
void main(){
  int i = int(aId + 0.5);
  vec4 m = texelFetch(uMoves, ivec2(i, 0), 0), q = texelFetch(uMoves, ivec2(i, 1), 0);
  vP = spin(q, position) + m.xyz;
  vN = spin(q, normal);
  vEdge = aEdge; vId = aId;
  gl_Position = m.w > 0.5 ? uVP * vec4(vP, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
}`;

export const SHARD_FRAG = `${HEAD}${COMMON}${GLASS}
in vec3 vP; in vec3 vN; in float vEdge; flat in float vId;
out vec4 o;
void main(){
  vec3 rd = normalize(vP - uEye);
  vec3 n = normalize(vN);
  if (dot(n, rd) > 0.0) n = -n;
  float c = max(dot(-rd, n), 0.0);
  float f = 0.05 + 0.95 * pow(1.0 - c, 4.0);
  vec3 r = reflect(rd, n);
  vec3 col;
  if (vEdge > 1.5) {
    float spark = pow(max(dot(r, normalize(uSun)), 0.0), 6.0);
    col = behind(vP + rd * 0.2 + n * 0.1, 1.0) * 0.6 + env(r, 1.5) * 0.7 + uSunCol * (0.10 + 1.3 * spark) + uFill * 0.18;
  } else if (vEdge > 0.5) {
    vec3 bend = refract(rd, n, 0.62);
    float streak = 0.5 + 0.5 * sin(dot(vP, vec3(31.0, 47.0, 23.0)) + vId * 5.0);
    col = behind(vP + bend * 0.7, 1.5) * vec3(0.30, 0.56, 0.51) * (0.45 + 0.6 * streak);
    col += env(r, 1.2) * (0.16 + f * 0.8) + uFill * vec3(0.03, 0.07, 0.06) + uSunCol * 0.22 * pow(max(dot(r, normalize(uSun)), 0.0), 5.0);
  } else {
    vec3 off = refract(rd, n, 0.72) - rd;
    col = behind(vP + rd * 0.4 + off * 0.55, 0.6) * vec3(0.90, 0.97, 0.955);
    col = mix(col, env(r, 0.5), min(f * 1.5, 1.0)) + env(r, 0.8) * 0.06 + uFill * 0.010 + uSunCol * 0.13 * pow(max(dot(r, normalize(uSun)), 0.0), 9.0);
  }
  o = vec4(min(col, 24.0), 1.0);
}`;

export const PAPER_FRAG = `${HEAD}${COMMON}
in vec3 vP; in vec3 vN; in vec2 vUv; in vec3 vL;
out vec4 o;
uniform sampler2D uSheet;
uniform vec4 uKind;
void main(){
  vec4 t = texture(uSheet, vUv);
  if (t.a < 0.5) discard;
  vec3 a = pow(t.rgb, vec3(2.2));
  vec3 n = normalize(vN);
  vec3 rd = normalize(vP - uEye);
  bool rear = dot(n, rd) > 0.0;
  if (uKind.y != 0.0) {
    float line = 0.5 + 0.10 * (vUv.y - 0.5) + 0.05 * (nl(vec2(vUv.y * 0.35, 0.3), 0.0).x - 0.5) * 2.0 + 0.018 * (nl(vec2(vUv.y * 1.7, 0.7), 0.0).y - 0.5) * 2.0;
    float s = (vUv.x - line) * uKind.y;
    if (s < 0.0) discard;
    a = mix(vec3(0.86, 0.83, 0.77), a, smoothstep(0.008, 0.016, s + 0.01 * (nl(vUv * 2.0, 0.0).z - 0.5)));
  }
  float enamel = uKind.x;
  if (rear) { n = -n; a = mix(vec3(0.62, 0.55, 0.43), a, 0.12); }
  vec3 L = normalize(uSun);
  float fib = nz(vUv * vec2(1.4, 0.9)).x * 0.6 + nz(vUv * 5.0).y * 0.4;
  vec3 col = a * (0.93 + 0.14 * fib);
  float g = gobo(vP, 0.06);
  vec3 li = uFill * (0.30 + 0.98 * max(dot(n, KEY), 0.0)) + uSky * (0.40 + 0.4 * n.y) + uSunCol * g * (enamel > 0.5 ? 0.46 : 1.0) * (0.75 * max(dot(n, L), 0.0) + 0.055 * max(dot(-n, L), 0.0)) + lampOn(vP, n, 0.2) * 1.3;
  col *= li;
  if (enamel > 0.5) col += env(reflect(rd, n), 2.2) * (0.018 + 0.35 * pow(1.0 - max(dot(-rd, n), 0.0), 5.0)) * (rear ? 0.0 : 1.0);
  o = vec4(col, 1.0);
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
  vec3 p = uEye + (uHome + uBasis * vec3(at * wide, -uFocus) - uEye) * (1.3 + 0.35 * h.x);
  wide *= 1.4;
  float s = (0.0012 + 0.0042 * h.z * h.z * h.z) * wide;
  vA = (0.25 + 0.75 * hash(vec2(i, 5.0))) * (0.6 + 0.4 * sin(uT * 1.1 + i * 2.7)) * uDust;
  vC = position.xy;
  gl_Position = uVP * vec4(p + uBasis * vec3(position.xy * s, 0.0), 1.0);
}`;
export const DUST_FRAG = `${HEAD}${COMMON}
in vec2 vC; in float vA;
out vec4 o;
void main(){ float d = length(vC); o = vec4(uSunCol * vA * smoothstep(1.0, 0.1, d) * 0.55, 0.0); }`;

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
