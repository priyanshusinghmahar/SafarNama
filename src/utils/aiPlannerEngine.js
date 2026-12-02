import {
  EXTRA_ORIGIN_CITIES,
  estimateMountainTravel,
  fetchPointWeather,
  haversineKm,
} from './geoUtils';

const STORAGE_AI_CFG_KEY = 'safarnama_ai_cfg_v1';

export const EXTENDED_PLACES = [
  { id: 'rishikesh', name: 'Rishikesh', region: 'Garhwal', lat: 30.0869, lng: 78.2676, alt: '372m', category: 'Spiritual & Adventure', tags: ['spiritual', 'rafting', 'yoga', 'ganga', 'aarti', 'budget', 'family', 'friends', 'weekend'], highlights: ['Triveni Ghat Maha Aarti', 'Laxman/Ram Jhula & Beatles Ashram', 'Shivpuri Rafting & Neer Garh Waterfall'], food: 'Chotiwala Sattvic Thali & Ganga Riverside Cafes', artisan: 'Rudraksha & River Clay Pottery' },
  { id: 'haridwar', name: 'Haridwar', region: 'Garhwal', lat: 29.9457, lng: 78.1642, alt: '314m', category: 'Spiritual & Heritage', tags: ['spiritual', 'temple', 'aarti', 'ganga', 'elders', 'family', 'budget', 'weekend'], highlights: ['Har Ki Pauri Evening Ganga Aarti', 'Mansa Devi & Chandi Devi Ropeway', 'Bara Bazaar Heritage Walk'], food: 'Mohan Ji Puri Wale & Mathura Ki Lassi', artisan: 'Brass Temple Bells & Copper Diyas' },
  { id: 'mussoorie', name: 'Mussoorie & Landour', region: 'Garhwal', lat: 30.4598, lng: 78.0644, alt: '2,005m', category: 'Hill Station', tags: ['lake', 'scenic', 'family', 'couple', 'elders', 'snow', 'weekend', 'cafe'], highlights: ['Lal Tibba & Landour Bakehouse Walk', 'Camel Back Road & Gun Hill', 'Kempty Falls & George Everest'], food: 'Landour Bakehouse & Pahadi Bun Omelette', artisan: 'Garhwal Pine Crafts & Woollens' },
  { id: 'dhanaulti', name: 'Dhanaulti & Kanatal', region: 'Garhwal', lat: 30.4055, lng: 78.2456, alt: '2,286m', category: 'Snow & Forest', tags: ['snow', 'peace', 'offbeat', 'camp', 'couple', 'friends', 'weekend'], highlights: ['Eco Park Deodar Forest', 'Surkanda Devi Ropeway Temple', 'Tehri Ridge Camp & Starry Skies'], food: 'Wood-fired Pahadi Rajma Chawal', artisan: 'Deodar Wood Carvings' },
  { id: 'tehri', name: 'Tehri Lake & New Tehri', region: 'Garhwal', lat: 30.3794, lng: 78.48, alt: '1,750m', category: 'Lake & Water Sports', tags: ['lake', 'adventure', 'friends', 'couple', 'water', 'weekend'], highlights: ['Jet Skiing & Floating Huts on Tehri Lake', 'Dobra Chanti Suspension Bridge', 'Sunset Views over Emerald Reservoir'], food: 'Local Garhwali Aloo Ke Gutke & Chai', artisan: 'Ringal Bamboo Baskets' },
  { id: 'chakrata', name: 'Chakrata & Tiger Falls', region: 'Garhwal', lat: 30.7016, lng: 77.8696, alt: '2,118m', category: 'Offbeat & Waterfalls', tags: ['offbeat', 'waterfall', 'trek', 'snow', 'friends', 'bike', 'peace'], highlights: ['Tiger Falls (312 ft Waterfall)', 'Budher Caves & Moila Top Meadow', 'Chilmiri Neck Sunset Point'], food: 'Jaunsari Traditional Sidku & Dal', artisan: 'Jaunsari Handwoven Wool' },
  { id: 'lansdowne', name: 'Lansdowne', region: 'Garhwal', lat: 29.8377, lng: 78.6871, alt: '1,780m', category: 'Peaceful Hill Town', tags: ['peace', 'family', 'elders', 'couple', 'budget', 'weekend', 'offbeat'], highlights: ['Tip-in-Top Himalayan Viewpoint', 'Bhulla Tal Lake & War Memorial', 'Tarkeshwar Mahadev Cedar Temple'], food: 'Garhwali Kandalee Ka Saag & Mandua Roti', artisan: 'Garhwal Regimental Crafts' },
  { id: 'chopta', name: 'Chopta, Tungnath & Chandrashila', region: 'Garhwal', lat: 30.4856, lng: 79.1764, alt: '2,680m', category: 'Treks & Snow', tags: ['trek', 'snow', 'spiritual', 'camp', 'friends', 'adventure', 'shiva'], highlights: ['Tungnath Highest Shiva Temple (3,680m)', 'Chandrashila 360° Summit Sunrise', 'Deoriatal Reflection Lake'], food: 'Hot Pahadi Maggi, Chainsoo & Ginger Tea', artisan: 'Guptkashi Ringal Bamboo Crafts' },
  { id: 'auli', name: 'Auli & Joshimath', region: 'Garhwal', lat: 30.5293, lng: 79.5694, alt: '2,800m', category: 'Snow & Skiing', tags: ['snow', 'ski', 'adventure', 'couple', 'friends', 'winter'], highlights: ['Auli Cable Car Ropeway', 'Gorson Bugyal Snow Trail', 'Nanda Devi Peak Panorama & Artificial Lake'], food: 'Bhotia Thukpa & Garhwali Khichdi', artisan: 'Joshimath Bhotia Woolen Carpets' },
  { id: 'kedarnath', name: 'Kedarnath Dham & Ukhimath', region: 'Garhwal', lat: 30.7352, lng: 79.0669, alt: '3,584m', category: 'Jyotirlinga & Chardham', tags: ['spiritual', 'temple', 'shiva', 'chardham', 'trek', 'jyotirlinga'], highlights: ['Kedarnath Jyotirlinga (Ukhimath Winter Seat Nov-Apr)', 'Bhairavnath Viewpoint & Bheem Shila', 'Gaurikund Hot Springs & Triyuginarayan'], food: 'Satvik Pahadi Khichdi & Prasad', artisan: 'Rudraprayag Brass & Rudraksha' },
  { id: 'badrinath', name: 'Badrinath & Mana Village', region: 'Garhwal', lat: 30.7433, lng: 79.4938, alt: '3,300m', category: 'Chardham & Heritage', tags: ['spiritual', 'temple', 'chardham', 'heritage'], highlights: ['Badrinath Shrine & Tapt Kund', 'Mana First Indian Village & Vyas Gufa', 'Vasudhara Waterfall & Bhim Pul'], food: 'Satvik Temple Thali & Herbal Tea', artisan: 'Mana Village Bhotia Woolens' },
  { id: 'valleyofflowers', name: 'Valley of Flowers & Hemkund', region: 'Garhwal', lat: 30.728, lng: 79.6053, alt: '3,658m', category: 'UNESCO Trek', tags: ['trek', 'nature', 'flowers', 'spiritual'], highlights: ['UNESCO Alpine Wildflowers (Jul-Sep)', 'Hemkund Sahib Gurudwara', 'Ghangaria Pushpawati River Trail'], food: 'Langar Prasad & Hot Mountain Meals', artisan: 'Chamoli Pine-Needle Crafts' },
  { id: 'harsil', name: 'Harsil & Gangotri Valley', region: 'Garhwal', lat: 31.0383, lng: 78.7377, alt: '2,620m', category: 'Apple Valley & Dham', tags: ['offbeat', 'snow', 'spiritual', 'peace', 'apple'], highlights: ['Bhagirathi Pine Valley & Wooden Bridge', 'Gartang Gali Skywalk', 'Mukhba Winter Gangotri & Dharali'], food: 'Harsil Organic Rajma & Apple Cider', artisan: 'Jadung Tribal Wool Weaving' },
  { id: 'nainital', name: 'Nainital & Bhimtal', region: 'Kumaon', lat: 29.3803, lng: 79.4636, alt: '2,084m', category: 'Lakes & Hill Station', tags: ['lake', 'family', 'elders', 'couple', 'weekend', 'shopping', 'snow'], highlights: ['Naini Lake Boating & Naina Devi Temple', 'Snow View Ropeway & Tiffin Top', 'Bhimtal & Sattal Kayaking'], food: 'Sakley’s Bakery, Tibetan Momos & Bal Mithai', artisan: 'Nainital Scented Candles & Aipan' },
  { id: 'kainchi', name: 'Kainchi Dham & Bhowali', region: 'Kumaon', lat: 29.4237, lng: 79.5125, alt: '1,400m', category: 'Sacred Ashram', tags: ['spiritual', 'temple', 'peace', 'family', 'elders', 'weekend', 'budget'], highlights: ['Neem Karoli Baba Ashram Darshan', 'Kosi Stream Meditation & Hanuman Chalisa', 'Bhowali Fruit & Tea Market'], food: 'Kumaoni Rasoi & Fresh Pahadi Fruits', artisan: 'Bhowali Herbal Honey & Preserves' },
  { id: 'mukteshwar', name: 'Mukteshwar & Pangot', region: 'Kumaon', lat: 29.4722, lng: 79.6479, alt: '2,286m', category: 'Orchards & Himalayas', tags: ['peace', 'snow', 'offbeat', 'couple', 'family', 'adventure'], highlights: ['Chauli Ki Jali Cliff & Mukteshwar Dham', '180° Trishul & Nanda Devi Views', 'Apple & Peach Orchard Trails'], food: 'Choco-Mint Cafes & Kumaoni Bhatt Churkani', artisan: 'Kumaoni Aipan & Orchard Jams' },
  { id: 'almora', name: 'Almora, Kasar Devi & Binsar', region: 'Kumaon', lat: 29.5971, lng: 79.6591, alt: '1,638m', category: 'Culture & Heritage', tags: ['culture', 'artisan', 'food', 'peace', 'spiritual', 'offbeat', 'family'], highlights: ['Kasar Devi Geomagnetic Ridge', '500-yr Paltan Bazar & Tamta Mohalla', 'Binsar Wildlife Sanctuary Zero Point'], food: 'Kheem Singh Bal Mithai & Singodi', artisan: 'Meenakshi Joshi Aipan & Tamta Copper' },
  { id: 'jageshwar', name: 'Jageshwar Dham & Katarmal', region: 'Kumaon', lat: 29.6383, lng: 79.8528, alt: '1,870m', category: 'Ancient Stone Shrines', tags: ['temple', 'spiritual', 'heritage', 'peace', 'elders'], highlights: ['124 Ancient Deodar Stone Temples', 'Vriddha Jageshwar Ridge Sunset', '9th-Century Katarmal Sun Temple'], food: 'Jataganga Riverside Pahadi Thali', artisan: 'Cedar Incense & Temple Woodwork' },
  { id: 'kausani', name: 'Kausani & Baijnath', region: 'Kumaon', lat: 29.8543, lng: 79.5967, alt: '1,890m', category: 'Tea Gardens & Views', tags: ['peace', 'family', 'elders', 'couple', 'scenic'], highlights: ['300-km Panchachuli & Trishul Sunrise', 'Anasakti Ashram & Girias Tea Estate', '12th-Century Baijnath Lake Temples'], food: 'Organic Kausani Tea & Kumaoni Raita', artisan: 'Kausani Shawl Emporium' },
  { id: 'ranikhet', name: 'Ranikhet', region: 'Kumaon', lat: 29.6434, lng: 79.4322, alt: '1,869m', category: 'Pine Cantonment', tags: ['peace', 'family', 'elders', 'scenic'], highlights: ['Jhula Devi Temple & Chaubatia Orchards', 'Upat Kalika Golf Course', 'Majkhali Himalayan Viewpoint'], food: 'Bhatt Ki Churkani & Fresh Apple Juice', artisan: 'Kumaon Regimental Tweed & Wool' },
  { id: 'munsiyari', name: 'Munsiyari & Panchachuli', region: 'Kumaon', lat: 30.0674, lng: 80.2372, alt: '2,200m', category: 'High Alpine & Crafts', tags: ['snow', 'trek', 'culture', 'offbeat', 'artisan'], highlights: ['Panchachuli 5 Peaks Sunrise', 'Khaliya Top Snow Trek', '126m Birthi Falls & Bhotia Tribal Looms'], food: 'Pahadi Rajma, Chutneys & Buckwheat Roti', artisan: 'Bhotia Sheep-Wool Thulma Blankets' },
  { id: 'corbett', name: 'Jim Corbett & Ramnagar', region: 'Kumaon', lat: 29.53, lng: 78.7747, alt: '400m', category: 'Wildlife & Tiger Safari', tags: ['wildlife', 'safari', 'tiger', 'family', 'friends', 'weekend'], highlights: ['Dhikala / Bijrani Open Jeep Safari', 'Garjiya Devi River Shrine', 'Corbett Waterfall & Kosi River Trail'], food: 'Kumaoni Bamboo-Shoots & Riverside Grill', artisan: 'Ramnagar Bamboo & Sal Craft' },
];

