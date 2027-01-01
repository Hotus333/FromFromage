import * as THREE from "/vendor/three.module.js";
import { cloneScene, loadGltf } from "./assets.js";

const PASTE = {
  chevre: 0xfffdf8,
  vache: 0xf6e7b8,
  brebis: 0xf8f0d8,
  mixte: 0xf6ead0,
  unknown: 0xf4ead4,
};

export function hasVerifiedSilhouette(cheese) {
  return cheese?.fieldStatus?.silhouette === "verified" && Boolean(cheese.silhouette);
}

export function shapeKind(cheese) {
  if (!hasVerifiedSilhouette(cheese)) return "unspecified";
  const s = cheese.silhouette.toLowerCase();
  if (s.includes("pyramide tronquée")) return "truncated-pyramid";
  if (s.includes("pyramide")) return "tall-pyramid";
  if (s.includes("cœur") || s.includes("coeur") || s.includes("six formes")) return "heart";
  if (s.includes("lanières")) return "strapped-cylinder";
  if (s.includes("fontaine")) return "langres";
  if (s.includes("tonnelet")) return "barrel";
  if (s.includes("feuilles de châtaignier")) return "banon";
  if (s.includes("sangle") || s.includes("boîte ronde")) return "mont-dor";
  if (s.includes("raie noire")) return "morbier";
  if (s.includes("talon concave")) return "concave-wheel";
  if (s.includes("trous dans la pâte")) return "holed-wheel";
  if (s.includes("paille")) return "straw-cone";
  if (s.includes("cornet") || s.includes("conique tronqué")) return "cornet";
  if (s.includes("tronconique") || s.includes("bords biseautés")) return "truncated-cone";
  if (s.includes("carrée") || s.includes("rectangulaire")) return "square";
  if (s.includes("meule")) return "wheel";
  if (s.includes("palet") || s.includes("forme ronde")) return "palet";
  if (s.includes("petit cylindre")) return "small-cylinder";
  if (s.includes("haut cylindre")) return "tall-cylinder";
  if (s.includes("grand cylindre")) return "large-flat-cylinder";
  if (s.includes("cylindre") || s.includes("diamètre")) return "cylinder";
  return "unspecified";
}

function pasteColor(cheese) {
  if (cheese?.fieldStatus?.milk === "verified" && cheese.milk && PASTE[cheese.milk]) {
    return PASTE[cheese.milk];
  }
  return PASTE.unknown;
}

function rindLook(cheese, kind) {
  const s = (cheese.silhouette || "").toLowerCase();
  if (s.includes("cendr")) return { color: 0x8d8984, roughness: 0.95 };
  if (kind === "heart" || kind === "square" || kind === "palet" || kind === "small-cylinder") {
    return { color: 0xf4efe4, roughness: 0.88 };
  }
  if (kind === "tall-pyramid") return { color: 0xe4d3ae, roughness: 0.86 };
  if (kind === "strapped-cylinder" || kind === "langres" || kind === "mont-dor") {
    return { color: 0xc9844a, roughness: 0.7 };
  }
  if (kind === "wheel" || kind === "holed-wheel" || kind === "concave-wheel" || kind === "morbier") {
    return { color: 0xc4a15a, roughness: 0.62 };
  }
  if (cheese.milk === "chevre") return { color: 0xf0e6d4, roughness: 0.9 };
  return { color: 0xe8d3a0, roughness: 0.75 };
}

function cheeseModelUrl(kind) {
  if (kind === "unspecified") return "/models/cheeses/parcel.glb";
  return `/models/cheeses/${kind}.glb`;
}

function tintCheese(root, cheese, kind) {
  if (kind === "unspecified") return;
  const rind = rindLook(cheese, kind);
  const paste = pasteColor(cheese);
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const material of materials) {
      const name = (material.name || "").toLowerCase();
      if (name.includes("paste") || name.includes("hole")) {
        material.color.setHex(paste);
      } else if (name.includes("rind") || name.includes("ash")) {
        material.color.setHex(rind.color);
        material.roughness = rind.roughness;
      }
    }
  });
}

function hideCut(root) {
  root.traverse((obj) => {
    if (obj.name && obj.name.includes("slice")) obj.visible = false;
  });
}

export async function createCheeseMesh(cheese, { cut = true, scale = 1 } = {}) {
  const group = new THREE.Group();
  const kind = shapeKind(cheese);
  group.userData.cheeseId = cheese.id;
  group.userData.kind = kind;
  const gltf = await loadGltf(cheeseModelUrl(kind));
  const model = cloneScene(gltf.scene);
  tintCheese(model, cheese, kind);
  if (!cut) hideCut(model);
  group.add(model);
  group.scale.setScalar(scale);
  return group;
}

