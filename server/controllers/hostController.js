const Listing = require("../models/Listing");
const Booking = require("../models/Booking");
const AppError = require("../utils/AppError");

// @desc    Get Host Dashboard Statistics
// @route   GET /api/host/stats
// @access  Private (Host or Admin only)
exports.getHostStats = async (req, res, next) => {
    try {
        if (req.user.role !== "host" && req.user.role !== "admin") {
            return next(new AppError("Access denied. Host role required.", 403));
        }

        // Fetch listings owned by this host
        const myListings = await Listing.find({ owner: req.user.id });
        const myListingsCount = myListings.length;
        const myListingsIds = myListings.map(l => l._id);

        // Fetch bookings reserved for the host's listings
        const myBookings = await Booking.find({
            listing: { $in: myListingsIds },
            status: { $ne: "cancelled" }
        }).populate("user", "username email").populate("listing", "title price image");

        const myBookingsCount = myBookings.length;

        // Calculate host's total revenue
        const revenue = myBookings.reduce((sum, item) => sum + item.totalPrice, 0);

        // Fetch recent reservations (limit 5)
        const recentReservations = await Booking.find({
            listing: { $in: myListingsIds }
        })
        .populate("user", "username email")
        .populate("listing", "title location")
        .sort("-createdAt")
        .limit(5);

        res.status(200).json({
            success: true,
            data: {
                listingsCount: myListingsCount,
                bookingsCount: myBookingsCount,
                revenue,
                recentReservations,
                bookings: myBookings,
                listings: myListings
            }
        });
    } catch (error) {
        next(error);
    }
};

