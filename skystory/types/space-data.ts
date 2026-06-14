export interface UserLocation {
  latitude: number;
  longitude: number;
  city: string;
  country: string;
}

export interface ISSData {
  latitude: number;
  longitude: number;
  altitude: number; // in km
  velocity: number; // in km/h
  timestamp: number;
}

export interface MoonData {
  phase: string; // e.g. "Waxing Gibbous"
  illumination: number; // percentage 0 to 100
  age: number; // days since new moon
}

export interface SolarData {
  kpIndex: number; // geomagnetic activity 0 to 9
  activity: "Low" | "Moderate" | "High" | "Severe";
}

export interface NearEarthObject {
  name: string;
  closestApproachDate: string;
  missDistanceKm: number;
  diameterMaxKm: number;
}

export interface SpaceData {
  iss?: ISSData | null;
  moon: MoonData;
  solar?: SolarData | null;
  nearEarthObjects: NearEarthObject[];
  sunriseUtc: string;
  sunsetUtc: string;
  fetchedAt: string; // ISO timestamp
  mode: "live" | "memory";
}

export interface SkyStory {
  skyStory: string;
  whyTonightIsUnique: string[];
  interestingFact: string;
  callToAction: string;
  generatedAt: string;
  location: UserLocation;
}
