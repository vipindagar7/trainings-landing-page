// The 3D chocolate bar in the hero, drawn live with three.js.
// Loaded only in the browser, by components/site/chocolate-bar.jsx.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import gsap from "gsap";

const LENGTH = 4.3; // each half, along x
const WIDTH = 2.7; // front to back, along z
const BASE = 0.34; // height of the lower step
const HEIGHT = 0.98;
const CHOCOLATE = "#6f3a22";

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const round = (t) => {
  const v = clamp01(t);
  return Math.sqrt(1 - (1 - v) * (1 - v)); // rounded, like moulded chocolate
};

// Repeatable random numbers, so the bar breaks the same way every time.
function random(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Where the bar cracks: a jagged line across its width. */
const crackAt = (() => {
  const next = random(41);
  const jag = (count, amount) => {
    const points = Array.from({ length: count }, () => (next() - 0.5) * amount);
    return (z) => {
      const t = clamp01(z / WIDTH + 0.5) * (count - 1);
      const i = Math.min(count - 2, Math.floor(t));
      return points[i] + (points[i + 1] - points[i]) * (t - i);
    };
  };
  const [wide, small, fine] = [jag(6, 0.42), jag(17, 0.13), jag(71, 0.045)];
  return (z) => wide(z) + small(z) + fine(z);
})();

/** Distance inside a rounded rectangle centred on the crack. Negative is outside. */
function inside(x, z) {
  const r = 0.16;
  const qx = Math.abs(x) - LENGTH + r;
  const qz = Math.abs(z) - WIDTH / 2 + r;
  return r - Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) - Math.min(Math.max(qx, qz), 0);
}

