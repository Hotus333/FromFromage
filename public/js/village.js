import * as THREE from "/vendor/three.module.js";
import { createCheeseMesh } from "./cheese.js";

let renderer;
let scene;
let camera;
let frame;
let running = false;
let raycaster;
let pointer;
let cheeseTargets = [];
let onCheeseClick = null;
let smokeBits = [];

function lambert(color) {
  return new THREE.MeshLambertMaterial({ color });
}

function resize() {
  if (!renderer || !camera) return;
  const canvas = renderer.domElement;
  const wrap = canvas.parentElement;
  const width = wrap.clientWidth;
  const height = wrap.clientHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / Math.max(height, 1);
  camera.updateProjectionMatrix();
}

function addShadow(x, z, sx, sz) {
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1, 16),
    new THREE.MeshBasicMaterial({ color: 0x3d4a2c, transparent: true, opacity: 0.22 }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(x, 0.02, z);
  shadow.scale.set(sx, sz, 1);
  scene.add(shadow);
}

function addTree(x, z, scale = 1) {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.55, 6), lambert(0x6b4a2a));
  trunk.position.y = 0.28;
  const crown = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.15, 7), lambert(0x4f7a45));
  crown.position.y = 1.05;
  const crown2 = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.8, 7), lambert(0x3f6a38));
  crown2.position.y = 1.5;
  group.add(trunk, crown, crown2);
  group.position.set(x, 0, z);
  group.scale.setScalar(scale);
  scene.add(group);
}

function addPerson(x, z, cloth, hat) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.42, 8), lambert(cloth));
  body.position.y = 0.38;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), lambert(0xf0d2b0));
  head.position.y = 0.68;
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.125, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), lambert(hat));
  cap.position.y = 0.72;
  group.add(body, head, cap);
  group.position.set(x, 0, z);
  scene.add(group);
}

function addHouse({ x, z, wall, roof, w = 1.7, d = 1.4, h = 1.15, chimney = false }) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lambert(wall));
  body.position.y = h / 2;
  const roofMesh = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, 0.72, 4), lambert(roof));
  roofMesh.position.y = h + 0.28;
  roofMesh.rotation.y = Math.PI / 4;
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.55, 0.06), lambert(0x5a3a28));
  door.position.set(0, 0.28, d / 2 + 0.02);
  const winL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.05), lambert(0x9ec4d4));
  winL.position.set(-0.42, 0.62, d / 2 + 0.02);
  const winR = winL.clone();
  winR.position.x = 0.42;
  group.add(body, roofMesh, door, winL, winR);
  if (chimney) {
    const chim = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.5, 0.22), lambert(0x8a5a48));
    chim.position.set(0.45, h + 0.45, -0.2);
    group.add(chim);
    for (let i = 0; i < 3; i += 1) {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(0.1 + i * 0.03, 8, 6),
        new THREE.MeshLambertMaterial({ color: 0xf4f0ea, transparent: true, opacity: 0.55 }),
      );
      puff.position.set(0.45, h + 0.75 + i * 0.18, -0.2);
      group.add(puff);
      smokeBits.push(puff);
    }
  }
  group.position.set(x, 0, z);
  scene.add(group);
  addShadow(x, z, w * 0.7, d * 0.7);
  return group;
}

function addArrival() {
  const path = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 4.2), lambert(0xc2a06a));
  path.rotation.x = -Math.PI / 2;
  path.position.set(-0.2, 0.03, 3.4);
  scene.add(path);

  const postL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.3, 0.12), lambert(0x6b4a2a));
  postL.position.set(-1.15, 0.65, 3.5);
  const postR = postL.clone();
  postR.position.x = 0.75;
  const beam = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.12, 0.12), lambert(0x6b4a2a));
  beam.position.set(-0.2, 1.28, 3.5);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.38, 0.06), lambert(0xf3e2b8));
  sign.position.set(-0.2, 1.05, 3.56);
  scene.add(postL, postR, beam, sign);
  addPerson(-0.15, 2.7, 0x3d5a80, 0x6b3f2a);
}

function addMarket() {
  const group = new THREE.Group();
  const counter = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.7, 0.7), lambert(0xc4a06a));
  counter.position.y = 0.35;
  const poleL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 6), lambert(0x6b4a2a));
  poleL.position.set(-0.8, 0.75, 0);
  const poleR = poleL.clone();
  poleR.position.x = 0.8;
  const awning = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 1.15), lambert(0xc44536));
  awning.position.set(0, 1.5, 0.1);
  awning.rotation.x = -0.18;
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.085, 0.22), lambert(0xf3ead7));
  stripe.position.set(0, 1.52, 0.1);
  stripe.rotation.x = -0.18;
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.28, 0.32), lambert(0xb08958));
  crate.position.set(-0.55, 0.84, 0.05);
  const crate2 = crate.clone();
  crate2.position.x = 0.5;
  group.add(counter, poleL, poleR, awning, stripe, crate, crate2);
  group.position.set(2.7, 0, 1.15);
  scene.add(group);
  addShadow(2.7, 1.15, 1.2, 0.8);
  addPerson(2.7, 0.45, 0x8b3a2a, 0xf3e2b8);
}

function addGite() {
  addHouse({
    x: -2.9,
    z: -1.7,
    wall: 0xf0e0c4,
    roof: 0x8b3a2a,
    w: 2.05,
    d: 1.6,
    h: 1.45,
    chimney: true,
  });
  const shutterL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.32, 0.28), lambert(0x3f6a38));
  shutterL.position.set(-3.55, 0.95, -0.88);
  const shutterR = shutterL.clone();
  shutterR.position.x = -2.25;
  const flowers = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, 0.16), lambert(0xc44536));
  flowers.position.set(-2.9, 0.72, -0.86);
  scene.add(shutterL, shutterR, flowers);
  addPerson(-2.35, -0.85, 0x6b4a7a, 0xf3ead7);
}