const GENERIC_PLACE_TOKENS = new Set([
  'dham', 'lake', 'valley', 'village', 'park', 'national', 'garhwal', 'kumaon',
  'temple', 'city', 'hills', 'ridge', 'falls', 'ghat', 'snow', 'first', 'indian',
]);

export function loadAiConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_AI_CFG_KEY);
    return raw ? { provider: 'builtin', apiKey: '', ...JSON.parse(raw) } : { provider: 'builtin', apiKey: '' };
  } catch {
    return { provider: 'builtin', apiKey: '' };
  }
}

export function saveAiConfig(cfg) {
  try {
    localStorage.setItem(STORAGE_AI_CFG_KEY, JSON.stringify(cfg));
  } catch {
    // Ignore storage quota issues
  }
}

function resolveOrigin(originText, userGeo) {
  const clean = (originText || '').trim().toLowerCase();
  if (clean && clean !== 'gps' && clean !== 'my location' && clean !== 'current location') {
    const city = EXTRA_ORIGIN_CITIES.find(
      (c) => clean.includes(c.name.toLowerCase()) || clean.includes(c.id)
    );
    if (city) return { name: city.label, lat: city.lat, lng: city.lng, isUserGps: false };
  }
  if (userGeo?.lat != null && userGeo?.lng != null) {
    return { name: userGeo.label, lat: userGeo.lat, lng: userGeo.lng, isUserGps: true };
  }
  return { name: 'Delhi / Rishikesh Corridor', lat: 29.9457, lng: 78.1642, isUserGps: false };
}

