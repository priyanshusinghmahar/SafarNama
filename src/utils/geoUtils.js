export const TRANSIT_PRESETS = [
  { id: 'dehradun', name: 'Dehradun', lat: 30.3165, lng: 78.0322, label: 'Dehradun, Uttarakhand' },
  { id: 'rishikesh', name: 'Rishikesh', lat: 30.0869, lng: 78.2676, label: 'Rishikesh, Uttarakhand' },
  { id: 'haridwar', name: 'Haridwar', lat: 29.9457, lng: 78.1642, label: 'Haridwar, Uttarakhand' },
  { id: 'haldwani', name: 'Haldwani / Kathgodam', lat: 29.2183, lng: 79.513, label: 'Haldwani / Kathgodam, Uttarakhand' },
  { id: 'nainital', name: 'Nainital', lat: 29.3803, lng: 79.4636, label: 'Nainital, Uttarakhand' },
  { id: 'almora', name: 'Almora', lat: 29.5971, lng: 79.6591, label: 'Almora, Uttarakhand' },
  { id: 'delhi', name: 'Delhi NCR', lat: 28.6139, lng: 77.209, label: 'Delhi NCR' },
  { id: 'lucknow', name: 'Lucknow', lat: 26.8467, lng: 80.9462, label: 'Lucknow, UP' },
  { id: 'chandigarh', name: 'Chandigarh', lat: 30.7333, lng: 76.7794, label: 'Chandigarh' },
];

export const EXTRA_ORIGIN_CITIES = [
  ...TRANSIT_PRESETS,
  { id: 'jaipur', name: 'Jaipur', lat: 26.9124, lng: 75.7873, label: 'Jaipur, Rajasthan' },
  { id: 'agra', name: 'Agra', lat: 27.1767, lng: 78.0081, label: 'Agra, UP' },
  { id: 'kanpur', name: 'Kanpur', lat: 26.4499, lng: 80.3319, label: 'Kanpur, UP' },
  { id: 'varanasi', name: 'Varanasi', lat: 25.3176, lng: 82.9739, label: 'Varanasi, UP' },
  { id: 'bareilly', name: 'Bareilly', lat: 28.367, lng: 79.4304, label: 'Bareilly, UP' },
  { id: 'moradabad', name: 'Moradabad', lat: 28.8386, lng: 78.7733, label: 'Moradabad, UP' },
  { id: 'meerut', name: 'Meerut', lat: 28.9845, lng: 77.7064, label: 'Meerut, UP' },
  { id: 'noida', name: 'Noida', lat: 28.5355, lng: 77.391, label: 'Noida, UP' },
  { id: 'gurgaon', name: 'Gurugram', lat: 28.4595, lng: 77.0266, label: 'Gurugram, Haryana' },
  { id: 'roorkee', name: 'Roorkee', lat: 29.8543, lng: 77.888, label: 'Roorkee, Uttarakhand' },
  { id: 'pithoragarh', name: 'Pithoragarh', lat: 29.5829, lng: 80.2182, label: 'Pithoragarh, Uttarakhand' },
  { id: 'rudrapur', name: 'Rudrapur', lat: 28.9875, lng: 79.4141, label: 'Rudrapur, Uttarakhand' },
  { id: 'mumbai', name: 'Mumbai', lat: 19.076, lng: 72.8777, label: 'Mumbai, Maharashtra' },
  { id: 'bangalore', name: 'Bengaluru', lat: 12.9716, lng: 77.5946, label: 'Bengaluru, Karnataka' },
];

export const WMO_LABELS = {
  0: 'Clear Sky',
  1: 'Mainly Clear',
  2: 'Partly Cloudy',
  3: 'Overcast',
  45: 'Mountain Fog',
  48: 'Rime Fog',
  51: 'Light Drizzle',
  53: 'Drizzle',
  61: 'Light Rain',
  63: 'Moderate Rain',
  65: 'Heavy Rain',
  71: 'Light Snowfall',
  73: 'Snowfall',
  75: 'Heavy Snowfall',
  77: 'Snow Grains',
  80: 'Rain Showers',
  85: 'Snow Showers',
  95: 'Thunderstorm',
};

export function haversineKm(lat1, lng1, lat2, lng2) {
  if (
    typeof lat1 !== 'number' ||
    typeof lng1 !== 'number' ||
    typeof lat2 !== 'number' ||
    typeof lng2 !== 'number'
  ) {
    return null;
  }
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function estimateMountainTravel(straightKm) {
  if (straightKm == null || Number.isNaN(straightKm)) {
    return { roadKm: null, mins: null, etaText: '—' };
  }
  const roadKm = Math.max(1, Math.round(straightKm * 1.32));
  const avgSpeed = roadKm > 250 ? 48 : 35;
  const mins = Math.max(10, Math.round((roadKm / avgSpeed) * 60));
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  const etaText = hrs > 0 ? `~${hrs}h ${remMins}m` : `~${remMins} mins`;
  return { roadKm, mins, etaText };
}

export async function fetchPointWeather(lat, lng) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
      `&current=temperature_2m,weather_code,wind_speed_10m&timezone=auto`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error('Open-Meteo HTTP ' + res.status);
    const data = await res.json();
    const cur = data.current || {};
    const code = typeof cur.weather_code === 'number' ? cur.weather_code : 1;
    return {
      temp: typeof cur.temperature_2m === 'number' ? Math.round(cur.temperature_2m) : null,
      wind: typeof cur.wind_speed_10m === 'number' ? Math.round(cur.wind_speed_10m) : null,
      code,
      desc: WMO_LABELS[code] || 'Clear Sky',
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function reverseGeocodePlace(lat, lng) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    const d = await res.json();
    const city = d.city || d.locality || d.principalSubdivisionDistrict || '';
    const state = d.principalSubdivision || d.countryName || '';
    if (!city && !state) return null;
    return city && state && city !== state ? `${city}, ${state}` : city || state;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function detectApproxIpLocation() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const res = await fetch('https://get.geojs.io/v1/ip/geo.json', { signal: controller.signal });
    if (!res.ok) return null;
    const d = await res.json();
    const lat = parseFloat(d.latitude);
    const lng = parseFloat(d.longitude);
    if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
    const label = [d.city, d.region].filter(Boolean).join(', ') || d.country || 'Approximate Location';
    return { lat, lng, label };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
