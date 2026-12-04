import * as THREE from 'three';
import { PALETTE } from '../constants/arena';

const textureCache = new Map<number, THREE.CanvasTexture>();

/**
 * Generates a warm tactile alabaster & charcoal ArUco 6x6 crate texture.
 */
export function getArucoCrateTexture(arucoId: number): THREE.CanvasTexture {
  const cached = textureCache.get(arucoId);
  if (cached) return cached;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Crisp light-silver crate face
  ctx.fillStyle = '#D6D6D6';
  ctx.fillRect(0, 0, size, size);

  // Muted graphite border
  ctx.strokeStyle = PALETTE.graphite;
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, size - 10, size - 10);

  // Warm paper quiet zone
  const pad = 34;
  const markerSize = size - pad * 2;
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(pad - 8, pad - 8, markerSize + 16, markerSize + 16);

  const cells = 6;
  const cellSize = markerSize / cells;

  let seed = (arucoId * 2654435761) >>> 0;
  const nextBit = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return (seed >>> 24) & 1;
  };

  for (let row = 0; row < cells; row++) {
    for (let col = 0; col < cells; col++) {
      const isBorder =
        row === 0 || col === 0 || row === cells - 1 || col === cells - 1;
      const isBlack = isBorder ? true : nextBit() === 1;
      ctx.fillStyle = isBlack ? PALETTE.obsidian : PALETTE.paper;
      ctx.fillRect(
        pad + col * cellSize,
        pad + row * cellSize,
        Math.ceil(cellSize),
        Math.ceil(cellSize),
      );
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  textureCache.set(arucoId, texture);
  return texture;
}
