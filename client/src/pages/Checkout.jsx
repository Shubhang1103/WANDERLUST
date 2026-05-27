import React, { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import api from "../services/api";

export default function Checkout() {
    const location = useLocation();
    const navigate = useNavigate();
    const { register, handleSubmit, formState: { errors } } = useForm();
    const [isProcessing, setIsProcessing] = useState(false);

    // Load state parameters passed from ListingDetails page
    const checkoutData = location.state || {
        listing: {
            title: "Royal Mughal Heritage Haveli",
            location: "Jaipur",
            country: "Rajasthan",
            price: 18000,
            image: "https://lh3.googleusercontent.com/aida-public/AB6AXuADHwBcHBhEneJQ1rzHVcP4QiHZcJZq1WZcbaBkOzXb3QzojhjWwz2ZD_T2ER5W58M_ffgjP6MRpGsU5eOBgd3g77RulKdYqz49lCtR5cL7DgiqBef9KABxA2eENT-Jg0e6L7Zp4NgGoTB73GhdiozdOfbCIfWGxwoxnxHcYyPM0gqedDvWBUH9XR4vPdejQ-PdDe9mJEa07YDCeoHFn2QZk3b-onES5vYDIn1JRN5wzN_HpVKZ6J2ueavud3VBSTGFemJjNsDe0vU"
        },
        checkIn: "2026-06-12",
        checkOut: "2026-06-17",
        guests: 2,
        totalPrice: 100800,
        nights: 5
    };

    const handleCheckoutSubmit = async (formData) => {
        setIsProcessing(true);
        try {
            // Create the booking in backend MERN database
            const { data } = await api.post("/api/bookings", {
                listingId: checkoutData.listing._id || "jaipur-palace-suite",
                checkIn: checkoutData.checkIn,
                checkOut: checkoutData.checkOut,
                guests: checkoutData.guests
            });

            // Simulate credit card processing timeout
            setTimeout(() => {
                setIsProcessing(false);
                toast.success("Payment processed successfully!", {
                    style: { borderRadius: "12px", background: "#222222", color: "#ffffff" }
                });
                navigate("/booking-success", {
                    state: {
                        booking: data?.data || {},
                        listing: checkoutData.listing,
                        nights: checkoutData.nights,
                        totalPrice: checkoutData.totalPrice,
                        checkIn: checkoutData.checkIn,
                        checkOut: checkoutData.checkOut
                    }
                });
            }, 2000);
        } catch (err) {
            setIsProcessing(false);
            console.error(err);
        }
    };

    return (
        <motion.main
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="details-main"
            style={{ minHeight: "75vh" }}
        >
            <header className="details-header" style={{ borderBottom: "1px solid var(--color-border-light)", paddingBottom: "20px" }}>
                <h1 className="details-title" style={{ fontSize: "1.8rem" }}>Confirm and Pay</h1>
            </header>

            <div className="details-body-grid" style={{ marginTop: "32px" }}>
                {/* Left Side: Mock Stripe Card Forms */}
                <div style={{ textAlign: "left" }}>
                    <div style={{ backgroundColor: "var(--color-surface)", border: "1px solid var(--color-border-light)", borderRadius: "var(--radius-xl)", padding: "32px", boxShadow: "var(--shadow-sm)", marginBottom: "32px" }}>
                        <h3 style={{ fontFamily: "var(--font-title)", fontWeight: 800, fontSize: "1.2rem", marginBottom: "20px" }}>Billing Information</h3>
                        
                        <form onSubmit={handleSubmit(handleCheckoutSubmit)} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                            <div className="form-group-item">
                                <label className="form-group-label">Cardholder Name</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="Jane Doe"
                                    {...register("cardName", { required: "Name on card is required" })}
                                />
                                {errors.cardName && <span className="validation-error">{errors.cardName.message}</span>}
                            </div>

                            <div className="form-group-item">
                                <label className="form-group-label">Mock Credit Card Number</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="4242 4242 4242 4242"
                                    {...register("cardNumber", {
                                        required: "Card number is required",
                                        pattern: { value: /^[0-9\s]{16,19}$/, message: "Please enter a valid credit card format" }
                                    })}
                                />
                                {errors.cardNumber && <span className="validation-error">{errors.cardNumber.message}</span>}
                            </div>

                            <div className="stays-form-grid-2">
                                <div className="form-group-item">
                                    <label className="form-group-label">Expiry (MM/YY)</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="12/29"
                                        {...register("cardExpiry", { required: "Required" })}
                                    />
                                    {errors.cardExpiry && <span className="validation-error">{errors.cardExpiry.message}</span>}
                                </div>
                                <div className="form-group-item">
                                    <label className="form-group-label">CVC Security Code</label>
                                    <input
                                        type="password"
                                        className="form-input"
                                        placeholder="•••"
                                        maxLength="3"
                                        {...register("cardCvc", { required: "Required" })}
                                    />
                                    {errors.cardCvc && <span className="validation-error">{errors.cardCvc.message}</span>}
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isProcessing}
                                className="btn-primary"
                                style={{ width: "100%", height: "54px", display: "flex", justifyContent: "center", fontSize: "1rem" }}
                            >
                                <span className="material-symbols-outlined">lock</span>
                                {isProcessing ? "Processing Stripe mock transaction..." : `Pay ₹${checkoutData.totalPrice.toLocaleString("en-IN")}`}
                            </button>
                        </form>
                    </div>
                </div>

                {/* Right Side: Invoice stay Summary info */}
                <div className="booking-sticky-card">
                    <div style={{ display: "flex", gap: "16px", alignItems: "start", borderBottom: "1px solid var(--color-border-light)", paddingBottom: "20px" }}>
                        <img
                            src={checkoutData.listing.image}
                            alt={checkoutData.listing.title}
                            style={{ width: "100px", height: "80px", objectFit: "cover", borderRadius: "var(--radius-md)" }}
                        />
                        <div style={{ textAlign: "left" }}>
                            <h4 style={{ fontFamily: "var(--font-title)", fontWeight: "bold", fontSize: "0.95rem" }}>{checkoutData.listing.title}</h4>
                            <p style={{ fontSize: "0.82rem", color: "var(--color-neutral-light)" }}>{checkoutData.listing.location}, {checkoutData.listing.country}</p>
                        </div>
                    </div>

                    <h3 style={{ fontFamily: "var(--font-title)", fontWeight: 800, fontSize: "1.1rem", margin: "12px 0 0" }}>Price Invoice Details</h3>
                    <div className="booking-summary-totals" style={{ borderTop: "none", paddingTop: 0 }}>
                        <div className="booking-summary-row">
                            <span>Check-in date</span>
                            <span style={{ fontWeight: "bold" }}>{checkoutData.checkIn}</span>
                        </div>
                        <div className="booking-summary-row">
                            <span>Check-out date</span>
                            <span style={{ fontWeight: "bold" }}>{checkoutData.checkOut}</span>
                        </div>
                        <div className="booking-summary-row">
                            <span>Total Stay Duration</span>
                            <span style={{ fontWeight: "bold" }}>{checkoutData.nights} nights</span>
                        </div>
                        <div className="booking-summary-row" style={{ paddingTop: "12px", borderTop: "1px solid var(--color-border-light)" }}>
                            <span className="underline">₹{Number(checkoutData.listing.price).toLocaleString("en-IN")} x {checkoutData.nights} nights</span>
                            <span>₹{(checkoutData.listing.price * checkoutData.nights).toLocaleString("en-IN")}</span>
                        </div>
                        <div className="booking-summary-row">
                            <span className="underline">Stripe Service processing fee</span>
                            <span>₹{Math.round(checkoutData.listing.price * checkoutData.nights * 0.12).toLocaleString("en-IN")}</span>
                        </div>
                        <div className="booking-summary-row total-line">
                            <span>Total Payment Amount</span>
                            <span style={{ color: "var(--color-primary)" }}>₹{checkoutData.totalPrice.toLocaleString("en-IN")}</span>
                        </div>
                    </div>
                </div>
            </div>
        </motion.main>
    );
}
