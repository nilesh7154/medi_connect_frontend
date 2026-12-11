import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchMyAppointments,
  fetchAllAppointments,
  cancelAppointment,
  requestReschedule,
} from "../features/appointments/appointmentSlice";
import API from "../api/api";
import {
  FaCalendarAlt, FaClock, FaUserMd, FaPhone,
  FaTrash, FaFilter, FaSpinner, FaPlus, FaRedo, FaBell,
} from "react-icons/fa";

function ViewAppointments() {
  const dispatch = useDispatch();
  const { list: appointments, loading, error } = useSelector((s) => s.appointments);
  const { user } = useSelector((s) => s.auth);

  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [notifMap, setNotifMap] = useState({});
  const [rescheduleModal, setRescheduleModal] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({ date: "", time: "10:00 AM", reason: "" });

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

  useEffect(() => {
    if (!appointments.length) return;
    appointments.forEach((a) => {
      if (!notifMap[a.id]) {
        API.get(`/notifications/appointment/${a.id}`)
          .then((res) => {
            setNotifMap((prev) => ({ ...prev, [a.id]: Array.isArray(res.data) ? res.data : [] }));
          })
          .catch(() => {});
      }
    });
  }, [appointments]);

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
    switch ((s || "").toUpperCase()) {
      case "CONFIRMED":
      case "RESCHEDULED":
      case "BOOKED":               return "bg-green-100 text-green-800 border-green-200";
      case "PENDING_CONFIRMATION":
      case "RESCHEDULE_REQUESTED": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "COMPLETED":            return "bg-blue-100 text-blue-800 border-blue-200";
      case "REJECTED":
      case "CANCELLED":            return "bg-red-100 text-red-800 border-red-200";
      default:                     return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const handleCancel = (id) => {
    const reason = window.prompt("Reason for cancellation (optional):", "Patient requested cancellation");
    if (reason === null) return;
    dispatch(cancelAppointment({ id, reason }));
  };

  const handleRescheduleSubmit = (e) => {
    e.preventDefault();
    if (!rescheduleModal || !rescheduleForm.date || !rescheduleForm.time) return;
    dispatch(requestReschedule({
      id: rescheduleModal.id,
      date: rescheduleForm.date,
      time: rescheduleForm.time,
      reason: rescheduleForm.reason || "Patient requested reschedule",
    })).then(() => {
      setRescheduleModal(null);
      setRescheduleForm({ date: "", time: "10:00 AM", reason: "" });
    });
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <div className="bg-primary/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <FaCalendarAlt className="text-primary text-3xl" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            {user?.role === "ADMIN" ? "All Appointments" : "My Appointments"}
          </h1>
          <p className="text-xl text-gray-600">
            {user ? `Welcome, ${user.name || user.email}` : "Manage your healthcare appointments"}
          </p>
        </div>

        {loading && (
          <div className="flex justify-center py-16">
            <FaSpinner className="animate-spin text-primary text-4xl" />
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 mb-6 text-center">
            ❌ {typeof error === "string" ? error : "Failed to load appointments."}
          </div>
        )}

        {!loading && (
          <>
            <div className="bg-white rounded-xl shadow-md p-5 mb-8">
              <div className="flex flex-col md:flex-row gap-4 items-center">
                <div className="flex items-center gap-2 text-gray-600 font-medium text-sm">
                  <FaFilter /> Filter:
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    "all",
                    "pending_confirmation",
                    "confirmed",
                    "reschedule_requested",
                    "rescheduled",
                    "rejected",
                    "cancelled",
                  ].map((s) => (
                    <button key={s} onClick={() => setFilter(s)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
                        filter === s ? "bg-primary text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}>
                      {s.replace(/_/g, " ").toUpperCase()}
                    </button>
                  ))}
                </div>
                <div className="flex-1 md:max-w-xs ml-auto">
                  <input type="text" placeholder="Search appointments…" value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm" />
                </div>
              </div>
            </div>

            {filteredAppointments.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl shadow-md">
                <h2 className="text-2xl font-semibold text-gray-900 mb-2">No appointments found</h2>
                <Link to="/book-appointment"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg shadow mt-4">
                  <FaPlus /> Book New Appointment
                </Link>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredAppointments.map((appt) => {
                  const statusUpper = (appt.status || "").toUpperCase();
                  const canModify = !["CANCELLED", "REJECTED", "COMPLETED"].includes(statusUpper);
                  const latestNotif = (notifMap[appt.id] || [])[0];

                  return (
                    <div key={appt.id} className="bg-white rounded-xl shadow-md hover:shadow-lg transition overflow-hidden">
                      <div className="p-6">
                        <div className="flex justify-between items-start mb-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusColor(appt.status)}`}>
                            {statusUpper.replace(/_/g, " ")}
                          </span>
                          {canModify && (
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  setRescheduleModal(appt);
                                  setRescheduleForm({ date: appt.date || today, time: appt.time || "10:00 AM", reason: "" });
                                }}
                                className="text-blue-600 hover:text-blue-800 text-xs inline-flex items-center gap-1"
                                title="Reschedule"
                              >
                                <FaRedo /> Reschedule
                              </button>
                              <button onClick={() => handleCancel(appt.id)}
                                className="text-red-500 hover:text-red-700" title="Cancel">
                                <FaTrash />
                              </button>
                            </div>
                          )}
                        </div>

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

                        {appt.doctor && (
                          <div className="mb-2 flex items-center gap-2 text-gray-700">
                            <FaUserMd className="text-primary" />
                            <span className="font-medium">{appt.doctor}</span>
                          </div>
                        )}
                        {appt.specialty && (
                          <p className="text-sm text-gray-500 ml-6 mb-3">{appt.specialty}</p>
                        )}

                        <div className="space-y-1 mb-3 text-sm text-gray-700">
                          <div className="flex items-center gap-2">
                            <FaCalendarAlt className="text-primary" />
                            <span>{appt.date || "—"}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <FaClock className="text-primary" />
                            <span>{appt.time || "—"}</span>
                          </div>
                        </div>

                        {appt.requestedDate && (
                          <p className="text-xs bg-amber-50 border border-amber-200 text-amber-800 rounded px-2 py-1 mb-2">
                            Requested: {appt.requestedDate} at {appt.requestedTime}
                          </p>
                        )}

                        {appt.cancellationReason && (
                          <p className="text-xs bg-red-50 border border-red-200 text-red-700 rounded px-2 py-1 mb-2">
                            Note: {appt.cancellationReason}
                          </p>
                        )}

                        {appt.reason && (
                          <p className="text-sm text-gray-500 bg-gray-50 rounded-lg px-3 py-2 mb-2">
                            <span className="font-medium text-gray-700">Reason: </span>{appt.reason}
                          </p>
                        )}

                        {latestNotif && (
                          <div className="mt-2 pt-2 border-t text-xs flex items-center justify-between text-gray-500">
                            <span className="inline-flex items-center gap-1">
                              <FaBell /> WhatsApp: <strong>{latestNotif.status}</strong>
                            </span>
                            {latestNotif.errorCode && (
                              <span className="text-red-600 truncate max-w-[140px]" title={latestNotif.errorMessage}>
                                Err {latestNotif.errorCode}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {rescheduleModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
            <form onSubmit={handleRescheduleSubmit} className="bg-white rounded-xl p-6 max-w-md w-full space-y-4">
              <h3 className="text-lg font-bold text-gray-900">Request Reschedule</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">New Date</label>
                <input type="date" min={today} required value={rescheduleForm.date}
                  onChange={(e) => setRescheduleForm({ ...rescheduleForm, date: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">New Time</label>
                <select value={rescheduleForm.time}
                  onChange={(e) => setRescheduleForm({ ...rescheduleForm, time: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2">
                  {[
                    "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM",
                    "11:00 AM", "11:30 AM", "12:00 PM", "02:00 PM",
                    "03:00 PM", "04:00 PM", "05:00 PM",
                  ].map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                <input type="text" value={rescheduleForm.reason}
                  onChange={(e) => setRescheduleForm({ ...rescheduleForm, reason: e.target.value })}
                  placeholder="Optional reason"
                  className="w-full border rounded-lg px-3 py-2" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setRescheduleModal(null)}
                  className="px-4 py-2 rounded-lg border text-gray-700">Cancel</button>
                <button type="submit"
                  className="px-4 py-2 rounded-lg bg-primary text-white">Submit Request</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default ViewAppointments;
