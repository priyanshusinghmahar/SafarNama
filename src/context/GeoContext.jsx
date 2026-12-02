import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  TRANSIT_PRESETS,
  detectApproxIpLocation,
  estimateMountainTravel,
  fetchPointWeather,
  haversineKm,
  reverseGeocodePlace,
} from '../utils/geoUtils';

const STORAGE_GEO_KEY = 'safarnama_geo_v2';
const GeoContext = createContext(null);

function resolveNearestHub(lat, lng) {
  let best = null;
  let bestKm = Infinity;
  for (const hub of TRANSIT_PRESETS) {
    const km = haversineKm(lat, lng, hub.lat, hub.lng);
    if (km != null && km < bestKm) {
      bestKm = km;
      best = { name: hub.name, km: Math.round(km) };
    }
  }
  return best;
}

function loadSavedGeo() {
  try {
    const raw = localStorage.getItem(STORAGE_GEO_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        mode: parsed.mode || 'none',
        lat: parsed.lat ?? null,
        lng: parsed.lng ?? null,
        accuracy: parsed.accuracy ?? null,
        altitude: parsed.altitude ?? null,
        label: parsed.label || 'Location not set',
        cityLabel: parsed.cityLabel || null,
        nearestHub: parsed.nearestHub || null,
        localWeather: parsed.localWeather || null,
        updatedAt: parsed.updatedAt || null,
        watching: false,
        loading: false,
        error: null,
      };
    }
  } catch {
    // Ignore malformed storage
  }
  return {
    mode: 'none',
    lat: null,
    lng: null,
    accuracy: null,
    altitude: null,
    label: 'Location not set',
    cityLabel: null,
    nearestHub: null,
    watching: false,
    loading: false,
    error: null,
    localWeather: null,
    updatedAt: null,
  };
}

