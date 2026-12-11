import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchDoctorAppointments,
  confirmAppointment,
  rejectAppointment,
  approveReschedule,
} from "../features/appointments/appointmentSlice";
import API from "../api/api";
import { FaUserMd, FaCheck, FaTimes, FaCalendarAlt, FaClock, FaSpinner } from "react-icons/fa";

export default function DoctorDashboard() {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const { list: appointments, loading, error } = useSelector((s) => s.appointments);

  const [doctors, setDoctors] = useState([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [availabilitySaving, setAvailabilitySaving] = useState(false);

  useEffect(() => {
    API.get("/doctors").then((res) => {
      const list = Array.isArray(res.data) ? res.data : [];
      setDoctors(list);
      const mine = list.find((d) => user?.id && d.userId === user.id) || list[0];
      if (mine) setSelectedDoctorId(String(mine.id));
    }).catch(() => {});
  }, [user]);

  useEffect(() => {
    if (selectedDoctorId) {
      dispatch(fetchDoctorAppointments(selectedDoctorId));
    }
  }, [dispatch, selectedDoctorId]);

  const activeDoctor = doctors.find((d) => String(d.id) === String(selectedDoctorId));

  const toggleAvailability = async () => {
    if (!activeDoctor) return;
    setAvailabilitySaving(true);
    try {
      const res = await API.patch(`/doctors/${activeDoctor.id}/availability`, {
        available: !activeDoctor.available,
      });
      setDoctors((prev) => prev.map((d) => (d.id === res.data.id ? res.data : d)));
    } finally {
      setAvailabilitySaving(false);
    }
  };

  const handleReject = (id) => {
    const reason = window.prompt("Reason for unavailability / rejection:", "Doctor unavailable at requested time");
    if (reason === null) return;
    dispatch(rejectAppointment({ id, reason }));
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-white rounded-xl shadow p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <FaUserMd className="text-blue-600" /> Doctor Dashboard
            </h1>
            <p className="text-sm text-gray-500">Confirm, reject, or manage rescheduling requests</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedDoctorId}
              onChange={(e) => setSelectedDoctorId(e.target.value)}
              className="border rounded-lg px-3 py-2 text-sm"
            >
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>{d.name} ({d.specialization})</option>
              ))}
            </select>
            {activeDoctor && (
              <button
                onClick={toggleAvailability}
                disabled={availabilitySaving}
                className={`px-4 py-2 rounded-lg text-sm font-medium text-white transition ${
                  activeDoctor.available ? "bg-green-600 hover:bg-green-700" : "bg-gray-600 hover:bg-gray-700"
                }`}
              >
                {activeDoctor.available ? "Available (Click to Pause)" : "Unavailable (Click to Enable)"}
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
            ❌ {typeof error === "string" ? error : "Action failed"}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-12">
            <FaSpinner className="animate-spin text-blue-600 text-3xl" />
          </div>
        ) : appointments.length === 0 ? (
          <div className="bg-white rounded-xl shadow p-10 text-center text-gray-500">
            No appointments assigned to this doctor yet.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {appointments.map((appt) => {
              const st = (appt.status || "").toUpperCase();
              return (
                <div key={appt.id} className="bg-white rounded-xl shadow p-5 space-y-3">
                  <div className="flex justify-between items-center">
                    <h3 className="font-bold text-gray-900">{appt.patientName || "Patient"}</h3>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700">
                      {st.replace(/_/g, " ")}
                    </span>
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p><FaCalendarAlt className="inline mr-2 text-blue-500" />{appt.date} <FaClock className="inline ml-3 mr-1 text-blue-500" />{appt.time}</p>
                    <p>Contact: {appt.patientPhone || "—"}</p>
                    {appt.reason && <p>Reason: {appt.reason}</p>}
                    {appt.requestedDate && (
                      <p className="text-amber-700 font-medium">
                        Reschedule Requested: {appt.requestedDate} at {appt.requestedTime}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    {(st === "PENDING_CONFIRMATION" || st === "BOOKED") && (
                      <>
                        <button
                          onClick={() => dispatch(confirmAppointment(appt.id))}
                          className="inline-flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white text-xs px-3 py-2 rounded-lg"
                        >
                          <FaCheck /> Confirm
                        </button>
                        <button
                          onClick={() => handleReject(appt.id)}
                          className="inline-flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white text-xs px-3 py-2 rounded-lg"
                        >
                          <FaTimes /> Reject / Unavailable
                        </button>
                      </>
                    )}
                    {st === "RESCHEDULE_REQUESTED" && (
                      <button
                        onClick={() => dispatch(approveReschedule(appt.id))}
                        className="inline-flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs px-3 py-2 rounded-lg"
                      >
                        <FaCheck /> Approve Reschedule
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
