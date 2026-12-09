import React from 'react';
import { X, MapPin, Clock, Star, CheckCircle2, CalendarCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { resolveImageUrl } from '../services/api';

export default function PackageModal({ pkg, onClose, onBook }) {
  const { t, pick } = useLanguage();
  if (!pkg) return null;

  const highlights = pick(pkg.highlights) || [];
  const inclusions = pick(pkg.inclusions) || [];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: 760 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="eyebrow" style={{ marginBottom: 8 }}>
              {pick(pkg.badge)}
            </span>
            <h3 style={{ fontSize: '1.45rem', color: 'var(--navy)' }}>{pick(pkg.title)}</h3>
            <div className="card-meta" style={{ marginTop: 8, marginBottom: 0 }}>
              <span>
                <MapPin size={15} color="#ea580c" /> {pick(pkg.location)}
              </span>
              <span>
                <Clock size={15} color="#ea580c" /> {pick(pkg.duration)}
              </span>
              <span>
                <Star size={15} fill="#f59e0b" color="#f59e0b" /> {pkg.rating} ({pkg.reviewsCount})
              </span>
            </div>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div style={{ borderRadius: 14, overflow: 'hidden', height: 240, marginBottom: 20 }}>
            <img
              src={resolveImageUrl(pkg.image)}
              alt={pick(pkg.title)}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={(e) => {
                e.currentTarget.src = '/images/tour-pilgrimage.jpg';
              }}
            />
          </div>

          <p style={{ color: 'var(--text)', marginBottom: 22 }}>{pick(pkg.description)}</p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: 18,
              marginBottom: 24,
            }}
          >
            <div style={{ background: '#fff7ed', padding: 16, borderRadius: 14, border: '1px solid #fed7aa' }}>
              <h4 style={{ marginBottom: 10, color: 'var(--navy)' }}>{t.packages.highlightsTitle}</h4>
              <ul className="card-highlights" style={{ marginBottom: 0 }}>
                {highlights.map((h, i) => (
                  <li key={i}>
                    <CheckCircle2 size={15} color="#ea580c" style={{ flexShrink: 0 }} />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div style={{ background: '#f0fdf4', padding: 16, borderRadius: 14, border: '1px solid #bbf7d0' }}>
              <h4 style={{ marginBottom: 10, color: 'var(--navy)' }}>{t.packages.inclusionsTitle}</h4>
              <ul className="card-highlights" style={{ marginBottom: 0 }}>
                {inclusions.map((inc, i) => (
                  <li key={i}>
                    <CheckCircle2 size={15} color="#059669" style={{ flexShrink: 0 }} />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {Array.isArray(pkg.itinerary) && pkg.itinerary.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <h4 style={{ fontSize: '1.1rem', color: 'var(--navy)' }}>{t.packages.itineraryTitle}</h4>
              <div className="itinerary-list">
                {pkg.itinerary.map((step) => (
                  <div key={step.day} className="itinerary-step">
                    <span className="day-pill">Day {step.day}</span>
                    <div>
                      <strong style={{ display: 'block', marginBottom: 4, color: 'var(--navy)' }}>
                        {pick(step.title)}
                      </strong>
                      <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                        {pick(step.detail)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 14,
              paddingTop: 18,
              borderTop: '1px solid var(--border)',
            }}
          >
            <div className="price-block">
              {pkg.originalPrice > pkg.price && (
                <span className="old-price">₹{Number(pkg.originalPrice).toLocaleString('en-IN')}</span>
              )}
              <span className="current-price" style={{ fontSize: '1.65rem' }}>
                ₹{Number(pkg.price).toLocaleString('en-IN')}
              </span>{' '}
              <span className="price-unit">{t.packages.perPerson}</span>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onClose();
                onBook({
                  bookingType: 'package',
                  itemId: pkg.id,
                  itemName: pick(pkg.title),
                  unitPrice: pkg.price,
                });
              }}
            >
              <CalendarCheck size={18} />
              {t.packages.bookPackage}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
