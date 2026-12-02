import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGeo } from '../context/GeoContext';
import { destinations, artisans, foodShops, events, sites } from '../data/uttarakhandData';
import { generateCustomAiResponse, loadAiConfig, saveAiConfig } from '../utils/aiPlannerEngine';

function renderFormattedText(text) {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={i} className="text-white font-bold">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  );
}

export default function FloatingAiGeoDock({
  aiOpen,
  setAiOpen,
  geoOpen,
  setGeoOpen,
  aiInitialPrompt,
  onClearAiInitialPrompt,
  onBookGeneratedPlan,
  onSaveTrip,
}) {
  const navigate = useNavigate();
  const {
    geo,
    presets,
    detectGPS,
    stopWatch,
    setPresetLocation,
    rankItemsByDistance,
    setMapFocus,
  } = useGeo();

  const [nearbyTab, setNearbyTab] = useState('destinations');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [aiConfig, setAiConfig] = useState(loadAiConfig);
  const [chatInput, setChatInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      headline: 'Namaste! Feed ANY Budget, Days, Origin & Places ✨',
      body:
        'Main koi fixed/canned package nahi dunga — **jo aap input karoge (₹5,000 ho ya ₹50,000, koi bhi city ya jagah)**, usi budget ke hisaab se exact travel mode, stay tier, food cap aur feasibility plan calculate karke bataunga.',
      chips: [
        '₹8,000 mein 3 din Delhi se Rishikesh aur Tehri ka plan batao',
        '₹12,000 mein 3 din Haldwani se Kainchi Dham aur Mukteshwar',
        'Mere paas ₹6,000 hain, 2 din mere GPS ke paas kya ghoom sakta hu?',
      ],
    },
  ]);

  const sendPrompt = async (promptText) => {
    const clean = (promptText || '').trim();
    if (!clean || busy) return;
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: clean }]);
    setBusy(true);
    try {
      const reply = await generateCustomAiResponse(clean, {
        userGeo: geo.lat != null ? geo : null,
        aiConfig,
      });
      setMessages((prev) => [...prev, reply]);
    } finally {
      setBusy(false);
    }
  };

  React.useEffect(() => {
    if (aiOpen && aiInitialPrompt) {
      const p = aiInitialPrompt;
      onClearAiInitialPrompt?.();
      sendPrompt(p);
    }
  }, [aiOpen, aiInitialPrompt]);

  const handleSaveConfig = () => {
    saveAiConfig(aiConfig);
    setSettingsOpen(false);
  };

  const tabPools = {
    destinations: { label: 'Destinations', items: destinations },
    temples: { label: 'Temples', items: sites },
    artisans: { label: 'Artisans', items: artisans },
    food: { label: 'Food & Sweets', items: foodShops },
    events: { label: 'Events', items: events },
  };
  const rankedNearby = rankItemsByDistance(tabPools[nearbyTab]?.items || destinations).slice(0, 8);

  const geoDockLabel = geo.loading
    ? 'Locating GPS...'
    : geo.lat != null
    ? `${geo.cityLabel?.split(',')[0] || geo.nearestHub?.name || 'GPS Active'}${
        geo.localWeather?.temp != null ? ` • ${geo.localWeather.temp}°C` : ''
      }`
    : 'Geo Radar';

  return (
    <>
      <div
        className={`sn-backdrop ${aiOpen || geoOpen ? 'sn-open' : ''}`}
        onClick={() => {
          setAiOpen(false);
          setGeoOpen(false);
        }}
      />

      <div id="sn-floating-dock" className="sn-dock">
        <button
          type="button"
          id="sn-open-geo-btn"
          className="sn-dock-btn sn-dock-geo"
          onClick={() => {
            setGeoOpen(!geoOpen);
            setAiOpen(false);
          }}
          title="Open Live Geolocation & Nearby Explorer"
        >
          <span className="sn-pulse-dot" />
          <span id="sn-geo-dock-label">{geoDockLabel}</span>
        </button>
        <button
          type="button"
          id="sn-open-ai-btn"
          className="sn-dock-btn sn-dock-ai"
          onClick={() => {
            setAiOpen(!aiOpen);
            setGeoOpen(false);
          }}
          title="Open Custom Budget AI"
        >
          <span>✨ Yatra AI Pro</span>
        </button>
      </div>

      {/* Right Slide-Over Yatra AI Pro Drawer */}
      <aside id="sn-ai-drawer" className={`sn-drawer ${aiOpen ? 'sn-open' : ''}`} aria-label="SafarNama Yatra AI Pro">
        <div className="sn-drawer-header">
          <div>
            <div className="sn-drawer-kicker">✨ CUSTOM BUDGET AI ARCHITECT</div>
            <h3>SafarNama Smart Concierge</h3>
          </div>
          <div className="sn-drawer-header-actions">
            <button type="button" onClick={() => setSettingsOpen((p) => !p)} title="AI Settings">
              ⚙️
            </button>
            <button type="button" onClick={() => setAiOpen(false)} title="Close">
              ✕
            </button>
          </div>
        </div>

        {settingsOpen && (
          <div className="sn-settings-bar">
            <label>
              AI Engine:
              <select
                value={aiConfig.provider}
                onChange={(e) => setAiConfig({ ...aiConfig, provider: e.target.value })}
              >
                <option value="builtin">Built-in Custom Budget AI (No Key)</option>
                <option value="gemini">Google Gemini 2.0 Flash (BYO Key)</option>
                <option value="openai">OpenAI GPT-4o-mini (BYO Key)</option>
              </select>
            </label>
            <input
              type="password"
              placeholder="Optional API key (localStorage only)"
              value={aiConfig.apiKey}
              onChange={(e) => setAiConfig({ ...aiConfig, apiKey: e.target.value })}
            />
            <button type="button" className="sn-btn-primary" onClick={handleSaveConfig}>
              Save
            </button>
          </div>
        )}

        <div className="sn-drawer-messages">
          {messages.map((m) =>
            m.role === 'user' ? (
              <div key={m.id} className="sn-msg sn-msg-user">
                <div className="sn-bubble-user">{m.text}</div>
              </div>
            ) : (
              <div key={m.id} className="sn-msg sn-msg-ai">
                <div className="sn-bubble-ai">
                  {m.headline && <div className="sn-ai-headline">{m.headline}</div>}
                  {m.body && <p className="sn-ai-body">{renderFormattedText(m.body)}</p>}
                  {m.weatherBanner && <div className="sn-weather-strip">⛅ {m.weatherBanner}</div>}
                  {m.bullets && (
                    <ul className="sn-bullets">
                      {m.bullets.map((b, i) => (
                        <li key={i}>{renderFormattedText(b)}</li>
                      ))}
                    </ul>
                  )}
                  {m.plan && (
                    <div className="sn-plan-card">
                      <div className="sn-plan-stats">
                        <div>
                          <span>Duration</span>
                          <strong>
                            {m.plan.duration} Days ({m.plan.travelersCount} pax)
                          </strong>
                        </div>
                        <div>
                          <span>One-Way Distance</span>
                          <strong>
                            {m.plan.routeMetrics?.roadKm ?? '—'} km ({m.plan.routeMetrics?.durationText || '—'})
                          </strong>
                        </div>
                        <div>
                          <span>Fed Budget</span>
                          <strong>₹{m.plan.costBreakdown.total.toLocaleString('en-IN')}</strong>
                        </div>
                        <div>
                          <span>Per Person</span>
                          <strong>
                            ₹
                            {Math.round(m.plan.costBreakdown.total / (m.plan.travelersCount || 2)).toLocaleString(
                              'en-IN'
                            )}
                          </strong>
                        </div>
                      </div>
                      <div className="sn-route-pills">
                        {m.plan.route.map((stop, idx) => (
                          <React.Fragment key={idx}>
                            <span>{stop}</span>
                            {idx < m.plan.route.length - 1 && <i>→</i>}
                          </React.Fragment>
                        ))}
                      </div>
                      <div className="sn-days-list">
                        {m.plan.days.map((d) => (
                          <div key={d.day} className="sn-day-card">
                            <div className="sn-day-head">
                              <span className="sn-day-badge">D{d.day}</span>
                              <strong>{d.title}</strong>
                            </div>
                            <div className="sn-day-grid">
                              <div>
                                <span>🌅 Morning</span>
                                <p>{d.morning}</p>
                              </div>
                              <div>
                                <span>☀️ Afternoon</span>
                                <p>{d.afternoon}</p>
                              </div>
                              <div>
                                <span>🌙 Evening</span>
                                <p>{d.evening}</p>
                              </div>
                            </div>
                            <div className="sn-day-tags">
                              <span>🏡 {d.stay}</span>
                              <span>🎨 {d.artisanHighlight}</span>
                              <span>🍲 {d.foodHighlight}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="sn-plan-actions">
                        <button
                          type="button"
                          className="sn-btn-primary"
                          onClick={() => onBookGeneratedPlan?.(m.plan)}
                        >
                          📅 Book This Plan
                        </button>
                        <button
                          type="button"
                          className="sn-btn-secondary"
                          onClick={() => {
                            onSaveTrip?.({
                              id: `AI-${Date.now()}`,
                              packageTitle: m.plan.title,
                              destination: m.plan.route.slice(1).join(' → '),
                              travelDate: 'Flexible Dates (AI Planned)',
                              returnDate: `${m.plan.duration} Days`,
                              travelers: m.plan.travelersCount || 2,
                              totalPrice: m.plan.costBreakdown.total,
                              status: 'AI CUSTOM ITINERARY SAVED',
                              stayType: m.plan.days[0]?.stay || 'Mountain Homestay',
                              pickupLocation: m.plan.route[0] || 'Origin',
                              contactPerson: 'SafarNama AI Architect',
                              artisanWorkshop: m.plan.days[0]?.artisanHighlight || 'Local Heritage',
                            });
                            navigate('/my-trips');
                            setAiOpen(false);
                          }}
                        >
                          💾 Save to My Trips
                        </button>
                        <button
                          type="button"
                          className="sn-btn-secondary"
                          onClick={() => {
                            if (m.plan._stops?.[0]) {
                              setMapFocus({ item: m.plan._stops[0], autoRoute: true, ts: Date.now() });
                              setAiOpen(false);
                              navigate('/map');
                            }
                          }}
                        >
                          🗺️ Open Route on Map
                        </button>
                      </div>
                    </div>
                  )}
                  {m.chips && (
                    <div className="sn-chips">
                      {m.chips.map((c) => (
                        <button key={c} type="button" className="sn-chip" onClick={() => sendPrompt(c)}>
                          {c}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )
          )}
          {busy && (
            <div className="sn-msg sn-msg-ai">
              <div className="sn-bubble-ai sn-typing">
                <span />
                <span />
                <span /> Calculating exact rupee budget, transport tier, live weather & itinerary...
              </div>
            </div>
          )}
        </div>

        <form
          className="sn-chat-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!chatInput.trim()) return;
            const txt = chatInput;
            setChatInput('');
            sendPrompt(txt);
          }}
        >
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Type anything (e.g. '₹10,000 mein 3 din Kainchi Dham')..."
          />
          <button type="submit" className="sn-send-btn">
            Build Plan ✨
          </button>
        </form>
      </aside>

      {/* Right Slide-Over Geo Radar Drawer */}
      <aside id="sn-geo-drawer" className={`sn-drawer ${geoOpen ? 'sn-open' : ''}`} aria-label="SafarNama Live Geolocation Radar">
        <div className="sn-drawer-header">
          <div>
            <div className="sn-drawer-kicker">📡 LIVE GPS & WEATHER RADAR</div>
            <h3>Current Location & Nearby</h3>
          </div>
          <div className="sn-drawer-header-actions">
            <button type="button" onClick={() => setGeoOpen(false)} title="Close">
              ✕
            </button>
          </div>
        </div>
        <div className="sn-drawer-body">
          <div className="sn-geo-status-card">
            <div className="sn-geo-status-top">
              <div>
                <div className="sn-geo-kicker">
                  {geo.mode === 'gps'
                    ? geo.watching
                      ? '● LIVE TRACKING ACTIVE'
                      : '● BROWSER GPS LOCKED'
                    : geo.mode === 'ip'
                    ? '● APPROX NETWORK LOCATION'
                    : geo.mode === 'preset'
                    ? '● CITY ORIGIN SELECTED'
                    : '○ LOCATION NOT SET'}
                </div>
                <div className="sn-geo-title">{geo.label}</div>
                {geo.lat != null ? (
                  <div className="sn-geo-coords">
                    Lat: {geo.lat.toFixed(4)} • Lng: {geo.lng.toFixed(4)}
                    {geo.accuracy ? ` • ±${geo.accuracy}m` : ''}
                  </div>
                ) : (
                  <div className="sn-geo-coords">
                    Detect GPS or pick a starting city to unlock distances & local weather everywhere.
                  </div>
                )}
              </div>
              {geo.localWeather?.temp != null && (
                <div className="sn-geo-weather-pill">
                  <span>{geo.localWeather.temp}°C</span>
                  <small>{geo.localWeather.desc}</small>
                </div>
              )}
            </div>
            {geo.error && <div className="sn-geo-err">{geo.error}</div>}
            <div className="sn-geo-btn-row">
              <button
                type="button"
                className="sn-btn-primary"
                onClick={() => detectGPS({ watch: false, fallbackToIp: true })}
              >
                📍 {geo.loading ? 'Detecting...' : 'Detect My Live GPS'}
              </button>
              <button
                type="button"
                className={`sn-btn-secondary ${geo.watching ? 'sn-active-watch' : ''}`}
                onClick={() => (geo.watching ? stopWatch() : detectGPS({ watch: true, fallbackToIp: true }))}
              >
                {geo.watching ? '⏹ Stop Live Track' : '📡 Live Track'}
              </button>
              {geo.lat != null && (
                <button
                  type="button"
                  className="sn-btn-secondary"
                  onClick={() => {
                    setGeoOpen(false);
                    navigate('/weather');
                  }}
                >
                  ⛅ Local Weather
                </button>
              )}
            </div>
            <div className="sn-geo-presets">
              <span>Quick Origin:</span>
              {presets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="sn-preset-pill"
                  onClick={() => setPresetLocation(p.id)}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          <div className="sn-geo-tabs">
            {Object.entries(tabPools).map(([key, info]) => (
              <button
                key={key}
                type="button"
                className={nearbyTab === key ? 'sn-tab-active' : ''}
                onClick={() => setNearbyTab(key)}
              >
                {info.label}
              </button>
            ))}
          </div>

          <div className="sn-geo-ranked">
            {rankedNearby.map(({ item, dist }) => {
              const title = item.title || item.name;
              const sub = item.region || item.locationName || item.location || 'Uttarakhand';
              return (
                <div key={item.id || title} className="sn-geo-item">
                  <div className="sn-geo-item-info">
                    <strong>{title}</strong>
                    <span>{sub}</span>
                    <em className="sn-dist-tag">
                      {dist ? `📍 ${dist.roadKm} km • ${dist.etaText}` : 'Enable GPS for km'}
                    </em>
                  </div>
                  <div className="sn-geo-item-actions">
                    <button
                      type="button"
                      onClick={() => {
                        setMapFocus({ item, autoRoute: true, ts: Date.now() });
                        setGeoOpen(false);
                        navigate('/map');
                      }}
                    >
                      🗺️ Route
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setGeoOpen(false);
                        setAiOpen(true);
                        sendPrompt(`₹12,000 mein 3 din ${title} ka custom plan banao`);
                      }}
                    >
                      ✨ AI
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </aside>
    </>
  );
}
