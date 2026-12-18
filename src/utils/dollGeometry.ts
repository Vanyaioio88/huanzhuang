import * as THREE from 'three';
import {
  createCurvedPatchGeometry,
  createHeadGeometry,
  createProfileBand,
  createRevolvedSurface,
  createTubeGeometry,
  ProfilePoint,
  radiusAtHeight,
  smoothProfile
} from './garmentGeometry';

/* -------------------------------------------------------------------------- */
/*  Shared body shapes                                                        */
/* -------------------------------------------------------------------------- */

/** Fills the shoulders between the neck and every neckline, so no hollow shows. */
export const SHOULDER_YOKE = createRevolvedSurface(
  smoothProfile(
    [
      [0.078, 1.172],
      [0.102, 1.158],
      [0.134, 1.138],
      [0.16, 1.116],
      [0.176, 1.094],
      [0.186, 1.068]
    ],
    20
  ),
  { segments: 40 }
);

/** The waist of the puffed sleeve, shared by the different bodices. */
export const PUFF_SLEEVE = new THREE.SphereGeometry(0.112, 24, 20);

export const HEAD = createHeadGeometry();

/* -------------------------------------------------------------------------- */
/*  Bodices                                                                   */
/* -------------------------------------------------------------------------- */

const bodicePoints: ProfilePoint[] = [
  [0.174, 1.13],
  [0.2, 1.088],
  [0.205, 1.03],
  [0.194, 0.955],
  [0.174, 0.875],
  [0.156, 0.805]
];
export const BODICE_STANDARD = smoothProfile(bodicePoints, 30);

const pinaforeBodicePoints: ProfilePoint[] = [
  [0.172, 1.13],
  [0.199, 1.088],
  [0.204, 1.03],
  [0.193, 0.957],
  [0.176, 0.878],
  [0.158, 0.805]
];
export const BODICE_PINAFORE = smoothProfile(pinaforeBodicePoints, 30);

const sailorBodicePoints: ProfilePoint[] = [
  [0.174, 1.13],
  [0.202, 1.088],
  [0.208, 1.03],
  [0.197, 0.953],
  [0.177, 0.876],
  [0.16, 0.805]
];
export const BODICE_SAILOR = smoothProfile(sailorBodicePoints, 30);

export const BODICE_STANDARD_GEO = createRevolvedSurface(BODICE_STANDARD, { segments: 56 });
export const BODICE_PINAFORE_GEO = createRevolvedSurface(BODICE_PINAFORE, { segments: 56 });
export const BODICE_SAILOR_GEO = createRevolvedSurface(BODICE_SAILOR, { segments: 56 });

/* -------------------------------------------------------------------------- */
/*  Ball gown                                                                 */
/* -------------------------------------------------------------------------- */

export const SKIRT_BALL = smoothProfile(
  [
    [0.157, 0.812],
    [0.181, 0.775],
    [0.229, 0.702],
    [0.304, 0.592],
    [0.395, 0.47],
    [0.49, 0.365],
    [0.56, 0.285],
    [0.607, 0.238],
    [0.618, 0.221]
  ],
  38
);

export const SKIRT_BALL_TULLE = smoothProfile(
  [
    [0.168, 0.814],
    [0.199, 0.762],
    [0.258, 0.682],
    [0.339, 0.582],
    [0.433, 0.474],
    [0.528, 0.369],
    [0.605, 0.283],
    [0.645, 0.238],
    [0.65, 0.214]
  ],
  38
);

export const SKIRT_BALL_HEM = createProfileBand(SKIRT_BALL, 0.272, 0.218, 1.018, 9);

