// The layout of shadows_2k.webp, which scripts/moon-maps writes and the shader
// reads. From any place on the Moon the Sun always rises and sets near the same
// points of the horizon, so its shadows come down to two numbers: how high the
// Sun has to be for the terrain to let it in, in the morning and in the
// evening. In degrees above level ground, and negative on peaks, which see the
// Sun when the plains don't.
//
// Mornings are the left half of the image and evenings the right, each covering
// the side we see, plus the bit that libration brings round.
export const SHADOW_MAP = {
  edgeLongitude: 100,
  minAltitude: -6,
  maxAltitude: 26,
};
