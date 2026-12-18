import * as THREE from 'three';

const irisCache = new Map<string, THREE.CanvasTexture>();

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): string {
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

/**
 * Generates a luminous BJD / chibi-doll iris texture with:
 * - soft dark limbal ring
 * - upper lash shadow gradient
 * - jewel-like glowing lower crescent
 * - subtle radial iris fibers & tiny sparkles
 */
export function getIrisTexture(eyeColor: string): THREE.CanvasTexture {
  const cached = irisCache.get(eyeColor);
  if (cached) return cached;

  const size = 256;
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.46;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const base = hexToRgb(eyeColor);
    const deep = hexToRgb('#160c1f');
    const glow = hexToRgb('#fff4fb');

    // Fill background with deep limbal tone
    ctx.fillStyle = mixRgb(base, deep, 0.55);
    ctx.fillRect(0, 0, size, size);

    // Clip to iris circle
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    // Vertical jewel gradient (rich dark top -> vibrant mid -> bright glowing bottom)
    const vGrad = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
    vGrad.addColorStop(0, mixRgb(base, deep, 0.62));
    vGrad.addColorStop(0.38, mixRgb(base, deep, 0.18));
    vGrad.addColorStop(0.7, mixRgb(base, glow, 0.28));
    vGrad.addColorStop(1, mixRgb(base, glow, 0.62));
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, 0, size, size);

    // Lower luminous crescent highlight (gives that signature sparkling doll-eye look)
    const crescentGrad = ctx.createRadialGradient(
      cx,
      cy + r * 0.42,
      r * 0.05,
      cx,
      cy + r * 0.36,
      r * 0.62
    );
    crescentGrad.addColorStop(0, 'rgba(255, 250, 255, 0.72)');
    crescentGrad.addColorStop(0.5, 'rgba(255, 235, 250, 0.25)');
    crescentGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = crescentGrad;
    ctx.fillRect(0, 0, size, size);

    // Subtle radial iris fibers
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r * 0.34, cy + Math.sin(a) * r * 0.34);
      ctx.lineTo(cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9);
      ctx.stroke();
    }

    // Soft pupil center
    const pupilGrad = ctx.createRadialGradient(
      cx,
      cy - r * 0.04,
      r * 0.14,
      cx,
      cy - r * 0.04,
      r * 0.44
    );
    pupilGrad.addColorStop(0, '#120918');
    pupilGrad.addColorStop(0.75, 'rgba(20, 10, 28, 0.92)');
    pupilGrad.addColorStop(1, 'rgba(20, 10, 28, 0)');
    ctx.fillStyle = pupilGrad;
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.04, r * 0.44, 0, Math.PI * 2);
    ctx.fill();

    // Soft upper eyelid shadow
    const topShadow = ctx.createLinearGradient(cx, cy - r, cx, cy - r * 0.15);
    topShadow.addColorStop(0, 'rgba(18, 8, 28, 0.58)');
    topShadow.addColorStop(1, 'rgba(18, 8, 28, 0)');
    ctx.fillStyle = topShadow;
    ctx.fillRect(0, 0, size, size);

    // Soft outer limbal ring
    ctx.strokeStyle = mixRgb(base, deep, 0.72);
    ctx.lineWidth = size * 0.06;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.98, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  irisCache.set(eyeColor, texture);
  return texture;
}
