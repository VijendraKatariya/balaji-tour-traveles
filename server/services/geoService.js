// Indian Cities, Pilgrimage Destinations, Tourist Spots & Towns Database
// Includes exact Latitude, Longitude and State for All-India Distance & Time Calculation

export const INDIA_CITIES = [
  // Rajasthan
  { name: 'Jaipur', state: 'Rajasthan', label: 'Jaipur, Rajasthan', lat: 26.9124, lon: 75.7873 },
  { name: 'Khatu Shyam Ji', state: 'Rajasthan', label: 'Khatu Shyam Ji, Sikar, Rajasthan', lat: 27.3756, lon: 75.4055 },
  { name: 'Salasar Balaji', state: 'Rajasthan', label: 'Salasar Balaji, Churu, Rajasthan', lat: 27.7214, lon: 74.7214 },
  { name: 'Mehandipur Balaji', state: 'Rajasthan', label: 'Mehandipur Balaji, Dausa, Rajasthan', lat: 26.9942, lon: 76.7725 },
  { name: 'Kotputli', state: 'Rajasthan', label: 'Kotputli, Rajasthan', lat: 27.7024, lon: 76.2006 },
  { name: 'Sikar', state: 'Rajasthan', label: 'Sikar, Rajasthan', lat: 27.6094, lon: 75.1399 },
  { name: 'Udaipur', state: 'Rajasthan', label: 'Udaipur, Rajasthan', lat: 24.5854, lon: 73.7125 },
  { name: 'Jodhpur', state: 'Rajasthan', label: 'Jodhpur, Rajasthan', lat: 26.2389, lon: 73.0243 },
  { name: 'Ajmer', state: 'Rajasthan', label: 'Ajmer, Rajasthan', lat: 26.4499, lon: 74.6399 },
  { name: 'Pushkar', state: 'Rajasthan', label: 'Pushkar, Rajasthan', lat: 26.4899, lon: 74.5511 },
  { name: 'Kota', state: 'Rajasthan', label: 'Kota, Rajasthan', lat: 25.2138, lon: 75.8648 },
  { name: 'Bikaner', state: 'Rajasthan', label: 'Bikaner, Rajasthan', lat: 28.0229, lon: 73.3119 },
  { name: 'Alwar', state: 'Rajasthan', label: 'Alwar, Rajasthan', lat: 27.5530, lon: 76.6346 },
  { name: 'Bhilwara', state: 'Rajasthan', label: 'Bhilwara, Rajasthan', lat: 25.3407, lon: 74.6313 },
  { name: 'Mount Abu', state: 'Rajasthan', label: 'Mount Abu, Rajasthan', lat: 24.5926, lon: 72.7156 },
  { name: 'Chittorgarh', state: 'Rajasthan', label: 'Chittorgarh, Rajasthan', lat: 24.8887, lon: 74.6269 },
  { name: 'Jaisalmer', state: 'Rajasthan', label: 'Jaisalmer, Rajasthan', lat: 26.9157, lon: 70.9083 },
  { name: 'Sawai Madhopur', state: 'Rajasthan', label: 'Sawai Madhopur (Ranthambore), Rajasthan', lat: 25.9928, lon: 76.3683 },
  { name: 'Bharatpur', state: 'Rajasthan', label: 'Bharatpur, Rajasthan', lat: 27.2152, lon: 77.5030 },
  { name: 'Jhunjhunu', state: 'Rajasthan', label: 'Jhunjhunu, Rajasthan', lat: 28.1289, lon: 75.3995 },
  { name: 'Beawar', state: 'Rajasthan', label: 'Beawar, Rajasthan', lat: 26.1012, lon: 74.3204 },
  { name: 'Churu', state: 'Rajasthan', label: 'Churu, Rajasthan', lat: 28.2900, lon: 74.9698 },
  { name: 'Sri Ganganagar', state: 'Rajasthan', label: 'Sri Ganganagar, Rajasthan', lat: 29.9094, lon: 73.8799 },
  { name: 'Hanumangarh', state: 'Rajasthan', label: 'Hanumangarh, Rajasthan', lat: 29.5816, lon: 74.3294 },

  // Delhi NCR & Haryana
  { name: 'Delhi', state: 'Delhi', label: 'Delhi, India', lat: 28.6139, lon: 77.2090 },
  { name: 'New Delhi', state: 'Delhi', label: 'New Delhi, Delhi', lat: 28.6139, lon: 77.2090 },
  { name: 'Noida', state: 'Uttar Pradesh', label: 'Noida, Uttar Pradesh (Delhi NCR)', lat: 28.5355, lon: 77.3910 },
  { name: 'Greater Noida', state: 'Uttar Pradesh', label: 'Greater Noida, Uttar Pradesh', lat: 28.4744, lon: 77.5040 },
  { name: 'Gurgaon', state: 'Haryana', label: 'Gurgaon (Gurugram), Haryana', lat: 28.4595, lon: 77.0266 },
  { name: 'Faridabad', state: 'Haryana', label: 'Faridabad, Haryana', lat: 28.4089, lon: 77.3178 },
  { name: 'Ghaziabad', state: 'Uttar Pradesh', label: 'Ghaziabad, Uttar Pradesh', lat: 28.6692, lon: 77.4538 },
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
  { name: 'Ayodhya', state: 'Uttar Pradesh', label: 'Ayodhya Dham, Uttar Pradesh', lat: 26.7922, lon: 82.1998 },
  { name: 'Varanasi', state: 'Uttar Pradesh', label: 'Varanasi (Kashi), Uttar Pradesh', lat: 25.3176, lon: 82.9739 },
  { name: 'Lucknow', state: 'Uttar Pradesh', label: 'Lucknow, Uttar Pradesh', lat: 26.8467, lon: 80.9462 },
  { name: 'Kanpur', state: 'Uttar Pradesh', label: 'Kanpur, Uttar Pradesh', lat: 26.4499, lon: 80.3319 },
  { name: 'Prayagraj', state: 'Uttar Pradesh', label: 'Prayagraj (Allahabad), Uttar Pradesh', lat: 25.4358, lon: 81.8463 },
  { name: 'Meerut', state: 'Uttar Pradesh', label: 'Meerut, Uttar Pradesh', lat: 28.9845, lon: 77.7064 },
  { name: 'Bareilly', state: 'Uttar Pradesh', label: 'Bareilly, Uttar Pradesh', lat: 28.3670, lon: 79.4304 },
  { name: 'Aligarh', state: 'Uttar Pradesh', label: 'Aligarh, Uttar Pradesh', lat: 27.8974, lon: 78.0880 },
  { name: 'Gorakhpur', state: 'Uttar Pradesh', label: 'Gorakhpur, Uttar Pradesh', lat: 26.7606, lon: 83.3732 },
  { name: 'Jhansi', state: 'Uttar Pradesh', label: 'Jhansi, Uttar Pradesh', lat: 25.4484, lon: 78.5685 },
  { name: 'Moradabad', state: 'Uttar Pradesh', label: 'Moradabad, Uttar Pradesh', lat: 28.8353, lon: 78.7747 },
  { name: 'Saharanpur', state: 'Uttar Pradesh', label: 'Saharanpur, Uttar Pradesh', lat: 29.9640, lon: 77.5460 },

  // Uttarakhand & Himachal Pradesh
  { name: 'Haridwar', state: 'Uttarakhand', label: 'Haridwar, Uttarakhand', lat: 29.9457, lon: 78.1642 },
  { name: 'Rishikesh', state: 'Uttarakhand', label: 'Rishikesh, Uttarakhand', lat: 30.0869, lon: 78.2676 },
  { name: 'Dehradun', state: 'Uttarakhand', label: 'Dehradun, Uttarakhand', lat: 30.3165, lon: 78.0322 },
  { name: 'Kedarnath', state: 'Uttarakhand', label: 'Kedarnath Dham, Uttarakhand', lat: 30.7352, lon: 79.0669 },
  { name: 'Badrinath', state: 'Uttarakhand', label: 'Badrinath Dham, Uttarakhand', lat: 30.7433, lon: 79.4938 },
  { name: 'Nainital', state: 'Uttarakhand', label: 'Nainital, Uttarakhand', lat: 29.3919, lon: 79.4542 },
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
  { name: 'Jammu', state: 'Jammu & Kashmir', label: 'Jammu (Vaishno Devi Katra), J&K', lat: 32.7266, lon: 74.8570 },
  { name: 'Srinagar', state: 'Jammu & Kashmir', label: 'Srinagar, Jammu & Kashmir', lat: 34.0837, lon: 74.7973 }
];

