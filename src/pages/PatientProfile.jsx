// src/pages/PatientProfile.jsx
import React from "react";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../features/auth/authSlice";
import { useNavigate } from "react-router-dom";
import {
  FaUserCircle, FaEnvelope, FaPhone, FaUserTag,
  FaCalendarAlt, FaSignOutAlt, FaHeartbeat,
} from "react-icons/fa";

export default function PatientProfile() {
  const { user, isAuthenticated } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <FaHeartbeat className="text-primary text-5xl mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Please log in</h2>
          <p className="text-gray-500 mb-6">You need to be logged in to view your profile.</p>
          <Link to="/login" className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary-dark transition">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  const handleLogout = () => { dispatch(logout()); navigate("/login"); };

  const initial = (user.name || user.email || "U")[0].toUpperCase();

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5 py-12 px-4">
      <div className="max-w-2xl mx-auto">

        {/* Header card */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-6">
          <div className="h-32 bg-gradient-to-r from-blue-600 to-blue-800" />
          <div className="px-6 pb-6">
            <div className="-mt-16 mb-4 flex justify-between items-end">
              <div className="w-24 h-24 rounded-full bg-blue-100 border-4 border-white shadow-md flex items-center justify-center text-blue-600 text-4xl font-bold">
                {initial}
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                user.role === "ADMIN" ? "bg-purple-100 text-purple-700" :
                user.role === "DOCTOR" ? "bg-green-100 text-green-700" :
                "bg-blue-100 text-blue-700"
              }`}>{user.role || "PATIENT"}</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">{user.name || "User"}</h1>
            <p className="text-gray-500 text-sm mt-1">MediConnect Member</p>
          </div>
        </div>

        {/* Info card */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Account Information</h2>
          <div className="space-y-4">
            <InfoRow icon={<FaUserCircle className="text-blue-500" />} label="Full Name" value={user.name || "—"} />
            <InfoRow icon={<FaEnvelope className="text-blue-500" />} label="Email" value={user.email || "—"} />
            <InfoRow icon={<FaPhone className="text-blue-500" />} label="Phone" value={user.phone || "Not set"} />
            <InfoRow icon={<FaUserTag className="text-blue-500" />} label="Role" value={user.role || "PATIENT"} />
          </div>
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link to="/appointments"
            className="flex items-center gap-3 bg-white rounded-xl shadow-md p-5 hover:shadow-lg transition border border-gray-100">
            <FaCalendarAlt className="text-primary text-2xl" />
            <div>
              <p className="font-semibold text-gray-800">My Appointments</p>
              <p className="text-xs text-gray-400">View and manage bookings</p>
            </div>
          </Link>
          <Link to="/book-appointment"
            className="flex items-center gap-3 bg-white rounded-xl shadow-md p-5 hover:shadow-lg transition border border-gray-100">
            <FaCalendarAlt className="text-green-500 text-2xl" />
            <div>
              <p className="font-semibold text-gray-800">Book Appointment</p>
              <p className="text-xs text-gray-400">Schedule a new visit</p>
            </div>
          </Link>
        </div>

        {/* Logout */}
        <button onClick={handleLogout}
          className="mt-6 w-full flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 py-3 rounded-xl transition font-medium">
          <FaSignOutAlt /> Logout
        </button>
      </div>
    </div>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3 py-3 border-b border-gray-100 last:border-0">
      <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
        {icon}
      </div>
      <div>
        <p className="text-xs text-gray-400">{label}</p>
        <p className="text-gray-800 font-medium">{value}</p>
      </div>
    </div>
  );
}
