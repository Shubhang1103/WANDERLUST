import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useApp } from "../context/AppContext";
import ListingCard from "../components/ListingCard";

export default function Wishlist() {
    const navigate = useNavigate();
    const { wishlist } = useApp();

    return (
        <motion.main
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="home-main container"
            style={{ textAlign: "left", minHeight: "70vh" }}
        >
            <header className="section-header" style={{ marginBottom: "40px" }}>
                <div>
                    <span style={{ color: "var(--color-primary)", fontWeight: "bold", fontSize: "0.78rem", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                        Saved Stays
                    </span>
                    <h2>Your Saved Favorites ({wishlist.length})</h2>
                </div>
            </header>

            {wishlist.length > 0 ? (
                <div className="card-grid">
                    {wishlist.map((stay) => (
                        <ListingCard key={stay._id} listing={stay} />
                    ))}
                </div>
            ) : (
                <div style={{ textAlign: "center", padding: "80px 24px", border: "2px dashed var(--color-border-light)", borderRadius: "var(--radius-xl)" }}>
                    <span className="material-symbols-outlined" style={{ fontSize: "3.5rem", color: "var(--color-neutral-light)" }}>favorite_border</span>
                    <h3 style={{ margin: "16px 0 8px" }}>Your wishlist is empty</h3>
                    <p style={{ color: "var(--color-neutral-light)", marginBottom: "24px" }}>Explore Wanderluststays across India and tap the heart icon to save listings.</p>
                    <button onClick={() => navigate("/explore")} className="btn-primary">
                        Find Stays Now
                    </button>
                </div>
            )}
        </motion.main>
    );
}