export const SKIRT_BALL_GEO = createRevolvedSurface(SKIRT_BALL, {
  segments: 80,
  pleatCount: 20,
  pleatDepth: 0.03,
  pleatPower: 1.25,
  hemWave: 0.009
});
export const SKIRT_BALL_TULLE_GEO = createRevolvedSurface(SKIRT_BALL_TULLE, {
  segments: 88,
  pleatCount: 24,
  pleatDepth: 0.027,
  pleatPower: 1.25,
  pleatPhase: 0.8,
  hemWave: 0.006,
  hemWavePhase: 1.2
});
export const SKIRT_BALL_HEM_GEO = createRevolvedSurface(SKIRT_BALL_HEM, {
  segments: 80,
  pleatCount: 20,
  pleatDepth: 0.03,
  pleatPower: 1.25,
  hemWave: 0.009
});

/* -------------------------------------------------------------------------- */
/*  Cake dress                                                                */
/* -------------------------------------------------------------------------- */

export const CAKE_TOP = smoothProfile(
  [
    [0.158, 0.814],
    [0.176, 0.79],
    [0.212, 0.75],
    [0.258, 0.711],
    [0.292, 0.681],
    [0.31, 0.664]
  ],
  28
);

export const CAKE_MID = smoothProfile(
  [
    [0.178, 0.716],
    [0.208, 0.699],
    [0.259, 0.66],
    [0.327, 0.61],
    [0.393, 0.567],
    [0.432, 0.542]
  ],
  28
);

export const CAKE_BOTTOM = smoothProfile(
  [
    [0.225, 0.602],
    [0.263, 0.583],
    [0.337, 0.54],
    [0.421, 0.483],
    [0.507, 0.427],
    [0.554, 0.398]
  ],
  30
);

export const CAKE_TOP_HEM = createProfileBand(CAKE_TOP, 0.696, 0.664, 1.022, 7);
export const CAKE_MID_HEM = createProfileBand(CAKE_MID, 0.574, 0.542, 1.021, 7);
export const CAKE_BOTTOM_HEM = createProfileBand(CAKE_BOTTOM, 0.432, 0.398, 1.02, 8);

export const CAKE_TOP_GEO = createRevolvedSurface(CAKE_TOP, {
  segments: 72,
  pleatCount: 18,
  pleatDepth: 0.045,
  pleatPower: 1.35,
  hemWave: 0.008
});
export const CAKE_MID_GEO = createRevolvedSurface(CAKE_MID, {
  segments: 80,
  pleatCount: 22,
  pleatDepth: 0.04,
  pleatPower: 1.35,
  pleatPhase: 0.6,
  hemWave: 0.009,
  hemWavePhase: 0.2
});
export const CAKE_BOTTOM_GEO = createRevolvedSurface(CAKE_BOTTOM, {
  segments: 88,
  pleatCount: 26,
  pleatDepth: 0.036,
  pleatPower: 1.3,
  pleatPhase: 0.2,
  hemWave: 0.009,
  hemWavePhase: 0.9
});
export const CAKE_TOP_HEM_GEO = createRevolvedSurface(CAKE_TOP_HEM, {
  segments: 72,
  pleatCount: 18,
  pleatDepth: 0.045,
  pleatPower: 1.35,
  hemWave: 0.008
});
export const CAKE_MID_HEM_GEO = createRevolvedSurface(CAKE_MID_HEM, {
  segments: 80,
  pleatCount: 22,
  pleatDepth: 0.04,
  pleatPower: 1.35,
  pleatPhase: 0.6,
  hemWave: 0.009,
  hemWavePhase: 0.2
});
export const CAKE_BOTTOM_HEM_GEO = createRevolvedSurface(CAKE_BOTTOM_HEM, {
  segments: 88,
  pleatCount: 26,
  pleatDepth: 0.036,
  pleatPower: 1.3,
  pleatPhase: 0.2,
  hemWave: 0.009,
  hemWavePhase: 0.9
});

/* -------------------------------------------------------------------------- */
/*  Pinafore                                                                  */
/* -------------------------------------------------------------------------- */

