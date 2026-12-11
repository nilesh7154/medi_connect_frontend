import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchAllAppointments,
  confirmAppointment,
  rejectAppointment,
  cancelAppointment,
  assignDoctorToAppointment,
  approveReschedule,
} from "../../features/appointments/appointmentSlice";
import API from "../../api/api";
import { FaSpinner, FaRedo } from "react-icons/fa";

const statusColor = (s = "") => {
  switch (s.toUpperCase()) {
    case "CONFIRMED":
    case "RESCHEDULED":
    case "BOOKED":               return "text-green-600";
    case "REJECTED":
    case "CANCELLED":            return "text-red-600";
    case "PENDING_CONFIRMATION":
    case "RESCHEDULE_REQUESTED": return "text-amber-600";
    case "COMPLETED":            return "text-blue-600";
    default:                     return "text-gray-600";
  }
};

function ManageAppointments() {
  const dispatch = useDispatch();
  const { list: appointments, loading, error } = useSelector((s) => s.appointments);
  const [filter, setFilter] = useState("all");
  const [doctors, setDoctors] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const loadNotifications = () => {
    API.get("/notifications")
      .then((res) => setNotifications(Array.isArray(res.data) ? res.data : []))
      .catch(() => {});
  };

  useEffect(() => {
    dispatch(fetchAllAppointments(filter));
    API.get("/doctors?availableOnly=true")
      .then((res) => setDoctors(Array.isArray(res.data) ? res.data : []))
      .catch(() => {});
    loadNotifications();
  }, [dispatch, filter]);

  const handleConfirm = (id) => {
    dispatch(confirmAppointment(id)).then(() => loadNotifications());
  };

  const handleReject = (id) => {
    const reason = window.prompt("Rejection / unavailability reason:", "Doctor unavailable");
    if (reason === null) return;
    dispatch(rejectAppointment({ id, reason })).then(() => loadNotifications());
  };

  const handleCancel = (id) => {
    const reason = window.prompt("Cancellation reason:", "Cancelled by administrator");
    if (reason === null) return;
    dispatch(cancelAppointment({ id, reason })).then(() => loadNotifications());
  };

  const handleAssignDoctor = (id, doctorId) => {
    if (!doctorId) return;
    dispatch(assignDoctorToAppointment({ id, doctorId: Number(doctorId) })).then(() => loadNotifications());
  };

  const handleRetryNotification = (notifId) => {
    API.post(`/notifications/${notifId}/retry`).then(() => loadNotifications()).catch(() => {});
  };

  return (
    <div className="space-y-8">
      <div className="bg-white shadow rounded-lg p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Manage Appointments</h2>
          <div className="flex flex-wrap gap-2">
            {[
              "all",
              "PENDING_CONFIRMATION",
              "CONFIRMED",
              "REJECTED",
              "RESCHEDULE_REQUESTED",
              "CANCELLED",
            ].map((st) => (
              <button
                key={st}
                onClick={() => setFilter(st)}
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  filter === st ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700"
                }`}
              >
                {st === "all" ? "ALL" : st.replace(/_/g, " ")}
              </button>
            ))}
          </div>
        </div>

        {loading && <div className="flex justify-center py-8"><FaSpinner className="animate-spin text-blue-500 text-3xl" /></div>}
        {error && <p className="text-red-500 text-center py-4">{typeof error === "string" ? error : "Failed to load"}</p>}

        {!loading && appointments.length === 0 && (
          <p className="text-gray-500 text-center py-8">No appointments found.</p>
        )}

        {!loading && appointments.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-200 text-sm">
              <thead className="bg-blue-600 text-white">
                <tr>
                  {["ID", "Patient", "Doctor", "Date & Time", "Status", "Reassign Doctor", "Actions"].map((h) => (
                    <th key={h} className="border border-gray-200 px-3 py-2 text-left">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {appointments.map((appt) => {
                  const st = (appt.status || "").toUpperCase();
                  return (
                    <tr key={appt.id} className="hover:bg-gray-50">
                      <td className="border px-3 py-2 text-xs text-gray-500">{appt.id}</td>
                      <td className="border px-3 py-2">
                        <div className="font-medium">{appt.patientName || "—"}</div>
                        <div className="text-xs text-gray-500">{appt.patientPhone || ""}</div>
                      </td>
                      <td className="border px-3 py-2">
                        <div>{appt.doctor || "—"}</div>
                        <div className="text-xs text-gray-500">{appt.specialty || ""}</div>
                      </td>
                      <td className="border px-3 py-2">
                        <div>{appt.date || "—"}</div>
                        <div className="text-xs text-gray-500">{appt.time || "—"}</div>
                        {appt.requestedDate && (
                          <div className="text-xs text-amber-600">Req: {appt.requestedDate} {appt.requestedTime}</div>
                        )}
                      </td>
                      <td className={`border px-3 py-2 font-semibold text-xs ${statusColor(appt.status)}`}>
                        {st.replace(/_/g, " ")}
                      </td>
                      <td className="border px-3 py-2">
                        <select
                          defaultValue=""
                          onChange={(e) => handleAssignDoctor(appt.id, e.target.value)}
                          className="border rounded px-2 py-1 text-xs"
                        >
                          <option value="">Assign doctor…</option>
                          {doctors.map((d) => (
                            <option key={d.id} value={d.id}>{d.name}</option>
                          ))}
                        </select>
                      </td>
                      <td className="border px-3 py-2 space-x-1 whitespace-nowrap">
                        {st !== "CANCELLED" && st !== "REJECTED" && st !== "COMPLETED" && (
                          <button onClick={() => handleConfirm(appt.id)}
                            className="bg-green-600 text-white px-2.5 py-1 rounded text-xs hover:bg-green-700">
                            Confirm
                          </button>
                        )}
                        {st === "RESCHEDULE_REQUESTED" && (
                          <button onClick={() => dispatch(approveReschedule(appt.id))}
                            className="bg-indigo-600 text-white px-2.5 py-1 rounded text-xs hover:bg-indigo-700">
                            Approve Reschedule
                          </button>
                        )}
                        {st !== "CANCELLED" && st !== "COMPLETED" && (
                          <>
                            <button onClick={() => handleReject(appt.id)}
                              className="bg-amber-600 text-white px-2.5 py-1 rounded text-xs hover:bg-amber-700">
                              Reject
                            </button>
                            <button onClick={() => handleCancel(appt.id)}
                              className="bg-red-600 text-white px-2.5 py-1 rounded text-xs hover:bg-red-700">
                              Cancel
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* WhatsApp Notification Delivery Log */}
      <div className="bg-white shadow rounded-lg p-4 sm:p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-gray-800">WhatsApp Notification Delivery Status</h3>
          <button onClick={loadNotifications} className="text-xs text-blue-600 hover:underline inline-flex items-center gap-1">
            <FaRedo /> Refresh
          </button>
        </div>
        {notifications.length === 0 ? (
          <p className="text-sm text-gray-500">No notification events recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-200 text-xs">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  {["ID", "Channel", "Event", "Role", "Recipient", "Status", "Twilio SID", "Error", "Action"].map((h) => (
                    <th key={h} className="border px-3 py-2 text-left">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {notifications.slice(0, 25).map((n) => (
                  <tr key={n.id} className="hover:bg-gray-50">
                    <td className="border px-3 py-1.5">{n.id}</td>
                    <td className="border px-3 py-1.5 font-semibold">{n.channel || "WHATSAPP"}</td>
                    <td className="border px-3 py-1.5 font-medium">{n.eventType}</td>
                    <td className="border px-3 py-1.5">{n.recipientRole}</td>
                    <td className="border px-3 py-1.5">{n.recipientEmail || n.recipientPhone || "—"}</td>
                    <td className={`border px-3 py-1.5 font-semibold ${
                      n.status === "DELIVERED" || n.status === "SENT" || n.status === "QUEUED"
                        ? "text-green-600"
                        : "text-red-600"
                    }`}>{n.status}</td>
                    <td className="border px-3 py-1.5 font-mono">{n.twilioMessageSid || "—"}</td>
                    <td className="border px-3 py-1.5 text-red-600 max-w-[220px] truncate" title={n.errorMessage}>
                      {n.errorCode ? `${n.errorCode}: ${n.errorMessage || ""}` : "—"}
                    </td>
                    <td className="border px-3 py-1.5">
                      {n.status === "FAILED" && (
                        <button onClick={() => handleRetryNotification(n.id)}
                          className="bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700">
                          Retry
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default ManageAppointments;
