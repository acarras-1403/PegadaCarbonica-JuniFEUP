// Distance from a typed starting point to the event venue.
// Geocoding: OpenStreetMap Nominatim (no key; one request per button press, cached, no autocomplete).
// Road distance: public OSRM demo server; if it fails, straight line × ROAD_FACTOR.

export const ROAD_FACTOR = 1.3
const NOMINATIM = 'https://nominatim.openstreetmap.org/search'
const OSRM = 'https://router.project-osrm.org/route/v1/driving'
const cache = new Map()

export function haversineKm(a, b) {
  const R = 6371
  const rad = (d) => (d * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLon = rad(b.lon - a.lon)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

// "Workin (Edifício Transparente), Porto" → try the whole text, then the part in brackets + city, then the city.
export function venueCandidates(local) {
  const text = (local || '').trim()
  if (!text) return []
  const out = [text]
  const inner = text.match(/\(([^)]+)\)/)
  const parts = text.split(',').map((s) => s.trim()).filter(Boolean)
  const city = parts.length > 1 ? parts[parts.length - 1] : ''
  if (inner) out.push(city ? `${inner[1]}, ${city}` : inner[1])
  if (city) out.push(city)
  return [...new Set(out)]
}

export function roundKm(km) {
  return Math.round(km * 10) / 10
}

async function withTimeout(url, ms, fetchFn) {
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null
  const timer = ctrl ? setTimeout(() => ctrl.abort(), ms) : null
  try {
    const res = await fetchFn(url, ctrl ? { signal: ctrl.signal, headers: { Accept: 'application/json' } } : undefined)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } finally {
    if (timer) clearTimeout(timer)
  }
}

export async function geocode(query, fetchFn = fetch) {
  const key = query.trim().toLowerCase()
  if (cache.has(key)) return cache.get(key)
  const url = `${NOMINATIM}?format=jsonv2&limit=1&countrycodes=pt&accept-language=pt&q=${encodeURIComponent(query)}`
  const data = await withTimeout(url, 8000, fetchFn)
  const hit = Array.isArray(data) && data[0] ? { lat: Number(data[0].lat), lon: Number(data[0].lon), label: data[0].display_name } : null
  cache.set(key, hit)
  return hit
}

export async function geocodeVenue(local, fetchFn = fetch) {
  for (const q of venueCandidates(local)) {
    const hit = await geocode(q, fetchFn)
    if (hit) return hit
  }
  return null
}

// Returns { km, method: 'estrada' | 'linha-reta', from, to }
export async function distanceToVenue(origin, local, fetchFn = fetch) {
  const [from, to] = [await geocode(origin, fetchFn), await geocodeVenue(local, fetchFn)]
  if (!from) throw new Error('origem')
  if (!to) throw new Error('destino')
  try {
    const data = await withTimeout(`${OSRM}/${from.lon},${from.lat};${to.lon},${to.lat}?overview=false`, 8000, fetchFn)
    const m = data?.routes?.[0]?.distance
    if (data?.code === 'Ok' && Number.isFinite(m)) return { km: roundKm(m / 1000), method: 'estrada', from, to }
  } catch { /* fall back below */ }
  return { km: roundKm(haversineKm(from, to) * ROAD_FACTOR), method: 'linha-reta', from, to }
}
