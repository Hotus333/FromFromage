import * as THREE from "/vendor/three.module.js";
import { cloneScene, loadGltf } from "./assets.js";

const PASTE = {
  chevre: 0xfffdf8,
  vache: 0xf6e7b8,
  brebis: 0xf8f0d8,
  mixte: 0xf6ead0,
  unknown: 0xf4ead4,
};

const LOOKS = {
  "camembert-de-normandie": { rind: 0xf4efe4, roughness: 0.86, texture: "bloomy", paste: 0xf7edd0 },
  livarot: { rind: 0xc45a28, roughness: 0.42, texture: "washed", paste: 0xf3e2a8 },
  "pont-l-eveque": { rind: 0xe8c48a, roughness: 0.58, texture: "washed", paste: 0xf4e6b4 },
  neufchatel: { rind: 0xf6f1e6, roughness: 0.84, texture: "bloomy", paste: 0xf7edd4 },
  maroilles: { rind: 0xd26228, roughness: 0.46, texture: "washed", paste: 0xf0dca0 },
  "brie-de-meaux": { rind: 0xf3eee2, roughness: 0.84, texture: "bloomy", paste: 0xf6ebc8 },
  "brie-de-melun": { rind: 0xefe6d4, roughness: 0.82, texture: "bloomy", paste: 0xf4e6c0 },
  chaource: { rind: 0xf7f2e8, roughness: 0.86, texture: "bloomy", paste: 0xf8f0d8 },
  epoisses: { rind: 0xd07838, roughness: 0.4, texture: "washed", paste: 0xf6e4b0 },
  langres: { rind: 0xc4843a, roughness: 0.44, texture: "washed", paste: 0xf7f1e4 },
  soumaintrain: { rind: 0xe0c27a, roughness: 0.5, texture: "washed", paste: 0xf8f0dc },
  charolais: { rind: 0xf0e6d2, roughness: 0.82, texture: "bloomy", paste: 0xfffdf8 },
  maconnais: { rind: 0xeee4d0, roughness: 0.8, texture: "bloomy", paste: 0xfffdf8 },
  munster: { rind: 0xd4843c, roughness: 0.46, texture: "washed", paste: 0xf4e2a8 },
  comte: { rind: 0xb8883c, roughness: 0.58, texture: "natural", paste: 0xf0d890 },
  morbier: { rind: 0xc4924a, roughness: 0.56, texture: "natural", paste: 0xf3e6c0 },
  "mont-d-or": { rind: 0xe8c878, roughness: 0.5, texture: "washed", paste: 0xf6e6b4 },
  "bleu-de-gex": { rind: 0xe8e2d4, roughness: 0.78, texture: "natural", paste: 0xf4ecd4, blue: true },
  "emmental-francais-est-central": { rind: 0xc8963e, roughness: 0.52, texture: "natural", paste: 0xf4e6b8 },
  gruyere: { rind: 0xc09040, roughness: 0.54, texture: "natural", paste: 0xf2e4b0 },
  abondance: { rind: 0xb88840, roughness: 0.56, texture: "natural", paste: 0xf0d890 },
  beaufort: { rind: 0xc09044, roughness: 0.54, texture: "natural", paste: 0xf2dc98 },
  reblochon: { rind: 0xe0b45a, roughness: 0.48, texture: "washed", paste: 0xf6e8c0 },
  "tome-des-bauges": { rind: 0x8a8680, roughness: 0.88, texture: "natural", paste: 0xf2e4b4 },
  chevrotin: { rind: 0xf4efe6, roughness: 0.8, texture: "bloomy", paste: 0xf7f0dc },
  "emmental-de-savoie": { rind: 0xc49240, roughness: 0.52, texture: "natural", paste: 0xf3e4b4 },
  "saint-marcellin": { rind: 0xe8e0d0, roughness: 0.78, texture: "bloomy", paste: 0xf6ebc8 },
  picodon: { rind: 0xf0e6d0, roughness: 0.8, texture: "bloomy", paste: 0xfffdf8 },
  "rigotte-de-condrieu": { rind: 0xf2ead8, roughness: 0.8, texture: "bloomy", paste: 0xfffdf8 },
  "bleu-d-auvergne": { rind: 0xd8d2c4, roughness: 0.76, texture: "natural", paste: 0xf3ead0, blue: true },
  "fourme-d-ambert": { rind: 0x8d8a84, roughness: 0.86, texture: "natural", paste: 0xf2ead4, blue: true },
  rocamadour: { rind: 0xf4eee2, roughness: 0.82, texture: "bloomy", paste: 0xfffdf8 },
  pelardon: { rind: 0xf0e8d6, roughness: 0.8, texture: "bloomy", paste: 0xfffdf8 },
  banon: { rind: 0xb88848, roughness: 0.7, texture: "leaf", paste: 0xf6ead0 },
  "brousse-du-rove": { rind: 0xf7f3ea, roughness: 0.7, texture: "fresh", paste: 0xfffdf8 },
  "crottin-de-chavignol": { rind: 0xf3eee4, roughness: 0.84, texture: "bloomy", paste: 0xfffdf8 },
  valencay: { rind: 0x6a6e74, roughness: 0.94, texture: "ash", paste: 0xfffdf8 },
  "pouligny-saint-pierre": { rind: 0xf0e6cc, roughness: 0.82, texture: "bloomy", paste: 0xfffdf8 },
  "selles-sur-cher": { rind: 0x6e7278, roughness: 0.93, texture: "ash", paste: 0xfffdf8 },
  "sainte-maure-de-touraine": { rind: 0x6c7278, roughness: 0.93, texture: "ash", paste: 0xfffdf8 },
  "chabichou-du-poitou": { rind: 0xeee4d0, roughness: 0.8, texture: "bloomy", paste: 0xfffdf8 },
};

