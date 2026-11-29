import React, { useState, useEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../features/auth/authSlice";
import API from "../api/api";
import {
  Bell, User, Users, Stethoscope, Calendar,
  Settings, Activity, Menu, X, LogOut,
} from "lucide-react";

function AdminPanel() {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState({ users: 0, doctors: 0, appointments: 0 });
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);

  const isActive = (path) => location.pathname.includes(path);
  const onDashboardRoot = location.pathname === "/admin";

  // Load real counts from backend
  useEffect(() => {
    if (!onDashboardRoot) return;
    Promise.allSettled([
      API.get("/users"),
      API.get("/appointments"),
      API.get("/doctors"),
    ]).then(([usersRes, apptRes, docsRes]) => {
      const users = usersRes.status === "fulfilled" ? usersRes.value.data : [];
      const appts = apptRes.status === "fulfilled" ? apptRes.value.data : [];
      const docs  = docsRes.status === "fulfilled"  ? docsRes.value.data  : [];
      setStats({
        users: Array.isArray(users) ? users.length : 0,
        doctors: Array.isArray(docs) ? docs.length : 0,
        appointments: Array.isArray(appts) ? appts.length : 0,
      });
    });
  }, [onDashboardRoot]);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const dashboardStats = [
    { title: "Total Users",   value: stats.users,        icon: <Users size={24} />,       color: "bg-blue-500" },
    { title: "Doctors",       value: stats.doctors,      icon: <Stethoscope size={24} />, color: "bg-green-500" },
    { title: "Appointments",  value: stats.appointments, icon: <Calendar size={24} />,    color: "bg-purple-500" },
    { title: "System Status", value: "Active",           icon: <Activity size={24} />,    color: "bg-pink-500" },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-gray-100">
      {/* Top Navbar */}
      <header className="bg-blue-700 text-white px-4 py-3 flex justify-between items-center shadow-md">
        <div className="flex items-center gap-3">
          <button className="md:hidden p-2 rounded-md hover:bg-blue-600"
            onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <h1 className="text-xl md:text-2xl font-bold tracking-wide">MediConnect Admin</h1>
        </div>

        <div className="flex items-center space-x-4 md:space-x-6 relative">
          <button className="relative hover:text-gray-200 transition">
            <Bell size={22} />
            <span className="absolute -top-1 -right-2 bg-red-500 text-xs px-1 rounded-full">3</span>
          </button>

          <div className="relative">
            <button onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center space-x-2 hover:bg-blue-600 px-2 md:px-3 py-1 rounded-md transition">
              <User size={22} />
              <span className="hidden sm:inline font-medium">{user?.name || "Admin"}</span>
            </button>
            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white text-gray-800 rounded-md shadow-xl z-50 overflow-hidden">
                <div className="px-4 py-3 border-b bg-blue-50">
                  <p className="text-xs text-gray-500">Signed in as</p>
                  <p className="font-semibold text-sm">{user?.name || "Admin"}</p>
                  <p className="text-xs text-blue-600">{user?.role}</p>
                </div>
                <Link to="/profile" onClick={() => setShowProfileMenu(false)}
                  className="block px-4 py-2 hover:bg-gray-100 text-sm">My Profile</Link>
                <Link to="/admin/settings" onClick={() => setShowProfileMenu(false)}
                  className="block px-4 py-2 hover:bg-gray-100 text-sm">Settings</Link>
                <div className="border-t" />
                <button onClick={handleLogout}
                  className="flex items-center gap-2 w-full px-4 py-2 hover:bg-red-50 text-red-600 text-sm">
                  <LogOut size={14} /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className={`fixed md:static inset-y-0 left-0 w-64 bg-blue-800 text-gray-200 p-6 transform transition-transform duration-300 z-40
            ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}>
          <div className="mb-6">
            <p className="text-xs text-blue-300 mb-1">Welcome back</p>
            <p className="font-semibold text-white">{user?.name || "Admin"} 👋</p>
          </div>
          <nav className="flex flex-col space-y-1">
            {[
              { to: "/admin",           label: "Overview",            icon: <Activity size={18} />, exact: true },
              { to: "users",            label: "Manage Users",        icon: <Users size={18} /> },
              { to: "doctors",          label: "Manage Doctors",      icon: <Stethoscope size={18} /> },
              { to: "appointments",     label: "Manage Appointments", icon: <Calendar size={18} /> },
              { to: "settings",         label: "Settings",            icon: <Settings size={18} /> },
            ].map(({ to, label, icon, exact }) => (
              <Link key={to} to={to}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition text-sm ${
                  exact ? location.pathname === "/admin" : isActive(to.replace("/admin/",""))
                    ? "bg-blue-600 text-white font-medium"
                    : "hover:bg-blue-700 text-gray-300"
                }`}>
                {icon} {label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto pt-6 border-t border-blue-700 mt-8">
            <Link to="/" className="flex items-center gap-2 text-blue-300 hover:text-white text-sm transition">
              ← Back to website
            </Link>
          </div>
        </aside>

        {/* Overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 bg-black/40 z-30 md:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8 mt-14 md:mt-0 overflow-auto">
          {onDashboardRoot ? (
            <div>
              <div className="mb-8">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                  Welcome Back, {user?.name || "Admin"} 👋
                </h2>
                <p className="text-gray-500 mt-1 text-sm">Here's what's happening today.</p>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {dashboardStats.map((stat, i) => (
                  <div key={i} className={`p-6 rounded-xl shadow-md text-white flex items-center justify-between ${stat.color}`}>
                    <div>
                      <h3 className="text-sm font-semibold opacity-90">{stat.title}</h3>
                      <p className="text-3xl font-bold mt-1">{stat.value}</p>
                    </div>
                    <div className="opacity-80">{stat.icon}</div>
                  </div>
                ))}
              </div>

              {/* Quick links */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { to: "users",        label: "Manage Users",        icon: <Users size={20} />,       color: "border-blue-200 hover:bg-blue-50" },
                  { to: "appointments", label: "View Appointments",   icon: <Calendar size={20} />,    color: "border-purple-200 hover:bg-purple-50" },
                  { to: "doctors",      label: "Manage Doctors",      icon: <Stethoscope size={20} />, color: "border-green-200 hover:bg-green-50" },
                ].map(({ to, label, icon, color }) => (
                  <Link key={to} to={to}
                    className={`flex items-center gap-3 p-4 bg-white rounded-xl border ${color} shadow-sm transition text-gray-700 font-medium`}>
                    {icon} {label}
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-md p-6 h-full">
              <Outlet />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default AdminPanel;