import React, { useState } from 'react';
import {
  X,
  Star,
  Users,
  Briefcase,
  ShieldCheck,
  CheckCircle2,
  Fuel,
  Settings,
  Phone,
  MessageCircle,
  ArrowRight,
  Sparkles,
  Award,
  Wind,
  Check,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { resolveImageUrl } from '../services/api';

export const getVehicleGallery = (vehicle) => {
  if (!vehicle) {
    return {
      exterior: '/images/fleet-swift.jpg',
      exteriorFallback: '/images/fleet-swift.jpg',
      interior: '/images/interior-swift.jpg',
      dashboard: '/images/dashboard-swift.jpg',
      interiorFallback: '/images/interior-swift.jpg',
      dashboardFallback: '/images/dashboard-swift.jpg',
    };
  }

  const type = (vehicle.type || '').toLowerCase();
  const name = (vehicle.name?.en || vehicle.name || '').toLowerCase();
  const extImg = vehicle.image ? resolveImageUrl(vehicle.image) : '';

  // 1. Luxury Bus Coach
  if (type === 'bus' || name.includes('bus') || name.includes('coach')) {
    return {
      exterior: extImg || '/images/fleet-bus.jpg',
      exteriorFallback: '/images/fleet-bus.jpg',
      interior: '/images/interior-bus.jpg',
      dashboard: '/images/dashboard-bus.jpg',
      interiorFallback: '/images/interior-bus.jpg',
      dashboardFallback: '/images/dashboard-bus.jpg',
    };
  }

  // 2. SUV (Toyota Innova Crysta) - Car 2
  if (type === 'suv' || name.includes('suv') || name.includes('innova')) {
    return {
      exterior: extImg || '/images/fleet-innova.jpg',
      exteriorFallback: '/images/fleet-innova.jpg',
      interior: '/images/interior-innova.jpg',
      dashboard: '/images/dashboard-innova.jpg',
      interiorFallback: '/images/interior-innova.jpg',
      dashboardFallback: '/images/dashboard-innova.jpg',
    };
  }

  // 3. Force Trax Cruiser (10-13 Seater) - Car 3
  if (type === 'traveller' || name.includes('traveller') || name.includes('force') || name.includes('cruiser')) {
    return {
      exterior: extImg || '/images/fleet-force.jpg',
      exteriorFallback: '/images/fleet-force.jpg',
      interior: '/images/interior-force.jpg',
      dashboard: '/images/dashboard-force.jpg',
      interiorFallback: '/images/interior-force.jpg',
      dashboardFallback: '/images/dashboard-force.jpg',
    };
  }

  if (name.includes('thar')) {
    return {
      exterior: extImg || '/images/fleet-thar.jpg',
      exteriorFallback: '/images/fleet-thar.jpg',
      interior: '/images/interior-innova.jpg',
      dashboard: '/images/dashboard-swift.jpg',
      interiorFallback: '/images/interior-innova.jpg',
      dashboardFallback: '/images/dashboard-swift.jpg',
    };
  }

  // 4. Sedan (Maruti Swift Dzire AC) - Car 1
  return {
    exterior: extImg || '/images/fleet-swift.jpg',
    exteriorFallback: '/images/fleet-swift.jpg',
    interior: '/images/interior-swift.jpg',
    dashboard: '/images/dashboard-swift.jpg',
    interiorFallback: '/images/interior-swift.jpg',
    dashboardFallback: '/images/dashboard-swift.jpg',
  };
};

export default function VehicleModal({ vehicle, onClose, onBook }) {
  const { t, pick, lang } = useLanguage();
  const isHindi = lang === 'hi';

  const [activePhotoTab, setActivePhotoTab] = useState('interior'); // 'interior' | 'exterior' | 'dashboard'

  if (!vehicle) return null;

  const gallery = getVehicleGallery(vehicle);

  const getActivePhotoSrc = () => {
    if (activePhotoTab === 'interior') return gallery.interior;
    if (activePhotoTab === 'dashboard') return gallery.dashboard;
    return gallery.exterior;
  };

  const getActiveFallbackSrc = () => {
    if (activePhotoTab === 'interior') return gallery.interiorFallback;
    if (activePhotoTab === 'dashboard') return gallery.dashboardFallback;
    return gallery.exteriorFallback || '/images/fleet-swift.jpg';
  };

  const vehicleName = pick(vehicle.name) || 'Vehicle';
  const ratePerKm = vehicle.ratePerKm || 11;
  const driverAllowance = vehicle.driverAllowance || 250;
  const minKmPerDay = vehicle.minKmPerDay || 250;

  const amenities = isHindi
    ? [
      'सवारी के लिए स्वच्छ आरामदायक सीटें',
      'चिल्ड एसी (Dual AC Blower)',
      'मोबाइल फास्ट यूएसबी चार्जिंग पोर्ट',
      'सैनिटाइज्ड केबिन और फ्रेश खुशबू',
      'बड़ा लगेज स्पेस व बूट स्पेस',
      'हाईवे व हिल्स पर सुगम सुरक्षित ड्राइव',
    ]
    : [
      'Clean & sanitized comfortable seats',
      'Chilled Dual AC with rear vents',
      'USB fast mobile charging ports',
      'Sanitized cabin & fresh ambient air',
      'Spacious boot space & luggage carrier',
      'Smooth highway & mountain hill driving',
    ];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card vehicle-details-modal"
        style={{ maxWidth: 840 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Header */}
        <div className="modal-header vehicle-modal-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <span className="eyebrow" style={{ margin: 0 }}>
                {vehicle.type ? vehicle.type.toUpperCase() : 'PREMIUM FLEET'}
              </span>
              <span className="live-status-pill">
                <span className="live-dot" />
                <span>{vehicle.availableCount ? `${vehicle.availableCount} Cars Available` : 'Available Now'}</span>
              </span>
            </div>
            <h3 style={{ fontSize: '1.5rem', color: 'var(--navy)', margin: '4px 0 6px 0', lineHeight: 1.25 }}>
              {vehicleName}
            </h3>
            <div className="card-meta" style={{ marginTop: 4, marginBottom: 0 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#f59e0b', fontWeight: 700 }}>
                <Star size={15} fill="#f59e0b" color="#f59e0b" />
                <span>5.0 Top Rated</span>
                <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
                  ({vehicle.tripsCount ? `${vehicle.tripsCount}+` : '500+'} Trips Completed)
                </span>
              </span>
            </div>
          </div>

          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="modal-body vehicle-modal-body">
          {/* ========================================================
              PHOTO GALLERY WITH EXTERIOR & INTERIOR SWITCHER TABS
             ======================================================== */}
          <div className="vehicle-gallery-section">
            <div className="vehicle-main-display">
              <img
                key={`${vehicle.id}-${activePhotoTab}`}
                src={getActivePhotoSrc()}
                alt={`${vehicleName} ${activePhotoTab}`}
                className="vehicle-showcase-img"
                onError={(e) => {
                  if (e.currentTarget.dataset.fbApplied) return;
                  e.currentTarget.dataset.fbApplied = '1';
                  e.currentTarget.src = getActiveFallbackSrc();
                }}
              />

              <div className="gallery-view-badge">
                {activePhotoTab === 'interior' && (
                  <span>💺 {isHindi ? 'इंटीरियर व केबिन दृश्य' : 'Interior & Cabin View'}</span>
                )}
                {activePhotoTab === 'exterior' && (
                  <span>🚘 {isHindi ? 'बाहरी दृश्य (Exterior View)' : 'Exterior View'}</span>
                )}
                {activePhotoTab === 'dashboard' && (
                  <span>✨ {isHindi ? 'डैशबोर्ड व सुविधाएं' : 'Dashboard & Features'}</span>
                )}
              </div>
            </div>

            {/* Photo Tabs / Switcher Buttons */}
            <div className="vehicle-photo-tabs">
              <button
                type="button"
                className={`photo-tab-btn ${activePhotoTab === 'interior' ? 'active' : ''}`}
                onClick={() => setActivePhotoTab('interior')}
              >
                <span>💺 {isHindi ? 'इंटीरियर सीटें' : 'Interior Cabin'}</span>
              </button>

              <button
                type="button"
                className={`photo-tab-btn ${activePhotoTab === 'exterior' ? 'active' : ''}`}
                onClick={() => setActivePhotoTab('exterior')}
              >
                <span>🚘 {isHindi ? 'बाहरी फोटो' : 'Exterior View'}</span>
              </button>

              <button
                type="button"
                className={`photo-tab-btn ${activePhotoTab === 'dashboard' ? 'active' : ''}`}
                onClick={() => setActivePhotoTab('dashboard')}
              >
                <span>✨ {isHindi ? 'डैशबोर्ड व सुविधाएं' : 'Dashboard & AC'}</span>
              </button>
            </div>
          </div>

          {/* Key Specifications Grid */}
          <div className="vehicle-specs-grid">
            <div className="vspec-card">
              <Users size={18} color="var(--primary)" />
              <div>
                <strong>{vehicle.seats} Seats</strong>
                <span>{isHindi ? 'यात्री क्षमता' : 'Passenger Capacity'}</span>
              </div>
            </div>

            <div className="vspec-card">
              <Briefcase size={18} color="var(--primary)" />
              <div>
                <strong>{vehicle.luggage || 3} Bags</strong>
                <span>{isHindi ? 'लगेज स्पेस' : 'Luggage Capacity'}</span>
              </div>
            </div>

            <div className="vspec-card">
              <Settings size={18} color="var(--primary)" />
              <div>
                <strong>{vehicle.ac ? 'Chilled AC' : 'Standard'}</strong>
                <span>{isHindi ? 'क्लाइमेट कंट्रोल' : 'Clean AC Cabin'}</span>
              </div>
            </div>

            <div className="vspec-card">
              <Fuel size={18} color="var(--primary)" />
              <div>
                <strong>Petrol / Diesel</strong>
                <span>{isHindi ? 'सॉफ्ट हाईवे ड्राइव' : 'Smooth Drive'}</span>
              </div>
            </div>
          </div>

          {/* Driver & Amenities Two-Column Block */}
          <div className="vehicle-details-row">
            {/* Driver Profile Card */}
            <div className="driver-profile-box">
              <div className="driver-box-header">
                <ShieldCheck size={20} color="#059669" />
                <h4 style={{ margin: 0, color: 'var(--navy)', fontSize: '1.05rem' }}>
                  {isHindi ? 'सत्यापित ड्राइवर विवरण' : 'Verified Driver Profile'}
                </h4>
              </div>

              <div className="driver-card-content">
                <div className="driver-avatar-badge">
                  👨‍✈️
                </div>
                <div>
                  <strong style={{ fontSize: '1.02rem', color: 'var(--navy)', display: 'block' }}>
                    {vehicle.driverName || 'Ram Singh Gurjar'}
                  </strong>
                  <span style={{ fontSize: '0.84rem', color: '#059669', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <CheckCircle2 size={13} color="#059669" />
                    <span>★ {vehicle.rating || 4.9} • {isHindi ? 'सत्यापित ड्राइवर' : 'Verified Commercial Driver'}</span>
                  </span>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '6px 0 0 0' }}>
                    {isHindi
                      ? '10+ वर्षों का अनुभव, शांत व सुरक्षित ड्राइविंग, फैमिली टूर में विनम्र व्यवहार।'
                      : '10+ Years Highway Experience, Polite, Sanitized Uniform, 100% Safe Driving.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Included Amenities List */}
            <div className="amenities-box">
              <h4 style={{ margin: '0 0 10px 0', color: 'var(--navy)', fontSize: '1.05rem' }}>
                ✨ {isHindi ? 'शामिल सुविधाएं व केबिन कम्फर्ट' : 'Cabin Comfort & Amenities'}
              </h4>
              <ul className="amenities-list">
                {amenities.map((item, idx) => (
                  <li key={idx}>
                    <Check size={14} color="#059669" style={{ flexShrink: 0, marginTop: 3 }} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Pricing Summary & Transparent Fare Card */}
          <div className="fare-breakdown-card">
            <div className="fare-rate-block">
              <span className="fare-label">{isHindi ? 'किराया दर' : 'Standard Rate'}</span>
              <div className="fare-price-display">
                <span className="fare-curr">₹</span>
                <strong className="fare-amount">{ratePerKm}</strong>
                <span className="fare-unit">/km</span>
              </div>
              <span className="fare-allowance">
                + ₹{driverAllowance}/day {isHindi ? 'ड्राइवर भत्ता' : 'Driver Allowance'}
              </span>
            </div>

            <div className="fare-notes-block">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--navy)', fontWeight: 600, fontSize: '0.92rem', marginBottom: 4 }}>
                <Award size={15} color="var(--primary)" />
                <span>{isHindi ? 'पारदर्शी बिलिंग गारंटी' : '100% Transparent Pricing'}</span>
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.45 }}>
                {isHindi
                  ? `न्यूनतम ${minKmPerDay} किमी/दिन की गणना। टोल टैक्स, पार्किंग व स्टेट टैक्स वास्तविक रसीद अनुसार देय होंगे। कोई छिपा हुआ चार्ज नहीं।`
                  : `Minimum ${minKmPerDay} km/day running applies. State taxes, tolls, and parking paid as per actual receipts. Zero hidden charges.`}
              </p>
            </div>
          </div>
        </div>

        {/* Modal Footer with Direct Actions */}
        <div className="modal-footer vehicle-modal-footer">
          <div className="vehicle-cta-actions">
            <button
              type="button"
              className="btn btn-primary btn-book-vehicle-modal"
              onClick={() => {
                onClose();
                onBook({
                  bookingType: 'vehicle',
                  itemId: vehicle.id,
                  itemName: vehicleName,
                  vehicle: vehicle,
                  ratePerKm: ratePerKm,
                  driverAllowance: driverAllowance,
                  minKmPerDay: minKmPerDay,
                });
              }}
            >
              <span>{isHindi ? 'यह गाड़ी बुक करें' : 'Book This Vehicle'}</span>
              <ArrowRight size={16} />
            </button>

            <a
              href={`https://wa.me/918824853820?text=${encodeURIComponent(
                `Namaste Balaji Tour! I want to book ${vehicleName} (₹${ratePerKm}/km). Please share interior photos & quotation.`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline btn-whatsapp-inquiry"
            >
              <MessageCircle size={17} color="#25D366" />
              <span>{isHindi ? 'व्हाट्सएप पूछताछ' : 'WhatsApp Quotation'}</span>
            </a>

            <a
              href="tel:+918824853820"
              className="btn btn-outline btn-call-vehicle"
              title="Call Balaji Tour"
            >
              <Phone size={16} />
              <span>{isHindi ? 'कॉल करें' : 'Call: 8824853820'}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
