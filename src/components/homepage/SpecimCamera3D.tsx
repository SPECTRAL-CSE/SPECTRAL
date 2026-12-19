"use client";

import * as React from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * Real 3D SPECIM IQ drawn on a transparent <canvas> that sits on top of the SVG scene.
 * The Three.js camera is matched to the SVG projection used in RotatingCube
 * (viewBox 460, centre 230, scale 200, dist 5.2) and the same rotation (ax, ay),
 * so the camera moves/rotates exactly together with the cube, mango, beam and curve.
 */

// Same constants as projectPt() in RotatingCube
const VIEW_HALF = 230;
const SCALE = 200;
const DIST = 5.2;

/** Model scale: 1 model unit = 100 mm, so the real 207 mm body becomes ~0.56 scene units wide. */
const MODEL_SCALE = 0.27;
/** Distance (scene units, along the lens axis) from camera centre to the front glass. */
export const SPECIM_LENS_TIP = 0.25;

export interface SpecimCamera3DProps {
  ax: number;
  ay: number;
  /** Camera centre height in the SVG coordinate system (negative = up). */
  camY: number;
  /** 0..1 cyan optical glow on the lens. */
  glow: number;
}

interface Rig {
  resize: () => void;
  render: (p: SpecimCamera3DProps) => void;
  dispose: () => void;
}

type V3 = [number, number, number];

function canvasTex(
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D, w: number, h: number) => void
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  if (g) draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function roundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** Builds the Specim IQ (front = +Z, back screen = -Z, up = +Y). Real size: 207 x 91 x 74 mm. */
function buildSpecim() {
  const W = 2.07;
  const H = 0.91;
  const D = 0.74;

  const plastic = new THREE.MeshPhysicalMaterial({ color: 0x2d2f33, roughness: 0.52, metalness: 0.15, clearcoat: 0.15, clearcoatRoughness: 0.5 });
  const plastic2 = new THREE.MeshStandardMaterial({ color: 0x1f2125, roughness: 0.6, metalness: 0.1 });
  const black = new THREE.MeshStandardMaterial({ color: 0x08090b, roughness: 0.7, metalness: 0.1 });
  const btnMat = new THREE.MeshStandardMaterial({ color: 0x17181b, roughness: 0.45, metalness: 0.2 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x9aa2ab, roughness: 0.3, metalness: 1 });
  const orange = new THREE.MeshStandardMaterial({ color: 0xff7a1a, roughness: 0.4, emissive: 0xff5a00, emissiveIntensity: 0.6 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x0a0710, roughness: 0.02, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0, iridescence: 1, iridescenceIOR: 1.7, envMapIntensity: 3 });

  const cam = new THREE.Group();
  const put = <T extends THREE.Object3D>(m: T, p: V3, parent: THREE.Object3D = cam): T => {
    m.position.set(p[0], p[1], p[2]);
    parent.add(m);
    return m;
  };
  const cylZ = (rt: number, rb: number, h: number, mat: THREE.Material, seg = 64) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    m.rotation.x = Math.PI / 2;
    return m;
  };

  // ---- Body: beveled slab ----
  const bt = 0.07;
  const bs = 0.07;
  const depth = D - 2 * bt;
  const bodyGeo = new THREE.ExtrudeGeometry(roundedRectShape(W - 2 * bs, H - 2 * bs, 0.17), {
    depth,
    bevelEnabled: true,
    bevelThickness: bt,
    bevelSize: bs,
    bevelSegments: 5,
    curveSegments: 28,
  });
  bodyGeo.translate(0, 0, -depth / 2);
  cam.add(new THREE.Mesh(bodyGeo, plastic));

  // top: orange two-stage shutter button + strap mounts
  put(new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.05, 0.1, 3, 0.02), orange), [-0.8, H / 2 + 0.005, 0.16]);
  [-1, 1].forEach((s) => {
    put(new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.16, 0.2, 3, 0.03), plastic2), [s * (W / 2 + 0.01), 0.22, -0.02]);
    const ring = put(new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 10, 24), metal), [s * (W / 2 + 0.07), 0.22, -0.02]);
    ring.rotation.y = Math.PI / 2;
  });
  // bottom tripod thread
  put(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 32), metal), [0, -H / 2 - 0.005, 0.02]);
  // side: battery / SD door
  put(new THREE.Mesh(new RoundedBoxGeometry(0.02, 0.62, 0.5, 2, 0.008), plastic2), [W / 2 + 0.002, -0.02, 0]);
  put(new THREE.Mesh(new RoundedBoxGeometry(0.03, 0.08, 0.1, 2, 0.01), btnMat), [W / 2 + 0.02, 0.1, 0.12]);

  // ---- Front: logo + viewfinder camera ----
  const logoTex = canvasTex(512, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = "#e9ecef";
    g.font = '700 74px "Helvetica Neue", Arial, sans-serif';
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("SPECIM", w / 2, h / 2 + 4);
  });
  put(
    new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.105), new THREE.MeshBasicMaterial({ map: logoTex, transparent: true, toneMapped: false })),
    [0.68, 0.1, D / 2 + 0.002]
  );
  const vf = new THREE.Group();
  vf.position.set(0, 0.375, D / 2);
  cam.add(vf);
  put(cylZ(0.055, 0.055, 0.02, black), [0, 0, 0.005], vf);
  put(cylZ(0.038, 0.038, 0.022, glass, 32), [0, 0, 0.008], vf);

  // ---- Lens ----
  const lens = new THREE.Group();
  lens.position.set(0, 0, D / 2);
  cam.add(lens);
  put(cylZ(0.325, 0.335, 0.07, black), [0, 0, 0.035], lens);
  put(cylZ(0.29, 0.29, 0.44, plastic2), [0, 0, 0.27], lens);
  const ridges = 72;
  const ridgeGeo = new THREE.BoxGeometry(0.018, 0.03, 0.24);
  for (let i = 0; i < ridges; i++) {
    const a = (i / ridges) * Math.PI * 2;
    const m = new THREE.Mesh(ridgeGeo, black);
    m.position.set(Math.cos(a) * 0.295, Math.sin(a) * 0.295, 0.22);
    m.rotation.z = a - Math.PI / 2;
    lens.add(m);
  }
  put(cylZ(0.285, 0.285, 0.03, metal), [0, 0, 0.405], lens);
  put(cylZ(0.245, 0.255, 0.09, black), [0, 0, 0.5], lens);
  put(new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.012, 12, 64), metal), [0, 0, 0.548], lens);
  put(cylZ(0.21, 0.21, 0.02, black), [0, 0, 0.52], lens);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.2, 48, 24, 0, Math.PI * 2, 0, 0.55), glass);
  dome.rotation.x = Math.PI / 2;
  dome.scale.set(1, 1, 0.45);
  put(dome, [0, 0, 0.5], lens);
  put(new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.006, 8, 48), new THREE.MeshBasicMaterial({ color: 0xff7a3a })), [0, 0, 0.535], lens);
  put(new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.005, 8, 48), new THREE.MeshBasicMaterial({ color: 0x7a5cff })), [0, 0, 0.54], lens);

  // optical glow (driven by beam intensity)
  const glowRingMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.2, toneMapped: false, depthWrite: false });
  const glowDiscMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending });
  put(new THREE.Mesh(new THREE.TorusGeometry(0.262, 0.014, 12, 64), glowRingMat), [0, 0, 0.552], lens);
  put(new THREE.Mesh(new THREE.CircleGeometry(0.2, 48), glowDiscMat), [0, 0, 0.56], lens);

  // ---- Back: screen + buttons (local x/y = what you see looking at the back) ----
  const back = new THREE.Group();
  back.position.set(0, 0, -D / 2);
  back.rotation.y = Math.PI;
  cam.add(back);
  put(new THREE.Mesh(new RoundedBoxGeometry(1.08, 0.66, 0.02, 3, 0.03), new THREE.MeshPhysicalMaterial({ color: 0x050607, roughness: 0.2, clearcoat: 1 })), [0, 0, 0.005], back);
  const screenTex = canvasTex(1024, 576, (g, w, h) => {
    g.fillStyle = "#f4f4f5";
    g.fillRect(0, 0, w, h);
    const tri = (a: [number, number], b: [number, number], c: [number, number], col: string) => {
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
      g.lineTo(c[0], c[1]);
      g.closePath();
      g.fill();
    };
    tri([w - 190, 0], [w, 0], [w, 150], "#7b3fe4");
    tri([w - 190, 0], [w - 60, 0], [w, 100], "#2bb4e8");
    tri([w - 190, 0], [w - 110, 0], [w - 190, 80], "#ffcf33");
    tri([0, h - 200], [0, h], [190, h], "#ff5a36");
    tri([0, h - 120], [0, h], [120, h], "#ffcf33");
    tri([0, h - 200], [90, h - 200], [0, h - 110], "#36c46a");
    g.fillStyle = "#1b1d21";
    g.font = '700 120px "Helvetica Neue", Arial, sans-serif';
    g.textBaseline = "middle";
    g.fillText("SPECIM", 170, h / 2);
    g.fillStyle = "#2aa3d8";
    g.fillText("iQ", 170 + g.measureText("SPECIM ").width + 10, h / 2);
  });
  put(new THREE.Mesh(new THREE.PlaneGeometry(0.97, 0.546), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false })), [0, 0, 0.017], back);
  [0.27, 0.09, -0.09, -0.27].forEach((y) =>
    put(new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.1, 0.03, 3, 0.04), btnMat), [-0.78, y, 0.012], back)
  );
  put(new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.09, 0.03, 3, 0.035), btnMat), [0.78, 0.27, 0.012], back);
  const dpad = new THREE.Group();
  dpad.position.set(0.78, 0, 0.012);
  back.add(dpad);
  [0, Math.PI / 2].forEach((r) => {
    const m = new THREE.Mesh(new RoundedBoxGeometry(0.27, 0.095, 0.035, 3, 0.03), btnMat);
    m.rotation.z = r;
    dpad.add(m);
  });
  put(cylZ(0.04, 0.04, 0.04, plastic2, 24), [0, 0, 0.004], dpad);
  put(new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.09, 0.03, 3, 0.035), btnMat), [0.78, -0.27, 0.012], back);
  put(new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 12), new THREE.MeshBasicMaterial({ color: 0x35ff9c })), [-0.45, 0.375, 0.012], back);

  return { model: cam, glowRingMat, glowDiscMat };
}

