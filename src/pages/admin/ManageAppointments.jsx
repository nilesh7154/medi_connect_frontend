import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchAllAppointments,
  updateAppointmentStatusAsync,
  cancelAppointment,
} from "../../features/appointments/appointmentSlice";
import { FaSpinner } from "react-icons/fa";

const statusColor = (s = "") => {
  switch (s.toLowerCase()) {
    case "confirmed": case "booked": return "text-green-600";
    case "cancelled":                return "text-red-600";
    case "pending":                  return "text-yellow-600";
    case "completed":                return "text-blue-600";
    default:                         return "text-gray-600";
  }
};

function ManageAppointments() {
  const dispatch = useDispatch();
  const { list: appointments, loading, error } = useSelector((s) => s.appointments);

  useEffect(() => { dispatch(fetchAllAppointments()); }, [dispatch]);

  const confirm = (id) => dispatch(updateAppointmentStatusAsync({ id, status: "CONFIRMED" }));
  const cancel  = (id) => dispatch(cancelAppointment(id));

  return (
    <div className="bg-white shadow rounded-lg p-4 sm:p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Manage Appointments</h2>
        <span className="text-sm text-gray-500">{appointments.length} total</span>
      </div>

      {loading && <div className="flex justify-center py-8"><FaSpinner className="animate-spin text-blue-500 text-3xl" /></div>}
      {error && <p className="text-red-500 text-center py-4">{typeof error === "string" ? error : "Failed to load"}</p>}

      {!loading && appointments.length === 0 && (
        <p className="text-gray-500 text-center py-8">No appointments found.</p>
      )}

      {!loading && appointments.length > 0 && (
        <>
          {/* Desktop Table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full border-collapse border border-gray-200 text-sm">
              <thead className="bg-blue-600 text-white">
                <tr>
                  {["ID","Patient","Doctor","Specialty","Date","Time","Status","Actions"].map((h) => (
                    <th key={h} className="border border-gray-200 px-4 py-2 text-left">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {appointments.map((appt) => (
                  <tr key={appt.id} className="hover:bg-gray-50">
                    <td className="border px-4 py-2 text-gray-500 text-xs">{appt.id}</td>
                    <td className="border px-4 py-2 font-medium">{appt.patientName || appt.patient || "—"}</td>
                    <td className="border px-4 py-2">{appt.doctor || "—"}</td>
                    <td className="border px-4 py-2 text-gray-500">{appt.specialty || "—"}</td>
                    <td className="border px-4 py-2">{appt.date || "—"}</td>
                    <td className="border px-4 py-2">{appt.time || "—"}</td>
                    <td className={`border px-4 py-2 font-semibold ${statusColor(appt.status)}`}>
                      {(appt.status || "").toUpperCase()}
                    </td>
                    <td className="border px-4 py-2 space-x-2">
                      <button onClick={() => confirm(appt.id)}
                        className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600 text-xs">
                        Confirm
                      </button>
                      <button onClick={() => cancel(appt.id)}
                        className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 text-xs">
                        Cancel
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="sm:hidden space-y-4">
            {appointments.map((appt) => (
              <div key={appt.id} className="border rounded-lg p-4 shadow-sm bg-gray-50">
                <div className="flex justify-between mb-2">
                  <h3 className="font-semibold text-gray-800">{appt.patientName || appt.patient || "Patient"}</h3>
                  <span className={`text-sm font-semibold ${statusColor(appt.status)}`}>
                    {(appt.status || "").toUpperCase()}
                  </span>
                </div>
                <p className="text-gray-600 text-sm"><span className="font-medium">Doctor:</span> {appt.doctor || "—"}</p>
                <p className="text-gray-600 text-sm"><span className="font-medium">Date:</span> {appt.date || "—"}</p>
                <p className="text-gray-600 text-sm"><span className="font-medium">Time:</span> {appt.time || "—"}</p>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => confirm(appt.id)}
                    className="flex-1 bg-green-500 text-white py-1.5 rounded hover:bg-green-600 text-sm">Confirm</button>
                  <button onClick={() => cancel(appt.id)}
                    className="flex-1 bg-red-500 text-white py-1.5 rounded hover:bg-red-600 text-sm">Cancel</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default ManageAppointments;