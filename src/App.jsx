import React from 'react';
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';

import { AuthProvider } from './context/AuthContext';
import { GeoProvider } from './context/GeoContext';

import {
  destinations,
  artisans,
  events,
  foodShops,
  photos,
  reviews as initialReviews,
  initialBookings,
  artisanProducts,
  guides,
  sites,
  districtsData,
} from './data/uttarakhandData';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import BookingModal from './components/BookingModal';
import HaatOrderModal from './components/HaatOrderModal';
import WeatherModal from './components/WeatherModal';
import FloatingAiGeoDock from './components/FloatingAiGeoDock';

import HomePage from './pages/HomePage';
import DestinationsPage from './pages/DestinationsPage';
import TemplesHistoryPage from './pages/TemplesHistoryPage';
import ArtisansPage from './pages/ArtisansPage';
import DistrictsHaatPage from './pages/DistrictsHaatPage';
import EventsPage from './pages/EventsPage';
import FoodShopsPage from './pages/FoodShopsPage';
import GuidesPage from './pages/GuidesPage';
import GalleryPage from './pages/GalleryPage';
import ReviewsPage from './pages/ReviewsPage';
import MapPage from './pages/MapPage';
import WeatherPage from './pages/WeatherPage';
import AiPlannerPage from './pages/AiPlannerPage';
import PersonalSuggesterPage from './pages/PersonalSuggesterPage';
import MyTripsPage from './pages/MyTripsPage';
import LoginPage from './pages/LoginPage';
import UserPortalPage from './pages/UserPortalPage';
import VendorPortalPage from './pages/VendorPortalPage';
import AdminPortalPage from './pages/AdminPortalPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
  return null;
}

function readStoredList(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return fallback;
}

