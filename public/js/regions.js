export const REGION_LOOK = {
  normandie: { sky: 0xb4c6d2, fog: 0xb4c6d2, hemiSky: 0xe8eef2, hemiGround: 0x5d6a48, sun: 0xf2efe4, wrap: "#b7c6b0" },
  thierache: { sky: 0xaec0cc, fog: 0xaec0cc, hemiSky: 0xe4eaee, hemiGround: 0x5a6844, sun: 0xf0ece0, wrap: "#b3c2aa" },
  brie: { sky: 0xc5d6e2, fog: 0xc5d6e2, hemiSky: 0xfff4dc, hemiGround: 0x6d7a55, sun: 0xfff1d0, wrap: "#c9d4a8" },
  bourgogne: { sky: 0xc8d6de, fog: 0xc8d6de, hemiSky: 0xfff1d8, hemiGround: 0x6a7048, sun: 0xffe8c4, wrap: "#cfc89a" },
  vosges: { sky: 0xa8c0d0, fog: 0xa8c0d0, hemiSky: 0xe6eef2, hemiGround: 0x4e6240, sun: 0xf4efe0, wrap: "#9fb48a" },
  jura: { sky: 0xb0c8d6, fog: 0xb0c8d6, hemiSky: 0xeaf1f4, hemiGround: 0x556848, sun: 0xf6f0dc, wrap: "#adc09a" },
  savoie: { sky: 0x9ec4e4, fog: 0xb7d4ea, hemiSky: 0xf4f8fc, hemiGround: 0x4f6840, sun: 0xfff6e4, wrap: "#a8c4a0" },
  dauphine: { sky: 0xbcd0dc, fog: 0xbcd0dc, hemiSky: 0xfff3dc, hemiGround: 0x64724c, sun: 0xffefcc, wrap: "#c2c89a" },
  lyonnais: { sky: 0xc4d4dc, fog: 0xc4d4dc, hemiSky: 0xfff0d4, hemiGround: 0x6a7048, sun: 0xffe6be, wrap: "#cdc496" },
  auvergne: { sky: 0xb4c4cc, fog: 0xb4c4cc, hemiSky: 0xece8dc, hemiGround: 0x4e5a40, sun: 0xf4ead4, wrap: "#a8b48a" },
  aubrac: { sky: 0xb8c8d0, fog: 0xb8c8d0, hemiSky: 0xf0eee4, hemiGround: 0x5c6848, sun: 0xf6f0dc, wrap: "#b4be96" },
  causses: { sky: 0xd0d8d4, fog: 0xd0d8d4, hemiSky: 0xfff4dc, hemiGround: 0x7a7050, sun: 0xffe8c0, wrap: "#d2c48a" },
  cevennes: { sky: 0xc8d2cc, fog: 0xc8d2cc, hemiSky: 0xfff0d4, hemiGround: 0x6a6844, sun: 0xffe4b8, wrap: "#c8bc88" },
  pyrenees: { sky: 0xa6c4dc, fog: 0xb4d0e2, hemiSky: 0xf2f6f8, hemiGround: 0x516844, sun: 0xfff4dc, wrap: "#a8c09a" },
  provence: { sky: 0xe4d2a8, fog: 0xe0d0aa, hemiSky: 0xfff0cc, hemiGround: 0x7a6840, sun: 0xffe0a8, wrap: "#d8c48a" },
  corse: { sky: 0x7eb8d8, fog: 0x9ecce0, hemiSky: 0xf4fbff, hemiGround: 0x5a6840, sun: 0xfff4d8, wrap: "#8fb8b0" },
  berry: { sky: 0xc2d6e4, fog: 0xc2d6e4, hemiSky: 0xfff4dc, hemiGround: 0x6d7a55, sun: 0xfff1d0, wrap: "#c5d4a4" },
  touraine: { sky: 0xc4d6e2, fog: 0xc4d6e2, hemiSky: 0xfff6e4, hemiGround: 0x6a7850, sun: 0xfff0cc, wrap: "#c8d4a6" },
  poitou: { sky: 0xc0d4e0, fog: 0xc0d4e0, hemiSky: 0xfff4dc, hemiGround: 0x6c7852, sun: 0xfff0cc, wrap: "#c6d2a4" },
};

export function regionLook(territoryId) {
  return REGION_LOOK[territoryId] || REGION_LOOK.berry;
}

export function villageModelUrl(territoryId) {
  if (territoryId && REGION_LOOK[territoryId]) return `/models/villages/${territoryId}.glb`;
  return "/models/village.glb";
}