export const SKIRT_PINAFORE = smoothProfile(
  [
    [0.158, 0.812],
    [0.18, 0.775],
    [0.22, 0.702],
    [0.277, 0.612],
    [0.339, 0.514],
    [0.397, 0.412],
    [0.44, 0.339],
    [0.45, 0.322]
  ],
  34
);

export const SKIRT_PINAFORE_HEM = createProfileBand(SKIRT_PINAFORE, 0.35, 0.319, 1.018, 6);

export const SKIRT_PINAFORE_GEO = createRevolvedSurface(SKIRT_PINAFORE, {
  segments: 76,
  pleatCount: 15,
  pleatDepth: 0.022,
  pleatPower: 1.3,
  pleatPhase: 0.2,
  hemWave: 0.006
});
export const SKIRT_PINAFORE_HEM_GEO = createRevolvedSurface(SKIRT_PINAFORE_HEM, {
  segments: 76,
  pleatCount: 15,
  pleatDepth: 0.022,
  pleatPower: 1.3,
  pleatPhase: 0.2,
  hemWave: 0.006
});

export const PINAFORE_BIB = createCurvedPatchGeometry({
  yTop: 1.032,
  yBottom: 0.878,
  widthTop: 0.083,
  widthBottom: 0.127,
  radiusAt: (y) => radiusAtHeight(BODICE_PINAFORE, y) * 1.008,
  zOffset: 0.006,
  bulge: 0.005,
  roundTop: 0.24,
  roundBottom: 0.14
});

export const PINAFORE_POCKET = createCurvedPatchGeometry({
  yTop: 0.588,
  yBottom: 0.461,
  widthTop: 0.095,
  widthBottom: 0.112,
  radiusAt: (y) => radiusAtHeight(SKIRT_PINAFORE, y) * 1.008,
  zOffset: 0.008,
  bulge: 0.012,
  roundTop: 0.22,
  roundBottom: 0.25
});

export const PINAFORE_STRAPS = [-0.087, 0.087].map((x) =>
  createTubeGeometry(
    [
      [x, 1.035, 0.19],
      [x, 1.09, 0.163],
      [x, 1.145, 0.09],
      [x, 1.176, 0.012],
      [x, 1.158, -0.074],
      [x, 1.103, -0.15],
      [x, 1.028, -0.181]
    ],
    0.017,
    36,
    10
  )
);

/* -------------------------------------------------------------------------- */
/*  Tutu                                                                      */
/* -------------------------------------------------------------------------- */

export const TUTU_BASE = smoothProfile(
  [
    [0.16, 0.816],
    [0.193, 0.798],
    [0.28, 0.752],
    [0.406, 0.692],
    [0.512, 0.638],
    [0.568, 0.604]
  ],
  26
);

export const TUTU_LAYER_A = smoothProfile(
  [
    [0.169, 0.82],
    [0.212, 0.796],
    [0.32, 0.743],
    [0.47, 0.675],
    [0.6, 0.616],
    [0.638, 0.594]
  ],
  28
);

export const TUTU_LAYER_B = smoothProfile(
  [
    [0.17, 0.82],
    [0.224, 0.793],
    [0.345, 0.73],
    [0.502, 0.648],
    [0.62, 0.57],
    [0.66, 0.538]
  ],
  28
);

export const TUTU_LAYER_C = smoothProfile(
  [
    [0.168, 0.82],
    [0.204, 0.799],
    [0.3, 0.756],
    [0.44, 0.703],
    [0.57, 0.655],
    [0.602, 0.63]
  ],
  26
);

export const TUTU_BASE_HEM = createProfileBand(TUTU_BASE, 0.632, 0.6, 1.02, 6);

