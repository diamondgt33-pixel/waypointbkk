// Pricing formulas ported verbatim from the prototype (calcTrip / haversine route
// estimator) — see prototype-extraction.md §5.1/5.2.

export interface LatLng {
  lat: number;
  lng: number;
}

export function haversineKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

export interface RealTourPriceInput {
  oneWayKm: number;
  days: number;
  carDayRate: number;
  carKmPerLiter: number;
  fuelPricePerLiter: number;
  extraKmPerDay: number;
  includePhotographer: boolean;
  photographerDayRate: number;
}

export interface PriceBreakdown {
  carTotal: number;
  fuelTotal: number;
  photoTotal: number;
  total: number;
}

// Real-tour-destination path: car day rate + round-trip fuel (+ local buffer km/day) + optional photographer.
export function calcRealTourTrip(input: RealTourPriceInput): PriceBreakdown {
  const days = Math.max(1, input.days);
  const carTotal = input.carDayRate * days;
  const photoTotal = input.includePhotographer ? input.photographerDayRate * days : 0;
  const totalKm = input.oneWayKm * 2 + input.extraKmPerDay * days;
  const fuelTotal =
    Math.round(((totalKm / input.carKmPerLiter) * input.fuelPricePerLiter) / 50) * 50;
  return { carTotal, fuelTotal, photoTotal, total: carTotal + fuelTotal + photoTotal };
}

const ROUTE_ROAD_FACTOR = 1.3; // straight-line distance underestimates real road distance
const ROUTE_RATE_PER_KM = 10; // ฿10/km
const ROUTE_BUFFER = 1.1; // +10% buffer

// Custom-route path ("Other" destination): haversine chain × road factor × ฿/km + buffer,
// rounded to the nearest 10฿. Points = [hotel, ...stops, hotel] (loops back to hotel).
export function calcCustomRouteTrip(points: LatLng[]): { drivingKm: number; fuelTotal: number } {
  let straightKm = 0;
  for (let i = 0; i < points.length - 1; i++) {
    straightKm += haversineKm(points[i], points[i + 1]);
  }
  const drivingKm = straightKm * ROUTE_ROAD_FACTOR;
  const fuelTotal = Math.round((drivingKm * ROUTE_RATE_PER_KM * ROUTE_BUFFER) / 10) * 10;
  return { drivingKm, fuelTotal };
}