export function cheeseThumbSvg(cheese) {
  const kind = shapeKind(cheese);
  const rind = kind === "unspecified" ? "#d9c7a4" : `#${rindLook(cheese, kind).color.toString(16).padStart(6, "0")}`;
  const paste = `#${pasteColor(cheese).toString(16).padStart(6, "0")}`;
  if (kind === "unspecified") {
    return `<svg viewBox="0 0 80 80" aria-hidden="true"><ellipse cx="40" cy="46" rx="22" ry="16" fill="${rind}"/><circle cx="42" cy="30" r="5" fill="#c4a882"/><path d="M28 38 Q40 28 52 38" fill="none" stroke="#8b5a3a" stroke-width="2"/></svg>`;
  }
  if (kind === "truncated-pyramid") {
    return `<svg viewBox="0 0 80 80" aria-hidden="true"><polygon points="40,14 62,58 18,58" fill="${rind}"/><polygon points="32,22 48,22 52,32 28,32" fill="#8a8680"/><polygon points="40,28 54,58 40,58" fill="${paste}"/></svg>`;
  }
  if (kind === "tall-pyramid") {
    return `<svg viewBox="0 0 80 80" aria-hidden="true"><polygon points="40,8 58,66 22,66" fill="${rind}"/><polygon points="40,18 50,66 40,66" fill="${paste}"/></svg>`;
  }
  if (kind === "small-cylinder") {
    return `<svg viewBox="0 0 80 80" aria-hidden="true"><ellipse cx="34" cy="52" rx="18" ry="8" fill="#d9cbb3"/><rect x="16" y="36" width="36" height="16" fill="#efe6d4"/><ellipse cx="34" cy="36" rx="18" ry="8" fill="#f7f1e4"/><path d="M52 38 L70 44 L70 58 L52 52 Z" fill="${paste}"/><path d="M52 38 L70 44 L70 48 L52 42 Z" fill="#efe6d4"/></svg>`;
  }
  if (kind === "heart") {
    return `<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M40 62 C18 46 16 30 28 24 C34 21 40 26 40 26 C40 26 46 21 52 24 C64 30 62 46 40 62 Z" fill="${rind}"/></svg>`;
  }
  if (kind === "square") {
    return `<svg viewBox="0 0 80 80" aria-hidden="true"><rect x="20" y="24" width="40" height="32" rx="3" fill="${rind}"/><rect x="40" y="24" width="20" height="32" fill="${paste}"/></svg>`;
  }
  return `<svg viewBox="0 0 80 80" aria-hidden="true"><ellipse cx="40" cy="50" rx="24" ry="10" fill="${rind}"/><rect x="16" y="34" width="48" height="16" fill="${rind}"/><ellipse cx="40" cy="34" rx="24" ry="10" fill="#efe2c0"/><path d="M40 34 A24 10 0 0 1 64 34 L64 50 A24 10 0 0 1 40 50 Z" fill="${paste}"/></svg>`;
}

let viewer;

function disposeViewer() {
  if (!viewer) return;
  viewer.running = false;
  if (viewer.frame) cancelAnimationFrame(viewer.frame);
  window.removeEventListener("resize", viewer.resize);
  viewer.scene.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
      else obj.material.dispose();
    }
  });
  viewer.renderer.dispose();
  viewer = undefined;
}

export function stopCheeseViewer() {
  disposeViewer();
}

export function startCheeseViewer(canvas, cheese) {
  disposeViewer();
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  } catch {
    canvas.parentElement?.setAttribute("data-webgl", "indisponible");
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf3ead7);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 20);
  camera.position.set(1.85, 1.15, 2.35);
  camera.lookAt(0.12, 0.22, 0.05);
  scene.add(new THREE.HemisphereLight(0xfff6e4, 0x8a7358, 1.05));
  const sun = new THREE.DirectionalLight(0xfff1d0, 0.85);
  sun.position.set(2, 3, 2);
  scene.add(sun);
  const kind = shapeKind(cheese);
  const viewScale = kind === "small-cylinder" || kind === "palet" ? 1.55 : 1.15;
  const cheeseMesh = new THREE.Group();
  scene.add(cheeseMesh);

  const state = { renderer, scene, camera, cheeseMesh, running: true, frame: 0, resize: null };
  viewer = state;

  Promise.all([loadGltf("/models/board.glb"), createCheeseMesh(cheese, { cut: true, scale: viewScale })])
    .then(([boardGltf, model]) => {
      if (viewer !== state) return;
      const board = cloneScene(boardGltf.scene);
      board.position.y = -0.02;
      scene.add(board);
      cheeseMesh.add(model);
    })
    .catch(() => {
      canvas.parentElement?.setAttribute("data-assets", "indisponibles");
    });

  state.resize = () => {
    const wrap = canvas.parentElement;
    const width = wrap.clientWidth;
    const height = wrap.clientHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(height, 1);
    camera.updateProjectionMatrix();
  };
  state.resize();
  window.addEventListener("resize", state.resize);

  const tick = () => {
    if (!state.running) return;
    state.frame = requestAnimationFrame(tick);
    cheeseMesh.rotation.y += 0.012;
    renderer.render(scene, camera);
  };
  tick();
}
