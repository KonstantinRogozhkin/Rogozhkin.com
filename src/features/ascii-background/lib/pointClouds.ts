import { clamp } from './noise';

/**
 * Stride-7 point cloud layout:
 * [x, y, z, nx, ny, nz, groove]
 *  - x, y, z: normalized model coordinates in roughly [-1, 1]
 *  - nx, ny, nz: unit surface normal
 *  - groove: ambient-occlusion / ridge-crevice factor in [0, 1]
 */
export const POINT_STRIDE = 7;

export interface PointCloudSpec {
  data: Float32Array;
  count: number;
  basePitch: number;
  baseYaw: number;
  yawAmp: number;
  yawSpeed: number;
  grooveStrength: number;
  backfaceCutoff: number;
  contrastMin: number;
  contrastMax: number;
}

const normalize3 = (x: number, y: number, z: number): [number, number, number] => {
  const len = Math.hypot(x, y, z) || 1;
  return [x / len, y / len, z / len];
};

/**
 * Sweeps a fluted 3D tube along a closed parametric centerline using parallel-transport frames.
 */
const appendFlutedTube = (
  out: number[],
  evalCenter: (u: number) => [number, number, number],
  uSteps: number,
  vSteps: number,
  baseRadius: number,
  flutes: number,
  fluteTwist: number,
  fluteAmp: number,
  radiusScale?: (u: number) => number,
): void => {
  const du = 0.0025;
  const centers: Array<[number, number, number]> = new Array(uSteps);
  const tangents: Array<[number, number, number]> = new Array(uSteps);

  for (let iu = 0; iu < uSteps; iu++) {
    const u = (iu / uSteps) * Math.PI * 2;
    centers[iu] = evalCenter(u);
    const [px, py, pz] = evalCenter(u + du);
    const [mx, my, mz] = evalCenter(u - du);
    tangents[iu] = normalize3(px - mx, py - my, pz - mz);
  }

  const [t0x, t0y, t0z] = tangents[0];
  let [nx, ny, nz] =
    Math.abs(t0z) < 0.9
      ? normalize3(-t0y, t0x, 0)
      : normalize3(0, -t0z, t0y);

  for (let iu = 0; iu < uSteps; iu++) {
    const u = (iu / uSteps) * Math.PI * 2;
    const [cx, cy, cz] = centers[iu];
    const [tx, ty, tz] = tangents[iu];

    const dot = nx * tx + ny * ty + nz * tz;
    [nx, ny, nz] = normalize3(nx - dot * tx, ny - dot * ty, nz - dot * tz);

    const bx = ty * nz - tz * ny;
    const by = tz * nx - tx * nz;
    const bz = tx * ny - ty * nx;

    const rMult = radiusScale ? radiusScale(u) : 1;

    for (let iv = 0; iv < vSteps; iv++) {
      const v = (iv / vSteps) * Math.PI * 2;
      const flutePhase = flutes * v + fluteTwist * u;
      const fluteWave = Math.cos(flutePhase);
      const r = baseRadius * rMult * (1 + fluteAmp * fluteWave);

      const cv = Math.cos(v);
      const sv = Math.sin(v);

      const rx = cv * nx + sv * bx;
      const ry = cv * ny + sv * by;
      const rz = cv * nz + sv * bz;

      const vx = -sv * nx + cv * bx;
      const vy = -sv * ny + cv * by;
      const vz = -sv * nz + cv * bz;
      const dvSlope = -fluteAmp * flutes * Math.sin(flutePhase);

      const [nnx, nny, nnz] = normalize3(
        rx - vx * dvSlope * 0.28,
        ry - vy * dvSlope * 0.28,
        rz - vz * dvSlope * 0.28,
      );

      out.push(
        cx + rx * r,
        cy + ry * r,
        cz + rz * r,
        nnx,
        nny,
        nnz,
        0.24 + 0.76 * (0.5 + 0.5 * fluteWave),
      );
    }
  }
};

/**
 * Maps a point on a unit hemisphere into anatomical cerebral hemisphere proportions
 * (frontal taper, parietal crown arch, temporal swell, flattened medial wall & base).
 */
