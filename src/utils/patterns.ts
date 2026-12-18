import * as THREE from 'three';
import { PatternStyle } from '../types/wardrobe';

const textureCache = new Map<string, THREE.CanvasTexture>();

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerRadius: number,
  innerRadius: number
) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerRadius);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(
      cx + Math.cos(rot) * outerRadius,
      cy + Math.sin(rot) * outerRadius
    );
    rot += step;
    ctx.lineTo(
      cx + Math.cos(rot) * innerRadius,
      cy + Math.sin(rot) * innerRadius
    );
    rot += step;
  }
  ctx.lineTo(cx, cy - outerRadius);
  ctx.closePath();
  ctx.fill();
}

function drawHeart(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number
) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + size * 0.35);
  ctx.bezierCurveTo(
    cx - size,
    cy - size * 0.35,
    cx - size * 0.5,
    cy - size,
    cx,
    cy - size * 0.35
  );
  ctx.bezierCurveTo(
    cx + size * 0.5,
    cy - size,
    cx + size,
    cy - size * 0.35,
    cx,
    cy + size * 0.35
  );
  ctx.closePath();
  ctx.fill();
}

export function getFabricTexture(
  baseColor: string,
  accentColor: string,
  pattern: PatternStyle
): THREE.CanvasTexture | null {
  const key = `${baseColor}_${accentColor}_${pattern}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, size, size);

  // A very light woven texture makes even a plain fabric feel like cloth
  // instead of flat plastic. Keep it subtle so the chosen colour stays true.
  ctx.save();
  ctx.globalAlpha = 0.035;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  for (let i = 0; i < size; i += 6) {
    ctx.beginPath();
    ctx.moveTo(i + 0.5, 0);
    ctx.lineTo(i + 0.5, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i + 0.5);
    ctx.lineTo(size, i + 0.5);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.035;
  ctx.fillStyle = '#29324a';
  for (let i = 0; i < 220; i++) {
    const x = (i * 73.7) % size;
    const y = (i * 149.3) % size;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.restore();

  if (pattern === 'dots') {
    ctx.fillStyle = accentColor;
    const step = 64;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const offsetX = (y / step) % 2 === 0 ? 0 : step / 2;
        ctx.beginPath();
        ctx.arc((x + offsetX + 16) % size, y + 32, 12, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (pattern === 'stripes') {
    ctx.fillStyle = accentColor;
    ctx.globalAlpha = 0.65;
    for (let x = 0; x < size; x += 32) {
      ctx.fillRect(x, 0, 12, size);
    }
    ctx.globalAlpha = 1;
  } else if (pattern === 'stars') {
    ctx.fillStyle = '#fff5b8';
    const positions = [
      [36, 40, 16],
      [150, 32, 12],
      [215, 90, 17],
      [96, 118, 15],
      [42, 195, 14],
      [172, 185, 18],
      [230, 228, 11]
    ];
    positions.forEach(([x, y, r]) => {
      drawStar(ctx, x, y, 5, r, r * 0.45);
    });
  } else if (pattern === 'hearts') {
    ctx.fillStyle = accentColor;
    const step = 64;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const offsetX = (y / step) % 2 === 0 ? 0 : step / 2;
        drawHeart(ctx, (x + offsetX + 16) % size, y + 36, 15);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 2);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;

  textureCache.set(key, texture);
  return texture;
}
