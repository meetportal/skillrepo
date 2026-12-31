import { useLayoutEffect, useRef } from "react";

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FRAG = `precision highp float;
uniform vec2 res;uniform float t,seed,gain,calm;uniform vec2 lamp;uniform vec2 quiet;uniform vec3 c0,c1,c2,c3;
float h21(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
vec2 g(vec2 i){float a=6.2831853*h21(i+7.);return vec2(cos(a),sin(a));}
float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(dot(g(i),f),dot(g(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(g(i+vec2(0,1)),f-vec2(0,1)),dot(g(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y);}
vec3 toLin(vec3 c){return pow(c,vec3(2.2));}
void main(){
 vec2 px=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);
 vec2 uv=px/res.x;
 vec2 w=vec2(n(uv*.9+vec2(t*.11,-t*.07)),n(uv*.9+vec2(5.2-t*.08,1.3+t*.1)));
 vec2 q=uv+w*.75;
 float d=length((q-lamp)*vec2(1.,.72));
 float a=exp(-d*d*2.1);
 float b=n(q*1.05+vec2(-t*.06,t*.13)+9.)*.95;
 float v=a*1.05+b*.62;
 v*=1.-calm*exp(-pow(abs(uv.y-quiet.x)/quiet.y,2.)*1.2);
 v=clamp(v*gain,0.,1.);
 v=v*v*(3.-2.*v)*.55+v*.45;
 vec3 L0=toLin(c0),L1=toLin(c1),L2=toLin(c2),L3=toLin(c3);
 vec3 c=mix(L0,L1,smoothstep(0.,.42,v));c=mix(c,L2,smoothstep(.3,.74,v));c=mix(c,L3,smoothstep(.72,1.05,v));
 c=pow(c,vec3(1./2.2));
 float r=h21(px+seed*17.13)+h21(px*1.31+seed*5.7+91.)-1.;
 c+=r*(.013+.012*v);
 gl_FragColor=vec4(c,1.);
}`;

export type FieldProps = { t: number; seed: number; lamp: [number, number]; gain?: number; calm?: number; quiet?: [number, number]; ramp: string[] };
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

/** One hue from almost black to its light. `lamp` is where the light sits, in frame widths. Dithered with grain. */
export const Field: React.FC<FieldProps> = ({ t, seed, lamp, gain = 1, calm = 0, quiet = [0.8, 0.3], ramp }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const st = useRef<{ gl: WebGLRenderingContext; u: (n: string) => WebGLUniformLocation | null } | null>(null);
  useLayoutEffect(() => {
    if (!st.current) {
      const gl = ref.current!.getContext("webgl", { preserveDrawingBuffer: true, antialias: false })!;
      const p = gl.createProgram()!;
      for (const [k, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
        const sh = gl.createShader(k)!;
        gl.shaderSource(sh, s);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? "shader");
        gl.attachShader(p, sh);
      }
      gl.linkProgram(p);
      gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.bindAttribLocation(p, 0, "p");
      gl.vertexAttribPointer(gl.getAttribLocation(p, "p"), 2, gl.FLOAT, false, 0, 0);
      st.current = { gl, u: (n) => gl.getUniformLocation(p, n) };
    }
    const { gl, u } = st.current;
    gl.viewport(0, 0, 1080, 1920);
    gl.uniform2f(u("res"), 1080, 1920);
    gl.uniform1f(u("t"), t);
    gl.uniform1f(u("seed"), seed % 97);
    gl.uniform1f(u("gain"), gain);
    gl.uniform1f(u("calm"), calm);
    gl.uniform2f(u("lamp"), lamp[0], lamp[1]);
    gl.uniform2f(u("quiet"), quiet[0], quiet[1]);
    ramp.forEach((c, i) => gl.uniform3fv(u(`c${i}`), rgb(c)));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.finish();
  });
  return <canvas ref={ref} width={1080} height={1920} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} />;
};
