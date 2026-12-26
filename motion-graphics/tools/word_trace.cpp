// The camera of the word-guess films: a small ray tracer on Embree. Real geometry, area lights with soft shadows, one glossy and
// one diffuse bounce, lens and motion blur, thin glass, haze. Python (word_core.py) hands over meshes, materials, lamps and poses
// and gets linear light back, plus albedo and normals for the denoiser.
#include <embree4/rtcore.h>
#include <omp.h>
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstring>
#include <map>
#include <vector>

struct V3 { float x, y, z; };
static inline V3 v3(const float* p) { return {p[0], p[1], p[2]}; }
static inline V3 operator+(V3 a, V3 b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
static inline V3 operator-(V3 a, V3 b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
static inline V3 operator*(V3 a, V3 b) { return {a.x * b.x, a.y * b.y, a.z * b.z}; }
static inline V3 operator*(V3 a, float s) { return {a.x * s, a.y * s, a.z * s}; }
static inline float dot(V3 a, V3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline V3 cross(V3 a, V3 b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
static inline V3 norm(V3 a) { float l = dot(a, a); return l > 0 ? a * (1.f / sqrtf(l)) : V3{0, 0, 1}; }
static inline float lum(V3 c) { return 0.25f * c.x + 0.6f * c.y + 0.15f * c.z; }
static inline float clampf(float x, float a, float b) { return x < a ? a : x > b ? b : x; }
static inline V3 mix(V3 a, V3 b, float k) { return a * (1 - k) + b * k; }
static inline V3 cap(V3 c, float m) { float k = std::max(c.x, std::max(c.y, c.z)); if (!(k == k)) return {0, 0, 0}; return k > m ? c * (m / k) : c; }
static const float PI = 3.14159265f;

struct Level { int w, h; std::vector<uint8_t> d; };
struct Tex { std::vector<Level> l; int ch = 3; bool srgb = false; };
struct Mat { float f[32]; };
struct Mesh { RTCScene s = nullptr; std::vector<float> V, N, U; std::vector<uint32_t> T; std::vector<int> M, map[2]; };
struct Light { int type; V3 p, u, v, n, c; float area, r; float vis, range; };   // 0 rect, 1 sphere, 2 spot rect
static const int NI = 16;   // floats per instance: mesh, steps, tint3, glow3, offset3, camera-visible

static RTCDevice dev = nullptr;
static std::vector<Tex> texs;
static std::vector<Mat> mats;
static std::vector<Mesh> meshes;
static float LUT[256];

extern "C" void wt_init(int threads) {
  if (!dev) dev = rtcNewDevice("set_affinity=0");
  omp_set_num_threads(threads);
  for (int i = 0; i < 256; i++) { float c = i / 255.f; LUT[i] = c <= 0.04045f ? c / 12.92f : powf((c + 0.055f) / 1.055f, 2.4f); }
}

extern "C" void wt_tex(int id, int w, int h, int ch, int srgb, const uint8_t* p) {
  if ((int)texs.size() <= id) texs.resize(id + 1);
  Tex& t = texs[id]; t.l.clear(); t.ch = ch; t.srgb = srgb;
  t.l.push_back({w, h, std::vector<uint8_t>(p, p + (size_t)w * h * ch)});
  while (t.l.back().w > 8 && t.l.back().h > 8) {
    const Level& a = t.l.back(); Level b{a.w / 2, a.h / 2, {}}; b.d.resize((size_t)b.w * b.h * ch);
    for (int y = 0; y < b.h; y++) for (int x = 0; x < b.w; x++) for (int c = 0; c < ch; c++) {
      int s = a.d[(2 * y * a.w + 2 * x) * ch + c] + a.d[(2 * y * a.w + 2 * x + 1) * ch + c] + a.d[((2 * y + 1) * a.w + 2 * x) * ch + c] + a.d[((2 * y + 1) * a.w + 2 * x + 1) * ch + c];
      b.d[(y * b.w + x) * ch + c] = (uint8_t)((s + 2) / 4);
    }
    t.l.push_back(std::move(b));
  }
}

extern "C" void wt_mats(int n, const float* p) { mats.resize(n); memcpy(mats.data(), p, sizeof(Mat) * n); }

extern "C" void wt_mesh(int id, int nv, const float* V, int nt, const uint32_t* T, const float* N, const float* U, const int* M) {
  if ((int)meshes.size() <= id) meshes.resize(id + 1);
  Mesh& m = meshes[id];
  if (m.s) rtcReleaseScene(m.s);
  m.V.assign(V, V + 3 * nv); m.T.assign(T, T + 3 * nt); m.N.assign(N, N + 9 * nt); m.U.assign(U, U + 6 * nt); m.M.assign(M, M + nt);
  m.map[0].clear(); m.map[1].clear();
  for (int i = 0; i < nt; i++) m.map[mats[M[i]].f[20] > 0.5f ? 1 : 0].push_back(i);
  m.s = rtcNewScene(dev);
  rtcSetSceneBuildQuality(m.s, RTC_BUILD_QUALITY_HIGH);
  for (int g = 0; g < 2; g++) {
    if (m.map[g].empty()) continue;
    RTCGeometry G = rtcNewGeometry(dev, RTC_GEOMETRY_TYPE_TRIANGLE);
    float* vb = (float*)rtcSetNewGeometryBuffer(G, RTC_BUFFER_TYPE_VERTEX, 0, RTC_FORMAT_FLOAT3, 12, nv);
    memcpy(vb, V, 12 * (size_t)nv);
    uint32_t* ib = (uint32_t*)rtcSetNewGeometryBuffer(G, RTC_BUFFER_TYPE_INDEX, 0, RTC_FORMAT_UINT3, 12, m.map[g].size());
    for (size_t i = 0; i < m.map[g].size(); i++) memcpy(ib + 3 * i, T + 3 * m.map[g][i], 12);
    rtcSetGeometryMask(G, g ? 2 : 1);
    rtcSetGeometryBuildQuality(G, RTC_BUILD_QUALITY_HIGH);
    rtcCommitGeometry(G); rtcAttachGeometryByID(m.s, G, g); rtcReleaseGeometry(G);
  }
  rtcCommitScene(m.s);
}

struct Rng { uint32_t s; uint32_t n() { s = s * 747796405u + 2891336453u; uint32_t w = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u; return (w >> 22u) ^ w; } float f() { return (n() >> 8) * (1.f / 16777216.f); } };
static inline uint32_t hash(uint32_t a, uint32_t b, uint32_t c) { uint32_t h = a * 0x8da6b343u ^ b * 0xd8163841u ^ c * 0xcb1ab31fu; h ^= h >> 15; h *= 0x2c1b3c6du; h ^= h >> 12; h *= 0x297a2d39u; h ^= h >> 15; return h; }
static inline float frac(float x) { return x - floorf(x); }

// well spread numbers inside one pixel: each pair of dimensions is an R2 sequence with its own start and order
struct Smp {
  uint32_t px, py, seed; int i, n, d = 0;
  void two(float& a, float& b) {
    uint32_t h = hash(px + 65536u * py, seed, 17u * d + 3u); d++;
    int k = (int)((i * (2 * (h % 8) + 1) + (h >> 8)) % 1024);
    a = frac((h & 0xffff) / 65536.f + k * 0.75487767f); b = frac((h >> 16) / 65536.f + k * 0.56984029f);
  }
  float one() { float a, b; two(a, b); return a; }
};

struct Hit { V3 p, ng, n, alb, emi; float t, rough, metal, f0, trans; int type; bool ok; };

static inline V3 texel(const Tex& t, float u, float v, float lod) {
  int L = (int)clampf(lod + 0.5f, 0, (float)t.l.size() - 1);
  const Level& l = t.l[L];
  u = frac(u) * l.w - 0.5f; v = frac(v) * l.h - 0.5f;
  int x = (int)floorf(u), y = (int)floorf(v); float a = u - x, b = v - y;
  auto at = [&](int i, int j) -> V3 {
    i = (i % l.w + l.w) % l.w; j = (j % l.h + l.h) % l.h; const uint8_t* p = &l.d[((size_t)j * l.w + i) * t.ch];
    if (t.ch == 1) { float g = t.srgb ? LUT[p[0]] : p[0] / 255.f; return {g, g, g}; }
    if (t.srgb) return {LUT[p[0]], LUT[p[1]], LUT[p[2]]};
    return {p[0] / 255.f, p[1] / 255.f, p[2] / 255.f};
  };
  return mix(mix(at(x, y), at(x + 1, y), a), mix(at(x, y + 1), at(x + 1, y + 1), a), b);
}

static inline float vnoise(V3 p) {
  int x = (int)floorf(p.x), y = (int)floorf(p.y), z = (int)floorf(p.z); float a = p.x - x, b = p.y - y, c = p.z - z;
  a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c);
  auto h = [&](int i, int j, int k) { return (hash(x + i, y + j, z + k) & 0xffff) / 65535.f; };
  float r = 0;
  for (int k = 0; k < 2; k++) { float q = (h(0, 0, k) * (1 - a) + h(1, 0, k) * a) * (1 - b) + (h(0, 1, k) * (1 - a) + h(1, 1, k) * a) * b; r += q * (k ? c : 1 - c); }
  return r;
}

struct Frame {
  RTCScene top; const float* inst; const float* xf; std::vector<uint32_t> at; std::vector<Light> li; V3 amb, envTop, envLow; float px;   // px: size of a pixel at distance one
};

static inline void rayset(RTCRayHit& r, V3 o, V3 d, float tn, float tf, float time, unsigned mask) {
  r.ray.org_x = o.x; r.ray.org_y = o.y; r.ray.org_z = o.z; r.ray.tnear = tn; r.ray.dir_x = d.x; r.ray.dir_y = d.y; r.ray.dir_z = d.z;
  r.ray.time = time; r.ray.tfar = tf; r.ray.mask = mask; r.ray.flags = 0; r.hit.geomID = RTC_INVALID_GEOMETRY_ID; r.hit.instID[0] = RTC_INVALID_GEOMETRY_ID;
}

static Hit trace(const Frame& F, V3 o, V3 d, float time, float dist0, float rnd, float blurry, unsigned mask = 3) {
  Hit h; h.ok = false;
  RTCRayHit r; rayset(r, o, d, 1e-4f, 1e9f, time, mask);
  RTCIntersectArguments a; rtcInitIntersectArguments(&a);
  rtcIntersect1(F.top, &r, &a);
  if (r.hit.geomID == RTC_INVALID_GEOMETRY_ID) return h;
  int ii = r.hit.instID[0]; const float* I = F.inst + ii * NI; const Mesh& m = meshes[(int)I[0]];
  int tri = m.map[r.hit.geomID][r.hit.primID]; const Mat& M = mats[m.M[tri]]; const float* f = M.f;
  float X[12]; const float* q0 = F.xf + F.at[ii]; int nt = (int)I[1];
  if (nt < 2) memcpy(X, q0, 48); else { float z = std::min(time, 0.99999f) * (nt - 1); int k = (int)z; z -= k; const float* q1 = q0 + 12 * k; for (int j = 0; j < 12; j++) X[j] = q1[j] * (1 - z) + q1[j + 12] * z; }
  V3 cx = v3(X), cy = v3(X + 3), cz = v3(X + 6);
  float u = r.hit.u, v = r.hit.v, w = 1 - u - v;
  const uint32_t* T = &m.T[3 * tri]; const float* N = &m.N[9 * tri];
  V3 op = v3(&m.V[3 * T[0]]) * w + v3(&m.V[3 * T[1]]) * u + v3(&m.V[3 * T[2]]) * v;
  V3 on = norm(v3(N) * w + v3(N + 3) * u + v3(N + 6) * v);
  // poses are rotations with a scale of one axis at most: turning normals with the columns is good enough
  V3 ng = norm(cx * r.hit.Ng_x + cy * r.hit.Ng_y + cz * r.hit.Ng_z);
  h.t = r.ray.tfar; h.p = o + d * h.t; h.type = (int)f[6]; h.ok = true;
  h.alb = v3(f); h.rough = f[3]; h.metal = f[4]; h.f0 = f[5]; h.trans = f[21];
  int tm = (int)f[7]; V3 tint = v3(I + 2), glow = v3(I + 5);
  if (tm == 1) h.alb = tint; else if (tm == 3) h.alb = h.alb * tint;
  h.emi = v3(f + 8); if (tm == 2 || f[24] > 0.5f) h.emi = h.emi * glow;
  V3 q = op + v3(I + 8), bump{0, 0, 0};
  float foot = (dist0 + h.t) * F.px / std::max(0.25f, fabsf(dot(ng, d))) * (1 + blurry * 12);
  if (f[11] >= 0 || f[12] >= 0 || f[13] >= 0) {
    float s, t; V3 tu, tv;
    if (f[16] > 0.5f) {
      const float* U = &m.U[6 * tri]; s = U[0] * w + U[2] * u + U[4] * v; t = 1 - (U[1] * w + U[3] * u + U[5] * v); tu = {1, 0, 0}; tv = {0, 0, 1};
    } else {
      float ax = powf(fabsf(on.x), 6), ay = powf(fabsf(on.y), 6), az = powf(fabsf(on.z), 6), k = rnd * (ax + ay + az), sc = 1.f / f[14];
      if (k < ax) { s = q.y * sc; t = -q.z * sc; tu = {0, 1, 0}; tv = {0, 0, 1}; }
      else if (k < ax + ay) { s = q.x * sc; t = -q.z * sc; tu = {1, 0, 0}; tv = {0, 0, 1}; }
      else { s = q.x * sc; t = -q.y * sc; tu = {1, 0, 0}; tv = {0, 1, 0}; }
      if (f[25] > 0.5f) { std::swap(s, t); std::swap(tu, tv); }
    }
    float per = f[16] > 0.5f ? f[14] : f[14];
    auto lod = [&](const Tex& x) { return log2f(std::max(1e-6f, foot / per * x.l[0].w)); };
    if (f[11] >= 0) { const Tex& x = texs[(int)f[11]]; V3 c = texel(x, s, t, lod(x)); h.alb = h.alb * c; if (f[23] > 0.5f) h.emi = h.emi * c; }
    if (f[12] >= 0) { const Tex& x = texs[(int)f[12]]; h.rough = clampf(texel(x, s, t, lod(x)).x * f[3], 0.03f, 1); }
    if (f[13] >= 0) { const Tex& x = texs[(int)f[13]]; V3 b = texel(x, s, t, lod(x)); bump = (tu * (b.x * 2 - 1) + tv * (b.y * 2 - 1)) * f[15]; }
  }
  if (f[17] > 0) {   // wear: slow stains in colour and gloss
    V3 z = q * (1.f / f[18]); float k = vnoise(z) * 0.6f + vnoise(z * 2.7f) * 0.4f - 0.5f;
    h.alb = h.alb * (1 + k * f[17]); h.rough = clampf(h.rough * (1 - k * f[17] * 1.5f), 0.03f, 1);
  }
  V3 n = norm(on + bump); h.n = norm(cx * n.x + cy * n.y + cz * n.z);
  if (dot(ng, d) > 0) { ng = ng * -1.f; h.n = h.n * -1.f; }
  float k = dot(h.n, d); if (k > -0.02f) h.n = norm(h.n - d * (k + 0.02f));
  h.ng = ng; return h;
}

static inline bool blocked(const Frame& F, V3 o, V3 d, float t, float time) {
  RTCRay r; r.org_x = o.x; r.org_y = o.y; r.org_z = o.z; r.tnear = 1e-4f; r.dir_x = d.x; r.dir_y = d.y; r.dir_z = d.z; r.time = time; r.tfar = t; r.mask = 1; r.flags = 0;
  RTCOccludedArguments a; rtcInitOccludedArguments(&a); rtcOccluded1(F.top, &r, &a); return r.tfar < 0;
}

static inline float ggxD(float nh, float a) { float a2 = a * a, k = nh * nh * (a2 - 1) + 1; return a2 / (PI * k * k + 1e-9f); }
static inline float smithV(float nv, float nl, float a) { float a2 = a * a; return 0.5f / (nl * sqrtf(nv * nv * (1 - a2) + a2) + nv * sqrtf(nl * nl * (1 - a2) + a2) + 1e-6f); }
static const float SMOOTH = 0.22f;   // below this gloss the mirror ray sees the lamps itself

// light from the lamps on a point: one lamp is picked by what it would give, one shadow ray
static V3 direct(const Frame& F, const Hit& h, V3 v, float time, Smp& s, bool gloss, V3* spec) {
  float a, b; s.two(a, b); float pick = s.one();
  int n = (int)F.li.size(); V3 bd{0, 0, 0}, bs{0, 0, 0}, bl{0, 0, 0}; float bt = 0, sum = 0, bw = 0;
  V3 kd = h.alb * (1 - h.metal), f0 = mix(V3{h.f0, h.f0, h.f0}, h.alb, h.metal);
  float al = std::max(0.03f, h.rough * h.rough), nv = std::max(0.02f, dot(h.n, v)); bool sp = gloss && h.rough >= SMOOTH;
  int stepi = !spec && n > 6 ? 2 : 1, i0 = stepi > 1 ? (int)(s.one() * 1.9999f) : 0;     // a bounced ray asks every second lamp
  for (int i = i0; i < n; i += stepi) {
    const Light& L = F.li[i]; V3 q; float w;
    float ua = frac(a + i * 0.618034f), ub = frac(b + i * 0.381966f);
    if (L.type != 1) {
      q = L.p + L.u * (2 * ua - 1) + L.v * (2 * ub - 1); V3 d = q - h.p; float d2 = dot(d, d), r = sqrtf(d2); d = d * (1 / r); float c = -dot(d, L.n);
      if (c <= 0) continue;
      if (L.type == 2) { float k = clampf((c - L.r) / (1 - L.r) * 1.6f, 0, 1); c *= k * k * (3 - 2 * k); if (c <= 0) continue; }
      w = L.area * c / std::max(d2, 1e-4f);
      float nl = dot(h.n, d), back = 0; if (nl <= 0) { if (h.trans <= 0) continue; back = h.trans; nl = -nl; } else if (dot(h.ng, d) <= 0) continue;
      V3 fd = kd * (nl / PI * (back > 0 ? back : 1.f)), fs{0, 0, 0};
      if (sp && !(back > 0)) { V3 H = norm(d + v); float hv = std::max(0.f, dot(H, v)), fr = powf(1 - hv, 5); fs = (f0 + (V3{1, 1, 1} - f0) * (fr * (1 - h.rough * 0.7f))) * (ggxD(std::max(0.f, dot(h.n, H)), al) * smithV(nv, nl, al) * nl); }
      V3 cd = fd * L.c * w, cs = fs * L.c * w; float k = lum(cd) + lum(cs); if (k <= 0) continue;
      sum += k; float p = k / sum; if (pick < p) { pick /= p; bd = cd; bs = cs; bl = d; bt = r; bw = k; } else pick = (pick - p) / (1 - p);
    } else {
      V3 c0 = L.p - h.p; float d2 = dot(c0, c0), r = sqrtf(d2); if (r <= L.r) continue; if (L.range > 0 && r > L.range) continue;
      V3 dc = c0 * (1 / r); V3 d = dc;
      if (L.r > 0.03f * r) {
      V3 t = norm(fabsf(dc.z) < 0.9f ? cross(dc, V3{0, 0, 1}) : cross(dc, V3{1, 0, 0})), k2 = cross(dc, t);
      float cm = sqrtf(std::max(0.f, 1 - L.r * L.r / d2)), ct = 1 - ua * (1 - cm), st = sqrtf(std::max(0.f, 1 - ct * ct)), ph = 2 * PI * ub;
      d = dc * ct + t * (st * cosf(ph)) + k2 * (st * sinf(ph)); w = 2 * PI * (1 - cm);
      } else w = PI * L.r * L.r / d2;
      float nl = dot(h.n, d); if (nl <= 0) { if (h.trans <= 0) continue; nl = -nl * h.trans; } else if (dot(h.ng, d) <= 0) continue;
      V3 fd = kd * (nl / PI), fs{0, 0, 0};
      if (sp) { V3 H = norm(d + v); float hv = std::max(0.f, dot(H, v)), fr = powf(1 - hv, 5); fs = (f0 + (V3{1, 1, 1} - f0) * (fr * (1 - h.rough * 0.7f))) * (ggxD(std::max(0.f, dot(h.n, H)), al) * smithV(nv, nl, al) * nl); }
      if (L.range > 0) { float x = r / L.range; w *= (1 - x * x) * (1 - x * x); }
      V3 cd = fd * L.c * w, cs = fs * L.c * w; float k = lum(cd) + lum(cs); if (k <= 0) continue;
      sum += k; float p = k / sum; if (pick < p) { pick /= p; bd = cd; bs = cs; bl = d; bt = r - L.r; bw = k; } else pick = (pick - p) / (1 - p);
    }
  }
  if (bw <= 0) return {0, 0, 0};
  V3 o = h.p + h.ng * (dot(bl, h.ng) > 0 ? 3e-4f : -3e-4f);
  if (blocked(F, o, bl, bt * 0.999f - 3e-4f, time)) return {0, 0, 0};
  float g = stepi * sum / bw; if (spec) *spec = bs * g; return bd * g;
}

static V3 env(const Frame& F, V3 d) { return mix(F.envLow, F.envTop, clampf(d.z * 0.5f + 0.5f, 0, 1)); }

// the lamps themselves in a mirror
static bool lampHit(const Frame& F, V3 o, V3 d, float tmax, V3& c) {
  bool any = false;
  for (const Light& L : F.li) {
    if (L.vis <= 0) continue;
    if (L.type == 1) { V3 q = L.p - o; float b = dot(q, d), k = dot(q, q) - b * b; if (b > 0 && k < L.r * L.r && b - L.r < tmax) { c = L.c * L.vis; tmax = b; any = true; } }
    else { float k = dot(d, L.n); if (k >= -1e-5f) continue; float t = dot(L.p - o, L.n) / k; if (t <= 0 || t >= tmax) continue; V3 q = o + d * t - L.p; float a = dot(q, L.u) / dot(L.u, L.u), b = dot(q, L.v) / dot(L.v, L.v);
      if (fabsf(a) < 1 && fabsf(b) < 1) { float e = std::min(1.f, 8 * (1 - std::max(fabsf(a), fabsf(b)))); c = L.c * (L.vis * e); tmax = t; any = true; } }
  }
  return any;
}

static inline void basis(V3 n, V3& t, V3& b) { float s = n.z >= 0 ? 1.f : -1.f, a = -1 / (s + n.z), c = n.x * n.y * a; t = {1 + s * n.x * n.x * a, s * c, -s * n.x}; b = {c, s + n.y * n.y * a, -n.y}; }

// what a bounced ray brings back
static V3 bounce(const Frame& F, V3 o, V3 d, float time, float dist, Smp& s, bool lamps, float blurry) {
  V3 thru{1, 1, 1}; Hit h;
  for (int k = 0; k < 3; k++) {
    h = trace(F, o, d, time, dist, s.one(), blurry); if (!h.ok) break; if (h.type != 1) break;
    thru = thru * h.alb * 0.92f; o = h.p + d * 1e-3f;
  }
  V3 lc; if (lamps && lampHit(F, o, d, h.ok && h.type != 1 ? h.t : 1e9f, lc)) return thru * lc;
  if (!h.ok) return thru * env(F, d);
  if (h.type == 2) return thru * h.emi;
  V3 c = direct(F, h, d * -1.f, time, s, false, nullptr) + h.emi + F.amb * (h.metal > 0.5f ? h.alb * 0.8f : h.alb);
  return thru * c;
}

struct Cam { V3 o, r, u, f; float fov, ap, fd, sx, sy; };
static Cam camAt(const float* c, float t) {   // two poses: position, right, up, forward, tan of half the height, aperture, focus, shift x, shift y
  Cam k; auto L = [&](int i) { return c[i] * (1 - t) + c[i + 20] * t; };
  k.o = {L(0), L(1), L(2)}; k.r = {L(3), L(4), L(5)}; k.u = {L(6), L(7), L(8)}; k.f = {L(9), L(10), L(11)}; k.fov = L(12); k.ap = L(13); k.fd = L(14); k.sx = L(15); k.sy = L(16); return k;
}

// opt: 0 clamp of bounced light, 1 fog density, 2 blades, 3 least samples, 4 seed, 5 fog anisotropy, 6 fog falloff height (0 none), 7 noise that is good enough
extern "C" int wt_render(int W, int H, int spp, const float* cam, int ni, const float* inst, const float* xf, int nl, const float* lp, const float* env6, const float* amb, const float* opt,
                         float* out, float* alb, float* nor, float* fog, float* dep) {
  Frame F; F.inst = inst; F.xf = xf; F.amb = v3(amb); F.envTop = v3(env6); F.envLow = v3(env6 + 3);
  F.top = rtcNewScene(dev); rtcSetSceneBuildQuality(F.top, RTC_BUILD_QUALITY_MEDIUM);
  size_t off = 0;
  for (int i = 0; i < ni; i++) {
    const float* I = inst + i * NI; int nt = (int)I[1]; const Mesh& m = meshes[(int)I[0]];
    RTCGeometry G = rtcNewGeometry(dev, RTC_GEOMETRY_TYPE_INSTANCE); rtcSetGeometryInstancedScene(G, m.s); rtcSetGeometryTimeStepCount(G, nt);
    for (int t = 0; t < nt; t++) rtcSetGeometryTransform(G, t, RTC_FORMAT_FLOAT3X4_COLUMN_MAJOR, xf + off + 12 * t);
    F.at.push_back((uint32_t)off); off += 12 * nt; rtcSetGeometryMask(G, 3); rtcCommitGeometry(G); rtcAttachGeometryByID(F.top, G, i); rtcReleaseGeometry(G);
  }
  rtcCommitScene(F.top);
  int fogl = -1;
  for (int i = 0; i < nl; i++) {   // type, p, u, v, colour (radiance), radius or cone, visible, range, fog
    const float* q = lp + i * 20; if (q[10] + q[11] + q[12] <= 1e-6f) continue;
    Light L; L.type = (int)q[0]; L.p = v3(q + 1); L.u = v3(q + 4); L.v = v3(q + 7); L.c = v3(q + 10); L.r = q[13]; L.vis = q[14]; L.range = q[15];
    if (L.type != 1) { V3 n = cross(L.u, L.v); L.area = 4 * sqrtf(dot(n, n)); L.n = norm(n); }
    if (q[16] > 0) fogl = (int)F.li.size();
    F.li.push_back(L);
  }
  float clampB = opt[0], dens = opt[1]; int blades = (int)opt[2]; uint32_t seed = (uint32_t)opt[4]; float g = opt[5];
  F.px = 2 * cam[12] / H;
  int least = opt[3] > 0 ? (int)opt[3] : spp; float tol = opt[7]; long total = 0;
  #pragma omp parallel for schedule(dynamic, 1) collapse(2) reduction(+ : total)
  for (int by = 0; by < (H + 15) / 16; by++) for (int bx = 0; bx < (W + 15) / 16; bx++) {
    for (int y = by * 16; y < std::min(H, by * 16 + 16); y++) for (int x = bx * 16; x < std::min(W, bx * 16 + 16); x++) {
      V3 C{0, 0, 0}, A{0, 0, 0}, N{0, 0, 0}, G{0, 0, 0}; float D = 0, m1 = 0, m2 = 0; size_t id = ((size_t)y * W + x) * 3; int got = 0;
      for (int i = 0; i < spp; i++) {
        // quiet pixels stop early, edges, blur and soft shadows go on
        if (i >= least && i % 2 == 0) { float mean = m1 / i, var = std::max(0.f, m2 / i - mean * mean); if (sqrtf(var / i) < tol) break; }
        Smp s{(uint32_t)x, (uint32_t)y, seed, i, spp};
        float jx, jy, la, lb, time, tmp; s.two(jx, jy); s.two(la, lb); s.two(time, tmp);
        time = frac(time + i * 0.618034f); Cam c = camAt(cam, time);
        // a pixel is seen with a soft edge a little wider than itself
        auto tent = [](float u) { u = 2 * u; return u < 1 ? sqrtf(u) - 1 : 1 - sqrtf(2 - u); };
        float sx = ((x + 0.5f + 0.75f * tent(jx)) / W * 2 - 1) * c.fov * W / H + c.sx, sy = (1 - (y + 0.5f + 0.75f * tent(jy)) / H * 2) * c.fov + c.sy;
        V3 d = c.f + c.r * sx + c.u * sy, o = c.o;
        if (c.ap > 0) {
          float r = sqrtf(la), th = 2 * PI * lb;
          if (blades > 2) { float k = PI / blades, m = fmodf(th, 2 * k) - k; r *= cosf(k) / cosf(m); }
          V3 e = c.r * (r * cosf(th) * c.ap) + c.u * (r * sinf(th) * c.ap); V3 q = o + d * c.fd; o = o + e; d = q - o;
        }
        d = norm(d); V3 thru{1, 1, 1}, L{0, 0, 0}; Hit h; V3 o0 = o; float far = 1e9f; bool first = true;
        for (int k = 0; k < 6; k++) {
          h = trace(F, o, d, time, 0, s.one(), 0); if (!h.ok || h.type != 1) break;
          float cs = fabsf(dot(h.n, d)), fr = h.f0 + (1 - h.f0) * powf(1 - cs, 5);
          V3 rd = norm(d + h.n * (2 * cs)); V3 b = bounce(F, h.p + h.ng * 1e-3f, rd, time, h.t, s, true, 0);
          L = L + thru * cap(b, clampB * 3) * std::min(1.f, 2 * fr); thru = thru * h.alb * (1 - fr);
          o = h.p + d * 1e-3f;
        }
        if (!h.ok) { V3 e = env(F, d); L = L + thru * e; A = A + cap(e, 1); }
        else {
          far = dot(h.p - o0, h.p - o0); far = sqrtf(far); D += 1 / far;
          if (h.type == 2) { L = L + thru * h.emi; A = A + cap(h.emi, 1); N = N + h.n; }
          else {
            V3 v = d * -1.f, sp{0, 0, 0}; V3 di = direct(F, h, v, time, s, true, &sp); L = L + thru * (di + cap(sp, clampB * 4) + h.emi);
            V3 kd = h.alb * (1 - h.metal), f0 = mix(V3{h.f0, h.f0, h.f0}, h.alb, h.metal); float nv = std::max(0.02f, dot(h.n, v));
            V3 fr = f0 + (V3{1, 1, 1} - f0) * (powf(1 - nv, 5) * (1 - h.rough * 0.75f));
            V3 t, b2; basis(h.n, t, b2); float a, b; s.two(a, b);
            if (lum(kd) > 0.002f) {
              float r = sqrtf(a), th = 2 * PI * b; V3 w = norm(t * (r * cosf(th)) + b2 * (r * sinf(th)) + h.n * sqrtf(std::max(0.f, 1 - a)));
              V3 k = kd; float back = 0; if (h.trans > 0 && s.one() < h.trans * 0.5f) { w = w * -1.f; back = 1; }
              if (back > 0 || dot(w, h.ng) > 0) L = L + thru * k * cap(bounce(F, h.p + h.ng * (back > 0 ? -5e-4f : 5e-4f), w, time, far, s, false, 1), clampB);
            }
            float want = clampf(lum(fr) * 4, 0.12f, 1);
            if (h.rough < 0.85f || h.metal > 0.5f) if (s.one() < want) {
              float al = std::max(0.002f, h.rough * h.rough); s.two(a, b); a *= 0.96f;
              float ct = sqrtf((1 - a) / (1 + (al * al - 1) * a)), st = sqrtf(std::max(0.f, 1 - ct * ct)), th = 2 * PI * b;
              V3 H = norm(t * (st * cosf(th)) + b2 * (st * sinf(th)) + h.n * ct); float vh = dot(v, H); V3 w = H * (2 * vh) - v; float nl = dot(w, h.n);
              if (nl > 0 && dot(w, h.ng) > 0 && vh > 0) {
                float wgt = smithV(nv, nl, al) * 4 * vh * nl / std::max(0.05f, ct); V3 q = bounce(F, h.p + h.ng * 5e-4f, w, time, far, s, h.rough < SMOOTH, h.rough);
                L = L + thru * fr * cap(q * std::min(wgt, 1.5f), clampB * (h.rough < SMOOTH ? 6 : 1)) * (1 / want);
              }
            }
            A = A + (h.metal > 0.5f ? fr : cap(kd + fr * 0.5f, 1)) * thru; N = N + h.n;
          }
        }
        if (dens > 0 && fogl >= 0) {   // light seen in the haze between the lens and the first thing
          const Light& Lf = F.li[fogl]; float a, b; s.two(a, b); V3 q = Lf.type == 1 ? Lf.p : Lf.p + Lf.u * (2 * a - 1) + Lf.v * (2 * b - 1);
          float tm = std::min(far, 12.f), dl = dot(q - o0, d); V3 cl = o0 + d * dl; float D2 = std::max(0.02f, sqrtf(dot(q - cl, q - cl)));
          float ta = atan2f(0 - dl, D2), tb = atan2f(tm - dl, D2), xi = s.one(), tt = D2 * tanf(ta + (tb - ta) * xi) + dl; V3 p = o0 + d * tt; V3 w = q - p; float d2 = dot(w, w), r = sqrtf(d2); w = w * (1 / r);
          float pdf = D2 / ((tb - ta) * (D2 * D2 + (tt - dl) * (tt - dl))); float e = 1;
          if (Lf.type != 1) { float cc = -dot(w, Lf.n); if (cc <= 0) e = 0; else { if (Lf.type == 2) { float k = clampf((cc - Lf.r) / (1 - Lf.r) * 1.6f, 0, 1); cc *= k * k * (3 - 2 * k); } e = Lf.area * cc / d2; } }
          else e = PI * Lf.r * Lf.r / d2;
          if (e > 0 && !blocked(F, p, w, r * 0.995f - 1e-3f, time)) { float cs = dot(d, w), ph = (1 - g * g) / (4 * PI * powf(1 + g * g - 2 * g * cs, 1.5f)); G = G + cap(Lf.c * (e * ph * dens * expf(-dens * tt) / pdf), 6); }
        }
        C = C + cap(L, 60); got++; float q = lum(L) + lum(G) / got; q = q / (1 + q) * 1.0f; m1 += q; m2 += q * q;
      }
      float k = 1.f / got; total += got; N = N * k; A = A * k; C = C * k; G = G * k;
      out[id] = C.x; out[id + 1] = C.y; out[id + 2] = C.z; alb[id] = A.x; alb[id + 1] = A.y; alb[id + 2] = A.z; nor[id] = N.x; nor[id + 1] = N.y; nor[id + 2] = N.z; fog[id] = G.x; fog[id + 1] = G.y; fog[id + 2] = G.z;
      dep[id / 3] = D > 0 ? got / D : 1e3f;
    }
  }
  rtcReleaseScene(F.top);
  return (int)(100 * total / ((long)W * H));
}
