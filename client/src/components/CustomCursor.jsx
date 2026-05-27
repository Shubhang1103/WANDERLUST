import React, { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

/**
 * CustomCursor - Immersive Trailing Cursor
 * 
 * Engineering Architecture Explanation:
 * 1. Tracking: We capture global screen coordinates (clientX, clientY) on mousemove.
 * 2. Physics Interpolation: Instead of immediate jumping, we wrap standard coordinates inside Framer Motion's
 *    useSpring. This applies physics models (stiffness, damping, mass) to smooth out tracking, creating an elegant trail.
 * 3. Reactive States: By listening to hover events on links/buttons (class 'navbar-link', 'btn-primary', 'listing-card', etc.),
 *    we dynamically expand the cursor, alter its opacity, scale it down on mousedown, and shift colors via blending.
 * 4. Desktop Only: Hides on smaller screens to optimize performance and respect native touch environments.
 */
export default function CustomCursor() {
    const [isVisible, setIsVisible] = useState(false);
    const [cursorType, setCursorType] = useState("default"); // default, hover, click

    // Capture exact pointer coordinates
    const mouseX = useMotionValue(-100);
    const mouseY = useMotionValue(-100);

    // Smooth out tracking coordinates using Hook springs
    const springConfig = { damping: 40, stiffness: 450, mass: 0.6 };
    const cursorX = useSpring(mouseX, springConfig);
    const cursorY = useSpring(mouseY, springConfig);

    useEffect(() => {
        // Disable on touch screens
        const isMobile = window.matchMedia("(max-width: 768px)").matches;
        if (isMobile) return;

        setIsVisible(true);
        document.body.classList.add("custom-cursor-active");

        const handleMouseMove = (e) => {
            mouseX.set(e.clientX);
            mouseY.set(e.clientY);
        };

        const handleMouseDown = () => setCursorType("click");
        const handleMouseUp = () => setCursorType("default");

        // Hover detectors
        const addHoverListeners = () => {
            const hoverables = document.querySelectorAll(
                "a, button, select, input, textarea, .listing-card, .category-chip, .clickable"
            );
            
            hoverables.forEach((el) => {
                el.addEventListener("mouseenter", () => setCursorType("hover"));
                el.addEventListener("mouseleave", () => setCursorType("default"));
            });
        };

        window.addEventListener("mousemove", handleMouseMove);
        window.addEventListener("mousedown", handleMouseDown);
        window.addEventListener("mouseup", handleMouseUp);
        
        // Stagger hook to detect newly mounted DOM elements in react lifecycle
        const timer = setTimeout(addHoverListeners, 600);

        return () => {
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mousedown", handleMouseDown);
            window.removeEventListener("mouseup", handleMouseUp);
            document.body.classList.remove("custom-cursor-active");
            clearTimeout(timer);
        };
    }, [mouseX, mouseY]);

    if (!isVisible) return null;

    // Framer Motion variant mappings
    const variants = {
        default: {
            width: 14,
            height: 14,
            backgroundColor: "var(--color-primary)",
            borderColor: "transparent",
        },
        hover: {
            width: 52,
            height: 52,
            backgroundColor: "transparent",
            borderColor: "var(--color-primary)",
            borderWidth: 2,
            boxShadow: "0 0 12px rgba(255, 56, 92, 0.45)"
        },
        click: {
            width: 8,
            height: 8,
            backgroundColor: "var(--color-neutral-dark)",
            borderColor: "transparent",
        }
    };

    return (
        <>
            {/* Smooth trailing blur halo */}
            <motion.div
                style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    x: cursorX,
                    y: cursorY,
                    translateX: "-50%",
                    translateY: "-50%",
                    pointerEvents: "none",
                    zIndex: 9999,
                    borderRadius: "50%",
                    transformOrigin: "center center",
                    mixBlendMode: "difference"
                }}
                animate={cursorType}
                variants={variants}
                transition={{ type: "spring", stiffness: 500, damping: 28 }}
            />
            {/* Instant center feedback dot */}
            <motion.div
                style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    x: mouseX,
                    y: mouseY,
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    backgroundColor: "var(--color-primary)",
                    translateX: "-50%",
                    translateY: "-50%",
                    pointerEvents: "none",
                    zIndex: 10000,
                    mixBlendMode: "difference"
                }}
            />
        </>
    );
}
