// The hero: a masala tin opens, its seven bowls rise and settle on a thali as seven dishes.
// It only draws while something is moving, so it costs nothing once the thali is set.
import {
  CanvasTexture, CircleGeometry, Color, DirectionalLight, DoubleSide, Group, HemisphereLight, LatheGeometry, Mesh, MeshBasicMaterial,
  MeshLambertMaterial, MeshMatcapMaterial, PerspectiveCamera, PlaneGeometry, Raycaster, Scene, SphereGeometry, SRGBColorSpace,
  TextureLoader, Vector2, WebGLRenderer, type Texture,
} from 'three';

export const DURATION = 4.3;

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from));
const inOut = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const out = (x: number) => 1 - (1 - x) ** 3;
const land = (x: number) => (x < 0.8 ? out(x / 0.8) : 1 - Math.sin(((x - 0.8) / 0.2) * Math.PI) * 0.035);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** Hands the main thread back for a moment, so setting up never blocks a tap or a scroll. */
const breathe = () => new Promise<void>((done) => setTimeout(done));

/** Brushed steel, painted as a matcap so it needs no lights or reflections. */
function steel(): Texture {
  const c = Object.assign(document.createElement('canvas'), { width: 256, height: 256 });
  const g = c.getContext('2d')!;
  const base = g.createLinearGradient(40, 0, 200, 256);
  for (const [at, colour] of [[0, '#FFFFFF'], [0.28, '#DCE3E4'], [0.46, '#AEB8BB'], [0.54, '#6F7A7F'], [0.62, '#B9C2C3'], [0.8, '#E8D9A8'], [1, '#8A6A2A']] as const) base.addColorStop(at, colour);
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  const glow = g.createRadialGradient(88, 70, 4, 88, 70, 74);
  glow.addColorStop(0, 'rgba(255,255,255,.95)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, 256, 256);
  const edge = g.createRadialGradient(128, 128, 96, 128, 128, 130);
  edge.addColorStop(0, 'rgba(59,15,43,0)');
  edge.addColorStop(1, 'rgba(59,15,43,.55)');
  g.fillStyle = edge;
  g.fillRect(0, 0, 256, 256);
  return srgb(new CanvasTexture(c));
}

function srgb<T extends Texture>(t: T): T {
  t.colorSpace = SRGBColorSpace;
  return t;
}

function speckle(colour: string): Texture {
  const c = Object.assign(document.createElement('canvas'), { width: 128, height: 128 });
  const g = c.getContext('2d')!;
  g.fillStyle = colour;
  g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = i % 2 ? 'rgba(255,235,200,.16)' : 'rgba(30,5,10,.2)';
    g.fillRect((i * 53.7) % 128, (i * 97.3 + (i % 7) * 11) % 128, 1.8, 1.8);
  }
  return srgb(new CanvasTexture(c));
}

function shadowTexture(): Texture {
  const c = Object.assign(document.createElement('canvas'), { width: 128, height: 128 });
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(64, 64, 20, 64, 64, 64);
  r.addColorStop(0, 'rgba(62,30,8,.55)');
  r.addColorStop(0.6, 'rgba(62,30,8,.22)');
  r.addColorStop(1, 'rgba(62,30,8,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

const lathe = (points: [number, number][], segments: number) => new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), segments);

export interface HeroScene {
  seek(t: number): void;
  play(): void;
  select(index: number | null): void;
  tilt(x: number, y: number): void;
  pick(x: number, y: number): number | null;
  resize(): void;
  dispose(): void;
}

