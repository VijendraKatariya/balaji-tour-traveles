import React, { useState, useMemo } from 'react';
import { ArrowLeft, Star, Search, Filter, MessageSquarePlus, CheckCircle2, MapPin, Calendar, ThumbsUp } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';

export default function AllReviewsPage({ reviews, packages, onBack, onReviewAdded, onToast }) {
  const { t, pick, lang } = useLanguage();
  const isHindi = lang === 'hi';

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRating, setSelectedRating] = useState('all'); // 'all' | '5' | '4' | '3' | '2' | '1'
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'highest' | 'lowest'
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: '',
    city: '',
    rating: 5,
    packageName: '',
    comment: '',
  });

  // Calculate review stats
  const stats = useMemo(() => {
    const total = reviews.length;
    if (total === 0) return { avg: '5.0', total: 0, fiveStarCount: 0 };
    const sum = reviews.reduce((acc, r) => acc + (Number(r.rating) || 5), 0);
    const avg = (sum / total).toFixed(1);
    const fiveStarCount = reviews.filter((r) => Number(r.rating) === 5).length;
    return { avg, total, fiveStarCount };
  }, [reviews]);

  // Filtered and sorted reviews
  const filteredReviews = useMemo(() => {
    return reviews
      .filter((rev) => {
        if (selectedRating !== 'all' && Number(rev.rating) !== Number(selectedRating)) {
          return false;
        }
        if (searchTerm.trim()) {
          const q = searchTerm.trim().toLowerCase();
          const matchName = rev.name?.toLowerCase().includes(q);
          const matchCity = rev.city?.toLowerCase().includes(q);
          const matchDest = rev.packageName?.toLowerCase().includes(q);
          const matchComment = rev.comment?.toLowerCase().includes(q);
          return matchName || matchCity || matchDest || matchComment;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'highest') return (b.rating || 5) - (a.rating || 5);
        if (sortBy === 'lowest') return (a.rating || 5) - (b.rating || 5);
        // newest first by createdAt / id
        return (b.createdAt || '').localeCompare(a.createdAt || '');
      });
  }, [reviews, selectedRating, searchTerm, sortBy]);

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
      setShowReviewForm(false);
      onToast(t.galleryReviews.submitReview + ' ✓');
    } catch (err) {
      onToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return isHindi ? 'हाल ही में' : 'Recently';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString(isHindi ? 'hi-IN' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return isHindi ? 'हाल ही में' : 'Recently';
    }
  };

  return (
    <div className="all-reviews-page" style={{ paddingTop: 90, minHeight: '100vh', background: 'var(--warm-bg, #fbf8f5)' }}>
      {/* Top Breadcrumb & Back bar */}
      <div className="container" style={{ marginBottom: 20 }}>
        <button
          type="button"
          onClick={onBack}
          className="btn btn-outline btn-sm"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            borderRadius: 20,
            background: 'var(--surface)',
            boxShadow: 'var(--shadow-sm)',
            fontWeight: 600,
          }}
        >
          <ArrowLeft size={16} />
          <span>{t.galleryReviews.backToHome}</span>
        </button>
      </div>

      {/* Hero Header */}
      <div className="container" style={{ marginBottom: 32 }}>
        <div
          style={{
            background: 'linear-gradient(135deg, var(--navy, #1e293b) 0%, #0f172a 100%)',
            color: '#fff',
            borderRadius: 'var(--radius-lg, 16px)',
            padding: '36px 32px',
            boxShadow: 'var(--shadow-md)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div style={{ maxWidth: 640 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 12px',
                borderRadius: 20,
                background: 'rgba(235, 102, 15, 0.25)',
                color: '#f97316',
                fontSize: '0.82rem',
                fontWeight: 600,
                marginBottom: 14,
              }}
            >
              <Star size={14} fill="#f97316" color="#f97316" />
              <span>{t.galleryReviews.eyebrow}</span>
            </div>
            <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', fontWeight: 800, marginBottom: 12, lineHeight: 1.25 }}>
              {t.galleryReviews.allReviewsTitle}
            </h1>
            <p style={{ color: 'rgba(255, 255, 255, 0.82)', fontSize: '0.98rem', lineHeight: 1.5, marginBottom: 24 }}>
              {t.galleryReviews.allReviewsSubtitle}
            </p>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setShowReviewForm((v) => !v)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 20px',
                borderRadius: 25,
                fontWeight: 600,
                boxShadow: '0 4px 14px rgba(235, 102, 15, 0.4)',
              }}
            >
              <MessageSquarePlus size={18} />
              <span>{showReviewForm ? (isHindi ? 'फॉर्म बंद करें' : 'Close Form') : t.galleryReviews.writeYourReview}</span>
            </button>
          </div>

          {/* Stats Badges */}
          <div
            style={{
              display: 'flex',
              gap: 16,
              flexWrap: 'wrap',
              marginTop: 28,
              paddingTop: 24,
              borderTop: '1px solid rgba(255, 255, 255, 0.12)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'rgba(245, 158, 11, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#f59e0b',
                  fontSize: '1.2rem',
                  fontWeight: 800,
                }}
              >
                ★
              </div>
              <div>
                <strong style={{ fontSize: '1.3rem', display: 'block', lineHeight: 1.1 }}>{stats.avg} / 5.0</strong>
                <span style={{ fontSize: '0.78rem', color: 'rgba(255, 255, 255, 0.7)' }}>{t.galleryReviews.avgRating}</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'rgba(59, 130, 246, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#60a5fa',
                }}
              >
                <ThumbsUp size={20} />
              </div>
              <div>
                <strong style={{ fontSize: '1.3rem', display: 'block', lineHeight: 1.1 }}>{reviews.length}+</strong>
                <span style={{ fontSize: '0.78rem', color: 'rgba(255, 255, 255, 0.7)' }}>{t.galleryReviews.totalReviewsText}</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'rgba(16, 185, 129, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#34d399',
                }}
              >
                <CheckCircle2 size={20} />
              </div>
              <div>
                <strong style={{ fontSize: '1.3rem', display: 'block', lineHeight: 1.1 }}>100%</strong>
                <span style={{ fontSize: '0.78rem', color: 'rgba(255, 255, 255, 0.7)' }}>{t.galleryReviews.verifiedTravelers}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Review Form Accordion / Section */}
      {showReviewForm && (
        <div className="container" style={{ marginBottom: 32 }}>
          <form
            className="review-form-card form-stack"
            onSubmit={handleReviewSubmit}
            style={{
              background: 'var(--surface)',
              borderRadius: 'var(--radius-lg, 16px)',
              padding: 28,
              border: '2px solid var(--primary)',
              boxShadow: 'var(--shadow-lg)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.25rem', color: 'var(--navy)', margin: 0 }}>
                {t.galleryReviews.writeReview}
              </h3>
              <button
                type="button"
                onClick={() => setShowReviewForm(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', color: '#64748b' }}
              >
                ✕
              </button>
            </div>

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
                  placeholder="Kotputli / Jaipur / Delhi..."
                />
              </div>
            </div>

            <div className="field-group">
              <label>{t.galleryReviews.selectTrip}</label>
              <input
                required
                type="text"
                list="all-reviews-destinations"
                className="input-control"
                value={form.packageName}
                onChange={(e) => setForm((p) => ({ ...p, packageName: e.target.value }))}
                placeholder={t.galleryReviews.tripPlaceholder}
              />
              <datalist id="all-reviews-destinations">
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
                rows={3}
                className="input-control"
                value={form.comment}
                onChange={(e) => setForm((p) => ({ ...p, comment: e.target.value }))}
                placeholder={t.galleryReviews.comment}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center' }}
            >
              <span>{submitting ? t.galleryReviews.submitting : t.galleryReviews.submitReview}</span>
            </button>
          </form>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="container" style={{ marginBottom: 28 }}>
        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md, 12px)',
            padding: '16px 20px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: 16,
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          {/* Search Input */}
          <div style={{ position: 'relative', flex: '1 1 260px' }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t.galleryReviews.searchPlaceholder}
              className="input-control"
              style={{ paddingLeft: 36, height: 40 }}
            />
          </div>

          {/* Star Filter Chips */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => setSelectedRating('all')}
              style={{
                padding: '6px 14px',
                borderRadius: 20,
                fontSize: '0.82rem',
                fontWeight: 600,
                border: '1px solid',
                borderColor: selectedRating === 'all' ? 'var(--primary)' : 'var(--border)',
                background: selectedRating === 'all' ? 'var(--primary)' : 'transparent',
                color: selectedRating === 'all' ? '#fff' : 'var(--navy)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {t.galleryReviews.filterAll} ({reviews.length})
            </button>

            {[5, 4, 3].map((star) => {
              const count = reviews.filter((r) => Number(r.rating) === star).length;
              return (
                <button
                  key={star}
                  type="button"
                  onClick={() => setSelectedRating(String(star))}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 20,
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    border: '1px solid',
                    borderColor: selectedRating === String(star) ? 'var(--primary)' : 'var(--border)',
                    background: selectedRating === String(star) ? 'var(--primary)' : 'transparent',
                    color: selectedRating === String(star) ? '#fff' : 'var(--navy)',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span>{star} ★</span>
                  <span style={{ opacity: 0.8, fontSize: '0.74rem' }}>({count})</span>
                </button>
              );
            })}
          </div>

          {/* Sort selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: '0.82rem', color: '#64748b' }}>{isHindi ? 'क्रम:' : 'Sort:'}</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input-control"
              style={{ height: 38, padding: '4px 12px', fontSize: '0.84rem', minWidth: 130 }}
            >
              <option value="newest">{isHindi ? 'नवीनतम पहले' : 'Newest First'}</option>
              <option value="highest">{isHindi ? 'उच्चतम रेटिंग' : 'Highest Rating'}</option>
              <option value="lowest">{isHindi ? 'न्यूनतम रेटिंग' : 'Lowest Rating'}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Reviews Cards Grid */}
      <div className="container" style={{ marginBottom: 60 }}>
        {filteredReviews.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '60px 20px',
              background: 'var(--surface)',
              borderRadius: 'var(--radius-md, 12px)',
              border: '1px dashed var(--border)',
            }}
          >
            <p style={{ fontSize: '1.05rem', color: 'var(--text-muted, #64748b)', marginBottom: 16 }}>
              {t.galleryReviews.noReviewsFound}
            </p>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setSearchTerm('');
                setSelectedRating('all');
              }}
            >
              {isHindi ? 'फ़िल्टर हटाएं' : 'Reset Filters'}
            </button>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))',
              gap: 20,
            }}
          >
            {filteredReviews.map((rev) => {
              const firstLetter = (rev.name || 'T').trim().charAt(0).toUpperCase();
              return (
                <article
                  key={rev.id || Math.random()}
                  style={{
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-md, 12px)',
                    padding: 22,
                    boxShadow: 'var(--shadow-sm)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div>
                    {/* Stars & Date */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                      <div style={{ display: 'flex', gap: 3 }}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            size={16}
                            fill={i < rev.rating ? '#f59e0b' : 'none'}
                            color="#f59e0b"
                          />
                        ))}
                      </div>
                      <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>
                        {formatDate(rev.createdAt)}
                      </span>
                    </div>

                    {/* Review Comment */}
                    <p style={{ fontSize: '0.94rem', color: 'var(--text)', lineHeight: 1.55, marginBottom: 16, fontStyle: 'normal' }}>
                      "{rev.comment}"
                    </p>
                  </div>

                  {/* Traveler and Visited Location */}
                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, marginTop: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, var(--primary, #eb660f) 0%, #ea580c 100%)',
                          color: '#fff',
                          fontWeight: 700,
                          fontSize: '0.95rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {firstLetter}
                      </div>

                      <div style={{ overflow: 'hidden' }}>
                        <strong style={{ display: 'block', fontSize: '0.95rem', color: 'var(--navy)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {rev.name} • <span style={{ fontWeight: 400, color: 'var(--text-muted, #64748b)' }}>{rev.city || 'India'}</span>
                        </strong>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            fontSize: '0.78rem',
                            color: 'var(--primary-dark, #c2410c)',
                            fontWeight: 600,
                            marginTop: 2,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          <MapPin size={12} />
                          {rev.packageName || (isHindi ? 'बालाजी टूर एंड ट्रैवल्स' : 'Balaji Tour & Travels')}
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Bottom Back Button */}
        <div style={{ textAlign: 'center', marginTop: 44 }}>
          <button
            type="button"
            onClick={onBack}
            className="btn btn-dark"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '12px 28px',
              borderRadius: 30,
              fontWeight: 600,
            }}
          >
            <ArrowLeft size={16} />
            <span>{t.galleryReviews.backToHome}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
