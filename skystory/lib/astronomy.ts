import SunCalc from "suncalc";

/**
 * Converts radians to degrees.
 */
function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/**
 * Converts SunCalc's azimuth to standard compass bearing.
 * 
 * SunCalc's azimuth is measured from South, clockwise (South = 0, West = 90, North = 180, East = -90).
 * Standard compass bearing is measured from North, clockwise (North = 0, East = 90, South = 180, West = 270).
 * Adding 180 degrees and taking modulo 360 maps the values correctly.
 */
function convertAzimuth(azimuthRad: number): number {
  const deg = radToDeg(azimuthRad);
  // Ensure the value falls within [0, 360)
  return ((deg + 180) % 360 + 360) % 360;
}

interface SkyPosition {
  /**
   * Altitude in degrees.
   * Altitude is the height of the celestial body above the horizon.
   * A value of 0 means the body is on the horizon, 90 means it is directly overhead (zenith),
   * and negative values mean it is below the horizon.
   */
  altitudeDeg: number;
  /**
   * Azimuth in degrees (standard compass bearing 0-360).
   * Azimuth is the compass direction of the celestial body.
   * 0 degrees represents True North, 90 East, 180 South, and 270 West.
   */
  azimuthDeg: number;
  /**
   * True if the celestial body is currently above the horizon (altitudeDeg > 0).
   */
  isUp: boolean;
}

interface SkyPositions {
  sun: SkyPosition;
  moon: SkyPosition;
}

/**
 * Calculates the altitude and azimuth coordinates of the Sun and the Moon.
 * 
 * @param lat Latitude in degrees of the observer.
 * @param lng Longitude in degrees of the observer.
 * @param date Date and time for the calculation (defaults to current local time).
 * @returns Object containing sun and moon celestial positions in degrees.
 */
export function getSkyPositions(lat: number, lng: number, date: Date = new Date()): SkyPositions {
  // 1. Get Sun's position
  const sunPos = SunCalc.getPosition(date, lat, lng);
  const sunAltDeg = radToDeg(sunPos.altitude);
  const sunAzDeg = convertAzimuth(sunPos.azimuth);

  // 2. Get Moon's position
  const moonPos = SunCalc.getMoonPosition(date, lat, lng);
  const moonAltDeg = radToDeg(moonPos.altitude);
  const moonAzDeg = convertAzimuth(moonPos.azimuth);

  return {
    sun: {
      altitudeDeg: Number(sunAltDeg.toFixed(2)),
      azimuthDeg: Number(sunAzDeg.toFixed(2)),
      isUp: sunAltDeg > 0,
    },
    moon: {
      altitudeDeg: Number(moonAltDeg.toFixed(2)),
      azimuthDeg: Number(moonAzDeg.toFixed(2)),
      isUp: moonAltDeg > 0,
    },
  };
}
