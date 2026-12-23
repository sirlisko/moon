import * as THREE from "three";

const LABEL_OPACITY = 0.55;
const LABEL_HOVER_OPACITY = 1;
const LABEL_HOVER_SCALE = 1.2;
const LABEL_COLOR = new THREE.Color(0xffffff);
// Today is marked on the labels rather than on the moon (this was a ring
// around the cell) — see markToday.
const TODAY_COLOR = 0xffb020;

export interface SpriteScale {
  x: number;
  y: number;
}

// A thin ring texture shared by both marker materials, tinted per material.
// Never disposed.
let sharedRingTexture: THREE.CanvasTexture | null = null;
function getRingTexture(): THREE.CanvasTexture {
  if (!sharedRingTexture) {
    const size = 128;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    const lineWidth = size * 0.035;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - lineWidth, 0, Math.PI * 2);
    ctx.stroke();

    sharedRingTexture = new THREE.CanvasTexture(canvas);
    sharedRingTexture.colorSpace = THREE.SRGBColorSpace;
  }
  return sharedRingTexture;
}

// Marks new/full moon days. Shared across every grid mount, never disposed.
let sharedRingMaterial: THREE.SpriteMaterial | null = null;
export function getRingMaterial(): THREE.SpriteMaterial {
  if (!sharedRingMaterial) {
    sharedRingMaterial = new THREE.SpriteMaterial({
      map: getRingTexture(),
      transparent: true,
      depthTest: false,
      opacity: 0.32,
      color: 0xffffff,
    });
  }
  return sharedRingMaterial;
}

export interface TextTexture {
  texture: THREE.CanvasTexture;
  baseScale: SpriteScale;
}

// Rasterizes text once at a fixed resolution, solid white — dimming and
// hover-highlighting are done live via material.opacity/color (see
// setLabelHighlighted) rather than by re-rendering the texture. The
// sprite's on-screen size is likewise controlled entirely via .scale (set
// later, per layout) rather than by the texture's pixel size.
export function createTextTexture(text: string, fontPx: number): TextTexture {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  ctx.font = `${fontPx}px system-ui, sans-serif`;
  const width = Math.ceil(ctx.measureText(text).width) + fontPx * 0.4;
  const height = fontPx * 1.4;
  canvas.width = width;
  canvas.height = height;
  ctx.font = `${fontPx}px system-ui, sans-serif`;
  ctx.fillStyle = "#ffffff";
  ctx.textBaseline = "middle";
  ctx.fillText(text, fontPx * 0.2, height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const worldHeight = 0.7;
  return { texture, baseScale: { x: (width / height) * worldHeight, y: worldHeight } };
}

export function createTextSprite(text: string, { fontPx = 64 }: { fontPx?: number } = {}): THREE.Sprite {
  const { texture, baseScale } = createTextTexture(text, fontPx);
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
    opacity: LABEL_OPACITY,
    color: LABEL_COLOR,
  });
  const sprite = new THREE.Sprite(material);
  sprite.userData.baseScale = baseScale;
  return sprite;
}

// Opacity and scale only: the color is a label's own (today's number is
// tinted, the rest are white), so a highlight that recolored it would erase
// that marking for as long as the pointer sat on the day it marks.
export function setLabelHighlighted(sprite: THREE.Sprite | undefined, highlighted: boolean): void {
  if (!sprite) return;
  const material = sprite.material as THREE.SpriteMaterial;
  material.opacity = highlighted ? LABEL_HOVER_OPACITY : (sprite.userData.baseOpacity ?? LABEL_OPACITY);
  const base: SpriteScale = sprite.userData.currentScale || sprite.userData.baseScale;
  const boost = highlighted ? LABEL_HOVER_SCALE : 1;
  sprite.scale.set(base.x * boost, base.y * boost, 1);
}

// Full opacity as much as the tint is what makes today findable among dimmed
// numbers; the base is stored so the hover highlight restores it rather than
// dropping today's label back to LABEL_OPACITY on the way out.
export function markToday(sprite: THREE.Sprite | undefined): void {
  if (!sprite) return;
  const material = sprite.material as THREE.SpriteMaterial;
  material.color.setHex(TODAY_COLOR);
  material.opacity = LABEL_HOVER_OPACITY;
  sprite.userData.baseOpacity = LABEL_HOVER_OPACITY;
}
