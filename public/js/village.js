import * as THREE from "/vendor/three.module.js";

let renderer;
let scene;
let camera;
let frame;
let running = false;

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

function addHouse(x, z, color) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 1.1, 1.2),
    new THREE.MeshLambertMaterial({ color }),
  );
  body.position.y = 0.55;
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(1.15, 0.7, 4),
    new THREE.MeshLambertMaterial({ color: 0x7a3b2e }),
  );
  roof.position.y = 1.4;
  roof.rotation.y = Math.PI / 4;
  group.add(body, roof);
  group.position.set(x, 0, z);
  scene.add(group);
}

export function startVillage(canvas) {
  stopVillage();
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
  } catch (error) {
    canvas.parentElement?.setAttribute("data-webgl", "indisponible");
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xc5d7ea);
  camera = new THREE.PerspectiveCamera(50, 1, 0.1, 80);
  camera.position.set(6.5, 5.2, 8.5);
  camera.lookAt(0, 0.6, 0);

  scene.add(new THREE.HemisphereLight(0xfff4dc, 0x6d7a55, 1.05));
  const sun = new THREE.DirectionalLight(0xfff1d0, 0.7);
  sun.position.set(4, 8, 3);
  scene.add(sun);

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(9, 28),
    new THREE.MeshLambertMaterial({ color: 0x8eaa6a }),
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  addHouse(-2.4, -1.2, 0xd9c4a0);
  addHouse(2.2, -1.6, 0xcbb089);
  addHouse(-1.6, 2.1, 0xe2d0b0);
  addHouse(2.0, 1.8, 0xd2b48c);

  running = true;
  resize();
  const tick = () => {
    if (!running) return;
    frame = requestAnimationFrame(tick);
    renderer.render(scene, camera);
  };
  tick();
  window.addEventListener("resize", resize);
}

export function stopVillage() {
  running = false;
  if (frame) cancelAnimationFrame(frame);
  window.removeEventListener("resize", resize);
  if (scene) {
    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    });
  }
  if (renderer) {
    renderer.dispose();
  }
  renderer = undefined;
  scene = undefined;
  camera = undefined;
}
