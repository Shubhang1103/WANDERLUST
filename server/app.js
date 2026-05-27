require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const mongoSanitize = require("express-mongo-sanitize");
const rateLimit = require("express-rate-limit");

// Import route modules
const authRoutes = require("./routes/auth");
const listingRoutes = require("./routes/listings");
const userRoutes = require("./routes/users");
const bookingRoutes = require("./routes/bookings");
const reviewRoutes = require("./routes/reviews");
const adminRoutes = require("./routes/admin");
const hostRoutes = require("./routes/host");

// Import error handler middleware
const errorHandler = require("./middleware/errorHandler");

const app = express();

// 1. SECURITY MIDDLEWARE
// Helmet secures Express apps by setting various HTTP headers
app.use(helmet());

// Prevent NoSQL Injection attacks by stripping key names starting with $ or .
app.use(mongoSanitize());

// Enable Cross-Origin Resource Sharing
app.use(cors());

// Parse JSON request payloads
app.use(express.json());

// 2. RATE LIMITING
// Limits requests from same IP to protect against Brute Force / DDoS
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests from this IP. Please try again after 15 minutes."
    }
});
app.use("/api", apiLimiter);

// 3. API ROUTES MOUNTING
app.use("/api/auth", authRoutes);
app.use("/api/listings", listingRoutes);
app.use("/api/users", userRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/host", hostRoutes);

// Test endpoint
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Wanderlust MERN API is running securely."
    });
});

// 4. ROUTE NOT FOUND MIDDLEWARE
app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.originalUrl}`,
        data: null
    });
});

// 5. GLOBAL ERROR HANDLING MIDDLEWARE
app.use(errorHandler);

// MongoDB Database Connection (Supports MONGO_URI and Render's ATLASDB_URL)
const MONGO_URI = process.env.ATLASDB_URL || process.env.MONGO_URI || "mongodb://localhost:27017/wanderlust";
mongoose.connect(MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully");
    })
    .catch((err) => {
        console.error("Database connection failure:", err.message);
    });

// Server configuration
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
    console.log(`Server is running securely on port ${PORT}`);
});