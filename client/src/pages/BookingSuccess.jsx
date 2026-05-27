import React from "react";
import { useLocation, Link } from "react-router-dom";
import { motion } from "framer-motion";

export default function BookingSuccess() {
    const location = useLocation();
    
    const invoiceData = location.state || {
        booking: { _id: "WNDR-99831-MOCK" },
        listing: { title: "Royal Mughal Heritage Haveli", location: "Jaipur" },
        nights: 5,
        totalPrice: 100800,
        checkIn: "2026-06-12",
        checkOut: "2026-06-17"
    };

    const mockTransactionId = `ch_stripe_${Math.random().toString(36).substring(2, 11).toUpperCase()}`;

    return (
        <motion.main
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ opacity: 0 }}
            className="details-main"
            style={{ minHeight: "75vh", display: "flex", alignItems: "center", justifyContent: "center" }}
        >
            <div
                style={{
                    maxWidth: "520px",
                    width: "100%",
                    backgroundColor: "var(--color-surface)",
                    border: "1px solid var(--color-border-light)",
                    borderRadius: "var(--radius-xl)",
                    padding: "40px",
                    boxShadow: "var(--shadow-lg)",
                    textAlign: "center"
                }}
            >
                <span className="material-symbols-outlined" style={{ fontSize: "4.5rem", color: "var(--color-success)", marginBottom: "16px" }}>
                    task_alt
                </span>
                
                <h1 style={{ fontFamily: "var(--font-title)", fontWeight: 800, fontSize: "1.8rem", marginBottom: "8px", color: "var(--color-neutral-dark)" }}>
                    Booking Confirmed!
                </h1>
                <p style={{ color: "var(--color-neutral-light)", fontSize: "0.92rem", marginBottom: "32px" }}>
                    Pack your bags! Your reservation at **{invoiceData.listing.title}** has been processed successfully.
                </p>

                {/* Invoice Breakdown */}
                <div style={{ backgroundColor: "var(--color-surface-low)", borderRadius: "var(--radius-lg)", padding: "24px", textAlign: "left", marginBottom: "32px", display: "flex", flexColumn: "row", flexDirection: "column", gap: "12px", border: "1px solid var(--color-border-light)" }}>
                    <h3 style={{ fontFamily: "var(--font-title)", fontWeight: "bold", fontSize: "0.95rem", borderBottom: "1px solid var(--color-border)", paddingBottom: "8px" }}>
                        Payment Receipt & Invoice
                    </h3>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                        <span>Transaction ID</span>
                        <span style={{ fontFamily: "monospace", fontWeight: "bold" }}>{mockTransactionId}</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                        <span>Stay Duration</span>
                        <span style={{ fontWeight: "bold" }}>{invoiceData.nights} nights ({invoiceData.checkIn} to {invoiceData.checkOut})</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                        <span>Amount Paid (Stripe)</span>
                        <span style={{ fontWeight: "bold", color: "var(--color-success)" }}>₹{invoiceData.totalPrice.toLocaleString("en-IN")}</span>
                    </div>
                </div>

                <div style={{ display: "flex", gap: "16px", justifyContent: "center" }}>
                    <Link to="/dashboard" className="btn-primary">
                        View Dashboard Bookings
                    </Link>
                    <Link to="/explore" className="btn-secondary" style={{ border: "none" }}>
                        Explore More Stays
                    </Link>
                </div>
            </div>
        </motion.main>
    );
}
