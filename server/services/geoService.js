// All-India Places Autocomplete, Live Geocoding & Road Routing Service
// Supports: Google Maps Distance Matrix / Places API (when GOOGLE_MAPS_API_KEY is set),
// plus free live OpenStreetMap Nominatim + Photon geocoding and OSRM Highway Routing across all of India.

export const INDIA_CITIES = [
  // Rajasthan & Nearby Hubs
  { name: 'Jaipur', state: 'Rajasthan', label: 'Jaipur, Rajasthan', lat: 26.9124, lon: 75.7873 },
  { name: 'Khatu Shyam Ji', state: 'Rajasthan', label: 'Khatu Shyam Ji, Sikar, Rajasthan', lat: 27.3756, lon: 75.4055, aliases: ['khatu', 'khatu shyam', 'khatushyam'] },
  { name: 'Salasar Balaji', state: 'Rajasthan', label: 'Salasar Balaji, Churu, Rajasthan', lat: 27.7214, lon: 74.7214, aliases: ['salasar'] },
  { name: 'Mehandipur Balaji', state: 'Rajasthan', label: 'Mehandipur Balaji, Dausa, Rajasthan', lat: 26.9942, lon: 76.7725, aliases: ['mehandipur', 'mehendipur'] },
  { name: 'Kotputli', state: 'Rajasthan', label: 'Kotputli, Rajasthan', lat: 27.7024, lon: 76.2006 },
  { name: 'Neem Ka Thana', state: 'Rajasthan', label: 'Neem Ka Thana, Rajasthan', lat: 27.7376, lon: 75.7834, aliases: ['neemkathana', 'nim ka thana'] },
  { name: 'Behror', state: 'Rajasthan', label: 'Behror, Rajasthan', lat: 27.8886, lon: 76.2809 },
  { name: 'Shahpura', state: 'Rajasthan', label: 'Shahpura, Jaipur, Rajasthan', lat: 27.3887, lon: 75.9597 },
  { name: 'Paota', state: 'Rajasthan', label: 'Paota, Kotputli, Rajasthan', lat: 27.6015, lon: 76.1038 },
  { name: 'Bhiwadi', state: 'Rajasthan', label: 'Bhiwadi, Alwar, Rajasthan', lat: 28.2098, lon: 76.8606 },
  { name: 'Sikar', state: 'Rajasthan', label: 'Sikar, Rajasthan', lat: 27.6094, lon: 75.1399 },
  { name: 'Udaipur', state: 'Rajasthan', label: 'Udaipur, Rajasthan', lat: 24.5854, lon: 73.7125 },
  { name: 'Jodhpur', state: 'Rajasthan', label: 'Jodhpur, Rajasthan', lat: 26.2389, lon: 73.0243 },
  { name: 'Ajmer', state: 'Rajasthan', label: 'Ajmer, Rajasthan', lat: 26.4499, lon: 74.6399 },
  { name: 'Pushkar', state: 'Rajasthan', label: 'Pushkar, Rajasthan', lat: 26.4899, lon: 74.5511 },
  { name: 'Kota', state: 'Rajasthan', label: 'Kota, Rajasthan', lat: 25.2138, lon: 75.8648 },
  { name: 'Bikaner', state: 'Rajasthan', label: 'Bikaner, Rajasthan', lat: 28.0229, lon: 73.3119 },
  { name: 'Alwar', state: 'Rajasthan', label: 'Alwar, Rajasthan', lat: 27.5530, lon: 76.6346 },
  { name: 'Dausa', state: 'Rajasthan', label: 'Dausa, Rajasthan', lat: 26.8919, lon: 76.3347 },
  { name: 'Bhilwara', state: 'Rajasthan', label: 'Bhilwara, Rajasthan', lat: 25.3407, lon: 74.6313 },
  { name: 'Mount Abu', state: 'Rajasthan', label: 'Mount Abu, Rajasthan', lat: 24.5926, lon: 72.7156 },
  { name: 'Chittorgarh', state: 'Rajasthan', label: 'Chittorgarh, Rajasthan', lat: 24.8887, lon: 74.6269 },
  { name: 'Jaisalmer', state: 'Rajasthan', label: 'Jaisalmer, Rajasthan', lat: 26.9157, lon: 70.9083 },
  { name: 'Sawai Madhopur', state: 'Rajasthan', label: 'Sawai Madhopur (Ranthambore), Rajasthan', lat: 25.9928, lon: 76.3683, aliases: ['ranthambore'] },
  { name: 'Bharatpur', state: 'Rajasthan', label: 'Bharatpur, Rajasthan', lat: 27.2152, lon: 77.5030 },
  { name: 'Jhunjhunu', state: 'Rajasthan', label: 'Jhunjhunu, Rajasthan', lat: 28.1289, lon: 75.3995 },
  { name: 'Beawar', state: 'Rajasthan', label: 'Beawar, Rajasthan', lat: 26.1012, lon: 74.3204 },
  { name: 'Churu', state: 'Rajasthan', label: 'Churu, Rajasthan', lat: 28.2900, lon: 74.9698 },
  { name: 'Kishangarh', state: 'Rajasthan', label: 'Kishangarh, Ajmer, Rajasthan', lat: 26.5747, lon: 74.8669 },
  { name: 'Sri Ganganagar', state: 'Rajasthan', label: 'Sri Ganganagar, Rajasthan', lat: 29.9094, lon: 73.8799 },
  { name: 'Hanumangarh', state: 'Rajasthan', label: 'Hanumangarh, Rajasthan', lat: 29.5816, lon: 74.3294 },

  // Delhi NCR & Haryana
  { name: 'Delhi', state: 'Delhi', label: 'Delhi, India', lat: 28.6139, lon: 77.2090 },
  { name: 'New Delhi', state: 'Delhi', label: 'New Delhi, Delhi', lat: 28.6139, lon: 77.2090 },
  { name: 'Noida', state: 'Uttar Pradesh', label: 'Noida, Uttar Pradesh (Delhi NCR)', lat: 28.5355, lon: 77.3910 },
  { name: 'Greater Noida', state: 'Uttar Pradesh', label: 'Greater Noida, Uttar Pradesh', lat: 28.4744, lon: 77.5040 },
  { name: 'Gurgaon', state: 'Haryana', label: 'Gurgaon (Gurugram), Haryana', lat: 28.4595, lon: 77.0266, aliases: ['gurugram'] },
  { name: 'Faridabad', state: 'Haryana', label: 'Faridabad, Haryana', lat: 28.4089, lon: 77.3178 },
  { name: 'Ghaziabad', state: 'Uttar Pradesh', label: 'Ghaziabad, Uttar Pradesh', lat: 28.6692, lon: 77.4538 },
  { name: 'Narnaul', state: 'Haryana', label: 'Narnaul, Haryana', lat: 28.0448, lon: 76.1083 },
  { name: 'Rewari', state: 'Haryana', label: 'Rewari, Haryana', lat: 28.1990, lon: 76.6191 },
  { name: 'Panipat', state: 'Haryana', label: 'Panipat, Haryana', lat: 29.3909, lon: 76.9635 },
  { name: 'Karnal', state: 'Haryana', label: 'Karnal, Haryana', lat: 29.6857, lon: 76.9905 },
  { name: 'Ambala', state: 'Haryana', label: 'Ambala, Haryana', lat: 30.3782, lon: 76.7767 },
  { name: 'Rohtak', state: 'Haryana', label: 'Rohtak, Haryana', lat: 28.8955, lon: 76.6066 },
  { name: 'Hisar', state: 'Haryana', label: 'Hisar, Haryana', lat: 29.1492, lon: 75.7217 },
  { name: 'Kurukshetra', state: 'Haryana', label: 'Kurukshetra, Haryana', lat: 29.9695, lon: 76.8783 },
  { name: 'Sonipat', state: 'Haryana', label: 'Sonipat, Haryana', lat: 28.9931, lon: 77.0151 },

  // Uttar Pradesh
  { name: 'Agra', state: 'Uttar Pradesh', label: 'Agra, Uttar Pradesh', lat: 27.1767, lon: 78.0081 },
  { name: 'Mathura', state: 'Uttar Pradesh', label: 'Mathura, Uttar Pradesh', lat: 27.4924, lon: 77.6737 },
  { name: 'Vrindavan', state: 'Uttar Pradesh', label: 'Vrindavan, Uttar Pradesh', lat: 27.5806, lon: 77.7006 },
  { name: 'Govardhan', state: 'Uttar Pradesh', label: 'Govardhan, Mathura, Uttar Pradesh', lat: 27.4995, lon: 77.4651 },
  { name: 'Ayodhya', state: 'Uttar Pradesh', label: 'Ayodhya Dham, Uttar Pradesh', lat: 26.7922, lon: 82.1998 },
  { name: 'Varanasi', state: 'Uttar Pradesh', label: 'Varanasi (Kashi), Uttar Pradesh', lat: 25.3176, lon: 82.9739, aliases: ['kashi', 'banaras'] },
  { name: 'Lucknow', state: 'Uttar Pradesh', label: 'Lucknow, Uttar Pradesh', lat: 26.8467, lon: 80.9462 },
  { name: 'Kanpur', state: 'Uttar Pradesh', label: 'Kanpur, Uttar Pradesh', lat: 26.4499, lon: 80.3319 },
  { name: 'Prayagraj', state: 'Uttar Pradesh', label: 'Prayagraj (Allahabad), Uttar Pradesh', lat: 25.4358, lon: 81.8463, aliases: ['allahabad'] },
  { name: 'Meerut', state: 'Uttar Pradesh', label: 'Meerut, Uttar Pradesh', lat: 28.9845, lon: 77.7064 },
  { name: 'Bareilly', state: 'Uttar Pradesh', label: 'Bareilly, Uttar Pradesh', lat: 28.3670, lon: 79.4304 },
  { name: 'Aligarh', state: 'Uttar Pradesh', label: 'Aligarh, Uttar Pradesh', lat: 27.8974, lon: 78.0880 },
  { name: 'Gorakhpur', state: 'Uttar Pradesh', label: 'Gorakhpur, Uttar Pradesh', lat: 26.7606, lon: 83.3732 },
  { name: 'Jhansi', state: 'Uttar Pradesh', label: 'Jhansi, Uttar Pradesh', lat: 25.4484, lon: 78.5685 },
  { name: 'Moradabad', state: 'Uttar Pradesh', label: 'Moradabad, Uttar Pradesh', lat: 28.8353, lon: 78.7747 },
  { name: 'Saharanpur', state: 'Uttar Pradesh', label: 'Saharanpur, Uttar Pradesh', lat: 29.9640, lon: 77.5460 },

  // Uttarakhand & Himachal Pradesh
  {
    name: 'Neem Karoli Baba (Kainchi Dham)',
    state: 'Uttarakhand',
    label: 'Kainchi Dham (Neem Karoli Baba Ashram), Nainital, Uttarakhand',
    lat: 29.4236,
    lon: 79.5125,
    aliases: ['neem karoli', 'neem karoli baba', 'kainchi dham', 'kainchi', 'neem karori'],
  },
  { name: 'Haridwar', state: 'Uttarakhand', label: 'Haridwar, Uttarakhand', lat: 29.9457, lon: 78.1642 },
  { name: 'Rishikesh', state: 'Uttarakhand', label: 'Rishikesh, Uttarakhand', lat: 30.0869, lon: 78.2676 },
  { name: 'Dehradun', state: 'Uttarakhand', label: 'Dehradun, Uttarakhand', lat: 30.3165, lon: 78.0322 },
  { name: 'Kedarnath', state: 'Uttarakhand', label: 'Kedarnath Dham, Uttarakhand', lat: 30.7352, lon: 79.0669 },
  { name: 'Badrinath', state: 'Uttarakhand', label: 'Badrinath Dham, Uttarakhand', lat: 30.7433, lon: 79.4938 },
  { name: 'Nainital', state: 'Uttarakhand', label: 'Nainital, Uttarakhand', lat: 29.3919, lon: 79.4542 },
  { name: 'Haldwani', state: 'Uttarakhand', label: 'Haldwani, Uttarakhand', lat: 29.2183, lon: 79.5130 },
  { name: 'Mussoorie', state: 'Uttarakhand', label: 'Mussoorie, Uttarakhand', lat: 30.4598, lon: 78.0644 },
  { name: 'Shimla', state: 'Himachal Pradesh', label: 'Shimla, Himachal Pradesh', lat: 31.1048, lon: 77.1734 },
  { name: 'Manali', state: 'Himachal Pradesh', label: 'Manali, Himachal Pradesh', lat: 32.2432, lon: 77.1892 },
  { name: 'Kullu', state: 'Himachal Pradesh', label: 'Kullu, Himachal Pradesh', lat: 31.9579, lon: 77.1095 },
  { name: 'Dharamshala', state: 'Himachal Pradesh', label: 'Dharamshala, Himachal Pradesh', lat: 32.2190, lon: 76.3234 },
  { name: 'Dalhousie', state: 'Himachal Pradesh', label: 'Dalhousie, Himachal Pradesh', lat: 32.5387, lon: 75.9710 },

  // Punjab & Chandigarh
  { name: 'Chandigarh', state: 'Chandigarh', label: 'Chandigarh, Punjab/Haryana', lat: 30.7333, lon: 76.7794 },
  { name: 'Amritsar', state: 'Punjab', label: 'Amritsar (Golden Temple), Punjab', lat: 31.6340, lon: 74.8723 },
  { name: 'Ludhiana', state: 'Punjab', label: 'Ludhiana, Punjab', lat: 30.9010, lon: 75.8573 },
  { name: 'Jalandhar', state: 'Punjab', label: 'Jalandhar, Punjab', lat: 31.3260, lon: 75.5762 },
  { name: 'Patiala', state: 'Punjab', label: 'Patiala, Punjab', lat: 30.3398, lon: 76.3869 },

  // Gujarat & Maharashtra
  { name: 'Ahmedabad', state: 'Gujarat', label: 'Ahmedabad, Gujarat', lat: 23.0225, lon: 72.5714 },
  { name: 'Surat', state: 'Gujarat', label: 'Surat, Gujarat', lat: 21.1702, lon: 72.8311 },
  { name: 'Vadodara', state: 'Gujarat', label: 'Vadodara, Gujarat', lat: 22.3072, lon: 73.1812 },
  { name: 'Rajkot', state: 'Gujarat', label: 'Rajkot, Gujarat', lat: 22.3039, lon: 70.8022 },
  { name: 'Somnath', state: 'Gujarat', label: 'Somnath Jyotirlinga, Gujarat', lat: 20.8880, lon: 70.4012 },
  { name: 'Dwarka', state: 'Gujarat', label: 'Dwarka Dham, Gujarat', lat: 22.2442, lon: 68.9685 },
  { name: 'Mumbai', state: 'Maharashtra', label: 'Mumbai, Maharashtra', lat: 19.0760, lon: 72.8777 },
  { name: 'Pune', state: 'Maharashtra', label: 'Pune, Maharashtra', lat: 18.5204, lon: 73.8567 },
  { name: 'Nagpur', state: 'Maharashtra', label: 'Nagpur, Maharashtra', lat: 21.1458, lon: 79.0882 },
  { name: 'Nashik', state: 'Maharashtra', label: 'Nashik (Trimbakeshwar), Maharashtra', lat: 19.9975, lon: 73.7898 },
  { name: 'Shirdi', state: 'Maharashtra', label: 'Shirdi Sai Baba Dham, Maharashtra', lat: 19.7667, lon: 74.4764 },
  { name: 'Aurangabad', state: 'Maharashtra', label: 'Aurangabad (Chhatrapati Sambhajinagar), Maharashtra', lat: 19.8762, lon: 75.3433 },
  { name: 'Kolhapur', state: 'Maharashtra', label: 'Kolhapur, Maharashtra', lat: 16.7050, lon: 74.2433 },

  // Madhya Pradesh
  { name: 'Indore', state: 'Madhya Pradesh', label: 'Indore, Madhya Pradesh', lat: 22.7196, lon: 75.8577 },
  { name: 'Bhopal', state: 'Madhya Pradesh', label: 'Bhopal, Madhya Pradesh', lat: 23.2599, lon: 77.4126 },
  { name: 'Ujjain', state: 'Madhya Pradesh', label: 'Ujjain (Mahakaleshwar), Madhya Pradesh', lat: 23.1765, lon: 75.7885 },
  { name: 'Gwalior', state: 'Madhya Pradesh', label: 'Gwalior, Madhya Pradesh', lat: 26.2183, lon: 78.1828 },
  { name: 'Jabalpur', state: 'Madhya Pradesh', label: 'Jabalpur, Madhya Pradesh', lat: 23.1815, lon: 79.9864 },
  { name: 'Khajuraho', state: 'Madhya Pradesh', label: 'Khajuraho, Madhya Pradesh', lat: 24.8318, lon: 79.9199 },

  // Goa & South India
  { name: 'Goa', state: 'Goa', label: 'Goa (Panaji / Beaches), India', lat: 15.2993, lon: 74.1240 },
  { name: 'Bangalore', state: 'Karnataka', label: 'Bengaluru (Bangalore), Karnataka', lat: 12.9716, lon: 77.5946 },
  { name: 'Mysore', state: 'Karnataka', label: 'Mysuru (Mysore), Karnataka', lat: 12.2958, lon: 76.6394 },
  { name: 'Hyderabad', state: 'Telangana', label: 'Hyderabad, Telangana', lat: 17.3850, lon: 78.4867 },
  { name: 'Tirupati', state: 'Andhra Pradesh', label: 'Shri Tirupati Balaji, Andhra Pradesh', lat: 13.6288, lon: 79.4192 },
  { name: 'Chennai', state: 'Tamil Nadu', label: 'Chennai, Tamil Nadu', lat: 13.0827, lon: 80.2707 },
  { name: 'Madurai', state: 'Tamil Nadu', label: 'Madurai, Tamil Nadu', lat: 9.9252, lon: 78.1198 },
  { name: 'Rameswaram', state: 'Tamil Nadu', label: 'Rameswaram, Tamil Nadu', lat: 9.2876, lon: 79.3129 },
  { name: 'Kanyakumari', state: 'Tamil Nadu', label: 'Kanyakumari, Tamil Nadu', lat: 8.0883, lon: 77.5385 },
  { name: 'Kochi', state: 'Kerala', label: 'Kochi, Kerala', lat: 9.9312, lon: 76.2673 },
  { name: 'Munnar', state: 'Kerala', label: 'Munnar, Kerala', lat: 10.0889, lon: 77.0595 },

  // East & Central India
  { name: 'Kolkata', state: 'West Bengal', label: 'Kolkata, West Bengal', lat: 22.5726, lon: 88.3639 },
  { name: 'Darjeeling', state: 'West Bengal', label: 'Darjeeling, West Bengal', lat: 27.0410, lon: 88.2663 },
  { name: 'Patna', state: 'Bihar', label: 'Patna, Bihar', lat: 25.5941, lon: 85.1376 },
  { name: 'Gaya', state: 'Bihar', label: 'Bodh Gaya, Bihar', lat: 24.6961, lon: 84.9869 },
  { name: 'Ranchi', state: 'Jharkhand', label: 'Ranchi, Jharkhand', lat: 23.3441, lon: 85.3096 },
  { name: 'Bhubaneswar', state: 'Odisha', label: 'Bhubaneswar, Odisha', lat: 20.2961, lon: 85.8245 },
  { name: 'Puri', state: 'Odisha', label: 'Puri (Jagannath Temple), Odisha', lat: 19.8135, lon: 85.8312 },
  { name: 'Raipur', state: 'Chhattisgarh', label: 'Raipur, Chhattisgarh', lat: 21.2514, lon: 81.6296 },

  // Jammu & Kashmir
  { name: 'Jammu', state: 'Jammu & Kashmir', label: 'Jammu (Vaishno Devi Katra), J&K', lat: 32.7266, lon: 74.8570, aliases: ['vaishno devi', 'katra'] },
  { name: 'Srinagar', state: 'Jammu & Kashmir', label: 'Srinagar, Jammu & Kashmir', lat: 34.0837, lon: 74.7973 },
];

