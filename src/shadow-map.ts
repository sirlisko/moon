// The layout of shadows_2k.webp, which scripts/moon-maps writes and the shader
// reads. From any place on the Moon the Sun always rises and sets near the same
// points of the horizon, so its shadows come down to two numbers: how high the
// Sun has to be for the terrain to let it in, in the morning and in the
// evening. In degrees above level ground, and negative on peaks, which see the
// Sun when the plains don't.
//
// Two maps of the whole Moon: mornings above, evenings below.
export const SHADOW_MAP = {
  minAltitude: -6,
  maxAltitude: 26,
};
