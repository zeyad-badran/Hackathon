// A 3D view over Amman, as if from a drone next to the flag. One unit is about one metre.
// Nothing here is loaded until the scene is close to the screen.
import * as T from "three";
import type { Mood } from "@/lib/amman";

type Look = {
  top: number; mid: number; low: number; cloud: number; haze: number; thick: number;
  sun: [number, number, number]; sunColor: number; power: number; fillTop: number; fillLow: number; fill: number;
  /** Share of lit windows, brightness of all lamps, and stars. */
  lit: number; glow: number; stars: number; back: number;
};
const LOOKS: Record<Mood, Look> = {
  day: { top: 0x2f74c4, mid: 0x7db4e6, low: 0xdcebf2, cloud: 0xffffff, haze: 0xcfe0ea, thick: 0.00042, sun: [-0.86, 0.5, 0.3], sunColor: 0xfff0d8, power: 3.6, fillTop: 0xbfdcff, fillLow: 0xe0cba6, fill: 1.7, lit: 0.02, glow: 0, stars: 0, back: 0.25 },
  dusk: { top: 0x2c2466, mid: 0xb3548f, low: 0xffab5e, cloud: 0xff8d74, haze: 0xd98a78, thick: 0.00062, sun: [0.2, 0.066, -0.98], sunColor: 0xffa25a, power: 3.4, fillTop: 0xa184d6, fillLow: 0xc98263, fill: 1.7, lit: 0.34, glow: 0.8, stars: 0.06, back: 0.8 },
  night: { top: 0x080618, mid: 0x1b1444, low: 0x4a3277, cloud: 0x2d2357, haze: 0x2a1f52, thick: 0.00068, sun: [0.4, 0.55, 0.5], sunColor: 0x93a4ff, power: 0.55, fillTop: 0x5a55b0, fillLow: 0x37265e, fill: 0.75, lit: 0.5, glow: 1.25, stars: 1, back: 0 },
};

/** A fixed random sequence, so the city is the same on every visit. */
function dice(seed: number) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const smooth = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const CITADEL = { x: 44, d: 172 };
const RIDGES = [[0, -44], [110, -62], [200, -63], [620, -1], [780, 3], [1020, -26], [1500, 42], [2000, 22], [2700, 92], [4200, 100]];
/** Height of the ground. d is the distance ahead: a valley first, then the hills that face us. */
function ground(x: number, d: number) {
  let i = 1;
  while (i < RIDGES.length - 1 && RIDGES[i][0] < d) i++;
  const [d0, y0] = RIDGES[i - 1], [d1, y1] = RIDGES[i];
  const roll = smooth(200, 700, d);
  const mound = Math.hypot((x - CITADEL.x) / 1.25, d - CITADEL.d);
  return y0 + (y1 - y0) * smooth(d0, d1, d) + roll * (Math.sin(x * 0.0061 + 1.1) * 13 + Math.sin(x * 0.0137 + d * 0.004) * 7) + 33 * (1 - smooth(20, 62, mound));
}

const curve = (p: [number, number][], up: number) => new T.CatmullRomCurve3(p.map(([x, d]) => new T.Vector3(x, ground(x, d) + up, -d)));
/** Two roads from two sides of the city, and the one they share. */
const ROAD_A: [number, number][] = [[-330, 205], [-220, 222], [-140, 250], [-75, 280], [-30, 302], [0, 322]];
const ROAD_B: [number, number][] = [[350, 230], [240, 262], [140, 284], [80, 298], [34, 306], [0, 322]];
const ROAD_C: [number, number][] = [[0, 322], [-34, 342], [-14, 366], [34, 382], [42, 400], [16, 414]];