function parseQuery(rawText, overrides = {}) {
  const text = (rawText || '').trim();
  const lower = text.toLowerCase();
  const isHinglish =
    /\b(banao|batao|chahiye|paas|mere|kaha|kahan|kitna|kitne|sasta|din|baraf|mandir|garmi|thandi|ka|ke|ki|aur|ya|karo|dikhao|mera|hum|log|jaana|jana|rupaye|hazaar|hazar|mein|me|se|ho|sakta|kaise|ghoome|ghumne)\b/.test(
      lower
    );

  let budget = overrides.budget ? Number(overrides.budget) : null;
  if (!budget) {
    const hazaarMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:hazaar|hazar|k)\b/);
    const lakhMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lac|l)\b/);
    const numMatch = lower.match(/(?:₹|rs\.?|inr|budget|under|mein|me)?\s*(\d{1,3}(?:,\d{3})+|\d{4,6})\b/);
    if (lakhMatch) budget = Math.round(parseFloat(lakhMatch[1]) * 100000);
    else if (hazaarMatch) budget = Math.round(parseFloat(hazaarMatch[1]) * 1000);
    else if (numMatch) {
      const val = parseInt(numMatch[1].replace(/,/g, ''), 10);
      if (val >= 1000) budget = val;
    }
  }
  if (!budget) {
    if (/\b(cheap|sasta|backpack|low budget)\b/.test(lower)) budget = 7000;
    else if (/\b(luxury|premium|resort|honeymoon|royal)\b/.test(lower)) budget = 55000;
    else budget = 15000;
  }

  let days = overrides.days ? Number(overrides.days) : null;
  if (!days) {
    const dayMatch = lower.match(/\b(\d{1,2})\s*(?:days?|day|din|d|nights?)\b/);
    const weekMatch = lower.match(/\b(\d)\s*week/);
    if (dayMatch) days = Math.min(14, Math.max(1, parseInt(dayMatch[1], 10)));
    else if (weekMatch) days = Math.min(14, parseInt(weekMatch[1], 10) * 7);
    else if (/\b(weekend|2 days)\b/.test(lower)) days = 2;
    else days = budget <= 6000 ? 2 : budget <= 15000 ? 3 : budget <= 30000 ? 4 : 5;
  }

  let travelers = overrides.travelers ? Number(overrides.travelers) : null;
  if (!travelers) {
    const pplMatch = lower.match(/\b(\d{1,2})\s*(?:people|persons|log|friends|members|adults|travelers?)\b/);
    if (pplMatch) travelers = Math.min(12, Math.max(1, parseInt(pplMatch[1], 10)));
    else if (/\b(solo|alone|akela|akele)\b/.test(lower)) travelers = 1;
    else if (/\b(family|parents|elders|parivar|friends|gang|dost)\b/.test(lower)) travelers = 4;
    else travelers = 2;
  }

  let transportPref = overrides.transport || 'auto';
  if (/\b(bus|train|roadways|volvo|public|shared)\b/.test(lower)) transportPref = 'bus';
  else if (/\b(bike|scooty|scooter|motorcycle|rider)\b/.test(lower)) transportPref = 'bike';
  else if (/\b(cab|taxi|car|suv|innova|private)\b/.test(lower)) transportPref = 'cab';

  let originText = overrides.origin || '';
  if (!originText) {
    for (const c of EXTRA_ORIGIN_CITIES) {
      if (lower.includes(`${c.name.toLowerCase()} se`) || lower.includes(`from ${c.name.toLowerCase()}`)) {
        originText = c.name;
        break;
      }
    }
  }

  const customPlacesText = `${text} ${overrides.places || ''}`.toLowerCase();
  const matchedPlaces = [];
  for (const pl of EXTENDED_PLACES) {
    const tokens = pl.name
      .toLowerCase()
      .split(/[&,/\s]+/)
      .filter((t) => t.length > 3 && !GENERIC_PLACE_TOKENS.has(t));
    if (customPlacesText.includes(pl.id) || tokens.some((tk) => customPlacesText.includes(tk))) {
      if (originText && originText.toLowerCase() === pl.name.toLowerCase()) continue;
      matchedPlaces.push(pl);
    }
  }

  const themes = [];
  if (/\b(snow|baraf|ski|winter|ice)\b/.test(customPlacesText)) themes.push('snow');
  if (/\b(trek|hike|camp|adventure|rafting|waterfall)\b/.test(customPlacesText)) themes.push('trek');
  if (/\b(temple|mandir|dham|spiritual|aarti|shiva|darshan|ashram|yoga|peace)\b/.test(customPlacesText))
    themes.push('spiritual');
  if (/\b(lake|boating|hill|scenic|family|elders|chill|relax)\b/.test(customPlacesText)) themes.push('lake');
  if (/\b(offbeat|quiet|village|culture|aipan|artisan|food|cafe)\b/.test(customPlacesText)) themes.push('offbeat');
  if (/\b(tiger|safari|wildlife|forest|jungle)\b/.test(customPlacesText)) themes.push('wildlife');

  return {
    text,
    isHinglish,
    budget,
    days,
    travelers,
    transportPref,
    originText,
    matchedPlaces,
    themes,
    wantsGps: /\b(near me|nearest|closest|around me|my gps|my location|mere paas|paas me|paas mein)\b/.test(lower),
    prefersEldersSafe: /\b(parents|elders|senior|old|no trek)\b/.test(customPlacesText),
    customFreePlace: !matchedPlaces.length && overrides.places ? overrides.places.trim() : null,
  };
}

