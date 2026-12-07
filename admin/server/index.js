import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { searchLocations, calculateRouteDistance } from './services/geoService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const HOST = process.env.HOST || '0.0.0.0';
const JSON_LIMIT = process.env.JSON_LIMIT || '25mb';
const DB_PATH = process.env.DB_PATH
  ? path.resolve(__dirname, process.env.DB_PATH)
  : path.join(__dirname, 'data', 'db.json');

const CLIENT_PUBLIC_DIR = process.env.CLIENT_PUBLIC_DIR
  ? path.resolve(__dirname, process.env.CLIENT_PUBLIC_DIR)
  : path.join(__dirname, '..', 'client', 'public');
const CLIENT_DIST_DIR = process.env.CLIENT_DIST_DIR
  ? path.resolve(__dirname, process.env.CLIENT_DIST_DIR)
  : path.join(__dirname, '..', 'client', 'dist');
const ADMIN_DIST_DIR = process.env.ADMIN_DIST_DIR
  ? path.resolve(__dirname, process.env.ADMIN_DIST_DIR)
  : path.join(__dirname, '..', 'admin', 'dist');

const DEFAULT_DRIVER_PHONE = process.env.DEFAULT_DRIVER_PHONE || '+91 8824853820';
const DEFAULT_DRIVER_ALLOWANCE = Number(process.env.DEFAULT_DRIVER_ALLOWANCE) || 350;
const DEFAULT_MIN_KM_PER_DAY = Number(process.env.DEFAULT_MIN_KM_PER_DAY) || 250;

const rawCorsOrigin = (process.env.CORS_ORIGIN || '*').trim();
const corsOptions =
  rawCorsOrigin === '*'
    ? undefined
    : {
      origin: rawCorsOrigin.split(',').map((o) => o.trim()).filter(Boolean),
    };

app.use(cors(corsOptions));
app.use(express.json({ limit: JSON_LIMIT }));
app.use(express.urlencoded({ limit: JSON_LIMIT, extended: true }));

// Helper functions to read & persist JSON database
function readDB() {
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw);
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

