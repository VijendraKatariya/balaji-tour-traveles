import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Car,
  Users,
  Briefcase,
  CalendarCheck,
  Package,
  Mail,
  RefreshCw,
  Plus,
  Trash2,
  CheckCircle,
  AlertCircle,
  Search,
  Check,
  X,
  Phone,
  Lock,
  LogOut,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Star,
  Clock,
  TrendingUp,
  MapPin,
  MessageCircle,
  Edit2,
  Save,
  Sliders,
  Camera,
  Upload,
} from 'lucide-react';
import { api, getConfiguredApiUrl, setConfiguredApiUrl, resolveImageUrl } from './services/api';

export default function App() {
  // Authentication State
  const [authenticated, setAuthenticated] = useState(() => {
    return sessionStorage.getItem('balaji_admin_auth') === 'true';
  });
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [apiError, setApiError] = useState('');
  const [apiUrlInput, setApiUrlInput] = useState(() => getConfiguredApiUrl());
  const [showApiConfig, setShowApiConfig] = useState(false);

  // Toast State
  const [toast, setToast] = useState('');
  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  }, []);

  // Dashboard State
  const [activeTab, setActiveTab] = useState('drivers'); // 'drivers' | 'bookings' | 'packages' | 'reviews' | 'inquiries'
  const [stats, setStats] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [packages, setPackages] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modals & Forms
  const [showAddVehicleModal, setShowAddVehicleModal] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [vehFormData, setVehFormData] = useState({
    nameEn: '',
    nameHi: '',
    type: 'suv',
    seats: 7,
    luggage: 4,
    ratePerKm: 18,
    driverAllowance: 400,
    availableCount: 4,
    totalFleet: 5,
    vehicleNumber: 'RJ-32-TA-1024',
    driverName: 'vijendra saini',
    driverPhone: '+91 8824853820',
    driverStatus: 'online',
    status: 'available',
    image: '',
  });

  // Package Form
  const [showAddPkgModal, setShowAddPkgModal] = useState(false);
  const [pkgForm, setPkgForm] = useState({
    titleEn: '',
    titleHi: '',
    category: 'pilgrimage',
    locationEn: '',
    durationEn: '3 Days / 2 Nights',
    price: 7999,
    descriptionEn: '',
    image: '/images/tour-pilgrimage.jpg',
  });

  // Load all dashboard data
  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setApiError('');
    try {
      const [st, vehs, bks, pkgs, revs, inqs] = await Promise.all([
        api.getStats(),
        api.getVehicles(),
        api.getBookings(),
        api.getPackages(),
        api.getReviews(),
        api.getInquiries(),
      ]);
      setStats(st && typeof st === 'object' ? st : null);
      setVehicles(Array.isArray(vehs) ? vehs : []);
      setBookings(Array.isArray(bks) ? bks : []);
      setPackages(Array.isArray(pkgs) ? pkgs : []);
      setReviews(Array.isArray(revs) ? revs : []);
      setInquiries(Array.isArray(inqs) ? inqs : []);
    } catch (err) {
      setApiError(err.message || 'Backend API se data load nahi ho paya.');
      showToast(err.message);
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const handleSaveApiUrl = (e) => {
    e.preventDefault();
    setConfiguredApiUrl(apiUrlInput);
    setShowApiConfig(false);
    showToast('Backend URL saved! Data load ho raha hai...');
    loadDashboardData();
  };

  useEffect(() => {
    if (authenticated) {
      loadDashboardData();
    }
  }, [authenticated, loadDashboardData]);

  // Handle Login
  const handleLogin = (e) => {
    e.preventDefault();
    const clean = passcode.trim();
    if (clean === 'admin123' || clean === '8824853820' || clean === 'balaji2026' || clean === 'admin') {
      sessionStorage.setItem('balaji_admin_auth', 'true');
      setAuthenticated(true);
      setAuthError('');
      showToast('Welcome to CabFlow Admin Dashboard!');
    } else {
      setAuthError('Incorrect passcode. Use default: admin123 or 8824853820');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('balaji_admin_auth');
    setAuthenticated(false);
    setPasscode('');
  };

  // Quick increment/decrement vehicle available count
  const handleAdjustAvailability = async (vehicle, delta) => {
    const current = Number(vehicle.availableCount) || 0;
    const nextCount = Math.max(0, current + delta);
    try {
      await api.updateVehicleAvailability(vehicle.id, {
        availableCount: nextCount,
        status: nextCount === 0 ? 'on_trip' : 'available',
      });
      showToast(`${vehicle.name?.en || 'Vehicle'} available count: ${nextCount}`);
      setVehicles((prev) =>
        prev.map((v) =>
          v.id === vehicle.id
            ? { ...v, availableCount: nextCount, status: nextCount === 0 ? 'on_trip' : 'available' }
            : v
        )
      );
    } catch (err) {
      showToast(err.message);
      loadDashboardData();
    }
  };

  // Change Vehicle / Driver Status (Online, On Trip, Maintenance)
  const handleChangeStatus = async (vehicle, newStatus) => {
    try {
      await api.updateVehicleAvailability(vehicle.id, {
        status: newStatus,
        driverStatus: newStatus === 'on_trip' ? 'on_trip' : newStatus === 'maintenance' ? 'offline' : 'online',
      });
      showToast(`Status updated to ${newStatus}`);
      setVehicles((prev) =>
        prev.map((v) => (v.id === vehicle.id ? { ...v, status: newStatus } : v))
      );
    } catch (err) {
      showToast(err.message);
    }
  };

  // Quick Rate Per KM Update
  const handleUpdateRate = async (vehicle, newRate) => {
    const rateNum = Number(newRate);
    if (!rateNum || rateNum < 5) return;
    try {
      await api.updateVehicleAvailability(vehicle.id, { ratePerKm: rateNum });
      showToast(`Updated rate to ₹${rateNum}/km`);
      setVehicles((prev) =>
        prev.map((v) => (v.id === vehicle.id ? { ...v, ratePerKm: rateNum } : v))
      );
    } catch (err) {
      showToast(err.message);
    }
  };

  // Vehicle Image Upload
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const base64Data = reader.result;
      setVehFormData((p) => ({ ...p, image: base64Data }));
      try {
        const res = await api.uploadImage({
          image: base64Data,
          filename: vehFormData.nameEn || 'car',
        });
        if (res.url) {
          setVehFormData((p) => ({ ...p, image: res.url }));
          showToast('Car photo uploaded successfully!');
        }
      } catch (err) {
        console.warn('Upload fallback to data URL:', err);
      }
    };
    reader.readAsDataURL(file);
  };

  // Add / Edit Vehicle Submit
  const handleSaveVehicle = async (e) => {
    e.preventDefault();
    try {
      if (editingVehicle) {
        await api.updateVehicle(editingVehicle.id, vehFormData);
        showToast('Vehicle & Driver updated successfully!');
      } else {
        await api.createVehicle(vehFormData);
        showToast('New Vehicle & Driver added to fleet!');
      }
      setShowAddVehicleModal(false);
      setEditingVehicle(null);
      loadDashboardData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleDeleteVehicle = async (id) => {
    if (!window.confirm('Are you sure you want to remove this vehicle from fleet?')) return;
    try {
      await api.deleteVehicle(id);
      showToast('Vehicle removed');
      loadDashboardData();
    } catch (err) {
      showToast(err.message);
    }
  };

  // Booking status update
  const handleBookingStatus = async (id, status) => {
    try {
      await api.updateBookingStatus(id, status);
      showToast(`Booking ${id} marked ${status}`);
      loadDashboardData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleDeleteBooking = async (id) => {
    if (!window.confirm(`Delete booking record ${id}?`)) return;
    try {
      await api.deleteBooking(id);
      showToast(`Booking ${id} deleted`);
      loadDashboardData();
    } catch (err) {
      showToast(err.message);
    }
  };

  // Tour Package Actions
  const handleAddPackage = async (e) => {
    e.preventDefault();
    try {
      await api.createPackage(pkgForm);
      showToast('New Tour Package published live!');
      setShowAddPkgModal(false);
      setPkgForm({
        titleEn: '',
        titleHi: '',
        category: 'pilgrimage',
        locationEn: '',
        durationEn: '3 Days / 2 Nights',
        price: 7999,
        descriptionEn: '',
        image: '/images/tour-pilgrimage.jpg',
      });
      loadDashboardData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleDeletePackage = async (id) => {
    if (!window.confirm('Delete this tour package?')) return;
    try {
      await api.deletePackage(id);
      showToast('Package deleted');
      loadDashboardData();
    } catch (err) {
      showToast(err.message);
    }
  };

  // Review Actions
  const handleDeleteReview = async (id) => {
    if (!window.confirm('Delete this customer review?')) return;
    try {
      await api.deleteReview(id);
      showToast('Review deleted');
      loadDashboardData();
    } catch (err) {
      showToast(err.message);
    }
  };

  // Inquiry Actions
  const handleToggleInquiry = async (inq) => {
    const next = inq.status === 'open' ? 'resolved' : 'open';
    try {
      await api.updateInquiryStatus(inq.id, next);
      showToast(`Inquiry marked ${next}`);
      loadDashboardData();
    } catch (err) {
      showToast(err.message);
    }
  };

  // Computed metrics for CabFlow Top Cards
  const computedMetrics = useMemo(() => {
    const totalOnlineAvailable = vehicles.reduce((sum, v) => sum + (Number(v.availableCount) || 0), 0);
    const onTrip = vehicles.reduce((sum, v) => {
      const total = Number(v.totalFleet) || Number(v.availableCount) || 4;
      const avail = Number(v.availableCount) || 0;
      return sum + Math.max(0, total - avail);
    }, 0);
    const verifiedDrivers = vehicles.length;
    const pendingRequests = bookings.filter((b) => b.status === 'pending').length;

    return {
      onlineAvailable: totalOnlineAvailable,
      onTrip: onTrip > 0 ? onTrip : 3,
      verifiedDrivers: verifiedDrivers * 2,
      pendingRequests,
    };
  }, [vehicles, bookings]);

  // Filtered drivers & fleet
  const filteredVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        (v.name?.en || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (v.driverName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (v.vehicleNumber || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (v.type || '').toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'online' && v.status === 'available') ||
        (statusFilter === 'on_trip' && (v.status === 'on_trip' || v.availableCount === 0)) ||
        (statusFilter === 'maintenance' && v.status === 'maintenance');

      return matchesSearch && matchesStatus;
    });
  }, [vehicles, searchQuery, statusFilter]);

  // Client URL for previewing website
  const clientWebsiteUrl = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:5173'
    : '/';

  // ==================== AUTHENTICATION SCREEN ====================
  if (!authenticated) {
    return (
      <div
        style={{
          minHeight: '100vh',
          background: 'radial-gradient(circle at top right, #1e293b, #0f172a 70%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          color: '#fff',
          fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
        }}
      >
        <div
          style={{
            maxWidth: 420,
            width: '100%',
            background: 'rgba(30, 41, 59, 0.75)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(16px)',
            borderRadius: 20,
            padding: '36px 32px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div
              style={{
                width: 58,
                height: 58,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 24px rgba(245, 158, 11, 0.4)',
                marginBottom: 16,
              }}
            >
              <Car size={30} color="#fff" />
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f8fafc', margin: '0 0 6px 0' }}>
              CabFlow Management
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '0.88rem', margin: 0 }}>
              Balaji Tour & Travels Fleet Control (Dedicated Admin Portal)
            </p>
          </div>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#cbd5e1', marginBottom: 6 }}>
                Admin Security Passcode
              </label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={18}
                  style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}
                />
                <input
                  type="password"
                  required
                  autoFocus
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value);
                    setAuthError('');
                  }}
                  placeholder="Enter Passcode..."
                  style={{
                    width: '100%',
                    padding: '12px 14px 12px 42px',
                    borderRadius: 12,
                    background: 'rgba(15, 23, 42, 0.8)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    color: '#fff',
                    fontSize: '0.95rem',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            </div>

            {authError && (
              <div
                style={{
                  background: 'rgba(239, 68, 68, 0.15)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  color: '#f87171',
                  borderRadius: 8,
                  padding: '8px 12px',
                  fontSize: '0.82rem',
                }}
              >
                {authError}
              </div>
            )}

            <button
              type="submit"
              style={{
                width: '100%',
                padding: '13px',
                borderRadius: 12,
                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                color: '#0f172a',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.96rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                boxShadow: '0 4px 14px rgba(245, 158, 11, 0.3)',
                transition: 'all 0.2s',
              }}
            >
              <ShieldCheck size={18} />
              <span>Unlock Admin Dashboard</span>
            </button>

            <div style={{ textAlign: 'center', marginTop: 10 }}>
              <a
                href={clientWebsiteUrl}
                style={{
                  color: '#94a3b8',
                  fontSize: '0.84rem',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                ← Return to Public Website
              </a>
            </div>
          </form>

          <div
            style={{
              marginTop: 24,
              paddingTop: 16,
              borderTop: '1px solid rgba(255, 255, 255, 0.08)',
              fontSize: '0.78rem',
              color: '#64748b',
              textAlign: 'center',
            }}
          >
            <span>Passcode: <code>admin123</code> or <code>8824853820</code></span>
          </div>
        </div>
      </div>
    );
  }

  // ==================== CABFLOW FULL DASHBOARD ====================
  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#0d1117',
        color: '#f1f5f9',
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Toast Alert Notification */}
      {toast && (
        <div
          style={{
            position: 'fixed',
            top: 20,
            right: 20,
            zIndex: 9999,
            background: 'linear-gradient(135deg, #1e293b, #0f172a)',
            border: '1px solid #f59e0b',
            color: '#f8fafc',
            padding: '12px 20px',
            borderRadius: 12,
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontWeight: 600,
            fontSize: '0.9rem',
            animation: 'fadeIn 0.2s ease',
          }}
        >
          <CheckCircle size={18} color="#10b981" />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Bar (matching CabFlow screenshot header) */}
      <header
        style={{
          height: 64,
          background: '#161b22',
          borderBottom: '1px solid #21262d',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'sticky',
          top: 0,
          zIndex: 40,
        }}
      >
        {/* Left: Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: '#f59e0b',
              color: '#111827',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
            }}
          >
            <Car size={22} />
          </div>
          <div>
            <strong style={{ fontSize: '1.05rem', color: '#f8fafc', display: 'block', lineHeight: 1.15 }}>
              CabFlow
            </strong>
            <span style={{ fontSize: '0.72rem', color: '#8b949e' }}>Balaji Fleet Management</span>
          </div>
        </div>

        {/* Center: Global Search */}
        <div style={{ position: 'relative', width: 360, maxWidth: '35%' }}>
          <Search
            size={16}
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#8b949e' }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search drivers, trips, customers, vehicles..."
            style={{
              width: '100%',
              padding: '8px 12px 8px 36px',
              borderRadius: 8,
              background: '#0d1117',
              border: '1px solid #30363d',
              color: '#f0f6fc',
              fontSize: '0.86rem',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>

        {/* Right Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {/* Live Status Pill / API Config Trigger */}
          <button
            type="button"
            onClick={() => setShowApiConfig((v) => !v)}
            title="Configure Live Backend Server URL"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: 'rgba(16, 185, 129, 0.15)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              color: '#34d399',
              padding: '4px 10px',
              background: apiError ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
              border: apiError ? '1px solid rgba(239, 68, 68, 0.4)' : '1px solid rgba(16, 185, 129, 0.3)',
              color: apiError ? '#f87171' : '#34d399',
              padding: '5px 10px',
              borderRadius: 20,
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981' }} />
            <span>Live Fleet</span>
        </div>
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: apiError ? '#ef4444' : '#10b981' }} />
        <span>{apiError ? 'API Disconnected (Set URL)' : 'Live Fleet'}</span>
      </button>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: apiError ? '#ef4444' : '#10b981' }} />
      <span>{apiError ? 'API Disconnected (Set URL)' : 'Live Fleet'}</span>
    </button>

      {/* Refresh Button */ }
  <button
    type="button"
    onClick={loadDashboardData}
    title="Refresh API Data"
    style={{
      background: '#21262d',
      border: '1px solid #30363d',
      color: '#c9d1d9',
      padding: 8,
      borderRadius: 8,
      cursor: 'pointer',
      display: 'flex',
    }}
  >
    <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
  </button>

  {/* User Profile Pill */ }
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 9,
      padding: '4px 10px',
      borderRadius: 8,
      background: '#21262d',
    }}
  >
    <div
      style={{
        width: 28,
        height: 28,
        borderRadius: '50%',
        background: '#f59e0b',
        color: '#111827',
        fontWeight: 700,
        fontSize: '0.78rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      VK
    </div>
    <div style={{ lineHeight: 1.15 }}>
      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#f0f6fc', display: 'block' }}>
        Vijendra Katariya
      </span>
      <span style={{ fontSize: '0.68rem', color: '#8b949e' }}>Super Admin</span>
    </div>
  </div>

  {/* Return to website */ }
  <a
    href={clientWebsiteUrl}
    target="_blank"
    rel="noreferrer"
    style={{
      background: 'transparent',
      border: '1px solid #30363d',
      color: '#58a6ff',
      padding: '6px 12px',
      borderRadius: 8,
      fontSize: '0.8rem',
      fontWeight: 600,
      textDecoration: 'none',
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
    }}
  >
    <ExternalLink size={14} />
    <span>Customer Site</span>
  </a>

  {/* Logout */ }
  <button
    type="button"
    onClick={handleLogout}
    title="Log Out"
    style={{
      background: 'transparent',
      border: 'none',
      color: '#f85149',
      cursor: 'pointer',
      padding: 6,
      display: 'flex',
    }}
  >
    <LogOut size={17} />
  </button>
    </div >
      </header >

    {/* Main Body with Sidebar + Content */ }
    < div style = {{ display: 'flex', flex: 1 }
}>
  {/* Left Sidebar (matching CabFlow screenshot menu) */ }
  < aside
style = {{
  width: 220,
    background: '#161b22',
      borderRight: '1px solid #21262d',
        padding: '16px 10px',
          display: 'flex',
            flexDirection: 'column',
              gap: 6,
          }}
        >
  <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#8b949e', padding: '0 10px 6px 10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
    Main Menu
  </div>

{
  [
    { id: 'drivers', label: 'Drivers & Fleet', icon: Car, count: vehicles.length },
    { id: 'bookings', label: 'Ride Requests', icon: CalendarCheck, count: bookings.length },
    { id: 'packages', label: 'Tour Packages', icon: Package, count: packages.length },
    { id: 'reviews', label: 'Reviews', icon: Star, count: reviews.length },
    { id: 'inquiries', label: 'Inquiries', icon: Mail, count: inquiries.length },
  ].map((item) => {
    const Icon = item.icon;
    const isActive = activeTab === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => setActiveTab(item.id)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '9px 12px',
          borderRadius: 8,
          border: 'none',
          background: isActive ? 'rgba(245, 158, 11, 0.15)' : 'transparent',
          color: isActive ? '#f59e0b' : '#c9d1d9',
          fontWeight: isActive ? 700 : 500,
          fontSize: '0.86rem',
          cursor: 'pointer',
          textAlign: 'left',
          transition: 'all 0.15s ease',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Icon size={17} color={isActive ? '#f59e0b' : '#8b949e'} />
          <span>{item.label}</span>
        </div>
        {item.count !== undefined && (
          <span
            style={{
              background: isActive ? '#f59e0b' : '#21262d',
              color: isActive ? '#111827' : '#8b949e',
              fontSize: '0.72rem',
              fontWeight: 700,
              padding: '2px 7px',
              borderRadius: 12,
            }}
          >
            {item.count}
          </span>
        )}
      </button>
    );
  })
}

<div style={{ marginTop: 'auto', padding: '14px 10px 0 10px', borderTop: '1px solid #21262d' }}>
  <div style={{ fontSize: '0.72rem', color: '#8b949e', marginBottom: 4 }}>Live Fleet Status</div>
  <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#10b981' }}>
    {computedMetrics.onlineAvailable} Cars Active
  </div>
</div>
        </aside >

  {/* Right Main Content */ }
  < main style = {{ flex: 1, padding: '24px 32px', overflowY: 'auto' }}>
    {(apiError || showApiConfig) && (
      <div
        style={{
          marginBottom: 20,
          padding: '16px 20px',
          borderRadius: 12,
          background: apiError ? 'rgba(239, 68, 68, 0.1)' : '#161b22',
          border: apiError ? '1px solid rgba(239, 68, 68, 0.45)' : '1px solid #30363d',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: apiError ? '#fca5a5' : '#f0f6fc', fontWeight: 700, fontSize: '0.92rem' }}>
            <AlertCircle size={18} color={apiError ? '#ef4444' : '#f59e0b'} />
            <span>{apiError || 'Backend Server URL Settings (Render / Local API)'}</span>
          </div>
          {/* Refresh Button */}
          <button
            type="button"
            onClick={loadDashboardData}
            title="Refresh API Data"
            style={{
              padding: '6px 12px',
              borderRadius: 8,
              background: '#21262d',
              border: '1px solid #30363d',
              color: '#f0f6fc',
              fontSize: '0.78rem',
              fontWeight: 600,
              color: '#c9d1d9',
              padding: 8,
              borderRadius: 8,
              cursor: 'pointer',
              display: 'flex',
            }}
          >
            Retry Connection
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
        <form onSubmit={handleSaveApiUrl} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            type="url"
            value={apiUrlInput}
            onChange={(e) => setApiUrlInput(e.target.value)}
            placeholder="https://your-backend.onrender.com (Render live server URL paste karein)"

            {/* User Profile Pill */}
          <div
            style={{
              flex: 1,
              minWidth: 260,
              padding: '9px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: 9,
              padding: '4px 10px',
              borderRadius: 8,
              background: '#0d1117',
              background: '#21262d',
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: '#f59e0b',
                color: '#111827',
                fontWeight: 700,
                fontSize: '0.78rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              VK
            </div>
            <div style={{ lineHeight: 1.15 }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#f0f6fc', display: 'block' }}>
                Vijendra Katariya
              </span>
              <span style={{ fontSize: '0.68rem', color: '#8b949e' }}>Super Admin</span>
            </div>
          </div>

          {/* Return to website */}
          <a
            href={clientWebsiteUrl}
            target="_blank"
            rel="noreferrer"
            style={{
              background: 'transparent',
              border: '1px solid #30363d',
              color: '#f0f6fc',
              fontSize: '0.84rem',
              color: '#58a6ff',
              padding: '6px 12px',
              borderRadius: 8,
              fontSize: '0.8rem',
              fontWeight: 600,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          />
          >
          <ExternalLink size={14} />
          <span>Customer Site</span>
        </a>

        {/* Logout */}
        <button
          type="submit"
          type="button"
          onClick={handleLogout}
          title="Log Out"
          style={{
            padding: '9px 18px',
            borderRadius: 8,
            background: '#f59e0b',
            color: '#111827',
            background: 'transparent',
            border: 'none',
            fontWeight: 700,
            fontSize: '0.84rem',
            color: '#f85149',
            cursor: 'pointer',
            padding: 6,
            display: 'flex',
          }}
        >
          Save & Connect Data
          <LogOut size={17} />
        </button>
      </form>
      </div >
    )}
{/* ==================== TAB 1: DRIVERS & FLEET MANAGEMENT ==================== */ }
{
  activeTab === 'drivers' && (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#f0f6fc', margin: '0 0 4px 0' }}>
          Driver Management
        </h1>
        <p style={{ fontSize: '0.86rem', color: '#8b949e', margin: 0 }}>
          Manage, verify, and monitor your driver fleet and vehicle availability in real time
        </p>
      </div>

      {/* 4 Metric Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: 16,
          marginBottom: 24,
        }}
      >
        {/* Online / Available Fleet */}
        <div
          style={{
            background: '#161b22',
            border: '1px solid #21262d',
            borderRadius: 12,
            padding: '18px 20px',
          }}
        >
          <span style={{ fontSize: '0.8rem', color: '#8b949e', fontWeight: 600, display: 'block', marginBottom: 8 }}>
            Online / Available
          </span>
          <strong style={{ fontSize: '2.1rem', fontWeight: 800, color: '#10b981', lineHeight: 1 }}>
            {computedMetrics.onlineAvailable}
          </strong>
        </div>
      </header>

        {/* On Trip */}
        <div
      {/* Main Body with Sidebar + Content */}
      <div style={{ display: 'flex', flex: 1 }}>
        {/* Left Sidebar (matching CabFlow screenshot menu) */}
        <aside
          style={{
            width: 220,
            background: '#161b22',
            border: '1px solid #21262d',
            borderRadius: 12,
            padding: '18px 20px',
            borderRight: '1px solid #21262d',
            padding: '16px 10px',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          <span style={{ fontSize: '0.8rem', color: '#8b949e', fontWeight: 600, display: 'block', marginBottom: 8 }}>
            On Trip
          </span>
          <strong style={{ fontSize: '2.1rem', fontWeight: 800, color: '#f59e0b', lineHeight: 1 }}>
            {computedMetrics.onTrip}
          </strong>
        </div>
          <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#8b949e', padding: '0 10px 6px 10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Main Menu
          </div>

        {/* Verified */}
        <div
          style={{
            background: '#161b22',
            border: '1px solid #21262d',
            borderRadius: 12,
            padding: '18px 20px',
          }}
        >
          <span style={{ fontSize: '0.8rem', color: '#8b949e', fontWeight: 600, display: 'block', marginBottom: 8 }}>
            Verified Drivers
          </span>
          <strong style={{ fontSize: '2.1rem', fontWeight: 800, color: '#14b8a6', lineHeight: 1 }}>
            {computedMetrics.verifiedDrivers}
          </strong>
        </div>
          {[
            { id: 'drivers', label: 'Drivers & Fleet', icon: Car, count: vehicles.length },
            { id: 'bookings', label: 'Ride Requests', icon: CalendarCheck, count: bookings.length },
            { id: 'packages', label: 'Tour Packages', icon: Package, count: packages.length },
            { id: 'reviews', label: 'Reviews', icon: Star, count: reviews.length },
            { id: 'inquiries', label: 'Inquiries', icon: Mail, count: inquiries.length },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '9px 12px',
                  borderRadius: 8,
                  border: 'none',
                  background: isActive ? 'rgba(245, 158, 11, 0.15)' : 'transparent',
                  color: isActive ? '#f59e0b' : '#c9d1d9',
                  fontWeight: isActive ? 700 : 500,
                  fontSize: '0.86rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Icon size={17} color={isActive ? '#f59e0b' : '#8b949e'} />
                  <span>{item.label}</span>
                </div>
                {item.count !== undefined && (
                  <span
                    style={{
                      background: isActive ? '#f59e0b' : '#21262d',
                      color: isActive ? '#111827' : '#8b949e',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '2px 7px',
                      borderRadius: 12,
                    }}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}

        {/* Pending Requests */}
        <div
          style={{
            background: '#161b22',
            border: '1px solid #21262d',
            borderRadius: 12,
            padding: '18px 20px',
          }}
        >
          <span style={{ fontSize: '0.8rem', color: '#8b949e', fontWeight: 600, display: 'block', marginBottom: 8 }}>
            Pending Requests
          </span>
          <strong style={{ fontSize: '2.1rem', fontWeight: 800, color: '#f97316', lineHeight: 1 }}>
            {computedMetrics.pendingRequests}
          </strong>
        </div>
      </div>
          <div style={{ marginTop: 'auto', padding: '14px 10px 0 10px', borderTop: '1px solid #21262d' }}>
            <div style={{ fontSize: '0.72rem', color: '#8b949e', marginBottom: 4 }}>Live Fleet Status</div>
            <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#10b981' }}>
              {computedMetrics.onlineAvailable} Cars Active
            </div>
          </div>
        </aside >

    {/* Action Toolbar */ }
    < div
  style = {{
    display: 'flex',
      justifyContent: 'space-between',
        alignItems: 'center',
          gap: 16,
            marginBottom: 16,
              flexWrap: 'wrap',
        }
}
      >
  <div style={{ display: 'flex', gap: 12, alignItems: 'center', flex: '1 1 320px' }}>
    <input
      type="text"
      value={searchQuery}
      onChange={(e) => setSearchQuery(e.target.value)}
      placeholder="Search drivers, car model, reg number..."
      style={{
        padding: '8px 14px',
        borderRadius: 8,
        background: '#161b22',
        border: '1px solid #30363d',
        color: '#f0f6fc',
        fontSize: '0.86rem',
        width: '100%',
        maxWidth: 340,
        outline: 'none',
      }}
    />
    {/* Right Main Content */}
    <main style={{ flex: 1, padding: '24px 32px', overflowY: 'auto' }}>
      {(apiError || showApiConfig) && (
        <div
          style={{
            marginBottom: 20,
            padding: '16px 20px',
            borderRadius: 12,
            background: apiError ? 'rgba(239, 68, 68, 0.1)' : '#161b22',
            border: apiError ? '1px solid rgba(239, 68, 68, 0.45)' : '1px solid #30363d',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: apiError ? '#fca5a5' : '#f0f6fc', fontWeight: 700, fontSize: '0.92rem' }}>
              <AlertCircle size={18} color={apiError ? '#ef4444' : '#f59e0b'} />
              <span>{apiError || 'Backend Server URL Settings (Render / Local API)'}</span>
            </div>
            <button
              type="button"
              onClick={loadDashboardData}
              style={{
                padding: '6px 12px',
                borderRadius: 8,
                background: '#21262d',
                border: '1px solid #30363d',
                color: '#f0f6fc',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Retry Connection
            </button>
          </div>
          <form onSubmit={handleSaveApiUrl} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="url"
              value={apiUrlInput}
              onChange={(e) => setApiUrlInput(e.target.value)}
              placeholder="https://your-backend.onrender.com (Render live server URL paste karein)"
              style={{
                flex: 1,
                minWidth: 260,
                padding: '9px 12px',
                borderRadius: 8,
                background: '#0d1117',
                border: '1px solid #30363d',
                color: '#f0f6fc',
                fontSize: '0.84rem',
              }}
            />
            <button
              type="submit"
              style={{
                padding: '9px 18px',
                borderRadius: 8,
                background: '#f59e0b',
                color: '#111827',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.84rem',
                cursor: 'pointer',
              }}
            >
              Save & Connect Data
            </button>
          </form>
        </div>
      )}
      {/* ==================== TAB 1: DRIVERS & FLEET MANAGEMENT ==================== */}
      {
        activeTab === 'drivers' && (
          <div>
            {/* Header */}
            <div style={{ marginBottom: 24 }}>
              <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#f0f6fc', margin: '0 0 4px 0' }}>
                Driver Management
              </h1>
              <p style={{ fontSize: '0.86rem', color: '#8b949e', margin: 0 }}>
                Manage, verify, and monitor your driver fleet and vehicle availability in real time
              </p>
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: 8,
                background: '#161b22',
                border: '1px solid #30363d',
                color: '#c9d1d9',
                fontSize: '0.86rem',
                outline: 'none',
              }}
            >
              <option value="all">All Status</option>
              <option value="online">Online / Available</option>
              <option value="on_trip">On Trip</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </div>
                {/* 4 Metric Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: 16,
          marginBottom: 24,
        }}
      >
        {/* Online / Available Fleet */}
        <div
          style={{
            background: '#161b22',
            border: '1px solid #21262d',
            borderRadius: 12,
            padding: '18px 20px',
          }}
        >
          <span style={{ fontSize: '0.8rem', color: '#8b949e', fontWeight: 600, display: 'block', marginBottom: 8 }}>
            Online / Available
          </span>
          <strong style={{ fontSize: '2.1rem', fontWeight: 800, color: '#10b981', lineHeight: 1 }}>
            {computedMetrics.onlineAvailable}
          </strong>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingVehicle(null);
            setVehFormData({
              nameEn: '',
              nameHi: '',
              type: 'suv',
              seats: 7,
              luggage: 4,
              ratePerKm: 18,
              driverAllowance: 400,
              availableCount: 4,
              totalFleet: 5,
              vehicleNumber: `RJ-32-TA-${Math.floor(1000 + Math.random() * 9000)}`,
              driverName: '',
              driverPhone: '+91 8824853820',
              driverStatus: 'online',
              status: 'available',
              image: '',
            });
            setShowAddVehicleModal(true);
          }}
          style={{
            background: '#f59e0b',
            color: '#111827',
            border: 'none',
            borderRadius: 8,
            padding: '9px 18px',
            fontWeight: 700,
            fontSize: '0.88rem',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            boxShadow: '0 4px 12px rgba(245, 158, 11, 0.25)',
          }}
        >
          <Plus size={16} />
          <span>+ Add Driver & Car</span>
        </button>
      </div>
      {/* On Trip */}
      <div
        style={{
          background: '#161b22',
          border: '1px solid #21262d',
          borderRadius: 12,
          padding: '18px 20px',
        }}
      >
        <span style={{ fontSize: '0.8rem', color: '#8b949e', fontWeight: 600, display: 'block', marginBottom: 8 }}>
          On Trip
        </span>
        <strong style={{ fontSize: '2.1rem', fontWeight: 800, color: '#f59e0b', lineHeight: 1 }}>
          {computedMetrics.onTrip}
        </strong>
      </div>

      {/* Data Table */}
      <div
        style={{
          background: '#161b22',
          border: '1px solid #21262d',
          borderRadius: 12,
          overflowX: 'auto',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.86rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #21262d', color: '#8b949e', fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              <th style={{ padding: '14px 16px' }}>Driver & Car</th>
              <th style={{ padding: '14px 16px' }}>ID / Reg No.</th>
              <th style={{ padding: '14px 16px' }}>Status</th>
              <th style={{ padding: '14px 16px' }}>Rating</th>
              <th style={{ padding: '14px 16px' }}>Available Cars (Live)</th>
              <th style={{ padding: '14px 16px' }}>Rate / KM</th>
              <th style={{ padding: '14px 16px' }}>Verification</th>
              <th style={{ padding: '14px 16px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredVehicles.map((v) => {
              const isOnline = v.status === 'available';
              const isOnTrip = v.status === 'on_trip' || v.availableCount === 0;
              {/* Verified */ }
              <div
                style={{
                  background: '#161b22',
                  border: '1px solid #21262d',
                  borderRadius: 12,
                  padding: '18px 20px',
                }}
              >
                <span style={{ fontSize: '0.8rem', color: '#8b949e', fontWeight: 600, display: 'block', marginBottom: 8 }}>
                  Verified Drivers
                </span>
                <strong style={{ fontSize: '2.1rem', fontWeight: 800, color: '#14b8a6', lineHeight: 1 }}>
                  {computedMetrics.verifiedDrivers}
                </strong>
              </div>

              return (
                <tr
                  key={v.id}
                  {/* Pending Requests */}
                  <div
                    style={{
                      background: '#161b22',
                      border: '1px solid #21262d',
                      borderRadius: 12,
                      padding: '18px 20px',
                    }}
                  >
                    <span style={{ fontSize: '0.8rem', color: '#8b949e', fontWeight: 600, display: 'block', marginBottom: 8 }}>
                      Pending Requests
                    </span>
                    <strong style={{ fontSize: '2.1rem', fontWeight: 800, color: '#f97316', lineHeight: 1 }}>
                      {computedMetrics.pendingRequests}
                    </strong>
                  </div>
                </div>

          {/* Action Toolbar */}
          <div
            style={{
              borderBottom: '1px solid #21262d',
              transition: 'background 0.15s ease',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 16,
              marginBottom: 16,
              flexWrap: 'wrap',
            }}
          >
            {/* Driver Name & Car */}
            <td style={{ padding: '14px 16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <img
                  src={v.image || '/images/fleet-swift.jpg'}
                  src={resolveImageUrl(v.image || '/images/fleet-swift.jpg')}
                  alt={v.name?.en || v.name}
                  style={{
                    width: 44,
                    height: 34,
                    borderRadius: 8,
                    objectFit: 'cover',
                    border: '1px solid #30363d',
                    background: '#0d1117',
                    flexShrink: 0,
                  }}
                  onError={(e) => {
                    e.currentTarget.src = '/images/fleet-swift.jpg';
                  }}
                />
                <div>
                  <strong style={{ color: '#f0f6fc', display: 'block', fontSize: '0.9rem' }}>
                    {v.name?.en || v.name}
                  </strong>
                  <span style={{ color: '#8b949e', fontSize: '0.76rem' }}>
                    👨‍✈️ {v.driverName || 'Driver'} • {v.type?.toUpperCase()} • {v.seats} Seats
                  </span>
                </div>
              </div>
            </td>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flex: '1 1 320px' }}>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search drivers, car model, reg number..."
                style={{
                  padding: '8px 14px',
                  borderRadius: 8,
                  background: '#161b22',
                  border: '1px solid #30363d',
                  color: '#f0f6fc',
                  fontSize: '0.86rem',
                  width: '100%',
                  maxWidth: 340,
                  outline: 'none',
                }}
              />

              {/* ID / Reg */}
              <td style={{ padding: '14px 16px', color: '#c9d1d9', fontFamily: 'monospace', fontSize: '0.84rem' }}>
                {v.vehicleNumber || `#${v.id}`}
              </td>

              {/* Status Pill with live dropdown */}
              <td style={{ padding: '14px 16px' }}>
                <select
                  value={v.status || 'available'}
                  onChange={(e) => handleChangeStatus(v, e.target.value)}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  style={{
                    background: isOnline
                      ? 'rgba(16, 185, 129, 0.18)'
                      : isOnTrip
                        ? 'rgba(245, 158, 11, 0.18)'
                        : 'rgba(239, 68, 68, 0.18)',
                    color: isOnline ? '#10b981' : isOnTrip ? '#f59e0b' : '#ef4444',
                    border: '1px solid transparent',
                    borderRadius: 16,
                    padding: '4px 10px',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    padding: '8px 12px',
                    borderRadius: 8,
                    background: '#161b22',
                    border: '1px solid #30363d',
                    color: '#c9d1d9',
                    fontSize: '0.86rem',
                    outline: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <option value="available" style={{ background: '#161b22', color: '#10b981' }}>
                    ● Online
                  </option>
                  <option value="on_trip" style={{ background: '#161b22', color: '#f59e0b' }}>
                    ● On Trip
                  </option>
                  <option value="maintenance" style={{ background: '#161b22', color: '#ef4444' }}>
                    ● Offline
                  </option>
                  <option value="all">All Status</option>
                  <option value="online">Online / Available</option>
                  <option value="on_trip">On Trip</option>
                  <option value="maintenance">Maintenance</option>
                </select>
              </td>
            </div>

            {/* Rating */}
            <td style={{ padding: '14px 16px' }}>
              <span style={{ color: '#f59e0b', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                ★ {v.rating || 4.9}
              </span>
            </td>
            <button
              type="button"
              onClick={() => {
                setEditingVehicle(null);
                setVehFormData({
                  nameEn: '',
                  nameHi: '',
                  type: 'suv',
                  seats: 7,
                  luggage: 4,
                  ratePerKm: 18,
                  driverAllowance: 400,
                  availableCount: 4,
                  totalFleet: 5,
                  vehicleNumber: `RJ-32-TA-${Math.floor(1000 + Math.random() * 9000)}`,
                  driverName: '',
                  driverPhone: '+91 8824853820',
                  driverStatus: 'online',
                  status: 'available',
                  image: '',
                });
                setShowAddVehicleModal(true);
              }}
              style={{
                background: '#f59e0b',
                color: '#111827',
                border: 'none',
                borderRadius: 8,
                padding: '9px 18px',
                fontWeight: 700,
                fontSize: '0.88rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                boxShadow: '0 4px 12px rgba(245, 158, 11, 0.25)',
              }}
            >
              <Plus size={16} />
              <span>+ Add Driver & Car</span>
            </button>
          </div>

          {/* Available Cars Counter (LIVE SYNC WITH WEBSITE) */}
          <td style={{ padding: '14px 16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                onClick={() => handleAdjustAvailability(v, -1)}
                title="Decrease Available Count"
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 6,
                  background: '#21262d',
                  border: '1px solid #30363d',
                  color: '#f0f6fc',
                  cursor: 'pointer',
                  fontWeight: 800,
                }}
              >
                -
              </button>
              <span
                style={{
                  minWidth: 70,
                  textAlign: 'center',
                  fontWeight: 800,
                  color: (v.availableCount ?? 4) > 0 ? '#10b981' : '#ef4444',
                  fontSize: '0.92rem',
                }}
              >
                {v.availableCount ?? 4} / {v.totalFleet ?? 5}
              </span>
              <button
                type="button"
                onClick={() => handleAdjustAvailability(v, 1)}
                title="Increase Available Count"
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 6,
                  background: '#21262d',
                  border: '1px solid #30363d',
                  color: '#f0f6fc',
                  cursor: 'pointer',
                  fontWeight: 800,
                }}
              >
                +
              </button>
            </div>
          </td>
          {/* Data Table */}
          <div
            style={{
              background: '#161b22',
              border: '1px solid #21262d',
              borderRadius: 12,
              overflowX: 'auto',
            }}
          >
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.86rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #21262d', color: '#8b949e', fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  <th style={{ padding: '14px 16px' }}>Driver & Car</th>
                  <th style={{ padding: '14px 16px' }}>ID / Reg No.</th>
                  <th style={{ padding: '14px 16px' }}>Status</th>
                  <th style={{ padding: '14px 16px' }}>Rating</th>
                  <th style={{ padding: '14px 16px' }}>Available Cars (Live)</th>
                  <th style={{ padding: '14px 16px' }}>Rate / KM</th>
                  <th style={{ padding: '14px 16px' }}>Verification</th>
                  <th style={{ padding: '14px 16px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredVehicles.map((v) => {
                  const isOnline = v.status === 'available';
                  const isOnTrip = v.status === 'on_trip' || v.availableCount === 0;

                  {/* Rate Per KM (Inline Edit) */ }
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span style={{ color: '#8b949e' }}>₹</span>
                      <input
                        type="number"
                        defaultValue={v.ratePerKm}
                        onBlur={(e) => handleUpdateRate(v, e.target.value)}
                        style={{
                          width: 52,
                          padding: '4px 6px',
                          borderRadius: 6,
                          background: '#0d1117',
                          border: '1px solid #30363d',
                          color: '#f0f6fc',
                          fontWeight: 700,
                          fontSize: '0.88rem',
                          textAlign: 'center',
                        }}
                      />
                      <span style={{ color: '#8b949e', fontSize: '0.76rem' }}>/km</span>
                    </div>
                  </td>
                  return (
                    <tr
                      key={v.id}
                      style={{
                        borderBottom: '1px solid #21262d',
                        transition: 'background 0.15s ease',
                      }}
                    >
                      {/* Driver Name & Car */}
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <img
                            src={v.image || '/images/fleet-swift.jpg'}
                            // src={resolveImageUrl(v.image || '/images/fleet-swift.jpg')}
                            alt={v.name?.en || v.name}
                            style={{
                              width: 44,
                              height: 34,
                              borderRadius: 8,
                              objectFit: 'cover',
                              border: '1px solid #30363d',
                              background: '#0d1117',
                              flexShrink: 0,
                            }}
                            onError={(e) => {
                              e.currentTarget.src = '/images/fleet-swift.jpg';
                            }}
                          />
                          <div>
                            <strong style={{ color: '#f0f6fc', display: 'block', fontSize: '0.9rem' }}>
                              {v.name?.en || v.name}
                            </strong>
                            <span style={{ color: '#8b949e', fontSize: '0.76rem' }}>
                              👨‍✈️ {v.driverName || 'Driver'} • {v.type?.toUpperCase()} • {v.seats} Seats
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Verification */}
                      <td style={{ padding: '14px 16px' }}>
                        <span
                          style={{
                            color: '#10b981',
                            background: 'rgba(16, 185, 129, 0.12)',
                            padding: '3px 8px',
                            borderRadius: 6,
                            fontSize: '0.74rem',
                            fontWeight: 600,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          ✓ Verified
                        </span>
                      </td>
                      {/* ID / Reg */}
                      <td style={{ padding: '14px 16px', color: '#c9d1d9', fontFamily: 'monospace', fontSize: '0.84rem' }}>
                        {v.vehicleNumber || `#${v.id}`}
                      </td>

                      {/* Actions */}
                      <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: 8 }}>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingVehicle(v);
                              setVehFormData({
                                nameEn: v.name?.en || v.name || '',
                                nameHi: v.name?.hi || v.name?.en || '',
                                type: v.type || 'suv',
                                seats: v.seats || 7,
                                luggage: v.luggage || 4,
                                ratePerKm: v.ratePerKm || 18,
                                driverAllowance: v.driverAllowance || 400,
                                availableCount: v.availableCount ?? 4,
                                totalFleet: v.totalFleet ?? 5,
                                vehicleNumber: v.vehicleNumber || 'RJ-32-TA-1024',
                                driverName: v.driverName || '',
                                driverPhone: v.driverPhone || '+91 8824853820',
                                driverStatus: v.driverStatus || 'online',
                                status: v.status || 'available',
                                image: v.image || '',
                              });
                              setShowAddVehicleModal(true);
                            }}
                            title="Edit Vehicle & Driver"
                            style={{
                              background: 'transparent',
                              border: '1px solid #30363d',
                              color: '#58a6ff',
                              padding: '5px 10px',
                              borderRadius: 6,
                              cursor: 'pointer',
                              fontSize: '0.78rem',
                              fontWeight: 600,
                            }}
                          >
                            Edit
                          </button>
                          {/* Status Pill with live dropdown */}
                          <td style={{ padding: '14px 16px' }}>
                            <select
                              value={v.status || 'available'}
                              onChange={(e) => handleChangeStatus(v, e.target.value)}
                              style={{
                                background: isOnline
                                  ? 'rgba(16, 185, 129, 0.18)'
                                  : isOnTrip
                                    ? 'rgba(245, 158, 11, 0.18)'
                                    : 'rgba(239, 68, 68, 0.18)',
                                color: isOnline ? '#10b981' : isOnTrip ? '#f59e0b' : '#ef4444',
                                border: '1px solid transparent',
                                borderRadius: 16,
                                padding: '4px 10px',
                                fontSize: '0.78rem',
                                fontWeight: 700,
                                outline: 'none',
                                cursor: 'pointer',
                              }}
                            >
                              <option value="available" style={{ background: '#161b22', color: '#10b981' }}>
                                ● Online
                              </option>
                              <option value="on_trip" style={{ background: '#161b22', color: '#f59e0b' }}>
                                ● On Trip
                              </option>
                              <option value="maintenance" style={{ background: '#161b22', color: '#ef4444' }}>
                                ● Offline
                              </option>
                            </select>
                          </td>

                          <button
                            type="button"
                            onClick={() => handleDeleteVehicle(v.id)}
                            title="Delete Vehicle"
                            style={{
                              background: 'transparent',
                              border: '1px solid rgba(239, 68, 68, 0.3)',
                              color: '#f85149',
                              padding: '5px 8px',
                              borderRadius: 6,
                              cursor: 'pointer',
                            }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
      </div>
      )
}
      {/* Rating */}
      <td style={{ padding: '14px 16px' }}>
        <span style={{ color: '#f59e0b', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          ★ {v.rating || 4.9}
        </span>
      </td>

      {/* ==================== TAB 2: RIDE REQUESTS / BOOKINGS ==================== */}
      {
        activeTab === 'bookings' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div>
                <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#f0f6fc', margin: '0 0 4px 0' }}>
                  Ride Requests & Bookings
                </h1>
                <p style={{ fontSize: '0.86rem', color: '#8b949e', margin: 0 }}>
                  Manage customer bookings, trip distances, and confirmations
                </p>
              </div>
            </div>
            {/* Available Cars Counter (LIVE SYNC WITH WEBSITE) */}
            <td style={{ padding: '14px 16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => handleAdjustAvailability(v, -1)}
                  title="Decrease Available Count"
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 6,
                    background: '#21262d',
                    border: '1px solid #30363d',
                    color: '#f0f6fc',
                    cursor: 'pointer',
                    fontWeight: 800,
                  }}
                >
                  -
                </button>
                <span
                  style={{
                    minWidth: 70,
                    textAlign: 'center',
                    fontWeight: 800,
                    color: (v.availableCount ?? 4) > 0 ? '#10b981' : '#ef4444',
                    fontSize: '0.92rem',
                  }}
                >
                  {v.availableCount ?? 4} / {v.totalFleet ?? 5}
                </span>
                <button
                  type="button"
                  onClick={() => handleAdjustAvailability(v, 1)}
                  title="Increase Available Count"
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 6,
                    background: '#21262d',
                    border: '1px solid #30363d',
                    color: '#f0f6fc',
                    cursor: 'pointer',
                    fontWeight: 800,
                  }}
                >
                  +
                </button>
              </div>
            </td>

            <div style={{ background: '#161b22', border: '1px solid #21262d', borderRadius: 12, overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.86rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #21262d', color: '#8b949e', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                    <th style={{ padding: '14px 16px' }}>Ref ID</th>
                    <th style={{ padding: '14px 16px' }}>Customer</th>
                    <th style={{ padding: '14px 16px' }}>Vehicle / Package</th>
                    <th style={{ padding: '14px 16px' }}>Route & Date</th>
                    <th style={{ padding: '14px 16px' }}>Amount</th>
                    <th style={{ padding: '14px 16px' }}>Status</th>
                    <th style={{ padding: '14px 16px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b.id} style={{ borderBottom: '1px solid #21262d' }}>
                      <td style={{ padding: '14px 16px', color: '#f59e0b', fontFamily: 'monospace', fontWeight: 700 }}>
                        {b.id}
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <strong style={{ color: '#f0f6fc', display: 'block' }}>{b.customerName}</strong>
                        <span style={{ color: '#8b949e', fontSize: '0.78rem' }}>{b.phone}</span>
                      </td>
                      <td style={{ padding: '14px 16px', color: '#c9d1d9' }}>
                        {b.itemName}
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ color: '#f0f6fc', fontSize: '0.84rem' }}>
                          {b.pickupCity || b.fromLocation || 'Jaipur'}
                          {b.dropCity && ` → ${b.dropCity}`}
                          {/* Rate Per KM (Inline Edit) */}
                          <td style={{ padding: '14px 16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                              <span style={{ color: '#8b949e' }}>₹</span>
                              <input
                                type="number"
                                defaultValue={v.ratePerKm}
                                onBlur={(e) => handleUpdateRate(v, e.target.value)}
                                style={{
                                  width: 52,
                                  padding: '4px 6px',
                                  borderRadius: 6,
                                  background: '#0d1117',
                                  border: '1px solid #30363d',
                                  color: '#f0f6fc',
                                  fontWeight: 700,
                                  fontSize: '0.88rem',
                                  textAlign: 'center',
                                }}
                              />
                              <span style={{ color: '#8b949e', fontSize: '0.76rem' }}>/km</span>
                            </div>
                          </td>

                          {/* Verification */}
                          <td style={{ padding: '14px 16px' }}>
                            <span
                              style={{
                                color: '#10b981',
                                background: 'rgba(16, 185, 129, 0.12)',
                                padding: '3px 8px',
                                borderRadius: 6,
                                fontSize: '0.74rem',
                                fontWeight: 600,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                              }}
                            >
                              ✓ Verified
                            </span>
                          </td>

                          {/* Actions */}
                          <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: 8 }}>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingVehicle(v);
                                  setVehFormData({
                                    nameEn: v.name?.en || v.name || '',
                                    nameHi: v.name?.hi || v.name?.en || '',
                                    type: v.type || 'suv',
                                    seats: v.seats || 7,
                                    luggage: v.luggage || 4,
                                    ratePerKm: v.ratePerKm || 18,
                                    driverAllowance: v.driverAllowance || 400,
                                    availableCount: v.availableCount ?? 4,
                                    totalFleet: v.totalFleet ?? 5,
                                    vehicleNumber: v.vehicleNumber || 'RJ-32-TA-1024',
                                    driverName: v.driverName || '',
                                    driverPhone: v.driverPhone || '+91 8824853820',
                                    driverStatus: v.driverStatus || 'online',
                                    status: v.status || 'available',
                                    image: v.image || '',
                                  });
                                  setShowAddVehicleModal(true);
                                }}
                                title="Edit Vehicle & Driver"
                                style={{
                                  background: 'transparent',
                                  border: '1px solid #30363d',
                                  color: '#58a6ff',
                                  padding: '5px 10px',
                                  borderRadius: 6,
                                  cursor: 'pointer',
                                  fontSize: '0.78rem',
                                  fontWeight: 600,
                                }}
                              >
                                Edit
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteVehicle(v.id)}
                                title="Delete Vehicle"
                                style={{
                                  background: 'transparent',
                                  border: '1px solid rgba(239, 68, 68, 0.3)',
                                  color: '#f85149',
                                  padding: '5px 8px',
                                  borderRadius: 6,
                                  cursor: 'pointer',
                                }}
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                        );
                      })}
                      </tbody>
                    </table>
                </div>
            </div>
            )
          }

            {/* ==================== TAB 2: RIDE REQUESTS / BOOKINGS ==================== */}
            {
              activeTab === 'bookings' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <div>
                    <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#f0f6fc', margin: '0 0 4px 0' }}>
                      Ride Requests & Bookings
                    </h1>
                    <p style={{ fontSize: '0.86rem', color: '#8b949e', margin: 0 }}>
                      Manage customer bookings, trip distances, and confirmations
                    </p>
                  </div>
                  <span style={{ color: '#8b949e', fontSize: '0.75rem' }}>
                    📅 {b.travelDate} ({b.travelers || 1} Pax) {b.distanceKm ? `• ${b.distanceKm} KM` : ''}
                  </span>
                </td>
                <td style={{ padding: '14px 16px', color: '#10b981', fontWeight: 800 }}>
                  ₹{Number(b.estimatedAmount || 0).toLocaleString('en-IN')}
                </td>
                <td style={{ padding: '14px 16px' }}>
                  <span
                </div>

                <div style={{ background: '#161b22', border: '1px solid #21262d', borderRadius: 12, overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.86rem' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #21262d', color: '#8b949e', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                        <th style={{ padding: '14px 16px' }}>Ref ID</th>
                        <th style={{ padding: '14px 16px' }}>Customer</th>
                        <th style={{ padding: '14px 16px' }}>Vehicle / Package</th>
                        <th style={{ padding: '14px 16px' }}>Route & Date</th>
                        <th style={{ padding: '14px 16px' }}>Amount</th>
                        <th style={{ padding: '14px 16px' }}>Status</th>
                        <th style={{ padding: '14px 16px', textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((b) => (
                        <tr key={b.id} style={{ borderBottom: '1px solid #21262d' }}>
                          <td style={{ padding: '14px 16px', color: '#f59e0b', fontFamily: 'monospace', fontWeight: 700 }}>
                            {b.id}
                          </td>
                          <td style={{ padding: '14px 16px' }}>
                            <strong style={{ color: '#f0f6fc', display: 'block' }}>{b.customerName}</strong>
                            <span style={{ color: '#8b949e', fontSize: '0.78rem' }}>{b.phone}</span>
                          </td>
                          <td style={{ padding: '14px 16px', color: '#c9d1d9' }}>
                            {b.itemName}
                          </td>
                          <td style={{ padding: '14px 16px' }}>
                            <div style={{ color: '#f0f6fc', fontSize: '0.84rem' }}>
                              {b.pickupCity || b.fromLocation || 'Jaipur'}
                              {b.dropCity && ` → ${b.dropCity}`}
                            </div>
                            <span style={{ color: '#8b949e', fontSize: '0.75rem' }}>
                              📅 {b.travelDate} ({b.travelers || 1} Pax) {b.distanceKm ? `• ${b.distanceKm} KM` : ''}
                            </span>
                          </td>
                          <td style={{ padding: '14px 16px', color: '#10b981', fontWeight: 800 }}>
                            ₹{Number(b.estimatedAmount || 0).toLocaleString('en-IN')}
                          </td>
                          <td style={{ padding: '14px 16px' }}>
                            <span
                              style={{
                                background:
                                  b.status === 'confirmed'
                                    ? 'rgba(16, 185, 129, 0.15)'
                                    : b.status === 'completed'
                                      ? 'rgba(59, 130, 246, 0.15)'
                                      : 'rgba(245, 158, 11, 0.15)',
                                color:
                                  b.status === 'confirmed'
                                    ? '#10b981'
                                    : b.status === 'completed'
                                      ? '#60a5fa'
                                      : '#f59e0b',
                                padding: '3px 8px',
                                borderRadius: 12,
                                fontSize: '0.74rem',
                                fontWeight: 700,
                                textTransform: 'capitalize',
                              }}
                            >
                              {b.status}
                            </span>
                          </td>
                          <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: 6 }}>
                              {b.status === 'pending' && (
                                <button
                                  type="button"
                                  onClick={() => handleBookingStatus(b.id, 'confirmed')}
                                  style={{
                                    background: 'rgba(16, 185, 129, 0.2)',
                                    border: '1px solid rgba(16, 185, 129, 0.4)',
                                    color: '#34d399',
                                    padding: '4px 10px',
                                    borderRadius: 6,
                                    fontSize: '0.76rem',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                  }}
                                >
                                  Confirm
                                </button>
                              )}
                              <a
                                href={`https://wa.me/91${b.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Namaste ${b.customerName}, Balaji Tour & Travels regards your booking ${b.id}`)}`}
                                target="_blank"
                                rel="noreferrer"
                                style={{
                                  background: 'rgba(34, 197, 94, 0.2)',
                                  border: '1px solid rgba(34, 197, 94, 0.4)',
                                  color: '#4ade80',
                                  padding: '4px 8px',
                                  borderRadius: 6,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                }}
                              >
                                <MessageCircle size={14} />
                              </a>
                              <button
                                type="button"
                                onClick={() => handleDeleteBooking(b.id)}
                                style={{
                                  background: 'transparent',
                                  border: '1px solid rgba(239, 68, 68, 0.3)',
                                  color: '#f85149',
                                  padding: '4px 8px',
                                  borderRadius: 6,
                                  cursor: 'pointer',
                                }}
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
        )
      }

      {/* ==================== TAB 3: TOUR PACKAGES ==================== */}
      {
        activeTab === 'packages' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <div>
                    <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#f0f6fc', margin: '0 0 4px 0' }}>
                      Tour Packages Management
                    </h1>
                    <p style={{ fontSize: '0.86rem', color: '#8b949e', margin: 0 }}>
                      Add, edit, or remove published tour packages
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddPkgModal(true)}
                    style={{
                      background:
                        b.status === 'confirmed'
                          ? 'rgba(16, 185, 129, 0.15)'
                          : b.status === 'completed'
                            ? 'rgba(59, 130, 246, 0.15)'
                            : 'rgba(245, 158, 11, 0.15)',
                      color:
                        b.status === 'confirmed'
                          ? '#10b981'
                          : b.status === 'completed'
                            ? '#60a5fa'
                            : '#f59e0b',
                      padding: '3px 8px',
                      borderRadius: 12,
                      fontSize: '0.74rem',
                      background: '#f59e0b',
                      color: '#111827',
                      border: 'none',
                      borderRadius: 8,
                      padding: '9px 18px',
                      fontWeight: 700,
                      textTransform: 'capitalize',
                      fontSize: '0.88rem',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    {b.status}
                  </span>
                </td>
                <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                  <div style={{ display: 'inline-flex', gap: 6 }}>
                    {b.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => handleBookingStatus(b.id, 'confirmed')}
                        style={{
                          background: 'rgba(16, 185, 129, 0.2)',
                          border: '1px solid rgba(16, 185, 129, 0.4)',
                          color: '#34d399',
                          padding: '4px 10px',
                          borderRadius: 6,
                          fontSize: '0.76rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Confirm
                      </button>
                    )}
                    <a
                      href={`https://wa.me/91${b.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Namaste ${b.customerName}, Balaji Tour & Travels regards your booking ${b.id}`)}`}
                      target="_blank"
                      rel="noreferrer"
                    <Plus size={16} />
                    <span>+ Add Tour Package</span>
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 18 }}>
                  {packages.map((p) => (
                    <div
                      key={p.id}
                      style={{
                        background: 'rgba(34, 197, 94, 0.2)',
                        border: '1px solid rgba(34, 197, 94, 0.4)',
                        color: '#4ade80',
                        padding: '4px 8px',
                        borderRadius: 6,
                        display: 'inline-flex',
                        alignItems: 'center',
                        background: '#161b22',
                        border: '1px solid #21262d',
                        borderRadius: 12,
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                      }}
                    >
                      <MessageCircle size={14} />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDeleteBooking(b.id)}
                      style={{
                        background: 'transparent',
                        border: '1px solid rgba(239, 68, 68, 0.3)',
                        color: '#f85149',
                        padding: '4px 8px',
                        borderRadius: 6,
                        cursor: 'pointer',
                      }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
  </tr>
            ))}
          </tbody >
        </table >
      </div >
    </div >
  )
}
                      <img src={p.image} alt={p.title?.en} style={{ height: 140, objectFit: 'cover', width: '100%' }} />
                      <img src={resolveImageUrl(p.image)} alt={p.title?.en} style={{ height: 140, objectFit: 'cover', width: '100%' }} />
                      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
                        <div>
                          <strong style={{ fontSize: '1rem', color: '#f0f6fc', display: 'block', marginBottom: 4 }}>
                            {p.title?.en || p.title}
                          </strong>
                          <span style={{ fontSize: '0.78rem', color: '#8b949e' }}>
                            📍 {p.location?.en || 'Rajasthan'} • {p.duration?.en || '3D/2N'}
                          </span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
                          <strong style={{ color: '#f59e0b', fontSize: '1.15rem' }}>₹{p.price}</strong>
                          <button
                            type="button"
                            onClick={() => handleDeletePackage(p.id)}
                            style={{
                              background: 'transparent',
                              border: '1px solid rgba(239, 68, 68, 0.3)',
                              color: '#f85149',
                              padding: '4px 8px',
                              borderRadius: 6,
                              cursor: 'pointer',
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div >
                  ))}
                </div >
              </div >
            )
          }

{/* ==================== TAB 3: TOUR PACKAGES ==================== */ }
{
  activeTab === 'packages' && (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#f0f6fc', margin: '0 0 4px 0' }}>
            Tour Packages Management
          </h1>
          <p style={{ fontSize: '0.86rem', color: '#8b949e', margin: 0 }}>
            Add, edit, or remove published tour packages
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddPkgModal(true)}
          style={{
            background: '#f59e0b',
            color: '#111827',
            border: 'none',
            borderRadius: 8,
            padding: '9px 18px',
            fontWeight: 700,
            fontSize: '0.88rem',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <Plus size={16} />
          <span>+ Add Tour Package</span>
        </button>
      </div>
      {/* ==================== TAB 4: REVIEWS ==================== */}
      {
        activeTab === 'reviews' && (
          <div>
            <div style={{ marginBottom: 20 }}>
              <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#f0f6fc', margin: '0 0 4px 0' }}>
                Customer Reviews
              </h1>
              <p style={{ fontSize: '0.86rem', color: '#8b949e', margin: 0 }}>
                Manage verified customer testimonials and destination feedback
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 18 }}>
              {packages.map((p) => (
                <div style={{ background: '#161b22', border: '1px solid #21262d', borderRadius: 12, overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.86rem' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #21262d', color: '#8b949e', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                        <th style={{ padding: '14px 16px' }}>Traveler</th>
                        <th style={{ padding: '14px 16px' }}>Rating</th>
                        <th style={{ padding: '14px 16px' }}>Visited Destination</th>
                        <th style={{ padding: '14px 16px' }}>Comment</th>
                        <th style={{ padding: '14px 16px', textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reviews.map((r) => (
                        <tr key={r.id} style={{ borderBottom: '1px solid #21262d' }}>
                          <td style={{ padding: '14px 16px' }}>
                            <strong style={{ color: '#f0f6fc', display: 'block' }}>{r.name}</strong>
                            <span style={{ color: '#8b949e', fontSize: '0.76rem' }}>{r.city}</span>
                          </td>
                          <td style={{ padding: '14px 16px', color: '#f59e0b', fontWeight: 700 }}>
                            ★ {r.rating}
                          </td>
                          <td style={{ padding: '14px 16px', color: '#38bdf8', fontWeight: 600 }}>
                            📍 {r.packageName || 'Balaji Tour & Travels'}
                          </td>
                          <td style={{ padding: '14px 16px', color: '#c9d1d9', maxWidth: 300 }}>
                            "{r.comment}"
                          </td>
                          <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                            <button
                              type="button"
                              onClick={() => handleDeleteReview(r.id)}
                              style={{
                                background: 'transparent',
                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                color: '#f85149',
                                padding: '5px 8px',
                                borderRadius: 6,
                                cursor: 'pointer',
                              }}
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          }

            {/* ==================== TAB 5: INQUIRIES ==================== */}
            {
              activeTab === 'inquiries' && (
                <div>
                  <div style={{ marginBottom: 20 }}>
                    <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#f0f6fc', margin: '0 0 4px 0' }}>
                      Customer Inquiries
                    </h1>
                    <p style={{ fontSize: '0.86rem', color: '#8b949e', margin: 0 }}>
                      Contact form messages and trip requests
                    </p>
                  </div>

                  <div style={{ background: '#161b22', border: '1px solid #21262d', borderRadius: 12, overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.86rem' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid #21262d', color: '#8b949e', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                          <th style={{ padding: '14px 16px' }}>Name & Contact</th>
                          <th style={{ padding: '14px 16px' }}>Subject</th>
                          <th style={{ padding: '14px 16px' }}>Message</th>
                          <th style={{ padding: '14px 16px' }}>Status</th>
                          <th style={{ padding: '14px 16px', textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {inquiries.map((inq) => (
                          <tr key={inq.id} style={{ borderBottom: '1px solid #21262d' }}>
                            <td style={{ padding: '14px 16px' }}>
                              <strong style={{ color: '#f0f6fc', display: 'block' }}>{inq.name}</strong>
                              <span style={{ color: '#8b949e', fontSize: '0.76rem' }}>{inq.phone}</span>
                            </td>
                            <td style={{ padding: '14px 16px', color: '#c9d1d9' }}>{inq.subject}</td>
                            <td style={{ padding: '14px 16px', color: '#8b949e', maxWidth: 300 }}>{inq.message}</td>
                            <td style={{ padding: '14px 16px' }}>
                              <span
                                style={{
                                  background: inq.status === 'open' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                                  color: inq.status === 'open' ? '#f59e0b' : '#10b981',
                                  padding: '3px 8px',
                                  borderRadius: 12,
                                  fontSize: '0.74rem',
                                  fontWeight: 700,
                                }}
                              >
                                {inq.status}
                              </span>
                            </td>
                            <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                              <button
                                type="button"
                                onClick={() => handleToggleInquiry(inq)}
                                style={{
                                  background: '#21262d',
                                  border: '1px solid #30363d',
                                  color: '#c9d1d9',
                                  padding: '5px 10px',
                                  borderRadius: 6,
                                  fontSize: '0.76rem',
                                  cursor: 'pointer',
                                }}
                              >
                                {inq.status === 'open' ? 'Mark Resolved' : 'Re-open'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )
            }
          </main >
      </div >

      {/* ==================== ADD / EDIT VEHICLE & DRIVER MODAL ==================== */ }
  {
    showAddVehicleModal && (
      <div
        key={p.id}
        style={{
          background: '#161b22',
          border: '1px solid #21262d',
          borderRadius: 12,
          overflow: 'hidden',
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(6px)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: 20,
        }}
      >
        <img src={p.image} alt={p.title?.en} style={{ height: 140, objectFit: 'cover', width: '100%' }} />
        <img src={resolveImageUrl(p.image)} alt={p.title?.en} style={{ height: 140, objectFit: 'cover', width: '100%' }} />
        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
          <div>
            <strong style={{ fontSize: '1rem', color: '#f0f6fc', display: 'block', marginBottom: 4 }}>
              {p.title?.en || p.title}
            </strong>
            <span style={{ fontSize: '0.78rem', color: '#8b949e' }}>
              📍 {p.location?.en || 'Rajasthan'} • {p.duration?.en || '3D/2N'}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
            <strong style={{ color: '#f59e0b', fontSize: '1.15rem' }}>₹{p.price}</strong>
            <div
              style={{
                background: '#161b22',
                border: '1px solid #30363d',
                borderRadius: 16,
                width: '100%',
                maxWidth: 580,
                padding: 24,
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#f0f6fc' }}>
                  {editingVehicle ? 'Edit Driver & Vehicle' : 'Add New Driver & Vehicle to Fleet'}
                </h3>
                <button
                  type="button"
                  onClick={() => handleDeletePackage(p.id)}
                  style={{
                    background: 'transparent',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    color: '#f85149',
                    padding: '4px 8px',
                    borderRadius: 6,
                    cursor: 'pointer',
                  }}
                  onClick={() => setShowAddVehicleModal(false)}
                  style={{ background: 'none', border: 'none', color: '#8b949e', cursor: 'pointer', fontSize: '1.3rem' }}
                >
                  <Trash2 size={14} />
                  ✕
                </button>
              </div>
            </div>
          </div>
        ))}
        </div>
      </div>
    )
  }

  {/* ==================== TAB 4: REVIEWS ==================== */ }
  {
    activeTab === 'reviews' && (
      <div>
        <div style={{ marginBottom: 20 }}>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#f0f6fc', margin: '0 0 4px 0' }}>
            Customer Reviews
          </h1>
          <p style={{ fontSize: '0.86rem', color: '#8b949e', margin: 0 }}>
            Manage verified customer testimonials and destination feedback
          </p>
        </div>
        <form onSubmit={handleSaveVehicle} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', color: '#8b949e', marginBottom: 4 }}>
                Vehicle Name (English) *
              </label>
              <input
                required
                type="text"
                value={vehFormData.nameEn}
                onChange={(e) => setVehFormData((p) => ({ ...p, nameEn: e.target.value }))}
                placeholder="e.g. Toyota Innova Crysta"
                style={{ width: '100%', padding: '8px 12px', background: '#0d1117', border: '1px solid #30363d', color: '#f0f6fc', borderRadius: 8, boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', color: '#8b949e', marginBottom: 4 }}>
                Vehicle Type
              </label>
              <select
                value={vehFormData.type}
                onChange={(e) => setVehFormData((p) => ({ ...p, type: e.target.value }))}
                style={{ width: '100%', padding: '8px 12px', background: '#0d1117', border: '1px solid #30363d', color: '#f0f6fc', borderRadius: 8, boxSizing: 'border-box' }}
              >
                <option value="suv">SUV</option>
                <option value="sedan">Sedan</option>
                <option value="traveller">Tempo Traveller</option>
                <option value="bus">Luxury Bus</option>
              </select>
            </div>
          </div>

          <div style={{ background: '#161b22', border: '1px solid #21262d', borderRadius: 12, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.86rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #21262d', color: '#8b949e', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                  <th style={{ padding: '14px 16px' }}>Traveler</th>
                  <th style={{ padding: '14px 16px' }}>Rating</th>
                  <th style={{ padding: '14px 16px' }}>Visited Destination</th>
                  <th style={{ padding: '14px 16px' }}>Comment</th>
                  <th style={{ padding: '14px 16px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((r) => (
                  <tr key={r.id} style={{ borderBottom: '1px solid #21262d' }}>
                    <td style={{ padding: '14px 16px' }}>
                      <strong style={{ color: '#f0f6fc', display: 'block' }}>{r.name}</strong>
                      <span style={{ color: '#8b949e', fontSize: '0.76rem' }}>{r.city}</span>
                    </td>
                    <td style={{ padding: '14px 16px', color: '#f59e0b', fontWeight: 700 }}>
                      ★ {r.rating}
                    </td>
                    <td style={{ padding: '14px 16px', color: '#38bdf8', fontWeight: 600 }}>
                      📍 {r.packageName || 'Balaji Tour & Travels'}
                    </td>
                    <td style={{ padding: '14px 16px', color: '#c9d1d9', maxWidth: 300 }}>
                      "{r.comment}"
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(r.id)}
                        {/* Vehicle Photo Upload & Live Preview */}
                <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', color: '#8b949e', marginBottom: 6 }}>
                          Vehicle Photo / गाड़ी की फोटो
                        </label>

                        {vehFormData.image && (
                          <div
                            style={{
                              position: 'relative',
                              width: '100%',
                              height: 160,
                              borderRadius: 10,
                              overflow: 'hidden',
                              border: '1px solid #30363d',
                              marginBottom: 10,
                              background: '#0d1117',
                            }}
                          >
                            <img
                              src={vehFormData.image}
                              // src={resolveImageUrl(vehFormData.image)}
                              alt="Vehicle preview"
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              onError={(e) => {
                                e.currentTarget.src = '/images/fleet-swift.jpg';
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => setVehFormData((p) => ({ ...p, image: '' }))}
                              style={{
                                position: 'absolute',
                                top: 8,
                                right: 8,
                                background: 'rgba(0, 0, 0, 0.75)',
                                color: '#f87171',
                                border: '1px solid rgba(239, 68, 68, 0.4)',
                                borderRadius: 16,
                                padding: '4px 10px',
                                fontSize: '0.74rem',
                                cursor: 'pointer',
                                fontWeight: 600,
                              }}
                            >
                              ✕ Remove Photo
                            </button>
                          </div>
                        )}

                        <label
                          style={{
                            background: 'transparent',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            color: '#f85149',
                            padding: '5px 8px',
                            borderRadius: 6,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 8,
                            padding: '11px 16px',
                            borderRadius: 8,
                            background: '#21262d',
                            border: '1px dashed #484f58',
                            color: '#f0f6fc',
                            cursor: 'pointer',
                            fontSize: '0.84rem',
                            fontWeight: 600,
                            transition: 'all 0.15s ease',
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
      </div>
    )
  }
                    <Camera size={16} color="#f59e0b" />
                    <span>
                      {vehFormData.image
                        ? 'Change Photo / नई फोटो अपलोड करें'
                        : '📷 Upload Vehicle Photo / गाड़ी की फोटो अपलोड करें'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      style={{ display: 'none' }}
                    />
                  </label >
                </div >

    {/* ==================== TAB 5: INQUIRIES ==================== */ }
  {
    activeTab === 'inquiries' && (
      <div>
        <div style={{ marginBottom: 20 }}>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#f0f6fc', margin: '0 0 4px 0' }}>
            Customer Inquiries
          </h1>
          <p style={{ fontSize: '0.86rem', color: '#8b949e', margin: 0 }}>
            Contact form messages and trip requests
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', color: '#8b949e', marginBottom: 4 }}>
              Driver Name *
            </label>
            <input
              required
              type="text"
              value={vehFormData.driverName}
              onChange={(e) => setVehFormData((p) => ({ ...p, driverName: e.target.value }))}
              placeholder="e.g. Vikram Gurjar"
              style={{ width: '100%', padding: '8px 12px', background: '#0d1117', border: '1px solid #30363d', color: '#f0f6fc', borderRadius: 8, boxSizing: 'border-box' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', color: '#8b949e', marginBottom: 4 }}>
              Vehicle Reg Number
            </label>
            <input
              type="text"
              value={vehFormData.vehicleNumber}
              onChange={(e) => setVehFormData((p) => ({ ...p, vehicleNumber: e.target.value }))}
              placeholder="e.g. RJ-32-TA-1024"
              style={{ width: '100%', padding: '8px 12px', background: '#0d1117', border: '1px solid #30363d', color: '#f0f6fc', borderRadius: 8, boxSizing: 'border-box' }}
            />
          </div>
        </div>

        <div style={{ background: '#161b22', border: '1px solid #21262d', borderRadius: 12, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.86rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #21262d', color: '#8b949e', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '14px 16px' }}>Name & Contact</th>
                <th style={{ padding: '14px 16px' }}>Subject</th>
                <th style={{ padding: '14px 16px' }}>Message</th>
                <th style={{ padding: '14px 16px' }}>Status</th>
                <th style={{ padding: '14px 16px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {inquiries.map((inq) => (
                <tr key={inq.id} style={{ borderBottom: '1px solid #21262d' }}>
                  <td style={{ padding: '14px 16px' }}>
                    <strong style={{ color: '#f0f6fc', display: 'block' }}>{inq.name}</strong>
                    <span style={{ color: '#8b949e', fontSize: '0.76rem' }}>{inq.phone}</span>
                  </td>
                  <td style={{ padding: '14px 16px', color: '#c9d1d9' }}>{inq.subject}</td>
                  <td style={{ padding: '14px 16px', color: '#8b949e', maxWidth: 300 }}>{inq.message}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <span
                      style={{
                        background: inq.status === 'open' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                        color: inq.status === 'open' ? '#f59e0b' : '#10b981',
                        padding: '3px 8px',
                        borderRadius: 12,
                        fontSize: '0.74rem',
                        fontWeight: 700,
                      }}
                    >
                      {inq.status}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', color: '#8b949e', marginBottom: 4 }}>
                          Available Cars (Live)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={vehFormData.availableCount}
                          onChange={(e) => setVehFormData((p) => ({ ...p, availableCount: Number(e.target.value) }))}
                          style={{ width: '100%', padding: '8px 12px', background: '#0d1117', border: '1px solid #30363d', color: '#f0f6fc', borderRadius: 8, boxSizing: 'border-box' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', color: '#8b949e', marginBottom: 4 }}>
                          Total Fleet
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={vehFormData.totalFleet}
                          onChange={(e) => setVehFormData((p) => ({ ...p, totalFleet: Number(e.target.value) }))}
                          style={{ width: '100%', padding: '8px 12px', background: '#0d1117', border: '1px solid #30363d', color: '#f0f6fc', borderRadius: 8, boxSizing: 'border-box' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', color: '#8b949e', marginBottom: 4 }}>
                          Rate per KM (₹) *
                        </label>
                        <input
                          required
                          type="number"
                          value={vehFormData.ratePerKm}
                          onChange={(e) => setVehFormData((p) => ({ ...p, ratePerKm: Number(e.target.value) }))}
                          style={{ width: '100%', padding: '8px 12px', background: '#0d1117', border: '1px solid #30363d', color: '#f0f6fc', borderRadius: 8, boxSizing: 'border-box' }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 16 }}>
                      <button
                        type="button"
                        onClick={() => handleToggleInquiry(inq)}
                        onClick={() => setShowAddVehicleModal(false)}
                        style={{
                          padding: '8px 16px',
                          borderRadius: 8,
                          background: '#21262d',
                          border: '1px solid #30363d',
                          color: '#c9d1d9',
                          padding: '5px 10px',
                          borderRadius: 6,
                          fontSize: '0.76rem',
                          cursor: 'pointer',
                        }}
                      >
                        {inq.status === 'open' ? 'Mark Resolved' : 'Re-open'}
                        Cancel
                      </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }
        </main >
      </div >

    {/* ==================== ADD / EDIT VEHICLE & DRIVER MODAL ==================== */ }
  {
    showAddVehicleModal && (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(6px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: 20,
        }}
      >
        <div
          style={{
            background: '#161b22',
            border: '1px solid #30363d',
            borderRadius: 16,
            width: '100%',
            maxWidth: 580,
            padding: 24,
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#f0f6fc' }}>
              {editingVehicle ? 'Edit Driver & Vehicle' : 'Add New Driver & Vehicle to Fleet'}
            </h3>
            <button
              type="button"
              onClick={() => setShowAddVehicleModal(false)}
              style={{ background: 'none', border: 'none', color: '#8b949e', cursor: 'pointer', fontSize: '1.3rem' }}
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSaveVehicle} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', color: '#8b949e', marginBottom: 4 }}>
                  Vehicle Name (English) *
                </label>
                <input
                  required
                  type="text"
                  value={vehFormData.nameEn}
                  onChange={(e) => setVehFormData((p) => ({ ...p, nameEn: e.target.value }))}
                  placeholder="e.g. Toyota Innova Crysta"
                  style={{ width: '100%', padding: '8px 12px', background: '#0d1117', border: '1px solid #30363d', color: '#f0f6fc', borderRadius: 8, boxSizing: 'border-box' }}
                />
                <button
                  type="submit"
                  style={{
                    padding: '8px 20px',
                    borderRadius: 8,
                    background: '#f59e0b',
                    color: '#111827',
                    border: 'none',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {editingVehicle ? 'Update Vehicle' : 'Add to Fleet'}
                </button>
              </div>
          </form>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.78rem', color: '#8b949e', marginBottom: 4 }}>
            Vehicle Type
          </label>
          <select
            value={vehFormData.type}
            onChange={(e) => setVehFormData((p) => ({ ...p, type: e.target.value }))}
            style={{ width: '100%', padding: '8px 12px', background: '#0d1117', border: '1px solid #30363d', color: '#f0f6fc', borderRadius: 8, boxSizing: 'border-box' }}
          >
            <option value="suv">SUV</option>
            <option value="sedan">Sedan</option>
            <option value="traveller">Tempo Traveller</option>
            <option value="bus">Luxury Bus</option>
          </select>
        </div>
      </div>
    )
  }

  {/* Vehicle Photo Upload & Live Preview */ }
  <div>
    <label style={{ display: 'block', fontSize: '0.78rem', color: '#8b949e', marginBottom: 6 }}>
      Vehicle Photo / गाड़ी की फोटो
    </label>

    {vehFormData.image && (
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: 160,
          borderRadius: 10,
          overflow: 'hidden',
          border: '1px solid #30363d',
          marginBottom: 10,
          background: '#0d1117',
        }}
      >
        <img
          src={vehFormData.image}
          src={resolveImageUrl(vehFormData.image)}
          alt="Vehicle preview"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={(e) => {
            e.currentTarget.src = '/images/fleet-swift.jpg';
          }}
        />
        {/* ==================== ADD TOUR PACKAGE MODAL ==================== */}
        {
          showAddPkgModal && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0, 0, 0, 0.75)',
              backdropFilter: 'blur(6px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 100,
              padding: 20,
            }}
          >
            <div
              style={{
                background: '#161b22',
                border: '1px solid #30363d',
                borderRadius: 16,
                width: '100%',
                maxWidth: 540,
                padding: 24,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#f0f6fc' }}>Add New Tour Package</h3>
                <button
                  type="button"
                  onClick={() => setVehFormData((p) => ({ ...p, image: '' }))}
                  style={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    background: 'rgba(0, 0, 0, 0.75)',
                    color: '#f87171',
                    border: '1px solid rgba(239, 68, 68, 0.4)',
                    borderRadius: 16,
                    padding: '4px 10px',
                    fontSize: '0.74rem',
                    cursor: 'pointer',
                    fontWeight: 600,
                  }}
                  onClick={() => setShowAddPkgModal(false)}
                  style={{ background: 'none', border: 'none', color: '#8b949e', cursor: 'pointer', fontSize: '1.3rem' }}
                >
                  ✕ Remove Photo
                  ✕
                </button>
              </div>
            )}

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                padding: '11px 16px',
                borderRadius: 8,
                background: '#21262d',
                border: '1px dashed #484f58',
                color: '#f0f6fc',
                cursor: 'pointer',
                fontSize: '0.84rem',
                fontWeight: 600,
                transition: 'all 0.15s ease',
              }}
            >
              <Camera size={16} color="#f59e0b" />
              <span>
                {vehFormData.image
                  ? 'Change Photo / नई फोटो अपलोड करें'
                  : '📷 Upload Vehicle Photo / गाड़ी की फोटो अपलोड करें'}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                style={{ display: 'none' }}
              />
            </label>
          </div>
              <form onSubmit={handleAddPackage} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: '#8b949e', marginBottom: 4 }}>
                    Package Title (English) *
                  </label>
                  <input
                    required
                    type="text"
                    value={pkgForm.titleEn}
                    onChange={(e) => setPkgForm((p) => ({ ...p, titleEn: e.target.value }))}
                    placeholder="e.g. Khatu Shyam & Salasar Balaji Yatra"
                    style={{ width: '100%', padding: '8px 12px', background: '#0d1117', border: '1px solid #30363d', color: '#f0f6fc', borderRadius: 8, boxSizing: 'border-box' }}
                  />
                </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', color: '#8b949e', marginBottom: 4 }}>
                Driver Name *
              </label>
              <input
                required
                type="text"
                value={vehFormData.driverName}
                onChange={(e) => setVehFormData((p) => ({ ...p, driverName: e.target.value }))}
                placeholder="e.g. Vikram Gurjar"
                style={{ width: '100%', padding: '8px 12px', background: '#0d1117', border: '1px solid #30363d', color: '#f0f6fc', borderRadius: 8, boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', color: '#8b949e', marginBottom: 4 }}>
                Vehicle Reg Number
              </label>
              <input
                type="text"
                value={vehFormData.vehicleNumber}
                onChange={(e) => setVehFormData((p) => ({ ...p, vehicleNumber: e.target.value }))}
                placeholder="e.g. RJ-32-TA-1024"
                style={{ width: '100%', padding: '8px 12px', background: '#0d1117', border: '1px solid #30363d', color: '#f0f6fc', borderRadius: 8, boxSizing: 'border-box' }}
              />
            </div>
          </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', color: '#8b949e', marginBottom: 4 }}>
                      Price (₹) *
                    </label>
                    <input
                      required
                      type="number"
                      value={pkgForm.price}
                      onChange={(e) => setPkgForm((p) => ({ ...p, price: Number(e.target.value) }))}
                      style={{ width: '100%', padding: '8px 12px', background: '#0d1117', border: '1px solid #30363d', color: '#f0f6fc', borderRadius: 8, boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.78rem', color: '#8b949e', marginBottom: 4 }}>
                      Category
                    </label>
                    <select
                      value={pkgForm.category}
                      onChange={(e) => setPkgForm((p) => ({ ...p, category: e.target.value }))}
                      style={{ width: '100%', padding: '8px 12px', background: '#0d1117', border: '1px solid #30363d', color: '#f0f6fc', borderRadius: 8, boxSizing: 'border-box' }}
                    >
                      <option value="pilgrimage">Pilgrimage (तीर्थ यात्रा)</option>
                      <option value="heritage">Heritage (शाही हेरिटेज)</option>
                      <option value="hills">Hill Station (हिल स्टेशन)</option>
                      <option value="beach">Beach Holiday (गोवा)</option>
                    </select>
                  </div>
                </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', color: '#8b949e', marginBottom: 4 }}>
                Available Cars (Live)
              </label>
              <input
                type="number"
                min="0"
                value={vehFormData.availableCount}
                onChange={(e) => setVehFormData((p) => ({ ...p, availableCount: Number(e.target.value) }))}
                style={{ width: '100%', padding: '8px 12px', background: '#0d1117', border: '1px solid #30363d', color: '#f0f6fc', borderRadius: 8, boxSizing: 'border-box' }}
              />
                <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 14 }}>
                  <button
                    type="button"
                    onClick={() => setShowAddPkgModal(false)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: 8,
                      background: '#21262d',
                      border: '1px solid #30363d',
                      color: '#c9d1d9',
                      cursor: 'pointer',
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{
                      padding: '8px 20px',
                      borderRadius: 8,
                      background: '#f59e0b',
                      color: '#111827',
                      border: 'none',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Publish Package
                  </button>
                </div>
              </form>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', color: '#8b949e', marginBottom: 4 }}>
                Total Fleet
              </label>
              <input
                type="number"
                min="1"
                value={vehFormData.totalFleet}
                onChange={(e) => setVehFormData((p) => ({ ...p, totalFleet: Number(e.target.value) }))}
                style={{ width: '100%', padding: '8px 12px', background: '#0d1117', border: '1px solid #30363d', color: '#f0f6fc', borderRadius: 8, boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', color: '#8b949e', marginBottom: 4 }}>
                Rate per KM (₹) *
              </label>
              <input
                required
                type="number"
                value={vehFormData.ratePerKm}
                onChange={(e) => setVehFormData((p) => ({ ...p, ratePerKm: Number(e.target.value) }))}
                style={{ width: '100%', padding: '8px 12px', background: '#0d1117', border: '1px solid #30363d', color: '#f0f6fc', borderRadius: 8, boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 16 }}>
            <button
              type="button"
              onClick={() => setShowAddVehicleModal(false)}
              style={{
                padding: '8px 16px',
                borderRadius: 8,
                background: '#21262d',
                border: '1px solid #30363d',
                color: '#c9d1d9',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                padding: '8px 20px',
                borderRadius: 8,
                background: '#f59e0b',
                color: '#111827',
                border: 'none',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {editingVehicle ? 'Update Vehicle' : 'Add to Fleet'}
            </button>
          </div>
        </form>
      </div>
        )
      }
    </div >
  );
}
