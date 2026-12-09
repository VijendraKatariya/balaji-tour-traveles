import React, { useState, useEffect, useCallback } from 'react';
import { MessageCircle, CheckCircle2 } from 'lucide-react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import TourPackages from './components/TourPackages';
import PackageModal from './components/PackageModal';
import FleetSection from './components/FleetSection';
import GalleryAndReviews from './components/GalleryAndReviews';
import AllReviewsPage from './components/AllReviewsPage';
import ContactSection from './components/ContactSection';
import BookingModal from './components/BookingModal';
import Footer from './components/Footer';
import { api } from './services/api';

export default function App() {
  const [view, setView] = useState('home'); // 'home' | 'reviews'
  const [packages, setPackages] = useState([]);
  const [packagesLoading, setPackagesLoading] = useState(true);
  const [vehicles, setVehicles] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [filters, setFilters] = useState({
    category: 'all',
    search: '',
    maxPrice: 25000,
    sort: 'featured',
  });

  const [selectedPackage, setSelectedPackage] = useState(null);
  const [bookingTarget, setBookingTarget] = useState(null);
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  }, []);

  const fetchPackages = useCallback(async () => {
    setPackagesLoading(true);
    try {
      const data = await api.getPackages(filters);
      setPackages(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast(err.message);
    } finally {
      setPackagesLoading(false);
    }
  }, [filters, showToast]);

  const fetchInitialData = useCallback(async () => {
    try {
      const [vehs, revs] = await Promise.all([api.getVehicles(), api.getReviews()]);
      setVehicles(Array.isArray(vehs) ? vehs : []);
      setReviews(Array.isArray(revs) ? revs : []);
    } catch (err) {
      showToast(err.message);
    }
  }, [showToast]);

  useEffect(() => {
    fetchPackages();
  }, [fetchPackages]);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  // Handle URL hash & path changes for direct routing (#reviews, #admin redirect)
  useEffect(() => {
    const handleRoute = () => {
      const hash = window.location.hash;
      const path = window.location.pathname;

      // Redirect admin requests to dedicated Admin Panel app
      if (hash === '#admin' || path === '/admin' || path.startsWith('/admin')) {
        const adminUrl = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
          ? 'http://localhost:5174'
          : (import.meta.env.VITE_ADMIN_URL || 'https://balajiadmin.netlify.app/');
        window.location.href = adminUrl;
        return;
      }

      if (hash === '#reviews' || path === '/reviews') {
        setView('reviews');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (view === 'reviews') {
        if (!hash && path === '/') {
          setView('home');
        }
      }
    };
    handleRoute();
    window.addEventListener('hashchange', handleRoute);
    window.addEventListener('popstate', handleRoute);
    return () => {
      window.removeEventListener('hashchange', handleRoute);
      window.removeEventListener('popstate', handleRoute);
    };
  }, [view]);

  const navigateTo = (newView) => {
    setView(newView);
    if (newView === 'reviews') {
      window.location.hash = 'reviews';
    } else {
      if (window.location.hash) {
        history.pushState(null, '', '/');
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickSearch = ({ search, category }) => {
    setFilters((prev) => ({ ...prev, search, category }));
  };

  return (
    <div className="app-root">
      <Navbar view={view} setView={navigateTo} onOpenBooking={setBookingTarget} />

      {view === 'reviews' ? (
        <AllReviewsPage
          reviews={reviews}
          packages={packages}
          onBack={() => navigateTo('home')}
          onReviewAdded={(rev) => setReviews((prev) => [rev, ...prev])}
          onToast={showToast}
        />
      ) : (
        <main>
          <Hero onQuickSearch={handleQuickSearch} />

          <TourPackages
            packages={packages}
            loading={packagesLoading}
            filters={filters}
            setFilters={setFilters}
            onSelectPackage={setSelectedPackage}
            onBookPackage={setBookingTarget}
          />

          <FleetSection vehicles={vehicles} onBookVehicle={setBookingTarget} />

          <GalleryAndReviews
            reviews={reviews}
            packages={packages}
            onReviewAdded={(rev) => setReviews((prev) => [rev, ...prev])}
            onToast={showToast}
            onViewAllReviews={() => navigateTo('reviews')}
          />

          <ContactSection onToast={showToast} />
        </main>
      )}

      <Footer onNavigateAdmin={() => navigateTo('admin')} />

      <PackageModal
        pkg={selectedPackage}
        onClose={() => setSelectedPackage(null)}
        onBook={(target) => setBookingTarget(target)}
      />

      <BookingModal
        bookingTarget={bookingTarget}
        onClose={() => setBookingTarget(null)}
        onSuccess={(saved) => showToast(`Booking ${saved.id} submitted!`)}
      />

      <a
        href="https://wa.me/918824853820?text=Namaste%20Balaji%20Tour%20%26%20Travels!%20I%20want%20to%20plan%20a%20trip."
        target="_blank"
        rel="noreferrer"
        className="floating-whatsapp"
        aria-label="WhatsApp Chat"
        title="Chat on WhatsApp"
      >
        <MessageCircle size={28} />
      </a>

      {toast && (
        <div className="toast">
          <CheckCircle2 size={18} color="#fbbf24" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
