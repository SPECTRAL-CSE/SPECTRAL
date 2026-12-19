"use client";

import * as React from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export function RotatingCube() {
  const stageRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;

    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(4.2, 2.0, 5.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.6;
    controls.minPolarAngle = Math.PI * 0.3;
    controls.maxPolarAngle = Math.PI * 0.65;

    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(4, 6, 5);
    key.castShadow = true;
    const fill = new THREE.DirectionalLight(0x7fd4ff, 1.0);
    fill.position.set(-5, 2, -3);
    scene.add(key, fill);

    // Materials
    const body = new THREE.MeshPhysicalMaterial({
      color: 0x1b2230,
      roughness: 0.38,
      metalness: 0.55,
      clearcoat: 0.6,
      clearcoatRoughness: 0.3,
    });
    const dark = new THREE.MeshStandardMaterial({
      color: 0x0b0e14,
      roughness: 0.6,
      metalness: 0.3,
    });
    const rubber = new THREE.MeshStandardMaterial({
      color: 0x07090d,
      roughness: 0.95,
      metalness: 0,
    });
    const metal = new THREE.MeshStandardMaterial({
      color: 0xb9c3cf,
      roughness: 0.25,
      metalness: 1,
    });
    const accent = new THREE.MeshStandardMaterial({
      color: 0x1fb6ff,
      roughness: 0.3,
      metalness: 0.2,
      emissive: 0x0a5f8f,
      emissiveIntensity: 0.8,
    });
    const glass = new THREE.MeshPhysicalMaterial({
      color: 0x0a1a2e,
      roughness: 0.02,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0,
      iridescence: 1,
      iridescenceIOR: 1.6,
      envMapIntensity: 2.5,
    });

    const cam = new THREE.Group();
    const add = (
      m: THREE.Object3D,
      p: [number, number, number],
      parent: THREE.Object3D = cam
    ) => {
      m.position.set(...p);
      m.castShadow = true;
      parent.add(m);
      return m;
    };
    const cyl = (
      rt: number,
      rb: number,
      h: number,
      mat: THREE.Material,
      seg = 64
    ) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    const alongZ = (m: THREE.Object3D) => {
      m.rotation.x = Math.PI / 2;
      return m;
    };

    // Body
    add(
      new THREE.Mesh(new RoundedBoxGeometry(1.7, 1.15, 1.9, 8, 0.14), body),
      [0, 0, 0]
    );
    // Accent stripe
    add(
      new THREE.Mesh(new RoundedBoxGeometry(1.72, 0.07, 1.2, 3, 0.03), accent),
      [0, 0.22, -0.2]
    );
    // Top handle
    const handle = add(
      new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.07, 16, 48, Math.PI),
        rubber
      ),
      [0, 0.57, -0.3]
    );
    handle.rotation.set(0, Math.PI / 2, 0);
    add(
      new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.1, 0.5, 4, 0.04), dark),
      [0, 0.6, 0.15]
    );
    // Side grip pads
    [-0.86, 0.86].forEach((x) =>
      add(
        new THREE.Mesh(
          new RoundedBoxGeometry(0.06, 0.8, 1.2, 3, 0.025),
          rubber
        ),
        [x, -0.02, -0.2]
      )
    );
    // Bottom tripod mount
    add(cyl(0.16, 0.16, 0.08, metal, 32), [0, -0.6, 0.1]);

    // Lens assembly (front, +Z)
    const lens = new THREE.Group();
    lens.position.set(0, 0.02, 0.95);
    cam.add(lens);
    add(alongZ(cyl(0.56, 0.56, 0.18, dark)), [0, 0, 0.09], lens);
    add(alongZ(cyl(0.46, 0.5, 0.55, body)), [0, 0, 0.45], lens);
    for (let i = 0; i < 3; i++) {
      add(
        alongZ(cyl(0.505, 0.505, 0.07, rubber)),
        [0, 0, 0.3 + i * 0.12],
        lens
      );
    }
    add(alongZ(cyl(0.5, 0.5, 0.05, accent, 64)), [0, 0, 0.74], lens);
    add(alongZ(cyl(0.42, 0.42, 0.22, metal)), [0, 0, 0.86], lens);
    add(alongZ(cyl(0.45, 0.45, 0.04, dark)), [0, 0, 0.98], lens);
    add(alongZ(cyl(0.36, 0.36, 0.02, glass)), [0, 0, 0.995], lens);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 48, 24, 0, Math.PI * 2, 0, 0.35),
      glass
    );
    dome.rotation.x = Math.PI / 2;
    add(dome, [0, 0, 0.9], lens);
    [0.28, 0.2].forEach((r, i) =>
      add(
        new THREE.Mesh(
          new THREE.TorusGeometry(r, 0.012, 12, 64),
          i ? accent : metal
        ),
        [0, 0, 1.0],
        lens
      )
    );

    // Back: display + buttons
    const screen = new THREE.Mesh(
      new RoundedBoxGeometry(1.1, 0.7, 0.04, 3, 0.02),
      new THREE.MeshStandardMaterial({
        color: 0x021018,
        emissive: 0x0b7fbf,
        emissiveIntensity: 0.55,
        roughness: 0.15,
        metalness: 0.4,
      })
    );
    add(screen, [0, 0.05, -0.96]);
    for (let i = 0; i < 4; i++) {
      add(
        cyl(0.05, 0.05, 0.05, metal, 24),
        [-0.42 + i * 0.28, -0.38, -0.95]
      ).rotation.x = Math.PI / 2;
    }
    // Front-top status LED
    add(
      new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0x2cff9a })
      ),
      [0.55, 0.42, 0.96]
    );
    // Top shutter button
    add(cyl(0.08, 0.08, 0.06, accent, 32), [0.55, 0.6, 0.55]);

    // Ground shadow
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(1.6, 48),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        vertexShader:
          "varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
        fragmentShader:
          "varying vec2 v; void main(){ float d=distance(v,vec2(.5))*2.; gl_FragColor=vec4(0.,.1,.2,smoothstep(1.,0.,d)*.22); }",
      })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -1.5;
    scene.add(shadow);

    cam.rotation.y = -0.5;
    scene.add(cam);

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduce) controls.autoRotate = false;
    const clock = new THREE.Clock();

    const resize = () => {
      const w = el.clientWidth || 360;
      const h = el.clientHeight || 360;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    window.addEventListener("resize", resize);
    resize();

    renderer.setAnimationLoop(() => {
      const t = clock.getElapsedTime();
      if (!reduce) {
        cam.position.y = Math.sin(t * 1.2) * 0.07;
        shadow.scale.setScalar(1 - Math.sin(t * 1.2) * 0.03);
      }
      controls.update();
      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      window.removeEventListener("resize", resize);
      controls.dispose();
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative flex w-full flex-col items-center">
      <div
        ref={stageRef}
        className="mx-auto aspect-square w-full max-w-[320px] cursor-grab active:cursor-grabbing sm:max-w-[380px] lg:max-w-[420px]"
        role="img"
        aria-label="Interactive 3D Hyperspectral Camera"
      />
      <p className="mt-1 flex items-center gap-1.5 font-mono text-[10px] tracking-widest text-slate-500 dark:text-slate-400">
        <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
        3D HYPERSPECTRAL CAMERA · DRAG TO ROTATE
      </p>
    </div>
  );
}
