import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import Onboarding from './pages/Onboarding';
import Home from './pages/Home';
import Explore from './pages/Explore';
import EventDetail from './pages/EventDetail';
import Booking from './pages/Booking';
import BookingConfirmation from './pages/BookingConfirmation';
import MyBookings from './pages/MyBookings';
import OrganizerPortal from './pages/OrganizerPortal';
import OrganizerListEvent from './pages/OrganizerListEvent';
import OrganizerDashboard from './pages/OrganizerDashboard';

function AppRoutes() {
  const { isOnboarded } = useApp();

  return (
    <>
      <Routes>
        <Route
          path="/"
          element={isOnboarded ? <Home /> : <Navigate to="/onboarding" replace />}
        />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/event/:id" element={<EventDetail />} />
        <Route path="/book/:id" element={<Booking />} />
        <Route path="/booking/confirm/:id" element={<BookingConfirmation />} />
        <Route path="/my-bookings" element={<MyBookings />} />
        <Route path="/organizer" element={<OrganizerPortal />} />
        <Route path="/organizer/list" element={<OrganizerListEvent />} />
        <Route path="/organizer/dashboard/:id" element={<OrganizerDashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Navbar />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <div className="max-w-md mx-auto min-h-screen relative bg-white shadow-xl">
          <AppRoutes />
        </div>
      </AppProvider>
    </BrowserRouter>
  );
}
