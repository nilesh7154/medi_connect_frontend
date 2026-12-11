// src/App.jsx
import React, { Suspense, lazy, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";

// ── Lazy-load secondary pages (splits JS bundle → faster first load) ─────
const Login              = lazy(() => import("./pages/Login"));
const Register           = lazy(() => import("./pages/Register"));
const BookAppointment    = lazy(() => import("./pages/BookAppointment"));
const ViewAppointments   = lazy(() => import("./pages/ViewAppointments"));
const PatientProfile     = lazy(() => import("./pages/PatientProfile"));
const FindDoctors        = lazy(() => import("./pages/FindDoctors"));
const DoctorProfile      = lazy(() => import("./pages/DoctorProfile"));
const DoctorDashboard    = lazy(() => import("./pages/DoctorDashboard"));
const ViewDoctorProfile  = lazy(() => import("./pages/ViewDoctorProfile"));
const InfoPage           = lazy(() => import("./pages/InfoPage"));
const NotFound           = lazy(() => import("./pages/NotFound"));
const AdminPanel         = lazy(() => import("./pages/AdminPanel"));
const ManageUsers        = lazy(() => import("./pages/admin/ManageUsers"));
const ManageDoctors      = lazy(() => import("./pages/admin/ManageDoctors"));
const ManageAppointments = lazy(() => import("./pages/admin/ManageAppointments"));
const Settings           = lazy(() => import("./pages/admin/Settings"));

// ── Reusable page spinner ─────────────────────────────────────────────────
function PageLoader() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
        <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
      </div>
      <p className="mt-4 text-gray-500 text-sm font-medium">Loading…</p>
    </div>
  );
}

// ── Wake the backend as soon as the app opens ────────────────────────────
// Free-tier servers (Render/Railway) sleep after inactivity.
// Pinging /actuator/health keeps the backend warm and avoids cold-starts.
function useWakeBackend() {
  useEffect(() => {
    const base = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";
    const healthUrl = base.replace(/\/api$/, "") + "/actuator/health";

    const ping = () => {
      fetch(healthUrl, {
        method: "GET",
        signal: AbortSignal.timeout(60000), // 60s for cold start
      }).catch(() => {});
    };

    // Ping immediately on page open
    ping();

    // Keep-alive: ping every 9 minutes so Render free tier doesn't sleep
    const keepAlive = setInterval(ping, 9 * 60 * 1000);

    // Preload critical route chunks during browser idle time for instant navigation
    const preloadTimer = setTimeout(() => {
      import("./pages/Login");
      import("./pages/Register");
      import("./pages/FindDoctors");
      import("./pages/BookAppointment");
      import("./pages/ViewAppointments");
      import("./pages/PatientProfile");
    }, 1200);

    return () => {
      clearInterval(keepAlive);
      clearTimeout(preloadTimer);
    };
  }, []);
}

function App() {
  const location = useLocation();
  useWakeBackend(); // ← silent ping in background

  const hideNavbar = location.pathname.startsWith("/admin");

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {!hideNavbar && <Navbar />}

      <main className="flex-grow w-full">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public routes */}
            <Route path="/"                element={<Home />} />
            <Route path="/login"           element={<Login />} />
            <Route path="/register"        element={<Register />} />
            <Route path="/book-appointment" element={<BookAppointment />} />
            <Route path="/appointments"    element={<ViewAppointments />} />
            <Route path="/profile"         element={<PatientProfile />} />
            <Route path="/find-doctors"    element={<FindDoctors />} />
            <Route path="/doctor/:id"      element={<DoctorProfile />} />
            <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
            <Route path="/viewdoc/:id"     element={<ViewDoctorProfile />} />
            <Route path="/about"           element={<InfoPage />} />
            <Route path="/blog"            element={<InfoPage />} />
            <Route path="/faq"             element={<InfoPage />} />
            <Route path="/support"         element={<InfoPage />} />
            <Route path="/contact"         element={<InfoPage />} />
            <Route path="/privacy-policy"  element={<InfoPage />} />
            <Route path="/terms"           element={<InfoPage />} />
            <Route path="/cookies"         element={<InfoPage />} />

            {/* Admin routes */}
            <Route path="/admin" element={<AdminPanel />}>
              <Route path="users"        element={<ManageUsers />} />
              <Route path="doctors"      element={<ManageDoctors />} />
              <Route path="appointments" element={<ManageAppointments />} />
              <Route path="settings"     element={<Settings />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}

export default App;