function flagTexture() {
  const h = 1024, w = h * 2, c = document.createElement("canvas");
  c.width = w; c.height = h;
  const x = c.getContext("2d")!;
  ["#0b0b0c", "#f7f6f2", "#007a3d"].forEach((color, i) => { x.fillStyle = color; x.fillRect(0, (h / 3) * i, w, h / 3 + 1); });
  x.fillStyle = "#ce1126";
  x.beginPath(); x.moveTo(0, 0); x.lineTo(h, h / 2); x.lineTo(0, h); x.fill();
  x.fillStyle = "#fff";
  x.beginPath();
  for (let i = 0; i < 14; i++) { const r = (h / 14) * (i % 2 ? 0.45 : 1), a = (i * Math.PI) / 7 - Math.PI / 2; x.lineTo(h * 0.309 + r * Math.cos(a), h / 2 + r * Math.sin(a)); }
  x.fill();
  // Woven threads, seams between the stripes and a stitched edge.
  for (let i = 0; i < w; i += 4) { x.fillStyle = `rgb(${i % 8 ? "255 255 255" : "0 0 0"} / 0.045)`; x.fillRect(i, 0, 2, h); }
  for (let i = 0; i < h; i += 4) { x.fillStyle = `rgb(${i % 8 ? "255 255 255" : "0 0 0"} / 0.045)`; x.fillRect(0, i, w, 2); }
  x.strokeStyle = "rgb(0 0 0 / 0.22)"; x.lineWidth = 3;
  for (const y of [h / 3, (h * 2) / 3]) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }
  x.strokeRect(16, 16, w - 32, h - 32);
  x.fillStyle = "rgb(255 255 255 / 0.75)"; x.fillRect(0, 0, 14, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

/** The flag as cloth: points joined by threads, pushed by wind and pulled by gravity. */
class Cloth {
  static W = 20; static H = 10; static NX = 48; static NY = 24;
  geo = new T.PlaneGeometry(Cloth.W, Cloth.H, Cloth.NX, Cloth.NY).translate(Cloth.W / 2, 0, 0);
  private p = this.geo.attributes.position.array as Float32Array;
  private old = this.p.slice();
  private acc = new Float32Array(this.p.length);
  private links: Int32Array; private rest: Float32Array;
  private t = 0;
  constructor() {
    const at = (i: number, j: number) => j * (Cloth.NX + 1) + i, l: number[] = [];
    for (let j = 0; j <= Cloth.NY; j++) for (let i = 0; i <= Cloth.NX; i++) {
      if (i < Cloth.NX) l.push(at(i, j), at(i + 1, j));
      if (j < Cloth.NY) l.push(at(i, j), at(i, j + 1));
      if (i < Cloth.NX && j < Cloth.NY) l.push(at(i, j), at(i + 1, j + 1), at(i + 1, j), at(i, j + 1));
      if (i < Cloth.NX - 1) l.push(at(i, j), at(i + 2, j));
      if (j < Cloth.NY - 1) l.push(at(i, j), at(i, j + 2));
    }
    this.links = Int32Array.from(l);
    this.rest = Float32Array.from({ length: l.length / 2 }, (_, k) => this.gap(l[k * 2], l[k * 2 + 1]));
  }
  private gap(a: number, b: number) { const p = this.p; return Math.hypot(p[a * 3] - p[b * 3], p[a * 3 + 1] - p[b * 3 + 1], p[a * 3 + 2] - p[b * 3 + 2]); }
  step(wind: number) {
    const { p, old, acc, links, rest } = this, dt = 1 / 60, n = Cloth.NX + 1;
    this.t += dt;
    const t = this.t, breath = 1 + 0.16 * Math.sin(t * 0.7) + 0.1 * Math.sin(t * 1.9 + 2);
    for (let j = 0; j <= Cloth.NY; j++) for (let i = 1; i <= Cloth.NX; i++) {
      const k = j * n + i, a = k * 3;
      const l = (k - 1) * 3, r = (i < Cloth.NX ? k + 1 : k) * 3, u = (j ? k - n : k) * 3, d = (j < Cloth.NY ? k + n : k) * 3;
      const ax = p[r] - p[l], ay = p[r + 1] - p[l + 1], az = p[r + 2] - p[l + 2], bx = p[d] - p[u], by = p[d + 1] - p[u + 1], bz = p[d + 2] - p[u + 2];
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
      const len = Math.hypot(nx, ny, nz) || 1; nx /= len; ny /= len; nz /= len;
      const x = p[a], y = p[a + 1], w = wind * breath;
      const swirl = Math.sin(x * 0.72 - t * wind * 0.34 + y * 0.26) + 0.55 * Math.sin(x * 1.15 - t * wind * 0.52 + y * 0.5 + 1.3) + 0.3 * Math.sin(y * 0.9 + t * 2.3 + x * 0.2);
      const rx = w - (p[a] - old[a]) / dt, ry = 0.06 * w * Math.sin(t * 1.3 + x * 0.3) - (p[a + 1] - old[a + 1]) / dt, rz = w * 0.85 * swirl - (p[a + 2] - old[a + 2]) / dt;
      const push = (nx * rx + ny * ry + nz * rz) * 2.6;
      acc[a] = nx * push + rx * 0.62; acc[a + 1] = ny * push + ry * 0.62 - 3.4; acc[a + 2] = nz * push + rz * 0.3;
    }
    for (let k = 0; k < p.length / 3; k++) {
      if (k % n === 0) continue;
      for (let c = k * 3; c < k * 3 + 3; c++) { const v = (p[c] - old[c]) * 0.994; old[c] = p[c]; p[c] += v + acc[c] * dt * dt; }
    }
    for (let pass = 0; pass < 7; pass++) for (let q = 0; q < rest.length; q++) {
      const a = links[q * 2], b = links[q * 2 + 1], a3 = a * 3, b3 = b * 3;
      const dx = p[b3] - p[a3], dy = p[b3 + 1] - p[a3 + 1], dz = p[b3 + 2] - p[a3 + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
      const fixA = a % n === 0, fixB = b % n === 0;
      if (fixA && fixB) continue;
      const off = (d - rest[q]) / d, ka = fixA ? 0 : fixB ? 1 : 0.5, kb = fixB ? 0 : fixA ? 1 : 0.5;
      p[a3] += dx * off * ka; p[a3 + 1] += dy * off * ka; p[a3 + 2] += dz * off * ka;
      p[b3] -= dx * off * kb; p[b3 + 1] -= dy * off * kb; p[b3 + 2] -= dz * off * kb;
    }
  }
  show() { this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals(); }
}

const NOISE = `float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.03+17.;a*=.5;}return v;}`;

export type AmmanScene = { mood: (m: Mood, now?: boolean) => void; gust: () => void; lean: (x: number) => void; size: () => void; run: (on: boolean) => void; dispose: () => void };

export function createAmman(canvas: HTMLCanvasElement, first: Mood, still: boolean): AmmanScene {
  const gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  gl.toneMapping = T.NeutralToneMapping;
  gl.shadowMap.enabled = true;
  gl.shadowMap.autoUpdate = false;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(38, 2, 1, 9000);
  const fog = new T.FogExp2(0xffffff, 0.0005);
  scene.fog = fog;
  const trash: { dispose: () => void }[] = [];
  const keep = <X extends { dispose: () => void }>(x: X) => { trash.push(x); return x; };
  const roll = dice(26);
  const time = { value: 0 }, lit = { value: 0 }, glow = { value: 0 };

  // Sky, sun, moon, stars and clouds.
  const raw = () => ({ value: new T.Color() });
  const sky = { top: raw(), mid: raw(), low: raw(), cloud: raw(), sunC: raw(), sun: { value: new T.Vector3() }, stars: { value: 0 }, time };
  const dome = new T.Mesh(keep(new T.SphereGeometry(6000, 32, 24)), keep(new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: sky,
    vertexShader: "varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec3 v;uniform vec3 top,mid,low,cloud,sunC,sun;uniform float stars,time;${NOISE}
void main(){vec3 d=normalize(v);float y=max(d.y,0.);
vec3 c=mix(low,mid,smoothstep(0.,.17,y));c=mix(c,top,smoothstep(.1,.5,y));
float s=max(dot(d,normalize(sun)),0.);float day=1.-stars;
c+=sunC*(pow(s,9.)*.26+pow(s,90.)*.4)*day*step(sun.z,0.);c=mix(c,vec3(1.,.95,.82),smoothstep(.99935,.9996,s)*day);
vec2 q=d.xz/(d.y+.16);float f=fbm(q*1.25+vec2(time*.012,0.));float m=smoothstep(.5,.82,f)*smoothstep(.015,.2,y);
c=mix(c,mix(cloud,cloud*.72+low*.28,smoothstep(.55,.85,f)),m*.72);
vec2 g=vec2(atan(d.x,-d.z)*95.,d.y*95.);vec2 id=floor(g);float h=hash(id);vec2 o=fract(g)-.5-(vec2(hash(id+7.),hash(id+13.))-.5)*.6;
c+=stars*step(.86,h)*smoothstep(.09,.0,length(o))*(.5+.5*sin(time*(1.+h*3.)+h*40.))*smoothstep(.03,.2,y)*(1.-m);
vec3 md=normalize(vec3(.47,.245,-.85));float a=distance(d,md);float disc=smoothstep(.0182,.017,a)*smoothstep(.0155,.0185,distance(d,normalize(md+vec3(.0085,.0045,0.))));
c+=stars*(disc*vec3(1.,.95,.82)+exp(-a*26.)*.16);
gl_FragColor=vec4(c+(hash(gl_FragCoord.xy)-.5)/200.,1.);}`,
  })));
  dome.renderOrder = -1;
  scene.add(dome);

  const sun = new T.DirectionalLight(0xffffff, 3), fill = new T.HemisphereLight(0xffffff, 0xffffff, 1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -430, right: 430, top: 330, bottom: -330, near: 100, far: 2200 });
  sun.shadow.bias = -0.0012; sun.shadow.normalBias = 0.8;
  sun.target.position.set(0, -30, -430);
  scene.add(sun, sun.target, fill);

  // Ground.
  const land = keep(new T.PlaneGeometry(7000, 4300, 220, 190).rotateX(-Math.PI / 2).translate(0, 0, -2080));
  const lp = land.attributes.position;
  for (let i = 0; i < lp.count; i++) lp.setY(i, ground(lp.getX(i), -lp.getZ(i)));
  land.computeVertexNormals();
  const soil = keep(new T.MeshStandardMaterial({ color: 0xc4b28f, roughness: 1 }));
  soil.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vG;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvG=position.xz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec2 vG;${NOISE}`).replace("#include <color_fragment>", "#include <color_fragment>\nfloat gr=fbm(vG*.09),fi=noise(vG*1.7);diffuseColor.rgb*=.66+.5*gr+.16*fi;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.32,.16),smoothstep(.52,.68,fbm(vG*.045+9.))*.65);");
  };
  const earth = new T.Mesh(land, soil);
  earth.receiveShadow = true;
  scene.add(earth);

  // Roads: houses keep away from them.
  const roads = [ROAD_A, ROAD_B, ROAD_C, [[-420, 520], [-200, 480], [16, 414]], [[16, 414], [220, 540], [430, 600]]] as [number, number][][];
  const lanes = roads.map((r) => curve(r, 1.4));
  const dots = lanes.flatMap((l) => l.getSpacedPoints(60));
  const onRoad = (x: number, d: number, r: number) => dots.some((p) => Math.abs(p.x - x) < r && Math.abs(-p.z - d) < r);

  // Houses: one box shape drawn thousands of times, with windows painted by the shader.
  type House = { x: number; y: number; d: number; w: number; h: number; l: number; a: number; c: number };
  const houses: House[] = [], tanks: House[] = [], trees: House[] = [];
  const STONE = [0xf3e9d5, 0xe6d8bd, 0xf8f2e6, 0xd9c9ab, 0xeee0c8, 0xe2d2be, 0xf1e6d4];
  for (let d = 96; d < 3100; d += 14 + d * 0.0145) {
    const s = 14 + d * 0.0145, wide = d * 0.95 + 60;
    for (let x = -wide; x < wide; x += s) {
      const hx = x + (roll() - 0.5) * s * 0.5, hd = d + (roll() - 0.5) * s * 0.5;
      const temple = Math.hypot((hx - CITADEL.x) / 1.15, hd - CITADEL.d + 6) < 44 || (Math.abs(hx - CITADEL.x * 0.75) < 34 && hd < CITADEL.d);
      const mosque = Math.hypot(hx + 92, hd - 338) < 34;
      if (onRoad(hx, hd, 9 + s * 0.2) || mosque) continue;
      const y = ground(hx, hd);
      if (temple || roll() < 0.09) { if (!temple || roll() < 0.25) trees.push({ x: hx, y, d: hd, w: 3 + roll() * 3, h: 5 + roll() * 7, l: 0, a: roll() * 6, c: roll() }); continue; }
      const w = s * (0.6 + roll() * 0.34), l = s * (0.55 + roll() * 0.3), h = (8 + roll() * roll() * 15) * (1 + d * 0.00022);
      const a = Math.sin(hx * 0.008 + hd * 0.006) * 0.5 + (roll() - 0.5) * 0.16;
      houses.push({ x: hx, y: y - 5, d: hd, w, h: h + 5, l, a, c: STONE[Math.floor(roll() * STONE.length)] });
      if (d < 900 && roll() < 0.55) houses.push({ x: hx + (roll() - 0.5) * w * 0.4, y: y + h, d: hd + l * 0.15, w: w * 0.32, h: 3, l: l * 0.32, a, c: STONE[2] });
      if (d < 620) for (let k = 0; k < 2; k++) if (roll() < 0.7) tanks.push({ x: hx + (roll() - 0.5) * w * 0.7, y: y + h, d: hd + (roll() - 0.5) * l * 0.6, w: 0.75, h: 1.7, l: 0, a: 0, c: roll() < 0.75 ? 0xf4f4f2 : 0x3b3b40 });
    }
  }
  for (const [x, d, w, h] of [[250, 1440, 32, 170], [306, 1460, 32, 158], [-400, 1490, 36, 180]]) houses.push({ x, y: ground(x, d) - 6, d, w, h, l: w * 0.8, a: 0.2, c: 0x9fb2c4 });

  const box = keep(new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0));
  box.setAttribute("seed", new T.InstancedBufferAttribute(Float32Array.from(houses, () => roll()), 1));
  const wall = keep(new T.MeshStandardMaterial({ roughness: 0.92 }));
  wall.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uLit: lit, uGlow: glow });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float seed;varying vec3 vP,vS,vO;varying float vR;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvS=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vP=position*vS;vO=normal;vR=seed;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vP,vS,vO;varying float vR;uniform float uLit,uGlow;vec3 lamp;${NOISE}`)
      .replace("#include <color_fragment>", `#include <color_fragment>
