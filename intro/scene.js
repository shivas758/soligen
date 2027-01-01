// Soligen intro film: the 3D scene.
// Everything on screen is worked out from one number, the time in seconds, so the
// film can be paused, skipped through or replayed from any point.
// Units are metres. +x is east, +z is south (the street side), y is up.
import * as T from './vendor/three.js';

export const END = 52;

const V = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const ramp = (t, a, b) => clamp((t - a) / (b - a));
const ease = (n) => n * n * (3 - 2 * n);
const out = (n) => 1 - Math.pow(1 - n, 3);
const between = (t, a, b, fade = 0.6) => ease(ramp(t, a, a + fade)) * (1 - ease(ramp(t, b - fade, b)));

// Small repeatable random numbers, so the town looks the same on every visit
let seed = 7;
const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); };

// Smooth curve through keyframes without overshoot. keys: [time, v1, v2, ...]
function track(keys) {
  const n = keys.length, dims = keys[0].length - 1, m = [];
  for (let k = 0; k < dims; k++) {
    const d = [], s = [];
    for (let i = 0; i < n - 1; i++) d.push((keys[i + 1][k + 1] - keys[i][k + 1]) / (keys[i + 1][0] - keys[i][0]));
    for (let i = 0; i < n; i++) {
      if (i === 0 || i === n - 1) s.push(0);
      else s.push(d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
    }
    m.push(s);
  }
  return (t) => {
    let i = 0;
    while (i < n - 2 && t > keys[i + 1][0]) i++;
    const h = keys[i + 1][0] - keys[i][0], u = clamp((t - keys[i][0]) / h), u2 = u * u, u3 = u2 * u;
    return m.map((s, k) => (2 * u3 - 3 * u2 + 1) * keys[i][k + 1] + (u3 - 2 * u2 + u) * h * s[i]
      + (3 * u2 - 2 * u3) * keys[i + 1][k + 1] + (u3 - u2) * h * s[i + 1]);
  };
}

/* ---------- Timelines ---------- */

// Where the sun is: 0 sunrise, half pi midday, pi sunset
const sunAngle = track([[0, -0.62], [5, -0.3], [8, -0.02], [10.5, 0.13], [14, 0.5], [20, 0.95], [26, 1.35], [33, 1.95], [37.5, 2.62], [40.6, 3.0], [42.5, 3.2], [45, 3.5], [48, 3.8]]);
// Last scene: how high the sun has risen, and how far the sky has lightened
const dawn = track([[48, 0.0, -0.16], [50.9, 0.112, -0.05], [52, 0.112, -0.045]]);
const DAWN = new T.Vector3(0.94, 0, -0.34).normalize();
export const FINALE = 48;

// Camera: bearing in degrees, height, distance, look-at x y z, lens
const camera = track([
  [0, -38, 2, 25, 0.2, 4.4, 0, 34],
  [6.4, -33, 2.6, 20.5, 0.2, 4.5, 0, 34],
  [9.8, -43, 8.8, 22, 0, 7, 0, 36],
  [12.9, -38, 9.8, 22, 0, 7.6, 0, 37],
  [15.6, -20, 17.6, 15.6, 0, 6, 0.2, 35],
  [18.2, -8, 16.6, 15, -0.3, 6.3, 0.2, 35],
  [21.6, 10, 13, 14, -0.4, 6.7, 0, 35],
  [23.9, 30, 10.4, 22.5, 0.8, 5.9, 0, 35],
  [26, 32, 9, 22.8, 1.1, 5.7, 0, 35],
  [27.4, 36, 6.4, 21, 2.3, 4.8, 0.3, 35.5],
  [30, 37.5, 5.2, 21.5, 2.7, 4.5, 0.5, 36],
  [33.2, 35, 5, 22, 2.5, 4.6, 0.5, 36],
  [37.5, 25, 6.6, 24, 0, 5, 0, 35],
  [41, 37, 4.3, 24.5, 0.5, 5.2, 0, 35],
  [44.5, 34, 3.8, 22.5, 0.3, 4.6, 0, 34],
  [48, 28, 3.6, 20, 0.3, 4.4, 0, 34],
]);

// Sky and light by sun height
const LOOKS = [
  // height, top, middle, horizon, light, light strength, sky fill, ground fill, fill strength, glow, clouds
  [-0.55, '#060a22', '#0d1740', '#1d2b66', '#9db4ff', 0.9, '#3d50a8', '#1b1c3c', 1.0, 0, 0.12],
  [-0.2, '#0a1034', '#1b2358', '#45407c', '#9db4ff', 0.6, '#45519f', '#221f40', 0.95, 0.25, 0.3],
  [-0.03, '#1c2a66', '#5a4785', '#e2694a', '#ff8a5c', 0.15, '#6d68ad', '#4a3350', 1.15, 0.9, 0.75],
  [0.1, '#3a61a8', '#b98d9b', '#ffb066', '#ffab6b', 2.0, '#9fb0df', '#8a5b4b', 1.25, 1, 0.9],
  [0.35, '#2f72bd', '#8ab7dc', '#f6dbb0', '#ffdcae', 3.0, '#bcd6f2', '#a5805f', 1.35, 0.55, 0.8],
  [0.8, '#2167b6', '#69aee2', '#cfe7f4', '#fff3df', 3.3, '#cfe3f7', '#b1906c', 1.5, 0.3, 0.7],
  [1.1, '#2167b6', '#69aee2', '#cfe7f4', '#fff3df', 3.3, '#cfe3f7', '#b1906c', 1.5, 0.3, 0.7],
].map((r) => r.map((v) => (typeof v === 'string' ? new T.Color(v) : v)));

function look(h, to) {
  let i = 0;
  while (i < LOOKS.length - 2 && h > LOOKS[i + 1][0]) i++;
  const a = LOOKS[i], b = LOOKS[i + 1], u = ease(ramp(h, a[0], b[0]));
  to.top.lerpColors(a[1], b[1], u); to.mid.lerpColors(a[2], b[2], u); to.hor.lerpColors(a[3], b[3], u);
  to.light.lerpColors(a[4], b[4], u); to.power = a[5] + (b[5] - a[5]) * u;
  to.sky.lerpColors(a[6], b[6], u); to.ground.lerpColors(a[7], b[7], u);
  to.fill = a[8] + (b[8] - a[8]) * u; to.glow = a[9] + (b[9] - a[9]) * u; to.cloud = a[10] + (b[10] - a[10]) * u;
}

/* ---------- Building blocks ---------- */

// Hundreds of plain boxes drawn in one go
class Boxes {
  constructor() { this.list = []; }
  add(w, h, d, color, x, y, z, ry = 0, rx = 0, rz = 0) { this.list.push([w, h, d, color, x, y, z, ry, rx, rz]); return this; }
  build(material, shadow = true) {
    const mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), material, this.list.length);
    const o = new T.Object3D(), c = new T.Color();
    this.list.forEach(([w, h, d, color, x, y, z, ry, rx, rz], i) => {
      o.position.set(x, y + h / 2, z); o.rotation.set(rx, ry, rz); o.scale.set(w, h, d); o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix); mesh.setColorAt(i, c.set(color));
    });
    mesh.castShadow = mesh.receiveShadow = shadow;
    mesh.frustumCulled = false;
    return mesh;
  }
}

// A line that runs through points with rounded corners
function route(points, r = 0.18) {
  const path = new T.CurvePath();
  let from = points[0];
  for (let i = 1; i < points.length; i++) {
    const p = points[i];
    if (i === points.length - 1) { path.add(new T.LineCurve3(from, p)); break; }
    const a = p.clone().add(from.clone().sub(p).setLength(Math.min(r, from.distanceTo(p) / 2)));
    const b = p.clone().add(points[i + 1].clone().sub(p).setLength(Math.min(r, points[i + 1].distanceTo(p) / 2)));
    path.add(new T.LineCurve3(from, a)); path.add(new T.QuadraticBezierCurve3(a, p, b));
    from = b;
  }
  return path;
}
function sag(a, b, drop, n = 24) {
  const pts = [];
  for (let i = 0; i <= n; i++) { const u = i / n, p = a.clone().lerp(b, u); p.y -= drop * 4 * u * (1 - u); pts.push(p); }
  return pts;
}

function canvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

// Join plain geometries into one
function join(list) {
  const pos = [], nor = [];
  list.forEach((g) => {
    const q = g.index ? g.toNonIndexed() : g;
    pos.push(...q.attributes.position.array); nor.push(...q.attributes.normal.array);
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  return g;
}

function crown() {
  const parts = [];
  [[0, 0, 0, 1.5], [1.1, -0.2, 0.3, 1.1], [-1, -0.1, 0.4, 1.2], [0.2, 0.2, -1, 1.15], [0.3, 0.9, 0.1, 1.1], [-0.5, 0.7, -0.5, 0.9], [0.5, -0.3, 1, 0.95]].forEach(([x, y, z, r]) => {
    const g = new T.IcosahedronGeometry(r, 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 + 0.13 * Math.sin(a * 5.1 + b * 3.3) * Math.cos(c * 4.7 - b * 2.1);
      p.setXYZ(i, a * k + x, b * k * 0.86 + y, c * k + z);
    }
    g.computeVertexNormals(); parts.push(g);
  });
  return join(parts);
}

function fronds() {
  const pos = [];
  const tri = (a, b, c) => pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  for (let f = 0; f < 13; f++) {
    const turn = (f / 13) * Math.PI * 2 + rnd(-0.15, 0.15), len = rnd(2.5, 3.1), lift = rnd(0.5, 1.7), fall = rnd(1.5, 2.9);
    const at = (s) => V(Math.cos(turn) * len * s * (1 - 0.12 * s), lift * s - fall * s * s, Math.sin(turn) * len * s * (1 - 0.12 * s));
    const side = V(-Math.sin(turn), 0, Math.cos(turn));
    const N = 15;
    for (let i = 1; i < N; i++) {
      const s = i / N, p = at(s), q = at(Math.min(1, s + 0.07)), reach = 0.85 * Math.pow(Math.sin(Math.PI * (0.12 + s * 0.84)), 0.6);
      [1, -1].forEach((k) => {
        const tip = p.clone().addScaledVector(side, k * reach).add(at(Math.min(1, s + 0.14)).sub(p)); tip.y -= reach * 0.42;
        if (k > 0) tri(p, q, tip); else tri(q, p, tip);
      });
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  return g;
}

/* ---------- The scene ---------- */

export function createScene(el, { phone = false } = {}) {
  const renderer = new T.WebGLRenderer({ canvas: el, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.outputColorSpace = T.SRGBColorSpace;

  const scene = new T.Scene();
  scene.fog = new T.Fog('#ffffff', 38, 210);
  const cam = new T.PerspectiveCamera(35, 1, 0.3, 700);

  const toon = (color, extra = {}) => new T.MeshLambertMaterial({ color, ...extra });
  const boxMat = toon('#ffffff');

  // Lights
  const sun = new T.DirectionalLight('#fff', 3);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(phone ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 90 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.035; sun.shadow.radius = 3;
  scene.add(sun, sun.target); sun.target.position.set(1, 3, 1);
  const fill = new T.HemisphereLight('#fff', '#fff', 1);
  scene.add(fill);
  const porch = new T.PointLight('#ffae74', 0, 13, 1.7); porch.position.set(0.7, 2.9, 5); scene.add(porch);
  const balconyLight = new T.PointLight('#ffae74', 0, 10, 1.7); balconyLight.position.set(2.2, 5.9, 4.9); scene.add(balconyLight);
  const sideLight = new T.PointLight('#ffae74', 0, 9, 1.7); sideLight.position.set(5.5, 2.8, -1.4); scene.add(sideLight);
  const lampLight = new T.PointLight('#ffd9a0', 0, 20, 1.5); lampLight.position.set(11, 6.2, 8.9); scene.add(lampLight);

  // Sky
  const sky = {
    top: { value: new T.Color() }, mid: { value: new T.Color() }, hor: { value: new T.Color() }, tint: { value: new T.Color() },
    sun: { value: V(0, 1, 0) }, moon: { value: V(0.36, 0.5, -0.8).normalize() },
    glow: { value: 0 }, disc: { value: 0 }, night: { value: 0 }, hot: { value: 0 }, cloud: { value: 0 }, drift: { value: 0 },
  };
  const dome = new T.Mesh(new T.SphereGeometry(400, 32, 20), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: sky,
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `
      varying vec3 d;
      uniform vec3 top, mid, hor, tint, sun, moon; uniform float glow, disc, night, hot, cloud, drift;
      float hash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
        return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++){ s += a * noise(p); p = p * 2.1 + 3.7; a *= .5; } return s; }
      void main(){
        vec3 v = normalize(d); float h = max(v.y, 0.);
        vec3 c = mix(hor, mid, smoothstep(0., .2, h)); c = mix(c, top, smoothstep(.12, .7, h));
        float s = max(dot(v, sun), 0.);
        vec2 p = v.xz / (h + .16);
        float n = fbm(p * vec2(.55, 1.5) + vec2(drift, 0.));
        float cl = smoothstep(.5, .82, n) * smoothstep(.03, .2, h) * cloud;
        vec3 lit = mix(hor, vec3(1.), .38) * (.55 + .45 * (1. - night)) + tint * pow(s, 5.) * .5;
        c = mix(c, lit, cl * .62);
        c += tint * glow * (pow(s, 7.) * .28 + pow(s, 60.) * .4 + pow(s, 500.) * .5);
        vec3 q = v * 130.; float star = step(.9972, hash(floor(q))) * smoothstep(.34, 0., length(fract(q) - .5));
        c += star * night * smoothstep(.02, .25, h) * (1. - cl) * 1.1;
        float m = dot(v, moon); c += vec3(.5, .58, .9) * pow(max(m, 0.), 260.) * .28 * night;
        float bite = smoothstep(.99935, .9995, dot(v, normalize(moon + vec3(.016, .012, 0.))));
        c = mix(c, vec3(.97, .96, .9), smoothstep(.99935, .9995, m) * (1. - bite) * night);
        c = mix(c, mix(tint * 1.15 + vec3(0., .06, .02), vec3(1., .96, .84), max(hot * .72, .06 + .85 * smoothstep(.12, .5, sun.y))), smoothstep(.99905, .99935, s) * disc);
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  }));
  dome.renderOrder = -10; scene.add(dome);

  // Hills: two rings that fade into the haze
  const hills = [[150, 15, 3.1, 0.55], [215, 27, 5.3, 0.8]].map(([R, H, off, haze]) => {
    const pos = [], n = 260;
    const top = (i) => { const a = (i / n) * Math.PI * 2; return 2 + H * Math.pow(0.5 + 0.28 * Math.sin(a * 3 + off) + 0.16 * Math.sin(a * 7 + off * 2) + 0.06 * Math.sin(a * 17 + off * 5), 1.7) + 0.9 * Math.abs(Math.sin(a * 41 + off)) + 0.5 * Math.sin(a * 83); };
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2;
      const p = [[a, -3], [b, -3], [b, top(i + 1)], [a, -3], [b, top(i + 1)], [a, top(i)]];
      p.forEach(([g, y]) => pos.push(Math.cos(g) * R, y, Math.sin(g) * R));
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    const mesh = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide, fog: false })); scene.add(mesh);
    return { mesh, haze };
  });

  // Ground, road, yard
  const grain = canvas(256, 256, (c, w, h) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(${rnd() > 0.5 ? '120,70,40' : '255,235,210'},${rnd(0.03, 0.14)})`; const r = rnd(1, 9); c.beginPath(); c.ellipse(rnd(0, w), rnd(0, h), r, r * rnd(0.4, 1), 0, 0, 7); c.fill(); }
  });
  grain.wrapS = grain.wrapT = T.RepeatWrapping; grain.repeat.set(46, 46);
  const ground = new T.Mesh(new T.CircleGeometry(260, 48), toon('#c58f62', { map: grain }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  const b = new Boxes();      // everything solid and still
  const glassBoxes = new Boxes();
  b.add(240, 0.05, 6, '#565463', 0, 0, 11);
  b.add(240, 0.07, 0.35, '#d9b48b', 0, 0, 7.9).add(240, 0.07, 0.35, '#d9b48b', 0, 0, 14.1);
  for (let x = -60; x <= 60; x += 4) b.add(1.7, 0.06, 0.13, '#e9e2d2', x, 0, 11);
  b.add(11.6, 0.06, 2.6, '#d8c6a8', 0, 0, 5);

  /* The house: blue limewash, white trim, red-oxide doors */
  const wall = '#86b4da', wallDark = '#79a8d0', white = '#f6f2e8', oxide = '#a33a2a', wood = '#8a3022', slab = '#e9e4d8', steel = '#9aa6b5';
  const W = 8.4, D = 7.4, ROOF = 6.6;
  b.add(W + 0.16, 0.5, D + 0.16, oxide, 0, 0, 0);
  b.add(W, 2.95, D, wall, 0, 0.5, 0);
  b.add(W + 0.3, 0.2, D + 0.3, white, 0, 3.4, 0);
  b.add(W, 2.85, D, wall, 0, 3.55, 0);
  b.add(W + 0.34, 0.2, D + 0.34, white, 0, 6.4, 0);
  // Roof deck and parapet
  b.add(W - 0.2, 0.04, D - 0.2, '#cfc6b6', 0, ROOF, 0);
  [[W, 0.14, 0, D / 2 - 0.07], [W, 0.14, 0, -D / 2 + 0.07]].forEach(([w, d, x, z]) => { b.add(w, 0.66, d, wallDark, x, ROOF, z).add(w + 0.1, 0.08, d + 0.12, white, x, ROOF + 0.66, z); });
  [[0.14, D - 0.28, W / 2 - 0.07, 0], [0.14, D - 0.28, -W / 2 + 0.07, 0]].forEach(([w, d, x, z]) => { b.add(w, 0.66, d, wallDark, x, ROOF, z).add(w + 0.12, 0.08, d, white, x, ROOF + 0.66, z); });
  // Stair room and water tank
  b.add(2.2, 2.15, 2.6, wall, 2.95, ROOF, -2.3).add(2.5, 0.14, 2.9, white, 2.95, ROOF + 2.15, -2.3);
  b.add(0.8, 1.75, 0.06, oxide, 2.95, ROOF + 0.04, -0.98);
  // Steps, porch, balcony
  [0, 1, 2].forEach((i) => b.add(1.9 - i * 0.1, 0.17, 0.34, i % 2 ? white : '#e3dccb', 0.7, i * 0.17, D / 2 + 0.95 - i * 0.3));
  b.add(5, 0.18, 1.45, white, 1.75, 3.42, D / 2 + 0.7);
  b.add(0.24, 3.4, 0.24, white, -0.55, 0, D / 2 + 1.2).add(0.24, 3.4, 0.24, white, 4.05, 0, D / 2 + 1.2);
  for (let x = -0.6; x <= 4.15; x += 0.19) b.add(0.028, 0.84, 0.028, oxide, x, 3.6, D / 2 + 1.36);
  for (let z = D / 2 + 0.15; z < D / 2 + 1.3; z += 0.19) b.add(0.028, 0.84, 0.028, oxide, -0.68, 3.6, z).add(0.028, 0.84, 0.028, oxide, 4.18, 3.6, z);
  b.add(4.95, 0.06, 0.08, oxide, 1.75, 4.43, D / 2 + 1.36).add(0.08, 0.06, 1.3, oxide, -0.68, 4.43, D / 2 + 0.72).add(0.08, 0.06, 1.3, oxide, 4.18, 4.43, D / 2 + 0.72);
  // Doors
  const door = (x, y, z, w = 1, h = 2.1) => b.add(w + 0.2, h + 0.1, 0.1, white, x, y, z).add(w, h, 0.12, wood, x, y, z + 0.02)
    .add(w * 0.34, h * 0.36, 0.14, oxide, x - w * 0.23, y + h * 0.54, z + 0.02).add(w * 0.34, h * 0.36, 0.14, oxide, x + w * 0.23, y + h * 0.54, z + 0.02)
    .add(w * 0.34, h * 0.34, 0.14, oxide, x - w * 0.23, y + h * 0.1, z + 0.02).add(w * 0.34, h * 0.34, 0.14, oxide, x + w * 0.23, y + h * 0.1, z + 0.02);
  door(0.7, 0.5, D / 2);

  // Windows with open shutters and a concrete sunshade. side: 0 front, 1 east, -1 west
  const warm = canvas(128, 128, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffd98a'); g.addColorStop(0.6, '#ffb44e'); g.addColorStop(1, '#e98a2c'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const r = c.createRadialGradient(w * 0.56, h * 0.22, 2, w * 0.56, h * 0.22, w * 0.6); r.addColorStop(0, 'rgba(255,250,225,.95)'); r.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = r; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(150,52,22,.55)';
    [[0, 0.2], [0.82, 1]].forEach(([a, e]) => c.fillRect(a * w, 0, (e - a) * w, h));
    c.fillStyle = 'rgba(110,40,20,.35)'; for (let i = 0; i < 4; i++) { c.fillRect((0.03 + i * 0.05) * w, 0, 2, h); c.fillRect((0.84 + i * 0.045) * w, 0, 2, h); }
  });
  const panes = [];
  const paneMat = new T.MeshBasicMaterial({ map: warm, transparent: true, opacity: 1 });
  function opening(u, y, w, h, side, { shutters = true, shade = true, bars = true } = {}) {
    const at = (du, dn) => (side === 0 ? [u + du, D / 2 + dn] : [side * (W / 2 + dn), u - side * du]);
    const put = (ww, hh, dd, col, du, yy, dn, turn = 0) => { const [x, z] = at(du, dn); b.add(side ? dd : ww, hh, side ? ww : dd, col, x, yy, z, turn); };
    put(w + 0.22, h + 0.22, 0.08, white, 0, y - 0.11, 0.02);
    { const [x, z] = at(0, 0.055); glassBoxes.add(side ? 0.04 : w, h, side ? w : 0.04, '#21385c', x, y, z); }
    const pane = new T.Mesh(new T.PlaneGeometry(w, h), paneMat), [px, pz] = at(0, 0.082);
    pane.position.set(px, y + h / 2, pz); pane.rotation.y = side * Math.PI / 2; scene.add(pane); panes.push(pane);
    if (bars) { put(0.05, h, 0.03, white, 0, y, 0.1); put(w, 0.05, 0.03, white, 0, y + h * 0.62, 0.1); }
    if (shade) put(w + 0.7, 0.09, 0.62, slab, 0, y + h + 0.2, 0.3);
    if (shutters) [-1, 1].forEach((k) => {
      const [x, z] = at(k * (w / 2 + 0.28), 0.17);
      if (side === 0) b.add(w * 0.46, h, 0.05, oxide, x, y, z, k * -0.5); else b.add(0.05, h, w * 0.46, oxide, x, y, z, k * -0.5 * 1);
    });
  }
  opening(-2.5, 1.35, 1.5, 1.25, 0);
  opening(-2.5, 4.35, 1.5, 1.25, 0);
  opening(0.7, 3.6, 0.95, 2.05, 0, { shutters: false });
  opening(2.9, 4.35, 1.3, 1.25, 0);
  opening(2.75, 1.45, 1.1, 1.1, 0);
  opening(-1.9, 1.45, 1.3, 1.2, 1); opening(-1.9, 4.4, 1.3, 1.2, 1); opening(1.6, 4.4, 1.2, 1.2, 1);
  opening(1.3, 1.45, 1.4, 1.2, -1); opening(1.3, 4.4, 1.4, 1.2, -1); opening(-2, 4.4, 1.2, 1.2, -1);

  // Compound wall and gate
  const GZ = 6.5;
  [[-5.8, -0.55], [1.95, 5.8]].forEach(([x0, x1]) => b.add(x1 - x0, 1.05, 0.16, '#e9dcc4', (x0 + x1) / 2, 0, GZ).add(x1 - x0 + 0.06, 0.08, 0.26, oxide, (x0 + x1) / 2, 1.05, GZ));
  b.add(0.16, 1.05, 11, '#e2d4ba', -5.8, 0, 1).add(0.26, 0.08, 11, oxide, -5.8, 1.05, 1);
  b.add(0.16, 1.05, 11, '#e2d4ba', 5.8 + 0.5, 0, 1).add(0.26, 0.08, 11, oxide, 6.3, 1.05, 1).add(0.5, 1.05, 0.16, '#e9dcc4', 6.05, 0, GZ);
  [-0.55, 1.95].forEach((x) => b.add(0.36, 1.45, 0.36, '#e9dcc4', x, 0, GZ).add(0.46, 0.1, 0.46, oxide, x, 1.45, GZ));
  for (let i = 0; i <= 8; i++) { b.add(0.03, 1, 0.03, '#3c4664', -0.5, 0.1, GZ + 0.15 + i * 0.14); b.add(0.03, 1, 0.03, '#3c4664', 1.9, 0.1, GZ + 0.15 + i * 0.14); }
  [0.15, 1.08].forEach((y) => { b.add(0.045, 0.05, 1.2, '#3c4664', -0.5, y, GZ + 0.72); b.add(0.045, 0.05, 1.2, '#3c4664', 1.9, y, GZ + 0.72); });
  // Tulsi planter
  b.add(0.62, 0.16, 0.62, oxide, -2.6, 0, 5).add(0.44, 0.7, 0.44, '#f3c65a', -2.6, 0.16, 5).add(0.6, 0.1, 0.6, oxide, -2.6, 0.86, 5);

  // The town
  const townWindows = [];
  const paint = ['#ecd8b4', '#dfab92', '#bcd0b6', '#e7c7cb', '#cdd5e4', '#f1e3c6', '#d6b48d', '#c5d7dc', '#efcf9d'];
  function neighbour(x, z, w, d, floors, turn = 0) {
    const col = paint[Math.floor(rnd(0, paint.length))], trim = rnd() > 0.5 ? '#f4efe3' : '#c9876b', H = floors * 3 + 0.3, c = Math.cos(turn), s = Math.sin(turn);
    const put = (ww, hh, dd, cc, lx, y, lz) => b.add(ww, hh, dd, cc, x + lx * c + lz * s, y, z - lx * s + lz * c, turn);
    put(w, H, d, col, 0, 0, 0); put(w + 0.24, 0.16, d + 0.24, trim, 0, H - 0.1, 0);
    put(w, 0.7, 0.14, col, 0, H, d / 2 - 0.07); put(w, 0.7, 0.14, col, 0, H, -d / 2 + 0.07); put(0.14, 0.7, d, col, w / 2 - 0.07, H, 0); put(0.14, 0.7, d, col, -w / 2 + 0.07, H, 0);
    if (rnd() > 0.35) put(2, 2, 2.2, col, w * 0.22, H, -d * 0.2);
    tanks.push([x + (w * -0.2) * c, H, z - (w * -0.2) * s]);
    const cols = Math.max(2, Math.round(w / 2.6));
    for (let f = 0; f < floors; f++) {
      put(w + 0.3, 0.1, d + 0.5, trim, 0, f * 3 + 2.65, 0);
      for (let i = 0; i < cols; i++) {
        [1, -1].forEach((k) => { const lx = (i + 0.5) / cols * w - w / 2, lz = k * (d / 2 + 0.03); townWindows.push([x + lx * c + lz * s, f * 3 + 1.75, z - lx * s + lz * c, turn, 1.05, 1.15, rnd() > 0.28]); });
      }
      for (let i = 0; i < 2; i++) [1, -1].forEach((k) => { const lz = (i + 0.5) / 2 * d - d / 2, lx = k * (w / 2 + 0.03); townWindows.push([x + lx * c + lz * s, f * 3 + 1.75, z - lx * s + lz * c, turn + Math.PI / 2, 1, 1.1, rnd() > 0.35]); });
    }
  }
  const tanks = [[3.1, ROOF + 2.29, -2.4]];
  [[-11.8, -0.5, 7.5, 8, 1], [-21, 0, 8.5, 8, 2], [-31, -1, 9, 9, 1], [-42, 0, 9, 9, 2], [16.5, -1.2, 8, 8, 1], [26, 0, 8, 9, 2], [36, -1, 9, 8, 1], [47, 0, 9, 9, 2],
    [-7, -14, 8, 7, 2], [3.5, -15, 8, 7, 1], [13.5, -14.5, 8, 8, 2], [24, -15, 9, 8, 1], [-17.5, -15, 8, 8, 1], [-28, -14, 8, 8, 2], [35, -15, 9, 8, 2], [-39, -15, 9, 8, 1],
    [-12, -28, 9, 8, 1], [0, -29, 9, 8, 2], [12, -28, 9, 8, 1], [24, -30, 9, 8, 2], [-25, -29, 9, 8, 2], [37, -29, 9, 8, 1], [-37, -30, 9, 8, 1], [49, -16, 9, 8, 2], [-52, -12, 9, 9, 2], [60, -4, 10, 9, 1], [-62, 0, 10, 9, 1]]
    .forEach(([x, z, w, d, f]) => neighbour(x, z, w, d, f, rnd(-0.03, 0.03)));

  const town = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: canvas(64, 64, (c, w) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, w); c.fillStyle = 'rgba(70,40,30,.28)'; c.fillRect(0, 0, 12, w); c.fillRect(w - 12, 0, 12, w);
    c.fillStyle = '#5d5a66'; c.fillRect(w / 2 - 2, 0, 4, w); c.fillRect(0, w * 0.36, w, 4); c.lineWidth = 6; c.strokeStyle = '#5d5a66'; c.strokeRect(0, 0, w, w);
  }) }), townWindows.length);
  { const o = new T.Object3D();
    townWindows.forEach(([x, y, z, r, w, h], i) => {
      // planes only face one way, so push them out from the wall they sit on
      o.position.set(x, y, z); o.rotation.set(0, r, 0); o.scale.set(w, h, 1); o.updateMatrix(); town.setMatrixAt(i, o.matrix); town.setColorAt(i, new T.Color());
    }); town.material.side = T.DoubleSide; town.frustumCulled = false; scene.add(town); }

  // Water tanks
  const tank = new T.InstancedMesh(new T.CylinderGeometry(0.52, 0.55, 1.15, 20), toon('#23262f'), tanks.length);
  { const o = new T.Object3D(); tanks.forEach(([x, y, z], i) => { o.position.set(x, y + 0.62, z); o.updateMatrix(); tank.setMatrixAt(i, o.matrix); }); tank.castShadow = true; tank.receiveShadow = true; tank.frustumCulled = false; scene.add(tank); }

  // Power poles and wires along the street
  const poles = [-49, -19, 11, 41], PZ = 7.15, wires = [];
  const bulbs = [];
  poles.forEach((x) => {
    b.add(0.24, 7.5, 0.2, '#c8c2b6', x, 0, PZ).add(0.12, 0.12, 2, '#8b8f9c', x, 6.9, PZ);
    [-0.85, 0, 0.85].forEach((z) => b.add(0.09, 0.22, 0.09, '#eef1f5', x, 7.02, PZ + z));
    b.add(0.07, 0.07, 1.7, '#8b8f9c', x, 5.9, PZ + 0.9).add(0.24, 0.1, 0.5, '#8b8f9c', x, 5.82, PZ + 1.75);
    bulbs.push(V(x, 5.78, PZ + 1.75));
  });
  for (let i = -1; i < poles.length; i++) [-0.85, 0, 0.85].forEach((z) => {
    const a = V(i < 0 ? -79 : poles[i], 7.23, PZ + z), e = V(i === poles.length - 1 ? 71 : poles[i + 1], 7.23, PZ + z);
    wires.push(...sag(a, e, 0.75).flatMap((p, k, l) => (k ? [l[k - 1], p] : [])));
  });
  [[11, 16.5, 3, 3.7], [-19, -21, 4, 6.5], [-19, -11.8, 3.4, 3.7], [41, 36, 3, 3.5]].forEach(([p, x, z, y]) => wires.push(...sag(V(p, 7.1, PZ), V(x, y, z), 0.5).flatMap((q, k, l) => (k ? [l[k - 1], q] : []))));
  const SERVICE = [V(4.26, 6.25, 3.8), V(11, 7.1, PZ)];
  wires.push(...sag(SERVICE[0], SERVICE[1], 0.5).flatMap((q, k, l) => (k ? [l[k - 1], q] : [])));
  { const g = new T.BufferGeometry().setFromPoints(wires), m = new T.LineBasicMaterial({ color: '#20243a', transparent: true, opacity: 0.8 });
    scene.add(new T.LineSegments(g, m)); }

  // Trees
  const leaf = new T.InstancedMesh(crown(), toon('#ffffff'), 15), trunk = new T.InstancedMesh(new T.CylinderGeometry(0.13, 0.22, 1, 8), toon('#7a5a44'), 15);
  { const o = new T.Object3D(), c = new T.Color();
    [[-9.5, 4.8, 1.05, 2.9], [8.5, -5.2, 1.3, 3.8], [-14, -8.5, 1.5, 4], [20.8, 3.6, 1.25, 3.2], [-26, 4.3, 1.5, 3.6], [30.5, 3.5, 1.5, 3.8], [9, -22, 1.8, 4.4], [-5, -21.5, 1.6, 4], [-21, -22, 1.8, 4.5], [30, -22, 1.8, 4.5], [-36.5, 3.8, 1.6, 4], [44, 4, 1.6, 4], [18.5, -8.6, 1.2, 3.5], [-46, -8, 1.8, 4.2], [55, -9, 1.8, 4.4]].forEach(([x, z, s, h], i) => {
      o.position.set(x, h + s * 0.5, z); o.rotation.set(0, rnd(0, 6), 0); o.scale.setScalar(s); o.updateMatrix(); leaf.setMatrixAt(i, o.matrix); leaf.setColorAt(i, c.set(['#86ab68', '#9bb56a', '#7ba070', '#a5b972'][i % 4]));
      o.position.set(x, h / 2, z); o.scale.set(s, h, s); o.updateMatrix(); trunk.setMatrixAt(i, o.matrix);
    });
    [leaf, trunk].forEach((m) => { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }); }
  const palmAt = [[-7.3, -5.6, 8.2, 0.35], [12.2, -6.4, 9.3, 2.4], [-15.9, 4.4, 7.2, 1.2], [22, -7.5, 9.6, 4], [-30, -7.5, 9, 5], [7.6, -24, 10.4, 0.7], [-10, -22, 9.8, 3.3], [33, -22, 10, 2]];
  const palmTrunk = new T.TubeGeometry(new T.CatmullRomCurve3([V(0, 0, 0), V(0.25, 0.3, 0), V(0.34, 0.65, 0), V(0.2, 1, 0)]), 14, 0.13, 7);
  const pt = new T.InstancedMesh(palmTrunk, toon('#8d735a'), palmAt.length), pf = new T.InstancedMesh(fronds(), toon('#93b56c', { side: T.DoubleSide }), palmAt.length);
  { const o = new T.Object3D(); palmAt.forEach(([x, z, h, r], i) => {
    o.position.set(x, 0, z); o.rotation.set(0, r, 0); o.scale.set(1.25, h, 1.25); o.updateMatrix(); pt.setMatrixAt(i, o.matrix);
    o.position.set(x + Math.cos(r) * 0.25, h - 0.05, z - Math.sin(r) * 0.25); o.scale.setScalar(1.05); o.updateMatrix(); pf.setMatrixAt(i, o.matrix);
  }); [pt, pf].forEach((m) => { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }); }

  // Muggu: the chalk pattern drawn at the gate each morning
  const muggu = new T.Mesh(new T.PlaneGeometry(1.9, 1.9), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, map: canvas(256, 256, (c, w) => {
    c.translate(w / 2, w / 2); c.strokeStyle = '#fff'; c.fillStyle = '#fff'; c.lineWidth = 5; c.lineCap = 'round';
    for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * Math.PI / 4); c.beginPath(); c.moveTo(0, -14); c.bezierCurveTo(38, -44, 26, -88, 0, -112); c.bezierCurveTo(-26, -88, -38, -44, 0, -14); c.stroke(); c.beginPath(); c.arc(0, -62, 6, 0, 7); c.fill(); c.rotate(Math.PI / 8); c.beginPath(); c.arc(0, -96, 5, 0, 7); c.fill(); c.restore(); }
    c.fillStyle = '#e8432a'; c.beginPath(); c.arc(0, 0, 10, 0, 7); c.fill();
  }) }));
  muggu.rotation.x = -Math.PI / 2; muggu.position.set(0.7, 0.09, 7.3); scene.add(muggu);

  /* Solar kit: each piece appears when it is fitted */
  const kit = new T.Group(); scene.add(kit);
  const TILT = 0.24, PW = 1.13, PL = 2.2, GAP = 0.035, rows = [1.72, -1.42], X0 = -3.55, LOW = ROOF + 0.95;
  const cells = canvas(256, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#16234f'); g.addColorStop(1, '#0c1534'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(150,175,230,.55)'; c.lineWidth = 2.5;
    for (let i = 0; i <= 6; i++) { c.beginPath(); c.moveTo(i * w / 6, 0); c.lineTo(i * w / 6, h); c.stroke(); }
    for (let i = 0; i <= 12; i++) { c.beginPath(); c.moveTo(0, i * h / 12); c.lineTo(w, i * h / 12); c.stroke(); }
    c.fillStyle = '#c9d4ea'; c.fillRect(0, h / 2 - 4, w, 8);
    c.strokeStyle = '#dfe5ef'; c.lineWidth = 12; c.strokeRect(0, 0, w, h);
  });
  const panelGeo = new T.BoxGeometry(PW, 0.045, PL), frameMat = toon('#cfd6e2');
  const panels = [], outlines = [];
  const seatOf = (row, i) => V(X0 + i * (PW + GAP) + PW / 2 - 0.1, LOW + Math.sin(TILT) * PL / 2, rows[row]);
  const lineMat = new T.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 1, fog: false, depthWrite: false });
  rows.forEach((_, r) => {
    for (let i = 0; i < 5; i++) {
      const mat = new T.MeshPhongMaterial({ map: cells, specular: '#9db7e6', shininess: 60, emissive: '#ffb648', emissiveIntensity: 0 });
      const p = new T.Mesh(panelGeo, [frameMat, frameMat, mat, frameMat, frameMat, frameMat]);
      p.castShadow = p.receiveShadow = true; p.userData = { seat: seatOf(r, i), mat, n: r * 5 + i }; kit.add(p); panels.push(p);
      // layout outline drawn flat on the roof first
      const o = new T.Group(), t = 0.055;
      [[PW, t, 0, PL / 2], [PW, t, 0, -PL / 2], [t, PL, PW / 2, 0], [t, PL, -PW / 2, 0]].forEach(([w, d, x, z]) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), lineMat); m.rotation.x = -Math.PI / 2; m.position.set(x, 0, z); o.add(m); });
      const face = new T.Mesh(new T.PlaneGeometry(PW, PL), new T.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0.16, fog: false, depthWrite: false })); face.rotation.x = -Math.PI / 2; o.add(face);
      o.position.set(p.userData.seat.x, ROOF + 0.09, rows[r]); kit.add(o); outlines.push(o);
    }
  });
  // Mounting frame
  const frame = new T.Group(); kit.add(frame);
  { const f = new Boxes();
    rows.forEach((z) => {
      const zf = z + Math.cos(TILT) * PL * 0.36, zb = z - Math.cos(TILT) * PL * 0.36, hf = LOW + Math.sin(TILT) * PL * 0.14 - ROOF - 0.08, hb = LOW + Math.sin(TILT) * PL * 0.86 - ROOF - 0.08;
      for (let i = 0; i < 4; i++) { const x = X0 + 0.15 + i * 1.83; f.add(0.07, hf, 0.07, steel, x, 0, zf).add(0.07, hb, 0.07, steel, x, 0, zb).add(0.06, 0.06, PL * 0.96, steel, x, (hf + hb) / 2 - 0.03, z, 0, TILT); f.add(0.24, 0.09, 0.24, '#b9b2a4', x, 0, zf).add(0.24, 0.09, 0.24, '#b9b2a4', x, 0, zb); }
      f.add(5.8, 0.05, 0.05, steel, X0 + 2.85, hf + 0.03, zf).add(5.8, 0.05, 0.05, steel, X0 + 2.85, hb + 0.03, zb);
    });
    frame.add(f.build(toon('#ffffff'))); frame.position.y = ROOF + 0.04; }

  // Survey marks: roof measurements and the path of the sun
  const marks = new T.Group(); scene.add(marks);
  const markMat = new T.MeshBasicMaterial({ color: '#ffd27a', transparent: true, fog: false });
  const rule = (len, x, y, z, turn) => {
    const g = new T.Group(), bar = new T.Mesh(new T.BoxGeometry(len, 0.05, 0.05), markMat); g.add(bar);
    const ends = [-1, 1].map((k) => { const m = new T.Mesh(new T.BoxGeometry(0.06, 0.4, 0.06), markMat); g.add(m); m.userData.k = k; return m; });
    g.position.set(x, y, z); g.rotation.y = turn; marks.add(g);
    return (p) => { g.visible = p > 0.001; bar.scale.x = Math.max(p, 0.001); ends.forEach((m) => { m.position.x = m.userData.k * len / 2 * p; }); };
  };
  const ruleFront = rule(W, 0, ROOF + 1.05, D / 2, 0), ruleSide = rule(D, -W / 2, ROOF + 1.05, 0, Math.PI / 2);
  const sunDir = (a, to = V(0, 0, 0)) => to.set(Math.cos(a), Math.sin(a), (a < Math.PI / 2 ? -0.75 : -0.3) + (a < Math.PI / 2 ? 1.65 : 1.2) * Math.pow(Math.max(0, Math.sin(a)), 0.62)).normalize();
  const arcPts = []; for (let i = 0; i <= 60; i++) arcPts.push(sunDir(0.06 + (Math.PI - 0.12) * i / 60).multiplyScalar(5.6).add(V(-0.4, ROOF + 0.5, 0.6)));
  const arcCurve = new T.CatmullRomCurve3(arcPts);
  const pathMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { grow: { value: 0 }, a: { value: 0 } },
    vertexShader: 'varying float u; void main(){ u = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'varying float u; uniform float grow, a; void main(){ if (u > grow || fract(u * 46.) > .58) discard; gl_FragColor = vec4(1., .33, .13, a); \n#include <colorspace_fragment>\n }' });
  const sunPath = new T.Mesh(new T.TubeGeometry(arcCurve, 120, 0.05, 6), pathMat); marks.add(sunPath);
  const softDot = canvas(128, 128, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(0.6, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
  const glowAt = (p, color, size) => { const s = new T.Sprite(new T.SpriteMaterial({ map: softDot, color, blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); s.position.copy(p); s.scale.setScalar(size); scene.add(s); return s; };
  const bead = new T.Mesh(new T.SphereGeometry(0.24, 20, 14), new T.MeshBasicMaterial({ color: '#ff4a20', fog: false })); marks.add(bead);
  const beadGlow = glowAt(V(0, 0, 0), '#ff6a30', 2.2);

  // People
  function person(shirt) {
    const g = new T.Group(), add = (geo, color, x, y, z, parent = g) => { const m = new T.Mesh(geo, toon(color)); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };
    const limb = new T.CapsuleGeometry(0.075, 0.62, 4, 10), arm = new T.CapsuleGeometry(0.055, 0.46, 4, 8);
    add(limb, '#26325c', -0.1, 0.4, 0); add(limb, '#26325c', 0.1, 0.4, 0);
    const body = add(new T.CapsuleGeometry(0.185, 0.36, 6, 14), shirt, 0, 1.06, 0); body.scale.z = 0.72;
    add(new T.BoxGeometry(0.385, 0.055, 0.285), '#ffe27a', 0, 1.0, 0); add(new T.SphereGeometry(0.115, 16, 12), '#8d5b3d', 0, 1.53, 0);
    add(new T.SphereGeometry(0.145, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#e02b17', 0, 1.56, 0); add(new T.CylinderGeometry(0.175, 0.175, 0.02, 18), '#e02b17', 0, 1.56, 0.02);
    const arms = [-1, 1].map((k) => { const s = new T.Group(); s.position.set(k * 0.23, 1.28, 0); add(arm, k ? '#2f4a86' : shirt, 0, -0.26, 0, s); g.add(s); return s; });
    scene.add(g); return { g, arms, add };
  }
  const surveyor = person('#f2f4f8');
  const slate = surveyor.add(new T.BoxGeometry(0.34, 0.24, 0.025), '#1b2540', 0, 1.14, 0.36); slate.rotation.x = -0.9;
  surveyor.add(new T.BoxGeometry(0.29, 0.19, 0.03), '#9fd0ff', 0, 1.145, 0.363).rotation.x = -0.9;
  surveyor.arms.forEach((a, i) => { a.rotation.x = -0.85; a.rotation.z = (i ? -1 : 1) * 0.28; });
  const crewA = person('#f0601c'), crewB = person('#f0601c');

  // Wall gear on the east side, cable runs, battery, meter
  const EX = W / 2, gear = new T.Group(); kit.add(gear);
  { const g = new Boxes();
    g.add(0.24, 0.78, 0.56, '#f4f6fa', EX + 0.14, 1.75, 1.0).add(0.03, 0.2, 0.34, '#1b2540', EX + 0.27, 2.2, 1.0).add(0.25, 0.05, 0.57, '#e0321b', EX + 0.14, 1.86, 1.0);
    g.add(0.16, 0.36, 0.3, '#e8ecf3', EX + 0.1, 2.75, 1.0).add(0.16, 0.36, 0.3, '#e8ecf3', EX + 0.1, 1.95, 1.9);
    gear.add(g.build(toon('#ffffff'))); }
  const battery = new T.Group(); kit.add(battery);
  { const g = new Boxes(); g.add(0.34, 0.95, 0.72, '#f4f6fa', EX + 0.19, 0.52, 1.0).add(0.36, 0.06, 0.73, '#1d3f8f', EX + 0.19, 1.28, 1.0); battery.add(g.build(toon('#ffffff'))); }
  const levels = [0, 1, 2, 3].map((i) => { const m = new T.Mesh(new T.PlaneGeometry(0.44, 0.1), new T.MeshBasicMaterial({ color: '#7ee2a0', transparent: true })); m.rotation.y = Math.PI / 2; m.position.set(EX + 0.375, 0.66 + i * 0.15, 1.0); battery.add(m); return m; });
  b.add(0.3, 0.46, 0.16, '#eceff4', 4.0, 1.5, D / 2 + 0.06).add(0.2, 0.15, 0.03, '#1b2540', 4.0, 1.74, D / 2 + 0.15);
  const meterLed = glowAt(V(4.0, 1.66, D / 2 + 0.18), '#ff3a1c', 0.34);

  const mast = new T.Group(); kit.add(mast);
  { const m = new T.Mesh(new T.CylinderGeometry(0.03, 0.045, 2.6, 8), toon('#d5dbe6')); m.position.y = 1.3; m.castShadow = true; mast.add(m);
    const ball = new T.Mesh(new T.SphereGeometry(0.1, 14, 10), toon('#d98a3a')); ball.position.y = 2.5; mast.add(ball);
    for (let i = 0; i < 4; i++) { const s = new T.Mesh(new T.CylinderGeometry(0.008, 0.02, 0.42, 6), toon('#d98a3a')); s.position.set(Math.cos(i * 1.57) * 0.14, 2.68, Math.sin(i * 1.57) * 0.14); s.rotation.set(Math.sin(i * 1.57) * 0.6, 0, -Math.cos(i * 1.57) * 0.6); mast.add(s); }
    mast.position.set(3.85, ROOF + 2.29, -1.15); }

  const PV = [V(2.0, LOW + 0.1, 1.72), V(3.2, LOW + 0.1, 1.72), V(3.2, ROOF + 0.82, 1.3), V(EX + 0.12, ROOF + 0.82, 1.0), V(EX + 0.12, 3.1, 1.0), V(EX + 0.12, 2.5, 1.0)];
  const HOME = [V(EX + 0.12, 2.1, 0.72), V(EX + 0.12, 2.1, -0.4), V(EX + 0.12, 2.1, -1.35)];
  const HOMEUP = [V(EX + 0.12, 2.1, 0.3), V(EX + 0.12, 3.95, 0.3), V(EX + 0.12, 4.9, 0.3), V(EX + 0.12, 4.9, -1.35)];
  const OUTA = [V(EX + 0.12, 2.1, 1.28), V(EX + 0.12, 2.1, D / 2 + 0.12), V(4.0, 2.1, D / 2 + 0.14), V(4.0, 1.9, D / 2 + 0.14)];
  const OUTB = [V(4.14, 1.75, D / 2 + 0.12), V(EX + 0.14, 1.75, D / 2 + 0.14), V(EX + 0.14, 6.2, D / 2 + 0.14), ...sag(SERVICE[0], SERVICE[1], 0.5, 12).slice(1)];
  const BATT = [V(EX + 0.2, 1.75, 1.0), V(EX + 0.2, 1.6, 1.0), V(EX + 0.2, 1.4, 1.0)];
  // the grey cable that stays on the wall
  const cableMat = toon('#2a2f42');
  const cables = [PV, HOME, HOMEUP, OUTA].map((p) => { const m = new T.Mesh(new T.TubeGeometry(route(p), 70, 0.026, 6), cableMat); gear.add(m); return m; });
  void cables;

  const flowVS = 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }';
  function flow(points, color) {
    const curve = route(points), len = curve.getLength();
    const uni = { grow: { value: 0 }, a: { value: 0 }, time: { value: 0 }, len: { value: len }, col: { value: new T.Color(color) }, dir: { value: 1 } };
    const core = new T.Mesh(new T.TubeGeometry(curve, Math.round(len * 14), 0.06, 8), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: uni, vertexShader: flowVS,
      fragmentShader: `varying vec2 u; uniform float grow, a, time, len, dir; uniform vec3 col;
        void main(){ if (u.x > grow) discard; float p = fract(u.x * len * 1.15 - time * 1.5 * dir); float d = smoothstep(0., .22, p) * smoothstep(.72, .4, p);
        gl_FragColor = vec4(mix(col, vec3(1., .97, .86), d * .9), a); \n#include <colorspace_fragment>\n }` }));
    const halo = new T.Mesh(new T.TubeGeometry(curve, Math.round(len * 8), 0.15, 8), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: uni, vertexShader: flowVS,
      fragmentShader: `varying vec2 u; uniform float grow, a; uniform vec3 col; void main(){ if (u.x > grow) discard; gl_FragColor = vec4(col, a * .22); \n#include <colorspace_fragment>\n }` }));
    core.frustumCulled = halo.frustumCulled = false; scene.add(core, halo);
    return (grow, a, time, dir = 1) => { core.visible = halo.visible = a > 0.01 && grow > 0.001; uni.grow.value = grow; uni.a.value = a; uni.time.value = time; uni.dir.value = dir; };
  }
  const fPV = flow(PV, '#ffb02e'), fHome = flow(HOME, '#ffb02e'), fHomeUp = flow(HOMEUP, '#ffb02e'), fOutA = flow(OUTA, '#4fb7ff'), fOutB = flow(OUTB, '#4fb7ff'), fBatt = flow(BATT, '#7ee2a0');

  // Lamp glows
  const doorGlow = glowAt(V(0.7, 3.1, 4.6), '#ffb45a', 2.6), lampGlows = bulbs.map((p) => glowAt(p, '#ffd9a0', 3.4));
  const bulbMat = new T.MeshBasicMaterial({ color: '#fff' });
  bulbs.forEach((p) => { const m = new T.Mesh(new T.BoxGeometry(0.2, 0.04, 0.42), bulbMat); m.position.copy(p); scene.add(m); });
  const invGlow = glowAt(V(EX + 0.4, 2.2, 1.0), '#ffb648', 1.9);

  scene.add(b.build(boxMat));
  const glassMat = new T.MeshPhongMaterial({ color: '#ffffff', specular: '#6f8fc0', shininess: 90 });
  scene.add(glassBoxes.build(glassMat));

  /* ---------- Drawing one moment ---------- */

  const now = { top: sky.top.value, mid: sky.mid.value, hor: sky.hor.value, light: new T.Color(), sky: fill.color, ground: fill.groundColor };
  const dir = V(0, 0, 0), moonLight = V(-0.5, 0.72, 0.62).normalize(), c1 = new T.Color(), c2 = new T.Color(), tmp = V(0, 0, 0);
  const DAYGLASS = new T.Color('#2b4468'), DARKGLASS = new T.Color('#0b1024'), WARMGLASS = new T.Color('#ffb658');
  const size = { w: 1, h: 1, tall: false };
  let sunSpot = null; // where the logo wants the sun in the last scene, as fractions of the screen

  function resize(w, h, ratio) {
    size.w = w; size.h = h; size.tall = h > w;
    renderer.setPixelRatio(ratio); renderer.setSize(w, h, false);
    cam.aspect = w / h;
  }

  function render(t) {
    const finale = t >= FINALE;
    const [rise, pale] = dawn(t);
    if (finale) dir.copy(DAWN).setY(rise).normalize(); else sunDir(sunAngle(t)[0], dir);
    const height = finale ? pale : dir.y;
    look(height, now);

    // Sun and moon share one light; it swaps over while it is almost off
    const isMoon = height < -0.03;
    sun.color.copy(now.light); sun.intensity = now.power * (isMoon ? 1 : clamp(height / 0.06 + 0.1));
    sun.position.copy(isMoon ? moonLight : tmp.copy(dir).setY(Math.max(dir.y, 0.07)).normalize()).multiplyScalar(42).add(sun.target.position);
    fill.intensity = now.fill;
    scene.fog.color.copy(now.hor).lerp(now.mid, 0.25);
    scene.fog.far = 210 + 60 * clamp(height);

    const night = 1 - clamp((height + 0.22) / 0.24);
    sky.sun.value.copy(dir); sky.glow.value = now.glow; sky.disc.value = finale ? 1 : clamp((height + 0.06) * 20); sky.hot.value = finale ? 1 : 0; sky.night.value = night; sky.cloud.value = now.cloud; sky.drift.value = t * 0.006;
    sky.tint.value.set('#ff3d14').lerp(c1.set('#ffd59a'), clamp(height * 1.8));
    hills.forEach(({ mesh, haze }) => mesh.material.color.set('#3b4a72').lerp(c1.set('#0c1330'), night * 0.85).lerp(c2.copy(now.hor).lerp(now.mid, 0.35), haze * (0.75 - 0.25 * night)));

    // House and street lights. The power cut runs along the street from the far end.
    const dusk = 1 - clamp((height + 0.02) / 0.2);
    const cut = finale ? 0 : ramp(t, 42.9, 44.1);
    const gridLight = (x) => dusk * (1 - clamp(cut * 9 - clamp((70 - x) / 140) * 7));
    const homeLit = finale ? 0.25 : dusk * (t < 9 ? 0.86 : 1);
    paneMat.opacity = clamp(homeLit * 1.1); panes.forEach((p) => { p.visible = homeLit > 0.02; });
    const L = homeLit * homeLit;
    porch.intensity = 26 * L; balconyLight.intensity = 15 * L; sideLight.intensity = 12 * L; doorGlow.material.opacity = 0.55 * L;
    lampLight.intensity = 46 * gridLight(11);
    lampGlows.forEach((s, i) => { s.material.opacity = 0.9 * gridLight(poles[i]); });
    bulbMat.color.set('#777c8c').lerp(c1.set('#fff3d8'), gridLight(11));
    townWindows.forEach((w, i) => {
      const lit = w[6] ? gridLight(w[0]) : 0;
      c1.lerpColors(DARKGLASS, DAYGLASS, 1 - dusk).lerp(WARMGLASS, lit * 0.92); town.setColorAt(i, c1);
    });
    town.instanceColor.needsUpdate = true;
    meterLed.material.opacity = t < 8 ? 0.45 + 0.55 * (Math.sin(t * 9) > 0.2 ? 1 : 0) : 0;
    muggu.material.opacity = clamp(ramp(t, 8.2, 10)) * 0.9 * (finale ? 0 : 1);

    // Survey
    const sv = between(t, 7.9, 15.1, 0.8);
    markMat.opacity = sv; ruleFront(sv ? out(ramp(t, 8.8, 10)) : 0); ruleSide(sv ? out(ramp(t, 9.3, 10.5)) : 0);
    const arcGrow = ease(ramp(t, 10.4, 12.6)), arcA = between(t, 10.4, 16.6, 0.8);
    sunPath.visible = arcA > 0.01; pathMat.uniforms.grow.value = arcGrow; pathMat.uniforms.a.value = arcA;
    bead.visible = beadGlow.visible = arcA > 0.01; arcCurve.getPoint(clamp(arcGrow, 0, 1), bead.position); bead.scale.setScalar(Math.max(arcA, 0.001)); beadGlow.position.copy(bead.position); beadGlow.material.opacity = arcA * 0.8;
    surveyor.g.visible = t > 7.4 && t < 15.6;
    surveyor.g.position.set(-0.9 + 1.2 * ease(ramp(t, 11, 13.5)), ROOF + 0.04, 1.9); surveyor.g.rotation.y = -0.55 + 0.6 * ease(ramp(t, 11, 13)) + Math.sin(t * 0.9) * 0.05;

    // Layout, frame, panels, wiring
    outlines.forEach((o, i) => {
      const k = out(ramp(t, 14.6 + i * 0.17, 15.2 + i * 0.17)), gone = ramp(t, 19.3 + i * 0.3, 19.7 + i * 0.3);
      o.visible = k > 0 && gone < 1 && !finale; o.scale.setScalar(Math.max(0.001, 0.7 + 0.3 * k)); o.children[4].material.opacity = 0.22 * k * (1 - gone);
    });
    lineMat.opacity = 1 - ramp(t, 22.2, 22.8);
    const fr = finale ? 1 : ease(ramp(t, 17.6, 19)); frame.visible = fr > 0; frame.scale.y = Math.max(fr, 0.001);
    panels.forEach((p) => {
      const { seat, mat, n } = p.userData, s = finale ? 1 : ramp(t, 18.5 + n * 0.3, 19.6 + n * 0.3), k = out(s);
      p.visible = s > 0; p.position.copy(seat); p.position.y += (1 - k) * 4.4; p.position.x += (1 - k) * 0.5; p.rotation.set(TILT + (1 - k) * 0.35, 0, (1 - k) * -0.22);
      const sweep = Math.exp(-Math.pow((t - 23.2 - n * 0.06) * 3, 2)), work = between(t, 26.4, 37, 1) * (0.1 + 0.07 * Math.sin(t * 3.2 - n * 0.7));
      mat.emissiveIntensity = finale ? 0 : sweep * 0.55 + work;
    });
    const crewOn = t > 17.4 && t < 23.6; crewA.g.visible = crewB.g.visible = crewOn;
    if (crewOn) {
      const step = clamp((t - 18.9) / 3, 0, 1), row = ease(ramp(t, 20, 20.6)), x = X0 + 0.3 + ((step * 2) % 1) * 4.2, work = Math.sin(t * 5) * 0.12;
      crewA.g.position.set(Math.min(x, 2.3), ROOF + 0.04, 3.1 - row * 2.95); crewA.g.rotation.y = Math.PI; crewA.arms.forEach((m, i) => m.rotation.set(-1.75 + (i ? work : -work), 0, 0));
      crewB.g.position.set(2.75, ROOF + 0.04, 1.5 - row * 2); crewB.g.rotation.y = -Math.PI / 2; crewB.arms.forEach((m, i) => m.rotation.set(-1.3 + (i ? -work : work), 0, 0));
    }
    const gr = finale ? 1 : out(ramp(t, 22.6, 23.5)); gear.visible = gr > 0; gear.position.x = (1 - gr) * 0.5; mast.visible = gr > 0; mast.scale.setScalar(Math.max(gr, 0.001));
    const bt = ease(ramp(t, 40.4, 41.2)); battery.visible = bt > 0 && !finale; battery.position.x = (1 - bt) * 0.6;
    levels.forEach((m, i) => { m.material.opacity = 0.35 + 0.65 * clamp(Math.sin(t * 2.4 - i * 0.8) * 0.5 + 0.7); });

    // Power
    const on = finale ? 0 : between(t, 26.6, 37.2, 0.8);
    fPV(ease(ramp(t, 26.6, 28.2)), on, t); fHome(ease(ramp(t, 28.1, 28.9)), on, t); fHomeUp(ease(ramp(t, 28.3, 29.5)), on, t);
    fOutA(ease(ramp(t, 30, 30.8)), on, t); fOutB(ease(ramp(t, 30.7, 32.4)), on, t);
    const store = finale ? 0 : between(t, 43.6, 48, 0.5);
    fBatt(1, store, t, -1); if (store > 0) { fHome(1, store, t); fHomeUp(1, store, t); }
    invGlow.material.opacity = on * ramp(t, 28, 28.4) * 0.5 + store * 0.45; invGlow.visible = invGlow.material.opacity > 0.01;

    // Camera
    const wide = !size.tall;
    cam.clearViewOffset();
    if (finale) {
      // Over the panels, towards the sunrise
      const u = ease(ramp(t, FINALE, END));
      cam.position.set(-6.2 + u * 0.5, 9.1 + u * 0.35, 5.6 - u * 0.4); cam.fov = wide ? 34 : 50;
      tmp.copy(DAWN).multiplyScalar(50).add(cam.position); tmp.y += 1.5; cam.lookAt(tmp);
      cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      if (sunSpot) {
        const p = DAWN.clone().setY(0.112).normalize().multiplyScalar(300).add(cam.position).project(cam);
        cam.setViewOffset(size.w, size.h, ((p.x + 1) / 2 - sunSpot.x) * size.w, ((1 - p.y) / 2 - sunSpot.y) * size.h, size.w, size.h);
      }
    } else {
      const [az, y, dist, tx, ty, tz, lens] = camera(t), r = az * Math.PI / 180;
      cam.position.set(tx + Math.sin(r) * dist, y, tz + Math.cos(r) * dist);
      const least = 2 * Math.atan(Math.tan(37 * Math.PI / 360) / cam.aspect) * 180 / Math.PI;
      cam.fov = Math.max(lens, least);
      cam.lookAt(tx, ty, tz);
      // Leave room for the words: lower left on wide screens, below on phones
      const sx = wide ? 0.165 * clamp((cam.aspect - 1) / 0.6) : 0, sy = wide ? 0.05 : 0.13 - 0.1 * Math.max(between(t, -3, 7.2, 1.2), between(t, 33, 40.6, 1.2)); // lower while the bill is above the house
      cam.setViewOffset(size.w, size.h, -sx * size.w, sy * size.h, size.w, size.h);
    }
    dome.position.copy(cam.position);
    renderer.render(scene, cam);
  }

  // Screen position of a point in the scene, for the labels
  function project(p) {
    tmp.copy(p).project(cam);
    return { x: (tmp.x + 1) / 2 * size.w, y: (1 - tmp.y) / 2 * size.h, ok: tmp.z < 1 };
  }

  return {
    resize, render, project,
    setSunSpot(s) { sunSpot = s; },
    points: {
      width: V(0, ROOF + 1.05, D / 2), depth: V(-W / 2, ROOF + 1.05, 0), path: arcPts[34].clone(),
      mast: V(3.85, ROOF + 4.1, -1.15), cable: V(EX + 0.12, 4.6, 1.0), dcdb: V(EX + 0.18, 2.93, 1.0), acdb: V(EX + 0.18, 2.13, 1.9),
      panels: V(1.6, LOW + 0.5, 1.72), inverter: V(EX + 0.26, 2.3, 1.0), home: V(EX + 0.1, 2.1, -1.9), meter: V(4.0, 1.75, D / 2 + 0.2), grid: V(11, 7.3, PZ), battery: V(EX + 0.36, 0.95, 1.0),
    },
    lose() { renderer.dispose(); renderer.forceContextLoss(); },
  };
}
