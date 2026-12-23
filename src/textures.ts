import * as THREE from "three";

const COLOR_URL = "/lroc_color_2k.webp";
const LIGHT_RELIEF_URL = "/relief_1k.webp";
// Four times the size of everything above: scripts/moon-maps.ts makes them.
const FINE_COLOR_URL = "/lroc_color_4k.webp";
const FINE_RELIEF_URL = "/relief_4k.webp";
// Towards the limb the surface is seen at a slant, which blurs it otherwise.
const DETAIL_ANISOTROPY = 8;

export interface DetailMaps {
  color: THREE.Texture;
  // A normal map: red leans east, green leans north.
  relief: THREE.Texture;
}

let colorMap: THREE.Texture | null = null;
let colorMapLoaded = false;
const colorMapListeners: Array<() => void> = [];
const loadListeners: Array<() => void> = [];
const loader = new THREE.TextureLoader();
// Decodes off the main thread, where a 4k map would hold up a slow phone for
// half a second. Its images can't be flipped on their way to the GPU, as
// three.js does with the others, so they come flipped already.
const bitmapLoader = new THREE.ImageBitmapLoader().setOptions({ imageOrientation: "flipY", premultiplyAlpha: "none" });

function notifyLoaded() {
  loadListeners.forEach((cb) => cb());
}

// Loaded once and shared across every view/mesh in the app — the grid alone
// can have ~366 meshes, all sampling the same image.
export function getColorMap(): THREE.Texture {
  if (!colorMap) {
    colorMap = loader.load(COLOR_URL, () => {
      colorMapLoaded = true;
      colorMapListeners.splice(0).forEach((cb) => cb());
      notifyLoaded();
    });
    colorMap.colorSpace = THREE.SRGBColorSpace; // color data — gamma-correct
  }
  return colorMap;
}

// Fires once the color map (the visually-dominant texture) has actually
// arrived — used to hide the startup loading indicator instead of showing a
// flash of default-gray moon.
export function onColorMapReady(callback: () => void): void {
  if (colorMapLoaded) callback();
  else colorMapListeners.push(callback);
}

// Fires every time a texture arrives. Frames are only drawn when
// something changes (see main.js), and a texture landing under a moon
// that's otherwise sitting still is such a change.
export function onTextureLoad(callback: () => void): void {
  loadListeners.push(callback);
}

// What the detail view draws with until something better arrives.
let fineColorMap: THREE.Texture | null = null;
let reliefMap: THREE.Texture = createFlatRelief();

function createFlatRelief(): THREE.Texture {
  const texture = new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1);
  texture.needsUpdate = true;
  return texture;
}

// The best maps that have arrived so far.
export function getDetailMaps(): DetailMaps {
  return { color: fineColorMap ?? getColorMap(), relief: reliefMap };
}

async function loadDetailMap(url: string, use: (texture: THREE.Texture) => void): Promise<void> {
  try {
    const texture = new THREE.Texture(await bitmapLoader.loadAsync(url));
    texture.flipY = false;
    texture.anisotropy = DETAIL_ANISOTROPY;
    texture.needsUpdate = true;
    use(texture);
    notifyLoaded();
  } catch {
    // The Moon stays as sharp as it already is.
  }
}

let lightRelief: Promise<void> | null = null;
export function loadLightRelief(): Promise<void> {
  // Not alongside the color map: on a slow connection sharing it kept the
  // Moon off the screen for longer, for relief that can follow.
  lightRelief ??= new Promise<void>((resolve) => onColorMapReady(resolve)).then(() =>
    loadDetailMap(LIGHT_RELIEF_URL, (texture) => (reliefMap = texture))
  );
  return lightRelief;
}

function savesData(): boolean {
  // Chromium only, so TypeScript doesn't know it.
  return (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData ?? false;
}

// Over a megabyte, so only for whoever opens a single Moon.
let fineMapsRequested = false;
export async function loadFineMaps(): Promise<void> {
  if (fineMapsRequested || savesData()) return;
  fineMapsRequested = true;
  await loadLightRelief();
  await Promise.all([
    loadDetailMap(FINE_COLOR_URL, (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      fineColorMap = texture;
    }),
    loadDetailMap(FINE_RELIEF_URL, (texture) => (reliefMap = texture)),
  ]);
}
