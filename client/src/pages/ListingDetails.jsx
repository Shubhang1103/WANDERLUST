import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import toast from "react-hot-toast";
import api from "../services/api";
import { useApp } from "../context/AppContext";

export default function ListingDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, toggleWishlist, wishlist } = useApp();

    const [listing, setListing] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // Reservation inputs
    const [checkIn, setCheckIn] = useState("2026-06-12");
    const [checkOut, setCheckOut] = useState("2026-06-17");
    const [guests, setGuests] = useState(2);
    const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);

    // Reviews input state
    const [ratingInput, setRatingInput] = useState(5);
    const [commentInput, setCommentInput] = useState("");
    const [isSubmittingReview, setIsSubmittingReview] = useState(false);

    const loadListing = async () => {
        try {
            const { data } = await api.get(`/api/listings/${id}`, { silent: true });
            if (data?.success && data?.data) {
                setListing(data.data);
            }
        } catch (err) {
            console.error("Failed loading stay detail:", err.message);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        setIsLoading(true);
        loadListing();
    }, [id]);

    const calculateNights = () => {
        const start = new Date(checkIn);
        const end = new Date(checkOut);
        const diff = end.getTime() - start.getTime();
        if (diff <= 0) return 1;
        return Math.ceil(diff / (1000 * 3600 * 24));
    };

    const nights = calculateNights();
    const baseCost = listing ? listing.price * nights : 0;
    const serviceFee = listing ? Math.round(baseCost * 0.12) : 0;
    const totalCost = baseCost + serviceFee;

    const handleReserve = async (e) => {
        e.preventDefault();
        if (!user) {
            toast.error("Please login to create a reservation");
            navigate("/login");
            return;
        }

        setIsCheckingAvailability(true);
        try {
            // Call backend endpoint to verify overlapping bookings
            const { data } = await api.post("/api/bookings", {
                listingId: listing._id,
                checkIn,
                checkOut,
                guests
            });

            if (data?.success) {
                toast.success("Dates are available! Moving to checkout...", {
                    style: { borderRadius: "12px", background: "#1a1c1c", color: "#ffffff" }
                });
                // Navigate to Checkout Page passing stay details in state
                navigate("/checkout", {
                    state: {
                        listing,
                        checkIn,
                        checkOut,
                        guests,
                        totalPrice: totalCost,
                        nights
                    }
                });
            }
        } catch (err) {
            // Already handled by interceptor
            console.error(err);
        } finally {
            setIsCheckingAvailability(false);
        }
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        if (!user) {
            toast.error("Please login to add a review");
            navigate("/login");
            return;
        }

        if (!commentInput.trim()) {
            toast.error("Please enter a comment");
            return;
        }

        setIsSubmittingReview(true);
        try {
            const { data } = await api.post("/api/reviews", {
                listingId: listing._id,
                rating: ratingInput,
                comment: commentInput
            });

            if (data?.success) {
                toast.success("Review posted successfully!");
                setCommentInput("");
                setRatingInput(5);
                // Reload listing to show fresh reviews
                await loadListing();
            }
        } catch (err) {
            console.error(err);
        } finally {
            setIsSubmittingReview(false);
        }
    };

    const handleReviewDelete = async (reviewId) => {
        try {
            const { data } = await api.delete(`/api/reviews/${reviewId}`);
            if (data?.success) {
                toast.success("Review deleted successfully");
                await loadListing();
            }
        } catch (err) {
            console.error(err);
        }
    };

    if (isLoading) {
        return (
            <div className="flex-center" style={{ height: "60vh" }}>
                <p style={{ color: "var(--color-neutral-light)" }}>Fetching stay details...</p>
            </div>
        );
    }

    if (!listing) {
        return (
            <div className="details-main text-center">
                <h2>Stay Listing Not Found</h2>
                <Link to="/explore" className="text-primary font-bold">Go Back Exploring</Link>
            </div>
        );
    }

    const isWishlisted = wishlist.some(item => (item._id || item) === listing._id);

    return (
        <motion.main
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="details-main"
        >
            {/* Header info */}
            <section className="details-header">
                <h1 className="details-title">{listing.title}</h1>
                <div className="details-meta-bar">
                    <div className="details-meta-left">
                        <span className="material-symbols-outlined rating-star">star</span>
                        <span className="rating-score">{listing.rating || "New"}</span>
                        <span>•</span>
                        <span>{listing.reviews?.length || 0} reviews</span>
                        <span>•</span>
                        <span className="location-underlined">{listing.location}, {listing.country}</span>
                    </div>
                    <div style={{ display: "flex", gap: "16px" }}>
                        <button
                            onClick={() => toggleWishlist(listing._id)}
                            className="btn-secondary"
                            style={{ padding: "8px 16px", borderRadius: "var(--radius-sm)", borderColor: "var(--color-border)" }}
                        >
                            <span className="material-symbols-outlined" style={{ color: isWishlisted ? "var(--color-primary)" : "inherit", fontVariationSettings: isWishlisted ? "'FILL' 1" : "'FILL' 0", marginRight: "4px" }}>
                                favorite
                            </span>
                            {isWishlisted ? "Saved" : "Save"}
                        </button>
                    </div>
                </div>
            </section>

            {/* Gallery Image Grid */}
            <section className="details-gallery">
                <div className="gallery-item gallery-item-large">
                    <img src={listing.image} alt={listing.title} />
                </div>
                {listing.images && listing.images.length > 0 ? (
                    listing.images.slice(0, 4).map((img, idx) => (
                        <div key={idx} className="gallery-item">
                            <img src={img} alt={`Subview ${idx + 1}`} />
                        </div>
                    ))
                ) : (
                    <>
                        <div className="gallery-item"><img src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=900&q=80" alt="mock" /></div>
                        <div className="gallery-item"><img src="https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=900&q=80" alt="mock" /></div>
                        <div className="gallery-item"><img src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80" alt="mock" /></div>
                        <div className="gallery-item"><img src="https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=900&q=80" alt="mock" /></div>
                    </>
                )}
            </section>

            {/* Content Two-Column Layout */}
            <div className="details-body-grid">
                {/* Left Column Details */}
                <div className="details-content-left">
                    <div className="host-profile-block">
                        <div>
                            <h2 className="host-title">Entire home hosted by {listing.owner?.username || "Vikram"}</h2>
                            <p className="host-subtitle">4 guests • 2 bedrooms • 3 beds • 2 bathrooms</p>
                        </div>
                        <div className="host-avatar-wrapper">
                            <img
                                className="host-avatar"
                                src={listing.owner?.avatar || "https://lh3.googleusercontent.com/aida-public/AB6AXuCyr6fYiVJcn3hQwGvI-kIb2IO8LJQq2AHbKhu5RZxjrtQJ2mtM4Gfzi6QQPsJcX3NvHtFnYkGc7bWadWirOLbLehQHcYW9b0n7Y6BfbJwDZkJJn14L6bFBs6oSvBUFVMSQNhC3N7DD0WKjO2bMAVCHL99EoLYTLa4mEbJNfOJX9G1YF8SFTP9RVlVhQJX1ZXl41fegfsTfaKhkmuJ3muLXqb0EC_gM4La2g2FVZkHdZRZE1RMv2yzUVRo4QQ9I5EmcJ2uAuwNLow4"}
                                alt={listing.owner?.username}
                            />
                        </div>
                    </div>

                    {/* Stays description */}
                    <div className="stays-description-block">
                        <h3 className="description-title">About this stay</h3>
                        <p className="description-text">{listing.description}</p>
                    </div>

                    {/* Specifications highlights */}
                    <div className="highlights-list">
                        <div className="highlight-item">
                            <span className="material-symbols-outlined highlight-icon">workspace_premium</span>
                            <div>
                                <h4 className="highlight-label">Premium Experienced Host</h4>
                                <p className="highlight-desc">Exceptional stays rating records from recent check-ins.</p>
                            </div>
                        </div>
                        <div className="highlight-item">
                            <span className="material-symbols-outlined highlight-icon">location_on</span>
                            <div>
                                <h4 className="highlight-label">Peerless Location</h4>
                                <p className="highlight-desc">Highly popular vicinity scoring 100% in local access indices.</p>
                            </div>
                        </div>
                    </div>

                    {/* Amenities list */}
                    <div className="amenities-block">
                        <h3 className="amenities-title">What this place offers</h3>
                        <div className="amenities-grid">
                            {listing.amenities && listing.amenities.length > 0 ? (
                                listing.amenities.map((amenity, idx) => (
                                    <div key={idx} className="amenity-item">
                                        <span className="material-symbols-outlined amenity-icon">check_circle</span>
                                        <span>{amenity}</span>
                                    </div>
                                ))
                            ) : (
                                <>
                                    <div className="amenity-item"><span className="material-symbols-outlined amenity-icon">pool</span><span>Private Pool</span></div>
                                    <div className="amenity-item"><span className="material-symbols-outlined amenity-icon">terrain</span><span>Scenic Views</span></div>
                                    <div className="amenity-item"><span className="material-symbols-outlined amenity-icon">wifi</span><span>High-Speed Wi-Fi</span></div>
                                    <div className="amenity-item"><span className="material-symbols-outlined amenity-icon">ac_unit</span><span>Air conditioning</span></div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Interactive Leaflet Map for listing location */}
                    <div className="amenities-block" style={{ borderTop: "1px solid var(--color-border-light)", paddingTop: "32px" }}>
                        <h3 className="amenities-title">Where you'll be</h3>
                        <div style={{ height: "300px", borderRadius: "var(--radius-lg)", overflow: "hidden", border: "1px solid var(--color-border)" }}>
                            <MapContainer
                                center={[listing.coordinates?.lat || 20.5937, listing.coordinates?.lng || 78.9629]}
                                zoom={12}
                                style={{ height: "100%", width: "100%" }}
                            >
                                <TileLayer
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                />
                                <Marker position={[listing.coordinates?.lat || 20.5937, listing.coordinates?.lng || 78.9629]}>
                                    <Popup>{listing.title}</Popup>
                                </Marker>
                            </MapContainer>
                        </div>
                    </div>

                    {/* Reviews comment system */}
                    <div style={{ borderTop: "1px solid var(--color-border-light)", paddingTop: "32px", marginTop: "32px" }}>
                        <h3 className="amenities-title">Reviews ({listing.reviews?.length || 0})</h3>
                        
                        {/* Post Review Form */}
                        {user ? (
                            <form onSubmit={handleReviewSubmit} style={{ marginBottom: "40px", backgroundColor: "var(--color-surface-low)", padding: "24px", borderRadius: "var(--radius-lg)", border: "1px solid var(--color-border-light)" }}>
                                <h4 style={{ fontFamily: "var(--font-title)", fontWeight: 700, fontSize: "0.98rem", marginBottom: "16px" }}>Leave a Star Rating</h4>
                                <div style={{ display: "flex", gap: "8px", marginBottom: "16px", alignItems: "center" }}>
                                    <span style={{ fontSize: "0.9rem", fontWeight: "bold" }}>Rating:</span>
                                    {[1, 2, 3, 4, 5].map((num) => (
                                        <button
                                            type="button"
                                            key={num}
                                            onClick={() => setRatingInput(num)}
                                            style={{ color: num <= ratingInput ? "#ffb100" : "var(--color-neutral-light)" }}
                                        >
                                            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                                        </button>
                                    ))}
                                </div>
                                <textarea
                                    className="form-input"
                                    placeholder="Share your stay experience..."
                                    rows="3"
                                    value={commentInput}
                                    onChange={(e) => setCommentInput(e.target.value)}
                                    style={{ resize: "none", marginBottom: "16px", borderRadius: "var(--radius-sm)" }}
                                ></textarea>
                                <button type="submit" disabled={isSubmittingReview} className="btn-primary" style={{ padding: "10px 20px" }}>
                                    {isSubmittingReview ? "Submitting..." : "Post Review"}
                                </button>
                            </form>
                        ) : (
                            <p style={{ color: "var(--color-neutral-light)", marginBottom: "32px" }}>
                                Please <Link to="/login" className="text-primary font-bold">login</Link> to leave a star rating review.
                            </p>
                        )}

                        {/* Reviews list */}
                        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "20px" }}>
                            {listing.reviews && listing.reviews.length > 0 ? (
                                listing.reviews.map((rev) => (
                                    <div
                                        key={rev._id}
                                        style={{
                                            borderBottom: "1px solid var(--color-border-light)",
                                            paddingBottom: "16px",
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "start"
                                        }}
                                    >
                                        <div style={{ display: "flex", gap: "12px", alignItems: "start" }}>
                                            <img
                                                src={rev.user?.avatar || "https://lh3.googleusercontent.com/aida-public/AB6AXuCyr6fYiVJcn3hQwGvI-kIb2IO8LJQq2AHbKhu5RZxjrtQJ2mtM4Gfzi6QQPsJcX3NvHtFnYkGc7bWadWirOLbLehQHcYW9b0n7Y6BfbJwDZkJJn14L6bFBs6oSvBUFVMSQNhC3N7DD0WKjO2bMAVCHL99EoLYTLa4mEbJNfOJX9G1YF8SFTP9RVlVhQJX1ZXl41fegfsTfaKhkmuJ3muLXqb0EC_gM4La2g2FVZkHdZRZE1RMv2yzUVRo4QQ9I5EmcJ2uAuwNLow4"}
                                                alt={rev.user?.username}
                                                style={{ width: "40px", height: "40px", borderRadius: "50%", objectFit: "cover" }}
                                            />
                                            <div>
                                                <h5 style={{ fontFamily: "var(--font-title)", fontWeight: 700, fontSize: "0.9rem" }}>{rev.user?.username}</h5>
                                                <div style={{ display: "flex", gap: "2px", margin: "4px 0" }}>
                                                    {Array.from({ length: rev.rating }).map((_, i) => (
                                                        <span key={i} className="material-symbols-outlined" style={{ fontSize: "12px", color: "#ffb100", fontVariationSettings: "'FILL' 1" }}>star</span>
                                                    ))}
                                                </div>
                                                <p style={{ fontSize: "0.88rem", color: "var(--color-neutral-medium)" }}>{rev.comment}</p>
                                            </div>
                                        </div>
                                        {user && (user.id === rev.user?._id || user.role === "admin") && (
                                            <button
                                                onClick={() => handleReviewDelete(rev._id)}
                                                className="btn-icon-only"
                                                style={{ border: "none", color: "var(--color-error)" }}
                                            >
                                                <span className="material-symbols-outlined">delete</span>
                                            </button>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <p style={{ color: "var(--color-neutral-light)" }}>No reviews posted yet. Be the first!</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column Sticky Reservation Card */}
                <div className="booking-sticky-card">
                    <div className="booking-card-header">
                        <div className="booking-price-line">
                            ₹{Number(listing.price).toLocaleString("en-IN")}
                            <span>/ night</span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "0.85rem", fontWeight: "bold" }}>
                            <span className="material-symbols-outlined" style={{ color: "#ffb100", fontSize: "0.95rem" }}>star</span>
                            <span>{listing.rating || "New"}</span>
                        </div>
                    </div>

                    <form onSubmit={handleReserve} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                        <div className="booking-form-box">
                            <div className="booking-form-grid">
                                <div className="booking-form-cell">
                                    <div className="booking-cell-label">Check-in</div>
                                    <input
                                        type="date"
                                        className="booking-cell-input"
                                        value={checkIn}
                                        onChange={(e) => setCheckIn(e.target.value)}
                                    />
                                </div>
                                <div className="booking-form-cell">
                                    <div className="booking-cell-label">Check-out</div>
                                    <input
                                        type="date"
                                        className="booking-cell-input"
                                        value={checkOut}
                                        onChange={(e) => setCheckOut(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="booking-form-full text-left">
                                <div className="booking-cell-label">Guests</div>
                                <select
                                    value={guests}
                                    onChange={(e) => setGuests(Number(e.target.value))}
                                    className="booking-cell-input focus:outline-none"
                                >
                                    <option value={1}>1 guest</option>
                                    <option value={2}>2 guests</option>
                                    <option value={3}>3 guests</option>
                                    <option value={4}>4 guests</option>
                                </select>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isCheckingAvailability}
                            className="booking-reserve-btn"
                        >
                            {isCheckingAvailability ? "Verifying dates..." : "Reserve Stay"}
                        </button>
                    </form>

                    <p style={{ textAlign: "center", fontSize: "0.78rem", color: "var(--color-neutral-light)", margin: 0 }}>
                        Double booking checks implemented natively
                    </p>

                    <div className="booking-summary-totals">
                        <div className="booking-summary-row">
                            <span style={{ textDecoration: "underline" }}>₹{Number(listing.price).toLocaleString("en-IN")} x {nights} nights</span>
                            <span>₹{baseCost.toLocaleString("en-IN")}</span>
                        </div>
                        <div className="booking-summary-row">
                            <span style={{ textDecoration: "underline" }}>Wanderlust service fee (12%)</span>
                            <span>₹{serviceFee.toLocaleString("en-IN")}</span>
                        </div>
                        <div className="booking-summary-row total-line">
                            <span>Total cost before taxes</span>
                            <span>₹{totalCost.toLocaleString("en-IN")}</span>
                        </div>
                    </div>
                </div>
            </div>
        </motion.main>
    );
}
