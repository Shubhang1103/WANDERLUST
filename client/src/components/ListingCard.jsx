import React from "react";
import { useNavigate } from "react-router-dom";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useApp } from "../context/AppContext";

/**
 * ListingCard - High-Fidelity 3D Tactile Card Component
 * 
 * Engineering Animation Principles:
 * 1. 3D Card Hover Tilt: Captures bounding client rect on pointer move. Normalizes relative coordinates [X, Y]
 *    from center [-0.5, 0.5] and maps them to dynamic 3D rotations (rotateX, rotateY) using useTransform.
 * 2. Spring Physics: useSpring interpolates rotation offsets on mouse move and dampens them perfectly back to 0 on mouse leave.
 * 3. Tactile Zoom: Image zooms smoothly using Framer Motion animate parameters while respecting parent boundaries.
 * 4. Elastic Heart Pop: Elastic heart toggle pop on wishlist activation (whileTap scale spring).
 */
export default function ListingCard({ listing }) {
    const navigate = useNavigate();
    const { wishlist, toggleWishlist } = useApp();

    const isWishlisted = wishlist.some(item => (item._id || item) === listing._id);

    // 3D Tilt Motion Values
    const x = useMotionValue(0);
    const y = useMotionValue(0);

    // Map normalized mouse vectors to 3D rotation angles (up to 12 degrees tilt)
    const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [12, -12]), { damping: 25, stiffness: 220 });
    const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-12, 12]), { damping: 25, stiffness: 220 });

    const handleMouseMove = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        const mouseX = e.clientX - rect.left - width / 2;
        const mouseY = e.clientY - rect.top - height / 2;
        x.set(mouseX / width);
        y.set(mouseY / height);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    const handleCardClick = () => {
        navigate(`/listing/${listing._id}`);
    };

    return (
        <motion.div
            className="listing-card clickable"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onClick={handleCardClick}
            style={{
                perspective: 1000,
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
                willChange: "transform",
                cursor: "pointer",
                textAlign: "left"
            }}
            whileHover={{ y: -4 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
        >
            <div 
                className="card-img-wrapper"
                style={{
                    transform: "translateZ(20px)", // Elevate image on 3D layer
                    transformStyle: "preserve-3d"
                }}
            >
                <motion.img
                    src={listing.image || "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=600"}
                    alt={listing.title}
                    className="card-img"
                    whileHover={{ scale: 1.08 }}
                    transition={{ type: "spring", stiffness: 180, damping: 20 }}
                    onError={(e) => {
                        e.target.src = "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=600";
                    }}
                />

                {/* Animated Wishlist Elastic Heart */}
                <motion.button
                    onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(listing._id);
                    }}
                    className={`card-fav-btn ${isWishlisted ? "active" : ""}`}
                    whileHover={{ scale: 1.15 }}
                    whileTap={{ scale: 0.85, rotate: isWishlisted ? -10 : 10 }}
                    transition={{ type: "spring", stiffness: 400, damping: 15 }}
                    style={{
                        transform: "translateZ(40px)", // Lift heart further into foreground
                        zIndex: 10
                    }}
                >
                    <span 
                        className="material-symbols-outlined"
                        style={{ 
                            fontVariationSettings: isWishlisted ? "'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24" : "'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24",
                            color: isWishlisted ? "var(--color-primary)" : "var(--color-neutral-medium)",
                            transition: "color 0.2s ease"
                        }}
                    >
                        favorite
                    </span>
                </motion.button>
            </div>

            {/* Title / Pricing details section with 3D depth elevation */}
            <div 
                className="card-details"
                style={{
                    transform: "translateZ(10px)"
                }}
            >
                <div className="card-info">
                    <h3 className="card-title text-truncate" style={{ maxWidth: "190px" }}>{listing.title}</h3>
                    <p className="card-location">{listing.location}</p>
                    <p className="card-price">
                        ₹{Number(listing.price).toLocaleString("en-IN")} <span>night</span>
                    </p>
                </div>
                <div className="card-rating">
                    <span className="material-symbols-outlined rating-star" style={{ color: "#ffb100" }}>star</span>
                    <span>{listing.rating > 0 ? listing.rating.toFixed(2) : "New"}</span>
                </div>
            </div>
        </motion.div>
    );
}
