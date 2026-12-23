import * as THREE from "three";
import type { MarkerTone } from "./phase-markers.js";

const TEXTURE_PX = 256;
const LINE_PX = TEXTURE_PX * 0.035;
// The calendar's day number sits on the ring's top left; the ring opens
// around it rather than running through it.
const NUMBER_ANGLE = (-3 * Math.PI) / 4;
const NUMBER_GAP = Math.PI / 4.5;

// Amber is taken: it means today.
const LOOKS: Record<MarkerTone, { color: number; opacity: number }> = {
  plain: { color: 0xffffff, opacity: 0.32 },
  supermoon: { color: 0xffffff, opacity: 0.8 },
  eclipse: { color: 0xe0603a, opacity: 1 },
};

function drawRing(open: boolean): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = TEXTURE_PX;
  canvas.height = TEXTURE_PX;
  const ctx = canvas.getContext("2d")!;
  const gap = open ? NUMBER_GAP : 0;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = LINE_PX;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(
    TEXTURE_PX / 2,
    TEXTURE_PX / 2,
    TEXTURE_PX / 2 - LINE_PX,
    NUMBER_ANGLE + gap / 2,
    NUMBER_ANGLE - gap / 2 + Math.PI * 2
  );
  ctx.stroke();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Shared across every grid mount, never disposed.
const textures = new Map<boolean, THREE.CanvasTexture>();
const materials = new Map<string, THREE.SpriteMaterial>();

function getTexture(open: boolean): THREE.CanvasTexture {
  let texture = textures.get(open);
  if (!texture) {
    texture = drawRing(open);
    textures.set(open, texture);
  }
  return texture;
}

export function getRingMaterial(tone: MarkerTone, open: boolean): THREE.SpriteMaterial {
  const key = `${tone}-${open}`;
  let material = materials.get(key);
  if (!material) {
    material = new THREE.SpriteMaterial({ map: getTexture(open), transparent: true, depthTest: false, ...LOOKS[tone] });
    materials.set(key, material);
  }
  return material;
}