export const TUTU_BASE_GEO = createRevolvedSurface(TUTU_BASE, {
  segments: 80,
  pleatCount: 24,
  pleatDepth: 0.024,
  pleatPower: 1.3,
  hemWave: 0.005
});
export const TUTU_LAYER_A_GEO = createRevolvedSurface(TUTU_LAYER_A, {
  segments: 88,
  pleatCount: 28,
  pleatDepth: 0.026,
  pleatPower: 1.25,
  pleatPhase: 0.3,
  hemWave: 0.005,
  hemWavePhase: 0.6
});
export const TUTU_LAYER_B_GEO = createRevolvedSurface(TUTU_LAYER_B, {
  segments: 92,
  pleatCount: 32,
  pleatDepth: 0.03,
  pleatPower: 1.25,
  pleatPhase: 1,
  hemWave: 0.006,
  hemWavePhase: 1.6
});
export const TUTU_LAYER_C_GEO = createRevolvedSurface(TUTU_LAYER_C, {
  segments: 84,
  pleatCount: 26,
  pleatDepth: 0.025,
  pleatPower: 1.25,
  pleatPhase: 1.8,
  hemWave: 0.005,
  hemWavePhase: 2.3
});
export const TUTU_BASE_HEM_GEO = createRevolvedSurface(TUTU_BASE_HEM, {
  segments: 80,
  pleatCount: 24,
  pleatDepth: 0.024,
  pleatPower: 1.3,
  hemWave: 0.005
});

/* -------------------------------------------------------------------------- */
/*  Sailor dress                                                              */
/* -------------------------------------------------------------------------- */

export const SKIRT_SAILOR = smoothProfile(
  [
    [0.16, 0.812],
    [0.184, 0.775],
    [0.235, 0.7],
    [0.306, 0.6],
    [0.371, 0.489],
    [0.421, 0.39],
    [0.45, 0.339],
    [0.453, 0.323]
  ],
  34
);

export const SKIRT_SAILOR_HEM = createProfileBand(SKIRT_SAILOR, 0.352, 0.318, 1.019, 6);

export const SKIRT_SAILOR_GEO = createRevolvedSurface(SKIRT_SAILOR, {
  segments: 76,
  pleatCount: 17,
  pleatDepth: 0.031,
  pleatPower: 1.15,
  hemWave: 0.007
});
export const SKIRT_SAILOR_HEM_GEO = createRevolvedSurface(SKIRT_SAILOR_HEM, {
  segments: 76,
  pleatCount: 17,
  pleatDepth: 0.031,
  pleatPower: 1.15,
  hemWave: 0.007
});

export const SAILOR_COLLAR = smoothProfile(
  [
    [0.12, 1.16],
    [0.152, 1.135],
    [0.206, 1.108],
    [0.267, 1.076],
    [0.303, 1.051]
  ],
  18
);

export const SAILOR_COLLAR_BAND = createProfileBand(SAILOR_COLLAR, 1.077, 1.047, 1.014, 5);

const SAILOR_COLLAR_OPTIONS = {
  segments: 60,
  thetaStart: 0.56,
  thetaLength: Math.PI * 2 - 1.12
};
export const SAILOR_COLLAR_GEO = createRevolvedSurface(SAILOR_COLLAR, SAILOR_COLLAR_OPTIONS);
export const SAILOR_COLLAR_BAND_GEO = createRevolvedSurface(
  SAILOR_COLLAR_BAND,
  SAILOR_COLLAR_OPTIONS
);

/* -------------------------------------------------------------------------- */
/*  Hair shapes                                                               */
/* -------------------------------------------------------------------------- */

/** The long hair is an open shell around the back of the head; the face stays clear. */
export const HAIR_LONG_SHELL = createRevolvedSurface(
  smoothProfile(
    [
      [0.385, 0.2],
      [0.414, 0.052],
      [0.438, -0.14],
      [0.455, -0.36],
      [0.472, -0.6],
      [0.488, -0.82],
      [0.502, -0.94]
    ],
    26
  ),
  {
    segments: 56,
    // Stop the open edges inside the side locks so no thin shell edge can
    // stick out below a curl from the front view.
    thetaStart: Math.PI * 0.72,
    thetaLength: Math.PI * 0.56,
    pleatCount: 11,
    pleatDepth: 0.02,
    pleatPower: 1.1,
    hemWave: 0.024,
    hemWaveCount: 7
  }
);

