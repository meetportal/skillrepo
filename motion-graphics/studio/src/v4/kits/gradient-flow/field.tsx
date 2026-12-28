import { FC, useLayoutEffect, useRef } from "react";
import { continueRender, delayRender } from "remotion";
import { FPS } from "../../../lib/brand";

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FRAG = `precision highp float;
uniform vec2 res;uniform float t,seed,lift,grain,frame,warm;uniform vec3 deep,mid,lit,glow;uniform vec3 sun;uniform vec4 calm;uniform vec2 flr;
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return -1.+2.*fract(sin(p)*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);
return mix(mix(dot(h2(i),f),dot(h2(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(h2(i+vec2(0,1)),f-vec2(0,1)),dot(h2(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y);}
float r(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){
vec2 px=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);vec2 p=px/res.x;
vec2 w=vec2(n(p*.9+vec2(seed,t*.31)),n(p*.8+vec2(-t*.27,seed+4.)));
float a=n(p*vec2(1.0,.72)+w*1.15+vec2(t*.22,-t*.36)+seed*1.7);
float b=n(p*vec2(.62,.5)-w*.8+vec2(-t*.17,t*.24)+seed*3.1+9.);
float v=1./(1.+exp(-6.4*(a*.95+b*.75+lift-.05)));
vec2 c=(px-calm.xy)/calm.zw;float hold=exp(-dot(c,c));v=mix(v,min(v,.34),hold*.8);
float d=length((px-sun.xy)/vec2(1.25,1.))/max(sun.z,1.);v*=1.-.92*warm*exp(-d*d*.3);
vec3 col=mix(mix(deep,mid,smoothstep(0.,.62,v)),lit,smoothstep(.3,1.,v));
col=mix(col,glow,warm*exp(-d*d*2.1)*.86*(px.y>flr.x?flr.y:1.));
col=pow(max(col,0.),vec3(1./2.2));
float g=r(gl_FragCoord.xy+vec2(mod(frame,64.)*17.,mod(frame,61.)*29.))+r(gl_FragCoord.yx+vec2(mod(frame,59.)*13.,7.))-1.;
gl_FragColor=vec4(col+g*grain/255.,1.);}`;

const rgb = (hex: string) => [1, 3, 5].map((i) => Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2.2));

export type FieldPalette = { deep: string; mid: string; lit: string; glow: string };
export type FieldProps = {
  f: number;
  palette: FieldPalette;
  /** position on the slow drift. Leave it out for an even drift; pass your own running sum to speed up before a change. */
  t?: number;
  seed?: number;
  /** -0.3 darker to 0.3 brighter */
  lift?: number;
  /** 0 to 1, a glow of palette.glow around sun [x, y, radius] */
  warm?: number;
  sun?: [number, number, number];
  /** keep the field dark behind type: centre x, y and half size x, y */
  calm?: [number, number, number, number];
  /** a real horizon: below y the glow keeps only this share */
  floor?: [number, number];
  grain?: number;
  width?: number;
  height?: number;
};

/** The living ground. One hue into almost black, mixed in linear light, dithered and with fine grain. */
export const Field: FC<FieldProps> = ({ f, palette, t, seed = 1, lift = 0, warm = 0, sun = [540, 1100, 500], calm = [540, 800, 1, 1], floor = [9999, 1], grain = 2.2, width = 1080, height = 1920 }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const gl = useRef<{ c: WebGLRenderingContext; u: (n: string) => WebGLUniformLocation | null } | null>(null);
  useLayoutEffect(() => {
    // The shader runs on a hidden canvas and is copied into a plain one. A WebGL canvas on the page is its own layer, and the
    // drawing above it then sometimes misses a frame in the render. The two animation frames wait until everything is painted.
    const wait = delayRender("field");
    const done = () => requestAnimationFrame(() => requestAnimationFrame(() => continueRender(wait)));
    if (!gl.current) {
      const off = document.createElement("canvas");
      off.width = width;
      off.height = height;
      const c = off.getContext("webgl", { preserveDrawingBuffer: true, antialias: false })!;
      const prog = c.createProgram()!;
      for (const [type, src] of [[c.VERTEX_SHADER, VERT], [c.FRAGMENT_SHADER, FRAG]] as const) {
        const s = c.createShader(type)!;
        c.shaderSource(s, src);
        c.compileShader(s);
        if (!c.getShaderParameter(s, c.COMPILE_STATUS)) throw new Error(c.getShaderInfoLog(s) ?? "shader");
        c.attachShader(prog, s);
      }
      c.linkProgram(prog);
      c.useProgram(prog);
      c.bindBuffer(c.ARRAY_BUFFER, c.createBuffer());
      c.bufferData(c.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), c.STATIC_DRAW);
      c.enableVertexAttribArray(0);
      c.bindAttribLocation(prog, 0, "p");
      c.vertexAttribPointer(c.getAttribLocation(prog, "p"), 2, c.FLOAT, false, 0, 0);
      gl.current = { c, u: (n) => c.getUniformLocation(prog, n) };
    }
    const { c, u } = gl.current;
    c.viewport(0, 0, width, height);
    c.uniform2f(u("res"), width, height);
    for (const [k, v] of Object.entries({ t: t ?? (f / FPS) * 0.42, seed, lift, grain, frame: f, warm })) c.uniform1f(u(k), v);
    for (const k of ["deep", "mid", "lit", "glow"] as const) c.uniform3fv(u(k), rgb(palette[k]));
    c.uniform3f(u("sun"), ...sun);
    c.uniform4f(u("calm"), ...calm);
    c.uniform2f(u("flr"), ...floor);
    c.drawArrays(c.TRIANGLES, 0, 3);
    c.finish();
    ref.current!.getContext("2d", { willReadFrequently: true, alpha: false })!.drawImage(c.canvas as HTMLCanvasElement, 0, 0);
    done();
  });
  return <canvas ref={ref} width={width} height={height} style={{ position: "absolute", inset: 0, width, height }} />;
};