function orderRouteByNearest(startLat, startLng, stops) {
  const remaining = [...stops];
  const ordered = [];
  let curLat = startLat;
  let curLng = startLng;
  while (remaining.length > 0) {
    let bestIdx = 0;
    let bestKm = Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const d = haversineKm(curLat, curLng, remaining[i].lat, remaining[i].lng);
      if (d < bestKm) {
        bestKm = d;
        bestIdx = i;
      }
    }
    const next = remaining.splice(bestIdx, 1)[0];
    ordered.push(next);
    curLat = next.lat;
    curLng = next.lng;
  }
  return ordered;
}

function evaluateBudgetEconomics(budget, days, travelers, roundTripKm, transportPref) {
  const nights = Math.max(1, days - 1);
  const ppPerDay = Math.round(budget / Math.max(1, travelers) / Math.max(1, days));

  let mode = transportPref;
  if (mode === 'auto') {
    if (ppPerDay <= 2200) mode = 'bus';
    else if (ppPerDay <= 4200 && travelers <= 2) mode = 'bike';
    else if (ppPerDay <= 5000) mode = 'shared';
    else mode = 'cab';
  }

  let transportCost;
  let transportLabel;
  if (mode === 'bus') {
    transportCost = Math.round(travelers * Math.max(600, roundTripKm * 2.2) + nights * 250 * travelers);
    transportLabel = 'UTC Bus / Overnight Train + Local Shared Auto/Jeep';
  } else if (mode === 'bike') {
    const bikesNeeded = Math.ceil(travelers / 2);
    transportCost = Math.round(bikesNeeded * (days * 850 + roundTripKm * 3.5));
    transportLabel = `Rented Bike/Scooty (${bikesNeeded} two-wheeler) + Fuel`;
  } else if (mode === 'shared') {
    transportCost = Math.round(travelers * Math.max(1100, roundTripKm * 3.8));
    transportLabel = 'AC Train / Volvo + Shared Mountain Sumo/Taxi';
  } else {
    const cabsNeeded = Math.ceil(travelers / 4);
    transportCost = Math.round(cabsNeeded * Math.max(3200 * days, roundTripKm * 15 + days * 500));
    transportLabel = `Private Hill Cab / Sedan-SUV (${cabsNeeded} vehicle)`;
  }

  const roomsNeeded = Math.max(1, Math.ceil(travelers / 2));
  let stayPerNight;
  let stayTier;
  if (ppPerDay <= 1800) {
    stayPerNight = 750;
    stayTier = 'Backpacker Hostel / Ashram / Village Homestay';
  } else if (ppPerDay <= 3500) {
    stayPerNight = 1600;
    stayTier = 'Clean Mountain Homestay / Guesthouse';
  } else if (ppPerDay <= 6500) {
    stayPerNight = 3200;
    stayTier = 'Scenic Boutique Cottage / Heritage Stay';
  } else {
    stayPerNight = 6000;
    stayTier = 'Premium Himalayan Resort / Retreat';
  }

  const idealStayCost = roomsNeeded * nights * stayPerNight;
  const idealFoodCost = travelers * days * (ppPerDay <= 1800 ? 380 : ppPerDay <= 4000 ? 650 : 1100);
  const idealActivityCost = travelers * (ppPerDay <= 1800 ? 350 : ppPerDay <= 4000 ? 950 : 2200);
  const rawMinimumNeeded = Math.round(
    travelers * Math.max(500, roundTripKm * 2) + roomsNeeded * nights * 650 + travelers * days * 350
  );
  const isTight = budget < rawMinimumNeeded;
  const recommendedMaxDays = Math.max(
    1,
    Math.min(
      days,
      Math.floor(
        Math.max(1, budget - travelers * Math.max(500, roundTripKm * 2)) /
          Math.max(1, roomsNeeded * 700 + travelers * 400)
      ) + 1
    )
  );

  const rawSum = transportCost + idealStayCost + idealFoodCost + idealActivityCost;
  const factor = rawSum > 0 ? Math.min(1.05, (budget * 0.92) / rawSum) : 1;

  const stay = Math.round((idealStayCost * factor) / 50) * 50;
  const transport = Math.round((transportCost * factor) / 50) * 50;
  const food = Math.round((idealFoodCost * factor) / 50) * 50;
  const activities = Math.round((idealActivityCost * factor) / 50) * 50;
  const buffer = Math.max(0, budget - (stay + transport + food + activities));

  return {
    ppPerDay,
    mode,
    transportLabel,
    stayTier,
    roomsNeeded,
    nights,
    rawMinimumNeeded,
    isTight,
    recommendedMaxDays,
    breakdown: {
      stay,
      transport,
      food,
      artisans: Math.round(activities * 0.55),
      permits: Math.round(activities * 0.45),
      savings: buffer,
      total: budget,
    },
  };
}