export const HAIR_PRINCESS_SHELL = createRevolvedSurface(
  smoothProfile(
    [
      [0.374, 0.14],
      [0.402, 0.02],
      [0.419, -0.14],
      [0.435, -0.32],
      [0.45, -0.49],
      [0.455, -0.57]
    ],
    22
  ),
  {
    segments: 52,
    thetaStart: Math.PI * 0.72,
    thetaLength: Math.PI * 0.56,
    pleatCount: 11,
    pleatDepth: 0.02,
    pleatPower: 1.1,
    hemWave: 0.022,
    hemWaveCount: 7
  }
);

/* -------------------------------------------------------------------------- */
/*  Back accessories                                                          */
/* -------------------------------------------------------------------------- */

function createWingGeometry(kind: 'butterfly' | 'angel', side: 1 | -1): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();

  if (kind === 'butterfly') {
    shape.moveTo(0, 0.02);
    shape.bezierCurveTo(0.06, 0.27, 0.3, 0.43, 0.46, 0.34);
    shape.bezierCurveTo(0.58, 0.27, 0.54, 0.12, 0.36, 0.06);
    shape.bezierCurveTo(0.55, 0.02, 0.58, -0.19, 0.42, -0.3);
    shape.bezierCurveTo(0.27, -0.4, 0.08, -0.24, 0, 0);
  } else {
    shape.moveTo(0, 0.04);
    shape.bezierCurveTo(0.1, 0.28, 0.34, 0.39, 0.5, 0.28);
    shape.bezierCurveTo(0.57, 0.18, 0.46, 0.1, 0.36, 0.08);
    shape.bezierCurveTo(0.5, 0.02, 0.46, -0.1, 0.32, -0.12);
    shape.bezierCurveTo(0.38, -0.22, 0.26, -0.34, 0.14, -0.24);
    shape.bezierCurveTo(0.12, -0.36, 0.04, -0.38, 0, -0.2);
    shape.closePath();
  }

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.012,
    bevelSegments: 4,
    curveSegments: 22,
    steps: 1
  });
  geometry.translate(0, 0, -0.009);
  if (side < 0) geometry.scale(-1, 1, 1);
  geometry.computeBoundingSphere();
  return geometry;
}

export const BUTTERFLY_WING_LEFT = createWingGeometry('butterfly', -1);
export const BUTTERFLY_WING_RIGHT = createWingGeometry('butterfly', 1);
export const ANGEL_WING_LEFT = createWingGeometry('angel', -1);
export const ANGEL_WING_RIGHT = createWingGeometry('angel', 1);

export const CAPE = createRevolvedSurface(
  smoothProfile(
    [
      [0.18, 1.14],
      [0.235, 1.085],
      [0.355, 0.91],
      [0.472, 0.65],
      [0.555, 0.39],
      [0.585, 0.25]
    ],
    28
  ),
  {
    segments: 64,
    thetaStart: Math.PI * 0.48,
    thetaLength: Math.PI * 1.04,
    pleatCount: 10,
    pleatDepth: 0.03,
    pleatPower: 1.18,
    hemWave: 0.026,
    hemWaveCount: 8
  }
);

/* -------------------------------------------------------------------------- */
/*  Jewelry & magic props                                                     */
/* -------------------------------------------------------------------------- */

function createStarShape(outerRadius: number, innerRatio = 0.46): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const angle = Math.PI / 2 + (i * Math.PI) / 5;
    const radius = i % 2 === 0 ? outerRadius : outerRadius * innerRatio;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function createStarGeometry(
  outerRadius: number,
  innerRatio = 0.46,
  depth = 0.016,
  bevel = 0.005
): THREE.ExtrudeGeometry {
  const shape = createStarShape(outerRadius, innerRatio);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 8,
    steps: 1
  });
  geometry.translate(0, 0, -depth / 2);
  geometry.computeBoundingSphere();
  return geometry;
}

