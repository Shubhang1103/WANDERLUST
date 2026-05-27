const Review = require("../models/Review");
const Listing = require("../models/Listing");
const AppError = require("../utils/AppError");

// Utility helper to update Listing rating and reviews list
const updateListingRating = async (listingId) => {
    const reviews = await Review.find({ listing: listingId });
    
    let averageRating = 0;
    if (reviews.length > 0) {
        const sum = reviews.reduce((acc, curr) => acc + curr.rating, 0);
        averageRating = Number((sum / reviews.length).toFixed(2));
    }

    const reviewIds = reviews.map(r => r._id);

    await Listing.findByIdAndUpdate(listingId, {
        rating: averageRating,
        reviews: reviewIds
    });
};

// @desc    Add review to listing
// @route   POST /api/reviews
// @access  Private
exports.addReview = async (req, res, next) => {
    try {
        const { listingId, rating, comment } = req.body;

        if (!listingId || !rating || !comment) {
            return next(new AppError("Listing ID, rating, and comment are required", 400));
        }

        const listing = await Listing.findById(listingId);
        if (!listing) {
            return next(new AppError("Listing stay not found", 404));
        }

        // Check if user already reviewed this listing
        const existingReview = await Review.findOne({ user: req.user.id, listing: listingId });
        if (existingReview) {
            return next(new AppError("You have already reviewed this stay listing", 400));
        }

        const review = await Review.create({
            user: req.user.id,
            listing: listingId,
            rating: Number(rating),
            comment
        });

        // Recalculate listing rating
        await updateListingRating(listingId);

        res.status(201).json({
            success: true,
            message: "Review added successfully",
            data: review
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update review (Owner only)
// @route   PUT /api/reviews/:id
// @access  Private
exports.updateReview = async (req, res, next) => {
    try {
        const review = await Review.findById(req.params.id);
        if (!review) {
            return next(new AppError("Review not found", 404));
        }

        // Verify ownership
        if (review.user.toString() !== req.user.id) {
            return next(new AppError("Unauthorized. You do not own this review", 403));
        }

        const { rating, comment } = req.body;
        if (rating) review.rating = Number(rating);
        if (comment) review.comment = comment;

        await review.save();

        // Recalculate listing rating
        await updateListingRating(review.listing);

        res.status(200).json({
            success: true,
            message: "Review updated successfully",
            data: review
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete review (Owner or Admin)
// @route   DELETE /api/reviews/:id
// @access  Private
exports.deleteReview = async (req, res, next) => {
    try {
        const review = await Review.findById(req.params.id);
        if (!review) {
            return next(new AppError("Review not found", 404));
        }

        // Verify ownership or admin
        if (review.user.toString() !== req.user.id && req.user.role !== "admin") {
            return next(new AppError("Unauthorized. You do not own this review", 403));
        }

        const listingId = review.listing;

        await review.deleteOne();

        // Recalculate listing rating
        await updateListingRating(listingId);

        res.status(200).json({
            success: true,
            message: "Review deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};
