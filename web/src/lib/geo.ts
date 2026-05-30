export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  if (lat1 === lat2 && lng1 === lng2) return 0
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export function findNearest<T extends { latitude: number | null; longitude: number | null }>(
  clickLat: number,
  clickLng: number,
  coaches: T[],
  radiusKm: number
): T[] {
  return coaches
    .filter((c): c is T & { latitude: number; longitude: number } =>
      c.latitude !== null && c.longitude !== null
    )
    .map(c => ({ coach: c, km: haversineKm(clickLat, clickLng, c.latitude, c.longitude) }))
    .filter(({ km }) => km <= radiusKm)
    .sort((a, b) => a.km - b.km)
    .map(({ coach }) => coach)
}

export const NZ_CITY_COORDS: Record<string, [number, number]> = {
  'Auckland': [-36.8485, 174.7633],
  'Hamilton': [-37.7870, 175.2793],
  'Tauranga': [-37.6878, 176.1651],
  'Rotorua': [-38.1368, 176.2497],
  'Napier': [-39.4928, 176.9120],
  'Hastings': [-39.6393, 176.8398],
  'New Plymouth': [-39.0556, 174.0752],
  'Palmerston North': [-40.3523, 175.6082],
  'Wellington': [-41.2866, 174.7756],
  'Nelson': [-41.2706, 173.2840],
  'Blenheim': [-41.5134, 173.9612],
  'Greymouth': [-42.4502, 171.2108],
  'Christchurch': [-43.5321, 172.6362],
  'Timaru': [-44.3904, 171.2373],
  'Queenstown': [-45.0312, 168.6626],
  'Dunedin': [-45.8788, 170.5028],
  'Invercargill': [-46.4132, 168.3538],
  'Whangarei': [-35.7275, 174.3236],
  'Gisborne': [-38.6623, 178.0176],
  'Whanganui': [-39.9301, 175.0479],
  'Lower Hutt': [-41.2127, 174.9087],
  'Upper Hutt': [-41.1244, 175.0709],
  'Porirua': [-41.1333, 174.8500],
  'Kapiti': [-40.9008, 175.0021],
  'Levin': [-40.6218, 175.2751],
  'Masterton': [-40.9510, 175.6570],
}

export function findNearestCoaches<T extends { latitude: number | null; longitude: number | null; city: string }>(
  clickLat: number,
  clickLng: number,
  coaches: T[],
  radiusKm: number
): T[] {
  const withCoords = coaches
    .filter((c): c is T & { latitude: number; longitude: number } =>
      c.latitude !== null && c.longitude !== null
    )
    .map(c => ({ coach: c, km: haversineKm(clickLat, clickLng, c.latitude, c.longitude) }))
    .filter(({ km }) => km <= radiusKm)
    .sort((a, b) => a.km - b.km)
    .map(({ coach }) => coach)

  const withCityFallback = coaches
    .filter(c => c.latitude == null && c.longitude == null)
    .filter(c => {
      const coords = NZ_CITY_COORDS[c.city]
      return coords !== undefined && haversineKm(clickLat, clickLng, coords[0], coords[1]) <= radiusKm
    })

  return [...withCoords, ...withCityFallback]
}