function createHeartShape(size: number): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(0, -size * 0.95);
  shape.bezierCurveTo(
    -size * 1.28,
    -size * 0.18,
    -size * 0.95,
    size * 0.86,
    -size * 0.32,
    size * 0.72
  );
  shape.bezierCurveTo(-size * 0.1, size * 0.66, 0, size * 0.5, 0, size * 0.34);
  shape.bezierCurveTo(0, size * 0.5, size * 0.1, size * 0.66, size * 0.32, size * 0.72);
  shape.bezierCurveTo(
    size * 0.95,
    size * 0.86,
    size * 1.28,
    -size * 0.18,
    0,
    -size * 0.95
  );
  shape.closePath();
  return shape;
}

function createHeartGeometry(
  size: number,
  depth = 0.018,
  bevel = 0.006
): THREE.ExtrudeGeometry {
  const shape = createHeartShape(size);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 18,
    steps: 1
  });
  geometry.translate(0, 0, -depth / 2);
  geometry.computeBoundingSphere();
  return geometry;
}

/** A crescent moon opening to the right, built from two arcs. */
function createCrescentGeometry(
  size: number,
  depth = 0.018,
  bevel = 0.006
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const inner = size * 0.82;
  const offset = size * 0.34;
  const steps = 26;

  for (let i = 0; i <= steps; i++) {
    const angle = Math.PI / 3 + (i / steps) * ((Math.PI * 4) / 3);
    const x = Math.cos(angle) * size - size * 0.13;
    const y = Math.sin(angle) * size;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  for (let i = 0; i <= steps; i++) {
    const angle = (Math.PI * 5) / 3 - (i / steps) * ((Math.PI * 4) / 3);
    shape.lineTo(offset + Math.cos(angle) * inner - size * 0.13, Math.sin(angle) * inner);
  }
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 8,
    steps: 1
  });
  geometry.translate(0, 0, -depth / 2);
  geometry.computeBoundingSphere();
  return geometry;
}

export const PENDANT_HEART = createHeartGeometry(0.047, 0.018, 0.006);
export const PENDANT_STAR = createStarGeometry(0.052, 0.46, 0.016, 0.006);
export const PENDANT_MOON = createCrescentGeometry(0.056, 0.018, 0.006);

export const WAND_STAR = createStarGeometry(0.085, 0.46, 0.026, 0.008);
export const WAND_HEART = createHeartGeometry(0.074, 0.026, 0.008);
export const STAFF_MOON = createCrescentGeometry(0.12, 0.032, 0.01);

function createOutlineTube(shape: THREE.Shape, tubeRadius: number): THREE.TubeGeometry {
  const points = shape.getPoints(72).map((point) => new THREE.Vector3(point.x, point.y, 0));
  if (points.length > 1 && points[0].distanceTo(points[points.length - 1]) < 0.00001) {
    points.pop();
  }
  const curve = new THREE.CatmullRomCurve3(points, true, 'centripetal');
  return new THREE.TubeGeometry(curve, 110, tubeRadius, 10, true);
}

/** Hollow heart and star rims for novelty glasses. */
export const GLASSES_HEART_FRAME = createOutlineTube(createHeartShape(0.094), 0.0065);
export const GLASSES_STAR_FRAME = createOutlineTube(createStarShape(0.0754, 0.46), 0.0065);

export const NECKLACE_CHAIN = createTubeGeometry(
  [
    [-0.115, 1.148, 0.105],
    [-0.143, 1.1, 0.15],
    [-0.13, 1.055, 0.185],
    [-0.07, 1.02, 0.213],
    [0, 1.005, 0.224],
    [0.07, 1.02, 0.213],
    [0.13, 1.055, 0.185],
    [0.143, 1.1, 0.15],
    [0.115, 1.148, 0.105]
  ],
  0.0075,
  44,
  8
);

