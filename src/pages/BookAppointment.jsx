import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import {
  FaCalendarAlt, FaClock, FaUserMd, FaUser,
  FaPhone, FaEnvelope, FaMapMarkerAlt, FaSpinner, FaCheckCircle,
} from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { bookAppointment, clearBookingSuccess } from "../features/appointments/appointmentSlice";

function BookAppointment() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedDoctorId = searchParams.get("doctorId");
  const preselectedDoctor = searchParams.get("doctor") || "";
  const preselectedSpecialty = searchParams.get("specialty") || "";
  const { loading, error, bookingSuccess } = useSelector((s) => s.appointments);
  const { user } = useSelector((s) => s.auth);

  const [formData, setFormData] = useState({
    patientName: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    date: "",
    time: "",
    doctor: preselectedDoctor,
    specialty: preselectedSpecialty,
    reason: "",
    address: "",
  });

  const [errors, setErrors] = useState({});
  const [showTimeDropdown, setShowTimeDropdown] = useState(false);

  // Redirect to My Appointments after success
  useEffect(() => {
    if (bookingSuccess) {
      const t = setTimeout(() => {
        dispatch(clearBookingSuccess());
        navigate("/appointments");
      }, 2000);
      return () => clearTimeout(t);
    }
  }, [bookingSuccess, dispatch, navigate]);

  const specialties = [
    "General Medicine","Cardiology","Dermatology","Pediatrics",
    "Orthopedics","Gynecology","Neurology","Psychiatry","Radiology","Emergency Medicine",
  ];

  const timeSlots = [
    "09:00 AM","09:30 AM","10:00 AM","10:30 AM",
    "11:00 AM","11:30 AM","12:00 PM","12:30 PM",
    "02:00 PM","02:30 PM","03:00 PM","03:30 PM",
    "04:00 PM","04:30 PM","05:00 PM","05:30 PM",
  ];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: "" });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.patientName) newErrors.patientName = "Patient name is required";
    if (!formData.email) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "Email is invalid";
    if (!formData.phone) newErrors.phone = "Phone number is required";
    if (!formData.date) newErrors.date = "Date is required";
    if (!formData.time) newErrors.time = "Time is required";
    if (!formData.specialty) newErrors.specialty = "Specialty is required";
    if (!formData.reason) newErrors.reason = "Reason for visit is required";
    if (formData.date && new Date(formData.date) < new Date().setHours(0,0,0,0))
      newErrors.date = "Please select a future date";
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) { setErrors(formErrors); return; }

    // Build payload matching the backend Appointment model
    const payload = {
      doctorId: preselectedDoctorId ? Number(preselectedDoctorId) : null,
      patientId: user?.id || null,
      patientPhone: formData.phone,
      date: formData.date,
      time: formData.time,
      status: "BOOKED",
      // Extra UI fields stored for display
      patientName: formData.patientName,
      email: formData.email,
      doctor: formData.doctor || "Any Available Doctor",
      specialty: formData.specialty,
      reason: formData.reason,
      address: formData.address,
    };

    dispatch(bookAppointment(payload));
  };

  const today = new Date().toISOString().split("T")[0];

  // ── Success screen ────────────────────────────────────────────────────
  if (bookingSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-xl p-10 max-w-md w-full text-center">
          <FaCheckCircle className="text-green-500 text-6xl mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Appointment Booked! 🎉</h2>
          <p className="text-gray-600 mb-2">
            Your appointment has been successfully booked.
            {user?.phone && " A WhatsApp confirmation will be sent to your phone."}
          </p>
          <p className="text-sm text-gray-400">Redirecting to My Appointments…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5 py-8 px-3 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="bg-primary/10 w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center mx-auto mb-3">
            <FaCalendarAlt className="text-primary text-2xl sm:text-3xl" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">Book an Appointment</h1>
          <p className="text-base sm:text-lg text-gray-600">Schedule your visit with our healthcare professionals</p>
        </div>

        {/* Error banner */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
            ❌ {typeof error === "string" ? error : "Booking failed. Please try again."}
          </div>
        )}

        {/* Form */}
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Patient Info */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Patient Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FaUser className="inline mr-2" />Full Name *
                  </label>
                  <input type="text" name="patientName" value={formData.patientName}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                    placeholder="Enter patient name" />
                  {errors.patientName && <p className="text-sm text-red-600 mt-1">{errors.patientName}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FaEnvelope className="inline mr-2" />Email Address *
                  </label>
                  <input type="email" name="email" value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                    placeholder="Enter email" />
                  {errors.email && <p className="text-sm text-red-600 mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FaPhone className="inline mr-2" />Phone Number * <span className="text-xs text-gray-400">(for WhatsApp confirmation)</span>
                  </label>
                  <input type="tel" name="phone" value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                    placeholder="+91XXXXXXXXXX" />
                  {errors.phone && <p className="text-sm text-red-600 mt-1">{errors.phone}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FaMapMarkerAlt className="inline mr-2" />Address
                  </label>
                  <input type="text" name="address" value={formData.address}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                    placeholder="Enter address" />
                </div>
              </div>
            </div>

            {/* Appointment Details */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Appointment Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FaUserMd className="inline mr-2" />Specialty *
                  </label>
                  <select name="specialty" value={formData.specialty} onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary">
                    <option value="">Select a specialty</option>
                    {specialties.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  {errors.specialty && <p className="text-sm text-red-600 mt-1">{errors.specialty}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FaUserMd className="inline mr-2" />Preferred Doctor (Optional)
                  </label>
                  <input type="text" name="doctor" value={formData.doctor}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                    placeholder="Enter doctor name" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FaCalendarAlt className="inline mr-2" />Preferred Date *
                  </label>
                  <input type="date" name="date" value={formData.date} min={today}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary" />
                  {errors.date && <p className="text-sm text-red-600 mt-1">{errors.date}</p>}
                </div>

                {/* Time Dropdown */}
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FaClock className="inline mr-2" />Preferred Time *
                  </label>
                  <button type="button"
                    onClick={() => setShowTimeDropdown(!showTimeDropdown)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg flex justify-between items-center focus:ring-2 focus:ring-primary bg-white">
                    <span className={formData.time ? "text-gray-900" : "text-gray-400"}>
                      {formData.time || "Select a time"}
                    </span>
                    <span>⌄</span>
                  </button>
                  {showTimeDropdown && (
                    <div className="absolute z-10 mt-2 w-full bg-white border border-gray-300 rounded-lg shadow-lg p-3 max-h-60 overflow-y-auto">
                      <div className="grid grid-cols-2 gap-2">
                        {timeSlots.map((t) => (
                          <button key={t} type="button"
                            onClick={() => { setFormData({ ...formData, time: t }); setShowTimeDropdown(false); }}
                            className={`px-3 py-2 rounded-lg border text-sm transition ${
                              formData.time === t ? "bg-primary text-white border-primary" : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                            }`}>
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {errors.time && <p className="text-sm text-red-600 mt-1">{errors.time}</p>}
                </div>
              </div>

              {/* Reason */}
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Reason for Visit *</label>
                <textarea name="reason" rows={4} value={formData.reason} onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                  placeholder="Please describe your symptoms..." />
                {errors.reason && <p className="text-sm text-red-600 mt-1">{errors.reason}</p>}
              </div>
            </div>

            {/* Submit */}
            <div className="pt-2">
              <button type="submit" disabled={loading}
                className="w-full bg-primary hover:bg-primary-dark text-white font-semibold py-4 px-6 rounded-lg shadow-md transition flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed">
                {loading ? <><FaSpinner className="animate-spin" /> Booking…</> : <><FaCalendarAlt /> Book Appointment</>}
              </button>
            </div>
          </form>
        </div>

        {/* Info Box */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4 sm:p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">Important Information</h3>
          <ul className="text-blue-800 space-y-1 text-sm">
            <li>• Please arrive 15 minutes before your appointment</li>
            <li>• Bring a valid ID and insurance card</li>
            <li>• WhatsApp confirmation will be sent to your phone number</li>
            <li>• Cancellations must be made at least 24 hours in advance</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default BookAppointment;