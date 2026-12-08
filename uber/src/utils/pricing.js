const toRad = (d) => (d * Math.PI) / 180;

function haversineKm(a, b) {
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) *
      Math.cos(toRad(b.latitude)) *
      Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

// Länge einer Route in km (gleiche Rechnung wie in matching.js)
export function pathLengthKm(coords) {
  let sum = 0;
  for (let k = 1; k < coords.length; k += 1) {
    sum += haversineKm(coords[k - 1], coords[k]);
  }
  return sum;
}

export const MIN_PRICE_CENTS = 100;

// Gleiche Regel wie auf dem Server (putRideRequest)
export function ridePrice(priceCents, tripKm, rideKm) {
  if (priceCents == null || !tripKm || tripKm <= 0 || rideKm == null) {
    return priceCents;
  }
  const fraction = Math.min(1, Math.max(0, rideKm / tripKm));
  if (fraction >= 0.97) return priceCents;
  const rounded = Math.round((priceCents * fraction) / 10) * 10;
  return Math.min(priceCents, Math.max(MIN_PRICE_CENTS, rounded));
}
