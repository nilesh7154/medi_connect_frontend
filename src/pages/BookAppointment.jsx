import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import {
  FaCalendarAlt, FaClock, FaUserMd, FaUser,
  FaPhone, FaEnvelope, FaMapMarkerAlt, FaSpinner, FaCheckCircle, FaStethoscope,
} from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { bookAppointment, clearBookingSuccess, clearAppointmentError } from "../features/appointments/appointmentSlice";
import API from "../api/api";

function BookAppointment() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedDoctorId = searchParams.get("doctorId") || "";
  const preselectedSpecialty = searchParams.get("specialty") || "";

  const { loading, error, bookingSuccess } = useSelector((s) => s.appointments);
  const { user } = useSelector((s) => s.auth);

  const [doctors, setDoctors] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(true);
  const [formData, setFormData] = useState({
    patientName: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    date: "",
    time: "",
    specialty: preselectedSpecialty,
    doctorId: preselectedDoctorId,
    reason: "",
    address: "",
  });

  const [errors, setErrors] = useState({});
  const [showTimeDropdown, setShowTimeDropdown] = useState(false);

  useEffect(() => {
    dispatch(clearAppointmentError());
    API.get("/doctors?availableOnly=true")
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : [];
        setDoctors(list);
        if (preselectedDoctorId) {
          const match = list.find((d) => String(d.id) === String(preselectedDoctorId));
          if (match) {
            setFormData((prev) => ({
              ...prev,
              specialty: match.specialization || prev.specialty,
              doctorId: String(match.id),
            }));
          }
        }
      })
      .catch(() => setDoctors([]))
      .finally(() => setDoctorsLoading(false));
  }, [dispatch, preselectedDoctorId]);

  useEffect(() => {
    if (bookingSuccess) {
      const t = setTimeout(() => {
        dispatch(clearBookingSuccess());
        navigate("/appointments");
      }, 2200);
      return () => clearTimeout(t);
    }
  }, [bookingSuccess, dispatch, navigate]);

  const specializations = useMemo(() => {
    const set = new Set(doctors.map((d) => d.specialization).filter(Boolean));
    return Array.from(set).sort();
  }, [doctors]);

  const filteredDoctors = useMemo(() => {
    if (!formData.specialty) return [];
    return doctors.filter((d) => d.specialization === formData.specialty);
  }, [doctors, formData.specialty]);

  const timeSlots = [
    "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM",
    "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM",
    "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM",
    "04:00 PM", "04:30 PM", "05:00 PM", "05:30 PM",
  ];

  const selectedDoctor = doctors.find((d) => String(d.id) === String(formData.doctorId));

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "specialty") {
      setFormData({ ...formData, specialty: value, doctorId: "" });
      setErrors({ ...errors, specialty: "", doctorId: "" });
      return;
    }
    setFormData({ ...formData, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: "" });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.patientName) newErrors.patientName = "Patient name is required";
    if (!formData.email) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "Email is invalid";
    if (!formData.phone) newErrors.phone = "WhatsApp phone number is required";
    if (!formData.specialty) newErrors.specialty = "Please select a specialization first";
    if (!formData.doctorId) newErrors.doctorId = "Please select a doctor";
    if (!formData.date) newErrors.date = "Date is required";
    if (!formData.time) newErrors.time = "Time is required";
    if (!formData.reason) newErrors.reason = "Reason for visit is required";
    if (formData.date && new Date(formData.date) < new Date().setHours(0, 0, 0, 0)) {
      newErrors.date = "Please select today or a future date";
    }
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!user?.id) {
      setErrors({ form: "Please log in to book an appointment." });
      return;
    }
    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    const payload = {
      doctorId: Number(formData.doctorId),
      patientId: user.id,
      patientPhone: formData.phone,
      date: formData.date,
      time: formData.time,
      patientName: formData.patientName,
      email: formData.email,
      doctor: selectedDoctor?.name || "",
      specialty: selectedDoctor?.specialization || formData.specialty,
      reason: formData.reason,
      address: formData.address,
    };

    dispatch(bookAppointment(payload));
  };

  const today = new Date().toISOString().split("T")[0];

  if (bookingSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-xl p-10 max-w-md w-full text-center">
          <FaCheckCircle className="text-green-500 text-6xl mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Appointment Request Submitted</h2>
          <p className="text-gray-600 mb-2">
            Status: <span className="font-semibold text-amber-600">Pending Confirmation</span>.
            WhatsApp notification delivery status can be tracked in My Appointments.
          </p>
          <p className="text-sm text-gray-400">Redirecting to My Appointments…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5 py-8 px-3 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <div className="bg-primary/10 w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center mx-auto mb-3">
            <FaCalendarAlt className="text-primary text-2xl sm:text-3xl" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">Book an Appointment</h1>
          <p className="text-base sm:text-lg text-gray-600">Filter by specialization, then choose your doctor</p>
        </div>

        {!user?.id && (
          <div className="mb-6 bg-amber-50 border border-amber-200 text-amber-800 rounded-lg px-4 py-3 text-sm flex justify-between items-center">
            <span>Please log in to submit an appointment request.</span>
            <Link to="/login" className="font-semibold underline">Login</Link>
          </div>
        )}

        {(error || errors.form) && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
            ❌ {errors.form || (typeof error === "string" ? error : "Booking failed. Please try again.")}
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Patient Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FaUser className="inline mr-2" />Full Name *
                  </label>
                  <input type="text" name="patientName" value={formData.patientName} onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                    placeholder="Enter patient name" />
                  {errors.patientName && <p className="text-sm text-red-600 mt-1">{errors.patientName}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FaEnvelope className="inline mr-2" />Email Address *
                  </label>
                  <input type="email" name="email" value={formData.email} onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                    placeholder="Enter email" />
                  {errors.email && <p className="text-sm text-red-600 mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FaPhone className="inline mr-2" />WhatsApp Phone *
                  </label>
                  <input type="tel" name="phone" value={formData.phone} onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                    placeholder="+91XXXXXXXXXX" />
                  {errors.phone && <p className="text-sm text-red-600 mt-1">{errors.phone}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FaMapMarkerAlt className="inline mr-2" />Address
                  </label>
                  <input type="text" name="address" value={formData.address} onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                    placeholder="Enter address" />
                </div>
              </div>
            </div>

            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Appointment Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FaStethoscope className="inline mr-2" />1. Specialization *
                  </label>
                  <select name="specialty" value={formData.specialty} onChange={handleChange}
                    disabled={doctorsLoading}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary">
                    <option value="">Select specialization first</option>
                    {specializations.map((spec) => (
                      <option key={spec} value={spec}>{spec}</option>
                    ))}
                  </select>
                  {errors.specialty && <p className="text-sm text-red-600 mt-1">{errors.specialty}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FaUserMd className="inline mr-2" />2. Select Doctor *
                  </label>
                  {doctorsLoading ? (
                    <div className="flex items-center gap-2 text-sm text-gray-500 py-3">
                      <FaSpinner className="animate-spin" /> Loading doctors…
                    </div>
                  ) : (
                    <select name="doctorId" value={formData.doctorId} onChange={handleChange}
                      disabled={!formData.specialty}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary disabled:bg-gray-100 disabled:text-gray-500">
                      <option value="">
                        {formData.specialty
                          ? `Select a ${formData.specialty} doctor`
                          : "Select specialization first"}
                      </option>
                      {filteredDoctors.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} {d.fees ? `(₹${d.fees})` : ""} {d.clinicAddress ? `— ${d.clinicAddress}` : ""}
                        </option>
                      ))}
                    </select>
                  )}
                  {errors.doctorId && <p className="text-sm text-red-600 mt-1">{errors.doctorId}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FaCalendarAlt className="inline mr-2" />Preferred Date *
                  </label>
                  <input type="date" name="date" value={formData.date} min={today} onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary" />
                  {errors.date && <p className="text-sm text-red-600 mt-1">{errors.date}</p>}
                </div>

                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FaClock className="inline mr-2" />Preferred Time *
                  </label>
                  <button type="button" onClick={() => setShowTimeDropdown(!showTimeDropdown)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg flex justify-between items-center bg-white">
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

              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Reason for Visit *</label>
                <textarea name="reason" rows={4} value={formData.reason} onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                  placeholder="Please describe your symptoms..." />
                {errors.reason && <p className="text-sm text-red-600 mt-1">{errors.reason}</p>}
              </div>
            </div>

            <div className="pt-2">
              <button type="submit" disabled={loading || !user?.id}
                className="w-full bg-primary hover:bg-primary-dark text-white font-semibold py-4 px-6 rounded-lg shadow-md transition flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed">
                {loading ? <><FaSpinner className="animate-spin" /> Submitting…</> : <><FaCalendarAlt /> Book Appointment</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default BookAppointment;
