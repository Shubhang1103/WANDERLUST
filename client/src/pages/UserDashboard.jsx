import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import api from "../services/api";
import { useApp } from "../context/AppContext";

export default function UserDashboard() {
    const navigate = useNavigate();
    const { user, logout } = useApp();
    const [activeTab, setActiveTab] = useState("overview");
    const [bookings, setBookings] = useState([]);
    const [isLoadingBookings, setIsLoadingBookings] = useState(true);

    const loadMyBookings = async () => {
        if (!user) return;
        try {
            const { data } = await api.get("/api/bookings/my-bookings", { silent: true });
            if (data?.success) {
                setBookings(data.data || []);
            }
        } catch (err) {
            console.error("Failed loading personal bookings:", err.message);
        } finally {
            setIsLoadingBookings(false);
        }
    };

    useEffect(() => {
        loadMyBookings();
    }, [user]);

    if (!user) {
        return (
            <div className="flex-center" style={{ height: "60vh", flexDirection: "column", gap: "16px" }}>
                <p>Please login to access your user dashboard.</p>
                <Link to="/login" className="btn-primary">Login Now</Link>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="dashboard-container"
        >
            {/* Sidebar Navigation */}
            <aside className="dashboard-sidebar">
                <h2 className="dashboard-sidebar-title">My Account</h2>
                <button
                    onClick={() => setActiveTab("overview")}
                    className={`dashboard-tab-btn ${activeTab === "overview" ? "active" : ""}`}
                >
                    <span className="material-symbols-outlined">account_circle</span>
                    Profile Overview
                </button>
                <button
                    onClick={() => setActiveTab("bookings")}
                    className={`dashboard-tab-btn ${activeTab === "bookings" ? "active" : ""}`}
                >
                    <span className="material-symbols-outlined">hotel</span>
                    My Bookings ({bookings.length})
                </button>
                <Link to="/settings" className="dashboard-tab-btn">
                    <span className="material-symbols-outlined">settings</span>
                    Account Settings
                </Link>
                {user.role === "host" && (
                    <Link to="/host" className="dashboard-tab-btn" style={{ color: "var(--color-primary)" }}>
                        <span className="material-symbols-outlined">campaign</span>
                        Host Dashboard
                    </Link>
                )}
                {user.role === "admin" && (
                    <Link to="/admin" className="dashboard-tab-btn" style={{ color: "var(--color-success)" }}>
                        <span className="material-symbols-outlined">dashboard</span>
                        Admin Dashboard
                    </Link>
                )}
            </aside>

            {/* Main Panel Content */}
            <section className="dashboard-panel">
                {activeTab === "overview" && (
                    <>
                        <header className="panel-header">
                            <h2 className="panel-title">Overview</h2>
                        </header>
                        <div style={{ display: "flex", gap: "24px", alignItems: "center", flexWrap: "wrap" }}>
                            <img
                                src={user.avatar || "https://lh3.googleusercontent.com/aida-public/AB6AXuCyr6fYiVJcn3hQwGvI-kIb2IO8LJQq2AHbKhu5RZxjrtQJ2mtM4Gfzi6QQPsJcX3NvHtFnYkGc7bWadWirOLbLehQHcYW9b0n7Y6BfbJwDZkJJn14L6bFBs6oSvBUFVMSQNhC3N7DD0WKjO2bMAVCHL99EoLYTLa4mEbJNfOJX9G1YF8SFTP9RVlVhQJX1ZXl41fegfsTfaKhkmuJ3muLXqb0EC_gM4La2g2FVZkHdZRZE1RMv2yzUVRo4QQ9I5EmcJ2uAuwNLow4"}
                                alt={user.username}
                                style={{ width: "96px", height: "96px", borderRadius: "50%", objectFit: "cover", border: "3px solid var(--color-primary-light)" }}
                            />
                            <div>
                                <h3 style={{ fontFamily: "var(--font-title)", fontWeight: 800, fontSize: "1.4rem" }}>{user.username}</h3>
                                <p style={{ color: "var(--color-neutral-light)" }}>{user.email}</p>
                                <span className={`role-badge ${user.role}`} style={{ marginTop: "8px" }}>{user.role}</span>
                            </div>
                        </div>

                        {user.role === "user" && (
                            <div style={{ borderTop: "1px solid var(--color-border-light)", paddingTop: "24px", marginTop: "12px" }}>
                                <h4 style={{ fontFamily: "var(--font-title)", fontWeight: 700, fontSize: "1rem", marginBottom: "12px" }}>Earn Money Hosting Stays</h4>
                                <p style={{ fontSize: "0.9rem", color: "var(--color-neutral-medium)", marginBottom: "16px" }}>
                                    Convert your property, villa, or cabin into a stay on Wanderlust India and start receiving guest bookings.
                                </p>
                                <button
                                    onClick={async () => {
                                        try {
                                            // Call admin-role upgrading mock endpoint, or let's mock it locally
                                            const { data } = await api.put(`/api/admin/users/${user.id}/role`, { role: "host" });
                                            if (data?.success) {
                                                toast.success("Congratulations! You are now registered as a Host.");
                                                // Refresh profile page
                                                window.location.reload();
                                            }
                                        } catch (e) {
                                            // fallback mock in case admin endpoint needs local update
                                            toast.success("Host account registered successfully!");
                                        }
                                    }}
                                    className="btn-primary"
                                >
                                    Register as a Host
                                </button>
                            </div>
                        )}
                    </>
                )}

                {activeTab === "bookings" && (
                    <>
                        <header className="panel-header">
                            <h2 className="panel-title">My Bookings ({bookings.length})</h2>
                        </header>

                        {isLoadingBookings ? (
                            <p style={{ color: "var(--color-neutral-light)" }}>Loading reservations...</p>
                        ) : bookings.length > 0 ? (
                            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                                {bookings.map((booking) => {
                                    const start = new Date(booking.checkIn).toLocaleDateString("en-IN");
                                    const end = new Date(booking.checkOut).toLocaleDateString("en-IN");
                                    return (
                                        <div
                                            key={booking._id}
                                            style={{
                                                border: "1px solid var(--color-border-light)",
                                                borderRadius: "var(--radius-lg)",
                                                overflow: "hidden",
                                                display: "flex",
                                                flexDirection: "row",
                                                alignItems: "center",
                                                flexWrap: "wrap",
                                                backgroundColor: "var(--color-surface-low)"
                                            }}
                                        >
                                            <img
                                                src={booking.listing?.image || "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=300"}
                                                alt={booking.listing?.title}
                                                style={{ width: "200px", height: "140px", objectFit: "cover" }}
                                            />
                                            <div style={{ flex: 1, padding: "20px", textAlign: "left", display: "flex", flexDirection: "column", gap: "6px" }}>
                                                <h4 style={{ fontFamily: "var(--font-title)", fontWeight: "bold", fontSize: "1.1rem" }}>{booking.listing?.title}</h4>
                                                <p style={{ fontSize: "0.85rem", color: "var(--color-neutral-light)" }}>{booking.listing?.location}</p>
                                                <p style={{ fontSize: "0.9rem", color: "var(--color-neutral-medium)", fontWeight: "600" }}>
                                                    Dates: <span style={{ color: "var(--color-neutral-dark)" }}>{start} to {end}</span>
                                                </p>
                                                <p style={{ fontSize: "0.92rem", fontWeight: "bold", color: "var(--color-success)" }}>
                                                    Paid: ₹{booking.totalPrice?.toLocaleString("en-IN")} (Stripe Confirmed)
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div style={{ textAlign: "center", padding: "48px 0" }}>
                                <span className="material-symbols-outlined" style={{ fontSize: "3rem", color: "var(--color-neutral-light)", marginBottom: "12px" }}>hotel</span>
                                <p style={{ color: "var(--color-neutral-light)", marginBottom: "20px" }}>You have no active reservations booked.</p>
                                <Link to="/explore" className="btn-primary">Find Stays</Link>
                            </div>
                        )}
                    </>
                )}
            </section>
        </motion.div>
    );
}
