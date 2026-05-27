import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import api from "../services/api";
import { useApp } from "../context/AppContext";

export default function AdminDashboard() {
    const navigate = useNavigate();
    const { user } = useApp();
    
    const [stats, setStats] = useState(null);
    const [usersList, setUsersList] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeSection, setActiveSection] = useState("analytics"); // analytics, users, bookings

    const loadAdminStats = async () => {
        try {
            const statsRes = await api.get("/api/admin/stats", { silent: true });
            if (statsRes.data?.success) {
                setStats(statsRes.data.data);
            }
        } catch (err) {
            console.error("Failed to load admin stats:", err.message);
        }
    };

    const loadUsersList = async () => {
        try {
            const usersRes = await api.get("/api/admin/users", { silent: true });
            if (usersRes.data?.success) {
                setUsersList(usersRes.data.data || []);
            }
        } catch (err) {
            console.error("Failed to load users:", err.message);
        }
    };

    const fetchAllData = async () => {
        setIsLoading(true);
        await Promise.all([loadAdminStats(), loadUsersList()]);
        setIsLoading(false);
    };

    useEffect(() => {
        if (user && user.role === "admin") {
            fetchAllData();
        }
    }, [user]);

    const handleRoleChange = async (userId, currentRole, newRole) => {
        if (userId === user.id || userId === user._id) {
            toast.error("You cannot change your own admin role.");
            return;
        }
        if (!window.confirm(`Are you sure you want to change user role from ${currentRole} to ${newRole}?`)) {
            return;
        }

        try {
            const { data } = await api.put(`/api/admin/users/${userId}/role`, { role: newRole });
            if (data?.success) {
                toast.success(`User role updated to ${newRole}!`);
                await loadUsersList();
                await loadAdminStats();
            }
        } catch (err) {
            console.error("Failed changing role:", err.message);
        }
    };

    if (!user || user.role !== "admin") {
        return (
            <div className="flex-center" style={{ height: "60vh", flexDirection: "column", gap: "16px" }}>
                <p style={{ color: "var(--color-neutral-light)" }}>Access denied. Administrative role required.</p>
                <Link to="/" className="btn-primary">Back to Home</Link>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="flex-center" style={{ height: "60vh" }}>
                <p style={{ color: "var(--color-neutral-light)" }}>Loading administrator platform...</p>
            </div>
        );
    }

    const adminStats = stats || {
        totalUsers: 0,
        totalListings: 0,
        totalBookings: 0,
        revenue: 0,
        recentBookings: []
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="dashboard-container"
        >
            {/* Sidebar Navigation */}
            <aside className="dashboard-sidebar">
                <h2 className="dashboard-sidebar-title">Admin Console</h2>
                <button
                    onClick={() => setActiveSection("analytics")}
                    className={`dashboard-tab-btn ${activeSection === "analytics" ? "active" : ""}`}
                >
                    <span className="material-symbols-outlined">analytics</span>
                    Analytics & Stats
                </button>
                <button
                    onClick={() => setActiveSection("users")}
                    className={`dashboard-tab-btn ${activeSection === "users" ? "active" : ""}`}
                >
                    <span className="material-symbols-outlined">group</span>
                    Manage Users ({usersList.length})
                </button>
                <button
                    onClick={() => setActiveSection("bookings")}
                    className={`dashboard-tab-btn ${activeSection === "bookings" ? "active" : ""}`}
                >
                    <span className="material-symbols-outlined">receipt_long</span>
                    Recent Bookings
                </button>
                <Link to="/dashboard" className="dashboard-tab-btn">
                    <span className="material-symbols-outlined">arrow_back</span>
                    User Panel
                </Link>
            </aside>

            {/* Main Panel Content */}
            <section className="dashboard-panel">
                {activeSection === "analytics" && (
                    <>
                        <header className="panel-header">
                            <h2 className="panel-title">System Overview</h2>
                        </header>

                        {/* Analytic Cards Grid */}
                        <div className="stats-grid">
                            <div className="stat-card">
                                <span className="stat-label">Total Users</span>
                                <span className="stat-value">{adminStats.totalUsers}</span>
                            </div>
                            <div className="stat-card">
                                <span className="stat-label">Listed Stays</span>
                                <span className="stat-value">{adminStats.totalListings}</span>
                            </div>
                            <div className="stat-card">
                                <span className="stat-label">Total Reservations</span>
                                <span className="stat-value">{adminStats.totalBookings}</span>
                            </div>
                            <div className="stat-card">
                                <span className="stat-label">Gross Revenue</span>
                                <span className="stat-value revenue">₹{adminStats.revenue?.toLocaleString("en-IN")}</span>
                            </div>
                        </div>

                        {/* Recent Bookings table mini */}
                        <div style={{ marginTop: "12px" }}>
                            <h3 style={{ fontFamily: "var(--font-title)", fontWeight: 750, fontSize: "1.2rem", marginBottom: "16px" }}>Recent Activity Log</h3>
                            <div className="table-container">
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th>Explorer Name</th>
                                            <th>Stay Destination</th>
                                            <th>Date Booked</th>
                                            <th>Paid Price</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {adminStats.recentBookings && adminStats.recentBookings.length > 0 ? (
                                            adminStats.recentBookings.map((b) => (
                                                <tr key={b._id}>
                                                    <td style={{ fontWeight: "600" }}>{b.user?.username || "Unknown"}</td>
                                                    <td>{b.listing?.title || "Stay"} ({b.listing?.location})</td>
                                                    <td>{new Date(b.createdAt).toLocaleDateString("en-IN")}</td>
                                                    <td style={{ color: "var(--color-success)", fontWeight: "bold" }}>₹{b.totalPrice?.toLocaleString("en-IN")}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="4" style={{ textAlign: "center", padding: "16px", color: "var(--color-neutral-light)" }}>No bookings logged.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}

                {activeSection === "users" && (
                    <>
                        <header className="panel-header">
                            <h2 className="panel-title">User Accounts Control</h2>
                        </header>

                        <div className="table-container">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>User Avatar</th>
                                        <th>Email Address</th>
                                        <th>Date Joined</th>
                                        <th>Access Role</th>
                                        <th>Role Modification</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {usersList.map((u) => (
                                        <tr key={u._id}>
                                            <td style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                                <img
                                                    src={u.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=48&h=48"}
                                                    alt={u.username}
                                                    style={{ width: "36px", height: "36px", borderRadius: "50%", objectFit: "cover" }}
                                                />
                                                <span style={{ fontWeight: "600" }}>{u.username}</span>
                                            </td>
                                            <td>{u.email}</td>
                                            <td>{new Date(u.createdAt).toLocaleDateString("en-IN")}</td>
                                            <td>
                                                <span className={`role-badge ${u.role}`}>{u.role}</span>
                                            </td>
                                            <td>
                                                {u._id !== user.id && u._id !== user._id ? (
                                                    <select
                                                        value={u.role}
                                                        onChange={(e) => handleRoleChange(u._id, u.role, e.target.value)}
                                                        style={{
                                                            padding: "6px 12px",
                                                            borderRadius: "var(--radius-sm)",
                                                            border: "1px solid var(--color-border)",
                                                            fontSize: "0.82rem",
                                                            fontWeight: "600",
                                                            backgroundColor: "var(--color-surface)",
                                                            color: "var(--color-neutral-dark)",
                                                            cursor: "pointer"
                                                        }}
                                                    >
                                                        <option value="user">Explorer</option>
                                                        <option value="host">Host</option>
                                                        <option value="admin">Admin</option>
                                                    </select>
                                                ) : (
                                                    <span style={{ fontSize: "0.8rem", color: "var(--color-neutral-light)", fontStyle: "italic" }}>Active Operator</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                {activeSection === "bookings" && (
                    <>
                        <header className="panel-header">
                            <h2 className="panel-title">All Reservations History</h2>
                        </header>
                        <div className="table-container">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Booking ID</th>
                                        <th>Explorer Name</th>
                                        <th>Stay Title</th>
                                        <th>Rate Interval</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {adminStats.recentBookings && adminStats.recentBookings.length > 0 ? (
                                        adminStats.recentBookings.map((b) => (
                                            <tr key={b._id}>
                                                <td style={{ fontFamily: "monospace", fontSize: "0.78rem" }}>{b._id}</td>
                                                <td>{b.user?.username || "Guest User"}</td>
                                                <td>{b.listing?.title || "Property Stays"}</td>
                                                <td>
                                                    {new Date(b.checkIn).toLocaleDateString("en-IN")} to {new Date(b.checkOut).toLocaleDateString("en-IN")}
                                                </td>
                                                <td style={{ fontWeight: "700" }}>₹{b.totalPrice?.toLocaleString("en-IN")}</td>
                                                <td>
                                                    <span
                                                        className="role-badge"
                                                        style={{
                                                            backgroundColor: b.status === "cancelled" ? "#fadbd8" : "#d4efdf",
                                                            color: b.status === "cancelled" ? "#78281f" : "#145a32"
                                                        }}
                                                    >
                                                        {b.status || "confirmed"}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="6" style={{ textAlign: "center", padding: "16px", color: "var(--color-neutral-light)" }}>No bookings found.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </section>
        </motion.div>
    );
}
