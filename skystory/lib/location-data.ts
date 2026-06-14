import { Country, State, City } from "country-state-city";

export interface CountryOption {
  name: string;
  isoCode: string;
}

export interface StateOption {
  name: string;
  isoCode: string;
}

export interface CityOption {
  name: string;
  latitude: number;
  longitude: number;
}

export interface DetailedCityData extends CityOption {
  countryCode: string;
  stateCode: string;
}

/**
 * Returns an array of all countries with their names and ISO codes.
 */
export function getAllCountries(): CountryOption[] {
  return Country.getAllCountries().map(country => ({
    name: country.name,
    isoCode: country.isoCode,
  }));
}

/**
 * Returns an array of states/subdivisions for a given country ISO code.
 * Returns an empty array if no states are found or listed.
 */
export function getStatesForCountry(countryIsoCode: string): StateOption[] {
  if (!countryIsoCode) return [];
  const states = State.getStatesOfCountry(countryIsoCode);
  if (!states) return [];
  return states.map(state => ({
    name: state.name,
    isoCode: state.isoCode,
  }));
}

/**
 * Returns an array of cities for a given country and state.
 * Latitude and longitude are parsed as numbers.
 */
export function getCitiesForState(
  countryIsoCode: string,
  stateIsoCode: string
): CityOption[] {
  if (!countryIsoCode || !stateIsoCode) return [];
  const cities = City.getCitiesOfState(countryIsoCode, stateIsoCode);
  if (!cities) return [];
  return cities.map(city => ({
    name: city.name,
    latitude: parseFloat(city.latitude || "0"),
    longitude: parseFloat(city.longitude || "0"),
  }));
}

/**
 * Returns an array of cities for a country with no state subdivisions.
 * Latitude and longitude are parsed as numbers.
 */
export function getCitiesForCountry(countryIsoCode: string): CityOption[] {
  if (!countryIsoCode) return [];
  const cities = City.getCitiesOfCountry(countryIsoCode);
  if (!cities) return [];
  return cities.map(city => ({
    name: city.name,
    latitude: parseFloat(city.latitude || "0"),
    longitude: parseFloat(city.longitude || "0"),
  }));
}

// Internal cache for parsed city coordinates to avoid parsing strings to floats
// multiple times during nearest-city searches.
let cachedCities: DetailedCityData[] | null = null;

function getCachedCities(): DetailedCityData[] {
  if (!cachedCities) {
    cachedCities = City.getAllCities().map(city => ({
      name: city.name,
      latitude: parseFloat(city.latitude || "0"),
      longitude: parseFloat(city.longitude || "0"),
      countryCode: city.countryCode,
      stateCode: city.stateCode || "",
    }));
  }
  return cachedCities;
}

/**
 * Finds the closest city to the specified latitude and longitude coordinates
 * using a simple Euclidean distance calculation.
 */
export function findNearestCity(lat: number, lng: number): DetailedCityData | null {
  const cities = getCachedCities();
  if (cities.length === 0) return null;

  let nearest: DetailedCityData | null = null;
  let minDistanceSq = Infinity;

  for (let i = 0; i < cities.length; i++) {
    const city = cities[i];
    const dLat = lat - city.latitude;
    const dLng = lng - city.longitude;
    const distSq = dLat * dLat + dLng * dLng;

    if (distSq < minDistanceSq) {
      minDistanceSq = distSq;
      nearest = city;
    }
  }

  return nearest;
}