const textureCache = new Map();
const thumbCache = new Map();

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
  const look = LOOKS[cheese?.id];
  if (look?.paste) return look.paste;
  if (cheese?.fieldStatus?.milk === "verified" && cheese.milk && PASTE[cheese.milk]) {
    return PASTE[cheese.milk];
  }
  return PASTE.unknown;
}

function rindLook(cheese, kind) {
  if (LOOKS[cheese?.id]) return LOOKS[cheese.id];
  const s = (cheese.silhouette || "").toLowerCase();
  if (s.includes("cendr")) return { rind: 0x6a6e74, roughness: 0.94, texture: "ash" };
  if (s.includes("blanc-ivoire") || s.includes("blanc ivoire")) {
    return { rind: 0xf0e6cc, roughness: 0.82, texture: "bloomy" };
  }
  if (kind === "wheel" || kind === "holed-wheel" || kind === "concave-wheel" || kind === "morbier") {
    return { rind: 0xc4a15a, roughness: 0.58, texture: "natural" };
  }
  if (cheese.milk === "chevre") return { rind: 0xf0e6d4, roughness: 0.84, texture: "bloomy" };
  return { rind: 0xe8d3a0, roughness: 0.72, texture: "natural" };
}

function cheeseModelUrl(kind) {
  if (kind === "unspecified") return "/models/cheeses/parcel.glb";
  return `/models/cheeses/${kind}.glb`;
}

function hexCss(value) {
  return `#${value.toString(16).padStart(6, "0")}`;
}

function makeCanvasTexture(key, painter) {
  if (textureCache.has(key)) return textureCache.get(key);
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  painter(ctx, canvas.width, canvas.height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 2;
  textureCache.set(key, texture);
  return texture;
}

function paintNoise(ctx, w, h, color, variance, density = 900) {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < density; i += 1) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const a = 0.08 + Math.random() * variance;
    ctx.fillStyle = `rgba(255,255,255,${a})`;
    ctx.fillRect(x, y, 1.4, 1.4);
    ctx.fillStyle = `rgba(40,30,20,${a * 0.55})`;
    ctx.fillRect(x + 2, y + 1, 1.2, 1.2);
  }
}