function selectCustomCircuit(parsed, origin) {
  if (parsed.customFreePlace) {
    return [
      {
        id: 'custom-spot',
        name: parsed.customFreePlace,
        region: 'Custom Route',
        lat: origin.lat + 0.45,
        lng: origin.lng + 0.35,
        alt: 'Mountain Elevation',
        highlights: [
          `Main Market & Heritage Walk in ${parsed.customFreePlace}`,
          `Sunrise Viewpoint & Nature Trail near ${parsed.customFreePlace}`,
          'Local Temples, Cafes & Artisan Stops',
        ],
        food: `Authentic local specialties & dhabas in ${parsed.customFreePlace}`,
        artisan: 'Local Village Handicrafts & Souvenirs',
      },
    ];
  }

  if (parsed.matchedPlaces.length > 0) {
    const maxStops = Math.min(parsed.matchedPlaces.length, Math.max(1, Math.min(4, parsed.days)));
    return orderRouteByNearest(origin.lat, origin.lng, parsed.matchedPlaces.slice(0, maxStops));
  }

  const ppPerDay = parsed.budget / parsed.travelers / parsed.days;
  const scored = EXTENDED_PLACES.map((pl) => {
    const straight = haversineKm(origin.lat, origin.lng, pl.lat, pl.lng) || 120;
    const roadKm = straight * 1.32;
    let score = 50;
    if (ppPerDay <= 2000 || parsed.days <= 2) score += Math.max(-40, 65 - roadKm * 0.22);
    else score += Math.max(-20, 30 - roadKm * 0.06);
    if (parsed.wantsGps) score += Math.max(0, 80 - roadKm * 0.25);
    for (const th of parsed.themes) {
      if (pl.tags.includes(th)) score += 45;
    }
    if (parsed.prefersEldersSafe && (pl.id === 'kedarnath' || pl.id === 'valleyofflowers')) score -= 60;
    if (parsed.prefersEldersSafe && pl.tags.includes('elders')) score += 35;
    const month = new Date().getMonth();
    if ((month >= 10 || month <= 2) && pl.id === 'valleyofflowers') score -= 60;
    if ((month >= 10 || month <= 2) && pl.tags.includes('snow')) score += 20;
    return { pl, score };
  }).sort((a, b) => b.score - a.score);

  const stopCount = parsed.days <= 2 ? 1 : parsed.days <= 4 ? 2 : 3;
  const primary = scored[0].pl;
  const picked = [primary];
  if (stopCount > 1) {
    const neighbors = EXTENDED_PLACES.filter((x) => x.id !== primary.id)
      .map((x) => ({
        pl: x,
        distToPrimary: haversineKm(primary.lat, primary.lng, x.lat, x.lng) || 999,
        themeBoost: parsed.themes.filter((th) => x.tags.includes(th)).length * 25,
      }))
      .sort((a, b) => a.distToPrimary - b.distToPrimary - (b.themeBoost - a.themeBoost));
    for (let i = 0; i < stopCount - 1 && i < neighbors.length; i++) {
      picked.push(neighbors[i].pl);
    }
  }
  return orderRouteByNearest(origin.lat, origin.lng, picked);
}