function addProducers() {
  const barn = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.35, 1.7), lambert(0xd9c4a0));
  body.position.y = 0.68;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.7, 0.85, 4), lambert(0x6b3f2a));
  roof.position.y = 1.7;
  roof.rotation.y = Math.PI / 4;
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.95, 0.06), lambert(0x5a3a28));
  door.position.set(0, 0.48, 0.88);
  barn.add(body, roof, door);
  barn.position.set(2.85, 0, -2.15);
  scene.add(barn);
  addShadow(2.85, -2.15, 1.4, 1.1);

  const rack = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.4), lambert(0x8b5a3a));
  rack.position.set(1.55, 0.7, -1.35);
  scene.add(rack);
  for (let i = 0; i < 3; i += 1) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.07, 14), lambert(0xe0c070));
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(1.25 + i * 0.28, 0.82, -1.35);
    scene.add(wheel);
  }
  addPerson(2.15, -1.35, 0xf3ead7, 0x3f6a38);
}

function addTasting(cheeses) {
  const table = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.2, 0.12, 20), lambert(0xb08958));
  table.position.set(0, 0.42, 0.55);
  const cloth = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.03, 20), lambert(0xf6edd6));
  cloth.position.set(0, 0.49, 0.55);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.42, 8), lambert(0x6b4a2a));
  leg.position.set(0, 0.21, 0.55);
  scene.add(table, cloth, leg);
  addShadow(0, 0.55, 1.2, 1.2);

  cheeseTargets = [];
  const shown = cheeses.slice(0, 4);
  shown.forEach((cheese, index) => {
    const mesh = createCheeseMesh(cheese, { cut: true, scale: 1.05 });
    const angle = (index / Math.max(shown.length, 1)) * Math.PI * 1.2 - 0.6;
    const radius = shown.length === 1 ? 0 : 0.48;
    mesh.position.set(Math.sin(angle) * radius, 0.51, 0.55 + Math.cos(angle) * radius * 0.45);
    mesh.userData.cheese = cheese;
    scene.add(mesh);
    cheeseTargets.push(mesh);
  });
}

function onPointer(event) {
  if (!renderer || !camera || !onCheeseClick) return;
  const canvas = renderer.domElement;
  const rect = canvas.getBoundingClientRect();
  const source = event.changedTouches ? event.changedTouches[0] : event;
  pointer.x = ((source.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((source.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(cheeseTargets, true);
  if (!hits.length) return;
  let obj = hits[0].object;
  while (obj && !obj.userData.cheese && obj.parent) obj = obj.parent;
  if (obj?.userData.cheese) onCheeseClick(obj.userData.cheese);
}

export function startVillage(canvas, options = {}) {
  stopVillage();
  onCheeseClick = options.onCheeseClick || null;
  const cheeses = options.cheeses || [];
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
  } catch {
    canvas.parentElement?.setAttribute("data-webgl", "indisponible");
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xb9d4e6);
  scene.fog = new THREE.Fog(0xb9d4e6, 12, 26);
  camera = new THREE.PerspectiveCamera(46, 1, 0.1, 60);
  camera.position.set(0.15, 4.8, 7.8);
  camera.lookAt(0, 0.55, 0.35);

  scene.add(new THREE.HemisphereLight(0xfff4dc, 0x6d7a55, 1.2));
  const sun = new THREE.DirectionalLight(0xfff1d0, 0.9);
  sun.position.set(4, 8, 3);
  scene.add(sun);

  const ground = new THREE.Mesh(new THREE.CircleGeometry(11, 28), lambert(0x8eaa6a));
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  const hill = new THREE.Mesh(new THREE.SphereGeometry(4.5, 12, 8), lambert(0x7d9a5c));
  hill.scale.set(1.6, 0.28, 1.1);
  hill.position.set(-5.5, -0.4, -5.2);
  const hill2 = hill.clone();
  hill2.position.set(5.8, -0.5, -4.6);
  scene.add(hill, hill2);

  addArrival();
  addMarket();
  addGite();
  addProducers();
  addTasting(cheeses);

  addTree(-5.2, 1.4, 1.1);
  addTree(-4.6, -3.4, 0.9);
  addTree(5.1, -0.4, 1.05);
  addTree(4.6, 2.6, 0.85);
  addTree(-1.2, -4.2, 1.15);

  raycaster = new THREE.Raycaster();
  pointer = new THREE.Vector2();
  canvas.addEventListener("pointerup", onPointer);

  running = true;
  resize();
  let t = 0;
  const tick = () => {
    if (!running) return;
    frame = requestAnimationFrame(tick);
    t += 0.02;
    smokeBits.forEach((puff, i) => {
      puff.position.y += 0.002;
      puff.material.opacity = 0.35 + Math.sin(t + i) * 0.12;
      if (puff.position.y > 2.6) puff.position.y = 2.05;
    });
    renderer.render(scene, camera);
  };
  tick();
  window.addEventListener("resize", resize);
}

export function stopVillage() {
  running = false;
  if (frame) cancelAnimationFrame(frame);
  window.removeEventListener("resize", resize);
  if (renderer?.domElement) {
    renderer.domElement.removeEventListener("pointerup", onPointer);
  }
  smokeBits = [];
  cheeseTargets = [];
  onCheeseClick = null;
  if (scene) {
    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  }
  if (renderer) renderer.dispose();
  renderer = undefined;
  scene = undefined;
  camera = undefined;
}