function rindTexture(look) {
  const key = `rind-${look.texture}-${look.rind}`;
  return makeCanvasTexture(key, (ctx, w, h) => {
    const base = hexCss(look.rind);
    if (look.texture === "bloomy") {
      paintNoise(ctx, w, h, base, 0.28, 2800);
      for (let i = 0; i < 160; i += 1) {
        ctx.fillStyle = `rgba(255,255,255,${0.18 + Math.random() * 0.28})`;
        ctx.beginPath();
        ctx.ellipse(Math.random() * w, Math.random() * h, 8 + Math.random() * 16, 5 + Math.random() * 12, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 90; i += 1) {
        ctx.fillStyle = `rgba(150,168,176,${0.08 + Math.random() * 0.14})`;
        ctx.beginPath();
        ctx.arc(Math.random() * w, Math.random() * h, 2 + Math.random() * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (look.texture === "washed") {
      paintNoise(ctx, w, h, base, 0.22, 1400);
      ctx.lineWidth = 3;
      for (let i = 0; i < 28; i += 1) {
        ctx.strokeStyle = `rgba(90,40,16,${0.16 + Math.random() * 0.18})`;
        ctx.beginPath();
        ctx.moveTo(0, Math.random() * h);
        ctx.bezierCurveTo(w * 0.3, Math.random() * h, w * 0.6, Math.random() * h, w, Math.random() * h);
        ctx.stroke();
      }
      for (let i = 0; i < 40; i += 1) {
        ctx.fillStyle = `rgba(255, 210, 140, ${0.08 + Math.random() * 0.12})`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 10, 4);
      }
    } else if (look.texture === "ash") {
      paintNoise(ctx, w, h, base, 0.28, 3200);
      for (let i = 0; i < 260; i += 1) {
        ctx.fillStyle = `rgba(210,214,220,${0.12 + Math.random() * 0.22})`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 2.4, 2.4);
      }
    } else if (look.texture === "leaf") {
      paintNoise(ctx, w, h, base, 0.18, 900);
      ctx.strokeStyle = "rgba(60,40,18,0.38)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 16; i += 1) {
        ctx.beginPath();
        ctx.moveTo(Math.random() * w, 0);
        ctx.lineTo(Math.random() * w, h);
        ctx.stroke();
      }
    } else if (look.texture === "fresh") {
      paintNoise(ctx, w, h, base, 0.12, 700);
    } else {
      paintNoise(ctx, w, h, base, 0.22, 1600);
      for (let i = 0; i < 70; i += 1) {
        ctx.fillStyle = `rgba(90, 60, 24, ${0.08 + Math.random() * 0.12})`;
        ctx.beginPath();
        ctx.ellipse(Math.random() * w, Math.random() * h, 6 + Math.random() * 10, 3 + Math.random() * 6, Math.random(), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
}

function pasteTexture(cheese, look) {
  const paste = pasteColor(cheese);
  const blue = Boolean(look?.blue);
  const key = `paste-${cheese.id}-${paste}-${blue ? "blue" : "plain"}`;
  return makeCanvasTexture(key, (ctx, w, h) => {
    paintNoise(ctx, w, h, hexCss(paste), 0.16, 1200);
    for (let i = 0; i < 50; i += 1) {
      ctx.fillStyle = `rgba(255,255,255,${0.08 + Math.random() * 0.12})`;
      ctx.beginPath();
      ctx.ellipse(Math.random() * w, Math.random() * h, 8, 4, Math.random(), 0, Math.PI * 2);
      ctx.fill();
    }
    if (blue) {
      for (let i = 0; i < 42; i += 1) {
        ctx.strokeStyle = `rgba(36, 72, 128, ${0.45 + Math.random() * 0.4})`;
        ctx.lineWidth = 2.2 + Math.random() * 3.2;
        ctx.beginPath();
        const x = Math.random() * w;
        const y = Math.random() * h;
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 16, y + 10, x + 28 + Math.random() * 24, y - 8 + Math.random() * 20);
        ctx.stroke();
      }
    }
  });
}

function ensureUVs(geometry) {
  if (!geometry || geometry.getAttribute("uv")) return;
  const pos = geometry.getAttribute("position");
  if (!pos) return;
  geometry.computeBoundingBox();
  const box = geometry.boundingBox;
  const height = Math.max(box.max.y - box.min.y, 0.001);
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    uvs[i * 2] = 0.5 + Math.atan2(z, x) / (Math.PI * 2);
    uvs[i * 2 + 1] = (y - box.min.y) / height;
  }
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
}

function applyLook(root, cheese, kind) {
  if (kind === "unspecified") return;
  const look = rindLook(cheese, kind);
  const rindMap = rindTexture(look);
  const pasteMap = pasteTexture(cheese, look);
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    ensureUVs(obj.geometry);
    const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const material of materials) {
      const name = (material.name || "").toLowerCase();
      if (name.includes("paste") || name.includes("hole")) {
        material.color.setHex(0xffffff);
        material.map = pasteMap;
        material.bumpMap = pasteMap;
        material.bumpScale = 0.035;
        material.roughness = 0.42;
        material.needsUpdate = true;
      } else if (name.includes("rind") || name.includes("ash")) {
        material.color.setHex(0xffffff);
        material.map = rindMap;
        material.bumpMap = rindMap;
        material.bumpScale = look.texture === "ash" || look.texture === "bloomy" ? 0.08 : 0.05;
        material.roughness = look.roughness;
        material.needsUpdate = true;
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
  applyLook(model, cheese, kind);
  if (!cut) hideCut(model);
  group.add(model);
  group.scale.setScalar(scale);
  return group;
}

let thumb;
let thumbQueue = Promise.resolve();

function ensureThumb() {
  if (thumb) return thumb;
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(128, 128, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 12);
  camera.position.set(0.95, 0.72, 1.15);
  camera.lookAt(0.06, 0.14, 0.02);
  scene.add(new THREE.HemisphereLight(0xfff6e4, 0x8a7358, 1.1));
  const sun = new THREE.DirectionalLight(0xfff1d0, 0.9);
  sun.position.set(2, 3, 2);
  scene.add(sun);
  thumb = { canvas, renderer, scene, camera };
  return thumb;
}

async function renderThumb(cheese) {
  if (thumbCache.has(cheese.id)) return thumbCache.get(cheese.id);
  const state = ensureThumb();
  const kind = shapeKind(cheese);
  const scale = kind === "small-cylinder" || kind === "palet" ? 1.45 : kind === "unspecified" ? 1.2 : 1.05;
  const mesh = await createCheeseMesh(cheese, { cut: true, scale });
  state.scene.add(mesh);
  mesh.rotation.y = 0.55;
  state.renderer.render(state.scene, state.camera);
  const url = state.canvas.toDataURL("image/png");
  state.scene.remove(mesh);
  mesh.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
  });
  thumbCache.set(cheese.id, url);
  return url;
}

export function cheeseThumbImg(cheese) {
  const img = document.createElement("img");
  img.alt = "";
  img.className = "cheese-thumb";
  img.width = 72;
  img.height = 72;
  const cached = thumbCache.get(cheese.id);
  if (cached) {
    img.src = cached;
    return img;
  }
  img.src =
    "data:image/svg+xml;utf8," +
    encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#f3ead7"/></svg>');
  thumbQueue = thumbQueue.then(() => renderThumb(cheese)).then((url) => {
    img.src = url;
  }).catch(() => {});
  return img;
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
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf3ead7);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 20);
  camera.position.set(1.85, 1.15, 2.35);
  camera.lookAt(0.12, 0.22, 0.05);
  scene.add(new THREE.HemisphereLight(0xfff6e4, 0x8a7358, 1.08));
  const sun = new THREE.DirectionalLight(0xfff1d0, 0.9);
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
