import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import api from "../services/api";
import { useApp } from "../context/AppContext";

export default function Login() {
    const navigate = useNavigate();
    const { login } = useApp();
    const [activeTab, setActiveTab] = useState("signin");
    const [showPassword, setShowPassword] = useState(false);

    // Password strength indicator state
    const [passwordStrength, setPasswordStrength] = useState("");

    // React Hook Forms
    const { register, handleSubmit, formState: { errors }, watch } = useForm();

    const watchPassword = watch("password");

    const checkPasswordStrength = (pass) => {
        if (!pass) {
            setPasswordStrength("");
            return;
        }
        if (pass.length < 6) {
            setPasswordStrength("Weak (min 6 characters)");
        } else if (/[A-Z]/.test(pass) && /[0-9]/.test(pass) && /[^A-Za-z0-9]/.test(pass)) {
            setPasswordStrength("Strong portfolio-grade!");
        } else {
            setPasswordStrength("Moderate (try adding caps, numbers & symbols)");
        }
    };

    const handleFormSubmit = async (formData) => {
        const url = activeTab === "signin" ? "/api/auth/login" : "/api/auth/register";
        
        try {
            const { data } = await api.post(url, {
                username: formData.username,
                email: formData.email,
                password: formData.password,
                avatar: formData.avatar,
                role: formData.role
            });

            if (data?.success && data?.token) {
                login(data.data, data.token);
                toast.success(`Success! Welcome to Wanderlust.`, {
                    style: { borderRadius: "12px", background: "#222222", color: "#ffffff" }
                });
                navigate("/");
            } else if (data?.success) {
                toast.success("Account created successfully! Please sign in.");
                setActiveTab("signin");
            }
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="auth-page-split"
        >
            {/* Split Screen Image (Desktop) */}
            <div className="auth-split-image">
                <img
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuBWHEaR9I0hy1WQgPGB84x3JUkvDhdvTPdHxbKHlyixiy44PaXE-0Yn-ZRXXvnkSbiuilK7KkJKPqr2lvIhka_nRsn2zWYLb6xmybnfrwOEH2HJDptzbsLpl6ej_2WeE4aIwsDXbl3hZL7mTYct1MRpsTdiGfjjZeAK1qHL4gUI1Owd4jIH8LRIldygpBNYMn6tw4r58NXz5sKvcC-Kkk78Lx24rTMAHujJlFa82jM4uCRHAPP-JfVSrbWUb-cFPPpiBv3Vdd9EFc0"
                    alt="Ancient Mughal Haveli at Sunset"
                />
                <div className="auth-split-overlay">
                    <h2 className="auth-split-title">Wanderlust</h2>
                    <p className="auth-split-subtitle">Discover the hidden gems of India, from Himalayan cedar log cabins to royal heritage havelis.</p>
                </div>
            </div>

            {/* Split Screen Forms Panel */}
            <main className="auth-split-form-panel">
                <div className="auth-panel-card">
                    {/* Tab Navigation selectors */}
                    <div className="auth-tab-row">
                        <button
                            type="button"
                            onClick={() => setActiveTab("signin")}
                            className={`auth-tab-btn ${activeTab === "signin" ? "active" : ""}`}
                        >
                            Sign In
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab("signup")}
                            className={`auth-tab-btn ${activeTab === "signup" ? "active" : ""}`}
                        >
                            Sign Up
                        </button>
                    </div>

                    <h2 className="auth-card-title">
                        {activeTab === "signin" ? "Welcome back" : "Create account"}
                    </h2>
                    <p className="auth-card-subtitle">
                        {activeTab === "signin"
                            ? "Enter your details to access your dashboard"
                            : "Join our startup community of travel hosts & explorers"}
                    </p>

                    <form onSubmit={handleSubmit(handleFormSubmit)}>
                        {/* Full Name field (Sign Up only) */}
                        {activeTab === "signup" && (
                            <div className="form-group-item">
                                <label className="form-group-label">Full Name</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="Your username"
                                    {...register("username", { required: "Username is required" })}
                                />
                                {errors.username && <span className="validation-error">{errors.username.message}</span>}
                            </div>
                        )}

                        {/* Email field */}
                        <div className="form-group-item">
                            <label className="form-group-label">Email Address</label>
                            <input
                                type="email"
                                className="form-input"
                                placeholder="name@example.com"
                                {...register("email", { required: "Email is required" })}
                            />
                            {errors.email && <span className="validation-error">{errors.email.message}</span>}
                        </div>

                        {/* Avatar Image URL field (Sign Up only) */}
                        {activeTab === "signup" && (
                            <div className="form-group-item">
                                <label className="form-group-label">Avatar Profile Image URL</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="https://example.com/avatar.jpg"
                                    {...register("avatar")}
                                />
                            </div>
                        )}

                        {/* Role selection (Sign Up only) */}
                        {activeTab === "signup" && (
                            <div className="form-group-item">
                                <label className="form-group-label">Account Role</label>
                                <select className="form-input font-semibold" {...register("role", { required: true })}>
                                    <option value="user">Explorer (Browse & Book)</option>
                                    <option value="host">Host (List properties & Earn)</option>
                                </select>
                            </div>
                        )}

                        {/* Password field */}
                        <div className="form-group-item">
                            <label className="form-group-label">Password</label>
                            <div className="password-input-wrapper">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    className="form-input"
                                    placeholder="••••••••"
                                    {...register("password", {
                                        required: "Password is required",
                                        minLength: { value: 6, message: "Password must be at least 6 characters" }
                                    })}
                                    onChange={(e) => {
                                        register("password").onChange(e);
                                        checkPasswordStrength(e.target.value);
                                    }}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="password-toggle-btn"
                                >
                                    <span className="material-symbols-outlined">
                                        {showPassword ? "visibility" : "visibility_off"}
                                    </span>
                                </button>
                            </div>
                            {errors.password && <span className="validation-error">{errors.password.message}</span>}

                            {/* Password strength indicator */}
                            {activeTab === "signup" && passwordStrength && (
                                <div style={{ fontSize: "0.75rem", fontWeight: "bold", marginTop: "6px", color: passwordStrength.includes("Weak") ? "var(--color-error)" : "var(--color-success)" }}>
                                    Password Strength: {passwordStrength}
                                </div>
                            )}
                        </div>

                        <button type="submit" className="btn-primary" style={{ width: "100%", height: "52px", display: "flex", justifyContent: "center", marginTop: "24px" }}>
                            {activeTab === "signin" ? "Sign In" : "Create Account"}
                        </button>
                    </form>

                    {/* Social Logins */}
                    <div className="social-auth-row">
                        <div className="social-divider">
                            <hr className="social-divider-line" />
                            <span className="social-divider-text">Or continue with</span>
                        </div>
                        <div className="social-btn-grid">
                            <button onClick={() => toast.success("Google integration")} className="social-btn">
                                <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuDbaQLjNXCmZJsTQfB1GuzcUO4q3UKp1WM81xkxDCf8JBBXp4G9-lu23cudiNFS4tAhgpt0mdrpKRRD5o2FRm_CSqqZ0XtfDeHYHDR_sJsywvQPu4jAfEHSvj-jqvFDu3Lej7myC41CAmD4Ot04t80Y-8G8-fk_6nMyy52tDf81ThvtXI9U3PbcA659G6ozsAEFMDiwltlWeS7LImFnOnrzIX147yEu7GgIhz7kqJvArZbGYiNV685h5KPDrs8-5Q4IWMS_xKZ08y8" alt="Google" />
                                Google
                            </button>
                            <button onClick={() => toast.success("Apple integration")} className="social-btn">
                                <span className="material-symbols-outlined" style={{ fontSize: "1.25rem" }}>smartphone</span>
                                Phone
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </motion.div>
    );
}