const geocodeCache = new Map();
const searchCache = new Map();

function normalizePlaceText(text) {
  return String(text || '')
    .replace(/(?:,\s*india)+\s*$/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatDuration(totalHours) {
  const totalMins = Math.max(1, Math.round((Number(totalHours) || 0) * 60));
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  const hLabel = hours === 1 ? 'Hour' : 'Hours';
  const mLabel = mins === 1 ? 'Min' : 'Mins';
  if (hours > 0 && mins > 0) return `${hours} ${hLabel} ${mins} ${mLabel}`;
  if (hours > 0) return `${hours} ${hLabel}`;
  return `${mins} ${mLabel}`;
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 3000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

// Great-circle distance using Haversine formula
function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function matchLocalCity(placeName) {
  const clean = normalizePlaceText(placeName).toLowerCase();
  if (!clean) return null;
  const primary = clean.split(',')[0].trim();

  // 1. Exact label, name, or alias match
  const exact = INDIA_CITIES.find((c) => {
    const label = normalizePlaceText(c.label).toLowerCase();
    const name = c.name.toLowerCase();
    const aliases = (c.aliases || []).map((a) => a.toLowerCase());
    return (
      label === clean ||
      name === clean ||
      name === primary ||
      aliases.includes(clean) ||
      aliases.includes(primary)
    );
  });
  if (exact) return exact;

  // 2. Alias substring match inside query (safe multi-char aliases/names)
  return (
    INDIA_CITIES.find((c) => {
      const name = c.name.toLowerCase();
      const aliases = (c.aliases || []).map((a) => a.toLowerCase());
      return (
        (name.length >= 4 && clean.includes(name)) ||
        aliases.some((a) => a.length >= 4 && clean.includes(a))
      );
    }) || null
  );
}

// Search live places across India via Photon + Google Maps Places (if key set) + local curated list
export async function searchLocations(query) {
  const raw = String(query || '').trim();
  const clean = normalizePlaceText(raw);
  if (!clean) {
    return INDIA_CITIES.slice(0, 10);
  }

  const q = clean.toLowerCase();
  const localMatches = INDIA_CITIES.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.state.toLowerCase().includes(q) ||
      c.label.toLowerCase().includes(q) ||
      (c.aliases || []).some((a) => a.toLowerCase().includes(q))
  ).slice(0, 6);

  if (clean.length < 3 || localMatches.length >= 5) {
    return localMatches.length > 0 ? localMatches : INDIA_CITIES.slice(0, 6);
  }

  if (searchCache.has(q)) {
    return searchCache.get(q);
  }

  const liveMatches = [];

  // Optional Google Maps Places Text Search if GOOGLE_MAPS_API_KEY is configured
  const googleKey = (process.env.GOOGLE_MAPS_API_KEY || '').trim();
  if (googleKey) {
    try {
      const gUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(`${clean}, India`)}&region=in&key=${encodeURIComponent(googleKey)}`;
      const resp = await fetchWithTimeout(gUrl, {}, 2500);
      if (resp.ok) {
        const data = await resp.json();
        for (const r of (data.results || []).slice(0, 5)) {
          liveMatches.push({
            name: r.name,
            state: 'India',
            label: normalizePlaceText(r.formatted_address || r.name),
            lat: r.geometry?.location?.lat ?? null,
            lon: r.geometry?.location?.lng ?? null,
          });
        }
      }
    } catch {
      // fallback to free OpenStreetMap geocoders
    }
  }

  // Free live OpenStreetMap Photon autocomplete scoped to India
  if (liveMatches.length === 0) {
    try {
      const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(clean)}&lat=26.9124&lon=75.7873&bbox=68.1,6.5,97.4,35.7&limit=6`;
      const resp = await fetchWithTimeout(photonUrl, {}, 2500);
      if (resp.ok) {
        const data = await resp.json();
        for (const f of data.features || []) {
          const props = f.properties || {};
          const [lon, lat] = f.geometry?.coordinates || [];
          if (!lat || !lon) continue;
          const parts = [props.name, props.city || props.county, props.state].filter(Boolean);
          const uniqueParts = [...new Set(parts)];
          const label = uniqueParts.join(', ') || `${clean}, India`;
          liveMatches.push({
            name: props.name || clean,
            state: props.state || 'India',
            label,
            lat,
            lon,
          });
        }
      }
    } catch {
      // fallback below
    }
  }

  const seen = new Set();
  const combined = [...localMatches, ...liveMatches].filter((item) => {
    const key = item.label.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 8);

  const result = combined.length > 0 ? combined : [{ name: clean, state: 'India', label: clean, lat: null, lon: null }];
  searchCache.set(q, result);
  return result;
}

// Live geocode any Indian city, village, temple, or address -> { label, lat, lon }
export async function findLocation(placeName, explicitCoords = null) {
  if (explicitCoords && Number.isFinite(Number(explicitCoords.lat)) && Number.isFinite(Number(explicitCoords.lon))) {
    return {
      label: normalizePlaceText(placeName) || 'Selected Location',
      lat: Number(explicitCoords.lat),
      lon: Number(explicitCoords.lon),
    };
  }

  const clean = normalizePlaceText(placeName);
  if (!clean) return null;

  const local = matchLocalCity(clean);
  if (local) return local;

  const cacheKey = clean.toLowerCase();
  if (geocodeCache.has(cacheKey)) {
    return geocodeCache.get(cacheKey);
  }

  const googleKey = (process.env.GOOGLE_MAPS_API_KEY || '').trim();
  if (googleKey) {
    try {
      const gUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(clean)}&components=country:IN&key=${encodeURIComponent(googleKey)}`;
      const resp = await fetchWithTimeout(gUrl, {}, 3000);
      if (resp.ok) {
        const data = await resp.json();
        const hit = data.results?.[0];
        if (hit?.geometry?.location) {
          const resolved = {
            label: normalizePlaceText(hit.formatted_address) || clean,
            lat: hit.geometry.location.lat,
            lon: hit.geometry.location.lng,
          };
          geocodeCache.set(cacheKey, resolved);
          return resolved;
        }
      }
    } catch {
      // continue to OSM geocoders
    }
  }

  // Try Nominatim (India country-restricted)
  try {
    const nomUrl = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=in&limit=1&q=${encodeURIComponent(clean)}`;
    const resp = await fetchWithTimeout(nomUrl, {
      headers: { 'User-Agent': 'BalajiTourAndTravels/1.0 (https://balajitourndtravels.netlify.app)' },
    }, 3000);
    if (resp.ok) {
      const list = await resp.json();
      if (Array.isArray(list) && list.length > 0) {
        const resolved = {
          label: normalizePlaceText(list[0].display_name.split(',').slice(0, 3).join(',')) || clean,
          lat: Number(list[0].lat),
          lon: Number(list[0].lon),
        };
        geocodeCache.set(cacheKey, resolved);
        return resolved;
      }
    }
  } catch {
    // continue to Photon fallback
  }

  // Try Photon (OpenStreetMap)
  try {
    const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(clean)}&lat=26.9124&lon=75.7873&bbox=68.1,6.5,97.4,35.7&limit=1`;
    const resp = await fetchWithTimeout(photonUrl, {}, 3000);
    if (resp.ok) {
      const data = await resp.json();
      const hit = data.features?.[0];
      if (hit?.geometry?.coordinates) {
        const [lon, lat] = hit.geometry.coordinates;
        const props = hit.properties || {};
        const label = [props.name, props.city || props.county, props.state].filter(Boolean).join(', ') || clean;
        const resolved = { label, lat: Number(lat), lon: Number(lon) };
        geocodeCache.set(cacheKey, resolved);
        return resolved;
      }
    }
  } catch {
    // return null below
  }

  return null;
}

// Calculate real driving distance & travel time across India
export async function calculateRouteDistance(fromText, toText, options = {}) {
  const cleanFrom = normalizePlaceText(fromText);
  const cleanTo = normalizePlaceText(toText);

  // Priority 1: Direct Google Maps Distance Matrix API when GOOGLE_MAPS_API_KEY is configured
  const googleKey = (process.env.GOOGLE_MAPS_API_KEY || '').trim();
  if (googleKey && cleanFrom && cleanTo) {
    try {
      const dmUrl = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${encodeURIComponent(cleanFrom)}&destinations=${encodeURIComponent(cleanTo)}&region=in&key=${encodeURIComponent(googleKey)}`;
      const resp = await fetchWithTimeout(dmUrl, {}, 3500);
      if (resp.ok) {
        const data = await resp.json();
        const el = data.rows?.[0]?.elements?.[0];
        if (el?.status === 'OK' && el.distance?.value >= 0) {
          const distanceKm = Math.max(1, Math.round(el.distance.value / 1000));
          const totalHours = (el.duration?.value || 0) / 3600;
          return {
            from: data.origin_addresses?.[0] || cleanFrom,
            to: data.destination_addresses?.[0] || cleanTo,
            distanceKm,
            durationText: formatDuration(totalHours),
            durationHours: Number(totalHours.toFixed(1)),
            source: 'google-maps-api',
          };
        }
      }
    } catch {
      // fall through to live geocoding + OSRM
    }
  }

  const [fromLoc, toLoc] = await Promise.all([
    findLocation(cleanFrom, options.fromCoords),
    findLocation(cleanTo, options.toCoords),
  ]);

  if (fromLoc && toLoc) {
    // Priority 2: Live OSRM Highway Driving Route
    try {
      const osrmBaseUrl = (process.env.OSRM_API_URL || 'https://router.project-osrm.org/route/v1/driving').replace(/\/$/, '');
      const osrmTimeout = Number(process.env.OSRM_TIMEOUT_MS) || 4000;
      const osrmUrl = `${osrmBaseUrl}/${fromLoc.lon},${fromLoc.lat};${toLoc.lon},${toLoc.lat}?overview=false`;

      const resp = await fetchWithTimeout(osrmUrl, {}, osrmTimeout);
      if (resp.ok) {
        const data = await resp.json();
        if (data.routes && data.routes.length > 0) {
          const meters = data.routes[0].distance;
          const seconds = data.routes[0].duration;
          const distanceKm = Math.max(1, Math.round(meters / 1000));
          const totalHours = seconds / 3600;

          return {
            from: fromLoc.label,
            to: toLoc.label,
            distanceKm,
            durationText: formatDuration(totalHours),
            durationHours: Number(totalHours.toFixed(1)),
            source: 'osrm-live-highways',
          };
        }
      }
    } catch {
      // fallback to Haversine road-curvature engine
    }

    // Priority 3: Road-curvature calculation using exact coordinates
    const airDist = haversineDistance(fromLoc.lat, fromLoc.lon, toLoc.lat, toLoc.lon);
    let roadFactor = 1.25;
    if (airDist < 100) roadFactor = 1.22;
    else if (airDist > 600) roadFactor = 1.18;

    const distanceKm = Math.max(1, Math.round(airDist * roadFactor));
    let avgSpeed = 55;
    if (distanceKm > 400) avgSpeed = 62;
    else if (distanceKm < 100) avgSpeed = 45;

    const totalHours = distanceKm / avgSpeed;
    return {
      from: fromLoc.label,
      to: toLoc.label,
      distanceKm,
      durationText: formatDuration(totalHours),
      durationHours: Number(totalHours.toFixed(1)),
      source: 'road-engine',
    };
  }

  return {
    from: cleanFrom || 'Pickup City',
    to: cleanTo || 'Destination City',
    distanceKm: 280,
    durationText: '5 Hours',
    durationHours: 5,
    source: 'estimate',
  };
}
