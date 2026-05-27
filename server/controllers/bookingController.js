const Booking = require("../models/Booking");
const Listing = require("../models/Listing");
const AppError = require("../utils/AppError");

// @desc    Create listing reservation (Prevent double booking)
// @route   POST /api/bookings
// @access  Private
exports.createBooking = async (req, res, next) => {
    try {
        const { listingId, checkIn, checkOut, guests } = req.body;

        if (!listingId || !checkIn || !checkOut || !guests) {
            return next(new AppError("Missing check-in, check-out, listing ID, or guests count details.", 400));
        }

        const listing = await Listing.findById(listingId);
        if (!listing) {
            return next(new AppError("Listing stay not found", 404));
        }

        const start = new Date(checkIn);
        const end = new Date(checkOut);

        // Date sanity checks
        if (start.getTime() >= end.getTime()) {
            return next(new AppError("Check-out date must be after check-in date", 400));
        }

        const today = new Date();
        today.setHours(0,0,0,0);
        if (start.getTime() < today.getTime()) {
            return next(new AppError("Check-in date cannot be in the past", 400));
        }

        // DOUBLE BOOKING PREVENTION logic
        // Checks if any booking exists for this listing where checkIn < newCheckOut AND checkOut > newCheckIn AND status !== 'cancelled'
        const overlappingBooking = await Booking.findOne({
            listing: listingId,
            status: { $ne: "cancelled" },
            $and: [
                { checkIn: { $lt: end } },
                { checkOut: { $gt: start } }
            ]
        });

        if (overlappingBooking) {
            return next(new AppError("This stay is already booked for the selected dates. Please try other dates.", 409));
        }

        // Calculations
        const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600 * 24));
        const baseCost = listing.price * days;
        const serviceFee = Math.round(baseCost * 0.12);
        const totalPrice = baseCost + serviceFee;

        // Create booking
        const booking = await Booking.create({
            user: req.user.id,
            listing: listingId,
            checkIn: start,
            checkOut: end,
            guests: Number(guests),
            totalPrice,
            status: "pending"
        });

        res.status(201).json({
            success: true,
            message: "Booking reserved successfully",
            data: booking
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get user's personal bookings
// @route   GET /api/bookings/my-bookings
// @access  Private
exports.getMyBookings = async (req, res, next) => {
    try {
        const bookings = await Booking.find({ user: req.user.id })
            .populate("listing")
            .sort("-createdAt");

        res.status(200).json({
            success: true,
            data: bookings
        });
    } catch (error) {
        next(error);
    }
};