export async function createScene(canvas: HTMLCanvasElement, bowls: { surface: string; colour: string }[]): Promise<HeroScene> {
  const loader = new TextureLoader();
  const surfaces = await Promise.all(bowls.map((b) => loader.loadAsync(b.surface).then(srgb)));

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setClearColor(0x000000, 0);
  renderer.debug.checkShaderErrors = false; // Checking makes the browser wait for each shader.
  await breathe();
  const scene = new Scene();
  const camera = new PerspectiveCamera(27, 1, 1, 40);
  camera.position.set(0, 12.6, 10.4);
  camera.lookAt(0, -0.05, 0.1);
  const sun = new DirectionalLight(0xfff2dc, 2.6);
  sun.position.set(-4, 8, 3);
  scene.add(new HemisphereLight(0xffffff, 0x6b3a10, 1.5), sun);

  const root = new Group();
  scene.add(root);
  const metal = new MeshMatcapMaterial({ matcap: steel(), side: DoubleSide });
  const shade = shadowTexture();
  const shadowOf = (size: number) => {
    const m = new Mesh(new PlaneGeometry(size, size), new MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    return m;
  };

  // One vessel plays both parts: tall and narrow it is the tin, flat and wide it is the thali.
  const ground = shadowOf(6.4);
  ground.position.set(0.18, -0.02, 0.22);
  const tin = new Mesh(lathe([[0, 0.06], [2.08, 0.06], [2.16, 0.14], [2.18, 0.95], [2.2, 1], [2.28, 1], [2.3, 0.95], [2.28, 0.08], [2.2, 0], [0, 0]], 72), metal);
  root.add(ground, tin);

  await breathe();

  const lidMetal = metal.clone();
  lidMetal.transparent = true;
  const lid = new Group();
  lid.add(
    new Mesh(lathe([[2.36, -0.16], [2.38, 0], [2.3, 0.08], [1.9, 0.12], [1.82, 0.17], [0.9, 0.25], [0, 0.27]], 72), lidMetal),
    new Mesh(lathe([[0.1, 0.24], [0.12, 0.38], [0.3, 0.46], [0.32, 0.54], [0.2, 0.62], [0, 0.64]], 32), lidMetal),
  );
  root.add(lid);

  const bowlShape = lathe([[0, 0.03], [0.4, 0.03], [0.55, 0.14], [0.605, 0.4], [0.625, 0.43], [0.65, 0.42], [0.65, 0.38], [0.59, 0.1], [0.44, 0], [0, 0]], 44);
  const moundShape = new SphereGeometry(0.6, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  const mound = moundShape.attributes.position;
  const moundUv = moundShape.attributes.uv;
  for (let i = 0; i < mound.count; i++) moundUv.setXY(i, mound.getX(i) / 1.2 + 0.5, mound.getZ(i) / 1.2 + 0.5);
  const foodShape = new CircleGeometry(0.6, 44);

  await breathe();

  const items = bowls.map((b, i) => {
    const group = new Group();
    const spice = new Mesh(moundShape, new MeshLambertMaterial({ map: speckle(b.colour), color: new Color(1.15, 1.15, 1.15) }));
    spice.position.y = 0.3;
    const food = new Mesh(foodShape, new MeshBasicMaterial({ map: surfaces[i] }));
    food.rotation.x = -Math.PI / 2;
    group.add(new Mesh(bowlShape, metal), spice, food);
    group.userData.index = i;
    const shadow = shadowOf(1.9);
    root.add(group, shadow);
    return { group, spice, food, shadow, angle: i === 0 ? 0 : ((i - 1) / 6) * Math.PI * 2 + Math.PI / 6, ring: i === 0 ? 0 : 1, lift: 0 };
  });

  let time = 0;
  let playing = false;
  let selected: number | null = null;
  let last = 0;
  let frame = 0;
  const tiltNow = new Vector2();
  const tiltTo = new Vector2();

  function pose(t: number) {
    const up = inOut(span(t, 0.1, 1.05));
    lid.position.set(up * 1.1, 1.02 + up * 2.1, -up * 1.6);
    lid.rotation.set(-up * 0.55, 0, -up * 0.3);
    lidMetal.opacity = 1 - span(t, 0.65, 1.05);
    lid.visible = lidMetal.opacity > 0.01;

    const flat = inOut(span(t, 1.35, 2.5));
    tin.scale.set(mix(1, 1.42, flat), mix(1, 0.24, flat), mix(1, 1.42, flat));
    ground.scale.setScalar(mix(0.86, 1.14, flat));
    const turn = inOut(span(t, 1.1, 3.7)) * (Math.PI / 3);

    items.forEach((it, i) => {
      const lateness = i * 0.09;
      const rise = inOut(span(t, 0.7 + lateness, 1.7 + lateness));
      const fall = land(span(t, 2.5 + lateness, 3.6 + lateness));
      const spread = inOut(span(t, 1.2, 2.7));
      const r = it.ring * mix(1.36, 2.02, spread);
      const y = mix(0.07, 1.45, rise) * (1 - fall) + 0.05 * fall + it.lift * 0.55;
      const x = Math.cos(it.angle + turn) * r;
      const z = Math.sin(it.angle + turn) * r;
      it.group.position.set(x, y, z);
      it.group.scale.setScalar(mix(0.98, 1.44, spread) * (1 + it.lift * 0.07));
      const cook = inOut(span(t, 1.7 + lateness, 2.5 + lateness));
      it.spice.scale.y = mix(0.62, 0.01, cook);
      it.spice.visible = cook < 0.98;
      it.food.position.y = mix(0.12, 0.335, cook);
      it.shadow.position.set(x + 0.1 + y * 0.12, 0.045, z + 0.12 + y * 0.12);
      it.shadow.scale.setScalar(mix(0.98, 1.44, spread) * (1 + y * 0.2));
      (it.shadow.material as MeshBasicMaterial).opacity = clamp(span(t, 1.4, 2.4) * (1 - y * 0.33));
    });
  }

  function draw() {
    root.rotation.set(tiltNow.y * 0.07, tiltNow.x * 0.16, 0);
    pose(time);
    renderer.render(scene, camera);
  }

  function step(now: number) {
    frame = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    let moving = false;
    if (playing) {
      time = Math.min(DURATION, time + dt);
      playing = time < DURATION;
      moving = playing;
    }
    const ease = 1 - Math.exp(-dt * 9);
    items.forEach((it, i) => {
      const goal = i === selected && time >= DURATION ? 1 : 0;
      it.lift += (goal - it.lift) * ease;
      if (Math.abs(goal - it.lift) > 0.002) moving = true;
      else it.lift = goal;
    });
    tiltNow.lerp(tiltTo, ease);
    if (tiltNow.distanceTo(tiltTo) > 0.002) moving = true;
    draw();
    if (moving) wake();
  }

  function wake() {
    if (frame) return;
    frame = requestAnimationFrame(step);
  }
  function nudge() {
    if (!frame) last = performance.now();
    wake();
  }

  function fit() {
    const size = canvas.clientWidth || 600;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, size < 500 ? 1.75 : 2));
    renderer.setSize(size, size, false);
  }
  fit();
  await breathe();
  // Shaders compile in the background; the still image stays up until they are ready.
  await renderer.compileAsync(scene, camera);
  for (const t of surfaces) {
    renderer.initTexture(t);
    await breathe();
  }
  draw();

  const ray = new Raycaster();
  return {
    seek(t) {
      time = t;
      draw();
    },
    play() {
      playing = true;
      nudge();
    },
    select(index) {
      selected = index;
      nudge();
    },
    tilt(x, y) {
      tiltTo.set(x, y);
      nudge();
    },
    pick(x, y) {
      ray.setFromCamera(new Vector2(x, y), camera);
      const hit = ray.intersectObjects(items.map((i) => i.group), true)[0];
      return hit ? (hit.object.parent!.userData.index as number) : null;
    },
    resize() {
      fit();
      draw();
    },
    dispose() {
      cancelAnimationFrame(frame);
      scene.traverse((o) => {
        if (!(o instanceof Mesh)) return;
        o.geometry.dispose();
        const m = o.material as MeshBasicMaterial;
        m.map?.dispose();
        m.dispose();
      });
      metal.matcap?.dispose();
      renderer.dispose();
    },
  };
}