function buildCustomDays(days, stops, origin, econ, weathers) {
  const list = [];
  for (let d = 1; d <= days; d++) {
    const stopIdx = Math.min(stops.length - 1, Math.floor(((d - 1) * stops.length) / days));
    const stop = stops[stopIdx];
    const w = weathers[stopIdx];
    const wText = w && w.temp != null ? ` (${w.temp}°C • ${w.desc})` : '';
    const hl = stop.highlights || [];
    const h0 = hl[0] || `${stop.name} Viewpoint`;
    const h1 = hl[1] || `${stop.name} Heritage Trail`;
    const h2 = hl[2] || `${stop.name} Market & Sunset`;

    if (d === 1) {
      list.push({
        day: d,
        title: `${origin.name.split(',')[0]} → ${stop.name} (${econ.mode.toUpperCase()} Transit)`,
        morning: `Start early via ${econ.transportLabel}. Keep travel snacks & water ready to save on highway stops.`,
        afternoon: `Arrive in ${stop.name}${wText}. Check into a ${econ.stayTier} (~₹${Math.round(
          econ.breakdown.stay / Math.max(1, econ.nights)
        ).toLocaleString('en-IN')}/night total) and unwind.`,
        evening: `Explore ${h0} and enjoy an economical local dinner (${stop.food}).`,
        stay: `${stop.name} • ${econ.stayTier}`,
        artisanHighlight: stop.artisan || 'Local Village Craft Walk',
        foodHighlight: stop.food || 'Local Pahadi Thali',
      });
    } else if (d === days) {
      list.push({
        day: d,
        title: `${stop.name} Morning Exploration & Return to ${origin.name.split(',')[0]}`,
        morning: `Sunrise visit to ${h1} before checkout.`,
        afternoon: `Visit ${stop.artisan || 'local market'} for budget souvenirs & grab lunch within your ₹${Math.round(
          econ.breakdown.food / days
        ).toLocaleString('en-IN')}/day food cap.`,
        evening: `Board return ${econ.mode === 'bus' ? 'overnight bus/train' : 'vehicle'} back to ${origin.name.split(',')[0]}.`,
        stay: 'Return Journey',
        artisanHighlight: stop.artisan || 'Direct Artisan Souvenirs',
        foodHighlight: stop.food || 'Highway Dhaba Meal',
      });
    } else {
      const focus = hl[(d - 1) % hl.length] || h1;
      list.push({
        day: d,
        title: `Day ${d}: ${stop.name} — ${focus}`,
        morning: `Start at 7:00 AM for ${focus}${wText} to beat crowds and maximize daylight.`,
        afternoon: `Visit ${h2} with packed light snacks and local transport.`,
        evening: `Evening market stroll, sunset photos, and hearty local dinner (${stop.food}).`,
        stay: `${stop.name} • ${econ.stayTier}`,
        artisanHighlight: stop.artisan || 'Heritage Bazaar',
        foodHighlight: stop.food || 'Regional Specialty',
      });
    }
  }
  return list;
}

