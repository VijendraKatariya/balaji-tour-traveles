import React, { useState } from 'react';
import { Search, Sparkles, MapPin, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function Hero({ onQuickSearch }) {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');

  const handleSubmit = (e) => {
    e.preventDefault();
    onQuickSearch({ search: query, category });
    document.getElementById('packages')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="home" className="hero">
      <div
        className="hero-bg"
        style={{ backgroundImage: 'url(/images/hero-banner.jpg)' }}
      />
      <div className="hero-overlay" />
      <div className="container">
        <div className="hero-content">
          <div className="hero-pill">
            <Sparkles size={16} />
            <span>{t.hero.pill}</span>
          </div>

          <h1>
            {t.hero.titleStart}
            <span className="highlight">{t.hero.titleHighlight}</span>
            {t.hero.titleEnd}
          </h1>

          <p className="hero-subtitle">{t.hero.subtitle}</p>

          <form className="hero-search-card" onSubmit={handleSubmit}>
            <div className="hero-input-wrap">
              <Search size={18} />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.hero.searchPlaceholder}
              />
            </div>

            <div className="hero-input-wrap">
              <MapPin size={18} />
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="all">{t.hero.allCategories}</option>
                <option value="pilgrimage">{t.categories.pilgrimage}</option>
                <option value="heritage">{t.categories.heritage}</option>
                <option value="hills">{t.categories.hills}</option>
                <option value="beach">{t.categories.beach}</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary">
              {t.hero.searchBtn}
              <ArrowRight size={17} />
            </button>
          </form>

          <div className="hero-stats">
            <div className="hero-stat">
              <strong>{t.hero.stat1Num}</strong>
              <span>{t.hero.stat1Label}</span>
            </div>
            <div className="hero-stat">
              <strong>{t.hero.stat2Num}</strong>
              <span>{t.hero.stat2Label}</span>
            </div>
            <div className="hero-stat">
              <strong>{t.hero.stat3Num}</strong>
              <span>{t.hero.stat3Label}</span>
            </div>
            <div className="hero-stat">
              <strong>{t.hero.stat4Num}</strong>
              <span>{t.hero.stat4Label}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
