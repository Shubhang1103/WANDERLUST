import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from "framer-motion";
import ListingCard from "../components/ListingCard";

// Custom Hook to trigger animations when elements scroll into view
function useElementInView() {
    const [isInView, setIsInView] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsInView(true);
                    observer.unobserve(entry.target); // Trigger only once
                }
            },
            { threshold: 0.15 }
        );
        if (ref.current) observer.observe(ref.current);
        return () => {
            if (ref.current) observer.unobserve(ref.current);
        };
    }, []);

    return [ref, isInView];
}

// Custom Counter that increments smoothly when scrolled into view
function AnimatedCounter({ targetValue, duration = 1.5 }) {
    const [count, setCount] = useState(0);
    const [ref, isInView] = useElementInView();

    useEffect(() => {
        if (!isInView) return;

        let start = 0;
        const cleanNumber = parseInt(targetValue.replace(/[^0-9]/g, ""), 10);
        const totalSteps = cleanNumber;
        if (totalSteps === 0) return;

        const timeStep = Math.max(Math.floor((duration * 1000) / totalSteps), 12);
        
        const counterInterval = setInterval(() => {
            start += Math.ceil(cleanNumber / 80); // Step increments for smoothness
            if (start >= cleanNumber) {
                setCount(cleanNumber);
                clearInterval(counterInterval);
            } else {
                setCount(start);
            }
        }, timeStep);

        return () => clearInterval(counterInterval);
    }, [isInView, targetValue, duration]);

    // Re-attach indicators like "+" or "%"
    const suffix = targetValue.includes("+") ? "+" : targetValue.includes("%") ? "%" : "";
    return <span ref={ref}>{count.toLocaleString("en-IN")}{suffix}</span>;
}

