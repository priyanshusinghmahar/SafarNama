import React from 'react';
import { Link } from 'react-router-dom';
import { CloudSun, Wind, Droplets, Thermometer, ShieldExclamationPoint, ArrowRight, RefreshCw, MapPin, LocateFixed, Navigation } from 'lucide-react';
import { weatherStations, fetchStationWeather } from '../utils/weatherApi';
import { useGeo } from '../context/GeoContext';

function WeatherPage({ onBookTrip, onOpenWeatherModal }) {
  const { geo, presets, detectGPS, distanceFromUser, toWeatherStation, setPresetLocation } = useGeo();

  const [stationsData, setStationsData] = React.useState([]);
  const [selectedId, setSelectedId] = React.useState('kedarnath');
  const [geoWeather, setGeoWeather] = React.useState(null);
  const [loadingStations, setLoadingStations] = React.useState(true);
  const [loadingSelected, setLoadingSelected] = React.useState(true);
  const [regionFilter, setRegionFilter] = React.useState('all');
  const [sortNearest, setSortNearest] = React.useState(false);
  const userPickedManualRef = React.useRef(false);

  // Auto-detect current location on mount when unset
  React.useEffect(() => {
    if (geo?.lat == null && !geo?.loading) {
      detectGPS({ fallbackToIp: true });
    }
  }, []);

  // Fetch 12 official Uttarakhand stations in gentle batches of 4
  React.useEffect(() => {
    let active = true;
    setLoadingStations(true);
    const loadBatches = async () => {
      const results = [];
      for (let i = 0; i < weatherStations.length; i += 4) {
        const chunk = await Promise.all(
          weatherStations.slice(i, i + 4).map((st) => fetchStationWeather(st))
        );
        results.push(...chunk);
      }
      if (!active) return;
      setStationsData(results);
      setLoadingStations(false);
      setLoadingSelected(false);
    };
    loadBatches();
    return () => {
      active = false;
    };
  }, []);

  // Sync Current Location Weather whenever user geo coordinates update
  React.useEffect(() => {
    const gpsStation = toWeatherStation();
    if (!gpsStation) {
      setGeoWeather(null);
      return;
    }
    let active = true;
    fetchStationWeather(gpsStation).then((res) => {
      if (!active) return;
      const tagged = { ...res, stationId: '__gps__', isUserLocation: true };
      setGeoWeather(tagged);
      if (!userPickedManualRef.current) {
        setSelectedId('__gps__');
      }
      setLoadingSelected(false);
    });
    return () => {
      active = false;
    };
  }, [geo?.lat, geo?.lng, geo?.cityLabel, geo?.mode, toWeatherStation]);

  const handleUseCurrentLocation = async () => {
    userPickedManualRef.current = false;
    setSelectedId('__gps__');
    const coords = await detectGPS({ fallbackToIp: true });
    if (!coords) {
      const gpsSt = toWeatherStation();
      if (gpsSt) {
        setLoadingSelected(true);
        const res = await fetchStationWeather(gpsSt);
        setGeoWeather({ ...res, stationId: '__gps__', isUserLocation: true });
        setLoadingSelected(false);
      }
    }
  };

  const handleSelectStation = (id) => {
    userPickedManualRef.current = true;
    setSelectedId(id);
    if (id === '__gps__') {
      if (!geoWeather) handleUseCurrentLocation();
      return;
    }
    const existing = stationsData.find((item) => item.stationId === id);
    if (!existing) {
      const meta = weatherStations.find((item) => item.id === id);
      if (meta) {
        setLoadingSelected(true);
        fetchStationWeather(meta).then((res) => {
          setStationsData((prev) => {
            const exists = prev.some((x) => x.stationId === id);
            return exists ? prev.map((x) => (x.stationId === id ? res : x)) : [...prev, res];
          });
          setLoadingSelected(false);
        });
      }
    }
  };

  const selectedStation =
    (selectedId === '__gps__' && geoWeather) ||
    stationsData.find((item) => item.stationId === selectedId) ||
    geoWeather ||
    stationsData[0] ||
    null;

  const displayedStations = React.useMemo(() => {
    let list = stationsData.filter((st) =>
      regionFilter === 'garhwal'
        ? st.region === 'Garhwal'
        : regionFilter === 'kumaon'
        ? st.region === 'Kumaon'
        : true
    );
    if (sortNearest && geo?.lat != null) {
      list = [...list].sort((a, b) => {
        const da = distanceFromUser(a.lat, a.lng)?.roadKm ?? 99999;
        const db = distanceFromUser(b.lat, b.lng)?.roadKm ?? 99999;
        return da - db;
      });
    }
    if (regionFilter === 'all' && geoWeather) {
      return [geoWeather, ...list];
    }
    return list;
  }, [stationsData, geoWeather, regionFilter, sortNearest, geo?.lat, distanceFromUser]);

  const selectedDist =
    selectedStation && !selectedStation.isUserLocation
      ? distanceFromUser(selectedStation.lat, selectedStation.lng)
      : null;

  return (
    <div className="py-12 bg-[#090E1A] text-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Link to="/" className="hover:text-amber-400 transition">Home</Link>
          <span>/</span>
          <span className="text-amber-300 font-semibold">Live Mountain Weather & Current Location</span>
        </div>

        <div className="bg-gradient-to-r from-[#0C1528] via-[#111C36] to-[#0A1020] rounded-3xl p-6 sm:p-10 border border-amber-500/25 shadow-2xl relative overflow-hidden backdrop-blur-xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-sky-500/10 rounded-full blur-[100px] pointer-events-none" />
          <div className="relative z-10 max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-300 text-xs font-bold uppercase tracking-wider">
              <CloudSun className="w-4 h-4 text-sky-400 animate-spin" />
              <span>Real-Time Satellite Feed • Open-Meteo + GPS</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold font-serif text-white tracking-tight">
              Uttarakhand & Your Live Weather
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Automatically track live conditions at your exact GPS location alongside all 12 high-altitude passes, Char Dham valleys, and pine ridges with thermal advisories and 6-day forecasts.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-slate-300">
              <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>{geoWeather ? 'GPS + 12 Mountain Stations Active' : '12 Automated Meteorological Stations Active'}</span>
              </span>
              <span>•</span>
              <span className="text-amber-300">Updated Every 15 Minutes</span>
            </div>
          </div>
        </div>

        {/* Current Location Geolocation Weather Controls */}
        <div className="sn-weather-gps-bar flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleUseCurrentLocation}
              className="sn-weather-gps-btn flex items-center gap-2"
            >
              <LocateFixed className="w-4 h-4" />
              <span>
                {geo?.loading
                  ? '⏳ Detecting GPS...'
                  : '📍 Use My Current Location Weather'}
              </span>
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                {geo?.cityLabel
                  ? `Active: ${geo.cityLabel}${geo.nearestHub ? ` • Nearest Hub: ${geo.nearestHub.name} (${geo.nearestHub.km} km)` : ''}`
                  : geo?.error || 'Auto-detecting location or select city preset'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Choose city location preset"
              value=""
              onChange={(e) => {
                if (e.target.value) {
                  userPickedManualRef.current = false;
                  setPresetLocation(e.target.value);
                  setSelectedId('__gps__');
                }
              }}
              className="bg-[#0F172A] border border-emerald-500/30 text-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-emerald-400"
            >
              <option value="">Switch City / Base...</option>
              {presets.map((p) => (
                <option key={p.id} value={p.id}>
                  📍 {p.name}
                </option>
              ))}
            </select>
            {geo?.lat != null && (
              <button
                type="button"
                onClick={() => setSortNearest((s) => !s)}
                className={`px-3 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
                  sortNearest
                    ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                    : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                }`}
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>{sortNearest ? 'Sorted by Nearest ✓' : 'Sort Hubs by Nearest'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Featured Weather Deep Dive */}
        {selectedStation && (
          <div className="bg-gradient-to-br from-[#0F172A] via-[#13203A] to-[#0A101E] rounded-3xl p-6 sm:p-8 border border-amber-500/30 shadow-2xl space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/10">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-amber-400 font-semibold mb-1.5">
                  {selectedStation.isUserLocation && (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 font-bold">
                      📍 LIVE CURRENT LOCATION TELEMETRY
                    </span>
                  )}
                  <span>{selectedStation.region}</span>
                  <span>•</span>
                  <span>{selectedStation.district}</span>
                  <span>•</span>
                  <span>Elevation: {selectedStation.altitude}</span>
                  {selectedDist && (
                    <>
                      <span>•</span>
                      <span className="text-emerald-300">📍 ~{selectedDist.roadKm} km ({selectedDist.etaText})</span>
                    </>
                  )}
                </div>
                <h2 className="text-3xl sm:text-4xl font-extrabold font-serif text-white">
                  {selectedStation.stationName}
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-1">
                  Coordinates: {selectedStation.lat.toFixed(4)}°N, {selectedStation.lng.toFixed(4)}°E
                  {loadingSelected && ' • Refreshing...'}
                </p>
              </div>
              <div className="flex items-baseline gap-4 bg-black/40 p-5 rounded-3xl border border-white/10 self-start md:self-auto">
                <div className="text-5xl sm:text-7xl font-extrabold font-serif text-white tracking-tight">
                  {selectedStation.currentTemp > 0 ? `+${selectedStation.currentTemp}` : selectedStation.currentTemp}°C
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl flex items-center gap-2 font-bold">
                    <span>{selectedStation.condition.icon}</span>
                    <span className={selectedStation.condition.color}>{selectedStation.condition.label}</span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    Apparent Chill: {selectedStation.apparentTemp}°C
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center">
                  <Wind className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-400">Wind Velocity</div>
                  <div className="text-lg font-bold text-white">{selectedStation.windSpeed} km/h</div>
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
                  <Droplets className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-400">Relative Humidity</div>
                  <div className="text-lg font-bold text-white">{selectedStation.humidity}%</div>
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                  <Thermometer className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-400">Precipitation</div>
                  <div className="text-lg font-bold text-white">{selectedStation.precipitation} mm</div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                6-Day Upcoming Weather Forecast for {selectedStation.stationName}
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                {(selectedStation.dailyForecast || []).map((day, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 text-center flex flex-col justify-between"
                  >
                    <div className="text-xs font-bold text-white">{day.dayName}</div>
                    <div className="text-3xl my-2">{day.condition.icon}</div>
                    <div className="text-sm font-bold text-white">
                      {day.maxTemp}° / <span className="text-slate-400">{day.minTemp}°</span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1 truncate">{day.condition.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#141F38] border border-sky-400/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-sky-300 uppercase tracking-wide">
                  <ShieldExclamationPoint className="w-4 h-4 text-sky-400" />
                  <span>{selectedStation.advice.title}</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
                  {selectedStation.advice.details}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {onOpenWeatherModal && (
                  <button
                    type="button"
                    onClick={() => onOpenWeatherModal(selectedStation.isUserLocation ? '__gps__' : selectedStation.stationId)}
                    className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition border border-white/15"
                  >
                    Live Modal View
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onBookTrip &&
                      onBookTrip({
                        name: selectedStation.isUserLocation ? geo?.nearestHub?.name || 'Rishikesh' : selectedStation.stationName,
                        title: selectedStation.isUserLocation
                          ? `Nearby Mountain Trip from ${selectedStation.stationName}`
                          : `Expedition to ${selectedStation.stationName}`,
                        destination: selectedStation.region,
                        region: selectedStation.region,
                        pricePerPerson: selectedStation.currentTemp < 5 ? 5500 : 3800,
                        startingPrice: selectedStation.currentTemp < 5 ? 5500 : 3800,
                        duration: '4-5 Days',
                        description: `${selectedStation.altitude} • Verified by Open-Meteo`,
                      });
                  }}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-extrabold text-xs transition flex items-center gap-1.5 shadow-lg shadow-amber-950/40"
                >
                  <span>{selectedStation.isUserLocation ? 'Plan Nearby Trip' : 'Book This Destination'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* All Stations Grid */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block mb-1">
                Live State-Wide Meteorological Stations
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold font-serif text-white">
                Current Temperature Across {geoWeather ? 'Your GPS & 12 Hubs' : 'All 12 Hubs'}
              </h3>
            </div>
            <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10 text-xs">
              <button
                type="button"
                onClick={() => setRegionFilter('all')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  regionFilter === 'all' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                All Stations ({stationsData.length + (geoWeather ? 1 : 0)})
              </button>
              <button
                type="button"
                onClick={() => setRegionFilter('garhwal')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  regionFilter === 'garhwal' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Garhwal Himalayas
              </button>
              <button
                type="button"
                onClick={() => setRegionFilter('kumaon')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  regionFilter === 'kumaon' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Kumaon Hills
              </button>
            </div>
          </div>

          {loadingStations ? (
            <div className="py-16 text-center space-y-3">
              <RefreshCw className="w-8 h-8 text-amber-400 animate-spin mx-auto" />
              <p className="text-xs text-slate-300">Synchronizing satellite telemetry from Open-Meteo API...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {displayedStations.map((st) => {
                const isSelected = st.stationId === selectedId;
                const dObj = !st.isUserLocation ? distanceFromUser(st.lat, st.lng) : null;
                return (
                  <div
                    key={st.stationId}
                    onClick={() => handleSelectStation(st.stationId)}
                    className={`p-5 rounded-2xl transition duration-200 cursor-pointer border flex flex-col justify-between group ${
                      st.isUserLocation
                        ? isSelected
                          ? 'sn-weather-gps-card border-emerald-400 shadow-xl ring-2 ring-emerald-400/40'
                          : 'sn-weather-gps-card hover:border-emerald-300'
                        : isSelected
                        ? 'bg-[#15233E] border-amber-400 shadow-xl ring-2 ring-amber-400/30'
                        : 'bg-[#101728] border-white/10 hover:border-amber-400/40 hover:bg-[#131D33]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs mb-2 gap-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            st.isUserLocation
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                              : 'bg-white/10 text-amber-300'
                          }`}
                        >
                          {st.isUserLocation ? '📍 YOUR GPS' : st.region}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {dObj
                            ? `📍 ${dObj.roadKm} km`
                            : st.isUserLocation
                            ? '📍 Live GPS'
                            : `${String(st.altitude).split(' ')[0]} m`}
                        </span>
                      </div>
                      <h4 className="font-extrabold text-white text-lg font-serif">{st.stationName}</h4>
                      <p className="text-xs text-slate-400 mt-0.5 truncate">
                        {st.isUserLocation ? st.district : `${st.district} District`}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{st.condition.icon}</span>
                        <div>
                          <div className="text-2xl font-extrabold font-serif text-white">
                            {st.currentTemp > 0 ? `+${st.currentTemp}` : st.currentTemp}°C
                          </div>
                          <div className="text-[10px] text-slate-400">{st.condition.label}</div>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-bold ${
                          isSelected
                            ? st.isUserLocation
                              ? 'text-emerald-300'
                              : 'text-amber-400'
                            : 'text-slate-400 group-hover:text-white'
                        }`}
                      >
                        {isSelected ? 'Selected ●' : 'View Deep Dive →'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default WeatherPage;
