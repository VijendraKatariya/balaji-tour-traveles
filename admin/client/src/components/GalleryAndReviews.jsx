import React, { useState, useEffect, useCallback } from 'react';
import { Camera, Star, Send, X, ArrowRight, ChevronLeft, ChevronRight, CheckCircle2, Award } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';

const GALLERY_ITEMS = [
  {
    src: '/images/tour-pilgrimage.jpg',
    title: { en: 'Salasar & Mehandipur Balaji Dham', hi: 'सालासर और मेहंदीपुर बालाजी धाम' },
  },
  {
    src: '/images/tour-rajasthan.jpg',
    title: { en: 'Royal Jaipur & Amber Fort', hi: 'शाही जयपुर और आमेर किला' },
  },
  {
    src: '/images/hero-banner.jpg',
    title: { en: 'Golden Hour Aravalli Heritage', hi: 'अरावली हेरिटेज दर्शनीय स्थल' },
  },
  {
    src: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=80',
    title: { en: 'Himalayan Peaks & Kedarnath Yatra', hi: 'हिमालय और केदारनाथ यात्रा' },
  },
];

export default function GalleryAndReviews({ reviews, packages, onReviewAdded, onToast, onViewAllReviews }) {
  const { t, pick, lang } = useLanguage();
  const isHindi = lang === 'hi';
  const [lightbox, setLightbox] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    city: '',
    rating: 5,
    packageName: '',
    comment: '',
  });

  // Top 5-star reviews slider state
  const topRatedReviews = [...reviews].sort((a, b) => (Number(b.rating) || 5) - (Number(a.rating) || 5));
  const [reviewIndex, setReviewIndex] = useState(0);
  const [isReviewPaused, setIsReviewPaused] = useState(false);
  const reviewCount = topRatedReviews.length;

  const nextReview = useCallback(() => {
    setReviewIndex((prev) => (reviewCount > 0 ? (prev + 1) % reviewCount : 0));
  }, [reviewCount]);

  const prevReview = useCallback(() => {
    setReviewIndex((prev) => (reviewCount > 0 ? (prev - 1 + reviewCount) % reviewCount : 0));
  }, [reviewCount]);

  useEffect(() => {
    if (isReviewPaused || reviewCount <= 1) return;
    const timer = setInterval(nextReview, 4500);
    return () => clearInterval(timer);
  }, [isReviewPaused, nextReview, reviewCount]);

  // Current pair of reviews for desktop view (or 1 on mobile)
  const currentPair = reviewCount > 0 ? [
    topRatedReviews[reviewIndex],
    reviewCount > 1 ? topRatedReviews[(reviewIndex + 1) % reviewCount] : null,
  ].filter(Boolean) : [];

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const destinationVal = form.packageName.trim() || (isHindi ? 'बालाजी टूर एंड ट्रैवल्स' : 'Balaji Tour & Travels');
      const created = await api.createReview({
        ...form,
        packageName: destinationVal,
      });
      onReviewAdded(created);
      setForm({ name: '', city: '', rating: 5, packageName: '', comment: '' });
      onToast(t.galleryReviews.submitReview + ' ✓');
    } catch (err) {
      onToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="gallery" className="section section-warm">
      <div className="container">
        <div className="section-header">
          <div className="eyebrow">
            <Camera size={14} />
            <span>{t.galleryReviews.eyebrow}</span>
          </div>
          <h2 className="section-title">{t.galleryReviews.title}</h2>
          <p className="section-subtitle">{t.galleryReviews.subtitle}</p>
        </div>

        <div className="gallery-grid">
          {GALLERY_ITEMS.map((item, idx) => (
            <button
              key={idx}
              type="button"
              className="gallery-item"
              onClick={() => setLightbox(item)}
            >
              <img
                src={item.src}
                alt={pick(item.title)}
                onError={(e) => {
                  e.currentTarget.src = '/images/tour-rajasthan.jpg';
                }}
              />
              <span className="gallery-caption">{pick(item.title)}</span>
            </button>
          ))}
        </div>

        <div className="reviews-layout">
          {/* ========================================================
              TOP 5-STAR REVIEWS SLIDER (AUTO-PLAYING CAROUSEL)
             ======================================================== */}
                    < div
            className = "reviews-slider-box"
            onMouseEnter = {() => setIsReviewPaused(true)}
                  onMouseLeave={() => setIsReviewPaused(false)}
          >
                  {/* Slider Header with 5.0 Rating Badge & Controls */}
                  <div className="reviews-slider-topbar">
                    <div className="reviews-top-badge">
                      <div className="stars-mini">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} size={14} fill="#f59e0b" color="#f59e0b" />
                        ))}
                      </div>
                          <strong className="badge-rating-text">5.0 Top Rated</strong>
                          <span className="badge-sub-text">({reviews.length}+ Traveler Reviews)</span>
                      </div>

                      {reviewCount > 1 && (
                        <div className="rev-slider-controls">
                          <button
                            type="button"
                            className="rev-arrow-btn"
                            onClick={prevReview}
                            aria-label="Previous Review"
                          >
                            <ChevronLeft size={18} />
                          </button>
                          <span className="slider-counter">
                            {reviewIndex + 1} / {reviewCount}
                          </span>
                          <button
                            type="button"
                            className="rev-arrow-btn"
                            onClick={nextReview}
                            aria-label="Next Review"
                          >
                            <ChevronRight size={18} />
                          </button>
                        </div>
              )}
                  </div>

                    {/* Slider Content Grid */}
                    <div className="reviews-slider-grid">
                      {currentPair.map((rev) => (
                        <article key={rev.id} className="review-card top-rated-card">
                          <div className="review-card-top">
                            <div className="review-stars">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  size={15}
                                  fill={i < (rev.rating || 5) ? '#f59e0b' : 'none'}
                                  color="#f59e0b"
                                />
                              ))}
                              <span className="card-rating-digit">{Number(rev.rating || 5).toFixed(1)}</span>
                            </div>

                            <span className="verified-traveller-pill">
                              <CheckCircle2 size={12} color="#10b981" />
                              <span>Verified</span>
                            </span>
                          </div>

                          <p className="review-comment-text">
                            "{rev.comment}"
                          </p>

                          <div className="review-card-footer">
                            <div className="author-info-group">
                              <div className="author-avatar-circle">
                                {rev.name ? rev.name.charAt(0).toUpperCase() : 'B'}
                              </div>
                              <div>
                                <strong className="author-name-text">
                                  {rev.name}
                                </strong>
                                <span className="author-city-text"> • {rev.city}</span>
                              </div>
                            </div>

                            <div className="review-destination-tag">
                              <span>📍 {rev.packageName || (isHindi ? 'बालाजी टूर एंड ट्रैवल्स' : 'Balaji Tour & Travels')}</span>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>

                    {/* Pagination Indicators / Dots */}
                    {reviewCount > 1 && (
                      <div className="reviews-slider-dots">
                        {topRatedReviews.slice(0, Math.min(reviewCount, 8)).map((r, i) => (
                          <button
                            key={r.id || i}
                            type="button"
                            className={`rev-dot-btn ${i === reviewIndex ? 'active' : ''}`}
                            onClick={() => setReviewIndex(i)}
                            aria-label={`Jump to review ${i + 1}`}
                          />
                        ))}
                      </div>
                    )}

                    {/* "See More Reviews" Button */}
                    <div className="reviews-footer-action">
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={onViewAllReviews}
                      >
                        <span>
                          {reviews.length > 4
                            ? `${t.galleryReviews.seeMore} (${reviews.length} ${t.galleryReviews.filterAll || 'Reviews'})`
                            : t.galleryReviews.seeAllReviews}
                        </span>
                        <ArrowRight size={16} />
                      </button>
                    </div>
                  </div>

                  <form className="review-form-card form-stack" onSubmit={handleReviewSubmit}>
                    <h3 style={{ fontSize: '1.22rem', color: 'var(--navy)' }}>
                      {t.galleryReviews.writeReview}
                    </h3>

                    <div className="form-row-2">
                      <div className="field-group">
                        <label>{t.galleryReviews.yourName}</label>
                        <input
                          required
                          type="text"
                          className="input-control"
                          value={form.name}
                          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value.replace(/[^a-zA-Z\s\u0900-\u097F]/g, '') }))}
                          placeholder="Enter your Name"
                        />
                      </div>
                      <div className="field-group">
                        <label>{t.galleryReviews.yourCity}</label>
                        <input
                          required
                          type="text"
                          className="input-control"
                          value={form.city}
                          onChange={(e) => setForm((p) => ({ ...p, city: e.target.value.replace(/[^a-zA-Z\s\u0900-\u097F]/g, '') }))}
                          placeholder="Kotputli "
                        />
                      </div>
                    </div>

                    <div className="field-group">
                      <label>{t.galleryReviews.selectTrip}</label>
                      <input
                        required
                        type="text"
                        list="popular-destinations-list"
                        className="input-control"
                        value={form.packageName}
                        onChange={(e) => setForm((p) => ({ ...p, packageName: e.target.value }))}
                        placeholder={t.galleryReviews.tripPlaceholder}
                      />
                      <datalist id="popular-destinations-list">
                        <option value={isHindi ? 'खाटू श्याम जी दर्शन' : 'Khatu Shyam Ji Darshan'} />
                        <option value={isHindi ? 'सालासर बालाजी धाम' : 'Salasar Balaji Dham'} />
                        <option value={isHindi ? 'मेहंदीपुर बालाजी दर्शन' : 'Mehandipur Balaji Darshan'} />
                        <option value={isHindi ? 'शाही राजस्थान (जयपुर, पुष्कर, उदयपुर)' : 'Royal Rajasthan (Jaipur & Udaipur)'} />
                        <option value={isHindi ? 'केदारनाथ & बद्रीनाथ धाम यात्रा' : 'Kedarnath & Badrinath Dham Yatra'} />
                        <option value={isHindi ? 'अयोध्या राम मंदिर दर्शन' : 'Ayodhya Ram Mandir Darshan'} />
                        <option value={isHindi ? 'कोटपूतली से दिल्ली / जयपुर कैब' : 'Kotputli to Delhi / Jaipur Cab'} />
                        <option value={isHindi ? 'मनाली & शिमला टूर' : 'Manali & Shimla Tour'} />
                        {packages.map((p) => (
                          <option key={p.id} value={pick(p.title)} />
                        ))}
                      </datalist>

                      {/* Quick Destination Selectors */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                        {[
                          isHindi ? 'खाटू श्याम जी' : 'Khatu Shyam Ji',
                          isHindi ? 'सालासर बालाजी' : 'Salasar Balaji',
                          isHindi ? 'मेहंदीपुर बालाजी' : 'Mehandipur Balaji',
                          isHindi ? 'जयपुर टूर' : 'Jaipur Tour',
                          isHindi ? 'केदारनाथ यात्रा' : 'Kedarnath Dham',
                          isHindi ? 'कोटपूतली कैब' : 'Kotputli Cab',
                        ].map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => setForm((p) => ({ ...p, packageName: tag }))}
                            style={{
                              fontSize: '0.74rem',
                              padding: '3px 8px',
                              borderRadius: 12,
                              border: '1px solid var(--border)',
                              background: form.packageName === tag ? 'var(--primary)' : 'rgba(235, 102, 15, 0.08)',
                              color: form.packageName === tag ? '#fff' : 'var(--navy)',
                              cursor: 'pointer',
                              fontWeight: 500,
                              transition: 'all 0.15s ease',
                            }}
                          >
                            + {tag}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="field-group">
                      <label>{t.galleryReviews.rating}</label>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setForm((p) => ({ ...p, rating: star }))}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              cursor: 'pointer',
                              padding: 2,
                            }}
                          >
                            <Star
                              size={24}
                              fill={star <= form.rating ? '#f59e0b' : 'none'}
                              color="#f59e0b"
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="field-group">
                      <label>{t.galleryReviews.comment}</label>
                      <textarea
                        required
                        rows="3"
                        className="input-control"
                        value={form.comment}
                        onChange={(e) => setForm((p) => ({ ...p, comment: e.target.value }))}
                        placeholder={t.galleryReviews.comment}
                      />
                    </div>

                    <button type="submit" className="btn btn-primary" disabled={submitting}>
                      <Send size={16} />
                      {submitting ? t.galleryReviews.submitting : t.galleryReviews.submitReview}
                    </button>
                  </form>
                </div>
              </div>

      { lightbox && (
                <div className="modal-backdrop" onClick={() => setLightbox(null)}>
                  <div
                    style={{
                      position: 'relative',
                      maxWidth: 860,
                      width: '100%',
                      borderRadius: 20,
                      overflow: 'hidden',
                      background: '#0f172a',
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      className="icon-close-btn"
                      onClick={() => setLightbox(null)}
                      style={{ position: 'absolute', top: 14, right: 14, zIndex: 5 }}
                    >
                      <X size={18} />
                    </button>
                    <img
                      src={lightbox.src}
                      alt={pick(lightbox.title)}
                      style={{ width: '100%', maxHeight: '78vh', objectFit: 'cover' }}
                      onError={(e) => {
                        e.currentTarget.src = '/images/tour-rajasthan.jpg';
                      }}
                    />
                    <div style={{ padding: '16px 20px', color: '#fff', fontWeight: 700 }}>
                      {pick(lightbox.title)}
                    </div>
                  </div>
                </div>
              )}
          </section>
          );
}
