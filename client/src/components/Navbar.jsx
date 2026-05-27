import React, { useState, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "../context/AppContext";

/**
 * Navbar - Morphing Scroll Header & Dropdown Transitions
 * 
 * Engineering Animation Principles:
 * 1. Scroll-Triggered Height Morphing: Uses a window listener to detect scroll position. 
 *    If scrollY > 30, it shrinks header height and triggers rich backdrop-filter glassmorphism, 
 *    creating a lightweight floating navigation bar.
 * 2. AnimatePresence Dropdowns: Standard hover menus often trigger sharp cutoffs. Wrapping the menu inside
 *    AnimatePresence allows elements to execute fluid enter/exit keyframes on unmount.
 * 3. Micro-Bounce Scale: Brand logo rotates and scales dynamically on hover, mimicking high-fidelity startup aesthetics.
 */
export default function Navbar() {
    const navigate = useNavigate();
    const { user, logout, darkMode, toggleTheme } = useApp();
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);

    // Track scroll height to trigger morphing effects
    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 30) {
                setIsScrolled(true);
            } else {
                setIsScrolled(false);
            }
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const handleLogout = () => {
        setDropdownOpen(false);
        logout();
        navigate("/");
    };

    return (
        <header 
            className={`navbar-header ${isScrolled ? "scrolled" : ""}`}
            style={{
                position: "fixed",
                top: 0,
                left: 0,
                width: 100 + "%",
                height: isScrolled ? "64px" : "80px",
                backgroundColor: isScrolled ? "rgba(24, 25, 27, 0.85)" : "var(--color-surface)",
                backdropFilter: isScrolled ? "blur(20px)" : "none",
                WebkitBackdropFilter: isScrolled ? "blur(20px)" : "none",
                borderBottom: isScrolled ? "1px solid rgba(255, 255, 255, 0.08)" : "1px solid var(--color-border-light)",
                boxShadow: isScrolled ? "var(--shadow-md)" : "var(--shadow-sm)",
                zIndex: 1000,
                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                display: "flex",
                alignItems: "center"
            }}
        >
            <nav 
                className="navbar-container" 
                style={{ 
                    height: "100%", 
                    width: "100%",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    maxWidth: "var(--max-width)",
                    margin: "0 auto",
                    padding: "0 24px"
                }}
            >
                {/* Brand Logo with micro rotation animation */}
                <Link to="/" className="navbar-brand">
                    <motion.span 
                        className="material-symbols-outlined logo-icon" 
                        data-icon="explore"
                        whileHover={{ rotate: 25, scale: 1.1 }}
                        transition={{ type: "spring", stiffness: 350, damping: 10 }}
                    >
                        explore
                    </motion.span>
                    <span style={{ fontFamily: "var(--font-title)", fontWeight: 800, letterSpacing: "-0.03em" }}>Wanderlust</span>
                </Link>

                {/* Desktop Navigation Links */}
                <div className="navbar-menu" style={{ display: "flex", gap: "32px", alignItems: "center" }}>
                    <NavLink to="/" className={({ isActive }) => `navbar-link ${isActive ? "active" : ""}`}>
                        Explore
                    </NavLink>
                    <NavLink to="/explore" className={({ isActive }) => `navbar-link ${isActive ? "active" : ""}`}>
                        Stays
                    </NavLink>
                    {user && (
                        <NavLink to="/wishlist" className={({ isActive }) => `navbar-link ${isActive ? "active" : ""}`}>
                            Wishlist
                        </NavLink>
                    )}
                </div>

                {/* Header Actions */}
                <div className="navbar-actions" style={{ display: "flex", gap: "16px", alignItems: "center" }}>
                    {/* Theme Mode Toggle Button */}
                    <motion.button
                        onClick={toggleTheme}
                        className="btn-icon-only clickable"
                        title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.92 }}
                    >
                        <span className="material-symbols-outlined">
                            {darkMode ? "light_mode" : "dark_mode"}
                        </span>
                    </motion.button>

                    {/* Conditional Become a Host trigger */}
                    {user && user.role === "user" && (
                        <Link to="/dashboard" className="navbar-link clickable" style={{ fontSize: "0.88rem", color: "var(--color-primary)", fontWeight: "bold" }}>
                            Become a Host
                        </Link>
                    )}

                    {/* Authenticated / Guest User Dropdown */}
                    {user ? (
                        <div 
                            className="user-dropdown" 
                            onMouseEnter={() => setDropdownOpen(true)} 
                            onMouseLeave={() => setDropdownOpen(false)}
                            style={{ position: "relative" }}
                        >
                            <button className="profile-button clickable" style={{ display: "flex", alignItems: "center", gap: "12px", border: "1px solid var(--color-border)", borderRadius: "var(--radius-full)", padding: "6px 12px", backgroundColor: "var(--color-surface)" }}>
                                <span className="material-symbols-outlined">menu</span>
                                {user.avatar ? (
                                    <img src={user.avatar} alt={user.username} className="profile-avatar" style={{ width: "32px", height: "32px", borderRadius: "50%", objectFit: "cover" }} />
                                ) : (
                                    <span className="material-symbols-outlined profile-icon-default">account_circle</span>
                                )}
                            </button>

                            {/* Framer Motion Staggered Dropdown Menu Reveal */}
                            <AnimatePresence>
                                {dropdownOpen && (
                                    <motion.div 
                                        initial={{ opacity: 0, y: 15, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                        transition={{ duration: 0.2, ease: "easeOut" }}
                                        className="dropdown-menu visible"
                                        style={{
                                            position: "absolute",
                                            top: "calc(100% + 8px)",
                                            right: 0,
                                            width: "220px",
                                            backgroundColor: "var(--color-surface)",
                                            border: "1px solid var(--color-border-light)",
                                            borderRadius: "var(--radius-md)",
                                            boxShadow: "var(--shadow-lg)",
                                            padding: "8px",
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: "2px",
                                            zIndex: 100,
                                            textAlign: "left"
                                        }}
                                    >
                                        <div className="dropdown-item" style={{ fontWeight: 700, color: "var(--color-neutral-dark)", fontSize: "0.9rem", padding: "10px 14px" }}>
                                            Hi, {user.username}
                                        </div>
                                        <div className="dropdown-divider" style={{ height: "1px", backgroundColor: "var(--color-border-light)", margin: "6px 0" }}></div>
                                        <Link to="/dashboard" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                                            User Dashboard
                                        </Link>
                                        {user.role === "host" && (
                                            <Link to="/host" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                                                Host Dashboard
                                            </Link>
                                        )}
                                        {user.role === "admin" && (
                                            <Link to="/admin" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                                                Admin Dashboard
                                            </Link>
                                        )}
                                        <Link to="/settings" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                                            Profile Settings
                                        </Link>
                                        <div className="dropdown-divider" style={{ height: "1px", backgroundColor: "var(--color-border-light)", margin: "6px 0" }}></div>
                                        <button onClick={handleLogout} className="dropdown-item logout" style={{ display: "flex", alignItems: "center", gap: "10px", width: "100%", padding: "10px 14px", color: "var(--color-error)" }}>
                                            <span className="material-symbols-outlined">logout</span>
                                            Log Out
                                        </button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <Link to="/login" className="btn-primary clickable btn-glow" style={{ padding: "10px 20px" }}>
                            <span className="material-symbols-outlined">account_circle</span>
                            Login
                        </Link>
                    )}
                </div>
            </nav>
        </header>
    );
}
