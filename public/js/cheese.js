import * as THREE from "/vendor/three.module.js";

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

function mat(color, roughness = 0.8) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0.02,
  });
}

function addCutSlice(group, cheese, kind, rind) {
  const paste = mat(pasteColor(cheese), 0.55);
  const rindMat = mat(rind.color, rind.roughness);
  const slice = new THREE.Group();
  if (kind === "truncated-pyramid" || kind === "tall-pyramid") {
    const h = kind === "tall-pyramid" ? 0.72 : 0.42;
    const top = kind === "tall-pyramid" ? 0.03 : 0.1;
    const bottom = 0.26;
    const shape = new THREE.Shape();
    shape.moveTo(-bottom, 0);
    shape.lineTo(bottom, 0);
    shape.lineTo(top, h);
    shape.lineTo(-top, h);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: false });
    const mesh = new THREE.Mesh(geo, paste);
    const rindEdge = new THREE.Mesh(new THREE.BoxGeometry(0.035, h * 0.92, 0.11), rindMat);
    rindEdge.position.set(bottom * 0.72, h * 0.46, 0.05);
    rindEdge.rotation.z = kind === "tall-pyramid" ? -0.28 : -0.38;
    slice.add(mesh, rindEdge);
  } else if (kind === "unspecified") {
    return;
  } else {
    const r = kind === "small-cylinder" || kind === "palet" ? 0.18 : 0.28;
    const h = kind === "tall-cylinder" ? 0.38 : kind === "small-cylinder" || kind === "palet" ? 0.12 : 0.18;
    const geo = new THREE.CylinderGeometry(r, r, h, 20, 1, false, 0, Math.PI / 2.4);
    const mesh = new THREE.Mesh(geo, [paste, rindMat, rindMat]);
    mesh.position.y = h / 2;
    slice.add(mesh);
    const face = new THREE.Mesh(new THREE.CircleGeometry(r * 0.98, 18, 0, Math.PI / 2.4), paste);
    face.rotation.x = -Math.PI / 2;
    face.position.y = h + 0.001;
    slice.add(face);
  }
  slice.position.set(0.4, 0, 0.28);
  slice.rotation.y = -0.15;
  slice.scale.setScalar(1.05);
  group.add(slice);
}

function heartGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.18);
  shape.bezierCurveTo(0, 0.18, -0.02, 0.32, -0.18, 0.32);
  shape.bezierCurveTo(-0.38, 0.32, -0.38, 0.08, -0.38, 0.08);
  shape.bezierCurveTo(-0.38, -0.08, -0.18, -0.22, 0, -0.36);
  shape.bezierCurveTo(0.18, -0.22, 0.38, -0.08, 0.38, 0.08);
  shape.bezierCurveTo(0.38, 0.08, 0.38, 0.32, 0.18, 0.32);
  shape.bezierCurveTo(0.02, 0.32, 0, 0.18, 0, 0.18);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

function clothParcel() {
  const group = new THREE.Group();
  const cloth = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 16, 12),
    mat(0xe7d7b8, 0.92),
  );
  cloth.scale.set(1.15, 0.72, 1);
  cloth.position.y = 0.2;
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), mat(0xc4a882, 0.8));
  knot.position.set(0.02, 0.38, 0.02);
  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.018, 8, 16), mat(0x8b5a3a, 0.7));
  tie.rotation.x = Math.PI / 2;
  tie.position.y = 0.28;
  group.add(cloth, knot, tie);
  return group;
}

