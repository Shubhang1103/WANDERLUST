import React, { useState, useEffect, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import api from "../services/api";
import { useApp } from "../context/AppContext";
import ListingCard from "../components/ListingCard";

// Fix for Leaflet default icon markers in Vite builds
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const DefaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const defaultStays = [
    {
        _id: "jaipur-palace-suite",
        title: "The Jaipur Palace Suite",
        location: "Jaipur",
        country: "Rajasthan",
        price: 18500,
        rating: 4.90,
        category: "Heritage",
        propertyType: "House",
        bedrooms: 2,
        beds: 3,
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCYfijzY8iZAyzp7wRIc0NiZihHWlun6OySi6MWTfJXWizqFDK5pQ2s4Z8ObAnRXWyZDZ3oO8MisOQO7wmMr72tMWd3tUeGRpwXx2S8CCA1eApT47HEI2lfZh7ChQGPGE6B5M_rY_ugqdZo6yiF38AXPj-_X0e-mwAeg0mA10cW4papi4pOC99-0cuu2_dFxPH9ENw_MUkQhdVMUmQPwj7On-h2TmASHhWhAwvd092H-pm8hxnZ_sww7u7-FMUuLK030wl0XGvCER4",
        coordinates: { lat: 26.9124, lng: 75.7873 }
    },
    {
        _id: "himalayan-cloud-nest",
        title: "Himalayan Cloud Nest",
        location: "Manali",
        country: "Himachal Pradesh",
        price: 12200,
        rating: 4.82,
        category: "Mountains",
        propertyType: "Cabin",
        bedrooms: 1,
        beds: 2,
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuD5l5umlgA7zJ67VLroEIOjZDU3OKL_tDf9crSrJh6WOTU-EkQ3m-XvLiEdSL39VcqxgPZzkYwNz9RoGUI3ToogHzHP1_6z1-zNygIYHd7khI2bry23_O__HB1xvYLzWtKysMYKQioTiWKkCzFP3FC0ICchbb9HVidvJez8mrjQ9lImEFFlG8nl9cVx0KknpYMn0kZa2X79JSkKIvoWVs5NX2Ooxo_GAC74V_HhX-bhMgVdNG-prwpCXeZNaAcGk4OdtCOIyGdk9n8",
        coordinates: { lat: 32.2396, lng: 77.1887 }
    },
    {
        _id: "azure-infinity-villa",
        title: "The Azure Infinity Villa",
        location: "Assagao",
        country: "Goa",
        price: 32000,
        rating: 4.95,
        category: "Beachfront",
        propertyType: "House",
        bedrooms: 4,
        beds: 6,
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuACkQakx1mxSc0yRciFg9smInWKGTjulk2jsFLquDweFf3CkUoNVyTB0OrWVS2J1K_B8ZpJAmdSfeEBax7GZBWY9jsLShuNFAnBpmqCxuRR9jidWCVXQDPFj4IVODfrU1UzQzRu3cmOMVM5TuzupToM-cwmT3hY5501504GcGo0DmRQnkAU1RPPOIRgt9Lv63YzXsFOfJcZ38yePCa2ldpU8wY0fkggazPG8pC5Upwp36M89f_QX8o_I9z3YdPwMbcXaMiG6g7_PZA",
        coordinates: { lat: 15.5937, lng: 73.7629 }
    },
    {
        _id: "tea-garden-estate",
        title: "Tea Garden Estate",
        location: "Munnar",
        country: "Kerala",
        price: 15800,
        rating: 4.74,
        category: "Luxe",
        propertyType: "Apartment",
        bedrooms: 2,
        beds: 2,
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBZY1NlQ9wsMyvQoCZAKdamRYMrQGaHIebJLHwk2d-WpkoDQzAP09xUj4KnWY4DGCdoTlPJwp6a4GFEzza0iljNdzybl2W8QT-8Hj9eieP1eCRThUNVfdG-jpdmk_v0nnlGYloRiBtB8D7iagYRmiUTd_SpNNXSVRXekkYhd3NhJQ5Ms5fvzpSrICsJ8MzcxNTWEdHLPoentgKfdKgXxkBmtOVq-FW33797ut2M7RtaJQO9aSQME9Flp-sOnv2aRwZjVwkv8xOXH-s",
        coordinates: { lat: 10.0889, lng: 77.0595 }
    }
];

export default function Explore() {
    const navigate = useNavigate();
    const { wishlist, toggleWishlist } = useApp();
    const [searchParams, setSearchParams] = useSearchParams();

    // Local Search & Filter inputs
    const [destinationInput, setDestinationInput] = useState(searchParams.get("destination") || "");
    const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "All Stays");
    const [sortOrder, setSortOrder] = useState("Popularity");
    const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
    const [viewMode, setViewMode] = useState("split"); // "split", "grid", "map"

    // Drawer inputs
    const [tempBedrooms, setTempBedrooms] = useState(1);
    const [tempBeds, setTempBeds] = useState(2);
    const [selectedPropType, setSelectedPropType] = useState("House");
    
    // Active filters
    const [activeBedrooms, setActiveBedrooms] = useState(null);
    const [activeBeds, setActiveBeds] = useState(null);
    const [activePropType, setActivePropType] = useState(null);

    // Stays
    const [listings, setListings] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // Load stays listings from server
    useEffect(() => {
        const fetchListings = async () => {
            try {
                const { data } = await api.get("/api/listings", { silent: true });
                if (data?.success && data?.data?.length > 0) {
                    const mapped = data.data.map((item, idx) => ({
                        ...item,
                        category: item.category || (idx % 2 === 0 ? "Heritage" : "Mountains"),
                        propertyType: item.propertyType || "House",
                        bedrooms: item.bedrooms || 2,
                        beds: item.beds || 3,
                        rating: item.rating || "4.8",
                        coordinates: item.coordinates || { lat: 20.5937 + (idx * 0.5), lng: 78.9629 + (idx * 0.5) }
                    }));
                    setListings(mapped);
                } else {
                    setListings(defaultStays);
                }
            } catch (err) {
                console.error(err);
                setListings(defaultStays);
            } finally {
                setIsLoading(false);
            }
        };
        fetchListings();
    }, []);

    // Filter Logic
    const searchQuery = searchParams.get("destination") || "";
    const filteredListings = useMemo(() => {
        return listings
            .filter((stay) => {
                const searchString = `${stay.title} ${stay.location} ${stay.country}`.toLowerCase();
                const matchesSearch = !searchQuery || searchString.includes(searchQuery.toLowerCase());
                
                const matchesCategory =
                    selectedCategory === "All Stays" ||
                    stay.category === selectedCategory ||
                    stay.location.toLowerCase().includes(selectedCategory.toLowerCase().split(" ")[0]);

                const matchesBedrooms = activeBedrooms === null || stay.bedrooms >= activeBedrooms;
                const matchesBeds = activeBeds === null || stay.beds >= activeBeds;
                const matchesPropType = activePropType === null || stay.propertyType === activePropType;

                return matchesSearch && matchesCategory && matchesBedrooms && matchesBeds && matchesPropType;
            })
            .sort((a, b) => {
                if (sortOrder === "Price: Low to High") return a.price - b.price;
                if (sortOrder === "Price: High to Low") return b.price - a.price;
                if (sortOrder === "Popularity") return Number(b.rating) - Number(a.rating);
                return 0;
            });
    }, [listings, searchQuery, selectedCategory, sortOrder, activeBedrooms, activeBeds, activePropType]);

    const handleSearchChange = (e) => {
        const val = e.target.value;
        setDestinationInput(val);
        if (val.trim()) {
            setSearchParams({ destination: val.trim() });
        } else {
            searchParams.delete("destination");
            setSearchParams(searchParams);
        }
    };

    const handleCategoryChipSelect = (cat) => {
        setSelectedCategory(cat);
        if (cat === "All Stays") {
            searchParams.delete("category");
        } else {
            searchParams.set("category", cat);
        }
        setSearchParams(searchParams);
    };

    const applyDrawerFilters = () => {
        setActiveBedrooms(tempBedrooms);
        setActiveBeds(tempBeds);
        setActivePropType(selectedPropType);
        setIsFilterDrawerOpen(false);
    };

    const clearDrawerFilters = () => {
        setTempBedrooms(1);
        setTempBeds(2);
        setSelectedPropType("House");
        setActiveBedrooms(null);
        setActiveBeds(null);
        setActivePropType(null);
        setIsFilterDrawerOpen(false);
    };

    return (
        <motion.main
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="home-main container"
            style={{ paddingLeft: "16px", paddingRight: "16px" }}
        >
            {/* Header filters & Controls */}
            <section className="sticky top-20" style={{ backgroundColor: "var(--color-bg-warm)", zIndex: 80, paddingTop: "12px", paddingBottom: "12px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
                        {/* Search Pill */}
                        <div className="glass-pill" style={{ display: "flex", alignItems: "center", padding: "4px 16px", borderRadius: "var(--radius-full)", width: "100%", maxWidth: "420px", border: "1px solid var(--color-border)" }}>
                            <span className="material-symbols-outlined text-primary" style={{ marginRight: "8px" }}>location_on</span>
                            <input
                                placeholder="Where to, explorer?"
                                className="search-segment-input"
                                type="text"
                                value={destinationInput}
                                onChange={handleSearchChange}
                                style={{ padding: "10px 0" }}
                            />
                        </div>

                        {/* Sorting & Filter Actions */}
                        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                            <button
                                onClick={() => setIsFilterDrawerOpen(true)}
                                className="btn-secondary"
                                style={{ borderRadius: "var(--radius-full)", height: "48px" }}
                            >
                                <span className="material-symbols-outlined">tune</span>
                                Filters
                                {(activeBedrooms || activeBeds || activePropType) && (
                                    <span style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "var(--color-primary)", display: "inline-block", marginLeft: "4px" }}></span>
                                )}
                            </button>

                            <div className="relative">
                                <select
                                    value={sortOrder}
                                    onChange={(e) => setSortOrder(e.target.value)}
                                    className="form-input"
                                    style={{ borderRadius: "var(--radius-full)", height: "48px", paddingRight: "36px", paddingLeft: "20px", fontWeight: "bold" }}
                                >
                                    <option>Popularity</option>
                                    <option>Price: Low to High</option>
                                    <option>Price: High to Low</option>
                                </select>
                            </div>

                            {/* View Switchers (Desktop only) */}
                            <div className="hidden md:flex" style={{ border: "1px solid var(--color-border)", borderRadius: "var(--radius-full)", overflow: "hidden" }}>
                                <button
                                    onClick={() => setViewMode("split")}
                                    className={`btn-secondary ${viewMode === "split" ? "active" : ""}`}
                                    style={{ border: "none", borderRadius: 0, padding: "12px 18px", borderRight: "1px solid var(--color-border)" }}
                                >
                                    Split View
                                </button>
                                <button
                                    onClick={() => setViewMode("grid")}
                                    className={`btn-secondary ${viewMode === "grid" ? "active" : ""}`}
                                    style={{ border: "none", borderRadius: 0, padding: "12px 18px" }}
                                >
                                    Grid View
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Horizontal Categories Chip Slider */}
                    <div className="hide-scrollbar" style={{ overflowX: "auto", display: "flex", gap: "12px", borderBottom: "1px solid var(--color-border-light)", paddingBottom: "12px" }}>
                        {["All Stays", "Beachfront", "Cabins", "Luxe", "Mountains", "Heritage", "Houseboats"].map((cat) => (
                            <button
                                key={cat}
                                onClick={() => handleCategoryChipSelect(cat)}
                                className={`category-chip ${selectedCategory === cat ? "active" : ""}`}
                                style={{ border: "none", cursor: "pointer", fontSize: "0.85rem", padding: "8px 18px", borderRadius: "var(--radius-full)", backgroundColor: selectedCategory === cat ? "var(--color-primary-light)" : "var(--color-surface-low)" }}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {/* Split Screen Layout (Left Stays / Right Interactive Leaflet Map) */}
            <div style={{ display: "grid", gridTemplateColumns: viewMode === "split" ? "1.2fr 1fr" : "1fr", gap: "40px", marginTop: "24px" }}>
                {/* Stays List */}
                <div style={{ textAlign: "left" }}>
                    {isLoading ? (
                        <div style={{ textAlign: "center", padding: "80px 0" }}>
                            <p style={{ color: "var(--color-neutral-light)" }}>Loading curated stays across India...</p>
                        </div>
                    ) : filteredListings.length > 0 ? (
                        <div className="card-grid" style={{ gridTemplateColumns: viewMode === "split" ? "repeat(auto-fill, minmax(240px, 1fr))" : "repeat(auto-fill, minmax(260px, 1fr))" }}>
                            {filteredListings.map((stay) => (
                                <ListingCard key={stay._id} listing={stay} />
                            ))}
                        </div>
                    ) : (
                        <div style={{ textAlign: "center", padding: "80px 24px", border: "2px dashed var(--color-border-light)", borderRadius: "var(--radius-xl)" }}>
                            <span className="material-symbols-outlined" style={{ fontSize: "3.5rem", color: "var(--color-neutral-light)" }}>travel_explore</span>
                            <h3 style={{ margin: "16px 0 8px" }}>No stays found</h3>
                            <p style={{ color: "var(--color-neutral-light)", marginBottom: "24px" }}>Try removing filters or entering another search criteria.</p>
                            <button
                                onClick={() => {
                                    setSearchParams({});
                                    clearDrawerFilters();
                                }}
                                className="btn-primary"
                            >
                                Reset Filters
                            </button>
                        </div>
                    )}
                </div>

                {/* Right Interactive Leaflet Map (Hidden on mobile or split view toggle off) */}
                {viewMode === "split" && (
                    <div className="hidden md:block" style={{ height: "calc(100vh - 220px)", position: "sticky", top: "200px", borderRadius: "var(--radius-xl)", overflow: "hidden", border: "1px solid var(--color-border)" }}>
                        <MapContainer
                            center={[20.5937, 78.9629]} // Center of India
                            zoom={5}
                            style={{ height: "100%", width: "100%" }}
                        >
                            <TileLayer
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            />
                            {filteredListings.map((stay) => (
                                <Marker
                                    key={stay._id}
                                    position={[stay.coordinates.lat || 20.5937, stay.coordinates.lng || 78.9629]}
                                >
                                    <Popup>
                                        <div style={{ textAlign: "left", width: "180px", cursor: "pointer" }} onClick={() => navigate(`/listing/${stay._id}`)}>
                                            <img
                                                src={stay.image}
                                                alt={stay.title}
                                                style={{ width: "100%", height: "90px", objectFit: "cover", borderRadius: "var(--radius-sm)", marginBottom: "8px" }}
                                            />
                                            <h4 style={{ fontSize: "0.85rem", fontWeight: "bold", margin: "0 0 4px" }} className="text-truncate">{stay.title}</h4>
                                            <p style={{ fontSize: "0.78rem", margin: "0", color: "var(--color-primary)", fontWeight: "bold" }}>₹{Number(stay.price).toLocaleString("en-IN")} / night</p>
                                        </div>
                                    </Popup>
                                </Marker>
                            ))}
                        </MapContainer>
                    </div>
                )}
            </div>

            {/* Sliding filter counters drawer overlay */}
            <div className={`fixed inset-0 z-[150] transition-all duration-300 ${isFilterDrawerOpen ? "visible opacity-100" : "invisible opacity-0"}`}>
                <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsFilterDrawerOpen(false)}></div>
                <div className={`absolute right-0 top-0 bottom-0 w-full max-w-[420px] bg-white dark:bg-surface flex flex-col shadow-2xl transition-transform duration-300 transform ${isFilterDrawerOpen ? "translate-x-0" : "translate-x-full"}`}>
                    
                    {/* Header */}
                    <div className="p-6 border-b border-outline-variant/20 flex justify-between items-center" style={{ textAlign: "left" }}>
                        <button className="material-symbols-outlined cursor-pointer hover:bg-surface-low p-2 rounded-full" onClick={() => setIsFilterDrawerOpen(false)}>
                            close
                        </button>
                        <h2 style={{ fontFamily: "var(--font-title)", fontWeight: 800, fontSize: "1.2rem", margin: 0 }}>Filter Criteria</h2>
                        <button onClick={clearDrawerFilters} className="text-primary font-bold" style={{ fontSize: "0.9rem" }}>Clear</button>
                    </div>

                    {/* Scrollable Filters */}
                    <div className="flex-1 overflow-y-auto p-6" style={{ display: "flex", flexDirection: "column", gap: "32px", textAlign: "left" }}>
                        {/* Histogram Visual Price range placeholder */}
                        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                            <h3 style={{ fontFamily: "var(--font-title)", fontWeight: 750, fontSize: "1.05rem" }}>Price Range Overview</h3>
                            <p style={{ fontSize: "0.82rem", color: "var(--color-neutral-light)" }}>Nightly base prices before local service taxes.</p>
                            <div style={{ height: "96px", backgroundColor: "var(--color-surface-low)", borderRadius: "var(--radius-md)", display: "flex", alignItems: "end", padding: "12px", gap: "2px" }}>
                                <div style={{ flex: 1, height: "20%", backgroundColor: "var(--color-border)", borderRadius: "2px" }}></div>
                                <div style={{ flex: 1, height: "40%", backgroundColor: "var(--color-border)", borderRadius: "2px" }}></div>
                                <div style={{ flex: 1, height: "70%", backgroundColor: "var(--color-primary-light)", borderRadius: "2px" }}></div>
                                <div style={{ flex: 1, height: "95%", backgroundColor: "var(--color-primary)", borderRadius: "2px" }}></div>
                                <div style={{ flex: 1, height: "80%", backgroundColor: "var(--color-primary)", borderRadius: "2px" }}></div>
                                <div style={{ flex: 1, height: "45%", backgroundColor: "var(--color-primary-light)", borderRadius: "2px" }}></div>
                                <div style={{ flex: 1, height: "25%", backgroundColor: "var(--color-border)", borderRadius: "2px" }}></div>
                            </div>
                        </div>

                        {/* Bedrooms/Beds inputs */}
                        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                            <h3 style={{ fontFamily: "var(--font-title)", fontWeight: 750, fontSize: "1.05rem" }}>Rooms and beds</h3>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <span style={{ fontWeight: 600, fontSize: "0.95rem" }}>Min Bedrooms</span>
                                <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
                                    <button onClick={() => setTempBedrooms(Math.max(1, tempBedrooms - 1))} className="btn-secondary" style={{ width: "36px", height: "36px", borderRadius: "50%", padding: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem", fontWeight: "bold" }}>-</button>
                                    <span style={{ fontWeight: "bold", fontSize: "1.1rem" }}>{tempBedrooms}</span>
                                    <button onClick={() => setTempBedrooms(tempBedrooms + 1)} className="btn-secondary" style={{ width: "36px", height: "36px", borderRadius: "50%", padding: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem", fontWeight: "bold" }}>+</button>
                                </div>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <span style={{ fontWeight: 600, fontSize: "0.95rem" }}>Min Beds</span>
                                <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
                                    <button onClick={() => setTempBeds(Math.max(1, tempBeds - 1))} className="btn-secondary" style={{ width: "36px", height: "36px", borderRadius: "50%", padding: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem", fontWeight: "bold" }}>-</button>
                                    <span style={{ fontWeight: "bold", fontSize: "1.1rem" }}>{tempBeds}</span>
                                    <button onClick={() => setTempBeds(tempBeds + 1)} className="btn-secondary" style={{ width: "36px", height: "36px", borderRadius: "50%", padding: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem", fontWeight: "bold" }}>+</button>
                                </div>
                            </div>
                        </div>

                        {/* Property selector */}
                        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                            <h3 style={{ fontFamily: "var(--font-title)", fontWeight: 750, fontSize: "1.05rem" }}>Property Type</h3>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                                {["House", "Cabin", "Apartment", "Hotel"].map((type) => (
                                    <button
                                        key={type}
                                        onClick={() => setSelectedPropType(type)}
                                        className="social-btn"
                                        style={{
                                            border: selectedPropType === type ? "2px solid var(--color-primary)" : "1px solid var(--color-border)",
                                            backgroundColor: selectedPropType === type ? "var(--color-primary-light)" : "transparent",
                                            color: selectedPropType === type ? "var(--color-primary)" : "var(--color-neutral-dark)",
                                            borderRadius: "var(--radius-md)",
                                            fontWeight: "bold",
                                            height: "54px"
                                        }}
                                    >
                                        {type}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Action button */}
                    <div className="p-6 border-t border-outline-variant/20 bg-white dark:bg-surface">
                        <button onClick={applyDrawerFilters} className="btn-primary" style={{ width: "100%", height: "54px", display: "flex", justifyContent: "center" }}>
                            Show Stays Results
                        </button>
                    </div>
                </div>
            </div>
        </motion.main>
    );
}