function createRig(canvas: HTMLCanvasElement): Rig {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  // Perspective matched to projectPt(): px = 230 + x * 200 * 5.2 / (5.2 - z)
  const fov = (2 * Math.atan(VIEW_HALF / (SCALE * DIST)) * 180) / Math.PI;
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 30);
  camera.position.set(0, 0, DIST);

  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(4, 6, 5);
  const rim = new THREE.DirectionalLight(0x8fd8ff, 1.2);
  rim.position.set(-5, 2, -4);
  scene.add(key, rim, new THREE.HemisphereLight(0xffffff, 0x9aa8b8, 0.6));

  // world = same rotation as rotate3D(). SVG y points down, Three y points up -> x-rotation is negated.
  const world = new THREE.Group();
  scene.add(world);
  const rig = new THREE.Group(); // position = (0, -camY, 0)
  world.add(rig);
  const orient = new THREE.Group(); // lens points down (-Y), screen faces up/viewer, text upright
  orient.rotation.set(Math.PI / 2, 0, Math.PI, "XYZ");
  orient.scale.setScalar(MODEL_SCALE);
  rig.add(orient);

  const { model, glowRingMat, glowDiscMat } = buildSpecim();
  orient.add(model);

  const resize = () => {
    const w = Math.max(1, canvas.clientWidth);
    renderer.setSize(w, w, false);
  };
  resize();

  return {
    resize,
    render: (p) => {
      world.rotation.set(-p.ax, p.ay, 0, "XYZ");
      rig.position.set(0, -p.camY, 0);
      glowRingMat.opacity = 0.15 + 0.85 * p.glow;
      glowDiscMat.opacity = 0.45 * p.glow;
      renderer.render(scene, camera);
    },
    dispose: () => {
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const mats = mesh.material ? (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) : [];
        mats.forEach((m) => {
          const map = (m as THREE.MeshBasicMaterial).map;
          if (map) map.dispose();
          m.dispose();
        });
      });
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}

export function SpecimCamera3D(props: SpecimCamera3DProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const rigRef = React.useRef<Rig | null>(null);
  const latest = React.useRef(props);
  latest.current = props;

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rig = createRig(canvas);
    rigRef.current = rig;
    rig.render(latest.current);
    const ro = new ResizeObserver(() => {
      rig.resize();
      rig.render(latest.current);
    });
    ro.observe(canvas);
    return () => {
      ro.disconnect();
      rig.dispose();
      rigRef.current = null;
    };
  }, []);

  // Re-draw whenever the parent re-renders (ax / ay / camY / glow changed)
  React.useEffect(() => {
    rigRef.current?.render(props);
  });

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
