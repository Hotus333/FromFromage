import * as THREE from "/vendor/three.module.js";
import { cloneScene, loadGltf } from "./assets.js";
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
let loadToken = 0;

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

async function placeCheeses(cheeses, token) {
  cheeseTargets = [];
  const shown = cheeses.slice(0, 4);
  const meshes = await Promise.all(
    shown.map((cheese) => createCheeseMesh(cheese, { cut: true, scale: 1.05 })),
  );
  if (token !== loadToken || !scene) return;
  meshes.forEach((mesh, index) => {
    const cheese = shown[index];
    const angle = (index / Math.max(shown.length, 1)) * Math.PI * 1.2 - 0.6;
    const radius = shown.length === 1 ? 0 : 0.48;
    mesh.position.set(Math.sin(angle) * radius, 0.53, 0.45 + Math.cos(angle) * radius * 0.45);
    mesh.userData.cheese = cheese;
    scene.add(mesh);
    cheeseTargets.push(mesh);
  });
}

export function startVillage(canvas, options = {}) {
  stopVillage();
  const token = ++loadToken;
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

  scene.add(new THREE.HemisphereLight(0xfff4dc, 0x6d7a55, 1.15));
  const sun = new THREE.DirectionalLight(0xfff1d0, 1.05);
  sun.position.set(4, 8, 3);
  scene.add(sun);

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
      if (puff.material) puff.material.opacity = 0.35 + Math.sin(t + i) * 0.12;
      if (puff.position.y > 2.7) puff.position.y = 2.15;
    });
    renderer.render(scene, camera);
  };
  tick();
  window.addEventListener("resize", resize);

  loadGltf("/models/village.glb")
    .then(async (gltf) => {
      if (token !== loadToken || !scene) return;
      const village = cloneScene(gltf.scene);
      village.traverse((obj) => {
        if (obj.name && obj.name.includes("smoke") && obj.material) {
          obj.material.transparent = true;
          obj.material.opacity = 0.5;
          smokeBits.push(obj);
        }
      });
      scene.add(village);
      await placeCheeses(cheeses, token);
    })
    .catch(() => {
      canvas.parentElement?.setAttribute("data-assets", "indisponibles");
    });
}

export function stopVillage() {
  loadToken += 1;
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
