import React, { useState, useEffect, useRef } from 'react';
import { X, CheckCircle2, MessageCircle, Calendar, ArrowDown, Sparkles, MapPin, ExternalLink } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';

const WHATSAPP_NUMBER = '918824853820';

export default function BookingModal({ bookingTarget, onClose, onSuccess }) {
  const { lang, t } = useLanguage();
  const isHindi = lang === 'hi';

  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    email: '',
    travelDate: '',
    travelers: 2,
    fromLocation: 'Jaipur, Rajasthan',
    toLocation: 'Delhi, India',
    tripType: 'oneway', // 'oneway' | 'roundtrip'
    notes: '',
  });

  const [fromSuggestions, setFromSuggestions] = useState([]);
  const [toSuggestions, setToSuggestions] = useState([]);
  const [showFromDropdown, setShowFromDropdown] = useState(false);
  const [showToDropdown, setShowToDropdown] = useState(false);
  const [fromCoords, setFromCoords] = useState(null);
  const [toCoords, setToCoords] = useState(null);
  const fromTimerRef = useRef(null);
  const toTimerRef = useRef(null);

  const [routeData, setRouteData] = useState({
    distanceKm: 280,
    durationText: '5 Hours',
    durationHours: 5,
    billableKm: 280,
    baseFare: 3360,
    driverAllowance: 300,
    totalAmount: 4200,
    source: 'estimate',
  });

  const [loadingRoute, setLoadingRoute] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdBooking, setCreatedBooking] = useState(null);

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const resolveVehicleRate = () => {
    const explicit = Number(bookingTarget?.ratePerKm || bookingTarget?.vehicle?.ratePerKm);
    if (explicit > 0) return explicit;
    const nameLower = `${bookingTarget?.itemName || ''} ${bookingTarget?.vehicle?.name?.en || ''}`.toLowerCase();
    const typeLower = (bookingTarget?.vehicle?.type || '').toLowerCase();
    if (nameLower.includes('swift') || nameLower.includes('dzire') || typeLower === 'sedan') return 11;
    if (nameLower.includes('innova') || nameLower.includes('crysta') || typeLower === 'suv') return 17;
    if (nameLower.includes('force') || nameLower.includes('trax') || nameLower.includes('cruiser') || typeLower === 'traveller') return 20;
    if (nameLower.includes('bus') || nameLower.includes('coach') || typeLower === 'bus') return 52;
    return 15;
  };

  const isVehicle = bookingTarget?.bookingType === 'vehicle';
  const ratePerKm = resolveVehicleRate();
  const driverAllowance = Number(bookingTarget?.driverAllowance ?? bookingTarget?.vehicle?.driverAllowance ?? 300);
  const minKmPerDay = Number(bookingTarget?.minKmPerDay || bookingTarget?.vehicle?.minKmPerDay || 250);
  const tripDays = bookingTarget?.days !== undefined && bookingTarget?.days !== '' ? Math.max(0, Number(bookingTarget.days) || 0) : 1;

  const fromRef = useRef(null);
  const toRef = useRef(null);

  useEffect(() => {
    if (bookingTarget) {
      setCreatedBooking(null);
      setError('');
      const tomorrow = new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0];
      setForm({
        customerName: '',
        phone: '',
        email: '',
        travelDate: tomorrow,
        travelers: bookingTarget.bookingType === 'vehicle' ? 4 : 2,
        fromLocation: 'Jaipur, Rajasthan',
        toLocation: 'Delhi, India',
        tripType: 'oneway',
        notes: '',
      });
      setFromCoords(null);
      setToCoords(null);
    }
  }, [bookingTarget]);

  // Recalculate route whenever fromLocation, toLocation, tripType, or rate changes
  useEffect(() => {
    if (!isVehicle || !form.fromLocation || !form.toLocation) return;

    let active = true;
    setLoadingRoute(true);

    const timer = setTimeout(() => {
      api
        .calculateRoute({
          from: form.fromLocation,
          to: form.toLocation,
          fromCoords,
          toCoords,
          ratePerKm,
          driverAllowance,
          minKmPerDay,
          tripType: form.tripType,
          days: tripDays,
        })
        .then((res) => {
          if (active && res) {
            const oneWayDist = Math.max(1, Number(res.distanceKm) || 280);
            const billableKm = form.tripType === 'roundtrip' ? oneWayDist * 2 : oneWayDist;
            const baseFare = Math.round(billableKm * ratePerKm);
            const driverTotal = Math.round(driverAllowance * tripDays);
            setRouteData({
              distanceKm: oneWayDist,
              durationText: res.durationText || '5 Hours',
              durationHours: res.durationHours || 5,
              billableKm,
              baseFare,
              driverAllowance: driverTotal,
              totalAmount: baseFare + driverTotal,
              source: res.source || 'road-engine',
            });
          }
        })
        .catch(() => { })
        .finally(() => {
          if (active) setLoadingRoute(false);
        });
    }, 350);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [form.fromLocation, form.toLocation, fromCoords, toCoords, form.tripType, ratePerKm, driverAllowance, minKmPerDay, tripDays, isVehicle]);

  // Autocomplete fetch for From Location (debounced)
  const handleFromChange = (val) => {
    setForm((p) => ({ ...p, fromLocation: val }));
    setFromCoords(null);
    setShowFromDropdown(true);
    if (fromTimerRef.current) clearTimeout(fromTimerRef.current);
    fromTimerRef.current = setTimeout(() => {
      api.searchPlaces(val).then((list) => {
        setFromSuggestions(list || []);
      }).catch(() => { });
    }, 220);
  };

  // Autocomplete fetch for To Location (debounced)
  const handleToChange = (val) => {
    setForm((p) => ({ ...p, toLocation: val }));
    setToCoords(null);
    setShowToDropdown(true);
    if (toTimerRef.current) clearTimeout(toTimerRef.current);
    toTimerRef.current = setTimeout(() => {
      api.searchPlaces(val).then((list) => {
        setToSuggestions(list || []);
      }).catch(() => { });
    }, 220);
  };

  const handleSwapLocations = () => {
    setForm((p) => ({
      ...p,
      fromLocation: p.toLocation,
      toLocation: p.fromLocation,
    }));
    setFromCoords(toCoords);
    setToCoords(fromCoords);
  };

  if (!bookingTarget) return null;

  // Package total if booking a tour package
  const packageTotal = bookingTarget.unitPrice
    ? bookingTarget.unitPrice * Math.max(1, Number(form.travelers) || 1)
    : 0;

  const finalEstimatedAmount = isVehicle
    ? routeData.totalAmount
    : packageTotal || bookingTarget.estimatedAmount || 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.travelDate || form.travelDate < todayStr) {
      setError(isHindi ? 'कृपया आज या आगे की यात्रा तिथि चुनें (पुरानी तारीख मान्य नहीं है)।' : 'Please select today or a future travel date.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const saved = await api.createBooking({
        bookingType: bookingTarget.bookingType || 'package',
        itemId: bookingTarget.itemId || 'custom',
        itemName: bookingTarget.itemName || 'Balaji Tour Booking',
        customerName: form.customerName,
        phone: form.phone,
        email: form.email,
        travelDate: form.travelDate,
        travelers: form.travelers,
        pickupCity: form.fromLocation,
        dropCity: form.toLocation,
        distanceKm: routeData.distanceKm,
        tripType: form.tripType,
        ratePerKm: isVehicle ? ratePerKm : 0,
        estimatedAmount: finalEstimatedAmount,
        notes: form.notes,
      });
      setCreatedBooking(saved);
      onSuccess?.(saved);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappUrl = createdBooking
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      `Namaste Balaji Tour & Travels! 🙏\nBooking Ref: ${createdBooking.id}\nVehicle: ${createdBooking.itemName}\nName: ${createdBooking.customerName}\nPhone: ${createdBooking.phone}\nTravel Date: ${createdBooking.travelDate}\nTravelers: ${createdBooking.travelers}\nFrom: ${createdBooking.pickupCity}\nTo: ${createdBooking.dropCity || form.toLocation}\nDistance: ${routeData.distanceKm} KM (${form.tripType === 'roundtrip' ? 'Round Trip' : 'One Way'})\nTravel Time: ${routeData.durationText}\nRate: ₹${ratePerKm}/KM\nTotal Amount: ₹${createdBooking.estimatedAmount}`
    )}`
    : '#';

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: 660 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 style={{ fontSize: '1.3rem', color: 'var(--navy)' }}>
              {createdBooking ? t.booking.successTitle : t.booking.title}
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 2 }}>
              {createdBooking ? t.booking.bookingId : t.booking.subtitle}
            </p>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {createdBooking ? (
            <div style={{ textAlign: 'center', padding: '12px 0' }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  background: 'var(--success-bg)',
                  color: 'var(--success)',
                  display: 'grid',
                  placeItems: 'center',
                  margin: '0 auto 14px',
                }}
              >
                <CheckCircle2 size={34} />
              </div>

              <div
                style={{
                  display: 'inline-block',
                  padding: '8px 20px',
                  borderRadius: 12,
                  background: 'var(--bg-warm)',
                  border: '1.5px dashed var(--primary)',
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.3rem',
                  fontWeight: 800,
                  color: 'var(--primary-dark)',
                  marginBottom: 12,
                }}
              >
                {createdBooking.id}
              </div>

              <p style={{ color: 'var(--text-muted)', marginBottom: 20, fontSize: '0.92rem' }}>
                {t.booking.successMsg}
              </p>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-whatsapp"
                >
                  <MessageCircle size={18} />
                  {t.booking.whatsappConfirm}
                </a>
                <button type="button" className="btn btn-outline" onClick={onClose}>
                  {t.booking.close}
                </button>
              </div>
            </div>
          ) : (
            <form className="form-stack" onSubmit={handleSubmit}>
              {/* Selected Vehicle / Service Banner */}
              <div
                style={{
                  background: 'var(--bg-warm)',
                  border: '1.5px solid var(--border-warm)',
                  borderRadius: 12,
                  padding: '10px 16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 8,
                }}
              >
                <div>
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', display: 'block' }}>
                    {t.booking.selectedItem}
                  </span>
                  <strong style={{ color: 'var(--navy)', fontSize: '1rem', display: 'block' }}>
                    {bookingTarget.itemName}
                  </strong>
                  {bookingTarget.vehicle?.availableCount !== undefined && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: '0.74rem',
                        color: (bookingTarget.vehicle.availableCount ?? 4) > 0 ? '#059669' : '#dc2626',
                        fontWeight: 700,
                        marginTop: 2,
                      }}
                    >
                      {(bookingTarget.vehicle.availableCount ?? 4) > 0
                        ? `🟢 ${bookingTarget.vehicle.availableCount} ${isHindi ? 'गाड़ियाँ तुरंत उपलब्ध' : 'Vehicles Available Today'}`
                        : `🟠 ${isHindi ? 'आज की बुकिंग फुल - कल के लिए उपलब्ध' : 'Book for Tomorrow'}`}
                    </span>
                  )}
                </div>

                {isVehicle ? (
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', display: 'block' }}>
                      {isHindi ? 'किराया दर' : 'Vehicle Charge'}
                    </span>
                    <strong style={{ color: 'var(--primary-dark)', fontSize: '1.18rem' }}>
                      ₹{ratePerKm}/KM
                    </strong>
                  </div>
                ) : (
                  bookingTarget.unitPrice && (
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', display: 'block' }}>
                        {isHindi ? 'पैकेज दर' : 'Package Rate'}
                      </span>
                      <strong style={{ color: 'var(--primary-dark)', fontSize: '1.15rem' }}>
                        ₹{bookingTarget.unitPrice.toLocaleString('en-IN')}{' '}
                        <small style={{ fontSize: '0.74rem' }}>/ person</small>
                      </strong>
                    </div>
                  )
                )}
              </div>

              {error && (
                <div
                  style={{
                    background: 'var(--danger-bg)',
                    color: 'var(--danger)',
                    padding: '8px 12px',
                    borderRadius: 10,
                    fontSize: '0.86rem',
                    fontWeight: 600,
                  }}
                >
                  {error}
                </div>
              )}

              {/* ALL-INDIA TRAVEL ROUTE CALCULATOR CARD (MATCHING USER SCREENSHOT) */}
              {isVehicle && (
                <div className="travel-route-card">
                  <div className="route-card-title">
                    <span>{isHindi ? 'ट्रैवल रूट व दूरी कैलकुलेटर' : 'Travel Booking Route'}</span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        style={{
                          background: form.tripType === 'oneway' ? '#2563eb' : '#1e293b',
                          color: '#fff',
                          border: 'none',
                          padding: '4px 10px',
                          borderRadius: 8,
                          fontSize: '0.74rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                        onClick={() => setForm((p) => ({ ...p, tripType: 'oneway' }))}
                      >
                        {isHindi ? 'वन वे (One Way)' : 'One Way'}
                      </button>
                      <button
                        type="button"
                        style={{
                          background: form.tripType === 'roundtrip' ? '#2563eb' : '#1e293b',
                          color: '#fff',
                          border: 'none',
                          padding: '4px 10px',
                          borderRadius: 8,
                          fontSize: '0.74rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                        onClick={() => setForm((p) => ({ ...p, tripType: 'roundtrip' }))}
                      >
                        {isHindi ? 'राउंड ट्रिप (आना-जाना)' : 'Round Trip'}
                      </button>
                    </div>
                  </div>

                  {/* From Location */}
                  <div className="route-input-group" ref={fromRef}>
                    <label>
                      <span className="dot-green" /> From Location (कहाँ से)
                    </label>
                    <input
                      required
                      type="text"
                      className="route-control-input"
                      value={form.fromLocation}
                      onChange={(e) => handleFromChange(e.target.value)}
                      onFocus={() => {
                        setShowFromDropdown(true);
                        api.searchPlaces(form.fromLocation).then((l) => setFromSuggestions(l || []));
                      }}
                      onBlur={() => setTimeout(() => setShowFromDropdown(false), 180)}
                      placeholder="e.g. Jaipur, Rajasthan"
                    />

                    {showFromDropdown && fromSuggestions.length > 0 && (
                      <ul className="route-dropdown-list">
                        {fromSuggestions.map((item, idx) => (
                          <li
                            key={idx}
                            className="route-dropdown-item"
                            onMouseDown={() => {
                              setForm((p) => ({ ...p, fromLocation: item.label }));
                              setFromCoords(item.lat && item.lon ? { lat: item.lat, lon: item.lon } : null);
                              setShowFromDropdown(false);
                            }}
                          >
                            <span className="dot-green" style={{ width: 6, height: 6 }} />
                            <span>{item.label}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Swap Arrow */}
                  <div className="route-arrow-divider">
                    <button
                      type="button"
                      className="route-arrow-btn"
                      onClick={handleSwapLocations}
                      title="Swap From and To"
                    >
                      <ArrowDown size={14} />
                    </button>
                  </div>

                  {/* To Location */}
                  <div className="route-input-group" ref={toRef}>
                    <label>
                      <span className="dot-red" /> To Location (कहाँ तक)
                    </label>
                    <input
                      required
                      type="text"
                      className="route-control-input"
                      value={form.toLocation}
                      onChange={(e) => handleToChange(e.target.value)}
                      onFocus={() => {
                        setShowToDropdown(true);
                        api.searchPlaces(form.toLocation).then((l) => setToSuggestions(l || []));
                      }}
                      onBlur={() => setTimeout(() => setShowToDropdown(false), 180)}
                      placeholder="e.g. Delhi, India / Khatu Shyam / Neem Karoli"
                    />

                    {showToDropdown && toSuggestions.length > 0 && (
                      <ul className="route-dropdown-list">
                        {toSuggestions.map((item, idx) => (
                          <li
                            key={idx}
                            className="route-dropdown-item"
                            onMouseDown={() => {
                              setForm((p) => ({ ...p, toLocation: item.label }));
                              setToCoords(item.lat && item.lon ? { lat: item.lat, lon: item.lon } : null);
                              setShowToDropdown(false);
                            }}
                          >
                            <span className="dot-red" style={{ width: 6, height: 6 }} />
                            <span>{item.label}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Route Stats Grid (Distance, Estimated Time, Rate per KM, Total Amount) */}
                  <div className="route-stats-box">
                    <div className="route-stat-line">
                      <span>Distance</span>
                      <strong>
                        {loadingRoute ? 'Calculating...' : `${routeData.distanceKm} KM`}
                        {form.tripType === 'roundtrip' && (
                          <small style={{ fontSize: '0.74rem', color: '#94a3b8', marginLeft: 6 }}>
                            (Round: {routeData.distanceKm * 2} KM)
                          </small>
                        )}
                      </strong>
                    </div>

                    <div className="route-stat-line">
                      <span>Estimated Time</span>
                      <strong>{loadingRoute ? '...' : routeData.durationText}</strong>
                    </div>

                    <div className="route-stat-line">
                      <span>Rate per KM</span>
                      <strong>₹{ratePerKm}</strong>
                    </div>

                    <div className="route-stat-line total-line">
                      <span style={{ fontWeight: 700 }}>Total Amount</span>
                      <strong>
                        {loadingRoute ? '...' : `₹${routeData.totalAmount.toLocaleString('en-IN')}`}
                      </strong>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
                    <div className="auto-calc-pill" style={{ marginTop: 0 }}>
                      <Sparkles size={13} />
                      <span>
                        {routeData.source === 'google-maps-api'
                          ? 'Google Maps Live Distance'
                          : routeData.source === 'osrm-live-highways'
                            ? 'Live GPS Highway Route'
                            : routeData.source === 'road-engine'
                              ? 'India Road Route Estimate'
                              : 'Estimated Route (Pick Suggestion)'}
                      </span>
                    </div>

                    {form.fromLocation && form.toLocation && (
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(form.fromLocation)}&destination=${encodeURIComponent(form.toLocation)}&travelmode=driving`}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          color: '#60a5fa',
                          textDecoration: 'none',
                          padding: '4px 10px',
                          borderRadius: 999,
                          background: 'rgba(59, 130, 246, 0.14)',
                          border: '1px solid rgba(59, 130, 246, 0.3)',
                        }}
                      >
                        <MapPin size={12} />
                        <span>{isHindi ? 'Google Maps पर देखें' : 'Track on Google Maps'}</span>
                        <ExternalLink size={11} />
                      </a>
                    )}
                  </div>

                  <p className="route-disclaimer">
                    {isHindi
                      ? 'सभी शहरों व तीर्थ स्थलों की सड़क दूरी लाइव GPS / हाईवे रूट के अनुसार निकाली गई है।'
                      : 'Highway road distance & duration calculated live for cities, towns & temples across India.'}
                  </p>
                </div>
              )}

              {/* Customer Contact Details */}
              <div className="form-row-2">
                <div className="field-group">
                  <label>{t.booking.fullName}</label>
                  <input
                    required
                    type="text"
                    className="input-control"
                    value={form.customerName}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        customerName: e.target.value.replace(/[^a-zA-Z\s\u0900-\u097F]/g, ''),
                      }))
                    }
                    placeholder="e.g. Vikas Sharma"
                  />
                </div>
                <div className="field-group">
                  <label>{t.booking.phone}</label>
                  <input
                    required
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    pattern="[0-9]{10}"
                    className="input-control"
                    value={form.phone}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))
                    }
                    placeholder="10-digit Number"
                  />
                </div>
              </div>

              {/* Travel Date & Travelers */}
              <div className="form-row-2">
                <div className="field-group">
                  <label>{t.booking.travelDate}</label>
                  <input
                    required
                    type="date"
                    min={todayStr}
                    className="input-control"
                    value={form.travelDate}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm((p) => ({
                        ...p,
                        travelDate: val && val < todayStr ? todayStr : val,
                      }));
                    }}
                  />
                </div>
                <div className="field-group">
                  <label>{t.booking.travelers}</label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    className="input-control"
                    value={form.travelers}
                    onChange={(e) => setForm((p) => ({ ...p, travelers: Number(e.target.value) }))}
                  />
                </div>
              </div>

              {/* Special Requests */}
              <div className="field-group">
                <label>{t.booking.notes}</label>
                <textarea
                  rows="2"
                  className="input-control"
                  value={form.notes}
                  onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                  placeholder={
                    isHindi
                      ? 'कोई विशेष अनुरोध (होटल, रूट प्राथमिकता, सामान आदि)...'
                      : 'Special requests (preferred route, extra luggage, etc.)...'
                  }
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <Calendar size={18} />
                {submitting
                  ? t.booking.submitting
                  : `${t.booking.confirmBtn} (₹${finalEstimatedAmount.toLocaleString('en-IN')})`}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
