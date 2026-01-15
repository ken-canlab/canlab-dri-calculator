
export enum SensorBand {
  LWIR = 'LWIR',
  MWIR = 'MWIR',
  SWIR = 'SWIR'
}

export type TargetType = 'Custom' | 'Tank' | 'Vehicle' | 'Drone' | 'Person';

export interface SensorSpecs {
  pixelPitch: number; // um
  focalLength: number; // mm
  fNumber: number;
  resolutionW: number; // Width pixels
  resolutionH: number; // Height pixels
  frameRate: number; // Hz
  noiseEquivalentTempDiff: number; // mK (NETD)
}

export interface AtmosphereSpecs {
  transmission: number; // per km
  visibility: number; // km
  ambientTemp: number; // C
}

export interface TargetSpecs {
  type: TargetType;
  width: number; // meters
  height: number; // meters
  deltaT: number; // K
}

export interface DRIPerformance {
  detection: number;
  recognition: number;
  identification: number;
}
