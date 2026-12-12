import * as T from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { asset } from "./main";
gsap.registerPlugin(ScrollTrigger);
const smooth = (a: number, b: number, x: number) =>
  T.MathUtils.smoothstep(x, a, b);
function print(i: number) {
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 640;
  const g = c.getContext("2d")!;
  g.fillStyle = "#fffbee";
  g.fillRect(0, 0, c.width, c.height);
  g.textAlign = "center";
  g.fillStyle = ["#253e32", "#773e22", "#692e21"][i];
  const text = (s: string, y: number, font: string) => {
    g.font = font;
    g.fillText(s, 1024, y);
  };
  g.strokeStyle = "#ab8950";
  g.lineWidth = 3;
  for (const y of [16, 624]) g.fillRect(0, y, 2048, 2);
  g.beginPath();
  g.arc(1024, 118, 66, 0, Math.PI * 2);
  g.stroke();
  text("N", 137, "500 87px 'Cormorant Garamond',serif");
  g.fillStyle = "#947242";
  text(" A", 158, "italic 500 73px 'Cormorant Garamond',serif");
  g.fillStyle = ["#253e32", "#773e22", "#692e21"][i];
  text("Natural Aromas", 278, "500 90px 'Cormorant Garamond',serif");
  g.fillRect(973, 320, 102, 2);
  text(
    ["Zielona herbata", "Owoc pomarańczy", "Brzoskwinia"][i],
    417,
    "italic 500 79px 'Cormorant Garamond',serif",
  );
  text(
    i === 1 ? "P E E L I N G   D O   C I A Ł A" : "S Ó L   D O   K Ą P I E L I",
    490,
    "700 24px Manrope,sans-serif",
  );
  text(i === 1 ? "500 g" : "670 g", 558, "500 27px Manrope,sans-serif");
  for (const x of [0, 2048]) {
    g.save();
    g.translate(x, 320);
    g.strokeStyle = "#ac9157";
    g.beginPath();
    g.arc(0, 0, 168, 0, Math.PI * 2);
    g.stroke();
    g.font = "500 206px Cormorant Garamond";
    g.fillText("N", -35, 34);
    g.font = "italic 500 206px Cormorant Garamond";
    g.fillText("A", 40, 92);
    g.restore();
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
export function launch(el: HTMLElement, canvas: HTMLCanvasElement, i: number) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  const world = new T.Scene(),
    camera = new T.PerspectiveCamera(33, 1, 0.1, 80);
  const jar = new T.Group(),
    lid = new T.Group();
  world.add(jar);
  jar.add(lid);
  const pearl = new T.MeshStandardMaterial({
    color: [0x738a55, 0xeb993d, 0xc86c44][i],
    roughness: 0.2,
    metalness: 0.18,
  });
  const foil = new T.MeshStandardMaterial({
    color: 0xe9c997,
    roughness: 0.23,
    metalness: 0.85,
  });
  const edge = new T.MeshStandardMaterial({
    color: 0x815e30,
    roughness: 0.3,
    metalness: 0.8,
  });
  const label = print(i),
    paper = new T.MeshStandardMaterial({ map: label, roughness: 0.67 });
  function lathe(parent: T.Group, pts: number[][], mat: T.Material) {
    const mesh = new T.Mesh(
      new T.LatheGeometry(
        pts.map(([x, y]) => new T.Vector2(x, y)),
        112,
      ),
      mat,
    );
    parent.add(mesh);
    return mesh;
  }
  lathe(
    jar,
    [
      [0, -1.34],
      [0.87, -1.34],
      [0.95, -1.32],
      [0.992, -1.26],
      [1, -1.18],
      [1, 0.77],
      [0.99, 0.86],
      [0.94, 0.96],
      [0.82, 1.04],
      [0.81, 1.23],
      [0.76, 1.23],
      [0.76, 1.06],
      [0.01, 1.06],
    ],
    pearl,
  );
  lathe(
    jar,
    [
      [0.92, -1.328],
      [0.98, -1.298],
      [0.99, -1.26],
    ],
    edge,
  );
  lathe(
    jar,
    [
      [0.81, 1.09],
      [0.836, 1.11],
      [0.836, 1.14],
      [0.81, 1.16],
    ],
    foil,
  );
  const band = new T.Mesh(
    new T.CylinderGeometry(1.004, 1.004, 1.58, 144, 1, true),
    paper,
  );
  band.rotation.y = Math.PI;
  band.position.y = -0.19;
  jar.add(band);
  lathe(
    lid,
    [
      [0, 1.06],
      [0.87, 1.06],
      [0.909, 1.085],
      [0.91, 1.36],
      [0.9, 1.4],
      [0.86, 1.413],
      [0, 1.413],
    ],
    foil,
  );
  lathe(
    lid,
    [
      [0.909, 1.125],
      [0.914, 1.13],
      [0.914, 1.145],
      [0.909, 1.15],
    ],
    edge,
  );
  const ribs = new T.InstancedMesh(
    new T.BoxGeometry(0.008, 0.188, 0.008),
    foil,
    220,
  );
  const dummy = new T.Object3D();
  for (let n = 0; n < 220; n++) {
    const a = (n * Math.PI) / 110;
    dummy.position.set(0.91 * Math.sin(a), 1.26, 0.91 * Math.cos(a));
    dummy.rotation.y = a;
    dummy.updateMatrix();
    ribs.setMatrixAt(n, dummy.matrix);
  }
  lid.add(ribs);
  const studio = document.createElement("canvas");
  studio.width = 512;
  studio.height = 256;
  const g = studio.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 0, 256);
  for (const [a, b] of [
    [0, "#fff8e4"],
    [0.39, "#faf5dc"],
    [0.58, "#425442"],
    [1, "#e7d8b8"],
  ] as const)
    grad.addColorStop(a, b);
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 256);
  for (const x of [6, 85, 200, 280, 355, 460]) {
    g.fillStyle = "#1e201a";
    g.fillRect(x, 64, 18, 124);
    g.fillStyle = "white";
    g.fillRect(x + 20, 50, 29, 150);
  }
  const env = new T.CanvasTexture(studio);
  env.mapping = T.EquirectangularReflectionMapping;
  env.colorSpace = T.SRGBColorSpace;
  world.environment = env;
  world.add(new T.HemisphereLight(0xfffdf4, 0xe1e5d7, 0.85));
  const sun = new T.DirectionalLight(0xfff7e3, 1.72);
  sun.position.set(-5, 7, 4);
  world.add(sun);
  const rim = new T.DirectionalLight(0xfffffa, 2);
  rim.position.set(3, 3, -4);
  world.add(rim);
  const grains = new T.InstancedMesh(
    new T.DodecahedronGeometry(1),
    new T.MeshStandardMaterial({
      color: 0xfff9df,
      roughness: 0.28,
      flatShading: true,
      metalness: 0.3,
    }),
    300,
  );
  jar.add(grains);
  const dust = new T.InstancedMesh(
    new T.IcosahedronGeometry(1),
    new T.MeshStandardMaterial({
      color: 0xfffee8,
      roughness: 0.15,
      metalness: 0.36,
      flatShading: true,
      opacity: 0.87,
      transparent: true,
    }),
    128,
  );
  world.add(dust);
  const rand = (n: number) => Math.abs(Math.sin(n * 574.71) * 11113) % 1;
  for (let k = 0; k < 300; k++) {
    const angle = k * 2.4,
      r = Math.sqrt(rand(k)) * 0.738;
    dummy.position.set(
      Math.sin(angle) * r,
      1.18 + 0.09 * rand(k + 5) - 0.08 * r,
      Math.cos(angle) * r,
    );
    dummy.rotation.set(k, k * 3.1, k * 0.71);
    dummy.scale.setScalar(0.038 + 0.068 * rand(k + 6));
    dummy.updateMatrix();
    grains.setMatrixAt(k, dummy.matrix);
  }
  const lake = new T.TextureLoader().load(asset("lake"), () => {
    if (!dead) {
      uniforms.ready.value = 1;
      dirty = true;
    }
  });
  const uniforms = {
    lake: { value: lake },
    time: { value: 0 },
    zoom: { value: 0 },
    ratio: { value: 1 },
    ready: { value: 0 },
  };
  const water = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      depthWrite: false,
      depthTest: false,
      vertexShader:
        "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}",
      fragmentShader: `varying vec2 v;uniform sampler2D lake;uniform float zoom,time,ratio,ready;
 void main(){if(ready<.5)discard;vec2 uv=v;
 uv.x=(uv.x-.5)*min(1.,ratio/1.777)+.5+.23*max(0.,1.-ratio/1.777);
 uv=(uv-vec2(.65,.39))/(1.+zoom*.18)+vec2(.65,.39);
 float wet=1.-smoothstep(.24,.306,uv.y);
 vec2 d=(uv-vec2(.69,.17))*vec2(1.,3.8);
 float ring=sin(length(d)*98.-time*2.8)*exp(-length(d)*6.);
 uv.y+=wet*(.0018*sin(uv.y*310.+sin(uv.x*52.+time)+time*.8)+.012*ring);
 uv.x+=wet*.002*cos(uv.y*168.+time);
 vec3 c=texture2D(lake,uv).rgb;
 gl_FragColor=vec4(c+wet*ring*.18,1.);}`,
    }),
  );
  water.frustumCulled = false;
  water.renderOrder = -5;
  world.add(water);
  let clock = 0;
  let dead = false,
    visible = true,
    dirty = true,
    width = 0,
    height = 0,
    px = 0,
    p = 0,
    last = 0,
    frame = 0;
  const mq = matchMedia("(prefers-reduced-motion:reduce)");
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!height) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6, 1620 / width));
    renderer.setSize(width, height, false);
    uniforms.ratio.value = camera.aspect = width / height;
    camera.updateProjectionMatrix();
    dirty = true;
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) dirty = true;
  });
  io.observe(canvas);
  const model = { progress: 0 };
  const timeline = gsap.to(model, {
    progress: 1,
    duration: 1,
    paused: true,
    ease: "none",
  });
  const sync = () => {
    dirty = true;
  };
  const trigger = ScrollTrigger.create({
    trigger: el,
    start: "top top",
    end: () => "+=" + Math.max(1, el.offsetHeight - height),
    onUpdate: sync,
    onRefresh: sync,
  });
  window.addEventListener("scroll", sync, { passive: true });
  function draw(now: number) {
    if (dead) return;
    frame = requestAnimationFrame(draw);
    if (!visible || document.hidden || !width || !height) return;
    const still = mq.matches || el.offsetHeight <= height + 1;
    const paused = el.dataset.paused === "true";
    const pointer =
      still || paused ? 0 : Number(el.style.getPropertyValue("--tilt"));
    if (
      !dirty &&
      Math.abs(pointer - px) < 0.001 &&
      (paused || still || now - last < 40)
    )
      return;
    if (!paused) clock += Math.min(0.08, (now - last) / 1000);
    last = now;
    dirty = false;
    timeline.progress(
      still
        ? 0
        : T.MathUtils.clamp(
            -el.getBoundingClientRect().top /
              Math.max(1, el.offsetHeight - height),
            0,
            1,
          ),
    );
    p = model.progress;
    px += (pointer - px) * 0.26;
    const open = smooth(0.14, 0.46, p) - smooth(0.61, 0.86, p),
      close = smooth(0.02, 0.26, p) - smooth(0.27, 0.53, p);
    const mobile = width / height < 1.12 || width < 760;
    const t = still ? 0 : clock;
    uniforms.time.value = t;
    uniforms.zoom.value = p;
    const dist =
      (mobile ? 15.6 : 10.1) - close * (mobile ? 0.6 : 1.72) + open * 1.4;
    camera.position.set(0, 0.15 + open * 2.6, dist);
    camera.lookAt(0, 0, 0);
    const offset = mobile ? 0 : 0.18 * width;
    camera.setViewOffset(
      width,
      height,
      -offset,
      mobile ? height * 0.028 : height * 0.014,
      width,
      height,
    );
    jar.position.y = -0.56 * open + 0.032 * Math.sin(t * 1.35);
    jar.rotation.set(
      0.035 + open * 0.13,
      px * 0.62 +
        0.33 * Math.sin(p * 6.28) -
        Math.PI * 2 * smooth(0.6, 0.99, p),
      -0.145 + 0.28 * p + 0.09 * open,
    );
    lid.position.set(0.45 * open, 1.2 * open, 0);
    lid.rotation.set(0.18 * open, open * 4, -0.17 * open);
    for (let k = 0; k < 128; k++) {
      const angle = k * 2.39 + p * 3.8 + t * 0.09;
      const u = rand(k + 8),
        rad = 1.44 + u * 1.78;
      const x = rad * Math.cos(angle),
        z = rad * Math.sin(angle);
      const y = (rand(k + 46) - 0.5) * 3.95 + 0.19 * Math.sin(t + k);
      const burst = smooth(0.18, 0.48, p) - smooth(0.61, 0.88, p);
      dummy.position.set(
        x * (1 - 0.59 * burst),
        y * (1 - 0.71 * burst) + 1.55 * burst,
        z * (1 - 0.64 * burst),
      );
      const scale =
        (0.008 + rand(k + 20) ** 3 * 0.062) *
        (0.28 + burst * 1.45 + close * 0.9);
      dummy.scale.set(scale, scale * 0.76, scale * 0.87);
      dummy.rotation.set(k + p * 9, k * 3 + t * 0.25, k * 7 + p * 3);
      dummy.updateMatrix();
      dust.setMatrixAt(k, dummy.matrix);
    }
    dust.instanceMatrix.needsUpdate = true;
    renderer.render(world, camera);
    canvas.dataset.progress = p.toFixed(3);
    canvas.dataset.open = open.toFixed(3);
    if (uniforms.ready.value) el.classList.add("ready8");
  }
  frame = requestAnimationFrame(draw);
  const lost = () => {
    el.classList.remove("ready8");
    visible = false;
  };
  canvas.addEventListener("webglcontextlost", lost);
  return () => {
    dead = true;
    cancelAnimationFrame(frame);
    io.disconnect();
    observer.disconnect();
    window.removeEventListener("scroll", sync);
    trigger.kill();
    timeline.kill();
    canvas.removeEventListener("webglcontextlost", lost);
    world.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose();
        o.material.dispose();
        if (o instanceof T.InstancedMesh) o.dispose();
      }
    });
    env.dispose();
    label.dispose();
    lake.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    el.classList.remove("ready8");
  };
}
