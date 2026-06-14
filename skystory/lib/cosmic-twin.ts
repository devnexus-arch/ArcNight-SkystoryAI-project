export interface WorldCity {
  city: string;
  country: string;
  lng: number;
}

const worldCities: WorldCity[] = [
  { city: "Tokyo", country: "Japan", lng: 139.65 },
  { city: "Lagos", country: "Nigeria", lng: 3.379 },
  { city: "São Paulo", country: "Brazil", lng: -46.633 },
  { city: "Cairo", country: "Egypt", lng: 31.235 },
  { city: "Jakarta", country: "Indonesia", lng: 106.845 },
  { city: "Mexico City", country: "Mexico", lng: -99.133 },
  { city: "Nairobi", country: "Kenya", lng: 36.821 },
  { city: "Manila", country: "Philippines", lng: 120.984 },
  { city: "Buenos Aires", country: "Argentina", lng: -58.381 },
  { city: "Istanbul", country: "Turkey", lng: 28.978 },
  { city: "Bangkok", country: "Thailand", lng: 100.501 },
  { city: "Vancouver", country: "Canada", lng: -123.12 },
  { city: "Auckland", country: "New Zealand", lng: 174.763 },
  { city: "Reykjavik", country: "Iceland", lng: -21.827 },
  { city: "Mumbai", country: "India", lng: 72.877 },
];

/**
 * Finds a city experiencing a similar local hour as the user, at a significant distance.
 * 
 * @param userLng Longitude of the user.
 * @param userLocalHour Local hour (0-23) of the user.
 * @returns A WorldCity matching the criteria, or null if no cities fit.
 */
export function findCosmicTwin(userLng: number, userLocalHour: number): WorldCity | null {
  const candidates = worldCities.filter((city) => {
    // Exclude cities too close (within 20 degrees of longitude)
    const lngDiff = Math.abs(city.lng - userLng);
    const wrappedLngDiff = Math.min(lngDiff, 360 - lngDiff);
    if (wrappedLngDiff <= 20) {
      return false;
    }

    // Estimate the local hour of the twin city based on longitude difference (15 deg = 1 hr)
    const estimatedHour = ((userLocalHour + (city.lng - userLng) / 15) % 24 + 24) % 24;

    // Filter to cities where the estimated hour is within 1 hour of the user's local hour
    const hourDiff = Math.abs(estimatedHour - userLocalHour);
    const wrappedHourDiff = Math.min(hourDiff, 24 - hourDiff);

    return wrappedHourDiff <= 1;
  });

  if (candidates.length === 0) {
    return null;
  }

  const randomIndex = Math.floor(Math.random() * candidates.length);
  return candidates[randomIndex];
}
