import { GLTFLoader } from "/vendor/addons/loaders/GLTFLoader.js";

const loader = new GLTFLoader();
const cache = new Map();

export function loadGltf(url) {
  if (!cache.has(url)) {
    cache.set(
      url,
      loader.loadAsync(url).catch((error) => {
        cache.delete(url);
        throw error;
      }),
    );
  }
  return cache.get(url);
}

export function cloneScene(root) {
  const clone = root.clone(true);
  clone.traverse((obj) => {
    if (!obj.isMesh) return;
    if (obj.geometry) obj.geometry = obj.geometry.clone();
    if (!obj.material) return;
    if (Array.isArray(obj.material)) {
      obj.material = obj.material.map((material) => material.clone());
    } else {
      obj.material = obj.material.clone();
    }
  });
  return clone;
}
