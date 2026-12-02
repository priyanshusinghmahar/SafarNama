import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useGeo } from '../context/GeoContext';
import { EXTRA_ORIGIN_CITIES } from '../utils/geoUtils';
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

export default function AiPlannerPage({ onBookGeneratedPlan, onSaveTrip }) {
  const navigate = useNavigate();
  const { geo, detectGPS, setMapFocus } = useGeo();

  const [budget, setBudget] = useState(10000);
  const [days, setDays] = useState(3);
  const [travelers, setTravelers] = useState(2);
  const [origin, setOrigin] = useState('');
  const [transport, setTransport] = useState('auto');
  const [places, setPlaces] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [aiConfig, setAiConfig] = useState(loadAiConfig);
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      headline: 'Namaste! Feed ANY Budget, Days, Origin & Places ✨',
      body:
        'Main koi fixed/canned package nahi dunga — **jo aap input karoge (₹5,000 ho ya ₹50,000, koi bhi city ya jagah)**, usi budget ke hisaab se exact travel mode, stay tier, food cap aur feasibility plan calculate karke bataunga ki **itne rupaye mein kya-kya aur kaise ban sakta hai**.',
      chips: [
        '₹8,000 mein 3 din Delhi se Rishikesh aur Tehri ka plan batao',
        '₹12,000 mein 3 din Haldwani se Kainchi Dham aur Mukteshwar',
        'Mere paas ₹6,000 hain, 2 din mere GPS ke paas kya ghoom sakta hu?',
        '₹35,000 mein 4 din family trip Auli snowfall',
      ],
    },
  ]);

  const runAi = async (promptText, overrides = {}) => {
    const clean = (promptText || '').trim();
    if (!clean || busy) return;
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: clean }]);
    setBusy(true);
    try {
      const reply = await generateCustomAiResponse(clean, {
        overrides,
        userGeo: geo.lat != null ? geo : null,
        aiConfig,
      });
      setMessages((prev) => [...prev, reply]);
    } finally {
      setBusy(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const summaryPrompt = `₹${Number(budget).toLocaleString('en-IN')} budget mein ${days} din ke liye ${travelers} log (${
      origin || geo.label || 'Current Location'
    } se, ${transport} travel)${places.trim() ? `: ${places.trim()}` : ' — best custom options aur feasibility batao'}`;
    runAi(summaryPrompt, { budget, days, travelers, origin, transport, places });
  };

  return (
    <div className="pt-8 pb-16 bg-[#090E1A] min-h-screen text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-5 flex items-center gap-2 text-xs text-slate-400">
        <Link to="/" className="hover:text-amber-400 transition">
          Home
        </Link>
        <span>/</span>
        <span className="text-amber-300 font-semibold">Custom Budget AI Trip Architect</span>
      </div>

      <section className="sn-studio-wrap">
        <div className="sn-studio-head">
          <div>
            <div className="sn-studio-badge">✨ SAFARNAMA CUSTOM BUDGET AI ARCHITECT</div>
            <h2>Feed Your Exact Budget, Days, Origin & Any Place</h2>
            <p>
              No fixed pre-made templates. Enter any ₹ amount, travelers, starting city (or Live GPS), and
              places — the AI calculates exact travel, stay & meal feasibility for your budget.
            </p>
          </div>
          <div className="sn-studio-controls">
            <button
              type="button"
              className="sn-btn-secondary"
              onClick={() => detectGPS({ fallbackToIp: true })}
            >
              📍 {geo.lat != null ? geo.label : 'Use Live GPS'}
            </button>
            <button
              type="button"
              className="sn-btn-secondary"
              onClick={() => setSettingsOpen((p) => !p)}
            >
              ⚙️ AI Model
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
              placeholder="Optional API key (stored only in your browser)"
              value={aiConfig.apiKey}
              onChange={(e) => setAiConfig({ ...aiConfig, apiKey: e.target.value })}
            />
            <button
              type="button"
              className="sn-btn-primary"
              onClick={() => {
                saveAiConfig(aiConfig);
                setSettingsOpen(false);
              }}
            >
              Save
            </button>
          </div>
        )}

        <form id="sn-custom-planner-form" className="sn-custom-form" onSubmit={handleFormSubmit}>
          <div className="sn-custom-grid">
            <label>
              <span>Total Budget (₹ INR)</span>
              <input
                id="sn-cf-budget"
                type="number"
                min={1500}
                max={500000}
                step={500}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value) || 0)}
              />
            </label>
            <label>
              <span>Duration (Days)</span>
              <input
                id="sn-cf-days"
                type="number"
                min={1}
                max={14}
                value={days}
                onChange={(e) => setDays(Math.max(1, Math.min(14, Number(e.target.value) || 1)))}
              />
            </label>
            <label>
              <span>Travelers</span>
              <input
                id="sn-cf-travelers"
                type="number"
                min={1}
                max={15}
                value={travelers}
                onChange={(e) => setTravelers(Math.max(1, Number(e.target.value) || 1))}
              />
            </label>
            <label>
              <span>Starting From</span>
              <select
                id="sn-cf-origin"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
              >
                <option value="">
                  {geo.lat != null ? `📍 Live (${geo.label})` : '📍 Live GPS / Auto'}
                </option>
                {EXTRA_ORIGIN_CITIES.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Transport Mode</span>
              <select
                id="sn-cf-transport"
                value={transport}
                onChange={(e) => setTransport(e.target.value)}
              >
                <option value="auto">Smart Auto (Fit Budget)</option>
                <option value="bus">Bus / Train / Shared</option>
                <option value="bike">Rented Bike / Scooty</option>
                <option value="cab">Private Cab / SUV</option>
              </select>
            </label>
          </div>
          <div className="sn-custom-row2">
            <input
              id="sn-cf-places"
              type="text"
              value={places}
              onChange={(e) => setPlaces(e.target.value)}
              placeholder="Feed ANY places or mood (e.g. 'Kainchi Dham & Mukteshwar', 'Chakrata waterfalls', 'Auli snowfall', 'peaceful lakes')..."
            />
            <button type="submit" className="sn-btn-primary">
              ✨ Calculate My Custom Plan
            </button>
          </div>
          <div className="sn-budget-presets">
            <span>Quick ₹ Budgets:</span>
            {[5000, 8000, 12000, 18000, 30000, 60000].map((amt) => (
              <button
                key={amt}
                type="button"
                className="sn-chip"
                onClick={() => setBudget(amt)}
              >
                ₹{amt.toLocaleString('en-IN')}
              </button>
            ))}
          </div>
        </form>

        <div id="sn-ai-studio-messages" className="sn-studio-messages">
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
                        <button key={c} type="button" className="sn-chip" onClick={() => runAi(c)}>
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
            runAi(txt);
          }}
        >
          <input
            id="sn-studio-input"
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Type anything (e.g. '₹10,000 mein 3 din Kainchi Dham aur Mukteshwar')..."
          />
          <button type="submit" className="sn-send-btn">
            Build Plan ✨
          </button>
        </form>
      </section>
    </div>
  );
}
