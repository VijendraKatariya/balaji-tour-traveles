import React from 'react';
import { MapPin, Clock, Star, CheckCircle2, Search, RotateCcw, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { resolveImageUrl } from '../services/api';

const CATEGORIES = ['all', 'pilgrimage', 'heritage', 'hills', 'beach'];

export default function TourPackages({
  packages,
  loading,
  filters,
  setFilters,
  onSelectPackage,
  onBookPackage,
}) {
  const { t, pick } = useLanguage();

  const resetFilters = () => {
    setFilters({ category: 'all', search: '', maxPrice: 25000, sort: 'featured' });
  };

  return (
    <section id="packages" className="section section-warm">
      <div className="container">
        <div className="section-header">
          <div className="eyebrow">
            <Sparkles size={14} />
            <span>{t.packages.eyebrow}</span>
          </div>
          <h2 className="section-title">{t.packages.title}</h2>
          <p className="section-subtitle">{t.packages.subtitle}</p>
        </div>

        <div className="filter-panel">
          <div className="category-pills">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`pill-btn ${filters.category === cat ? 'active' : ''}`}
                onClick={() => setFilters((prev) => ({ ...prev, category: cat }))}
              >
                {t.categories[cat]}
              </button>
            ))}
          </div>

          <div className="filter-controls">
            <div className="field-group">
              <label>{t.packages.searchLabel}</label>
              <div style={{ position: 'relative' }}>
                <Search
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#64748b',
                  }}
                />
                <input
                  type="text"
                  className="input-control"
                  style={{ paddingLeft: 38 }}
                  value={filters.search}
                  onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                  placeholder={t.hero.searchPlaceholder}
                />
              </div>
            </div>

            <div className="field-group">
              <div className="range-row">
                <label>{t.packages.budgetLabel}</label>
                <strong style={{ color: 'var(--primary-dark)', fontSize: '0.9rem' }}>
                  ₹{Number(filters.maxPrice).toLocaleString('en-IN')}
                </strong>
              </div>
              <input
                type="range"
                min="5000"
                max="30000"
                step="500"
                value={filters.maxPrice}
                onChange={(e) => setFilters((prev) => ({ ...prev, maxPrice: Number(e.target.value) }))}
              />
            </div>

            <div className="field-group">
              <label>{t.packages.sortLabel}</label>
              <select
                className="input-control"
                value={filters.sort}
                onChange={(e) => setFilters((prev) => ({ ...prev, sort: e.target.value }))}
              >
                <option value="featured">{t.packages.sortFeatured}</option>
                <option value="price-asc">{t.packages.sortPriceAsc}</option>
                <option value="price-desc">{t.packages.sortPriceDesc}</option>
                <option value="rating">{t.packages.sortRating}</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-muted)' }}>
            Loading tour packages...
          </div>
        ) : packages.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '56px 20px',
              background: '#fff',
              borderRadius: '18px',
              border: '1px solid var(--border)',
            }}
          >
            <p style={{ marginBottom: 16, fontWeight: 600, color: 'var(--text-muted)' }}>
              {t.packages.noResults}
            </p>
            <button type="button" className="btn btn-outline btn-sm" onClick={resetFilters}>
              <RotateCcw size={15} />
              {t.packages.resetFilters}
            </button>
          </div>
        ) : (
          <div className="cards-grid">
            {packages.map((pkg) => {
              const highlights = pick(pkg.highlights) || [];
              return (
                <article key={pkg.id} className="package-card">
                  <div className="card-media">
                    <img
                      src={resolveImageUrl(pkg.image)}
                      alt={pick(pkg.title)}
                      onError={(e) => {
                        e.currentTarget.src = '/images/tour-pilgrimage.jpg';
                      }}
                    />
                    <span className="card-badge">{pick(pkg.badge)}</span>
                    <span className="card-rating">
                      <Star size={14} fill="#f59e0b" color="#f59e0b" />
                      {pkg.rating} ({pkg.reviewsCount})
                    </span>
                  </div>

                  <div className="card-body">
                    <div className="card-meta">
                      <span>
                        <MapPin size={14} color="#ea580c" />
                        {pick(pkg.location)}
                      </span>
                      <span>
                        <Clock size={14} color="#ea580c" />
                        {pick(pkg.duration)}
                      </span>
                    </div>

                    <h3 className="card-title">{pick(pkg.title)}</h3>
                    <p className="card-desc">{pick(pkg.description)}</p>

                    <ul className="card-highlights">
                      {highlights.slice(0, 3).map((item, i) => (
                        <li key={i}>
                          <CheckCircle2 size={14} color="#059669" style={{ flexShrink: 0 }} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="card-footer">
                      <div className="price-block">
                        {pkg.originalPrice > pkg.price && (
                          <span className="old-price">
                            ₹{Number(pkg.originalPrice).toLocaleString('en-IN')}
                          </span>
                        )}
                        <span className="current-price">
                          ₹{Number(pkg.price).toLocaleString('en-IN')}
                        </span>{' '}
                        <span className="price-unit">{t.packages.perPerson}</span>
                      </div>

                      <div className="card-actions">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => onSelectPackage(pkg)}
                        >
                          {t.packages.viewDetails}
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            onBookPackage({
                              bookingType: 'package',
                              itemId: pkg.id,
                              itemName: pick(pkg.title),
                              unitPrice: pkg.price,
                            })
                          }
                        >
                          {t.packages.bookPackage}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
