import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/api";
import { FaSpinner } from "react-icons/fa";

function ManageDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [newDoctor, setNewDoctor] = useState({
    name: "",
    specialization: "",
    phone: "",
    email: "",
    experience: "",
    fees: "",
    clinicAddress: "",
  });

  const navigate = useNavigate();

  const fetchDoctors = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await API.get("/doctors");
      setDoctors(Array.isArray(res.data) ? res.data : []);
    } catch {
      setError("Failed to load doctors.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleChange = (e) => {
    setNewDoctor({ ...newDoctor, [e.target.name]: e.target.value });
  };

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    if (!newDoctor.name || !newDoctor.specialization) {
      setError("Name and Specialization are required!");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload = {
        name: newDoctor.name,
        specialization: newDoctor.specialization,
        phone: newDoctor.phone || "",
        email: newDoctor.email || "",
        experience: parseInt(newDoctor.experience, 10) || 0,
        fees: parseFloat(newDoctor.fees) || 0,
        clinicAddress: newDoctor.clinicAddress || "",
        active: true,
        available: true,
        latitude: 0,
        longitude: 0,
      };
      const res = await API.post("/doctors", payload);
      setDoctors((prev) => [...prev, res.data]);
      setNewDoctor({
        name: "",
        specialization: "",
        phone: "",
        email: "",
        experience: "",
        fees: "",
        clinicAddress: "",
      });
    } catch {
      setError("Failed to add doctor.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteDoctor = async (id) => {
    if (!window.confirm("Delete this doctor?")) return;
    try {
      await API.delete(`/doctors/${id}`);
      setDoctors((prev) => prev.filter((doc) => doc.id !== id));
    } catch {
      setError("Failed to delete doctor.");
    }
  };

  const handleViewProfile = (doctor) => {
    navigate(`/viewdoc/${doctor.id}`, { state: { doctor } });
  };

  return (
    <div className="p-4 md:p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Manage Doctors</h2>
        <span className="text-sm text-gray-500">{doctors.length} total</span>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {/* Add Doctor Form */}
      <form
        onSubmit={handleAddDoctor}
        className="bg-white shadow-md rounded-lg p-4 md:p-6 mb-8 space-y-4"
      >
        <h3 className="text-lg font-semibold text-gray-800">Add New Doctor</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            name="name"
            placeholder="Full Name *"
            value={newDoctor.name}
            onChange={handleChange}
            className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            required
          />
          <input
            type="text"
            name="specialization"
            placeholder="Specialization (e.g., Cardiology) *"
            value={newDoctor.specialization}
            onChange={handleChange}
            className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            required
          />
          <input
            type="tel"
            name="phone"
            placeholder="WhatsApp Phone (e.g., +918530019387)"
            value={newDoctor.phone}
            onChange={handleChange}
            className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          <input
            type="email"
            name="email"
            placeholder="Doctor Email"
            value={newDoctor.email}
            onChange={handleChange}
            className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          <input
            type="number"
            name="experience"
            placeholder="Experience (years)"
            value={newDoctor.experience}
            onChange={handleChange}
            min="0"
            className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          <input
            type="number"
            name="fees"
            placeholder="Consultation Fee (₹)"
            value={newDoctor.fees}
            onChange={handleChange}
            min="0"
            className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          <input
            type="text"
            name="clinicAddress"
            placeholder="Clinic Address / Location"
            value={newDoctor.clinicAddress}
            onChange={handleChange}
            className="border rounded-lg px-3 py-2 md:col-span-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="mt-2 bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-60 inline-flex items-center gap-2"
        >
          {saving && <FaSpinner className="animate-spin" />}
          {saving ? "Adding…" : "Add Doctor"}
        </button>
      </form>

      {/* Doctors List */}
      <div className="bg-white shadow-md rounded-lg overflow-x-auto">
        {loading ? (
          <div className="flex justify-center py-10">
            <FaSpinner className="animate-spin text-blue-500 text-3xl" />
          </div>
        ) : (
          <>
            <table className="hidden md:table w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-blue-600 text-white">
                  <th className="px-4 py-2 border">ID</th>
                  <th className="px-4 py-2 border">Name</th>
                  <th className="px-4 py-2 border">Specialization</th>
                  <th className="px-4 py-2 border">Experience</th>
                  <th className="px-4 py-2 border">Fees</th>
                  <th className="px-4 py-2 border">Clinic Address</th>
                  <th className="px-4 py-2 border">Action</th>
                </tr>
              </thead>
              <tbody>
                {doctors.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-6 text-gray-500">
                      No doctors added yet.
                    </td>
                  </tr>
                ) : (
                  doctors.map((doc) => (
                    <tr key={doc.id} className="hover:bg-gray-50">
                      <td className="px-4 py-2 border text-gray-500 text-xs">{doc.id}</td>
                      <td className="px-4 py-2 border font-medium">{doc.name}</td>
                      <td className="px-4 py-2 border">{doc.specialization}</td>
                      <td className="px-4 py-2 border">{doc.experience ? `${doc.experience} yrs` : "—"}</td>
                      <td className="px-4 py-2 border">{doc.fees ? `₹${doc.fees}` : "—"}</td>
                      <td className="px-4 py-2 border">{doc.clinicAddress || "—"}</td>
                      <td className="px-4 py-2 border space-x-2">
                        <button
                          onClick={() => handleViewProfile(doc)}
                          className="bg-blue-500 text-white px-3 py-1 rounded-lg hover:bg-blue-600 text-xs"
                        >
                          View
                        </button>
                        <button
                          onClick={() => handleDeleteDoctor(doc.id)}
                          className="bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 text-xs"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* Mobile cards */}
            <div className="md:hidden space-y-4 p-4">
              {doctors.length === 0 ? (
                <p className="text-center text-gray-500">No doctors added yet.</p>
              ) : (
                doctors.map((doc) => (
                  <div key={doc.id} className="border rounded-lg p-4 bg-gray-50 shadow-sm space-y-2 text-sm">
                    <p><span className="font-semibold">Name:</span> {doc.name}</p>
                    <p><span className="font-semibold">Specialization:</span> {doc.specialization}</p>
                    <p><span className="font-semibold">Experience:</span> {doc.experience ? `${doc.experience} yrs` : "—"}</p>
                    <p><span className="font-semibold">Fees:</span> {doc.fees ? `₹${doc.fees}` : "—"}</p>
                    <p><span className="font-semibold">Clinic:</span> {doc.clinicAddress || "—"}</p>
                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => handleViewProfile(doc)}
                        className="flex-1 bg-blue-500 text-white px-3 py-2 rounded-lg hover:bg-blue-600"
                      >
                        View
                      </button>
                      <button
                        onClick={() => handleDeleteDoctor(doc.id)}
                        className="flex-1 bg-red-500 text-white px-3 py-2 rounded-lg hover:bg-red-600"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default ManageDoctors;