const deformToBrainHemisphere = (
  ux: number,
  uy: number,
  uz: number,
  side: -1 | 1,
): [number, number, number] => {
  let x = ux * 0.43;
  let y = uy * 0.94;
  let z = uz * 0.66;

  const medial = -side * ux;
  if (medial > 0) {
    x -= side * medial * 0.28;
  }

  const frontalTaper = 1 - 0.16 * clamp(uy, 0, 1) + 0.08 * clamp(-uy, 0, 1);
  x *= frontalTaper;

  const temporalMask =
    Math.exp(-Math.pow((uy - 0.04) / 0.54, 2)) *
    Math.exp(-Math.pow((uz + 0.3) / 0.36, 2));
  x += side * 0.13 * temporalMask;
  z -= 0.06 * temporalMask;

  if (uz < -0.22) {
    z += (-0.22 - uz) * 0.28;
  }
  z += 0.1 * Math.exp(-Math.pow(uy / 0.74, 2)) * clamp(uz, 0, 1);

  x += side * 0.38;
  return [x, y, z + 0.09];
};

let cachedBrainKnot: PointCloudSpec | null = null;

/**
 * Procedural 3D tubular brain ("brain-knot"):
 * Two cerebral hemispheres sculpted from intertwined fluted cortical tubes with open sulcus gaps,
 * bridged by a corpus-callosum arch and tucked cerebellum coil.
 */
export const getBrainKnotPointCloud = (): PointCloudSpec => {
  if (cachedBrainKnot) {
    return cachedBrainKnot;
  }

  const out: number[] = [];

  for (const side of [-1, 1] as const) {
    appendFlutedTube(
      out,
      (u) => {
        const phase = u + (side > 0 ? 0.35 : 0);
        const lat =
          0.74 * Math.sin(5 * phase + 0.38 * Math.sin(3 * phase)) +
          0.16 * Math.cos(2 * phase);
        const lon =
          2 * phase +
          0.46 * Math.sin(7 * phase + 0.4) +
          0.22 * Math.cos(3 * phase);

        const clat = Math.cos(lat);
        const ux = Math.cos(lon) * clat;
        const uy = Math.sin(lon) * clat;
        const uz = Math.sin(lat);

        const [bx, by, bz] = deformToBrainHemisphere(ux, uy, uz, side);
        const radialLayer = 0.94 + 0.09 * Math.sin(7 * phase + 0.9);
        return [bx * radialLayer, by * radialLayer, bz * radialLayer];
      },
      260,
      28,
      0.082,
      4,
      8,
      0.11,
      (u) => 0.92 + 0.14 * Math.sin(5 * u),
    );

    appendFlutedTube(
      out,
      (u) => {
        const phase = u + Math.PI * 0.5 + (side > 0 ? -0.25 : 0.25);
        const lat =
          0.66 * Math.cos(4 * phase - 0.35 * Math.sin(2 * phase)) -
          0.1 * Math.sin(3 * phase);
        const lon =
          -phase +
          0.52 * Math.sin(5 * phase) -
          0.24 * Math.cos(4 * phase);

        const clat = Math.cos(lat);
        const ux = Math.cos(lon) * clat;
        const uy = Math.sin(lon) * clat;
        const uz = Math.sin(lat);

        const [bx, by, bz] = deformToBrainHemisphere(ux, uy, uz, side);
        const radialLayer = 0.84 + 0.08 * Math.cos(6 * phase);
        return [bx * radialLayer, by * radialLayer, bz * radialLayer];
      },
      210,
      24,
      0.072,
      4,
      6,
      0.1,
    );
  }

  // Inner corpus callosum bridge between hemispheres
  appendFlutedTube(
    out,
    (u) => [
      0.34 * Math.cos(u),
      0.42 * Math.sin(u) - 0.04,
      0.16 * Math.cos(2 * u) + 0.06,
    ],
    110,
    20,
    0.056,
    4,
    4,
    0.09,
  );

  // Tucked cerebellum coil under posterior occipital lobe
  appendFlutedTube(
    out,
    (u) => {
      const lobe = Math.cos(3 * u);
      return [
        (0.36 + 0.12 * lobe) * Math.cos(u),
        0.2 * Math.sin(2 * u) - 0.56,
        0.16 * Math.sin(3 * u) - 0.42,
      ];
    },
    130,
    20,
    0.058,
    5,
    6,
    0.11,
  );

  const data = new Float32Array(out);
  cachedBrainKnot = {
    data,
    count: data.length / POINT_STRIDE,
    basePitch: 0.42,
    baseYaw: -0.44,
    yawAmp: 0.34,
    yawSpeed: 0.28,
    grooveStrength: 0.62,
    backfaceCutoff: 0.14,
    contrastMin: 0.09,
    contrastMax: 0.76,
  };
  return cachedBrainKnot;
};
