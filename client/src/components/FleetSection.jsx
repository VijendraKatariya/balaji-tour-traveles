import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Car,
  Users,
  Briefcase,
  Calculator,
  Sparkles,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Star,
  ShieldCheck,
  MessageCircle,
  ArrowRight,
  Wind,
  Leaf,
  Fuel,
  Settings,
  Eye,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api, resolveImageUrl } from '../services/api';
import VehicleModal from './VehicleModal';

const VEHICLE_TYPES = ['all', 'sedan', 'suv', 'traveller', 'bus'];

export default function FleetSection({ vehicles, onBookVehicle }) {
  const { t, pick, lang } = useLanguage();
  const [selectedType, setSelectedType] = useState('all');
  const [slideIndex, setSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [detailsVehicle, setDetailsVehicle] = useState(null);
  const timerRef = useRef(null);
  const touchStartX = useRef(null);

  // Fare Calculator State
  const [calcForm, setCalcForm] = useState({
    vehicleId: '',
    tripType: 'roundtrip',
    distanceKm: 320,
    days: 2,
  });
  const [estimate, setEstimate] = useState(null);

  useEffect(() => {
    if (vehicles.length > 0 && !calcForm.vehicleId) {
      setCalcForm((prev) => ({ ...prev, vehicleId: vehicles[0].id }));
    }
  }, [vehicles, calcForm.vehicleId]);

  useEffect(() => {
    if (!calcForm.vehicleId || vehicles.length === 0) return;
    const vehicle = vehicles.find((v) => v.id === calcForm.vehicleId) || vehicles[0];
    if (!vehicle) return;

    const safeDist = Math.max(1, Number(calcForm.distanceKm) || 1);
    const safeDays = Math.max(0, Number(calcForm.days) || 0);
    const ratePerKm = Number(vehicle.ratePerKm) || 0;
    const allowancePerDay = Number(vehicle.driverAllowance) || 0;

    const billableKm = calcForm.tripType === 'roundtrip' ? safeDist * 2 : safeDist;
    const baseFare = Math.round(billableKm * ratePerKm);
    const driverAllowance = allowancePerDay * safeDays;
    const totalEstimate = baseFare + driverAllowance;

    setEstimate({
      vehicleId: vehicle.id,
      vehicleName: vehicle.name,
      tripType: calcForm.tripType,
      days: safeDays,
      billableKm,
      ratePerKm,
      baseFare,
      driverAllowance,
      totalEstimate,
    });
  }, [calcForm, vehicles]);

  const getVehicleImage = (v) => {
    if (!v) return '/images/fleet-swift.jpg';
    if (v.image && v.image.trim() !== '') return resolveImageUrl(v.image);
    const type = (v.type || '').toLowerCase();
    const name = (v.name?.en || v.name || '').toLowerCase();
    if (name.includes('thar')) return '/images/fleet-thar.jpg';
    if (type === 'sedan' || name.includes('sedan') || name.includes('swift') || name.includes('dzire')) {
      return '/images/fleet-swift.jpg';
    }
    if (type === 'suv' || name.includes('suv') || name.includes('innova')) {
      return '/images/fleet-innova.jpg';
    }
    if (type === 'traveller' || name.includes('force') || name.includes('traveller') || name.includes('cruiser')) {
      return '/images/fleet-force.jpg';
    }
    return '/images/fleet-bus.jpg';
  };

  const filteredVehicles =
    selectedType === 'all'
      ? vehicles
      : vehicles.filter((v) => {
        const t = (v.type || '').toLowerCase();
        const n = (v.name?.en || v.name || '').toLowerCase();
        if (selectedType === 'sedan') return t === 'sedan' || n.includes('sedan') || n.includes('swift') || n.includes('dzire');
        if (selectedType === 'suv') return t === 'suv' || n.includes('suv') || n.includes('innova');
        if (selectedType === 'traveller') return t === 'traveller' || n.includes('traveller') || n.includes('force') || n.includes('cruiser');
        if (selectedType === 'bus') return t === 'bus' || n.includes('bus') || n.includes('coach');
        return t === selectedType;
      });

  const count = filteredVehicles.length;

  // Auto-play slider controls
  const nextSlide = useCallback(() => {
    setSlideIndex((prev) => (count > 0 ? (prev + 1) % count : 0));
  }, [count]);

  const prevSlide = useCallback(() => {
    setSlideIndex((prev) => (count > 0 ? (prev - 1 + count) % count : 0));
  }, [count]);

  useEffect(() => {
    setSlideIndex(0);
  }, [selectedType]);

  useEffect(() => {
    if (isPaused || count <= 1) return;
    timerRef.current = setInterval(nextSlide, 4500);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, nextSlide, count]);

  const currentVehicle = filteredVehicles[slideIndex] || filteredVehicles[0];

  const typeLabel = (type) => {
    if (type === 'all') return t.fleet.allVehicles;
    return t.fleet[type] || type;
  };

  return (
    <section id="fleet" className="section">
      <div className="container">
        <div className="section-header">
          <div className="eyebrow">
            <Car size={14} />
            <span>{t.fleet.eyebrow}</span>
          </div>
          <h2 className="section-title">{t.fleet.title}</h2>
          <p className="section-subtitle">{t.fleet.subtitle}</p>
        </div>

        {/* Category Pills */}
        <div className="category-pills" style={{ justifyContent: 'center', marginBottom: 26 }}>
          {VEHICLE_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              className={`pill-btn ${selectedType === type ? 'active' : ''}`}
              onClick={() => setSelectedType(type)}
            >
              {typeLabel(type)}
            </button>
          ))}
        </div>

        {/* ========================================================
            HORIZONTAL CARD SLIDER (EXACT MATCH TO USER SCREENSHOT)
           ======================================================== */}
        <div
          className="fleet-slider-container"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX;
            setIsPaused(true);
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current !== null && count > 1) {
              const delta = e.changedTouches[0].clientX - touchStartX.current;
              if (delta > 45) prevSlide();
              else if (delta < -45) nextSlide();
            }
            touchStartX.current = null;
            setIsPaused(false);
          }}
        >
          {/* Prev Slide Button */}
          {count > 1 && (
            <button
              type="button"
              className="slider-nav-btn prev"
              onClick={prevSlide}
              aria-label="Previous Vehicle"
            >
              <ChevronLeft size={24} />
            </button>
          )}

          {/* Active Card Slide */}
          <div className="slider-card-wrapper">
            {currentVehicle && (
              <article className="horizontal-fleet-card" key={currentVehicle.id}>
                {/* Left Side: Car Photo & Available Badge (Click to open details & interior) */}
                <div
                  className="card-car-side clickable-car-preview"
                  onClick={() => setDetailsVehicle(currentVehicle)}
                  title={lang === 'hi' ? 'गाड़ी के इंटीरियर व डिटेल्स देखें' : 'Click to view car details & interior'}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setDetailsVehicle(currentVehicle)}
                >
                  <span className="card-eco-pill">
                    <span className="live-dot" />
                    <span>{currentVehicle.availableCount ? `${currentVehicle.availableCount} Cars Available` : 'Available Now'}</span>
                  </span>

                  {/* Click to View Interior & Details Hover Hint */}
                  <div className="view-interior-overlay">
                    <Eye size={16} />
                    <span>{lang === 'hi' ? 'इंटीरियर व डिटेल्स देखें' : 'View Interior & Details'}</span>
                  </div>

                  <img
                    src={getVehicleImage(currentVehicle)}
                    alt={pick(currentVehicle.name)}
                    className="car-hero-img"
                    onError={(e) => {
                      if (e.currentTarget.dataset.fbApplied) return;
                      e.currentTarget.dataset.fbApplied = '1';
                      e.currentTarget.src = getVehicleImage({ ...currentVehicle, image: '' });
                    }}
                  />
                </div>

                {/* Right Side: Glass Monitor Container (Requested by User) */}
                <div className="glass-monitor-panel">
                  {/* Left Column in Glass Monitor: Title, Stars, Specs, Chips */}
                  <div className="glass-info-col">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                      <h3 className="card-car-title">{pick(currentVehicle.name)}</h3>
                      <button
                        type="button"
                        className="btn-view-interior-pill"
                        onClick={() => setDetailsVehicle(currentVehicle)}
                        title={lang === 'hi' ? 'कार के इंटीरियर व सभी डिटेल्स देखें' : 'View interior cabin & complete details'}
                      >
                        <Eye size={13} />
                        <span>{lang === 'hi' ? 'इंटीरियर व डिटेल्स' : 'Interior & Details'}</span>
                      </button>
                    </div>

                    {/* Star Rating & Top 5 Rate Badge */}
                    <div className="card-rating-row">
                      <div className="stars-wrap">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} size={15} fill="#f59e0b" color="#f59e0b" />
                        ))}
                      </div>
                      <strong className="rating-num">5.0</strong>
                      <span className="top-rated-tag">★ Top Rated</span>
                      <span className="reviews-text">
                        ({currentVehicle.tripsCount ? `${currentVehicle.tripsCount}+ trips` : '5k+ reviews'})
                      </span>
                    </div>

                    {/* Inline Specs (Seats, Luggage Bags, AC Cabin, Petrol) */}
                    <div className="card-specs-row">
                      <span className="spec-badge">
                        <Users size={14} color="#93c5fd" />
                        <span>{currentVehicle.seats} Seats</span>
                      </span>

                      <span className="spec-badge">
                        <Briefcase size={14} color="#93c5fd" />
                        <span>{currentVehicle.luggage || 3} Bags</span>
                      </span>

                      <span className="spec-badge">
                        <Settings size={14} color="#93c5fd" />
                        <span>{currentVehicle.ac ? 'Clean AC' : 'Manual'}</span>
                      </span>

                      <span className="spec-badge">
                        <Fuel size={14} color="#93c5fd" />
                        <span>Petrol</span>
                      </span>
                    </div>

                    {/* Driver & Feature Chips Row (From User's Dzire Card Reference) */}
                    <div className="card-chips-row">
                      {currentVehicle.driverName && (
                        <span className="driver-verified-chip">
                          <CheckCircle2 size={13} color="#10b981" />
                          <span>{currentVehicle.driverName} (★ {currentVehicle.rating || 4.9})</span>
                        </span>
                      )}
                      {(pick(currentVehicle.features) && Array.isArray(pick(currentVehicle.features)) && pick(currentVehicle.features).length > 0
                        ? pick(currentVehicle.features).slice(0, 3)
                        : ['Clean AC Cabin', 'Experienced Driver', 'Family Swift']
                      ).map((feat, idx) => (
                        <span className="feature-chip" key={idx}>
                          {feat === 'Family Sedan' ? 'Family Swift' : feat}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Right Column in Glass Monitor: Price & Book Vehicle Button */}
                  <div className="glass-cta-col">
                    <div className="price-box">
                      <div className="price-main">
                        <span className="currency">₹</span>
                        <strong className="amount">{currentVehicle.ratePerKm}</strong>
                        <span className="per">/km</span>
                      </div>
                      <div className="price-sub">
                        + ₹{currentVehicle.driverAllowance}/day Driver Allowance
                      </div>
                    </div>

                    <div className="action-row">
                      <button
                        type="button"
                        className="btn-book-now-white"
                        onClick={() =>
                          onBookVehicle({
                            bookingType: 'vehicle',
                            itemId: currentVehicle.id,
                            itemName: pick(currentVehicle.name),
                            vehicle: currentVehicle,
                            ratePerKm: currentVehicle.ratePerKm,
                            driverAllowance: currentVehicle.driverAllowance,
                            minKmPerDay: currentVehicle.minKmPerDay,
                          })
                        }
                      >
                        <span>Book Vehicle</span>
                        <ArrowRight size={16} />
                      </button>

                      <a
                        href={`https://wa.me/918824853820?text=${encodeURIComponent(`Namaste Balaji Tour! I want to book ${pick(currentVehicle.name)} (₹${currentVehicle.ratePerKm}/km). Please share quotation.`)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-slider-wa"
                        title="Instant WhatsApp Booking"
                        aria-label="WhatsApp Booking"
                      >
                        <MessageCircle size={18} />
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            )}
          </div>

          {/* Next Slide Button */}
          {count > 1 && (
            <button
              type="button"
              className="slider-nav-btn next"
              onClick={nextSlide}
              aria-label="Next Vehicle"
            >
              <ChevronRight size={24} />
            </button>
          )}
        </div>

        {/* Bottom Car Selector Tabs / Slider Indicators */}
        {count > 1 && (
          <div className="slider-dots-row">
            {filteredVehicles.map((v, i) => (
              <button
                key={v.id}
                type="button"
                className={`slider-dot-btn ${i === slideIndex ? 'active' : ''}`}
                onClick={() => setSlideIndex(i)}
                title={pick(v.name)}
                aria-label={pick(v.name)}
              >
                <span className="dot-pill">
                  <span className="dot-circle" />
                  {i === slideIndex && (
                    <span className="dot-car-name">
                      {pick(v.name).replace('Maruti ', '').replace('Toyota ', '').replace('Force ', '')}
                    </span>
                  )}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Live Dynamic Fare Calculator */}
        <div id="calculator" className="calculator-box">
          <div>
            <div className="eyebrow" style={{ background: 'rgba(245,158,11,0.18)', color: '#fbbf24' }}>
              <Calculator size={14} />
              <span>{t.fleet.calcEyebrow}</span>
            </div>
            <h3 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.1rem)', marginBottom: 8 }}>
              {t.fleet.calcTitle}
            </h3>
            <p style={{ color: '#cbd5e1', fontSize: '0.95rem' }}>{t.fleet.calcSubtitle}</p>

            <div className="calc-form-grid">
              <div className="field-group">
                <label>{t.fleet.selectVehicle}</label>
                <select
                  className="input-control"
                  value={calcForm.vehicleId}
                  onChange={(e) => setCalcForm((p) => ({ ...p, vehicleId: e.target.value }))}
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {pick(v.name)} (₹{v.ratePerKm}/km)
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label>{t.fleet.tripType}</label>
                <select
                  className="input-control"
                  value={calcForm.tripType}
                  onChange={(e) => setCalcForm((p) => ({ ...p, tripType: e.target.value }))}
                >
                  <option value="roundtrip">{t.fleet.roundtrip}</option>
                  <option value="oneway">{t.fleet.oneway}</option>
                  <option value="local">{t.fleet.local}</option>
                </select>
              </div>

              <div className="field-group">
                <label>{t.fleet.distance}</label>
                <input
                  type="number"
                  min="1"
                  max="5000"
                  step="1"
                  className="input-control"
                  value={calcForm.distanceKm}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCalcForm((p) => ({
                      ...p,
                      distanceKm: val === '' ? '' : Math.max(1, Number(val)),
                    }));
                  }}
                  onBlur={() =>
                    setCalcForm((p) => ({
                      ...p,
                      distanceKm: Math.max(1, Number(p.distanceKm) || 1),
                    }))
                  }
                />
              </div>

              <div className="field-group">
                <label>{t.fleet.days}</label>
                <input
                  type="number"
                  min="0"
                  max="30"
                  className="input-control"
                  value={calcForm.days}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCalcForm((p) => ({
                      ...p,
                      days: val === '' ? '' : Math.max(0, Number(val)),
                    }));
                  }}
                  onBlur={() =>
                    setCalcForm((p) => ({
                      ...p,
                      days: Math.max(0, Number(p.days) || 0),
                    }))
                  }
                />
              </div>
            </div>
          </div>

          <div className="calc-summary">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, color: '#fbbf24' }}>
                <Sparkles size={18} />
                <strong>{estimate ? pick(estimate.vehicleName) : t.fleet.calcTitle}</strong>
              </div>

              <div className="calc-row">
                <span>{t.fleet.billableKm}</span>
                <strong>{estimate ? `${estimate.billableKm} km` : '—'}</strong>
              </div>
              <div className="calc-row">
                <span>
                  {t.fleet.baseFare} (₹{estimate?.ratePerKm || 0}/km)
                </span>
                <strong>₹{estimate ? estimate.baseFare.toLocaleString('en-IN') : '0'}</strong>
              </div>
              <div className="calc-row">
                <span>
                  {t.fleet.driverAllowance} ({calcForm.days || 0} {t.fleet.day})
                </span>
                <strong>₹{estimate ? estimate.driverAllowance.toLocaleString('en-IN') : '0'}</strong>
              </div>

              <div className="calc-total">
                <span>{t.fleet.estimatedTotal}</span>
                <strong>₹{estimate ? estimate.totalEstimate.toLocaleString('en-IN') : '0'}</strong>
              </div>
              <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: 18 }}>
                {t.fleet.tollNote}
              </p>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={!estimate}
              onClick={() => {
                if (!estimate) return;
                const selectedVehicle = vehicles.find((v) => v.id === estimate.vehicleId);
                onBookVehicle({
                  bookingType: 'vehicle',
                  itemId: estimate.vehicleId,
                  itemName: `${pick(estimate.vehicleName)} (${calcForm.tripType}, ${calcForm.days || 0}d, ${estimate.billableKm}km)`,
                  vehicle: selectedVehicle,
                  ratePerKm: estimate.ratePerKm,
                  driverAllowance: selectedVehicle?.driverAllowance,
                  minKmPerDay: selectedVehicle?.minKmPerDay,
                  days: Number(calcForm.days) || 0,
                  estimatedAmount: estimate.totalEstimate,
                });
              }}
            >
              <CheckCircle2 size={18} />
              {t.fleet.bookWithEstimate}
            </button>
          </div>
        </div>
      </div>

      {/* Vehicle Details & Interior Modal */}
      <VehicleModal
        vehicle={detailsVehicle}
        onClose={() => setDetailsVehicle(null)}
        onBook={onBookVehicle}
      />
    </section >
  );
}