float up=step(.5,abs(vO.y));float along=abs(vO.x)>.5?vP.z:vP.x;float side=abs(vO.x)>.5?3.:7.;float r1=hash(vec2(vR*91.,side)),r2=hash(vec2(vR*57.,side+2.));
float cw=2.9+r1*2.6;vec2 g=vec2(along/cw+40.5,vP.y/3.3);vec2 id=floor(g),f=fract(g);
float px=max(fwidth(along)/cw,fwidth(vP.y)/3.3),e=clamp(px*.7,.015,.4),near=1.-smoothstep(.3,.8,px);
float hw=mix(.12,.24,r2),lo=mix(.3,.4,r1);float has=step(.2+.25*r1,hash(id*1.31+vR*19.));
float win=smoothstep(.5-hw-e,.5-hw+e,f.x)*(1.-smoothstep(.5+hw-e,.5+hw+e,f.x))*smoothstep(lo-e,lo+e,f.y)*(1.-smoothstep(.76-e,.76+e,f.y))*has;
win=mix(.1,win,near)*(1.-up);float r=hash(id+vR*97.);float on=mix(uLit,step(r,uLit),near);
diffuseColor.rgb*=mix(1.,.9+.1*step(.07,f.y),near*(1.-up))*(.93+.09*noise(vec2(along*.35,vP.y*.5)+vR*70.));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.1,.13,.18),win*.82);
diffuseColor.rgb*=mix(1.,mix(.5,1.,smoothstep(3.,13.,vP.y)),1.-up);
diffuseColor.rgb*=mix(1.,.84+.1*noise(vP.xz*.8+vR*30.),up);
lamp=mix(vec3(1.,.6,.26),mix(vec3(.75,.88,1.),vec3(1.,.8,.5),step(.4,hash(id+vR*31.))),step(.62,hash(id*1.7+vR*53.)))*win*on*uGlow*(.8+r*1.2/max(uLit,.05)*.6);`)
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance+=lamp;");
  };
  const mat = new T.Matrix4(), q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), pos = new T.Vector3(), size = new T.Vector3(), tint = new T.Color();
  const plant = (list: House[], geo: T.BufferGeometry, material: T.Material, color: (h: House) => T.Color, shape: (h: House) => [number, number, number]) => {
    const m = keep(new T.InstancedMesh(geo, material, list.length));
    list.forEach((h, i) => { m.setMatrixAt(i, mat.compose(pos.set(h.x, h.y, -h.d), q.setFromAxisAngle(UP, h.a), size.set(...shape(h)))); m.setColorAt(i, color(h)); });
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
    scene.add(m);
  };
  plant(houses, box, wall, (h) => tint.set(h.c).offsetHSL(0, 0, (roll() - 0.5) * 0.06), (h) => [h.w, h.h, h.l]);
  plant(tanks, keep(new T.CylinderGeometry(1, 1, 1, 10).translate(0, 0.5, 0)), keep(new T.MeshStandardMaterial({ roughness: 0.6 })), (h) => tint.set(h.c), (h) => [h.w, h.h, h.w]);
  plant(trees, keep(new T.LatheGeometry([[0.02, 0], [0.34, 0.08], [0.5, 0.3], [0.42, 0.55], [0.22, 0.82], [0, 1]].map(([a, b]) => new T.Vector2(a, b)), 9)), keep(new T.MeshStandardMaterial({ roughness: 1, flatShading: true })), (h) => tint.set(0x5d7a4a).offsetHSL(h.c * 0.05, 0, (h.c - 0.5) * 0.08), (h) => [h.w, h.h, h.w]);

  // The Temple of Hercules on the Citadel, and the mosque with the blue dome.
  const stone = keep(new T.MeshStandardMaterial({ color: 0xe9d7b4, roughness: 0.85, emissive: 0xff9a4a, emissiveIntensity: 0 }));
  const put = (geo: T.BufferGeometry, m: T.Material, x: number, y: number, z: number, turn = 0) => { const o = new T.Mesh(keep(geo), m); o.position.set(x, y, z); o.rotation.y = turn; o.castShadow = o.receiveShadow = true; scene.add(o); return o; };
  const cy = ground(CITADEL.x, CITADEL.d), cz = -CITADEL.d;
  put(new T.BoxGeometry(34, 2.4, 15), stone, CITADEL.x, cy + 0.6, cz, -0.12);
  const column = (x: number, h: number) => {
    const shaft = new T.CylinderGeometry(0.92, 1.12, h, 40), sp = shaft.attributes.position;
    for (let i = 0; i < sp.count; i++) { const a = Math.atan2(sp.getZ(i), sp.getX(i)), k = 1 - 0.07 * (0.5 + 0.5 * Math.cos(a * 20)); sp.setX(i, sp.getX(i) * k); sp.setZ(i, sp.getZ(i) * k); }
    shaft.computeVertexNormals();
    put(shaft, stone, x, cy + 1.8 + h / 2, cz);
    put(new T.CylinderGeometry(1.45, 1.4, 0.8, 20), stone, x, cy + 2.2, cz);
    put(new T.CylinderGeometry(1.75, 0.95, 1.7, 8), stone, x, cy + 1.8 + h + 0.6, cz);
  };
  column(CITADEL.x - 7, 15); column(CITADEL.x - 1.5, 15); column(CITADEL.x + 6, 7.5);
  put(new T.BoxGeometry(9.4, 1.9, 2.7), stone, CITADEL.x - 4.2, cy + 19.2, cz);
  put(new T.BoxGeometry(3, 1.6, 2.2), stone, CITADEL.x + 11, cy + 2.6, cz + 2, 0.5);

  const uplit = (m: T.MeshStandardMaterial) => {
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float vH;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvH=uv.y;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vH;").replace("#include <emissivemap_fragment>", "totalEmissiveRadiance*=diffuseColor.rgb*(.18+1.5*pow(1.-vH,2.))*(.35+.65*max(normal.z,0.));");
    };
  };
  uplit(stone);
  const white = keep(new T.MeshStandardMaterial({ color: 0xf0e8d8, roughness: 0.8, emissive: 0xffe2ae, emissiveIntensity: 0 }));
  uplit(white);
  const blue = keep(new T.MeshStandardMaterial({ color: 0x2a78b8, roughness: 0.35, metalness: 0.1, emissive: 0x2a78b8, emissiveIntensity: 0 }));
  const lamps: { p: T.Vector3; c: number; s: number }[] = [];
  const minaret = (x: number, d: number, h: number) => {
    const y = ground(x, d);
    put(new T.CylinderGeometry(1.5, 1.9, h, 8), white, x, y + h / 2, -d);
    put(new T.CylinderGeometry(2.7, 1.7, 1.6, 8), white, x, y + h * 0.78, -d);
    put(new T.ConeGeometry(1.7, 5, 8), white, x, y + h + 2.5, -d);
    lamps.push({ p: new T.Vector3(x, y + h * 0.82, -d + 3), c: 0x4dff9a, s: 15 });
  };
  const my = ground(-92, 338);
  put(new T.CylinderGeometry(17, 17, 13, 8), white, -92, my + 5, -338, 0.4);
  put(new T.CylinderGeometry(13.4, 13.4, 3, 32), white, -92, my + 13, -338);
  put(new T.SphereGeometry(13.6, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), blue, -92, my + 14, -338).scale.y = 0.92;
  minaret(-116, 334, 40); minaret(-68, 334, 40); minaret(120, 470, 42); minaret(-210, 560, 44); minaret(38, 780, 52); minaret(260, 640, 46);

  // Lamps and cars: soft dots of light.
  const dotShader = (move: boolean) => keep(new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { glow, time, scale: { value: 1 } },
    vertexShader: `attribute vec3 tone;attribute float big;varying vec3 vC;uniform float scale;void main(){vC=tone;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(big*scale/-m.z,1.5,70.);gl_Position=projectionMatrix*m;}`,
    fragmentShader: `varying vec3 vC;uniform float glow;void main(){float r=length(gl_PointCoord-.5)*2.;float a=pow(max(1.-r,0.),2.2)+smoothstep(.28,.0,r);gl_FragColor=vec4(vC*a*min(glow,1.)*${move ? "1." : ".62"},1.);}`,
  }));
  const pointsOf = (list: { p: T.Vector3; c: number; s: number }[], m: T.ShaderMaterial) => {
    const g = keep(new T.BufferGeometry());
    g.setAttribute("position", new T.BufferAttribute(Float32Array.from(list.flatMap((l) => l.p.toArray())), 3));
    g.setAttribute("tone", new T.BufferAttribute(Float32Array.from(list.flatMap((l) => tint.setHex(l.c, T.LinearSRGBColorSpace).toArray())), 3));
    g.setAttribute("big", new T.BufferAttribute(Float32Array.from(list, (l) => l.s), 1));
    const o = new T.Points(g, m); o.frustumCulled = false; scene.add(o);
    return g;
  };
  houses.forEach((h, i) => { if (i % 7 === 0 && h.d > 140) lamps.push({ p: new T.Vector3(h.x + h.w * 0.6, h.y + 13, -h.d + h.l * 0.7), c: roll() < 0.8 ? 0xffa24d : 0xdfe8ff, s: 7 + h.d * 0.008 }); });
  const lampMat = dotShader(false), carMat = dotShader(true);
  pointsOf(lamps, lampMat);
  const cars = Array.from({ length: 150 }, (_, i) => ({ lane: i % lanes.length, at: roll(), v: (0.018 + roll() * 0.012) * (i % 2 ? 1 : -1), p: new T.Vector3(), c: i % 2 ? 0xff3a2e : 0xfff0cf, s: 6.5 }));
  const carGeo = pointsOf(cars, carMat);
  const laneCache = lanes.map((l) => l.getSpacedPoints(300));

  // Two lights that become one road.
  const trail = (p: T.Curve<T.Vector3>, a: number, b: number, from: number, to: number, r: number, soft: number) => {
    const m = keep(new T.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { time, a: { value: new T.Color().setHex(a, T.LinearSRGBColorSpace) }, b: { value: new T.Color().setHex(b, T.LinearSRGBColorSpace) } },
      vertexShader: "varying vec2 u;varying vec3 n,e;void main(){u=uv;vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-m.xyz);gl_Position=projectionMatrix*m;}",
      fragmentShader: `varying vec2 u;varying vec3 n,e;uniform float time;uniform vec3 a,b;void main(){float t=mod(time,11.);float head=clamp((t-${from.toFixed(1)})/${(to - from).toFixed(1)},0.,1.);
float shown=smoothstep(0.,.02,head-u.x)*step(.0001,head)*(1.-smoothstep(9.2,10.8,t));float tip=exp(-max(head-u.x,0.)*14.)*step(head,.999);
float wave=.5+.5*sin(u.x*26.-time*5.);vec3 c=mix(a,b,smoothstep(.45,.55,.5+.5*sin(u.y*6.2832)));float face=pow(max(dot(normalize(n),normalize(e)),0.),${soft ? "2.5" : ".6"});
gl_FragColor=vec4(mix(c,vec3(1.),tip*.6+wave*.12),shown*${soft ? "face*.34" : "(.78+.22*wave)"});}`,
    }));
    const o = new T.Mesh(keep(new T.TubeGeometry(p, 160, r, 8)), m); o.frustumCulled = false; o.renderOrder = 3; scene.add(o);
  };
  const LIME = 0xc6f135, VIOLET = 0xa98bff;
  for (const [r, soft] of [[1.15, 0], [4.6, 1]]) {
    trail(curve(ROAD_A, 19), LIME, LIME, 0.4, 4, r, soft); trail(curve(ROAD_B, 19), VIOLET, VIOLET, 0.4, 4, r, soft); trail(curve(ROAD_C, 19), LIME, VIOLET, 4, 7.2, r * 1.5, soft);
  }

  // A pin, like the one in the logo, where the shared road ends.
  const pin = new T.Group(), lime = keep(new T.MeshStandardMaterial({ color: LIME, roughness: 0.35, emissive: LIME, emissiveIntensity: 0.62 }));
  const drop = new T.Mesh(keep(new T.LatheGeometry([[0, 0], [1.3, 2.6], [3.4, 6.4], [5, 9.8], [5.6, 12.8], [5, 15.6], [3.2, 17.7], [0, 18.6]].map(([a, b]) => new T.Vector2(a, b)), 32)), lime);
  const eye = new T.Mesh(keep(new T.CylinderGeometry(2.4, 2.4, 1, 28).rotateX(Math.PI / 2)), keep(new T.MeshBasicMaterial({ color: 0x231942 })));
  eye.position.set(0, 12.7, 5.3); pin.add(drop, eye);
  const END = curve(ROAD_C, 19).getPoint(1); pin.position.copy(END);
  scene.add(pin);
  const ring = new T.Mesh(keep(new T.RingGeometry(0.82, 1, 48).rotateX(-Math.PI / 2)), keep(new T.MeshBasicMaterial({ color: LIME, transparent: true, depthWrite: false })));
  ring.position.copy(END); scene.add(ring);

  // Pigeons, which people in Amman keep on their roofs and fly in circles.
  const FLOCK = 34, wing = keep(new T.InstancedBufferGeometry());
  wing.setAttribute("position", new T.BufferAttribute(new Float32Array([0, 0, -0.5, 0, 0, 0.45, -1.25, 0, 0.12, 0, 0, 0.45, 0, 0, -0.5, 1.25, 0, 0.12]), 3));
  wing.setAttribute("seed", new T.InstancedBufferAttribute(Float32Array.from({ length: FLOCK * 3 }, () => roll()), 3));
  wing.instanceCount = FLOCK;
  const scare = { value: 0 }, birdTone = { value: new T.Color(0xffffff) }, birdShow = { value: 1 };
  const birds = new T.Mesh(wing, keep(new T.ShaderMaterial({
    side: T.DoubleSide, transparent: true, uniforms: { time, scare, tone: birdTone, show: birdShow },
    vertexShader: `attribute vec3 seed;uniform float time,scare;varying float s;void main(){float a=time*.42+seed.x*1.5;float r=30.+seed.y*13.+scare*16.;
vec3 c=vec3(cos(a)*r*1.15+30.,3.+sin(a*2.+seed.z)*3.+seed.z*9.+scare*7.,sin(a)*r-120.);vec3 fw=normalize(vec3(-sin(a)*1.35,0.,cos(a))),rt=normalize(cross(fw,vec3(0.,1.,0.)));
float fl=sin(time*(11.+seed.y*4.)+seed.x*40.);vec3 p=c+rt*position.x*1.15+fw*(-position.z)*1.7+vec3(0.,1.,0.)*abs(position.x)*fl*.95;s=.75+.25*fl*sign(position.x);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: "varying float s;uniform vec3 tone;uniform float show;void main(){gl_FragColor=vec4(tone*s,show);}",
  })));
  birds.frustumCulled = false;
  scene.add(birds);

  // The pole and the flag.
  const metal = keep(new T.MeshStandardMaterial({ color: 0xf2f3f5, roughness: 0.32, metalness: 0.55 }));
  const gold = keep(new T.MeshStandardMaterial({ color: 0xe2b344, roughness: 0.25, metalness: 0.9, emissive: 0x6b4a10, emissiveIntensity: 0.5 }));
  const TOP = 12.6;
  const pole = new T.Mesh(keep(new T.CylinderGeometry(0.2, 0.62, 80, 24)), metal); pole.position.set(0, TOP - 40, 0);
  const ball = new T.Mesh(keep(new T.SphereGeometry(0.42, 24, 16)), gold); ball.position.set(0, TOP + 0.3, 0);
  const rope = new T.Mesh(keep(new T.CylinderGeometry(0.025, 0.025, 60, 6)), metal); rope.position.set(0.36, TOP - 30, 0.25);
  const cloth = new Cloth();
  trash.push(cloth.geo);
  const back = { value: new T.Color() }, toSun = { value: new T.Vector3() };
  const fabric = keep(new T.MeshStandardMaterial({ map: keep(flagTexture()), side: T.DoubleSide, roughness: 0.72 }));
  // Sunlight shines through the cloth when the sun is behind it.
  fabric.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { back, toSun });
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 back,toSun;").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*back*(.25+.75*max(dot(-normal,toSun),0.));");
  };
  const flag = new T.Mesh(cloth.geo, fabric); flag.position.set(0.32, TOP - 5.4, 0); flag.frustumCulled = false;
  const mast = new T.Group(); mast.add(pole, ball, rope, flag); mast.position.x = -10; scene.add(mast);
  // Floodlights keep the flag bright at night, as at the real one.
  const flood = new T.SpotLight(0xfff2dc, 0, 90, 0.7, 0.6, 1.2); flood.position.set(-6, -14, 26); flood.target = flag; scene.add(flood);

  // The light of the day, moving smoothly between looks.
  const COLORS = ["top", "mid", "low", "cloud"] as const, NUMS = ["thick", "power", "fill", "lit", "glow", "stars", "back"] as const, LIGHTS = ["haze", "sunColor", "fillTop", "fillLow"] as const;
  type Now = Record<(typeof COLORS)[number] | (typeof LIGHTS)[number], T.Color> & Record<(typeof NUMS)[number], number> & { sun: T.Vector3 };
  const read = (m: Mood) => {
    const l = LOOKS[m], n = { sun: new T.Vector3(...l.sun).normalize() } as Now;
    COLORS.forEach((k) => { n[k] = new T.Color().setHex(l[k], T.LinearSRGBColorSpace); }); LIGHTS.forEach((k) => { n[k] = new T.Color(l[k]); }); NUMS.forEach((k) => { n[k] = l[k]; });
    return n;
  };
  let goal = read(first);
  const now = read(first);
  const paint = () => {
    sky.top.value.copy(now.top); sky.mid.value.copy(now.mid); sky.low.value.copy(now.low); sky.cloud.value.copy(now.cloud);
    sky.sunC.value.copy(now.sunColor).convertLinearToSRGB(); sky.sun.value.copy(now.sun); sky.stars.value = now.stars;
    fog.color.copy(now.haze); fog.density = now.thick;
    sun.color.copy(now.sunColor); sun.intensity = now.power; sun.position.copy(sun.target.position).addScaledVector(pos.set(now.sun.x, Math.max(now.sun.y, 0.17), now.sun.z), 1100);
    fill.color.copy(now.fillTop); fill.groundColor.copy(now.fillLow); fill.intensity = now.fill;
    lit.value = now.lit; glow.value = now.glow;
    back.value.copy(now.sunColor).lerp(tint.set(0xffffff), 0.6).multiplyScalar(now.back);
    const night = now.stars;
    flood.intensity = night * 260; stone.emissiveIntensity = now.glow * 0.95; white.emissiveIntensity = now.glow * 0.7; blue.emissiveIntensity = night * 0.22;
    birdTone.value.setRGB(1, 0.97, 0.93).multiplyScalar(1 - 0.72 * smooth(0, 0.8, now.glow)); birdShow.value = 1 - night;
    birds.visible = night < 0.95;
    gl.shadowMap.needsUpdate = true;
  };
  const drift = (k: number) => {
    let far = now.sun.distanceTo(goal.sun);
    [...COLORS, ...LIGHTS].forEach((c) => { now[c].lerp(goal[c], k); });
    NUMS.forEach((n) => { far += Math.abs(goal[n] - now[n]) * 0.1; now[n] += (goal[n] - now[n]) * k; });
    now.sun.lerp(goal.sun, k).normalize();
    return far;
  };

  let quality = 1, gust = 0, lean = 0, leanNow = 0, distance = 31, raise = 1.5, running = false, id = 0, last = 0, bank = 0, changing = false;
  const draw = (dt: number) => {
    time.value += dt;
    gust *= Math.exp(-dt / 1.5); scare.value += (gust - scare.value) * Math.min(1, dt * 3);
    bank = Math.min(bank + dt, 0.05);
    let moved = false;
    while (bank >= 1 / 60) { cloth.step(11.5 + gust * 11); bank -= 1 / 60; moved = true; }
    if (moved || still) cloth.show();
    if (changing) { const far = drift(1 - Math.exp(-dt * 2.4)); if (far < 0.004) { drift(1); changing = false; } paint(); }
    leanNow += (lean - leanNow) * Math.min(1, dt * 2.5);
    const t = time.value;
    camera.position.set(leanNow * 5 + Math.sin(t * 0.13) * 1.3, raise - 0.6 + Math.sin(t * 0.19) * 0.45, distance);
    camera.lookAt(leanNow * -1.5, raise, 0);
    camera.updateMatrixWorld();
    toSun.value.copy(now.sun).transformDirection(camera.matrixWorldInverse);
    if (now.glow > 0.02) {
      const a = carGeo.attributes.position as T.BufferAttribute;
      cars.forEach((c, i) => { c.at = (c.at + c.v * dt + 1) % 1; const l = laneCache[c.lane], f = c.at * 299, k = Math.floor(f); pos.lerpVectors(l[k], l[k + 1], f - k); a.setXYZ(i, pos.x + (c.v > 0 ? 1.6 : -1.6), pos.y, pos.z); });
      a.needsUpdate = true;
    }
    // The pin hops when the two lights arrive.
    const since = (t % 11) - 7.2, hop = since > 0 && since < 1.6 ? Math.abs(Math.sin(since * 3.93)) * (1 - since / 1.6) * 7 : 0;
    pin.position.y = END.y + 1 + hop;
    const wave = Math.max(0, since) / 2;
    ring.scale.setScalar(4 + Math.min(wave, 1) * 26); (ring.material as T.MeshBasicMaterial).opacity = since > 0 ? Math.max(0, 1 - wave) : 0;
    gl.render(scene, camera);
  };
  let frames = 0, spent = 0, slow = 0;
  const loop = (ms: number) => {
    id = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (ms - last) / 1000); last = ms;
    draw(dt);
    // A slow device draws fewer pixels instead of dropping frames.
    spent += dt;
    if (++frames === 50) { slow = spent / 50 > 0.026 ? slow + 1 : 0; if (slow === 3 && quality > 0.6) { quality *= 0.85; fit(); slow = 0; } frames = 0; spent = 0; }
  };
  const fit = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    // Large windows share a fixed number of pixels, so the motion stays smooth.
    gl.setPixelRatio(quality * Math.min(devicePixelRatio, 1.75, Math.sqrt(1.3e6 / (w * h))));
    gl.setSize(w, h, false);
    camera.aspect = w / h;
    // The flag fills most of a phone. On wider screens it takes a third of the height, so the pin below stays visible.
    const across = Math.max(25.5, camera.aspect * 32);
    distance = across / (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect);
    raise = TOP + 2.2 - distance * Math.tan((camera.fov * Math.PI) / 360);
    camera.updateProjectionMatrix();
    lampMat.uniforms.scale.value = carMat.uniforms.scale.value = gl.domElement.height * 0.9;
    if (!running) draw(0);
  };
  for (let i = 0; i < 260; i++) cloth.step(11.5);
  if (still) time.value = 8;
  cloth.show(); paint(); fit();

  return {
    mood: (m, quick) => { goal = read(m); if (quick || still) { drift(1); paint(); if (!running) draw(0); } else changing = true; },
    gust: () => { gust = 1; },
    lean: (x) => { lean = x; },
    size: fit,
    run: (on) => { if (still || on === running) return; running = on; if (on) { last = performance.now(); id = requestAnimationFrame(loop); } else cancelAnimationFrame(id); },
    dispose: () => { cancelAnimationFrame(id); trash.forEach((x) => x.dispose()); sun.shadow.map?.dispose(); gl.dispose(); },
  };
}
