import React, { useEffect, useState } from "react";
import API from "../../api/api";
import { FaSpinner, FaEdit, FaTrash } from "react-icons/fa";

function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", role: "" });

  const load = async () => {
    setLoading(true);
    try {
      const res = await API.get("/users");
      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch {
      setError("Failed to load users from server.");
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const deleteUser = async (id) => {
    if (!window.confirm("Delete this user?")) return;
    try { await API.delete(`/users/${id}`); setUsers((p) => p.filter((u) => u.id !== id)); }
    catch { alert("Could not delete user."); }
  };

  const startEdit = (user) => { setEditingUser(user); setFormData({ name: user.name, email: user.email, phone: user.phone || "", role: user.role }); };

  const saveEdit = async () => {
    try {
      await API.put(`/users/${editingUser.id}`, formData);
      setUsers((p) => p.map((u) => u.id === editingUser.id ? { ...u, ...formData } : u));
      setEditingUser(null);
    } catch { alert("Could not save changes."); }
  };

  if (loading) return <div className="flex justify-center py-16"><FaSpinner className="animate-spin text-blue-500 text-4xl" /></div>;
  if (error)   return <p className="text-red-500 text-center py-8">{error}</p>;

  return (
    <div className="p-4 md:p-6 bg-white shadow rounded-lg">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-800">Manage Users</h2>
        <span className="text-sm text-gray-500">{users.length} users</span>
      </div>

      {users.length === 0 ? (
        <p className="text-gray-500 text-center py-8">No users found.</p>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="overflow-x-auto hidden md:block">
            <table className="w-full border-collapse border border-gray-200 text-sm">
              <thead className="bg-blue-600 text-white">
                <tr>
                  {["ID","Name","Email","Phone","Role","Actions"].map((h) => (
                    <th key={h} className="border px-4 py-2 text-left">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="border px-4 py-2 text-xs text-gray-400">{user.id}</td>
                    <td className="border px-4 py-2 font-medium">{user.name}</td>
                    <td className="border px-4 py-2">{user.email}</td>
                    <td className="border px-4 py-2">{user.phone || "—"}</td>
                    <td className="border px-4 py-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        user.role === "ADMIN" ? "bg-purple-100 text-purple-700" :
                        user.role === "DOCTOR" ? "bg-green-100 text-green-700" :
                        "bg-blue-100 text-blue-700"
                      }`}>{user.role}</span>
                    </td>
                    <td className="border px-4 py-2 space-x-2">
                      <button onClick={() => startEdit(user)}
                        className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600 text-xs">
                        <FaEdit className="inline mr-1" />Edit
                      </button>
                      <button onClick={() => deleteUser(user.id)}
                        className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 text-xs">
                        <FaTrash className="inline mr-1" />Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-4">
            {users.map((user) => (
              <div key={user.id} className="border rounded-lg p-4 shadow-sm bg-gray-50">
                <div className="flex justify-between mb-1">
                  <p className="font-semibold text-gray-800">{user.name}</p>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                    user.role === "ADMIN" ? "bg-purple-100 text-purple-700" :
                    user.role === "DOCTOR" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
                  }`}>{user.role}</span>
                </div>
                <p className="text-gray-500 text-sm">{user.email}</p>
                <p className="text-gray-500 text-sm">{user.phone || "—"}</p>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => startEdit(user)} className="flex-1 bg-yellow-500 text-white py-1.5 rounded text-sm">Edit</button>
                  <button onClick={() => deleteUser(user.id)} className="flex-1 bg-red-500 text-white py-1.5 rounded text-sm">Delete</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Edit Modal */}
      {editingUser && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
          <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-sm mx-4">
            <h2 className="text-xl font-bold mb-4 text-gray-800">Edit User</h2>
            {["name","email","phone"].map((f) => (
              <input key={f} name={f} value={formData[f]} onChange={(e) => setFormData({...formData, [e.target.name]: e.target.value})}
                placeholder={f.charAt(0).toUpperCase()+f.slice(1)} className="w-full border rounded-lg px-3 py-2 mb-3 text-sm" />
            ))}
            <select name="role" value={formData.role}
              onChange={(e) => setFormData({...formData, role: e.target.value})}
              className="w-full border rounded-lg px-3 py-2 mb-4 text-sm">
              <option value="PATIENT">PATIENT</option>
              <option value="DOCTOR">DOCTOR</option>
              <option value="ADMIN">ADMIN</option>
            </select>
            <div className="flex justify-end gap-3">
              <button onClick={() => setEditingUser(null)} className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm">Cancel</button>
              <button onClick={saveEdit} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">Save Changes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageUsers;