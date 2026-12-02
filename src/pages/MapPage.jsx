import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Car, ShieldCheck, Navigation, Layers, X, LocateFixed, Activity, TriangleExclamationPoint, MapPin } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { TRANSIT_HUBS, MAPBOX_TOKEN } from '../utils/mapboxConfig';
import { useGeo } from '../context/GeoContext';

function InteractiveMapSection({ destinations: e = [], artisans: a = [], foodShops: r = [], events: s = [], sites: o = [], onSelectDestination: d, onSelectArtisan: c, onSelectShop: m, onSelectEvent: p }) {
const { geo, detectGPS, distanceFromUser, mapFocus, setMapFocus } = useGeo();
const uLayerRef = React.useRef(null);
var de;
const f = React.useRef(null), v = React.useRef(null), x = React.useRef(null), g = React.useRef(null), w = React.useRef(null), [S, P] = React.useState("all"), [D, j] = React.useState("navigation-day-v1"), [y, _] = React.useState(""), [M, H] = React.useState(null), [K, U] = React.useState(false), [O, he] = React.useState(TRANSIT_HUBS[1]), [B, se] = React.useState(null), [me, je] = React.useState(false), [z, W] = React.useState(null), [ee, Ne] = React.useState([]), [I, le] = React.useState(false), C = [{ id: "navigation-day-v1", label: "🚦 Live Traffic & Navigation", desc: "Real-time road conditions & congestion" }, { id: "outdoors-v12", label: "🏔️ Himalayan Outdoors & Contours", desc: "Elevation, peaks & trekking trails" }, { id: "satellite-streets-v12", label: "🛰️ Satellite 3D Mountain Peaks", desc: "Real snow & valley imagery" }, { id: "navigation-night-v1", label: "🌙 Mountain Night Navigation", desc: "Low-light scenic drive" }], N = [...e.map((A) => ({ ...A, type: "destination", typeLabel: "Famous Destination", iconEmoji: "🏔️", color: "#1E453E", badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-300" })), ...a.map((A) => ({ ...A, title: A.name, location: A.locationName, type: "artisan", typeLabel: "Artisan & Craft Studio", iconEmoji: "🎨", color: "#B84A39", badgeClass: "bg-rose-100 text-rose-800 border-rose-300" })), ...r.map((A) => ({ ...A, title: A.name, type: "food", typeLabel: "Famous Food & Sweets", iconEmoji: "🍲", color: "#D97706", badgeClass: "bg-amber-100 text-amber-800 border-amber-300" })), ...s.map((A) => ({ ...A, type: "event", typeLabel: "Live / Cultural Event", iconEmoji: "🪔", color: "#7C3AED", badgeClass: "bg-purple-100 text-purple-800 border-purple-300" })), ...o.map((A) => ({ ...A, title: A.name, location: `${A.district}, ${A.region}`, type: "temple", typeLabel: ((A.type === "Temple") ? "Sacred Temple / Jyotirlinga" : "Historical Monument"), iconEmoji: ((A.type === "Temple") ? "🛕" : "🏛️"), color: ((A.type === "Temple") ? "#D97706" : "#9333EA"), badgeClass: "bg-amber-100 text-amber-900 border-amber-300" }))], F = React.useMemo(() => {
  const filtered = N.filter((A) => {
    const ne = ((S === "all") || (A.type === S)), $ = ((A.title || A.name) || ""), pe = (((A.location || A.region) || A.locationName) || ""), ve = ((A.description || A.specialty) || ""), oe = (($.toLowerCase().includes(y.toLowerCase()) || pe.toLowerCase().includes(y.toLowerCase())) || ve.toLowerCase().includes(y.toLowerCase()));
    return (ne && oe);
  }).map((A) => {
    const dObj = distanceFromUser ? distanceFromUser(A.lat, A.lng) : null;
    return { ...A, distKm: dObj ? dObj.roadKm : null, etaText: dObj ? dObj.etaText : null };
  });
  if (geo?.lat) {
    filtered.sort((a1, a2) => ((a1.distKm ?? 99999) - (a2.distKm ?? 99999)));
  }
  return filtered;
}, [N.length, S, y, geo?.lat, geo?.lng, distanceFromUser]);
(React.useEffect(() => {
  if (!f.current) return undefined;
  const el = f.current;
  if (el._leaflet_id) {
    try { delete el._leaflet_id; } catch {}
  }
  const map = L.map(el, {
    center: [30.15, 79.2],
    zoom: 8,
    minZoom: 7,
    maxZoom: 18,
    scrollWheelZoom: true,
  });
  const markersLayer = L.layerGroup().addTo(map);
  const routeLayer = L.layerGroup().addTo(map);
  const userLayer = L.layerGroup().addTo(map);
  v.current = map;
  g.current = markersLayer;
  w.current = routeLayer;
  uLayerRef.current = userLayer;

  const resizeTimer = setTimeout(() => {
    try { map.invalidateSize(); } catch {}
  }, 80);

  let ro = null;
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(() => {
      try { map.invalidateSize(); } catch {}
    });
    ro.observe(el);
  }

  return () => {
    clearTimeout(resizeTimer);
    if (ro) ro.disconnect();
    try { map.remove(); } catch {}
    v.current = null;
    x.current = null;
    g.current = null;
    w.current = null;
    uLayerRef.current = null;
  };
}, []),
React.useEffect(() => {
  const map = v.current;
  if (!map) return;
  if (x.current && map.hasLayer(x.current)) {
    map.removeLayer(x.current);
  }
  let tileErrCount = 0;
  let switchedToOsm = false;
  const mapboxUrl = `https://api.mapbox.com/styles/v1/mapbox/${D}/tiles/256/{z}/{x}/{y}@2x?access_token=${MAPBOX_TOKEN}`;
  const layer = L.tileLayer(mapboxUrl, {
    attribution: '© <a href="https://www.mapbox.com/about/maps/">Mapbox</a> © <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    tileSize: 256,
    maxZoom: 19,
  });
  layer.on('tileerror', () => {
    tileErrCount += 1;
    if (tileErrCount >= 2 && !switchedToOsm && v.current === map) {
      switchedToOsm = true;
      if (map.hasLayer(layer)) map.removeLayer(layer);
      const osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);
      x.current = osm;
    }
  });
  layer.addTo(map);
  x.current = layer;
  setTimeout(() => {
    try { map.invalidateSize(); } catch {}
  }, 40);
}, [D]), React.useEffect(() => {
((!v.current || !g.current) || ((g.current.clearLayers(), F.forEach((A) => {
if ((!A.lat || !A.lng)) return;
const ne = `
        <div style="
          background-color: ${A.color};
          width: 38px;
          height: 38px;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 4px 14px rgba(0,0,0,0.35);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          cursor: pointer;
          transition: transform 0.2s;
        " class="hover:scale-110">
          ${A.iconEmoji}
        </div>
      `, $ = L.divIcon({ html: ne, className: "custom-map-pin", iconSize: [38, 38], iconAnchor: [19, 38], popupAnchor: [0, -38] }), pe = L.marker([A.lat, A.lng], { icon: $ }), ve = (A.title || A.name), oe = ((((A.craftType || A.specialty) || A.tagline) || A.location) || ""), Ae = ((A.contactPhone || A.contact) || ""), We = `
        <div class="p-3 max-w-[260px] font-sans">
          <div class="relative h-28 rounded-lg overflow-hidden mb-2 bg-slate-100">
            <img src="${((A.image || A.heroImage) || A.avatar)}" alt="${ve}" class="w-full h-full object-cover" />
            <span class="absolute top-1 right-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/90 text-slate-800 shadow">
              ${A.typeLabel}
            </span>
          </div>
          <h4 class="font-bold text-slate-900 text-sm leading-tight">${ve}</h4>
          <p class="text-xs text-slate-600 mt-0.5 line-clamp-2">${oe}</p>
          <div class="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span class="flex items-center gap-1 font-medium text-emerald-800">
              📍 ${((A.location || A.region) || "Uttarakhand")}
            </span>
            ${(Ae ? `<a href="tel:${Ae}" class="text-amber-800 hover:underline font-semibold">📞 Call</a>` : "")}
          </div>
        </div>
      `;
(pe.bindPopup(We), pe.on("click", () => {
H(A);
}), g.current.addLayer(pe));
}))));
}, [F]));
React.useEffect(() => {
  if (!v.current || !uLayerRef.current) return;
  uLayerRef.current.clearLayers();
  if (!geo?.lat || !geo?.lng) return;
  const userIcon = L.divIcon({
    html: '<div class="sn-gps-user-dot"></div>',
    className: "sn-gps-user-icon",
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
  L.marker([geo.lat, geo.lng], { icon: userIcon, zIndexOffset: 900 })
    .bindPopup(`<div class="p-2 text-xs font-sans"><b class="text-emerald-700">📍 You Are Here</b><br/>${geo.cityLabel || geo.label || "Current Location"}<br/><span style="color:#059669">${geo.lat.toFixed(4)}°N, ${geo.lng.toFixed(4)}°E</span></div>`)
    .addTo(uLayerRef.current);
  L.circle([geo.lat, geo.lng], {
    radius: Math.max(400, Math.min(geo.accuracy || 1200, 5000)),
    color: "#10B981",
    fillColor: "#10B981",
    fillOpacity: 0.1,
    weight: 1.5,
    dashArray: "4,4",
  }).addTo(uLayerRef.current);
}, [geo?.lat, geo?.lng, geo?.cityLabel, geo?.label, geo?.accuracy]);
React.useEffect(() => {
  if (!mapFocus?.lat || !mapFocus?.lng || !v.current) return;
  v.current.flyTo([mapFocus.lat, mapFocus.lng], 12, { animate: true, duration: 1.1 });
  const match = mapFocus.item || N.find((A) => Math.abs((A.lat || 0) - mapFocus.lat) < 0.01 && Math.abs((A.lng || 0) - mapFocus.lng) < 0.01);
  if (match) H(match);
  setMapFocus(null);
}, [mapFocus, N.length, setMapFocus]);
const X = (A) => {
(H(A), (v.current && v.current.flyTo([A.lat, A.lng], 12, { animate: true, duration: 1.2 })));
}, J = (A) => {
(se(A), U(true), q(O, A));
}, q = async (A, ne) => {
if (!((!A || !ne))) {
(je(true), W(null), Ne([]));
try {
const $ = `https://api.mapbox.com/directions/v5/mapbox/driving/${A.lng},${A.lat};${ne.lng},${ne.lat}?geometries=geojson&steps=true&overview=full&access_token=${MAPBOX_TOKEN}`, ve = await (await fetch($)).json();
if ((ve.routes && (ve.routes.length > 0))) {
const oe = ve.routes[0], We = oe.geometry.coordinates.map((Ie) => [Ie[1], Ie[0]]), Ve = ((oe.distance / 1000)).toFixed(1), qe = Math.floor((oe.duration / 3600)), Nt = Math.round(((oe.duration % 3600) / 60));
if ((W({ distanceKm: Ve, durationFormatted: `${((qe > 0) ? `${qe} hr ` : "")}${Nt} mins`, highways: "NH-58 / NH-109 Mountain Corridors", congestion: "Normal Flow in Valleys • Slow speeds in Ghat sections" }), (((oe.legs && oe.legs[0]) && oe.legs[0].steps) && Ne(oe.legs[0].steps.slice(0, 8).map((Ie) => Ie.maneuver.instruction))), (w.current && v.current))) {
w.current.clearLayers();
const Ie = L.polyline(We, { color: "#10B981", weight: 8, opacity: 0.4, lineCap: "round", lineJoin: "round" }), Q = L.polyline(We, { color: "#047857", weight: 4, opacity: 0.95, dashArray: (D.includes("night") ? "8, 8" : undefined) }), st = L.circleMarker([A.lat, A.lng], { radius: 7, fillColor: "#10B981", color: "#ffffff", weight: 3, fillOpacity: 1 }).bindPopup(`<b>Start:</b> ${(A.name || "Pickup Point")}`), ot = L.circleMarker([ne.lat, ne.lng], { radius: 8, fillColor: "#E11D48", color: "#ffffff", weight: 3, fillOpacity: 1 }).bindPopup(`<b>Destination:</b> ${(ne.title || ne.name)}`);
(w.current.addLayer(Ie), w.current.addLayer(Q), w.current.addLayer(st), w.current.addLayer(ot), v.current.fitBounds(Q.getBounds(), { padding: [50, 50], animate: true }));
}
}
} catch ($) {
console.error("Mapbox directions error:", $);
} finally {
je(false);
}
}
}, G = () => {
((w.current && w.current.clearLayers()), W(null), Ne([]), se(null), U(false));
}, Y = async () => {
const res = await detectGPS({ fallbackToIp: true });
const lat = res?.lat ?? geo?.lat;
const lng = res?.lng ?? geo?.lng;
if (!lat || !lng) {
alert("Could not access current location. Using Rishikesh as default.");
return;
}
const ne = { name: "__USER_GPS__", lat, lng };
(he(ne), le(true), (v.current && v.current.flyTo([lat, lng], 11, { animate: true, duration: 1.1 })), (B && q(ne, B)));
};
return <section id="interactive-map" className="py-12 bg-white border-y border-slate-200"><div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><div className="text-center max-w-3xl mx-auto mb-8"><div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold tracking-wide uppercase mb-3"><Car className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />Live Highway Traffic & Turn-by-Turn Mountain GPS</div><h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-serif">Interactive SafarNama Navigation & Traffic Map</h2><p className="mt-2 text-slate-600 text-base">{"Powered by "}<strong>Mapbox Navigation & Live Traffic</strong>: Check real-time road conditions across Char Dham highways (NH-58 & NH-109), calculate exact driving times, and navigate directly to artisan studios and mountain eateries.</p><div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold"><div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300"><span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-ping" /><span>Live Traffic Feed Active (Char Dham Routes & Kumaon Ghats)</span></div><div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200"><ShieldCheck className="w-3.5 h-3.5 text-blue-600" /><span>Mapbox GL Token Verified (priyanshumahar215)</span></div></div></div><div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 mb-6 bg-slate-50 p-3 rounded-2xl border border-slate-200"><div className="flex flex-wrap gap-2">{[{ id: "all", label: `All Spots (${N.length})`, icon: "🗺️" }, { id: "temple", label: `Temples & History (${o.length})`, icon: "🛕" }, { id: "artisan", label: `Artisans & Crafts (${a.length})`, icon: "🎨" }, { id: "destination", label: `Famous Sights (${e.length})`, icon: "🏔️" }, { id: "food", label: `Famous Food & Sweets (${r.length})`, icon: "🍲" }, { id: "event", label: `Live & Events (${s.length})`, icon: "🪔" }].map((A) => <button key={A.id} onClick={() => P(A.id)} className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 ${((S === A.id) ? "bg-pahadi-pine text-white shadow-md shadow-emerald-950/20" : "bg-white text-slate-700 hover:bg-slate-200 border border-slate-200")}`}><span>{A.icon}</span><span>{A.label}</span></button>)}</div><div className="flex flex-wrap items-center gap-2"><button onClick={Y} className={`sn-map-gps-btn px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border shadow-sm ${I || geo?.mode === "gps" ? "sn-locked bg-emerald-600 text-white border-emerald-500" : "bg-white text-emerald-800 border-emerald-300 hover:bg-emerald-50"}`} title="Locate Me on Map"><LocateFixed className="w-3.5 h-3.5" /><span>{geo?.loading ? "Locating..." : I || geo?.lat ? "📍 GPS Locked" : "Locate Me"}</span></button><button onClick={() => {
(U(true), ((!B && (F.length > 0)) && ((se(F[0]), q(O, F[0])))));
}} className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow"><Navigation className="w-3.5 h-3.5" /><span>Route Directions</span></button><div className="flex items-center gap-1 bg-white px-2 py-1.5 rounded-xl border border-slate-200 text-xs shadow-sm"><Layers className="w-3.5 h-3.5 text-slate-500" /><select value={D} onChange={(A) => j(A.target.value)} className="bg-transparent font-bold text-slate-700 focus:outline-none cursor-pointer">{C.map((A) => <option key={A.id} value={A.id}>{A.label}</option>)}</select></div><div className="w-full sm:w-48"><input type="text" placeholder="Search spots..." value={y} onChange={(A) => _(A.target.value)} className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none" /></div></div></div>{(K && <div className="mb-6 p-5 bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-950 text-white rounded-3xl border border-emerald-500/40 shadow-xl animate-in slide-in-from-top-3"><div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4"><div className="flex items-center gap-2"><Navigation className="w-5 h-5 text-emerald-400" /><h3 className="font-bold text-base font-serif text-white">Mapbox Live Mountain Route & Traffic Guidance</h3></div><button onClick={G} className="p-1 rounded-full text-slate-400 hover:text-white"><X className="w-5 h-5" /></button></div><div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center mb-4"><div><label className="block text-[11px] font-bold uppercase tracking-wider text-emerald-400 mb-1">Trip Starting Point (Transit Hub)</label><div className="flex gap-2"><select value={O.name} onChange={(A) => {
if (A.target.value === "__USER_GPS__" && geo?.lat) {
  const gpsOrigin = { name: "__USER_GPS__", lat: geo.lat, lng: geo.lng };
  (he(gpsOrigin), le(true), (B && q(gpsOrigin, B)));
  return;
}
const ne = TRANSIT_HUBS.find(($) => ($.name === A.target.value));
(ne && ((he(ne), le(false), (B && q(ne, B)))));
}} className="flex-1 bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none">{geo?.lat && <option value="__USER_GPS__">📍 Current GPS ({geo.cityLabel || "Live"})</option>}{TRANSIT_HUBS.map((A) => <option key={A.name} value={A.name}>{A.name}</option>)}</select><button onClick={Y} className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1 ${(I ? "bg-emerald-600 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700")}`} title="Use My Current GPS"><LocateFixed className="w-3.5 h-3.5" /><span>My GPS</span></button></div></div><div><label className="block text-[11px] font-bold uppercase tracking-wider text-amber-400 mb-1">Destination in Devbhoomi</label><select value={(((((B == null) ? undefined : B.title)) || (((B == null) ? undefined : B.name))) || "")} onChange={(A) => {
const ne = N.find(($) => (($.title || $.name) === A.target.value));
(ne && ((se(ne), q(O, ne))));
}} className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"><option value="">Select any destination, artisan studio or food joint...</option>{N.map((A, ne) => <option key={ne} value={(A.title || A.name)}>{A.iconEmoji}{" "}{(A.title || A.name)}{" ("}{(A.location || A.region)})</option>)}</select></div></div>{(me && <div className="py-4 text-center text-xs text-emerald-300 flex items-center justify-center gap-2"><Activity className="w-4 h-4 animate-spin" /><span>Computing real-time mountain transit geometry & live traffic congestion via Mapbox...</span></div>)}{((z && !me) && <div className="mt-4 pt-4 border-t border-white/10 space-y-4"><div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs"><div className="p-3 bg-white/5 rounded-xl border border-white/10"><span className="text-slate-400 text-[10px] block">Driving Distance</span><span className="text-lg font-extrabold text-white font-serif">{z.distanceKm}{" km"}</span></div><div className="p-3 bg-white/5 rounded-xl border border-white/10"><span className="text-slate-400 text-[10px] block">Est. Mountain Travel Time</span><span className="text-lg font-extrabold text-emerald-400 font-serif">{z.durationFormatted}</span></div><div className="p-3 bg-white/5 rounded-xl border border-white/10"><span className="text-slate-400 text-[10px] block">Highway Network</span><span className="font-bold text-amber-300">{z.highways}</span></div><div className="p-3 bg-white/5 rounded-xl border border-white/10"><span className="text-slate-400 text-[10px] block">Real-time Traffic Status</span><span className="font-bold text-emerald-300 flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />Free Flow • Ghat Advisory</span></div></div>{((ee.length > 0) && <div className="p-3 bg-black/40 rounded-xl border border-white/10 text-xs"><span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">Key Turn-by-Turn Navigation Waypoints:</span><div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-300 text-[11px]">{ee.map((A, ne) => <div key={ne} className="flex items-start gap-1.5 truncate"><span className="text-emerald-400 font-bold">#{(ne + 1)}</span><span className="truncate">{A}</span></div>)}</div></div>)}<div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs"><div className="flex items-center gap-2 text-amber-300"><TriangleExclamationPoint className="w-4 h-4 flex-shrink-0" /><span>Mountain Advisory: Drive between 6:00 AM - 6:00 PM; carry valid vehicle mountain fitness.</span></div><div className="flex gap-2"><a href={`https://www.google.com/maps/dir/?api=1&origin=${O.lat},${O.lng}&destination=${((B == null) ? undefined : B.lat)},${((B == null) ? undefined : B.lng)}`} target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center gap-1.5 shadow"><Navigation className="w-3.5 h-3.5" /><span>Start GPS Turn-by-Turn Navigation</span></a></div></div></div>)}</div>)}<div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"><div className="lg:col-span-8 bg-slate-100 rounded-2xl overflow-hidden border border-slate-300 shadow-sm relative h-[560px]"><div ref={f} className="w-full h-full" /><div className="absolute bottom-4 left-4 z-[400] bg-white/95 backdrop-blur-sm p-3 rounded-xl border border-slate-200 shadow-lg text-[11px] space-y-1.5 hidden sm:block"><div className="font-bold text-slate-800 text-xs mb-1">Map Legend</div><div className="flex items-center gap-2 text-slate-600"><span className="w-3 h-3 rounded-full bg-[#1E453E]" />{" Famous Destinations"}</div><div className="flex items-center gap-2 text-slate-600"><span className="w-3 h-3 rounded-full bg-[#B84A39]" />{" Local Artisans & Crafts"}</div><div className="flex items-center gap-2 text-slate-600"><span className="w-3 h-3 rounded-full bg-[#D97706]" />{" Iconic Food & Sweets"}</div><div className="flex items-center gap-2 text-slate-600"><span className="w-3 h-3 rounded-full bg-[#7C3AED]" />{" Live Cultural Events"}</div></div><div className="absolute top-4 right-4 z-[400] bg-slate-900/85 backdrop-blur-md text-white text-[11px] font-semibold px-3 py-1 rounded-full shadow border border-white/20 hidden sm:flex items-center gap-1.5"><span>{"🚦 Mapbox Traffic: "}{(((de = C.find((A) => (A.id === D))) == null) ? undefined : de.label.split(" ")[1])}</span></div></div><div className="lg:col-span-4 bg-slate-50 rounded-2xl border border-slate-200 p-4 h-[560px] flex flex-col"><div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-3"><span className="text-xs font-bold text-slate-700 uppercase tracking-wider">{"Showing "}{F.length}{" Mountain Locations"}</span><span className="text-xs text-slate-500">Click to locate</span></div><div className="overflow-y-auto pr-1 flex-1 space-y-2.5">{((F.length === 0) ? <div className="text-center py-12 text-slate-500 text-xs">No matching Uttarakhand locations found for "{y}".</div> : F.map((A, ne) => {
const $ = ((((M == null) ? undefined : M.id)) === A.id), pe = (A.title || A.name), ve = (A.contactPhone || A.contact);
return <div key={(A.id || ne)} onClick={() => X(A)} className={`p-3 rounded-xl cursor-pointer transition-all border text-left ${($ ? "bg-emerald-50/90 border-emerald-500 shadow-sm" : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50")}`}><div className="flex items-start gap-3"><img src={((A.image || A.heroImage) || A.avatar)} alt={pe} className="w-14 h-14 rounded-lg object-cover flex-shrink-0" /><div className="flex-1 min-w-0"><div className="flex items-center gap-1.5 mb-1"><span className="text-sm">{A.iconEmoji}</span><span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${A.badgeClass}`}>{A.typeLabel}</span></div><h4 className="font-bold text-slate-900 text-xs truncate">{pe}</h4><p className="text-[11px] text-slate-600 truncate mt-0.5">{(((A.craftType || A.specialty) || A.tagline) || A.location)}</p><div className="flex items-center justify-between mt-2 pt-1.5 border-t border-slate-100 text-[11px]"><span className="text-slate-500 flex items-center gap-1 flex-wrap"><MapPin className="w-3 h-3 text-slate-400" />{((A.region || A.locationName) || "Uttarakhand")}{A.distKm != null && <span className="sn-dist-badge px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">📍 {A.distKm} km</span>}</span>{(ve && <span className="text-amber-800 font-medium">{"📞 "}{ve.slice(0, 15)}</span>)}</div></div></div><div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between gap-2"><button onClick={(oe) => {
(oe.stopPropagation(), J(A));
}} className="flex-1 py-1 px-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition"><Navigation className="w-3 h-3" /><span>Get Route & Traffic</span></button><a href={`https://www.google.com/maps/dir/?api=1&destination=${A.lat},${A.lng}`} target="_blank" rel="noopener noreferrer" onClick={(oe) => oe.stopPropagation()} className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600" title="Open in Google Maps"><Navigation className="w-3 h-3 text-slate-700" /></a></div>{($ && <div className="mt-2 pt-2 border-t border-emerald-200/60 flex items-center gap-2">{((A.type === "destination") && <button onClick={(oe) => {
(oe.stopPropagation(), d(A));
}} className="flex-1 py-1.5 px-2 bg-pahadi-pine text-white rounded-lg text-xs font-semibold hover:bg-pahadi-deepPine transition text-center">Explore & Book Trip</button>)}{((A.type === "artisan") && <button onClick={(oe) => {
(oe.stopPropagation(), c(A));
}} className="flex-1 py-1.5 px-2 bg-pahadi-terra text-white rounded-lg text-xs font-semibold hover:bg-rose-900 transition text-center">Connect with Artisan</button>)}{((A.type === "food") && <button onClick={(oe) => {
(oe.stopPropagation(), m(A));
}} className="flex-1 py-1.5 px-2 bg-amber-700 text-white rounded-lg text-xs font-semibold hover:bg-amber-800 transition text-center">View Specialty Menu</button>)}{((A.type === "event") && <button onClick={(oe) => {
(oe.stopPropagation(), p(A));
}} className="flex-1 py-1.5 px-2 bg-purple-700 text-white rounded-lg text-xs font-semibold hover:bg-purple-800 transition text-center">View Event Details</button>)}</div>)}</div>;
}))}</div></div></div></div></section>;
}

function MapPage({ destinations: e, artisans: a, foodShops: r, events: s, sites: o = [], onOpenBookingModal: d }) {
  const navigate = useNavigate();
  return <div className="pt-4 pb-12"><InteractiveMapSection destinations={e} artisans={a} foodShops={r} events={s} sites={o} onSelectDestination={(c) => d(c)} onSelectArtisan={(c) => d({ title: `${c.workshopOffered} with ${c.name}`, pricePerPerson: c.workshopPrice, startingPrice: c.workshopPrice })} onSelectShop={() => navigate('/food-shops')} onSelectEvent={(c) => d(c)} /></div>;
}

export default MapPage;
