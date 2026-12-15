import React from 'react';
import { Phone, Mail, MapPin } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function Footer({ onNavigateAdmin }) {
  const { t } = useLanguage();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <div className="brand-mark">
                <img
                  src="/images/balaji-logo.jpg"
                  alt={t.brand}
                  className="brand-mark-img"
                />
              </div>
              <div>
                <strong style={{ color: '#fff', fontSize: '1.15rem', display: 'block' }}>
                  {t.brand}
                </strong>
                <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{t.tagline}</span>
              </div>
            </div>
            <p style={{ fontSize: '0.9rem', color: '#94a3b8', lineHeight: 1.7 }}>{t.footer.about}</p>
          </div>

          <div>
            <h4>{t.footer.quickLinks}</h4>
            <ul>
              <li><a href="#home">{t.nav.home}</a></li>
              <li><a href="#packages">{t.nav.packages}</a></li>
              <li><a href="#fleet">{t.nav.fleet}</a></li>
              <li><a href="#calculator">{t.nav.calculator}</a></li>
              <li><a href="#gallery">{t.nav.gallery}</a></li>
              <li><a href="#contact">{t.nav.contact}</a></li>
            </ul>
          </div>

          <div>
            <h4>{t.footer.popularTours}</h4>
            <ul>
              <li><a href="#packages">Khatu Shyam & Salasar Balaji</a></li>
              <li><a href="#packages">Mehandipur Balaji Darshan</a></li>
              <li><a href="#packages">Kedarnath & Badrinath Yatra</a></li>
              <li><a href="#packages">Royal Rajasthan Heritage</a></li>
              <li><a href="#packages">Tirupati Balaji Special</a></li>
            </ul>
          </div>

          <div>
            <h4>{t.footer.contactInfo}</h4>
            <ul>
              <li style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <Phone size={15} color="#fbbf24" /> +91 8824853820
              </li>
              <li style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <Mail size={15} color="#fbbf24" /> balajitourtravels@gmail.com
              </li>
              <li style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <MapPin size={15} color="#fbbf24" style={{ flexShrink: 0, marginTop: 3 }} />
                <span>{t.contact.officeText}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {t.brand}. {t.footer.rights}
          </span>
          <span>Made with React + Node.js Express</span>
        </div>
      </div>
    </footer>
  );
}