function AppShell() {
  const navigate = useNavigate();

  const [bookings, setBookings] = React.useState(() =>
    readStoredList('safarnama_bookings', initialBookings)
  );
  const [haatOrders, setHaatOrders] = React.useState(() =>
    readStoredList('safarnama_haat_orders', [])
  );
  const [reviewsList, setReviewsList] = React.useState(() =>
    readStoredList('safarnama_reviews', initialReviews)
  );
  const [vendorProducts, setVendorProducts] = React.useState(() =>
    readStoredList('safarnama_products', artisanProducts)
  );
  const [wishlist] = React.useState(() => destinations.slice(0, 3));

  const [bookingModal, setBookingModal] = React.useState({ open: false, data: {} });
  const [haatModal, setHaatModal] = React.useState({ open: false, product: null });
  const [weatherModal, setWeatherModal] = React.useState({
    open: false,
    stationId: 'kedarnath',
  });

  const [aiOpen, setAiOpen] = React.useState(false);
  const [geoOpen, setGeoOpen] = React.useState(false);
  const [aiInitialPrompt, setAiInitialPrompt] = React.useState('');

  React.useEffect(() => {
    try {
      localStorage.setItem('safarnama_bookings', JSON.stringify(bookings));
    } catch {}
  }, [bookings]);

  React.useEffect(() => {
    try {
      localStorage.setItem('safarnama_haat_orders', JSON.stringify(haatOrders));
    } catch {}
  }, [haatOrders]);

  React.useEffect(() => {
    try {
      localStorage.setItem('safarnama_reviews', JSON.stringify(reviewsList));
    } catch {}
  }, [reviewsList]);

  React.useEffect(() => {
    try {
      localStorage.setItem('safarnama_products', JSON.stringify(vendorProducts));
    } catch {}
  }, [vendorProducts]);

  const openBookingModal = (data = {}) => {
    setBookingModal({ open: true, data: data || {} });
  };

  const openWeatherModal = (stationId = 'kedarnath') => {
    setWeatherModal({ open: true, stationId: stationId || 'kedarnath' });
  };

  const handleConfirmBooking = (newBooking) => {
    setBookings((prev) => [newBooking, ...prev]);
    try {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
    } catch {}
  };

  const handleConfirmHaatOrder = (order) => {
    setHaatOrders((prev) => [order, ...prev]);
    try {
      confetti({ particleCount: 55, spread: 55, origin: { y: 0.75 } });
    } catch {}
  };

  const saveTripItem = (trip) => {
    const entry = {
      id: trip.id || `TRIP-${Date.now()}`,
      packageTitle: trip.packageTitle || trip.title || 'Custom Uttarakhand Expedition',
      destination: trip.destination || trip.region || 'Uttarakhand',
      travelDate: trip.travelDate || 'Flexible Dates',
      returnDate: trip.returnDate || trip.duration || '4 Days',
      travelers: trip.travelers || 2,
      totalPrice: Number(trip.totalPrice || trip.pricePerPerson || 9500),
      status: trip.status || 'SAVED ITINERARY',
      stayType: trip.stayType || 'Heritage Homestay',
      pickupLocation: trip.pickupLocation || 'Dehradun / Rishikesh',
      contactPerson: trip.contactPerson || 'SafarNama Desk',
      artisanWorkshop: trip.artisanWorkshop || 'Local Pahadi Craft',
    };
    setBookings((prev) => [entry, ...prev]);
  };

  const handleAddNewReview = (review) => {
    setReviewsList((prev) => [review, ...prev]);
  };

  const handleAddNewProduct = (prod) => {
    setVendorProducts((prev) => [prod, ...prev]);
  };

  const handleOpenAiWithPrompt = (promptText) => {
    setAiInitialPrompt(promptText || '');
    setAiOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#060D0C] text-slate-100">
      <ScrollToTop />
      <Navbar
        bookingsCount={bookings.length + haatOrders.length}
        onOpenBookingModal={(data) => openBookingModal(data)}
        onOpenWeatherModal={(stId) => openWeatherModal(stId)}
        onOpenGeoDrawer={() => setGeoOpen(true)}
      />

      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                destinations={destinations}
                artisans={artisans}
                events={events}
                foodShops={foodShops}
                photos={photos}
                reviews={reviewsList}
                onOpenBookingModal={openBookingModal}
                onOpenWeatherModal={openWeatherModal}
              />
            }
          />
          <Route
            path="/destinations"
            element={
              <DestinationsPage
                destinations={destinations}
                onBookLocation={(loc) => openBookingModal(loc)}
                onOpenAiWithPrompt={handleOpenAiWithPrompt}
              />
            }
          />
          <Route
            path="/temples-history"
            element={
              <TemplesHistoryPage
                sites={sites}
                onBookSitePass={(site) =>
                  openBookingModal({
                    name: site.name,
                    title: `${site.name} Heritage Pass`,
                    region: site.region,
                    pricePerPerson: 1800,
                    startingPrice: 1800,
                  })
                }
              />
            }
          />
          <Route
            path="/artisans"
            element={
              <ArtisansPage
                artisans={artisans}
                onBookWorkshop={(art) => openBookingModal(art)}
              />
            }
          />
          <Route
            path="/districts-haat"
            element={
              <DistrictsHaatPage
                districtsData={districtsData}
                onBuyProduct={(prod) => setHaatModal({ open: true, product: prod })}
              />
            }
          />
          <Route
            path="/events"
            element={
              <EventsPage
                events={events}
                onBookEventPass={(ev) => openBookingModal(ev)}
              />
            }
          />
          <Route path="/food-shops" element={<FoodShopsPage foodShops={foodShops} />} />
          <Route
            path="/guides"
            element={
              <GuidesPage
                guides={guides}
                onBookGuide={(g) =>
                  openBookingModal({
                    name: g.region || 'Uttarakhand',
                    title: `Guided Expedition with ${g.name}`,
                    pricePerPerson: g.dailyRate || 2500,
                    startingPrice: g.dailyRate || 2500,
                  })
                }
              />
            }
          />
          <Route path="/gallery" element={<GalleryPage photos={photos} />} />
          <Route
            path="/reviews"
            element={
              <ReviewsPage reviews={reviewsList} onAddNewReview={handleAddNewReview} />
            }
          />
          <Route
            path="/map"
            element={
              <MapPage
                destinations={destinations}
                artisans={artisans}
                foodShops={foodShops}
                events={events}
                sites={sites}
                onOpenBookingModal={(item) => openBookingModal(item)}
              />
            }
          />
          <Route
            path="/weather"
            element={
              <WeatherPage
                onBookTrip={(trip) => openBookingModal(trip)}
                onOpenWeatherModal={(stId) => openWeatherModal(stId)}
              />
            }
          />
          <Route
            path="/ai-planner"
            element={
              <AiPlannerPage
                onBookGeneratedPlan={(plan) => openBookingModal(plan)}
                onSaveTrip={(trip) => saveTripItem(trip)}
              />
            }
          />
          <Route
            path="/personal-suggester"
            element={
              <PersonalSuggesterPage
                onBookCircuit={(circuit) => openBookingModal(circuit)}
                onSaveToTrips={(trip) => {
                  saveTripItem(trip);
                  navigate('/my-trips');
                }}
              />
            }
          />
          <Route
            path="/my-trips"
            element={
              <MyTripsPage
                bookings={bookings}
                haatOrders={haatOrders}
                onOpenBookingModal={(data) => openBookingModal(data)}
              />
            }
          />
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/portal/user"
            element={
              <UserPortalPage
                bookings={bookings}
                wishlist={wishlist}
                onOpenBookingModal={(data) => openBookingModal(data)}
                onOpenAIPlanner={() => navigate('/ai-planner')}
              />
            }
          />
          <Route
            path="/portal/vendor"
            element={
              <VendorPortalPage
                initialProducts={vendorProducts}
                onAddNewProduct={handleAddNewProduct}
              />
            }
          />
          <Route
            path="/portal/admin"
            element={
              <AdminPortalPage
                destinations={destinations}
                artisans={artisans}
                foodShops={foodShops}
                bookings={bookings}
                reviews={reviewsList}
              />
            }
          />
          <Route
            path="*"
            element={
              <HomePage
                destinations={destinations}
                artisans={artisans}
                events={events}
                foodShops={foodShops}
                photos={photos}
                reviews={reviewsList}
                onOpenBookingModal={openBookingModal}
                onOpenWeatherModal={openWeatherModal}
              />
            }
          />
        </Routes>
      </main>

      <Footer />

      <FloatingAiGeoDock
        aiOpen={aiOpen}
        setAiOpen={setAiOpen}
        geoOpen={geoOpen}
        setGeoOpen={setGeoOpen}
        aiInitialPrompt={aiInitialPrompt}
        onClearAiInitialPrompt={() => setAiInitialPrompt('')}
        onBookGeneratedPlan={(plan) => openBookingModal(plan)}
        onSaveTrip={(trip) => saveTripItem(trip)}
      />

      <BookingModal
        isOpen={bookingModal.open}
        onClose={() => setBookingModal({ open: false, data: {} })}
        initialData={bookingModal.data}
        onConfirmBooking={handleConfirmBooking}
      />

      <HaatOrderModal
        isOpen={haatModal.open}
        onClose={() => setHaatModal({ open: false, product: null })}
        product={haatModal.product}
        onConfirmOrder={handleConfirmHaatOrder}
      />

      <WeatherModal
        isOpen={weatherModal.open}
        onClose={() => setWeatherModal({ open: false, stationId: 'kedarnath' })}
        initialStationId={weatherModal.stationId}
        onBookTrip={(trip) => openBookingModal(trip)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <GeoProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </GeoProvider>
    </AuthProvider>
  );
}
