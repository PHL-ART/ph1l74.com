import { Vector3, Vector4 } from 'three';
import { hexToVec3 } from '@/shared/lib/hex-to-vec3';

export type AuroraState = 'idle' | 'art' | 'dev' | 'photo' | 'music';

const palette = (colors: readonly [string, string, string, string]) =>
  colors.map((color) => new Vector3(...hexToVec3(color)));

// Shape holds amplitude, width, fold depth and speed.
// Flow holds spatial frequency, curvature, tilt and refraction.
export const AURORA_PRESETS = {
  idle: {
    shape: new Vector4(0.072, 0.105, 0.012, 0.32),
    flow: new Vector4(2.6, 0.025, 0.030, 0.13),
    colors: palette(['#42247e', '#e65371', '#7ce9ce', '#a8b9ff']),
    beatAmplitude: 0,
  },
  art: {
    shape: new Vector4(0.150, 0.153, 0.072, 0.58),
    flow: new Vector4(3.1, -0.035, -0.080, 0.34),
    colors: palette(['#6538c5', '#f34a81', '#f6d85b', '#70f1db']),
    beatAmplitude: 0,
  },
  dev: {
    shape: new Vector4(0.049, 0.065, 0.037, 0.73),
    flow: new Vector4(5.2, 0.005, 0.185, 0.27),
    colors: palette(['#112d65', '#2264f6', '#46e8ef', '#85f6bf']),
    beatAmplitude: 0,
  },
  photo: {
    shape: new Vector4(0.023, 0.135, 0.004, 0.25),
    flow: new Vector4(1.8, 0.205, 0.030, 0.045),
    colors: palette(['#561222', '#a8273b', '#ea5360', '#ffb2b4']),
    beatAmplitude: 0,
  },
  music: {
    shape: new Vector4(0.115, 0.100, 0.069, 0.88),
    flow: new Vector4(4.7, -0.100, 0.010, 0.46),
    colors: palette(['#3a166c', '#7924ed', '#f34fd6', '#ffc0eb']),
    beatAmplitude: 0.080,
  },
} satisfies Record<AuroraState, { shape: Vector4; flow: Vector4; colors: Vector3[]; beatAmplitude: number }>;
