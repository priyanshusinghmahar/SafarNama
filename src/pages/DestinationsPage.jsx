import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mountain, ArrowRight, Star, Calendar, CloudSun, Check, MapPin } from 'lucide-react';
import { handleImageFallback } from '../data/uttarakhandData';
import { useGeo } from '../context/GeoContext';

function DestinationsSection({ destinations: e, onBookLocation: a, onLocateOnMap: r, onAskAI: askAi }) {
  const { geo, presets, detectGPS, setPresetLocation, distanceFromUser, destSearchPreset, setDestSearchPreset } = useGeo();
  const [o, d] = React.useState('All');
  const [c, m] = React.useState(() => destSearchPreset || '');
  const [sortNear, setSortNear] = React.useState(false);
  const [maxKm, setMaxKm] = React.useState(0);

  React.useEffect(() => {
    if (destSearchPreset) {
      m(destSearchPreset);
      setDestSearchPreset('');
    }
  }, [destSearchPreset, setDestSearchPreset]);

  const p = ['All', 'Garhwal', 'Kumaon', 'Spiritual & Adventure', 'Treks & Bugyals', 'Lakes & Hill Station', 'Wildlife & Safari'];

  const filtered = e.filter((v) => {
    const x = o === 'All' || v.region.includes(o) || v.category.toLowerCase().includes(o.toLowerCase());
    const g =
      v.name.toLowerCase().includes(c.toLowerCase()) ||
      v.tagline.toLowerCase().includes(c.toLowerCase()) ||
      v.highlights.some((w) => w.toLowerCase().includes(c.toLowerCase()));
    const dist = distanceFromUser(v.lat, v.lng);
    const okKm = !maxKm || !dist || dist.roadKm <= maxKm;
    return x && g && okKm;
  });

  const f =
    sortNear && geo.lat != null
      ? [...filtered].sort(
          (a1, b1) => (distanceFromUser(a1.lat, a1.lng)?.roadKm ?? 99999) - (distanceFromUser(b1.lat, b1.lng)?.roadKm ?? 99999)
        )
      : filtered;

  return (
    <section id="famous-locations" className="py-20 bg-[#090E1A] text-white relative">
      <div className="absolute top-0 right-10 w-96 h-96 bg-amber-500/10 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-96 h-96 bg-sky-500/10 rounded-full blur-[130px] pointer-events-none" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold tracking-wide uppercase mb-3">
              <Mountain className="w-3.5 h-3.5 text-amber-400" />
              Sacred Himalayan Geography
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white font-serif">Famous Locations in Devbhoomi</h2>
            <p className="mt-2 text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
              From the tranquil riverside ashrams of Rishikesh to the glacial shrines of Kedarnath and the artistic pine ridges of Almora.
            </p>
          </div>
          <div className="w-full md:w-72">
            <input
              type="text"
              placeholder="Search destination, trek, lake..."
              value={c}
              onChange={(v) => m(v.target.value)}
              className="w-full px-4 py-3 text-xs sm:text-sm bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-amber-400 text-white placeholder-slate-400 focus:outline-none backdrop-blur-md shadow-inner"
            />
          </div>
        </div>

        <div className="mb-6 p-3.5 rounded-2xl bg-gradient-to-r from-purple-950/40 via-[#131D36] to-amber-950/30 border border-purple-500/30 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <span className="text-xl">🎯</span>
            <span className="text-slate-300">
              Need personalized guidance? Let our <strong className="text-amber-300">Personal Mountain Suggester</strong> match your exact mood, budget &amp; group!
            </span>
          </div>
          <Link
            to="/personal-suggester"
            className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-sky-600 hover:from-purple-500 hover:to-sky-500 text-white font-bold transition flex items-center gap-1.5 shadow-md flex-shrink-0"
          >
            <span>Launch Suggester 🎯</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Live Geolocation Radar Bar */}
        <div className="mb-6 p-4 rounded-2xl sn-geo-bar border border-emerald-500/30 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                detectGPS({ fallbackToIp: true });
                setSortNear(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold transition flex items-center gap-1.5 shadow"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{geo.loading ? 'Detecting GPS...' : geo.mode === 'gps' ? '📍 Live GPS Active' : '📍 Detect My Live GPS'}</span>
            </button>
            <select
              value={geo.mode === 'preset' ? presets.find((pr) => pr.label === geo.label)?.id || '' : ''}
              onChange={(ev) => {
                if (ev.target.value) {
                  setPresetLocation(ev.target.value);
                  setSortNear(true);
                }
              }}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-slate-200 font-semibold focus:outline-none"
            >
              <option value="">Or pick starting city...</option>
              {presets.map((pr) => (
                <option key={pr.id} value={pr.id}>
                  {pr.name}
                </option>
              ))}
            </select>
            {geo.lat != null && (
              <span className="px-3 py-1.5 rounded-xl bg-white/5 border border-emerald-500/30 text-emerald-300 font-semibold">
                {geo.label}
                {geo.localWeather?.temp != null ? ` • ${geo.localWeather.temp}°C` : ''}
              </span>
            )}
            {geo.error && <span className="text-rose-300 font-semibold">{geo.error}</span>}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (geo.lat == null) {
                  detectGPS({ fallbackToIp: true }).then(() => setSortNear(true));
                } else {
                  setSortNear((s) => !s);
                }
              }}
              className={`px-3 py-1.5 rounded-xl font-bold border transition ${
                sortNear ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
              }`}
            >
              {sortNear ? '✓ Nearest First' : 'Sort: Nearest First'}
            </button>
            {[0, 150, 300].map((km) => (
              <button
                key={km}
                type="button"
                onClick={() => setMaxKm(km)}
                className={`px-2.5 py-1.5 rounded-xl font-semibold border transition ${
                  maxKm === km ? 'bg-emerald-600 text-white border-emerald-400' : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                }`}
              >
                {km === 0 ? 'All km' : `≤ ${km} km`}
              </button>
            ))}
            <button
              type="button"
              onClick={() =>
                askAi?.(
                  geo.lat != null
                    ? 'Mere current location ke paas best custom trip plan banao'
                    : 'Help me plan a custom Uttarakhand budget trip'
                )
              }
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-extrabold transition shadow"
            >
              ✨ Ask Yatra AI
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-10 overflow-x-auto pb-2">
          {p.map((v) => (
            <button
              key={v}
              onClick={() => d(v)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
                o === v
                  ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-slate-950 font-extrabold shadow-lg shadow-amber-950/40 border border-amber-400/40'
                  : 'bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 border border-white/10'
              }`}
            >
              {v}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {f.map((v) => {
            const dist = distanceFromUser(v.lat, v.lng);
            return (
              <div
                key={v.id}
                className="bg-[#101728] rounded-3xl overflow-hidden border border-white/10 hover:border-amber-400/50 hover:shadow-2xl hover:shadow-amber-950/40 transition-all duration-500 flex flex-col group hover:-translate-y-1.5 backdrop-blur-md"
              >
                <div className="relative h-60 overflow-hidden bg-slate-900">
                  <img
                    src={v.image}
                    alt={v.name}
                    onError={handleImageFallback}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101728] via-transparent to-black/30" />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[11px] font-bold border border-white/20">
                      {v.region}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-amber-500/20 backdrop-blur-md text-amber-300 text-[11px] font-semibold border border-amber-500/30">
                      {v.category}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-white text-xs font-bold border border-white/20 shadow">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{v.rating}</span>
                    <span className="text-slate-400 font-normal">({v.reviewsCount})</span>
                  </div>
                  <div className="absolute bottom-3 left-4 right-4 text-white flex items-end justify-between">
                    <div>
                      <h3 className="text-2xl font-bold font-serif leading-tight text-white drop-shadow">{v.name}</h3>
                      <div className="flex items-center gap-3 text-xs text-slate-300 mt-1">
                        <span className="flex items-center gap-1 text-sky-300">
                          <Mountain className="w-3 h-3 text-sky-400" />
                          {v.altitude}
                        </span>
                        <span className="flex items-center gap-1 text-amber-300">
                          <Calendar className="w-3 h-3 text-amber-400" />
                          {v.bestTime}
                        </span>
                      </div>
                    </div>
                    <Link
                      to="/weather"
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/85 backdrop-blur-md text-[10px] font-bold text-sky-200 border border-sky-400/40 hover:border-amber-400 hover:text-white transition shadow-lg flex-shrink-0"
                      title="Check live weather & temperature"
                    >
                      <CloudSun className="w-3 h-3 text-amber-400" />
                      <span>Weather</span>
                    </Link>
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    {dist && (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full sn-dist-badge text-[11px] font-bold mb-2.5">
                        📍 {dist.roadKm} km away • {dist.etaText} drive
                      </div>
                    )}
                    <p className="text-xs sm:text-sm text-slate-300 line-clamp-2 leading-relaxed">{v.description}</p>
                    <div className="mt-4 pt-4 border-t border-white/10">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                        Key Highlights:
                      </span>
                      <ul className="space-y-1.5 text-xs text-slate-300">
                        {v.highlights.slice(0, 3).map((x, g) => (
                          <li key={g} className="flex items-start gap-2">
                            <Check className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
                            <span className="truncate">{x}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase block font-semibold">Tours From</span>
                      <span className="text-xl font-black text-amber-400 font-serif">
                        ₹{v.startingPrice.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => askAi?.(`₹12,000 mein 3 din ${v.name} ka custom plan banao`)}
                        className="p-2.5 text-amber-300 hover:text-slate-950 bg-amber-500/15 hover:bg-amber-400 border border-amber-400/30 rounded-xl text-xs font-extrabold transition"
                        title={`Ask Yatra AI about ${v.name}`}
                      >
                        ✨
                      </button>
                      <button
                        type="button"
                        onClick={() => r(v)}
                        className="p-2.5 text-slate-300 hover:text-white bg-white/5 hover:bg-white/15 border border-white/10 rounded-xl text-xs font-semibold transition"
                        title="View & Route on GPS Map"
                      >
                        <MapPin className="w-4 h-4 text-amber-400" />
                      </button>
                      <button
                        type="button"
                        onClick={() => a(v)}
                        className="px-4 py-2.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-slate-950 rounded-xl text-xs font-extrabold transition flex items-center gap-1.5 shadow-lg shadow-amber-950/40"
                      >
                        <span>Book Trip</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default function DestinationsPage({ destinations, onBookLocation, onOpenAiWithPrompt }) {
  const navigate = useNavigate();
  const { setMapFocus } = useGeo();

  return (
    <div className="pt-4 pb-12">
      <DestinationsSection
        destinations={destinations}
        onBookLocation={onBookLocation}
        onAskAI={onOpenAiWithPrompt}
        onLocateOnMap={(dest) => {
          setMapFocus({ item: dest, autoRoute: true, ts: Date.now() });
          navigate('/map');
        }}
      />
    </div>
  );
}