export function GeoProvider({ children }) {
  const [geo, setGeo] = useState(loadSavedGeo);
  const [mapFocus, setMapFocus] = useState(null);
  const [destSearchPreset, setDestSearchPreset] = useState('');
  const watchIdRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_GEO_KEY,
        JSON.stringify({
          mode: geo.mode,
          lat: geo.lat,
          lng: geo.lng,
          accuracy: geo.accuracy,
          altitude: geo.altitude,
          label: geo.label,
          cityLabel: geo.cityLabel,
          nearestHub: geo.nearestHub,
          localWeather: geo.localWeather,
          updatedAt: geo.updatedAt,
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [geo]);

  const stopWatch = useCallback(() => {
    if (watchIdRef.current !== null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setGeo((prev) => (prev.watching ? { ...prev, watching: false } : prev));
  }, []);

  const applyCoordinates = useCallback(
    async ({ mode, lat, lng, accuracy = null, altitude = null, label = null }) => {
      const nearestHub = resolveNearestHub(lat, lng);
      const initialLabel =
        label ||
        (nearestHub && nearestHub.km <= 35
          ? `Near ${nearestHub.name}`
          : nearestHub
          ? `${nearestHub.km} km from ${nearestHub.name}`
          : 'Current Location');

      const nextBase = {
        mode,
        lat,
        lng,
        accuracy: accuracy != null ? Math.round(accuracy) : null,
        altitude: altitude != null ? Math.round(altitude) : null,
        label: initialLabel,
        cityLabel: label || null,
        nearestHub,
        loading: false,
        error: null,
        updatedAt: Date.now(),
      };
      setGeo((prev) => ({ ...prev, ...nextBase }));

      const [weather, placeName] = await Promise.all([
        fetchPointWeather(lat, lng),
        label ? Promise.resolve(null) : reverseGeocodePlace(lat, lng),
      ]);

      setGeo((prev) => {
        if (prev.lat !== lat || prev.lng !== lng) return prev;
        return {
          ...prev,
          ...(weather ? { localWeather: weather } : {}),
          ...(placeName ? { cityLabel: placeName, label: placeName } : {}),
        };
      });
    },
    []
  );

  const detectGPS = useCallback(
    ({ watch = false, fallbackToIp = true } = {}) => {
      if (!('geolocation' in navigator)) {
        if (fallbackToIp) {
          return detectApproxIpLocation().then(async (ipGeo) => {
            if (ipGeo) {
              await applyCoordinates({
                mode: 'ip',
                lat: ipGeo.lat,
                lng: ipGeo.lng,
                label: ipGeo.label,
              });
              return true;
            }
            setGeo((prev) => ({
              ...prev,
              loading: false,
              error: 'Geolocation not supported. Pick a starting city.',
            }));
            return false;
          });
        }
        return Promise.resolve(false);
      }

      stopWatch();
      setGeo((prev) => ({ ...prev, loading: true, error: null, watching: Boolean(watch) }));

      return new Promise((resolve) => {
        const opts = { enableHighAccuracy: true, timeout: 9000, maximumAge: 30000 };
        const onSuccess = async (pos) => {
          await applyCoordinates({
            mode: 'gps',
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
            altitude: pos.coords.altitude,
          });
          resolve({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
        };
        const onError = async (err) => {
          if (fallbackToIp) {
            const ipGeo = await detectApproxIpLocation();
            if (ipGeo) {
              await applyCoordinates({
                mode: 'ip',
                lat: ipGeo.lat,
                lng: ipGeo.lng,
                label: ipGeo.label,
              });
              resolve({ lat: ipGeo.lat, lng: ipGeo.lng });
              return;
            }
          }
          const msg =
            err?.code === 1
              ? 'Location permission denied. Choose a city preset below.'
              : 'Could not lock GPS signal. Choose a city preset below.';
          setGeo((prev) => ({ ...prev, loading: false, watching: false, error: msg }));
          resolve(null);
        };

        if (watch) {
          watchIdRef.current = navigator.geolocation.watchPosition(onSuccess, onError, opts);
        } else {
          navigator.geolocation.getCurrentPosition(onSuccess, onError, opts);
        }
      });
    },
    [applyCoordinates, stopWatch]
  );

  const setPresetLocation = useCallback(
    (presetId) => {
      stopWatch();
      const found = TRANSIT_PRESETS.find((p) => p.id === presetId);
      if (!found) return;
      applyCoordinates({
        mode: 'preset',
        lat: found.lat,
        lng: found.lng,
        label: found.label,
      });
    },
    [applyCoordinates, stopWatch]
  );

  const distanceFromUser = useCallback(
    (targetLat, targetLng) => {
      if (geo.lat == null || geo.lng == null) return null;
      const straightKm = haversineKm(geo.lat, geo.lng, targetLat, targetLng);
      if (straightKm == null) return null;
      const travel = estimateMountainTravel(straightKm);
      return {
        straightKm: Math.round(straightKm),
        roadKm: travel.roadKm,
        mins: travel.mins,
        etaText: travel.etaText,
      };
    },
    [geo.lat, geo.lng]
  );

  const rankItemsByDistance = useCallback(
    (items, maxRoadKm = 0) =>
      (items || [])
        .map((item) => ({ item, dist: distanceFromUser(item.lat, item.lng) }))
        .filter((entry) => !maxRoadKm || !entry.dist || entry.dist.roadKm <= maxRoadKm)
        .sort((a, b) => {
          if (!a.dist && !b.dist) return 0;
          if (!a.dist) return 1;
          if (!b.dist) return -1;
          return a.dist.roadKm - b.dist.roadKm;
        }),
    [distanceFromUser]
  );

  const toWeatherStation = useCallback(() => {
    if (geo.lat == null || geo.lng == null) return null;
    const shortName = geo.cityLabel
      ? geo.cityLabel.split(',')[0]
      : geo.mode === 'gps'
      ? 'Your Current Location'
      : geo.label.split(',')[0];
    return {
      id: `current-location-${geo.lat.toFixed(2)}-${geo.lng.toFixed(2)}`,
      name: shortName,
      region:
        geo.mode === 'gps'
          ? 'Live GPS Location'
          : geo.mode === 'ip'
          ? 'Approx Location'
          : 'Selected City',
      district: geo.label,
      lat: geo.lat,
      lng: geo.lng,
      altitude: geo.altitude != null ? `${geo.altitude} m (GPS)` : 'Current Location',
      type: 'Current Location Weather',
      fallbackTemp: geo.localWeather?.temp ?? 18,
      fallbackDesc: geo.localWeather?.desc || 'Current Local Weather',
      isUserLocation: true,
    };
  }, [geo]);

  // Auto-sync GPS on mount if permission is already granted
  useEffect(() => {
    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'geolocation' })
        .then((res) => {
          if (res.state === 'granted') detectGPS({ fallbackToIp: false });
        })
        .catch(() => {});
    }
    return () => {
      if (watchIdRef.current !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [detectGPS]);

  return (
    <GeoContext.Provider
      value={{
        geo,
        presets: TRANSIT_PRESETS,
        detectGPS,
        stopWatch,
        setPresetLocation,
        distanceFromUser,
        rankItemsByDistance,
        toWeatherStation,
        mapFocus,
        setMapFocus,
        destSearchPreset,
        setDestSearchPreset,
      }}
    >
      {children}
    </GeoContext.Provider>
  );
}

export function useGeo() {
  return useContext(GeoContext);
}