const necklaceCurve = new THREE.CatmullRomCurve3(
  [
    [-0.115, 1.148, 0.105],
    [-0.143, 1.1, 0.15],
    [-0.13, 1.055, 0.185],
    [-0.07, 1.02, 0.213],
    [0, 1.005, 0.224],
    [0.07, 1.02, 0.213],
    [0.13, 1.055, 0.185],
    [0.143, 1.1, 0.15],
    [0.115, 1.148, 0.105]
  ].map(([x, y, z]) => new THREE.Vector3(x, y, z))
);

export const NECKLACE_PEARLS = Array.from({ length: 15 }, (_, i) => {
  const point = necklaceCurve.getPoint(i / 14);
  return [point.x, point.y, point.z] as [number, number, number];
});

/** Points for the small floating sparkles around a wand's jewel. */
export const MAGIC_SPARKLES = [
  [0.13, 0.03, 0.02],
  [-0.11, 0.1, -0.03],
  [0.07, 0.17, -0.02],
  [-0.13, -0.04, 0.04],
  [0.04, -0.1, 0.06],
  [-0.02, 0.24, 0.01]
] as const;

export const GLASSES_BRIDGE = createTubeGeometry(
  [
    [-0.078, -0.012, 0.43],
    [-0.04, 0.005, 0.443],
    [0, 0.011, 0.447],
    [0.04, 0.005, 0.443],
    [0.078, -0.012, 0.43]
  ],
  0.0075,
  20,
  8
);

function createGlassesTemple(points: [number, number, number][]) {
  return createTubeGeometry(points, 0.0065, 26, 8);
}

export const GLASSES_TEMPLE_RIGHT = createGlassesTemple([
  [0.226, -0.022, 0.428],
  [0.3, -0.015, 0.388],
  [0.378, -0.018, 0.19],
  [0.408, -0.028, 0.035],
  [0.408, -0.036, -0.02]
]);

export const GLASSES_TEMPLE_LEFT = createGlassesTemple([
  [-0.226, -0.022, 0.428],
  [-0.3, -0.015, 0.388],
  [-0.378, -0.018, 0.19],
  [-0.408, -0.028, 0.035],
  [-0.408, -0.036, -0.02]
]);

/**
 * A sculpted, tapered hair lock that curves gently to hug the forehead or
 * cheeks, replacing spherical "bead" bangs with soft BJD-style strands.
 */
function createHairLockGeometry(
  length = 0.21,
  maxWidth = 0.068,
  maxThickness = 0.034,
  curveBack = 0.038
): THREE.BufferGeometry {
  const geom = new THREE.SphereGeometry(1, 20, 20);
  const pos = geom.getAttribute('position') as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i); // +1 at root, -1 at tip
    const uz = pos.getZ(i);

    const t = (1 - uy) * 0.5; // 0 at root, 1 at tip
    const widthProfile = Math.sin(Math.pow(t, 0.72) * Math.PI) * (1 - 0.18 * t);
    const thickProfile = Math.sin(Math.pow(t, 0.78) * Math.PI);

    const x = ux * maxWidth * Math.max(0.08, widthProfile);
    const y = uy * (length * 0.5);
    const archZ = -curveBack * Math.pow(uy, 2);
    const z = uz * maxThickness * Math.max(0.12, thickProfile) + archZ;

    pos.setXYZ(i, x, y, z);
  }

  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

export const BANG_LOCK_CENTER = createHairLockGeometry(0.265, 0.082, 0.036, 0.045);
export const BANG_LOCK_SIDE = createHairLockGeometry(0.285, 0.088, 0.038, 0.052);
export const TEMPLE_LOCK = createHairLockGeometry(0.36, 0.082, 0.044, 0.045);

