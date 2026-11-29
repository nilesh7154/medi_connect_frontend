import React from "react";
import { Link, useLocation } from "react-router-dom";
import { FaHeartbeat, FaArrowLeft, FaCalendarAlt, FaUserMd } from "react-icons/fa";

const PAGE_CONTENT = {
  "/about": {
    title: "About MediConnect",
    body: "MediConnect is a modern healthcare platform designed to connect patients with trusted doctors, streamline appointment scheduling, and deliver instant WhatsApp confirmations.",
  },
  "/blog": {
    title: "Health Blog & Tips",
    body: "Stay informed with preventive care advice, seasonal wellness guides, and expert tips from our network of board-certified specialists.",
  },
  "/faq": {
    title: "Frequently Asked Questions",
    body: "You can book an appointment in seconds from the Book Appointment page, view or cancel your upcoming visits under My Appointments, and receive instant WhatsApp notifications.",
  },
  "/support": {
    title: "Customer Support",
    body: "Need help with an appointment or your account? Reach our support team at support@mediconnect.com or call +91 98765 43210 (Mon–Sat, 9 AM – 7 PM).",
  },
  "/contact": {
    title: "Contact Us",
    body: "MediConnect Healthcare Hub — Email: contact@mediconnect.com | Phone: +91 98765 43210.",
  },
  "/privacy-policy": {
    title: "Privacy Policy",
    body: "We respect your privacy. Your personal and appointment details are used solely to coordinate your healthcare visits and send booking notifications.",
  },
  "/terms": {
    title: "Terms & Conditions",
    body: "Appointments should be cancelled at least 24 hours in advance when possible. Please arrive 15 minutes before your scheduled time.",
  },
  "/cookies": {
    title: "Cookie Policy",
    body: "MediConnect uses essential browser storage to keep you signed in securely and remember your session preferences.",
  },
};

export default function InfoPage() {
  const { pathname } = useLocation();
  const info = PAGE_CONTENT[pathname] || {
    title: "MediConnect Information",
    body: "Welcome to MediConnect Healthcare.",
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5 py-14 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-lg p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
            <FaHeartbeat className="text-2xl" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">{info.title}</h1>
        </div>
        <p className="text-gray-600 leading-relaxed text-lg mb-8">{info.body}</p>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg font-medium transition"
          >
            <FaArrowLeft /> Back to Home
          </Link>
          <Link
            to="/find-doctors"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
          >
            <FaUserMd /> Find Doctors
          </Link>
          <Link
            to="/book-appointment"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition"
          >
            <FaCalendarAlt /> Book Appointment
          </Link>
        </div>
      </div>
    </div>
  );
}
