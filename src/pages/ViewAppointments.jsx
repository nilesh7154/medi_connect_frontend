import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchMyAppointments, fetchAllAppointments, cancelAppointment } from "../features/appointments/appointmentSlice";
import {
  FaCalendarAlt, FaClock, FaUserMd, FaPhone,
  FaMapMarkerAlt, FaTrash, FaFilter, FaSpinner, FaPlus,
} from "react-icons/fa";

function ViewAppointments() {
  const dispatch = useDispatch();
  const { list: appointments, loading, error } = useSelector((s) => s.appointments);
  const { user } = useSelector((s) => s.auth);

  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch on mount — patient sees own appointments; admin sees all
  useEffect(() => {
    if (!user) return;
    if (user.role === "ADMIN") {
      dispatch(fetchAllAppointments());
    } else if (user.id) {
      dispatch(fetchMyAppointments(user.id));
    } else {
      dispatch(fetchAllAppointments());
    }
  }, [dispatch, user]);

  const filteredAppointments = appointments.filter((a) => {
    const statusOk = filter === "all" || (a.status || "").toLowerCase() === filter;
    const term = searchTerm.toLowerCase();
    const textOk =
      (a.patientName || a.patient || "").toLowerCase().includes(term) ||
      (a.doctor || "").toLowerCase().includes(term) ||
      (a.specialty || "").toLowerCase().includes(term);
    return statusOk && textOk;
  });

  const statusColor = (s = "") => {
    switch ((s || "").toLowerCase()) {
      case "booked":
      case "confirmed": return "bg-green-100 text-green-800 border-green-200";
      case "pending":   return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "completed": return "bg-blue-100 text-blue-800 border-blue-200";
      case "cancelled": return "bg-red-100 text-red-800 border-red-200";
      default:          return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const handleCancel = (id) => {
    if (window.confirm("Cancel this appointment?")) {
      dispatch(cancelAppointment(id));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="bg-primary/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <FaCalendarAlt className="text-primary text-3xl" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            {user?.role === "ADMIN" ? "All Appointments" : "My Appointments"}
          </h1>
          <p className="text-xl text-gray-600">
            {user ? `Welcome, ${user.name || user.email} 👋` : "Manage your healthcare appointments"}
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex justify-center py-16">
            <FaSpinner className="animate-spin text-primary text-4xl" />
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 mb-6 text-center">
            ❌ {typeof error === "string" ? error : "Failed to load appointments."}
          </div>
        )}

        {!loading && (
          <>
            {/* Filters */}
            <div className="bg-white rounded-xl shadow-md p-5 mb-8">
              <div className="flex flex-col md:flex-row gap-4 items-center">
                <div className="flex items-center gap-2 text-gray-600 font-medium text-sm">
                  <FaFilter /> Filter:
                </div>
                <div className="flex flex-wrap gap-2">
                  {["all", "booked", "confirmed", "pending", "completed", "cancelled"].map((s) => (
                    <button key={s} onClick={() => setFilter(s)}
                      className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
                        filter === s ? "bg-primary text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}>
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </button>
                  ))}
                </div>
                <div className="flex-1 md:max-w-xs ml-auto">
                  <input type="text" placeholder="Search appointments…" value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-sm" />
                </div>
              </div>
            </div>

            {/* Empty state */}
            {filteredAppointments.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl shadow-md">
                <div className="bg-gray-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FaCalendarAlt className="text-gray-400 text-3xl" />
                </div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-2">No appointments found</h2>
                <p className="text-gray-500 mb-6">
                  {filter === "all" ? "You haven't booked any appointments yet." : `No ${filter} appointments.`}
                </p>
                <Link to="/book-appointment"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg shadow hover:bg-primary-dark transition">
                  <FaPlus /> Book New Appointment
                </Link>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredAppointments.map((appt) => (
                  <div key={appt.id} className="bg-white rounded-xl shadow-md hover:shadow-lg transition overflow-hidden">
                    <div className="p-6">
                      {/* Status + actions */}
                      <div className="flex justify-between items-start mb-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusColor(appt.status)}`}>
                          {(appt.status || "").toUpperCase()}
                        </span>
                        {(appt.status || "").toLowerCase() !== "cancelled" && (
                          <button onClick={() => handleCancel(appt.id)}
                            className="text-red-500 hover:text-red-700 transition" title="Cancel">
                            <FaTrash />
                          </button>
                        )}
                      </div>

                      {/* Patient */}
                      <div className="mb-3">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {appt.patientName || appt.patient || "Patient"}
                        </h3>
                        {(appt.patientPhone || appt.phone) && (
                          <div className="flex items-center text-gray-500 text-sm mt-1">
                            <FaPhone className="mr-2" /> {appt.patientPhone || appt.phone}
                          </div>
                        )}
                      </div>

                      {/* Doctor */}
                      {appt.doctor && (
                        <div className="mb-3 flex items-center gap-2 text-gray-700">
                          <FaUserMd className="text-primary" />
                          <span className="font-medium">{appt.doctor}</span>
                        </div>
                      )}
                      {appt.specialty && (
                        <p className="text-sm text-gray-500 ml-6 -mt-2 mb-3">{appt.specialty}</p>
                      )}

                      {/* Date & Time */}
                      <div className="space-y-1 mb-3">
                        <div className="flex items-center gap-2 text-gray-700">
                          <FaCalendarAlt className="text-primary" />
                          <span>{appt.date ? new Date(appt.date).toLocaleDateString("en-IN", {
                            weekday: "long", year: "numeric", month: "long", day: "numeric"
                          }) : "—"}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-700">
                          <FaClock className="text-primary" />
                          <span>{appt.time || "—"}</span>
                        </div>
                      </div>

                      {/* Reason */}
                      {appt.reason && (
                        <p className="text-sm text-gray-500 bg-gray-50 rounded-lg px-3 py-2">
                          <span className="font-medium text-gray-700">Reason: </span>{appt.reason}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Bottom CTA */}
            <div className="mt-10 text-center flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/book-appointment"
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg shadow hover:bg-primary-dark transition">
                <FaPlus /> Book New Appointment
              </Link>
              <Link to="/find-doctors"
                className="inline-flex items-center gap-2 px-6 py-3 border border-gray-300 bg-white text-gray-700 rounded-lg shadow hover:bg-gray-50 transition">
                <FaUserMd /> Find Doctors
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default ViewAppointments;