import * as THREE from "three";
import type { ViewDirection } from "./astronomy.js";
// .ts because scripts/print-moon has Node run this file as it is.
import { SHADOW_MAP } from "./shadow-map.ts";
import type { DetailMaps } from "./textures.js";

// Earthshine — sunlight bounced off the Earth onto the Moon's night side,
// the real "old moon in the new moon's arms". It replaces what used to be a
// flat ambient term plus an additive rim halo, and does their job (keeping an
// unlit new-moon day from reading as an empty slot) with the right shape: a
// faint fill across the whole Earth-facing disc rather than a ring around it.
//
// As a fraction of SUN_INTENSITY. Real earthshine is ~1/10,000 of sunlight,
// which is invisible in a linear render — the eye's log response is why
// photographs show it at all — so this is a deliberate exaggeration, tuned to
// leave a new moon a dim grey disc against the black sky.
const EARTHSHINE = 0.03;
// Earth is blue-white, and the Da Vinci glow reads faintly cool.
const EARTHSHINE_COLOR = 0xdfe9ff;

// Irradiance of sunlight. The calendar's thumbnails and the detail view share
// the shader below, so the same day is the same brightness in both — they sit
// on screen one after the other during the open/close flight, and any mismatch
// reads as the moon changing under you.
export const SUN_INTENSITY = 4.2;

// Where the Earth is, in both views.
const EARTH: ViewDirection = { x: 0, y: 0, z: 1 };

// Earthshine irradiance for a sun direction, in the same units as
// SUN_INTENSITY.
// Earth is "full" as seen from the Moon exactly when the Moon is new for us
// and dark when the Moon is full, so this is the *unlit* fraction of the
// Moon's disc: bright on a thin crescent, gone by full moon. Earth sits in the
// viewer's own direction, which is where both views put this light.
export function earthshineFromSun(sun: ViewDirection): number {
  return (SUN_INTENSITY * EARTHSHINE * (1 - sun.z)) / 2;
}

// How much the ground scatters light the Moon's own way rather than like chalk
// (Lambert), 0 to 1. Dust sends light back where it came from, so a full Moon
// is as bright at its edge as in the middle, instead of shaded like a ball.
// McEwen's lunar-Lambert fit to the real Moon, by the angle between the Sun
// and the viewer as seen from there — up to a limit, since all of it made the
// full Moon's edge brighter than its middle, where photographs have it dimmer.
const MOST_SCATTER = 0.5;
export function lunarScatter(sun: ViewDirection, viewer: ViewDirection = EARTH): number {
  const cosine = sun.x * viewer.x + sun.y * viewer.y + sun.z * viewer.z;
  const degrees = (Math.acos(Math.max(-1, Math.min(1, cosine))) * 180) / Math.PI;
  const fit = 1 - 0.019 * degrees + 0.242e-3 * degrees ** 2 - 1.46e-6 * degrees ** 3;
  return Math.max(0, Math.min(MOST_SCATTER, fit));
}

// Linear-space, like every color three.js hands a shader (Color converts from
// sRGB on construction).
export function earthshineColor(): THREE.Color {
  return new THREE.Color(EARTHSHINE_COLOR);
}

// Tones NASA's color map like photographs of the Moon and NASA's own renders:
// calmer colors, darker seas against the highlands, and a little warmth.
export const TONE = { saturation: 0.45, contrast: 1.25, tint: [1.03, 1, 0.97] };

const VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vToViewer;
  varying vec2 vUv;
  #ifdef RELIEF
    varying vec3 vWorldEast;
  #endif
  void main() {
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    #ifdef RELIEF
      // Along the sphere's parallels, the way its texture runs.
      vWorldEast = mat3(modelMatrix) * vec3(normal.z, 0.0, -normal.x);
    #endif
    vToViewer = isOrthographic ? vec3(0.0, 0.0, 1.0) : cameraPosition - (modelMatrix * vec4(position, 1.0)).xyz;
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// GLSL wants a decimal point even in whole numbers.
const glsl = (value: number) => value.toFixed(4);

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D map;
  uniform vec3 uSunDir;
  uniform float uSunIntensity;
  uniform float uLunarScatter;
  uniform float uEarthshine;
  uniform vec3 uEarthshineColor;
  varying vec3 vWorldNormal;
  varying vec3 vToViewer;
  varying vec2 vUv;
  #ifdef RELIEF
    uniform sampler2D uRelief;
    uniform sampler2D uShadows;
    varying vec3 vWorldEast;

    // How much of the Sun shows from this ground, 0 to 1. See SHADOW_MAP.
    float sunVisibility(vec3 ground, vec3 east) {
      float column = (vUv.x - 0.5) * ${glsl(360 / (2 * SHADOW_MAP.edgeLongitude))} + 0.5;
      float across = clamp(column, 0.001, 0.999) * 0.5;
      float morning = texture2D(uShadows, vec2(across, vUv.y)).r;
      float evening = texture2D(uShadows, vec2(across + 0.5, vUv.y)).r;
      float stored = mix(evening, morning, smoothstep(-0.1, 0.1, dot(east, uSunDir)));
      float lowest = mix(${glsl(SHADOW_MAP.minAltitude)}, ${glsl(SHADOW_MAP.maxAltitude)}, stored);
      // The far side, for whoever turns the Moon round, has none.
      lowest *= step(abs(column - 0.5), 0.5);
      float altitude = degrees(asin(clamp(dot(ground, uSunDir), -1.0, 1.0)));
      // The Sun is half a degree across, but near the edge of the disc a
      // single pixel spans more than that.
      float blur = max(0.27, fwidth(altitude));
      return smoothstep(-blur, blur, altitude - lowest);
    }
  #endif
  // three.js only defines this inside its own <common> chunk, which a
  // ShaderMaterial doesn't pull in.
  const float RECIPROCAL_PI_ = 0.3183098862;
  vec3 tone(vec3 albedo) {
    float grey = dot(albedo, vec3(0.2126, 0.7152, 0.0722));
    vec3 calmed = mix(vec3(grey), albedo, ${glsl(TONE.saturation)});
    return pow(calmed, vec3(${glsl(TONE.contrast)})) * vec3(${TONE.tint.map(glsl).join(", ")});
  }
  void main() {
    vec3 normal = normalize(vWorldNormal);
    // The color map is flagged SRGBColorSpace, so this sample is already
    // decoded to linear light — which is the space the lighting below works in.
    vec3 texColor = tone(texture2D(map, vUv).rgb);
    float daylight = 1.0;
    #ifdef RELIEF
      vec3 east = normalize(vWorldEast);
      daylight = sunVisibility(normal, east);
      vec3 slope = texture2D(uRelief, vUv).xyz * 2.0 - 1.0;
      normal = normalize(slope.x * east + slope.y * cross(normal, east) + slope.z * normal);
    #endif
    float ndotl = max(dot(normal, uSunDir), 0.0);
    float ndotv = max(dot(normal, normalize(vToViewer)), 0.0);
    // Lommel-Seeliger, scaled to match Lambert where both face the ground.
    float scattered = 2.0 * ndotl / max(ndotl + ndotv, 0.001);
    float sunlight = uSunIntensity * daylight * mix(ndotl, scattered, uLunarScatter);
    // Earth is at +z, where the viewer starts out, and stays there when the
    // detail view's camera orbits — earthshine is simply strongest face-on and
    // falls away towards the limb.
    vec3 irradiance = vec3(sunlight) + uEarthshineColor * uEarthshine * max(normal.z, 0.0);
    // Albedo / π times the light's irradiance.
    gl_FragColor = vec4(texColor * RECIPROCAL_PI_ * irradiance, 1.0);
    // Linear → the renderer's output color space. A ShaderMaterial bypasses
    // the encoding the built-in materials get.
    #include <colorspace_fragment>
  }
`;

// A self-lit material: no scene lights involved, just a per-material sun
// direction — which lets hundreds of cells each show a different, correct
// terminator without touching three.js's scene-light machinery.
function createMoonMaterial(maps: Partial<DetailMaps> & Pick<DetailMaps, "color">): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    defines: maps.relief ? { RELIEF: "" } : {},
    uniforms: {
      map: { value: maps.color },
      uRelief: { value: maps.relief ?? null },
      uShadows: { value: maps.shadows ?? null },
      uSunDir: { value: new THREE.Vector3() },
      uSunIntensity: { value: SUN_INTENSITY },
      uLunarScatter: { value: 0 },
      uEarthshine: { value: 0 },
      uEarthshineColor: { value: earthshineColor() },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
  });
}

// Both directions in world space, and of unit length.
export function setSun(material: THREE.ShaderMaterial, sun: ViewDirection, viewer?: ViewDirection): void {
  material.uniforms.uSunDir!.value.set(sun.x, sun.y, sun.z);
  material.uniforms.uLunarScatter!.value = lunarScatter(sun, viewer);
  material.uniforms.uEarthshine!.value = earthshineFromSun(sun);
}

export function createMoonCellMaterial(color: THREE.Texture, sun: ViewDirection): THREE.ShaderMaterial {
  const material = createMoonMaterial({ color });
  setSun(material, sun);
  return material;
}

export function createMoonDetailMaterial(maps: DetailMaps): THREE.ShaderMaterial {
  return createMoonMaterial(maps);
}

// One map per call, for each to reach the GPU in a frame of its own. Returns
// whether there was one to change.
export function updateDetailMaps({ uniforms }: THREE.ShaderMaterial, maps: DetailMaps): boolean {
  const newer = [
    [uniforms.map!, maps.color],
    [uniforms.uRelief!, maps.relief],
    [uniforms.uShadows!, maps.shadows],
  ] as const;
  const next = newer.find(([uniform, texture]) => uniform.value !== texture);
  if (next) next[0].value = next[1];
  return next !== undefined;
}