export default function Home() {
    const navigate = useNavigate();
    const [destination, setDestination] = useState("");
    const [isSearchFocused, setIsSearchFocused] = useState(false);

    // Dynamic mouse parallax vectors for the Cinematic Sunrise Hero
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    // Apply damping springs to smooth mouse tracking
    const springX = useSpring(mouseX, { stiffness: 70, damping: 20 });
    const springY = useSpring(mouseY, { stiffness: 70, damping: 20 });

    // Transform spring offsets to dynamic pixel shifts (Parallax Layering)
    const backgroundParallaxX = useTransform(springX, [-0.5, 0.5], [-20, 20]);
    const backgroundParallaxY = useTransform(springY, [-0.5, 0.5], [-20, 20]);
    const textParallaxX = useTransform(springX, [-0.5, 0.5], [15, -15]);
    const textParallaxY = useTransform(springY, [-0.5, 0.5], [15, -15]);
    const cardParallaxX = useTransform(springX, [-0.5, 0.5], [-35, 35]);

    const handleMouseMove = (e) => {
        const width = window.innerWidth;
        const height = window.innerHeight;
        const relativeX = e.clientX / width - 0.5; // Bounds X range from [-0.5, 0.5]
        const relativeY = e.clientY / height - 0.5;
        mouseX.set(relativeX);
        mouseY.set(relativeY);
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (destination.trim()) {
            navigate(`/explore?destination=${encodeURIComponent(destination.trim())}`);
        } else {
            navigate("/explore");
        }
    };

    const handleCategorySelect = (category) => {
        navigate(`/explore?category=${encodeURIComponent(category)}`);
    };

    const categories = [
        { name: "Beachfront", icon: "beach_access" },
        { name: "Cabins", icon: "cabin" },
        { name: "Luxe", icon: "diamond" },
        { name: "Mountains", icon: "terrain" },
        { name: "Heritage", icon: "castle" },
        { name: "Houseboats", icon: "waves" },
        { name: "Jungles", icon: "forest" }
    ];

    // Rich stays properties to render using upgraded ListingCards
    const popularStays = [
        {
            _id: "alleppey-kerala",
            title: "Serene Backwater Houseboat",
            location: "Alleppey, Kerala",
            price: 24500,
            rating: 4.92,
            image: "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=600"
        },
        {
            _id: "jaipur-rajasthan",
            title: "Royal Mughal Heritage Haveli",
            location: "Jaipur, Rajasthan",
            price: 18000,
            rating: 4.88,
            image: "https://images.unsplash.com/photo-1477584305590-38772bdbb5c0?auto=format&fit=crop&w=600"
        },
        {
            _id: "vagator-goa",
            title: "Modern Sunset Infinity Villa",
            location: "Vagator, Goa",
            price: 42000,
            rating: 4.95,
            image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600"
        },
        {
            _id: "manali-himachal",
            title: "Luxury Himalayan Cedar Lodge",
            location: "Manali, Himachal",
            price: 15500,
            rating: 4.90,
            image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=600"
        }
    ];

    const testimonials = [
        {
            name: "Shubham Gupta",
            role: "Curator",
            text: "My stay at the Jaipur Haveli booked through Wanderlust was truly majestic. The design aesthetics and clean interfaces made booking a pure pleasure.",
            avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&h=120&q=80"
        },
        {
            name: "Anjali Rao",
            role: "Travel Blogger",
            text: "Wanderlust is my go-to platform for finding quiet, high-fidelity stays in India. The light/dark toggles and seamless maps are extremely premium.",
            avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&h=120&q=80"
        }
    ];

    // Scroll trigger ref states
    const [exploreRef, isExploreInView] = useElementInView();
    const [statsRef, isStatsInView] = useElementInView();
    const [testimonialRef, isTestimonialInView] = useElementInView();

    const [activeTestimonial, setActiveTestimonial] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
        }, 5500);
        return () => clearInterval(interval);
    }, [testimonials.length]);

    const suggestions = ["Goa", "Rajasthan", "Kerala", "Manali", "Udaipur"];

    return (
        <motion.main
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="home-main container"
            onMouseMove={handleMouseMove}
        >
            {/* 1. CINEMATIC SUNRISE HERO */}
            <section 
                className="hero-banner"
                style={{
                    perspective: 1200,
                    overflow: "hidden"
                }}
            >
                {/* Background Parallax Layer */}
                <motion.div
                    style={{
                        position: "absolute",
                        inset: "-20px",
                        x: backgroundParallaxX,
                        y: backgroundParallaxY,
                        width: "calc(100% + 40px)",
                        height: "calc(100% + 40px)",
                        willChange: "transform"
                    }}
                >
                    <img
                        className="hero-image"
                        alt="Taj Mahal Sunrise background"
                        src="https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1400"
                        style={{ filter: "brightness(0.68)", width: "100%", height: "100%", objectFit: "cover" }}
                    />
                </motion.div>

                {/* Animated Ambient Glowing Shape */}
                <div 
                    className="blur-orb" 
                    style={{ 
                        top: "-50px", 
                        left: "20%", 
                        animation: "floatSlow 8s ease-in-out infinite"
                    }} 
                />

                {/* Hero Main Content with reverse Parallax translation */}
                <motion.div 
                    className="hero-content"
                    style={{
                        x: textParallaxX,
                        y: textParallaxY,
                        transformStyle: "preserve-3d",
                        zIndex: 10
                    }}
                >
                    {/* Staggered Heading Reveals */}
                    <motion.h1 
                        className="hero-title"
                        initial={{ opacity: 0, y: 35, rotateX: 15 }}
                        animate={{ opacity: 1, y: 0, rotateX: 0 }}
                        transition={{ type: "spring", stiffness: 100, damping: 18 }}
                    >
                        Discover Extraordinary India
                    </motion.h1>

                    {/* Animated Search Pill Form */}
                    <motion.form 
                        onSubmit={handleSearch} 
                        className={`search-bar-form glass-pill glow-border ${isSearchFocused ? "focused" : ""}`}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: "spring", stiffness: 140, damping: 20, delay: 0.2 }}
                        style={{ position: "relative" }}
                    >
                        <div 
                            className="search-segment clickable"
                            onClick={() => setIsSearchFocused(true)}
                        >
                            <div className="search-segment-label">Where</div>
                            <input
                                className="search-segment-input"
                                placeholder="Search city or stay"
                                type="text"
                                value={destination}
                                onChange={(e) => setDestination(e.target.value)}
                                onFocus={() => setIsSearchFocused(true)}
                                onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                            />
                        </div>
                        <div className="search-segment">
                            <div className="search-segment-label">Check in / out</div>
                            <div className="search-segment-input" style={{ fontSize: "0.85rem", opacity: 0.7, paddingTop: "4px" }}>Add dates</div>
                        </div>
                        <div className="search-segment">
                            <div className="search-segment-label">Guests</div>
                            <div className="search-segment-input" style={{ fontSize: "0.85rem", opacity: 0.7, paddingTop: "4px" }}>Add guests</div>
                        </div>
                        <button type="submit" className="search-submit-btn clickable">
                            <span className="material-symbols-outlined">search</span>
                        </button>

                        {/* Interactive Suggestion Console */}
                        <AnimatePresence>
                            {isSearchFocused && (
                                <motion.div
                                    initial={{ opacity: 0, y: 15, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                    transition={{ duration: 0.2 }}
                                    style={{
                                        position: "absolute",
                                        top: "calc(100% + 12px)",
                                        left: 0,
                                        width: "100%",
                                        backgroundColor: "var(--color-surface)",
                                        borderRadius: "var(--radius-lg)",
                                        border: "1px solid var(--color-border-light)",
                                        boxShadow: "var(--shadow-lg)",
                                        padding: "16px 20px",
                                        zIndex: 100,
                                        textAlign: "left"
                                    }}
                                >
                                    <div style={{ fontSize: "0.75rem", fontWeight: "bold", textTransform: "uppercase", color: "var(--color-neutral-light)", letterSpacing: "0.08em", marginBottom: "12px" }}>
                                        Trending Indian Stays
                                    </div>
                                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                                        {suggestions.map((sug) => (
                                            <button
                                                key={sug}
                                                type="button"
                                                onClick={() => {
                                                    setDestination(sug);
                                                    setIsSearchFocused(false);
                                                }}
                                                className="category-chip active clickable"
                                                style={{
                                                    padding: "8px 16px",
                                                    borderRadius: "var(--radius-full)",
                                                    border: "1px solid var(--color-border)",
                                                    fontSize: "0.82rem",
                                                    flexDirection: "row",
                                                    gap: "6px"
                                                }}
                                            >
                                                <span className="material-symbols-outlined" style={{ fontSize: "14px" }}>pin_drop</span>
                                                {sug}
                                            </button>
                                        ))}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.form>
                </motion.div>

                {/* Staggered location badge floating on card parallax layer */}
                <motion.div
                    className="glass-pill"
                    style={{
                        position: "absolute",
                        bottom: "32px",
                        right: "32px",
                        x: cardParallaxX,
                        padding: "8px 16px",
                        borderRadius: "var(--radius-md)",
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        fontSize: "0.82rem",
                        fontWeight: "600",
                        color: "#ffffff",
                        background: "rgba(0,0,0,0.5)",
                        border: "1px solid rgba(255,255,255,0.15)",
                        zIndex: 10
                    }}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 }}
                >
                    <span className="material-symbols-outlined" style={{ color: "var(--color-primary)" }}>filter_hdr</span>
                    Taj Mahal Sunrise, India • 26°C
                </motion.div>
            </section>

            {/* 2. CATEGORY CHIPS STICKY BAR */}
            <section className="categories-container hide-scrollbar">
                <div className="categories-list hide-scrollbar">
                    {categories.map((cat) => (
                        <button
                            key={cat.name}
                            onClick={() => handleCategorySelect(cat.name)}
                            className="category-chip clickable"
                        >
                            <span className="material-symbols-outlined category-icon">{cat.icon}</span>
                            <span>{cat.name}</span>
                        </button>
                    ))}
                </div>
            </section>

            {/* 3. EXPERIENCE STORYTELLING SHOWCASE */}
            <section 
                ref={exploreRef}
                style={{ marginBottom: "72px", marginTop: "32px" }}
            >
                <motion.div 
                    className="section-header"
                    initial={{ opacity: 0, y: 20 }}
                    animate={isExploreInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6 }}
                >
                    <div>
                        <span style={{ color: "var(--color-primary)", fontWeight: "bold", fontSize: "0.78rem", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                            Explore bookings
                        </span>
                        <h2 style={{ fontSize: "2rem", marginTop: "4px" }}>Stays trending this week</h2>
                    </div>
                    <button onClick={() => navigate("/explore")} className="btn-secondary clickable btn-glow">
                        View All Stays
                    </button>
                </motion.div>

                {/* Staggered Listing Cards Reveal */}
                <motion.div 
                    className="card-grid"
                    initial="hidden"
                    animate={isExploreInView ? "show" : "hidden"}
                    variants={{
                        hidden: {},
                        show: {
                            transition: {
                                staggerChildren: 0.12
                            }
                        }
                    }}
                >
                    {popularStays.map((stay) => (
                        <motion.div
                            key={stay._id}
                            variants={{
                                hidden: { opacity: 0, y: 24, filter: "blur(4px)" },
                                show: { opacity: 1, y: 0, filter: "blur(0px)" }
                            }}
                            transition={{ duration: 0.5, ease: "easeOut" }}
                        >
                            <ListingCard listing={stay} />
                        </motion.div>
                    ))}
                </motion.div>
            </section>

            {/* 4. DYNAMIC INTERACTIVE STATS SECTION */}
            <section 
                ref={statsRef}
                className="mesh-gradient-bg"
                style={{
                    borderRadius: "var(--radius-xl)",
                    padding: "64px 32px",
                    marginBottom: "72px",
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                    gap: "32px",
                    border: "1px solid var(--color-border-light)",
                    position: "relative",
                    overflow: "hidden"
                }}
            >
                <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: "8px", zIndex: 1 }}>
                    <span style={{ fontSize: "2.8rem", fontWeight: 900, fontFamily: "var(--font-title)", color: "var(--color-primary)", letterSpacing: "-0.02em" }}>
                        <AnimatedCounter targetValue="10,000+" />
                    </span>
                    <span style={{ fontSize: "0.85rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--color-neutral-light)" }}>
                        Stays Booked
                    </span>
                </div>
                <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: "8px", zIndex: 1 }}>
                    <span style={{ fontSize: "2.8rem", fontWeight: 900, fontFamily: "var(--font-title)", color: "var(--color-neutral-dark)", letterSpacing: "-0.02em" }}>
                        <AnimatedCounter targetValue="50,000+" />
                    </span>
                    <span style={{ fontSize: "0.85rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--color-neutral-light)" }}>
                        Active Explorers
                    </span>
                </div>
                <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: "8px", zIndex: 1 }}>
                    <span style={{ fontSize: "2.8rem", fontWeight: 900, fontFamily: "var(--font-title)", color: "var(--color-neutral-dark)", letterSpacing: "-0.02em" }}>
                        <AnimatedCounter targetValue="99.2%" />
                    </span>
                    <span style={{ fontSize: "0.85rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--color-neutral-light)" }}>
                        Happy Reviews
                    </span>
                </div>
                <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: "8px", zIndex: 1 }}>
                    <span style={{ fontSize: "2.8rem", fontWeight: 900, fontFamily: "var(--font-title)", color: "var(--color-primary)", letterSpacing: "-0.02em" }}>
                        <AnimatedCounter targetValue="120+" />
                    </span>
                    <span style={{ fontSize: "0.85rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--color-neutral-light)" }}>
                        Expert Hosts
                    </span>
                </div>
            </section>

            {/* 5. DYNAMIC TESTIMONIALS SLIDER */}
            <section 
                ref={testimonialRef}
                style={{ marginBottom: "72px", padding: "48px 0", borderTop: "1px solid var(--color-border-light)" }}
            >
                <h2 style={{ fontFamily: "var(--font-title)", fontWeight: 750, fontSize: "1.8rem", marginBottom: "32px", textAlign: "left" }}>
                    What our explorers say
                </h2>
                
                <div style={{ minHeight: "220px", display: "flex", justifyContent: "center", alignItems: "center", position: "relative" }}>
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTestimonial}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -15 }}
                            transition={{ duration: 0.4 }}
                            style={{
                                width: "100%",
                                maxWidth: "680px",
                                backgroundColor: "var(--color-surface)",
                                border: "1px solid var(--color-border-light)",
                                borderRadius: "var(--radius-lg)",
                                padding: "32px",
                                boxShadow: "var(--shadow-md)",
                                display: "flex",
                                flexDirection: "column",
                                gap: "20px",
                                textAlign: "left"
                            }}
                        >
                            <p style={{ fontSize: "1.1rem", fontStyle: "italic", color: "var(--color-neutral-medium)", lineHeight: 1.65 }}>
                                "{testimonials[activeTestimonial].text}"
                            </p>
                            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                                <img
                                    src={testimonials[activeTestimonial].avatar}
                                    alt={testimonials[activeTestimonial].name}
                                    style={{ width: "48px", height: "48px", borderRadius: "50%", objectFit: "cover" }}
                                />
                                <div>
                                    <h4 style={{ fontFamily: "var(--font-title)", fontWeight: 750, fontSize: "0.95rem", color: "var(--color-neutral-dark)" }}>
                                        {testimonials[activeTestimonial].name}
                                    </h4>
                                    <p style={{ fontSize: "0.78rem", color: "var(--color-neutral-light)" }}>
                                        {testimonials[activeTestimonial].role}
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </section>
        </motion.main>
    );
}
