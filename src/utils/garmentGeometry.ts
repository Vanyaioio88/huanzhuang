import * as THREE from 'three';

export type ProfilePoint = readonly [radius: number, y: number];

export interface RevolvedSurfaceOptions {
  /** Angular resolution. The default is plenty for a smooth toy-like silhouette. */
  segments?: number;
  thetaStart?: number;
  thetaLength?: number;
  /** Number of soft folds around the garment. */
  pleatCount?: number;
  /** Fold amplitude as a fraction of the local radius. */
  pleatDepth?: number;
  pleatPower?: number;
  pleatPhase?: number;
  /** Small vertical ripple along the hem, in world units. */
  hemWave?: number;
  hemWaveCount?: number;
  hemWavePhase?: number;
}

/**
 * Builds a surface of revolution from a radius/y profile.
 *
 * Profiles run from top to bottom. Compared with LatheGeometry this keeps
 * full control over UVs, seam shading, soft pleats and wavy hems.
 */
export function createRevolvedSurface(
  profile: readonly ProfilePoint[],
  options: RevolvedSurfaceOptions = {}
): THREE.BufferGeometry {
  const rows = profile.length;
  const segments = options.segments ?? 64;
  const thetaStart = options.thetaStart ?? 0;
  const thetaLength = options.thetaLength ?? Math.PI * 2;
  const pleatCount = options.pleatCount ?? 0;
  const pleatDepth = options.pleatDepth ?? 0;
  const pleatPower = options.pleatPower ?? 1.25;
  const pleatPhase = options.pleatPhase ?? 0;
  const hemWave = options.hemWave ?? 0;
  const hemWaveCount = options.hemWaveCount ?? pleatCount;
  const hemWavePhase = options.hemWavePhase ?? pleatPhase + 0.5;

  const topY = profile[0][1];
  const bottomY = profile[rows - 1][1];
  const height = Math.max(0.0001, topY - bottomY);

  const positions = new Float32Array((segments + 1) * rows * 3);
  const uvs = new Float32Array((segments + 1) * rows * 2);
  const indices: number[] = [];

  let p = 0;
  let uv = 0;
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const angle = thetaStart + thetaLength * u;

    for (let j = 0; j < rows; j++) {
      const [baseRadius, baseY] = profile[j];
      // 0 at the waist/top, 1 at the hem. Folds deepen toward the hem.
      const depth = THREE.MathUtils.clamp((topY - baseY) / height, 0, 1);
      let radius = baseRadius;

      if (pleatCount > 0 && pleatDepth !== 0) {
        const fold =
          Math.sin(angle * pleatCount + pleatPhase) * 0.68 +
          Math.sin(angle * pleatCount * 2 + pleatPhase * 1.7 + 0.5) * 0.18;
        radius *= 1 + pleatDepth * Math.pow(depth, pleatPower) * fold;
      }

      let y = baseY;
      if (hemWave !== 0) {
        y += hemWave * Math.pow(depth, 2.2) * Math.sin(angle * hemWaveCount + hemWavePhase);
      }

      positions[p++] = Math.sin(angle) * radius;
      positions[p++] = y;
      positions[p++] = Math.cos(angle) * radius;

      uvs[uv++] = u;
      // Keep the print upright: bottom of the texture at the hem.
      uvs[uv++] = 1 - depth;
    }
  }

  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < rows - 1; j++) {
      const a = i * rows + j;
      const b = a + 1;
      const c = a + rows;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  // A full revolution duplicates the seam vertices so the UVs can wrap. Blend
  // their normals so the duplicated seam still shades as one smooth surface.
  const isFullRevolution = Math.abs(thetaLength - Math.PI * 2) < 0.0001;
  if (isFullRevolution) {
    const normal = geometry.getAttribute('normal') as THREE.BufferAttribute;
    for (let j = 0; j < rows; j++) {
      const a = j;
      const b = segments * rows + j;
      const nx = normal.getX(a) + normal.getX(b);
      const ny = normal.getY(a) + normal.getY(b);
      const nz = normal.getZ(a) + normal.getZ(b);
      const len = Math.hypot(nx, ny, nz) || 1;
      normal.setXYZ(a, nx / len, ny / len, nz / len);
      normal.setXYZ(b, nx / len, ny / len, nz / len);
    }
    normal.needsUpdate = true;
  }

  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

/** Smoothly samples a [radius, y] spline and returns top-to-bottom points. */
export function smoothProfile(points: readonly ProfilePoint[], samples = 28): ProfilePoint[] {
  const curve = new THREE.SplineCurve(
    points.map(([radius, y]) => new THREE.Vector2(radius, y))
  );
  return curve
    .getSpacedPoints(samples)
    .map((point) => [Math.max(0.015, point.x), point.y] as const);
}

/** Radius of a top-to-bottom profile at a given height. */
export function radiusAtHeight(profile: readonly ProfilePoint[], y: number): number {
  if (y >= profile[0][1]) return profile[0][0];
  const last = profile[profile.length - 1];
  if (y <= last[1]) return last[0];

  for (let i = 0; i < profile.length - 1; i++) {
    const upper = profile[i];
    const lower = profile[i + 1];
    if (y <= upper[1] && y >= lower[1]) {
      const span = upper[1] - lower[1] || 1;
      const t = (upper[1] - y) / span;
      return THREE.MathUtils.lerp(upper[0], lower[0], t);
    }
  }
  return last[0];
}

/**
 * Returns a thin band following the base profile. Used for hems, stripes and
 * piping so the trim follows every fold instead of cutting through it.
 */
export function createProfileBand(
  baseProfile: readonly ProfilePoint[],
  yTop: number,
  yBottom: number,
  radiusScale = 1.016,
  samples = 7
): ProfilePoint[] {
  const points: ProfilePoint[] = [];
  for (let i = 0; i <= samples; i++) {
    const y = THREE.MathUtils.lerp(yTop, yBottom, i / samples);
    points.push([radiusAtHeight(baseProfile, y) * radiusScale, y]);
  }
  return points;
}

export interface CurvedPatchOptions {
  yTop: number;
  yBottom: number;
  widthTop: number;
  widthBottom: number;
  centerX?: number;
  radiusAt: (y: number) => number;
  zOffset?: number;
  bulge?: number;
  columns?: number;
  rows?: number;
  /** Rounds the two upper corners of the patch. */
  roundTop?: number;
  roundBottom?: number;
}

/**
 * A garment panel (bib, pocket, lapel) that hugs a round torso/skirt instead
 * of floating in front of it as a box. Top-to-bottom, left-to-right.
 */
export function createCurvedPatchGeometry(options: CurvedPatchOptions): THREE.BufferGeometry {
  const {
    yTop,
    yBottom,
    widthTop,
    widthBottom,
    centerX = 0,
    radiusAt,
    zOffset = 0.007,
    bulge = 0,
    columns = 18,
    rows = 10,
    roundTop = 0.18,
    roundBottom = 0.18
  } = options;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r <= rows; r++) {
    const t = r / rows;
    const y = THREE.MathUtils.lerp(yTop, yBottom, t);
    const radius = radiusAt(y);
    let halfWidth = THREE.MathUtils.lerp(widthTop, widthBottom, t);

    // Soft, rounded top and bottom corners: taper the last rows slightly.
    const edge = Math.min(t, 1 - t);
    const round = t < 0.5 ? roundTop : roundBottom;
    const cornerFactor = THREE.MathUtils.smoothstep(edge, 0, round || 0.0001);
    halfWidth *= 0.94 + 0.06 * cornerFactor;

    for (let c = 0; c <= columns; c++) {
      const s = (c / columns) * 2 - 1;
      const x = THREE.MathUtils.clamp(centerX + s * halfWidth, -radius * 0.97, radius * 0.97);
      const z =
        Math.sqrt(Math.max(0.0001, radius * radius - x * x)) +
        zOffset +
        bulge * Math.sin(Math.PI * t) * Math.cos((s * Math.PI) / 2);
      positions.push(x, y, z);
      uvs.push((s + 1) / 2, 1 - t);
    }
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < columns; c++) {
      const a = r * (columns + 1) + c;
      const b = a + 1;
      const d = a + columns + 1;
      const e = d + 1;
      indices.push(a, d, b, b, d, e);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

/** A rounded tube following a 3D path, handy for straps, piping and ribbon. */
export function createTubeGeometry(
  points: readonly (readonly [x: number, y: number, z: number])[],
  radius = 0.016,
  segments = 28,
  radialSegments = 8
): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3(
    points.map(([x, y, z]) => new THREE.Vector3(x, y, z))
  );
  return new THREE.TubeGeometry(curve, segments, radius, radialSegments, false);
}

/** A gently shaped doll head: round cheeks, a soft jaw and a small chin. */
export function createHeadGeometry(): THREE.BufferGeometry {
  const geometry = new THREE.SphereGeometry(0.42, 64, 52);
  const position = geometry.getAttribute('position') as THREE.BufferAttribute;

  for (let i = 0; i < position.count; i++) {
    let x = position.getX(i);
    let y = position.getY(i);
    let z = position.getZ(i);
    const ny = y / 0.42;

    // Full cheeks around the lower-middle of the face.
    const cheek = Math.exp(-Math.pow((ny + 0.26) / 0.3, 2));
    x *= 1 + cheek * 0.05;
    z *= 1 + cheek * 0.022;

    // Taper the jaw into a gentle, rounded chin.
    if (ny < -0.15) {
      const t = Math.min(1, (-ny - 0.15) / 0.85);
      const taper = 1 - 0.19 * t * t;
      x *= taper;
      z *= 0.98 + 0.02 * taper;
      y *= 0.985;
    }

    if (z > 0) {
      // Flatten the overall face plane just a little, then sculpt local
      // landmarks so the light can describe real depth instead of a decal.
      z *= 0.985;
      const ax = Math.abs(x);

      // Gently recessed eye sockets, full cheeks, soft brow and chin.
      const eyeSocket = Math.exp(
        -Math.pow((ax - 0.155) / 0.11, 2) - Math.pow((y + 0.035) / 0.082, 2)
      );
      const cheekApple = Math.exp(
        -Math.pow((ax - 0.238) / 0.083, 2) - Math.pow((y + 0.105) / 0.07, 2)
      );
      const brow = Math.exp(
        -Math.pow((ax - 0.14) / 0.14, 2) - Math.pow((y - 0.075) / 0.045, 2)
      );
      const chin = Math.exp(-Math.pow(x / 0.11, 2) - Math.pow((y + 0.315) / 0.075, 2));

      z +=
        -0.012 * eyeSocket +
        0.013 * cheekApple +
        0.004 * brow +
        0.01 * chin;
    }

    position.setXYZ(i, x, y, z);
  }

  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}
