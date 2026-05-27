import React, { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import api from "../services/api";
import { useApp } from "../context/AppContext";

export default function EditListing() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useApp();
    const [isLoading, setIsLoading] = useState(true);
    const [selectedAmenities, setSelectedAmenities] = useState([]);

    const { register, handleSubmit, setValue, formState: { errors }, watch } = useForm();

    const watchTitle = watch("title") || "";
    const watchLocation = watch("location") || "";
    const watchPrice = watch("price") || "";
    const watchImage = watch("image") || "";

    const categories = [
        "Beachfront",
        "Cabins",
        "Luxe",
        "Mountains",
        "Heritage",
        "Houseboats",
        "Jungles"
    ];

    const standardAmenities = [
        "High-Speed Wi-Fi",
        "Infinity Pool",
        "Air Conditioning",
        "Fully Equipped Kitchen",
        "Private Balcony",
        "Jacuzzi / Hot Tub",
        "Bonfire Spot",
        "Private Chef Available",
        "Free Valet Parking",
        "Pet Friendly"
    ];

    useEffect(() => {
        const fetchListing = async () => {
            try {
                const { data } = await api.get(`/api/listings/${id}`);
                if (data?.success && data?.data) {
                    const listing = data.data;
                    
                    // Verify ownership (unless admin)
                    if (user && user.role !== "admin" && listing.owner !== user.id && listing.owner?._id !== user.id) {
                        toast.error("You are not authorized to edit this listing.");
                        navigate("/host");
                        return;
                    }

                    setValue("title", listing.title);
                    setValue("category", listing.category || "Beachfront");
                    setValue("price", listing.price);
                    setValue("image", listing.image);
                    setValue("secondaryImages", listing.images ? listing.images.join(", ") : "");
                    setValue("description", listing.description);
                    setValue("location", listing.location);
                    setValue("country", listing.country);
                    setValue("lat", listing.coordinates?.lat);
                    setValue("lng", listing.coordinates?.lng);
                    
                    setSelectedAmenities(listing.amenities || []);
                }
            } catch (err) {
                console.error("Failed to load listing stay details:", err.message);
                toast.error("Could not find the requested listing.");
                navigate("/host");
            } finally {
                setIsLoading(false);
            }
        };

        if (user) {
            fetchListing();
        }
    }, [id, user, setValue, navigate]);

    const toggleAmenity = (amenity) => {
        if (selectedAmenities.includes(amenity)) {
            setSelectedAmenities(selectedAmenities.filter(item => item !== amenity));
        } else {
            setSelectedAmenities([...selectedAmenities, amenity]);
        }
    };

    const handleFormSubmit = async (formData) => {
        try {
            let subImagesArray = [];
            if (formData.secondaryImages) {
                subImagesArray = formData.secondaryImages.split(",").map(url => url.trim()).filter(url => url !== "");
            }

            const payload = {
                title: formData.title,
                description: formData.description,
                price: Number(formData.price),
                location: formData.location,
                country: formData.country,
                image: formData.image,
                images: subImagesArray,
                category: formData.category,
                amenities: selectedAmenities,
                coordinates: {
                    lat: Number(formData.lat) || 20.5937,
                    lng: Number(formData.lng) || 78.9629
                }
            };

            const { data } = await api.put(`/api/listings/${id}`, payload);
            if (data?.success) {
                toast.success("Listing updated successfully!", {
                    style: { borderRadius: "12px", background: "#222222", color: "#ffffff" }
                });
                navigate("/host");
            }
        } catch (err) {
            console.error("Failed to update listing stay:", err.message);
        }
    };

    if (!user) {
        return (
            <div className="flex-center" style={{ height: "60vh", flexDirection: "column", gap: "16px" }}>
                <p style={{ color: "var(--color-neutral-light)" }}>Please login to edit listing stays.</p>
                <Link to="/login" className="btn-primary">Go to Login</Link>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="flex-center" style={{ height: "60vh" }}>
                <p style={{ color: "var(--color-neutral-light)" }}>Loading property details...</p>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="stays-form-container"
        >
            <div style={{ marginBottom: "32px", display: "flex", alignItems: "center", gap: "12px" }}>
                <Link to="/host" className="btn-icon-only">
                    <span className="material-symbols-outlined">arrow_back</span>
                </Link>
                <div>
                    <span style={{ color: "var(--color-primary)", fontWeight: "bold", fontSize: "0.78rem", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                        Host Panel
                    </span>
                    <h1 style={{ fontFamily: "var(--font-title)", fontWeight: 850, fontSize: "2rem", marginTop: "4px" }}>
                        Edit Stay Listing
                    </h1>
                </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: "32px", alignItems: "start" }}>
                {/* Form fields */}
                <div className="stays-form-card">
                    <form onSubmit={handleSubmit(handleFormSubmit)}>
                        <div className="form-group-item">
                            <label className="form-group-label">Stay Title</label>
                            <input
                                type="text"
                                className="form-input"
                                placeholder="e.g. Royal Mughal Heritage Palace"
                                {...register("title", { required: "Stay title is required" })}
                            />
                            {errors.title && <span className="validation-error">{errors.title.message}</span>}
                        </div>

                        <div className="stays-form-grid-2">
                            <div className="form-group-item">
                                <label className="form-group-label">Category</label>
                                <select className="form-input font-semibold" {...register("category", { required: true })}>
                                    {categories.map(cat => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group-item">
                                <label className="form-group-label">Price per night (INR)</label>
                                <input
                                    type="number"
                                    className="form-input"
                                    placeholder="e.g. 15000"
                                    {...register("price", {
                                        required: "Price is required",
                                        min: { value: 500, message: "Price must be at least ₹500" }
                                    })}
                                />
                                {errors.price && <span className="validation-error">{errors.price.message}</span>}
                            </div>
                        </div>

                        <div className="form-group-item">
                            <label className="form-group-label">Primary Image URL</label>
                            <input
                                type="text"
                                className="form-input"
                                placeholder="https://images.unsplash.com/photo-..."
                                {...register("image", { required: "Primary cover image is required" })}
                            />
                            {errors.image && <span className="validation-error">{errors.image.message}</span>}
                        </div>

                        <div className="form-group-item">
                            <label className="form-group-label">Secondary Photo Gallery URLs (Comma separated)</label>
                            <textarea
                                className="form-input"
                                style={{ height: "70px", resize: "none" }}
                                placeholder="https://image1.com, https://image2.com"
                                {...register("secondaryImages")}
                            />
                        </div>

                        <div className="form-group-item">
                            <label className="form-group-label">Description</label>
                            <textarea
                                className="form-input"
                                style={{ height: "120px" }}
                                placeholder="Describe the atmosphere, aesthetics, historical significance, and design details of your gorgeous property..."
                                {...register("description", { required: "Description is required" })}
                            />
                            {errors.description && <span className="validation-error">{errors.description.message}</span>}
                        </div>

                        <div className="stays-form-grid-2">
                            <div className="form-group-item">
                                <label className="form-group-label">Location (City, State)</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="e.g. Udaipur, Rajasthan"
                                    {...register("location", { required: "Location is required" })}
                                />
                                {errors.location && <span className="validation-error">{errors.location.message}</span>}
                            </div>
                            <div className="form-group-item">
                                <label className="form-group-label">Country</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    defaultValue="India"
                                    {...register("country", { required: "Country is required" })}
                                />
                                {errors.country && <span className="validation-error">{errors.country.message}</span>}
                            </div>
                        </div>

                        <div className="stays-form-grid-2" style={{ borderTop: "1px solid var(--color-border-light)", paddingTop: "20px", marginTop: "12px" }}>
                            <div className="form-group-item">
                                <label className="form-group-label">Latitude Coordinate (Optional)</label>
                                <input
                                    type="number"
                                    step="0.0001"
                                    className="form-input"
                                    placeholder="e.g. 24.5854"
                                    {...register("lat")}
                                />
                            </div>
                            <div className="form-group-item">
                                <label className="form-group-label">Longitude Coordinate (Optional)</label>
                                <input
                                    type="number"
                                    step="0.0001"
                                    className="form-input"
                                    placeholder="e.g. 73.7125"
                                    {...register("lng")}
                                />
                            </div>
                        </div>

                        {/* Amenities Checkboxes */}
                        <div style={{ marginTop: "12px", borderTop: "1px solid var(--color-border-light)", paddingTop: "20px" }}>
                            <label className="form-group-label" style={{ marginBottom: "14px" }}>Available Amenities & Services</label>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                                {standardAmenities.map(amenity => (
                                    <label
                                        key={amenity}
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "10px",
                                            fontSize: "0.85rem",
                                            color: "var(--color-neutral-medium)",
                                            cursor: "pointer",
                                            fontWeight: "500"
                                        }}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selectedAmenities.includes(amenity)}
                                            onChange={() => toggleAmenity(amenity)}
                                            style={{
                                                accentColor: "var(--color-primary)",
                                                width: "16px",
                                                height: "16px"
                                            }}
                                        />
                                        {amenity}
                                    </label>
                                ))}
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn-primary"
                            style={{
                                width: "100%",
                                height: "52px",
                                display: "flex",
                                justifyContent: "center",
                                alignItems: "center",
                                marginTop: "32px",
                                fontSize: "1rem",
                                gap: "8px"
                            }}
                        >
                            <span className="material-symbols-outlined">save</span>
                            Save Modifications
                        </button>
                    </form>
                </div>

                {/* Card Live Preview Widget */}
                <div style={{ position: "sticky", top: "110px" }}>
                    <div style={{ padding: "16px 20px 8px", backgroundColor: "var(--color-primary-light)", color: "var(--color-primary)", borderRadius: "var(--radius-md) var(--radius-md) 0 0", fontSize: "0.78rem", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "0.08em", display: "flex", alignItems: "center", gap: "8px" }}>
                        <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>visibility</span>
                        Live Preview Card
                    </div>
                    <div
                        className="listing-card"
                        style={{
                            borderTopLeftRadius: 0,
                            borderTopRightRadius: 0,
                            boxShadow: "var(--shadow-md)"
                        }}
                    >
                        <div className="card-img-wrapper" style={{ height: "220px" }}>
                            <img
                                src={watchImage || "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=600"}
                                alt="Stay Preview"
                                className="card-img"
                                onError={(e) => {
                                    e.target.src = "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=600";
                                }}
                            />
                        </div>
                        <div className="card-details">
                            <div className="card-info">
                                <h3 className="card-title text-truncate" style={{ maxWidth: "260px" }}>{watchTitle || "Stay Title"}</h3>
                                <p className="card-location">{watchLocation || "Goa, India"}</p>
                                <p className="card-price">
                                    ₹{Number(watchPrice || 0).toLocaleString("en-IN")} <span>night</span>
                                </p>
                            </div>
                            <div className="card-rating">
                                <span className="material-symbols-outlined rating-star" style={{ color: "#ffb100" }}>star</span>
                                <span>Modify</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