// Great-circle distance using Haversine formula
function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in KM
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

// Search location autocomplete matching any city/town/state across India
export function searchLocations(query) {
  if (!query || !query.trim()) {
    return INDIA_CITIES.slice(0, 10);
  }
  const q = query.trim().toLowerCase();
  const matched = INDIA_CITIES.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.state.toLowerCase().includes(q) ||
      c.label.toLowerCase().includes(q)
  );
  if (matched.length > 0) return matched.slice(0, 8);

  // If not found in internal list, return a formatted suggestion
  return [
    {
      name: query.trim(),
      state: 'India',
      label: `${query.trim()}, India`,
      lat: null,
      lon: null,
    },
    ...INDIA_CITIES.slice(0, 5),
  ];
}

// Find location coordinates
export function findLocation(placeName) {
  if (!placeName || typeof placeName !== 'string') return null;
  const q = placeName.trim().toLowerCase();
  
  // exact or sub match
  const found = INDIA_CITIES.find(
    (c) =>
      c.label.toLowerCase() === q ||
      c.name.toLowerCase() === q ||
      q.includes(c.name.toLowerCase()) ||
      c.name.toLowerCase().includes(q)
  );
  return found || null;
}

// Calculate realistic driving distance & estimated time across India
export async function calculateRouteDistance(fromText, toText) {
  const fromLoc = findLocation(fromText);
  const toLoc = findLocation(toText);

  // Attempt live OSRM Highway Routing if coordinates are known
  if (fromLoc && toLoc) {
    try {
      const osrmBaseUrl = (process.env.OSRM_API_URL || 'https://router.project-osrm.org/route/v1/driving').replace(/\/$/, '');
      const osrmTimeout = Number(process.env.OSRM_TIMEOUT_MS) || 2500;
      const osrmUrl = `${osrmBaseUrl}/${fromLoc.lon},${fromLoc.lat};${toLoc.lon},${toLoc.lat}?overview=false`;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), osrmTimeout);

      const resp = await fetch(osrmUrl, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (resp.ok) {
        const data = await resp.json();
        if (data.routes && data.routes.length > 0) {
          const meters = data.routes[0].distance;
          const seconds = data.routes[0].duration;

          const distanceKm = Math.round(meters / 1000);
          const totalHours = seconds / 3600;
          const hours = Math.floor(totalHours);
          const mins = Math.round((totalHours - hours) * 60);

          let durationText = '';
          if (hours > 0 && mins > 0) durationText = `${hours} Hours ${mins} Mins`;
          else if (hours > 0) durationText = `${hours} Hours`;
          else durationText = `${mins} Mins`;

          return {
            from: fromLoc.label,
            to: toLoc.label,
            distanceKm: Math.max(25, distanceKm),
            durationText,
            durationHours: Number(totalHours.toFixed(1)),
            source: 'osrm-live-highways',
          };
        }
      }
    } catch (e) {
      // Fallback to internal road routing engine
    }

    // High accuracy fallback using Indian Highway Road Curvature Factor (1.20 - 1.28)
    const airDist = haversineDistance(fromLoc.lat, fromLoc.lon, toLoc.lat, toLoc.lon);
    let roadFactor = 1.25;
    if (airDist < 100) roadFactor = 1.22;
    else if (airDist > 600) roadFactor = 1.18; // National highways/expressways

    const distanceKm = Math.max(25, Math.round(airDist * roadFactor));

    // Realistic Indian highway speed calculation
    let avgSpeed = 55; // km/h
    if (distanceKm > 400) avgSpeed = 65;
    else if (distanceKm < 100) avgSpeed = 45;

    const totalHours = distanceKm / avgSpeed;
    const hours = Math.floor(totalHours);
    const mins = Math.round((totalHours - hours) * 60);

    let durationText = '';
    if (hours > 0 && mins > 0) durationText = `${hours} Hours ${mins} Mins`;
    else if (hours > 0) durationText = `${hours} Hours`;
    else durationText = `${mins} Mins`;

    return {
      from: fromLoc.label,
      to: toLoc.label,
      distanceKm,
      durationText,
      durationHours: Number(totalHours.toFixed(1)),
      source: 'road-engine',
    };
  }

  // Default fallback if unknown places
  return {
    from: fromText || 'Pickup City',
    to: toText || 'Destination City',
    distanceKm: 280,
    durationText: '5 Hours',
    durationHours: 5,
    source: 'estimate',
  };
}
