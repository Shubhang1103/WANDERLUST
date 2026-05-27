const jwt = require("jsonwebtoken");

const User = require("../models/User");
const AppError = require("../utils/AppError");

const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw new AppError("Authorization token is required", 401);
        }

        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET || process.env.SECRET || "supersecretkey");

        const user = await User.findById(decoded.id);

        if (!user) {
            throw new AppError("User no longer exists", 401);
        }

        req.user = user;
        next();
    } catch (error) {
        if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
            return next(new AppError("Invalid or expired token", 401));
        }

        next(error);
    }
};

module.exports = protect;
