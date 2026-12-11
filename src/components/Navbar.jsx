import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../features/auth/authSlice";
import {
  FaBars,
  FaTimes,
  FaHeartbeat,
  FaUserCircle,
  FaCalendarAlt,
  FaSignOutAlt,
  FaUserShield,
  FaChevronDown,
} from "react-icons/fa";

export default function Navbar() {
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  const displayName = user?.name || user?.email?.split("@")[0] || "User";
  const isAdmin = user?.role === "ADMIN";
  const isDoctor = user?.role === "DOCTOR";

  const handleLogout = () => {
    dispatch(logout());
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    navigate("/login");
  };

  return (
    <nav className="bg-gradient-to-r from-blue-600 to-blue-800 shadow-md px-4 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 flex-shrink-0">
            <FaHeartbeat className="text-white text-2xl animate-pulse" />
            <span className="text-xl md:text-2xl font-bold text-white tracking-wide">
              MediConnect
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-5">
            <NavLink to="/">Home</NavLink>
            <NavLink to="/find-doctors">Find Doctors</NavLink>
            <NavLink to="/book-appointment">Book Appointment</NavLink>
            <NavLink to="/appointments">My Appointments</NavLink>
            {isDoctor && <NavLink to="/doctor-dashboard">Doctor Dashboard</NavLink>}
            {isAdmin && <NavLink to="/admin">Admin Panel</NavLink>}

            {isAuthenticated ? (
              <div className="relative">
                {/* Welcome + dropdown trigger */}
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center space-x-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-md border border-white/20 transition"
                >
                  <FaUserCircle size={18} />
                  <span className="max-w-[120px] truncate">👋 {displayName}</span>
                  <FaChevronDown size={12} className={`transition-transform ${dropdownOpen ? "rotate-180" : ""}`} />
                </button>

                {/* Dropdown */}
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white text-gray-800 rounded-md shadow-xl z-50 overflow-hidden border border-gray-100">
                    <div className="px-4 py-3 border-b bg-blue-50">
                      <p className="text-xs text-gray-500">Signed in as</p>
                      <p className="font-semibold text-sm truncate">{displayName}</p>
                      <p className="text-xs text-blue-600 font-medium">{user?.role}</p>
                    </div>
                    <Link
                      to="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50 text-sm"
                    >
                      <FaUserCircle className="text-blue-500" /> My Profile
                    </Link>
                    <Link
                      to="/appointments"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50 text-sm"
                    >
                      <FaCalendarAlt className="text-blue-500" /> My Appointments
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50 text-sm"
                      >
                        <FaUserShield className="text-blue-500" /> Admin Panel
                      </Link>
                    )}
                    <div className="border-t" />
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 w-full px-4 py-2 hover:bg-red-50 text-red-600 text-sm"
                    >
                      <FaSignOutAlt /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-md border border-white/20 transition">
                  Login
                </Link>
                <Link to="/register" className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-md shadow-md transition">
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}
              className="text-white focus:outline-none p-2 rounded-md hover:bg-white/10"
            >
              {isMobileMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-blue-800/95 border-t border-white/10">
          <div className="px-4 py-4 space-y-2">
            {isAuthenticated && (
              <div className="bg-blue-700 rounded-lg px-3 py-2 mb-3">
                <p className="text-blue-200 text-xs">Signed in as</p>
                <p className="text-white font-semibold">👋 {displayName}</p>
                <p className="text-blue-300 text-xs">{user?.role}</p>
              </div>
            )}

            <MobileNavLink to="/" setMobileMenuOpen={setMobileMenuOpen}>Home</MobileNavLink>
            <MobileNavLink to="/find-doctors" setMobileMenuOpen={setMobileMenuOpen}>Find Doctors</MobileNavLink>
            <MobileNavLink to="/book-appointment" setMobileMenuOpen={setMobileMenuOpen}>Book Appointment</MobileNavLink>
            <MobileNavLink to="/appointments" setMobileMenuOpen={setMobileMenuOpen}>My Appointments</MobileNavLink>
            {isDoctor && <MobileNavLink to="/doctor-dashboard" setMobileMenuOpen={setMobileMenuOpen}>Doctor Dashboard</MobileNavLink>}
            {isAdmin && <MobileNavLink to="/admin" setMobileMenuOpen={setMobileMenuOpen}>Admin Panel</MobileNavLink>}

            {isAuthenticated ? (
              <>
                <MobileNavLink to="/profile" setMobileMenuOpen={setMobileMenuOpen}>My Profile</MobileNavLink>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full text-white bg-red-500 hover:bg-red-600 px-3 py-2 rounded-md"
                >
                  <FaSignOutAlt /> Logout
                </button>
              </>
            ) : (
              <>
                <MobileNavLink to="/login" setMobileMenuOpen={setMobileMenuOpen}>Login</MobileNavLink>
                <Link
                  to="/register"
                  className="block bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-2 rounded-md"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

function NavLink({ to, children }) {
  return (
    <Link to={to} className="text-white hover:text-yellow-300 transition font-medium text-sm">
      {children}
    </Link>
  );
}

function MobileNavLink({ to, setMobileMenuOpen, children }) {
  return (
    <Link
      to={to}
      className="block text-white hover:bg-blue-700 rounded-md px-3 py-2 transition"
      onClick={() => setMobileMenuOpen(false)}
    >
      {children}
    </Link>
  );
}
