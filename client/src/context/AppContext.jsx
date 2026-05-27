import React, { createContext, useState, useEffect, useContext } from "react";
import api from "../services/api";
import toast from "react-hot-toast";

const AppContext = createContext();

export const AppProvider = ({ children }) => {
    // 1. AUTHENTICATION STATE
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem("token") || "");
    const [isLoadingUser, setIsLoadingUser] = useState(true);

    // 2. WISHLIST STATE
    const [wishlist, setWishlist] = useState([]);

    // 3. THEME MODE STATE
    const [darkMode, setDarkMode] = useState(localStorage.getItem("darkMode") === "true");

    // Persist and apply Theme
    useEffect(() => {
        if (darkMode) {
            document.body.classList.add("dark-theme");
            document.body.classList.remove("light-theme");
            localStorage.setItem("darkMode", "true");
        } else {
            document.body.classList.add("light-theme");
            document.body.classList.remove("dark-theme");
            localStorage.setItem("darkMode", "false");
        }
    }, [darkMode]);

    // Load user profile on app mount
    useEffect(() => {
        const loadUserProfile = async () => {
            if (!token) {
                setIsLoadingUser(false);
                return;
            }
            try {
                // Fetch profile using interceptor-equipped api call
                const { data } = await api.get("/api/auth/profile", { silent: true });
                if (data?.success && data?.user) {
                    setUser(data.user);
                    setWishlist(data.user.wishlist || []);
                }
            } catch (err) {
                console.error("Failed loading user session:", err.message);
                // Token is likely invalid/expired, log out cleanly
                logout();
            } finally {
                setIsLoadingUser(false);
            }
        };
        loadUserProfile();
    }, [token]);

    const login = (userData, userToken) => {
        localStorage.setItem("token", userToken);
        localStorage.setItem("user", JSON.stringify(userData));
        setToken(userToken);
        setUser(userData);
        setWishlist(userData.wishlist || []);
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setToken("");
        setUser(null);
        setWishlist([]);
        toast.success("Successfully logged out. See you soon!", {
            style: {
                borderRadius: "12px",
                background: "#222222",
                color: "#ffffff"
            }
        });
    };

    const toggleTheme = () => {
        setDarkMode(!darkMode);
    };

    // Toggle Favorite / Wishlist stays item
    const toggleWishlist = async (listingId) => {
        if (!user) {
            toast.error("Please login to save stays to your wishlist.", {
                style: { borderRadius: "12px", background: "#222222", color: "#ffffff" }
            });
            return;
        }

        try {
            const { data } = await api.post(`/api/users/wishlist/${listingId}`);
            if (data?.success) {
                const isSaved = wishlist.some(item => (item._id || item) === listingId);
                if (isSaved) {
                    setWishlist(wishlist.filter(item => (item._id || item) !== listingId));
                    toast.success("Listing removed from wishlist");
                } else {
                    // Re-query user profile to obtain full populated items list
                    const res = await api.get("/api/auth/profile", { silent: true });
                    if (res.data?.success) {
                        setWishlist(res.data.user.wishlist || []);
                    }
                    toast.success("Listing added to wishlist!");
                }
            }
        } catch (err) {
            console.error("Failed toggling wishlist item:", err.message);
        }
    };

    return (
        <AppContext.Provider
            value={{
                user,
                token,
                isLoadingUser,
                wishlist,
                darkMode,
                login,
                logout,
                toggleTheme,
                toggleWishlist,
                setUser
            }}
        >
            {children}
        </AppContext.Provider>
    );
};

export const useApp = () => useContext(AppContext);
