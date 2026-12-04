export const ARENA_DIMENSIONS = {
  width: 10,
  depth: 7,
} as const;

/**
 * Strict 10-swatch palette mirrored for Three.js & Canvas 2D rendering.
 * Zero red, zero yellow — purely monochrome & deep plum.
 */
export const PALETTE = {
  obsidian: '#0E0E0E',
  surfaceDark: '#151415',
  paper: '#FAFAFA',
  charcoal: '#323232',
  silver: '#BCBCBC',
  graphite: '#555555',
  ash: '#9A9A9A',
  steel: '#787878',
  plum: '#442B35',
  mauve: '#634B54',
  noirPlum: '#2B1D24',
  attention: '#634B54',
  attentionDark: '#2B1D24',
  unknown: '#9A9A9A',
} as const;
