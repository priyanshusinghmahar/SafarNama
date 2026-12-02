import React, { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { useGeo } from '../context/GeoContext';
import { weatherStations, fetchStationWeather } from '../utils/weatherApi';

const DEFAULT_ROTATION = ['kedarnath', 'auli', 'chopta', 'nainital', 'almora', 'rishikesh'];

export default function NavbarWeatherPill({ onOpenWeatherModal }) {
  const { geo, toWeatherStation } = useGeo();
  const [weather, setWeather] = useState(null);
  const [idx, setIdx] = useState(0);

  const hasGeo = geo.lat != null && geo.lng != null;

  useEffect(() => {
    if (hasGeo) setIdx(0);
  }, [hasGeo, geo.lat, geo.lng]);

  useEffect(() => {
    let mounted = true;
    const station = hasGeo
      ? toWeatherStation()
      : weatherStations.find((s) => s.id === DEFAULT_ROTATION[idx % DEFAULT_ROTATION.length]) || weatherStations[0];

    if (station) {
      fetchStationWeather(station).then((data) => {
        if (mounted) setWeather(data);
      });
    }

    if (hasGeo) {
      return () => {
        mounted = false;
      };
    }

    const timer = setInterval(() => {
      setIdx((prev) => (prev + 1) % DEFAULT_ROTATION.length);
    }, 6000);

    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, [idx, hasGeo, geo.lat, geo.lng, toWeatherStation]);

  const isCurrentLoc = Boolean(weather?.stationId?.startsWith('current-location'));
  const cityTitle = isCurrentLoc
    ? geo.cityLabel?.split(',')[0] || weather?.stationName || 'My Location'
    : weather?.stationName?.split(' ')[0] || 'Kedarnath';
  const tempDisplay = weather ? (weather.currentTemp > 0 ? `+${weather.currentTemp}` : weather.currentTemp) : '-2';

  return (
    <button
      type="button"
      onClick={() => onOpenWeatherModal?.(isCurrentLoc ? '__gps__' : weather?.stationId || 'kedarnath')}
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 hover:bg-slate-800 backdrop-blur-xl border border-sky-400/30 hover:border-amber-400/50 text-xs text-sky-200 transition shadow-lg group cursor-pointer whitespace-nowrap"
      title="Click to view live current-location & Uttarakhand weather"
    >
      <span className="flex items-center gap-1.5 whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
        <span className={`font-bold ${isCurrentLoc ? 'text-emerald-300' : 'text-amber-400'}`}>
          {isCurrentLoc ? '📍 ' : ''}
          {cityTitle}:
        </span>
        <span className="font-extrabold text-white">{tempDisplay}°C</span>
        <span className="text-xs">{weather?.condition?.icon || '❄️'}</span>
      </span>
      <span className="text-[10px] text-slate-400 group-hover:text-amber-300 transition flex items-center whitespace-nowrap">
        <span>{isCurrentLoc ? 'GPS Weather' : 'Live Weather'}</span>
        <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition" />
      </span>
    </button>
  );
}