async function callOptionalExternalLLM(userPrompt, contextSummary, aiConfig) {
  if (!aiConfig?.apiKey || aiConfig.provider === 'builtin') return null;
  const systemPrompt =
    'You are SafarNama Custom Budget AI Architect. Explain clearly in the user’s language (English or Hinglish) ' +
    'exactly how they can do this trip within their specified ₹ budget, specifying transport tier, stay tier, food budget, and practical warnings. ' +
    'Ground all numbers strictly in the context below.\n\n' +
    contextSummary;

  try {
    if (aiConfig.provider === 'gemini') {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
          aiConfig.apiKey.trim()
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\nUser input: ${userPrompt}` }] }],
            generationConfig: { temperature: 0.5, maxOutputTokens: 500 },
          }),
        }
      );
      if (!res.ok) return null;
      const data = await res.json();
      return data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
    }
    if (aiConfig.provider === 'openai') {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${aiConfig.apiKey.trim()}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          max_tokens: 500,
          temperature: 0.5,
        }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data?.choices?.[0]?.message?.content || null;
    }
  } catch {
    return null;
  }
  return null;
}

export async function generateCustomAiResponse(rawPrompt, { overrides = {}, userGeo = null, aiConfig = null } = {}) {
  const prompt = (
    rawPrompt ||
    overrides.places ||
    `Plan a ${overrides.days || 3}-day trip in ₹${overrides.budget || 10000}`
  ).trim();

  const parsed = parseQuery(prompt, overrides);
  const origin = resolveOrigin(parsed.originText, userGeo);
  const stops = selectCustomCircuit(parsed, origin);

  let oneWayStraight = 0;
  let prev = origin;
  for (const s of stops) {
    oneWayStraight += haversineKm(prev.lat, prev.lng, s.lat, s.lng) || 80;
    prev = s;
  }
  const roadOneWay = Math.max(15, Math.round(oneWayStraight * 1.32));
  const roadRoundTrip = Math.max(30, Math.round(oneWayStraight * 2 * 1.32));
  const travelTime = estimateMountainTravel(oneWayStraight);

  const econ = evaluateBudgetEconomics(
    parsed.budget,
    parsed.days,
    parsed.travelers,
    roadRoundTrip,
    parsed.transportPref
  );

  const weathers = await Promise.all(stops.map((s) => fetchPointWeather(s.lat, s.lng)));
  const dayPlans = buildCustomDays(parsed.days, stops, origin, econ, weathers);

  const nearby1DayOpt = EXTENDED_PLACES.map((p) => ({
    p,
    km: Math.round((haversineKm(origin.lat, origin.lng, p.lat, p.lng) || 90) * 1.32),
  })).sort((a, b) => a.km - b.km)[0];

  const bullets = [
    `💼 **Your Fed Budget Plan (₹${parsed.budget.toLocaleString('en-IN')})**: ${parsed.days} Days for ${parsed.travelers} ${
      parsed.travelers === 1 ? 'person' : 'people'
    } (₹${econ.ppPerDay.toLocaleString('en-IN')}/person/day) via **${econ.transportLabel}** + **${econ.stayTier}**.`,
    `📊 **Exact Rupee Split**: Transport **₹${econ.breakdown.transport.toLocaleString('en-IN')}** • Stay (${econ.nights}N × ${
      econ.roomsNeeded
    } room) **₹${econ.breakdown.stay.toLocaleString('en-IN')}** • Food **₹${econ.breakdown.food.toLocaleString(
      'en-IN'
    )}** • Sightseeing/Crafts **₹${(econ.breakdown.artisans + econ.breakdown.permits).toLocaleString('en-IN')}** • Reserve **₹${econ.breakdown.savings.toLocaleString(
      'en-IN'
    )}**.`,
    econ.isTight
      ? `⚠️ **Honest Budget Check**: ₹${parsed.budget.toLocaleString('en-IN')} is tight for ${parsed.days} days & ${
          parsed.travelers
        } travelers from ${origin.name.split(',')[0]} (minimum ~₹${econ.rawMinimumNeeded.toLocaleString(
          'en-IN'
        )}). Within **₹${parsed.budget.toLocaleString('en-IN')}**, you can comfortably do **${
          econ.recommendedMaxDays
        } days** near **${nearby1DayOpt.p.name}** (${nearby1DayOpt.km} km) by Bus/Train + Ashram/Hostel!`
      : `✅ **Budget Feasibility**: ₹${parsed.budget.toLocaleString('en-IN')} fits comfortably! Switching to shared/bus saves ~₹${Math.round(
          econ.breakdown.transport * 0.4
        ).toLocaleString('en-IN')}, or adding ₹${Math.round(parsed.budget * 0.25).toLocaleString('en-IN')} upgrades your stay tier.`,
  ];

  const routeNames = [origin.name.split(',')[0], ...stops.map((s) => s.name)];
  const title = `Custom ₹${parsed.budget.toLocaleString('en-IN')} Plan: ${stops.map((s) => s.name).join(' & ')} (${
    parsed.days
  }D)`;
  const plan = {
    title,
    duration: parsed.days,
    travelersCount: parsed.travelers,
    route: routeNames,
    routeMetrics: { roadKm: roadOneWay, durationText: travelTime.etaText },
    costBreakdown: econ.breakdown,
    days: dayPlans,
    _stops: stops,
    _weathers: weathers,
  };

  const weatherBanner = stops
    .map((s, idx) => {
      const w = weathers[idx];
      return w && w.temp != null ? `${s.name}: ${w.temp}°C (${w.desc})` : `${s.name}: ${s.alt}`;
    })
    .join(' • ');

  const contextSummary =
    `Origin: ${origin.name}\nStops: ${stops.map((s) => s.name).join(' -> ')} (~${roadOneWay} km one-way)\n` +
    `Budget: ₹${parsed.budget} for ${parsed.days} days, ${parsed.travelers} travelers (₹${econ.ppPerDay}/person/day)\n` +
    `Transport: ${econ.transportLabel} (₹${econ.breakdown.transport})\nStay: ${econ.stayTier} (₹${econ.breakdown.stay})\n` +
    `Food: ₹${econ.breakdown.food}, Reserve: ₹${econ.breakdown.savings}\nWeather: ${weatherBanner}`;

  const llmNarrative = await callOptionalExternalLLM(prompt, contextSummary, aiConfig);
  const body =
    llmNarrative ||
    (parsed.isHinglish
      ? `Aapke **₹${parsed.budget.toLocaleString('en-IN')}** budget (${parsed.days} din, ${parsed.travelers} log, **${
          origin.name.split(',')[0]
        }** se) ke hisaab se yeh custom plan banaya gaya hai:`
      : `Custom budget-calculated plan built for **₹${parsed.budget.toLocaleString('en-IN')}** (${parsed.days} days, ${
          parsed.travelers
        } travelers from **${origin.name.split(',')[0]}**):`);

  return {
    id: `a-${Date.now()}`,
    role: 'assistant',
    timestamp: Date.now(),
    headline: title,
    body,
    weatherBanner,
    bullets,
    plan,
    chips: [
      `Same route in ₹${Math.max(3000, Math.round(parsed.budget * 0.7)).toLocaleString('en-IN')} by bus`,
      `Upgrade budget to ₹${Math.round(parsed.budget * 1.4).toLocaleString('en-IN')}`,
      `${parsed.days + 1} days mein convert karo`,
      'Isme Kainchi Dham aur Mukteshwar add karo',
    ],
  };
}
