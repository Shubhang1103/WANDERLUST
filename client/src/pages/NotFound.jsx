import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

export default function NotFound() {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex-center"
            style={{
                height: "80vh",
                flexDirection: "column",
                gap: "24px",
                padding: "0 24px",
                textAlign: "center"
            }}
        >
            <div style={{ position: "relative" }}>
                <h1
                    style={{
                        fontFamily: "var(--font-title)",
                        fontWeight: 900,
                        fontSize: "8rem",
                        lineHeight: 1,
                        color: "var(--color-primary-light)",
                        letterSpacing: "-0.05em"
                    }}
                >
                    404
                </h1>
                <span
                    className="material-symbols-outlined"
                    style={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        fontSize: "4rem",
                        color: "var(--color-primary)"
                    }}
                >
                    explore
                </span>
            </div>

            <div>
                <h2 style={{ fontFamily: "var(--font-title)", fontWeight: 800, fontSize: "1.8rem", marginBottom: "8px" }}>
                    This Stay Could Not Be Located
                </h2>
                <p style={{ color: "var(--color-neutral-medium)", maxWidth: "460px", fontSize: "0.95rem", lineHeight: 1.6 }}>
                    The destination path you are looking for does not exist on our map. Let's redirect you back to trending Indian stays.
                </p>
            </div>

            <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", justifyContent: "center" }}>
                <Link to="/" className="btn-primary">
                    Go to Home
                </Link>
                <Link to="/explore" className="btn-secondary">
                    Browse All Stays
                </Link>
            </div>
        </motion.div>
    );
}
