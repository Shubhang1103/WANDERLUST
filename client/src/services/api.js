import axios from "axios";
import toast from "react-hot-toast";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

// Reusable Axios Instance
const api = axios.create({
    baseURL: API_URL,
    headers: {
        "Content-Type": "application/json"
    }
});

// Request Interceptor: Automatically inject Bearer JWT from localStorage
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response Interceptor: Intercept errors globally and display dynamic Toasts
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const message = error.response?.data?.message || "An unexpected error occurred. Please try again.";
        
        // Suppress toasts on silent background checks, otherwise show toast
        if (error.config && !error.config.silent) {
            toast.error(message, {
                style: {
                    borderRadius: "12px",
                    background: "#222222",
                    color: "#ffffff",
                    fontFamily: "Plus Jakarta Sans",
                    fontWeight: "600"
                }
            });
        }
        
        return Promise.reject(error);
    }
);

export default api;
export { API_URL };