/** Letters pressed into the top, read from a blurred canvas. */
function engraving(lines, size) {
  const w = 1024;
  const h = Math.round((w * WIDTH) / LENGTH);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, w, h);
  ctx.filter = "blur(3px)";
  ctx.fillStyle = "#fff";
  ctx.font = `800 ${size}px Poppins, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  lines.forEach((line, i) =>
    ctx.fillText(line, w * 0.51, h / 2 + (i - (lines.length - 1) / 2) * size * 1.02 + size * 0.05)
  );
  const { data } = ctx.getImageData(0, 0, w, h);
  return (u, v) => {
    const x = clamp01(u) * (w - 1);
    const y = clamp01(v) * (h - 1);
    const [x0, y0] = [Math.floor(x), Math.floor(y)];
    const [x1, y1] = [Math.min(w - 1, x0 + 1), Math.min(h - 1, y0 + 1)];
    const at = (px, py) => data[(py * w + px) * 4] / 255;
    const top = at(x0, y0) + (at(x1, y0) - at(x0, y0)) * (x - x0);
    const low = at(x0, y1) + (at(x1, y1) - at(x0, y1)) * (x - x0);
    return top + (low - top) * (y - y0);
  };
}

function heightAt(x, z, letters, side) {
  const d = inside(x, z);
  let h = BASE * round(d / 0.09) + (HEIGHT - BASE) * round((d - 0.24) / 0.34);
  if (letters && d > 0.5) {
    const u = side < 0 ? (x + LENGTH) / LENGTH : x / LENGTH;
    h -= 0.1 * letters(u, z / WIDTH + 0.5);
  }
  return h;
}

/** A grid of points turned into a surface. */
function surface(nu, nv, place, flip) {
  const position = new Float32Array((nu + 1) * (nv + 1) * 3);
  const uv = new Float32Array((nu + 1) * (nv + 1) * 2);
  const index = new Uint32Array(nu * nv * 6);
  let p = 0;
  let t = 0;
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      const point = place(i / nu, j / nv);
      position.set(point, p);
      uv.set([i / nu, j / nv], t);
      p += 3;
      t += 2;
    }
  }
  let k = 0;
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i;
      const [b, c, d] = [a + 1, a + nu + 1, a + nu + 2];
      index.set(flip ? [a, b, c, b, d, c] : [a, c, b, b, c, d], k);
      k += 6;
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geometry.setIndex(new THREE.BufferAttribute(index, 1));
  geometry.computeVertexNormals();
  return geometry;
}

function canvasTexture(width, height, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d"), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** The inside of the bar: wafer sheets with cocoa cream between them. */
function waferTexture() {
  return canvasTexture(1024, 384, (ctx, w, h) => {
    const next = random(7);
    ctx.fillStyle = CHOCOLATE;
    ctx.fillRect(0, 0, w, h);

    // v = 0 is the bottom of the bar; canvas y runs the other way
    const left = w * 0.15;
    const right = w * 0.85;
    const top = h * 0.17;
    const bottom = h * 0.87;
    const sheets = 4;
    const step = (bottom - top) / sheets;
    ctx.fillStyle = "#5d2c17";
    ctx.fillRect(left, top, right - left, bottom - top);

    for (let s = 0; s < sheets; s++) {
      const y = top + s * step;
      const tall = step * 0.76;
      ctx.fillStyle = "#e9bd7e";
      ctx.fillRect(left, y, right - left, tall);
      // Air pockets
      for (let x = left + 4; x < right - 16; x += 17 + next() * 11) {
        const ph = tall * (0.34 + next() * 0.26);
        ctx.fillStyle = next() > 0.35 ? "#a9682f" : "#c58a48";
        ctx.beginPath();
        ctx.ellipse(x + 8, y + tall / 2 + (next() - 0.5) * 7, 5 + next() * 4, ph / 2, next() - 0.5, 0, 7);
        ctx.fill();
      }
      ctx.fillStyle = "#f7d8a4";
      ctx.fillRect(left, y, right - left, 4);
      ctx.fillRect(left, y + tall - 4, right - left, 4);
    }
    for (let i = 0; i < 1500; i++) {
      ctx.fillStyle = next() > 0.5 ? "rgba(255,232,190,.35)" : "rgba(70,30,10,.28)";
      ctx.fillRect(next() * w, next() * h, 1 + next() * 4, 1 + next() * 3);
    }
  });
}

function buildHalf(side, letters, materials, detail) {
  const half = new THREE.Group();

  const top = surface(
    Math.round(400 * detail),
    Math.round(230 * detail),
    (u, v) => {
      const z = (v - 0.5) * WIDTH;
      const crack = crackAt(z);
      const x = side < 0 ? -LENGTH + u * (LENGTH + crack) : crack + u * (LENGTH - crack);
      return [x, heightAt(x, z, letters, side), z];
    },
    false
  );
  // Darken the pressed letters a little, the way light falls into them
  const points = top.attributes.position;
  const shade = new Float32Array(points.count * 3);
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i);
    const z = points.getZ(i);
    const u = side < 0 ? (x + LENGTH) / LENGTH : x / LENGTH;
    const depth = inside(x, z) > 0.5 ? letters(u, z / WIDTH + 0.5) : 0;
    shade.fill(1 - 0.5 * depth, i * 3, i * 3 + 3);
  }
  top.setAttribute("color", new THREE.BufferAttribute(shade, 3));

  const next = random(side < 0 ? 11 : 23);
  const nz = 110;
  const ny = 36;
  const rough = Array.from({ length: (nz + 1) * (ny + 1) }, () => next());
  const broken = surface(
    nz,
    ny,
    (u, v) => {
      const z = (u - 0.5) * WIDTH;
      const crack = crackAt(z);
      const edge = Math.min(u, 1 - u, v, 1 - v) > 0.02;
      const dent = edge ? 0.02 + 0.1 * rough[Math.round(v * ny) * (nz + 1) + Math.round(u * nz)] : 0;
      return [crack + side * dent, v * heightAt(crack, z), z];
    },
    side > 0
  );

  for (const [geometry, material] of [[top, materials.chocolate], [broken, materials.wafer]]) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.position.x = -side * LENGTH; // measure from the outer end, so it tips from there
    if (material === materials.wafer) half.userData.broken = mesh;
    half.add(mesh);
  }
  half.position.x = side * LENGTH;
  return half;
}

export async function createChocolateScene(canvas, { reducedMotion = false } = {}) {
  await document.fonts.load('800 100px "Poppins"', "BREAKINTOSKILLS");

  const small = Math.min(window.innerWidth, window.innerHeight) < 640;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.03).texture;
  scene.environmentIntensity = 0.55;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(24, 2.2, 1, 60);
  camera.position.set(0, 11.6, 12.6);
  camera.lookAt(0, 0.32, 0.1);

  const sun = new THREE.DirectionalLight("#fff3e2", 3.1);
  sun.position.set(-5, 9, 3.5);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
  sun.shadow.radius = 7;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 6, bottom: -6, near: 1, far: 26 });
  scene.add(sun);
  const fill = new THREE.DirectionalLight("#ffd9c2", 0.7);
  fill.position.set(6, 3, 8);
  scene.add(fill);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.ShadowMaterial({ color: "#6b2f14", opacity: 0.26 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Soft shade where the bar meets the table
  const contact = canvasTexture(512, 256, (ctx, w, h) => {
    ctx.filter = "blur(26px)";
    ctx.fillStyle = "rgba(74,30,10,.62)";
    ctx.fillRect(72, 66, w - 144, h - 132);
  });
  const contactPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(LENGTH * 2 + 3.1, WIDTH + 2.7),
    new THREE.MeshBasicMaterial({ map: contact, transparent: true, depthWrite: false, toneMapped: false })
  );
  contactPlane.rotation.x = -Math.PI / 2;
  contactPlane.position.set(0, 0.004, 0.12);
  scene.add(contactPlane);

  const wafer = waferTexture();
  const materials = {
    chocolate: new THREE.MeshPhysicalMaterial({
      color: CHOCOLATE,
      vertexColors: true,
      roughness: 0.46,
      clearcoat: 0.25,
      clearcoatRoughness: 0.45,
    }),
    wafer: new THREE.MeshStandardMaterial({ map: wafer, bumpMap: wafer, bumpScale: 3, roughness: 0.9 }),
    crumb: new THREE.MeshStandardMaterial({ roughness: 0.7 }),
  };

  const bar = new THREE.Group();
  scene.add(bar);
  const detail = small ? 0.75 : 1;
  const leftHalf = buildHalf(-1, engraving(["BREAK"], 236), materials, detail);
  const rightHalf = buildHalf(1, engraving(["INTO", "SKILLS"], 206), materials, detail);
  bar.add(leftHalf, rightHalf);

  // Crumbs that fly out of the crack and settle on the table
  const COUNT = 46;
  const next = random(5);
  const crumbs = new THREE.InstancedMesh(
    new THREE.TetrahedronGeometry(0.1, 1),
    materials.crumb,
    COUNT
  );
  crumbs.castShadow = true;
  const flight = Array.from({ length: COUNT }, (_, i) => {
    crumbs.setColorAt(i, new THREE.Color(next() > 0.45 ? "#e3b271" : CHOCOLATE));
    return {
      z: (next() - 0.5) * WIDTH * 0.9,
      y: 0.3 + next() * 0.5,
      vx: (next() - 0.5) * 2.4,
      vy: 2 + next() * 4.2,
      vz: (next() - 0.35) * 2.8,
      spin: next() * 9,
      size: 0.3 + next() * next() * 1.3,
      flat: 0.45 + next() * 0.55,
    };
  });
  bar.add(crumbs);

  const state = { open: 0, bend: 0, crumbs: 0, turnX: 0, turnY: 0, broken: false };
  const matrix = new THREE.Matrix4();
  const spin = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const spot = new THREE.Vector3();
  const size = new THREE.Vector3();

  function pose() {
    const { open, bend } = state;
    leftHalf.position.x = -LENGTH - 0.36 * open;
    rightHalf.position.x = LENGTH + 0.36 * open;
    for (const half of [leftHalf, rightHalf]) half.userData.broken.visible = open > 0.002;
    // The broken ends lift and turn towards the viewer, as on the poster
    leftHalf.rotation.set(0, -0.1 * open, 0.13 * open + bend);
    rightHalf.rotation.set(0, 0.13 * open, -0.1 * open - bend);
    leftHalf.position.z = -0.1 * open;
    rightHalf.position.z = -0.5 * open;
    contactPlane.scale.x = 1 + 0.1 * open;
    contactPlane.material.opacity = 1 - 0.35 * open;
    contactPlane.rotation.z = bar.rotation.y;

    bar.rotation.set(state.turnX, 0.07 + state.turnY, 0);
    // Keep the lowest edge on the table while it is tilted by hand
    bar.position.y = Math.abs(Math.sin(state.turnX)) * (WIDTH / 2);

    crumbs.visible = state.crumbs > 0;
    if (crumbs.visible) {
      const t = state.crumbs;
      flight.forEach((c, i) => {
        const land = (c.vy + Math.sqrt(c.vy * c.vy + 2 * 9.8 * c.y)) / 9.8;
        const s = Math.min(t, land);
        spot.set(c.vx * s, Math.max(0.03, c.y + c.vy * s - 4.9 * s * s), c.z + c.vz * s);
        spin.setFromEuler(euler.set(c.spin * s, c.spin * s * 0.7, 0));
        size.setScalar(c.size * Math.min(1, t * 14));
        size.y *= c.flat;
        crumbs.setMatrixAt(i, matrix.compose(spot, spin, size));
      });
      crumbs.instanceMatrix.needsUpdate = true;
    }
  }

  // Draw only when something moved, so an idle page uses no battery.
  let queued = 0;
  let gone = false;
  const draw = () => {
    queued = 0;
    if (gone) return;
    pose();
    renderer.render(scene, camera);
  };
  const redraw = () => {
    if (!queued && !gone) queued = requestAnimationFrame(draw);
  };

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    draw();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  const to = (values, options) =>
    gsap.to(state, { ...values, onUpdate: redraw, ...options });

  return {
    /** Snap the bar in two. onSnap runs at the moment it cracks. */
    snap(onSnap) {
      state.broken = true;
      gsap.killTweensOf(state, "open,bend,crumbs");
      if (reducedMotion) {
        Object.assign(state, { open: 1, bend: 0, crumbs: 3 });
        redraw();
        onSnap?.();
        return;
      }
      state.crumbs = 0;
      gsap
        .timeline({ onUpdate: redraw })
        .to(state, { bend: 0.03, duration: 0.22, ease: "power2.in" })
        .call(() => onSnap?.())
        .to(state, { bend: 0, duration: 0.12 })
        .to(state, { open: 1, duration: 0.75, ease: "back.out(2.2)" }, "<")
        .to(state, { crumbs: 1.7, duration: 1.7, ease: "none" }, "<");
    },
    /** Put the halves back together. */
    join() {
      state.broken = false;
      gsap.killTweensOf(state, "open,bend,crumbs");
      to(
        { open: 0, bend: 0, crumbs: 0 },
        { duration: reducedMotion ? 0 : 0.6, ease: "power3.inOut" }
      );
    },
    /** Turn the bar. x and y are in radians and are kept within a natural range. */
    turn(x, y, duration = 0.5) {
      to(
        {
          turnX: Math.max(-0.3, Math.min(0.5, x)),
          turnY: Math.max(-0.75, Math.min(0.75, y)),
        },
        { duration, ease: "power3.out", overwrite: "auto" }
      );
    },
    get broken() {
      return state.broken;
    },
    dispose() {
      gone = true;
      cancelAnimationFrame(queued);
      gsap.killTweensOf(state);
      observer.disconnect();
      scene.traverse((object) => {
        object.geometry?.dispose();
        object.material?.dispose();
      });
      crumbs.dispose();
      wafer.dispose();
      contact.dispose();
      scene.environment?.dispose();
      room.dispose();
      renderer.dispose();
    },
  };
}