function generateId(prefix) {
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${new Date().getFullYear()}-${random}`;
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Balaji Tour & Travels API', timestamp: new Date().toISOString() });
});

// Dashboard stats
app.get('/api/stats', (req, res) => {
  const db = readDB();
  const totalRevenue = db.bookings
    .filter((b) => b.status !== 'cancelled')
    .reduce((sum, b) => sum + (Number(b.estimatedAmount) || 0), 0);

  const totalAvailableCars = db.vehicles.reduce((sum, v) => sum + (Number(v.availableCount) || 0), 0);
  const totalFleetCars = db.vehicles.reduce((sum, v) => sum + (Number(v.totalFleet) || Number(v.availableCount) || 4), 0);
  const onlineDrivers = db.vehicles.filter((v) => (v.driverStatus || 'online') === 'online').length;
  const onTripCars = db.vehicles.filter((v) => v.status === 'on_trip' || v.driverStatus === 'on_trip').length;

  res.json({
    totalPackages: db.packages.length,
    totalVehicles: db.vehicles.length,
    totalAvailableCars,
    totalFleetCars,
    onlineDrivers,
    onTripCars,
    totalBookings: db.bookings.length,
    pendingBookings: db.bookings.filter((b) => b.status === 'pending').length,
    confirmedBookings: db.bookings.filter((b) => b.status === 'confirmed').length,
    openInquiries: db.inquiries.filter((i) => i.status === 'open').length,
    totalReviews: db.reviews.length,
    estimatedRevenue: totalRevenue,
  });
});

// ==================== TOUR PACKAGES ====================
app.get('/api/packages', (req, res) => {
  const db = readDB();
  let items = [...db.packages];
  const { category, search, maxPrice, sort } = req.query;

  if (category && category !== 'all') {
    items = items.filter((p) => p.category === category);
  }

  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    items = items.filter(
      (p) =>
        p.title.en.toLowerCase().includes(q) ||
        p.title.hi.toLowerCase().includes(q) ||
        p.location.en.toLowerCase().includes(q) ||
        p.location.hi.toLowerCase().includes(q) ||
        p.description.en.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }

  if (maxPrice) {
    const limit = Number(maxPrice);
    if (!Number.isNaN(limit) && limit > 0) {
      items = items.filter((p) => p.price <= limit);
    }
  }

  if (sort === 'price-asc') {
    items.sort((a, b) => a.price - b.price);
  } else if (sort === 'price-desc') {
    items.sort((a, b) => b.price - a.price);
  } else if (sort === 'rating') {
    items.sort((a, b) => b.rating - a.rating);
  } else {
    items.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }

  res.json(items);
});

app.get('/api/packages/:id', (req, res) => {
  const db = readDB();
  const pkg = db.packages.find((p) => p.id === req.params.id || p.slug === req.params.id);
  if (!pkg) return res.status(404).json({ error: 'Package not found' });
  res.json(pkg);
});

app.post('/api/packages', (req, res) => {
  const db = readDB();
  const body = req.body;

  if (!body.titleEn || !body.price) {
    return res.status(400).json({ error: 'Package title (English) and price are required.' });
  }

  const newPkg = {
    id: `pkg-${Date.now()}`,
    slug: body.titleEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    category: body.category || 'pilgrimage',
    featured: Boolean(body.featured),
    badge: {
      en: body.badgeEn || 'New Package',
      hi: body.badgeHi || 'नया पैकेज',
    },
    title: {
      en: body.titleEn,
      hi: body.titleHi || body.titleEn,
    },
    location: {
      en: body.locationEn || 'India',
      hi: body.locationHi || body.locationEn || 'भारत',
    },
    duration: {
      en: body.durationEn || '3 Days / 2 Nights',
      hi: body.durationHi || body.durationEn || '3 दिन / 2 रात',
    },
    price: Number(body.price),
    originalPrice: Number(body.originalPrice) || Math.round(Number(body.price) * 1.2),
    rating: Number(body.rating) || 4.8,
    reviewsCount: Number(body.reviewsCount) || 12,
    image: body.image || '/images/tour-pilgrimage.png',
    description: {
      en: body.descriptionEn || 'Custom curated tour package by Balaji Tour & Travels.',
      hi: body.descriptionHi || body.descriptionEn || 'बालाजी टूर एंड ट्रैवल्स द्वारा विशेष टूर पैकेज।',
    },
    highlights: {
      en: Array.isArray(body.highlightsEn) && body.highlightsEn.length
        ? body.highlightsEn
        : ['AC Transport included', 'Clean Family Hotels', '24/7 Trip Support'],
      hi: Array.isArray(body.highlightsHi) && body.highlightsHi.length
        ? body.highlightsHi
        : ['एसी वाहन सुविधा', 'स्वच्छ फैमिली होटल', '24/7 यात्रा सहायता'],
    },
    itinerary: Array.isArray(body.itinerary) && body.itinerary.length
      ? body.itinerary
      : [
        {
          day: 1,
          title: { en: 'Arrival & Sightseeing', hi: 'आगमन और दर्शन' },
          detail: { en: 'Pickup and begin your memorable journey with Balaji Tour & Travels.', hi: 'पिकअप और बालाजी टूर एंड ट्रैवल्स के साथ सुखद यात्रा की शुरुआत।' },
        },
      ],
    inclusions: {
      en: ['AC Vehicle', 'Hotel Stay', 'Breakfast', 'Tolls & Parking'],
      hi: ['एसी वाहन', 'होटल स्टे', 'नाश्ता', 'टोल व पार्किंग'],
    },
  };

  db.packages.unshift(newPkg);
  writeDB(db);
  res.status(201).json(newPkg);
});

app.put('/api/packages/:id', (req, res) => {
  const db = readDB();
  const idx = db.packages.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Package not found' });

  const existing = db.packages[idx];
  const body = req.body;

  db.packages[idx] = {
    ...existing,
    category: body.category ?? existing.category,
    featured: body.featured !== undefined ? Boolean(body.featured) : existing.featured,
    price: body.price !== undefined ? Number(body.price) : existing.price,
    originalPrice: body.originalPrice !== undefined ? Number(body.originalPrice) : existing.originalPrice,
    image: body.image ?? existing.image,
    title: {
      en: body.titleEn ?? existing.title.en,
      hi: body.titleHi ?? existing.title.hi,
    },
    location: {
      en: body.locationEn ?? existing.location.en,
      hi: body.locationHi ?? existing.location.hi,
    },
    duration: {
      en: body.durationEn ?? existing.duration.en,
      hi: body.durationHi ?? existing.duration.hi,
    },
    description: {
      en: body.descriptionEn ?? existing.description.en,
      hi: body.descriptionHi ?? existing.description.hi,
    },
  };

  writeDB(db);
  res.json(db.packages[idx]);
});

app.delete('/api/packages/:id', (req, res) => {
  const db = readDB();
  const prevLen = db.packages.length;
  db.packages = db.packages.filter((p) => p.id !== req.params.id);
  if (db.packages.length === prevLen) {
    return res.status(404).json({ error: 'Package not found' });
  }
  writeDB(db);
  res.json({ success: true });
});

// ==================== IMAGE UPLOAD ====================
app.post('/api/upload-image', (req, res) => {
  try {
    const { image, filename = 'car' } = req.body;
    if (!image) {
      return res.status(400).json({ error: 'Image data is required' });
    }

    // Check if it's a base64 data URL
    if (image.startsWith('data:image/')) {
      const matches = image.match(/^data:image\/([a-zA-Z0-9-+]+);base64,(.+)$/);
      if (matches && matches.length === 3) {
        const ext = matches[1] === 'jpeg' ? 'jpg' : matches[1];
        const buffer = Buffer.from(matches[2], 'base64');
        const safeBase = filename.toLowerCase().replace(/[^a-z0-9_-]/g, '-').slice(0, 20);
        const cleanName = `upload-${safeBase}-${Date.now()}.${ext}`;

        const publicDir = path.join(CLIENT_PUBLIC_DIR, 'images');
        const distDir = path.join(CLIENT_DIST_DIR, 'images');

        if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
        fs.writeFileSync(path.join(publicDir, cleanName), buffer);

        if (fs.existsSync(distDir)) {
          fs.writeFileSync(path.join(distDir, cleanName), buffer);
        }

        return res.json({ url: `/images/${cleanName}` });
      }
    }

    // If it's already an external URL or direct path, return as is
    res.json({ url: image });
  } catch (err) {
    console.error('Image upload error:', err);
    if (req.body.image) {
      return res.json({ url: req.body.image });
    }
    res.status(500).json({ error: 'Failed to process image' });
  }
});

// ==================== VEHICLES / FLEET ====================
app.get('/api/vehicles', (req, res) => {
  const db = readDB();
  let items = [...db.vehicles];
  if (req.query.type && req.query.type !== 'all') {
    items = items.filter((v) => v.type === req.query.type);
  }
  res.json(items);
});

app.post('/api/vehicles', (req, res) => {
  const db = readDB();
  const body = req.body;
  if (!body.nameEn || !body.ratePerKm) {
    return res.status(400).json({ error: 'Vehicle name and rate per km are required.' });
  }

  const newVehicle = {
    id: `veh-${Date.now()}`,
    type: body.type || 'suv',
    name: { en: body.nameEn, hi: body.nameHi || body.nameEn },
    seats: Number(body.seats) || 7,
    luggage: Number(body.luggage) || 4,
    ratePerKm: Number(body.ratePerKm),
    driverAllowance: Number(body.driverAllowance) || DEFAULT_DRIVER_ALLOWANCE,
    minKmPerDay: Number(body.minKmPerDay) || DEFAULT_MIN_KM_PER_DAY,
    availableCount: body.availableCount !== undefined ? Math.max(0, Number(body.availableCount)) : 4,
    totalFleet: body.totalFleet !== undefined ? Math.max(1, Number(body.totalFleet)) : 5,
    status: body.status || 'available',
    vehicleNumber: body.vehicleNumber || `RJ-32-TA-${Math.floor(1000 + Math.random() * 9000)}`,
    driverName: body.driverName || 'Vikram Saini',
    driverPhone: body.driverPhone || DEFAULT_DRIVER_PHONE,
    driverStatus: body.driverStatus || 'online',
    rating: Number(body.rating) || 4.9,
    tripsCount: Number(body.tripsCount) || Math.floor(100 + Math.random() * 200),
    ac: body.ac !== undefined ? Boolean(body.ac) : true,
    image: body.image || '/images/fleet-swift.jpg',
    features: {
      en: ['Clean AC Cabin', 'GPS Enabled', 'Professional Driver'],
      hi: ['स्वच्छ एसी केबिन', 'जीपीएस सुविधा', 'अनुभवी ड्राइवर'],
    },
  };

  db.vehicles.push(newVehicle);
  writeDB(db);
  res.status(201).json(newVehicle);
});

app.put('/api/vehicles/:id', (req, res) => {
  const db = readDB();
  const idx = db.vehicles.findIndex((v) => v.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Vehicle not found' });

  const existing = db.vehicles[idx];
  const body = req.body;
  db.vehicles[idx] = {
    ...existing,
    type: body.type ?? existing.type,
    seats: body.seats !== undefined ? Number(body.seats) : existing.seats,
    luggage: body.luggage !== undefined ? Number(body.luggage) : existing.luggage,
    ratePerKm: body.ratePerKm !== undefined ? Number(body.ratePerKm) : existing.ratePerKm,
    driverAllowance: body.driverAllowance !== undefined ? Number(body.driverAllowance) : existing.driverAllowance,
    minKmPerDay: body.minKmPerDay !== undefined ? Number(body.minKmPerDay) : existing.minKmPerDay,
    availableCount: body.availableCount !== undefined ? Math.max(0, Number(body.availableCount)) : (existing.availableCount ?? 4),
    totalFleet: body.totalFleet !== undefined ? Math.max(1, Number(body.totalFleet)) : (existing.totalFleet ?? 5),
    status: body.status ?? existing.status ?? 'available',
    vehicleNumber: body.vehicleNumber ?? existing.vehicleNumber ?? 'RJ-32-TA-1024',
    driverName: body.driverName ?? existing.driverName ?? 'Vikram Gurjar',
    driverPhone: body.driverPhone ?? existing.driverPhone ?? DEFAULT_DRIVER_PHONE,
    driverStatus: body.driverStatus ?? existing.driverStatus ?? 'online',
    rating: body.rating !== undefined ? Number(body.rating) : (existing.rating ?? 4.9),
    tripsCount: body.tripsCount !== undefined ? Number(body.tripsCount) : (existing.tripsCount ?? 142),
    image: body.image !== undefined ? body.image : existing.image,
    name: {
      en: body.nameEn ?? existing.name?.en ?? existing.name,
      hi: body.nameHi ?? existing.name?.hi ?? existing.name,
    },
  };

  writeDB(db);
  res.json(db.vehicles[idx]);
});

app.patch('/api/vehicles/:id/availability', (req, res) => {
  const db = readDB();
  const idx = db.vehicles.findIndex((v) => v.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Vehicle not found' });

  const { availableCount, status, driverStatus, ratePerKm } = req.body;
  if (availableCount !== undefined) {
    db.vehicles[idx].availableCount = Math.max(0, Number(availableCount));
    if (db.vehicles[idx].availableCount === 0) {
      db.vehicles[idx].status = 'on_trip';
    } else if (db.vehicles[idx].status === 'on_trip') {
      db.vehicles[idx].status = 'available';
    }
  }
  if (status !== undefined) db.vehicles[idx].status = status;
  if (driverStatus !== undefined) db.vehicles[idx].driverStatus = driverStatus;
  if (ratePerKm !== undefined) db.vehicles[idx].ratePerKm = Number(ratePerKm);

  writeDB(db);
  res.json(db.vehicles[idx]);
});

app.delete('/api/vehicles/:id', (req, res) => {
  const db = readDB();
  db.vehicles = db.vehicles.filter((v) => v.id !== req.params.id);
  writeDB(db);
  res.json({ success: true });
});

// Dynamic Fare Calculator API
app.post('/api/fare-estimate', (req, res) => {
  const db = readDB();
  const { vehicleId, tripType = 'roundtrip', distanceKm = 300, days = 1 } = req.body;
  const vehicle = db.vehicles.find((v) => v.id === vehicleId) || db.vehicles[0];
  if (!vehicle) return res.status(404).json({ error: 'No vehicles available' });

  const safeDays = Math.max(1, Number(days) || 1);
  const safeDist = Math.max(50, Number(distanceKm) || 100);

  let billableKm = safeDist;
  if (tripType === 'roundtrip') {
    billableKm = Math.max(safeDist * 2, vehicle.minKmPerDay * safeDays);
  } else if (tripType === 'oneway') {
    billableKm = Math.max(safeDist, 150);
  } else if (tripType === 'local') {
    billableKm = Math.max(80 * safeDays, safeDist);
  }

  const baseFare = Math.round(billableKm * vehicle.ratePerKm);
  const driverTotal = vehicle.driverAllowance * safeDays;
  const totalEstimate = baseFare + driverTotal;

  res.json({
    vehicleId: vehicle.id,
    vehicleName: vehicle.name,
    tripType,
    days: safeDays,
    billableKm,
    ratePerKm: vehicle.ratePerKm,
    baseFare,
    driverAllowance: driverTotal,
    totalEstimate,
  });
});

// All-India Places Autocomplete API
app.get('/api/places/autocomplete', (req, res) => {
  const q = req.query.q || '';
  const list = searchLocations(q);
  res.json(list);
});

// All-India Route Distance, Time & Dynamic Fare Calculation API
app.post('/api/route-calculate', async (req, res) => {
  try {
    const { from = 'Jaipur', to = 'Delhi', ratePerKm = 12, tripType = 'roundtrip', days = 1, driverAllowance = DEFAULT_DRIVER_ALLOWANCE, minKmPerDay = DEFAULT_MIN_KM_PER_DAY } = req.body;
    const route = await calculateRouteDistance(from, to);

    const safeDays = Math.max(1, Number(days) || 1);
    const safeRate = Math.max(8, Number(ratePerKm) || 12);
    const safeDriver = Number(driverAllowance) || DEFAULT_DRIVER_ALLOWANCE;
    const safeMinKm = Number(minKmPerDay) || DEFAULT_MIN_KM_PER_DAY;
    const distanceKm = route.distanceKm;

    let billableKm = distanceKm;
    if (tripType === 'roundtrip') {
      billableKm = Math.max(distanceKm * 2, safeMinKm * safeDays);
    } else {
      billableKm = Math.max(distanceKm, 150);
    }

    const baseFare = Math.round(billableKm * safeRate);
    const driverTotal = safeDriver * safeDays;
    const totalAmount = baseFare + driverTotal;

    res.json({
      ...route,
      tripType,
      days: safeDays,
      billableKm,
      ratePerKm: safeRate,
      baseFare,
      driverAllowance: driverTotal,
      totalAmount,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== BOOKINGS ====================
app.get('/api/bookings', (req, res) => {
  const db = readDB();
  res.json(db.bookings);
});

app.post('/api/bookings', (req, res) => {
  const db = readDB();
  const {
    bookingType = 'package',
    itemId,
    itemName,
    customerName,
    phone,
    email = '',
    travelDate,
    travelers = 2,
    pickupCity = '',
    dropCity = '',
    distanceKm = 0,
    tripType = 'roundtrip',
    ratePerKm = 0,
    estimatedAmount = 0,
    notes = '',
  } = req.body;

  if (!customerName || !phone || !travelDate) {
    return res.status(400).json({ error: 'Name, phone number, and travel date are required.' });
  }

  const booking = {
    id: generateId('BT'),
    bookingType,
    itemId: itemId || 'custom',
    itemName: itemName || 'Custom Tour Inquiry',
    customerName: customerName.trim(),
    phone: phone.trim(),
    email: email.trim(),
    travelDate,
    travelers: Number(travelers) || 1,
    pickupCity: pickupCity.trim() || 'Not specified',
    dropCity: dropCity.trim() || '',
    distanceKm: Number(distanceKm) || 0,
    tripType,
    ratePerKm: Number(ratePerKm) || 0,
    estimatedAmount: Number(estimatedAmount) || 0,
    notes: notes.trim(),
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  db.bookings.unshift(booking);
  writeDB(db);
  res.status(201).json(booking);
});

app.patch('/api/bookings/:id', (req, res) => {
  const db = readDB();
  const idx = db.bookings.findIndex((b) => b.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Booking not found' });

  const allowed = ['pending', 'confirmed', 'completed', 'cancelled'];
  if (req.body.status && allowed.includes(req.body.status)) {
    db.bookings[idx].status = req.body.status;
  }

  writeDB(db);
  res.json(db.bookings[idx]);
});

app.delete('/api/bookings/:id', (req, res) => {
  const db = readDB();
  db.bookings = db.bookings.filter((b) => b.id !== req.params.id);
  writeDB(db);
  res.json({ success: true });
});

// ==================== REVIEWS ====================
app.get('/api/reviews', (req, res) => {
  const db = readDB();
  res.json(db.reviews);
});

app.post('/api/reviews', (req, res) => {
  const db = readDB();
  const { name, city = 'India', rating = 5, packageName = 'Balaji Tour & Travels', comment } = req.body;
  if (!name || !comment) {
    return res.status(400).json({ error: 'Name and review comment are required.' });
  }

  const review = {
    id: `rev-${Date.now()}`,
    name: name.trim(),
    city: city.trim() || 'India',
    rating: Math.min(5, Math.max(1, Number(rating) || 5)),
    packageName: packageName.trim(),
    comment: comment.trim(),
    createdAt: new Date().toISOString(),
  };

  db.reviews.unshift(review);
  writeDB(db);
  res.status(201).json(review);
});

app.delete('/api/reviews/:id', (req, res) => {
  const db = readDB();
  db.reviews = db.reviews.filter((r) => r.id !== req.params.id);
  writeDB(db);
  res.json({ success: true });
});

// ==================== CONTACT INQUIRIES ====================
app.get('/api/inquiries', (req, res) => {
  const db = readDB();
  res.json(db.inquiries);
});

app.post('/api/inquiries', (req, res) => {
  const db = readDB();
  const { name, phone, email = '', subject = 'General Inquiry', message } = req.body;
  if (!name || !phone || !message) {
    return res.status(400).json({ error: 'Name, phone, and message are required.' });
  }

  const inquiry = {
    id: generateId('INQ'),
    name: name.trim(),
    phone: phone.trim(),
    email: email.trim(),
    subject: subject.trim(),
    message: message.trim(),
    status: 'open',
    createdAt: new Date().toISOString(),
  };

  db.inquiries.unshift(inquiry);
  writeDB(db);
  res.status(201).json(inquiry);
});

app.patch('/api/inquiries/:id', (req, res) => {
  const db = readDB();
  const idx = db.inquiries.findIndex((i) => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Inquiry not found' });

  if (req.body.status) {
    db.inquiries[idx].status = req.body.status;
  }
  writeDB(db);
  res.json(db.inquiries[idx]);
});

app.delete('/api/inquiries/:id', (req, res) => {
  const db = readDB();
  db.inquiries = db.inquiries.filter((i) => i.id !== req.params.id);
  writeDB(db);
  res.json({ success: true });
});

// Serve built React frontend in production if dist folder exists
  if (fs.existsSync(CLIENT_PUBLIC_DIR)) {
    app.use(express.static(CLIENT_PUBLIC_DIR));
  }

  // Serve standalone Admin Panel in production if admin/dist exists
    if (fs.existsSync(ADMIN_DIST_DIR)) {
      app.use('/admin', express.static(ADMIN_DIST_DIR));
      app.get('/admin*', (req, res) => {
        res.sendFile(path.join(ADMIN_DIST_DIR, 'index.html'));
      });
    }

    // Serve customer client in production if client/dist exists
      if (fs.existsSync(CLIENT_DIST_DIR)) {
        app.use(express.static(CLIENT_DIST_DIR));
        app.get('*', (req, res) => {
          if (!req.path.startsWith('/api') && !req.path.startsWith('/admin')) {
            res.sendFile(path.join(CLIENT_DIST_DIR, 'index.html'));
          }
        });
      }

        const server = app.listen(PORT, HOST, () => {
          console.log(`Balaji Tour & Travels API server running on http://localhost:${PORT} (${process.env.NODE_ENV || 'development'})`);
        });

        server.on('error', (err) => {
          if (err.code === 'EADDRINUSE') {
            console.error(`\n⚠️ Port ${PORT} is already in use by another running server process.`);
            console.error(`Aapka backend server pehle se hi active hai! Naya chalane ke liye pehle purana terminal band karein.\n`);
          } else {
            console.error('Server error:', err);
          }
        });
