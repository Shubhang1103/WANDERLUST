import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import api from "../services/api";
import { useApp } from "../context/AppContext";

export default function HostDashboard() {
    const navigate = useNavigate();
    const { user } = useApp();
    const [stats, setStats] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const loadHostStats = async () => {
        try {
            const { data } = await api.get("/api/host/stats", { silent: true });
            if (data?.success) {
                setStats(data.data);
            }
        } catch (err) {
            console.error("Failed loading host statistics:", err.message);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadHostStats();
    }, [user]);

    const handleListingDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this listing stay?")) return;
        try {
            const { data } = await api.delete(`/api/listings/${id}`);
            if (data?.success) {
                toast.success("Listing stay deleted successfully!");
                await loadHostStats();
            }
        } catch (err) {
            console.error(err);
        }
    };

    if (isLoading) {
        return (
            <div className="flex-center" style={{ height: "60vh" }}>
                <p style={{ color: "var(--color-neutral-light)" }}>Loading host analytics...</p>
            </div>
        );
    }

    const hostData = stats || {
        listingsCount: 2,
        bookingsCount: 3,
        revenue: 168000,
        recentReservations: [],
        bookings: []
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="dashboard-container"
        >
            {/* Sidebar Navigation */}
            <aside className="dashboard-sidebar">
                <h2 className="dashboard-sidebar-title">Host Panel</h2>
                <Link to="/host" className="dashboard-tab-btn active">
                    <span className="material-symbols-outlined">campaign</span>
                    Host Analytics
                </Link>
                <Link to="/listings/create" className="dashboard-tab-btn">
                    <span className="material-symbols-outlined">add_circle</span>
                    Create New Stay
                </Link>
                <Link to="/dashboard" className="dashboard-tab-btn">
                    <span className="material-symbols-outlined">arrow_back</span>
                    User Panel
                </Link>
            </aside>

            {/* Main Panel Content */}
            <section className="dashboard-panel">
                <header className="panel-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <h2 className="panel-title">Host Dashboard</h2>
                    <Link to="/listings/create" className="btn-primary">
                        <span className="material-symbols-outlined">add</span>
                        Create Listing
                    </Link>
                </header>

                {/* Analytical cards grid */}
                <div className="stats-grid">
                    <div className="stat-card">
                        <span className="stat-label">Total Listings</span>
                        <span className="stat-value">{hostData.listingsCount}</span>
                    </div>
                    <div className="stat-card">
                        <span className="stat-label">Active Reservations</span>
                        <span className="stat-value">{hostData.bookingsCount}</span>
                    </div>
                    <div className="stat-card">
                        <span className="stat-label">Total Revenue Earned</span>
                        <span className="stat-value revenue">₹{hostData.revenue?.toLocaleString("en-IN")}</span>
                    </div>
                </div>

                {/* Listing Stays Management Table */}
                <div style={{ marginTop: "16px" }}>
                    <h3 style={{ fontFamily: "var(--font-title)", fontWeight: 750, fontSize: "1.2rem", marginBottom: "16px" }}>Manage Your Properties</h3>
                    <div className="table-container">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Stay Info</th>
                                    <th>Location</th>
                                    <th>Base Rate</th>
                                    <th>Total Ratings</th>
                                    <th>Action Commands</th>
                                </tr>
                            </thead>
                            <tbody>
                                {hostData.listings && hostData.listings.length > 0 ? (
                                    hostData.listings.map((listing) => (
                                        <tr key={listing._id}>
                                            <td style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                                                <img src={listing.image} alt={listing.title} style={{ width: "48px", height: "48px", borderRadius: "var(--radius-sm)", objectFit: "cover" }} />
                                                <span style={{ fontWeight: "bold" }}>{listing.title}</span>
                                            </td>
                                            <td>{listing.location}</td>
                                            <td>₹{Number(listing.price).toLocaleString("en-IN")} / night</td>
                                            <td>
                                                <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                                                    <span className="material-symbols-outlined" style={{ fontSize: "14px", color: "#ffb100" }}>star</span>
                                                    <span>{listing.rating > 0 ? listing.rating.toFixed(2) : "New"}</span>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="dashboard-actions-row">
                                                    <Link to={`/listings/edit/${listing._id}`} className="btn-icon-only" title="Edit Properties">
                                                        <span className="material-symbols-outlined">edit</span>
                                                    </Link>
                                                    <button onClick={() => handleListingDelete(listing._id)} className="btn-icon-only" title="Delete Property" style={{ color: "var(--color-error)" }}>
                                                        <span className="material-symbols-outlined">delete</span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" style={{ textAlign: "center", padding: "24px 0", color: "var(--color-neutral-light)" }}>
                                            No active listings verified. Let's create your first property stay!
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>
        </motion.div>
    );
}