export function createCheeseMesh(cheese, { cut = true, scale = 1 } = {}) {
  const group = new THREE.Group();
  const kind = shapeKind(cheese);
  group.userData.cheeseId = cheese.id;
  group.userData.kind = kind;

  if (kind === "unspecified") {
    group.add(clothParcel());
    group.scale.setScalar(scale);
    return group;
  }

  const rind = rindLook(cheese, kind);
  const rindMat = mat(rind.color, rind.roughness);

  if (kind === "truncated-pyramid") {
    const geo = new THREE.CylinderGeometry(0.13, 0.34, 0.46, 4);
    geo.rotateY(Math.PI / 4);
    const mesh = new THREE.Mesh(geo, rindMat);
    mesh.position.y = 0.23;
    group.add(mesh);
  } else if (kind === "tall-pyramid") {
    const geo = new THREE.CylinderGeometry(0.035, 0.28, 0.78, 4);
    geo.rotateY(Math.PI / 4);
    const mesh = new THREE.Mesh(geo, rindMat);
    mesh.position.y = 0.39;
    group.add(mesh);
  } else if (kind === "small-cylinder") {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.11, 22), rindMat);
    mesh.position.y = 0.055;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), rindMat);
    dome.scale.y = 0.28;
    dome.position.y = 0.11;
    group.add(mesh, dome);
  } else if (kind === "heart") {
    const mesh = new THREE.Mesh(heartGeometry(), rindMat);
    mesh.position.y = 0.1;
    group.add(mesh);
  } else if (kind === "square") {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 0.52), rindMat);
    mesh.position.y = 0.08;
    group.add(mesh);
  } else if (kind === "strapped-cylinder") {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 24), rindMat);
    mesh.position.y = 0.1;
    group.add(mesh);
    for (let i = 0; i < 5; i += 1) {
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.018, 6, 20), mat(0x6b4a2a, 0.7));
      strap.rotation.x = Math.PI / 2;
      strap.position.y = 0.04 + i * 0.03;
      group.add(strap);
    }
  } else if (kind === "langres") {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.28, 24), rindMat);
    mesh.position.y = 0.14;
    const well = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.06, 18), mat(0xb56a38, 0.65));
    well.position.y = 0.27;
    group.add(mesh, well);
  } else if (kind === "barrel") {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.34, 20), rindMat);
    mesh.scale.set(1.08, 1, 1.08);
    mesh.position.y = 0.17;
    group.add(mesh);
  } else if (kind === "truncated-cone" || kind === "straw-cone" || kind === "cornet") {
    const top = kind === "cornet" ? 0.08 : 0.14;
    const bottom = kind === "cornet" ? 0.22 : 0.24;
    const h = kind === "straw-cone" ? 0.42 : 0.28;
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, h, 22), rindMat);
    mesh.position.y = h / 2;
    group.add(mesh);
    if (kind === "straw-cone") {
      const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, h + 0.16, 8), mat(0xd8c27a, 0.7));
      straw.position.y = h / 2;
      group.add(straw);
    }
  } else if (kind === "banon") {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 20), mat(0x6f8a45, 0.85));
    mesh.position.y = 0.06;
    const leafA = new THREE.Mesh(new THREE.CircleGeometry(0.26, 10), mat(0x5d7a38, 0.9));
    leafA.rotation.x = -Math.PI / 2;
    leafA.position.y = 0.125;
    const raffia = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.012, 6, 18), mat(0xc4a15a, 0.7));
    raffia.rotation.x = Math.PI / 2;
    raffia.position.y = 0.08;
    group.add(mesh, leafA, raffia);
  } else if (kind === "mont-dor") {
    const box = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 24), mat(0xc4a06a, 0.7));
    box.position.y = 0.04;
    const cheese = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.12, 24), rindMat);
    cheese.position.y = 0.12;
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.02, 6, 22), mat(0xb08958, 0.65));
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.12;
    group.add(box, cheese, band);
  } else if (kind === "morbier") {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.16, 28), rindMat);
    mesh.position.y = 0.08;
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.405, 0.405, 0.025, 28), mat(0x2a2420, 0.8));
    stripe.position.y = 0.08;
    group.add(mesh, stripe);
  } else if (kind === "concave-wheel") {
    const points = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.4, 0.02),
      new THREE.Vector2(0.42, 0.08),
      new THREE.Vector2(0.36, 0.16),
      new THREE.Vector2(0.4, 0.22),
      new THREE.Vector2(0.0, 0.22),
    ];
    const mesh = new THREE.Mesh(new THREE.LatheGeometry(points, 28), rindMat);
    group.add(mesh);
  } else if (kind === "wheel" || kind === "holed-wheel") {
    const r = kind === "holed-wheel" ? 0.46 : 0.42;
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.16, 28), rindMat);
    mesh.position.y = 0.08;
    group.add(mesh);
    if (kind === "holed-wheel") {
      const holeMat = mat(pasteColor(cheese), 0.5);
      for (const [x, z] of [[0.12, 0.08], [-0.1, 0.14], [0.05, -0.16], [-0.18, -0.04]]) {
        const hole = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), holeMat);
        hole.position.set(x, 0.16, z);
        group.add(hole);
      }
    }
  } else if (kind === "palet") {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.07, 22), rindMat);
    mesh.position.y = 0.035;
    group.add(mesh);
  } else if (kind === "tall-cylinder") {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.4, 24), rindMat);
    mesh.position.y = 0.2;
    group.add(mesh);
  } else if (kind === "large-flat-cylinder") {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.1, 28), rindMat);
    mesh.position.y = 0.05;
    group.add(mesh);
  } else {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.16, 24), rindMat);
    mesh.position.y = 0.08;
    group.add(mesh);
  }

  if (cut) addCutSlice(group, cheese, kind, rind);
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
  const board = new THREE.Mesh(
    new THREE.CylinderGeometry(0.85, 0.85, 0.05, 28),
    mat(0xc4a06a, 0.75),
  );
  board.position.y = -0.02;
  scene.add(board);
  const kind = shapeKind(cheese);
  const viewScale = kind === "small-cylinder" || kind === "palet" ? 1.55 : 1.15;
  const cheeseMesh = createCheeseMesh(cheese, { cut: true, scale: viewScale });
  scene.add(cheeseMesh);

  const state = { renderer, scene, camera, cheeseMesh, running: true, frame: 0, resize: null };
  viewer = state;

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
