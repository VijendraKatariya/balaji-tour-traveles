import React, { useState, useEffect } from 'react';
import { Menu, X, Languages, ShieldCheck, ArrowLeft, PhoneCall } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function Navbar({ view, setView, onOpenBooking }) {
  const { lang, toggleLang, t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (sectionId) => {
    setMenuOpen(false);
    if (view !== 'home') {
      setView('home');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="container navbar-inner">
        <div
          className="brand-link"
          onClick={() => {
            setView('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <div className="brand-mark">
            <img
              src="/images/balaji-logo.jpg"
              alt={t.brand}
              className="brand-mark-img"
            />
          </div>
          <div className="brand-text">
            <strong>{t.brand}</strong>
            <span>{t.tagline}</span>
          </div>
        </div>

        {view === 'home' && (
          <ul className="nav-links">
            <li>
              <a href="#home" onClick={(e) => { e.preventDefault(); handleNavClick('home'); }}>
                {t.nav.home}
              </a>
            </li>
            <li>
              <a href="#packages" onClick={(e) => { e.preventDefault(); handleNavClick('packages'); }}>
                {t.nav.packages}
              </a>
            </li>
            <li>
              <a href="#fleet" onClick={(e) => { e.preventDefault(); handleNavClick('fleet'); }}>
                {t.nav.fleet}
              </a>
            </li>
            <li>
              <a href="#calculator" onClick={(e) => { e.preventDefault(); handleNavClick('calculator'); }}>
                {t.nav.calculator}
              </a>
            </li>
            <li>
              <a href="#gallery" onClick={(e) => { e.preventDefault(); handleNavClick('gallery'); }}>
                {t.nav.gallery}
              </a>
            </li>
            <li>
              <a href="#contact" onClick={(e) => { e.preventDefault(); handleNavClick('contact'); }}>
                {t.nav.contact}
              </a>
            </li>
          </ul>
        )}

        <div className="nav-actions">
          <button
            type="button"
            className="lang-toggle"
            onClick={toggleLang}
            title="Switch Language (English / Hindi)"
          >
            <Languages size={16} />
            {lang === 'en' ? 'हिंदी' : 'EN'}
          </button>

          {view === 'home' ? (
            <button
              type="button"
              className="btn btn-primary btn-sm nav-hide-sm"
              onClick={() => onOpenBooking({ bookingType: 'package', itemName: t.brand })}
            >
              <PhoneCall size={15} />
              {t.nav.bookNow}
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-dark btn-sm"
              onClick={() => {
                setView('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              <ArrowLeft size={16} />
              {t.nav.backToSite}
            </button>
          )}

          {view === 'home' && (
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle Menu"
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          )}
        </div>
      </div>

      {view === 'home' && (
        <div className={`mobile-drawer ${menuOpen ? 'open' : ''}`}>
          <a href="#home" onClick={(e) => { e.preventDefault(); handleNavClick('home'); }}>
            {t.nav.home}
          </a>
          <a href="#packages" onClick={(e) => { e.preventDefault(); handleNavClick('packages'); }}>
            {t.nav.packages}
          </a>
          <a href="#fleet" onClick={(e) => { e.preventDefault(); handleNavClick('fleet'); }}>
            {t.nav.fleet}
          </a>
          <a href="#calculator" onClick={(e) => { e.preventDefault(); handleNavClick('calculator'); }}>
            {t.nav.calculator}
          </a>
          <a href="#gallery" onClick={(e) => { e.preventDefault(); handleNavClick('gallery'); }}>
            {t.nav.gallery}
          </a>
          <a href="#contact" onClick={(e) => { e.preventDefault(); handleNavClick('contact'); }}>
            {t.nav.contact}
          </a>
          <div style={{ paddingTop: 8 }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={() => {
                setMenuOpen(false);
                onOpenBooking({ bookingType: 'package', itemName: t.brand });
              }}
            >
              {t.nav.bookNow}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
