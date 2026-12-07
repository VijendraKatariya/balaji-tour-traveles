import React, { useState } from 'react';
import { PhoneCall, MessageCircle, MapPin, Send, ChevronDown, HelpCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';

const FAQS = [
  {
    q: {
      en: 'How can I confirm a tour package or taxi booking?',
      hi: 'टूर पैकेज या टैक्सी बुकिंग कैसे कन्फर्म होती है?',
    },
    a: {
      en: 'Submit your request online using any "Book Now" button to get an instant Booking ID. Our team calls or WhatsApps you within 15 minutes to finalize pickup and itinerary details.',
      hi: 'किसी भी "बुक करें" बटन से ऑनलाइन अनुरोध सबमिट करें और तुरंत बुकिंग आईडी पाएं। हमारी टीम 15 मिनट के भीतर कॉल या व्हाट्सएप पर पुष्टि करेगी।',
    },
  },
  {
    q: {
      en: 'Are there any hidden charges in vehicle rental rates?',
      hi: 'क्या वाहन किराये में कोई छिपा हुआ शुल्क होता है?',
    },
    a: {
      en: 'Never. We provide transparent per-km pricing and driver allowance upfront via our Fare Calculator. Toll, state tax, and parking are paid as per actual receipts.',
      hi: 'बिल्कुल नहीं। हमारा किराया कैलकुलेटर प्रति किमी रेट और ड्राइवर भत्ता स्पष्ट दिखाता है। टोल, स्टेट टैक्स और पार्किंग वास्तविक रसीद के अनुसार होते हैं।',
    },
  },
  {
    q: {
      en: 'Can you customize pilgrimage tours for senior citizens & big families?',
      hi: 'क्या वरिष्ठ नागरिकों और बड़े परिवारों के लिए कस्टम यात्रा बन सकती है?',
    },
    a: {
      en: 'Yes! We specialize in custom family & group yatras (4 to 45+ travelers) with ground-floor hotel preferences, comfortable pushback Tempo Travellers, and pure vegetarian meals.',
      hi: 'जी हां! हम 4 से 45+ यात्रियों के ग्रुप व परिवारों के लिए ग्राउंड-फ्लोर होटल, आरामदायक टेम्पो ट्रैवलर और शुद्ध शाकाहारी भोजन सहित कस्टम पैकेज बनाते हैं।',
    },
  },
  {
    q: {
      en: 'Do you provide 24/7 support during the trip?',
      hi: 'क्या यात्रा के दौरान 24/7 सहायता उपलब्ध रहती है?',
    },
    a: {
      en: 'Yes, every guest gets a dedicated trip coordinator available 24/7 on phone and WhatsApp from pickup until safe drop-off.',
      hi: 'जी हां, पिकअप से सुरक्षित घर वापसी तक हमारे यात्रा कोऑर्डिनेटर फोन और व्हाट्सएप पर 24/7 उपलब्ध रहते हैं।',
    },
  },
];

export default function ContactSection({ onToast }) {
  const { t, pick } = useLanguage();
  const [openFaq, setOpenFaq] = useState(0);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    subject: '',
    message: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await api.createInquiry(form);
      setForm({ name: '', phone: '', email: '', subject: '', message: '' });
      onToast(t.contact.sendBtn + ' ✓');
    } catch (err) {
      onToast(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="section">
      <div className="container">
        <div className="section-header">
          <div className="eyebrow">
            <HelpCircle size={14} />
            <span>{t.contact.eyebrow}</span>
          </div>
          <h2 className="section-title">{t.contact.title}</h2>
          <p className="section-subtitle">{t.contact.subtitle}</p>
        </div>

        <div className="contact-grid">
          <div>
            <div className="contact-info-cards">
              <div className="info-card">
                <div className="info-icon">
                  <PhoneCall size={22} />
                </div>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {t.contact.callUs}
                  </span>
                  <strong style={{ display: 'block', fontSize: '1.1rem', color: 'var(--navy)' }}>
                    <a href="tel:+918824853820">+91 8824853820</a>
                    <p style={{ color: 'green', }}>tab to PhoneCall</p>
                  </strong>
                </div>
              </div>

              <div className="info-card">
                <div className="info-icon" style={{ background: '#dcfce7', color: '#15803d' }}>
                  <MessageCircle size={22} />
                </div>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {t.contact.whatsappUs}
                  </span>
                  <strong style={{ display: 'block', fontSize: '1.05rem', color: 'var(--navy)' }}>
                    <a
                      href="https://wa.me/918824853820?text=Namaste%20Balaji%20Tour%20%26%20Travels!"
                      target="_blank"
                      rel="noreferrer"
                    >
                      WhatsApp Instant Chat →
                    </a>
                  </strong>
                </div>
              </div>

              <div className="info-card">
                <div className="info-icon">
                  <MapPin size={22} />
                </div>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {t.contact.officeAddress}
                  </span>
                  <strong style={{ display: 'block', fontSize: '0.96rem', color: 'var(--navy)' }}>
                    {t.contact.officeText}
                  </strong>
                </div>
              </div>
            </div>

            <h3 style={{ fontSize: '1.22rem', marginBottom: 14, color: 'var(--navy)' }}>
              {t.contact.faqTitle}
            </h3>
            <div className="faq-list">
              {FAQS.map((item, i) => {
                const isOpen = openFaq === i;
                return (
                  <div key={i} className="faq-item">
                    <button
                      type="button"
                      className="faq-trigger"
                      onClick={() => setOpenFaq(isOpen ? -1 : i)}
                    >
                      <span>{pick(item.q)}</span>
                      <ChevronDown
                        size={18}
                        style={{
                          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s ease',
                          flexShrink: 0,
                        }}
                      />
                    </button>
                    {isOpen && <div className="faq-answer">{pick(item.a)}</div>}
                  </div>
                );
              })}
            </div>
          </div>

          <form className="form-card form-stack" onSubmit={handleSubmit}>
            <h3 style={{ fontSize: '1.35rem', color: 'var(--navy)', marginBottom: 4 }}>
              {t.contact.formTitle}
            </h3>

            <div className="form-row-2">
              <div className="field-group">
                <label>{t.contact.name} *</label>
                <input
                  required
                  type="text"
                  className="input-control"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value.replace(/[^a-zA-Z\s\u0900-\u097F]/g, '') }))}
                  placeholder="Enter Your Name "
                />
              </div>
              <div className="field-group">
                <label>{t.contact.phone} *</label>
                <input
                  required
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  pattern="[0-9]{10}"
                  className="input-control"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
                  placeholder="Number"
                />
              </div>
            </div>

            <div className="form-row-2">
              <div className="field-group">
                <label>{t.contact.email}</label>
                <input
                  type="email"
                  className="input-control"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="Enter Your Email"
                />
              </div>
              <div className="field-group">
                <label>{t.contact.subject}</label>
                <input
                  type="text"
                  className="input-control"
                  value={form.subject}
                  onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                  placeholder="Jaipur & Amber "
                />
              </div>
            </div>

            <div className="field-group">
              <label>{t.contact.message} *</label>
              <textarea
                required
                rows="5"
                className="input-control"
                value={form.message}
                onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                placeholder={t.contact.message}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={sending}>
              <Send size={17} />
              {sending ? t.contact.sending : t.contact.sendBtn}
            </button>
          </form>
        </div>
      </div>
    </section >
  );
}
