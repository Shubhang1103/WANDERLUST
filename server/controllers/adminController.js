const User = require("../models/User");
const Listing = require("../models/Listing");
const Booking = require("../models/Booking");
const AppError = require("../utils/AppError");

// @desc    Get Admin Panel Statistics and Revenue overview
// @route   GET /api/admin/stats
// @access  Private (Admin only)
exports.getAdminStats = async (req, res, next) => {
    try {
        if (req.user.role !== "admin") {
            return next(new AppError("Access denied. Admin role required.", 403));
        }

        const totalUsers = await User.countDocuments();
        const totalListings = await Listing.countDocuments();
        const totalBookings = await Booking.countDocuments();

        // Calculate total booking revenues
        const bookings = await Booking.find({ status: { $ne: "cancelled" } });
        const revenue = bookings.reduce((sum, item) => sum + item.totalPrice, 0);

        // Fetch recent bookings (limit 5)
        const recentBookings = await Booking.find()
            .populate("user", "username email")
            .populate("listing", "title location")
            .sort("-createdAt")
            .limit(5);

        res.status(200).json({
            success: true,
            data: {
                totalUsers,
                totalListings,
                totalBookings,
                revenue,
                recentBookings
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all users list
// @route   GET /api/admin/users
// @access  Private (Admin only)
exports.getAllUsers = async (req, res, next) => {
    try {
        if (req.user.role !== "admin") {
            return next(new AppError("Access denied. Admin role required.", 403));
        }

        const users = await User.find().sort("-createdAt");

        res.status(200).json({
            success: true,
            data: users
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Change user role
// @route   PUT /api/admin/users/:id/role
// @access  Private (Admin only)
exports.changeUserRole = async (req, res, next) => {
    try {
        if (req.user.role !== "admin") {
            return next(new AppError("Access denied. Admin role required.", 403));
        }

        const { role } = req.body;
        if (!role || !["user", "host", "admin"].includes(role)) {
            return next(new AppError("Invalid user role parameter", 400));
        }

        const user = await User.findById(req.params.id);
        if (!user) {
            return next(new AppError("User not found", 404));
        }

        user.role = role;
        await user.save();

        res.status(200).json({
            success: true,
            message: `User role updated to ${role} successfully`,
            data: user
        });
    } catch (error) {
        next(error);
    }
};
