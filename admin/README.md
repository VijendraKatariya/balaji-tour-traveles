# Balaji Tour & Travels — Full-Stack Responsive & Dynamic Website

A modern, mobile-first, **bilingual (English + Hindi)** full-stack travel agency web application built with **React (Vite)** and **Node.js + Express**.

## Key Features
- **Bilingual Support (English ↔ हिंदी)**: Instant one-click language switch across navigation, tour packages, itineraries, fleet cards, fare calculator, booking flow, FAQs, and Admin Dashboard.
- **Dynamic Tour Packages**: Live backend-driven search, category filters (`Pilgrimage`, `Heritage`, `Hill Stations`, `Beach`), max budget slider, sorting, and interactive day-by-day itinerary modal.
- **Taxi, Tempo Traveller & Luxury Bus Fleet + Live Fare Calculator**: Server-computed trip fare estimator (`Round Trip`, `One Way`, `Local`) with distance, days, driver allowance, and direct booking.
- **Instant Booking System & WhatsApp Integration**: Bookings persist to `server/data/db.json` with unique reference IDs (`BT-YYYY-XXXX`) and one-click WhatsApp confirmation.
- **Gallery, Live Customer Reviews & Contact Inquiries**: Interactive photo lightbox, real-time review submission, FAQ accordion, and inquiry submission.
- **Live Admin Dashboard**: Manage customer bookings (update status `Pending → Confirmed → Completed / Cancelled`), add or delete live tour packages and fleet vehicles, and resolve inquiries.

## How to Run Locally

### 1. Install Dependencies (if not already installed)
```bash
npm run install:all
```

### 2. Development Mode (Ek Command mein Dono Start karein)
```bash
npm run dev
```
Ye command Backend API (`http://127.0.0.1:5000`) aur React Frontend (`http://localhost:5173`) dono ko ek sath start kar deta hai.

*(Agar alag-alag terminals mein chalana ho):*
- **Terminal 1 (Backend API):** `npm run dev:server`
- **Terminal 2 (Frontend):** `npm run dev:client`

### 3. Production Build (Single Server on http://localhost:5000)
```bash
npm run build
npm start
```

## Customization Tips
- **Phone / WhatsApp Number**: Update `918824853820` in `client/src/components/BookingModal.jsx`, `ContactSection.jsx`, `Footer.jsx`, and `App.jsx`.
- **Database / Seed Data**: Edit `server/data/db.json` or manage everything directly through the **Admin Panel** button in the top navbar.
