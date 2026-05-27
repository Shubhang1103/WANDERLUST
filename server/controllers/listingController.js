const Listing = require("../models/Listing");
const AppError = require("../utils/AppError");

// @desc    Get all listings with advanced filtering, sorting, pagination, and search
// @route   GET /api/listings
// @access  Public
exports.getAllListings = async (req, res, next) => {
    try {
        const {
            location,
            category,
            priceMin,
            priceMax,
            guests,
            rating,
            amenities,
            sort,
            page = 1,
            limit = 20
        } = req.query;

        const query = {};

        // 1. Search by location (case-insensitive substring)
        if (location) {
            query.$or = [
                { location: { $regex: location, $options: "i" } },
                { country: { $regex: location, $options: "i" } }
            ];
        }

        // 2. Filter by category
        if (category && category !== "All Stays") {
            query.category = category;
        }

        // 3. Filter by price range
        if (priceMin || priceMax) {
            query.price = {};
            if (priceMin) query.price.$gte = Number(priceMin);
            if (priceMax) query.price.$lte = Number(priceMax);
        }

        // 4. Filter by minimum guests capacity
        if (guests) {
            query.guests = { $gte: Number(guests) };
        }

        // 5. Filter by minimum star rating
        if (rating) {
            query.rating = { $gte: Number(rating) };
        }

        // 6. Filter by amenities (match all selected amenities)
        if (amenities) {
            const amenitiesList = Array.isArray(amenities) ? amenities : amenities.split(",");
            query.amenities = { $all: amenitiesList };
        }

        // Pagination setup
        const parsedPage = Math.max(1, parseInt(page));
        const parsedLimit = Math.max(1, parseInt(limit));
        const skip = (parsedPage - 1) * parsedLimit;

        // Sorting configuration
        let sortQuery = "-createdAt"; // Default newest
        if (sort) {
            if (sort === "priceAsc") sortQuery = "price";
            if (sort === "priceDesc") sortQuery = "-price";
            if (sort === "rating") sortQuery = "-rating";
        }

        // Query database
        const listings = await Listing.find(query)
            .populate("owner", "username email avatar")
            .sort(sortQuery)
            .skip(skip)
            .limit(parsedLimit);

        const total = await Listing.countDocuments(query);

        res.status(200).json({
            success: true,
            total,
            page: parsedPage,
            limit: parsedLimit,
            data: listings
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get listing by id
// @route   GET /api/listings/:id
// @access  Public
exports.getListingById = async (req, res, next) => {
    try {
        const listing = await Listing.findById(req.params.id)
            .populate("owner", "username email avatar")
            .populate({
                path: "reviews",
                populate: { path: "user", select: "username email avatar" },
                options: { sort: { createdAt: -1 } }
            });

        if (!listing) {
            return next(new AppError("Listing stay not found", 404));
        }

        res.status(200).json({
            success: true,
            data: listing
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create listing (Host/Admin only)
// @route   POST /api/listings
// @access  Private (Host or Admin)
exports.createListing = async (req, res, next) => {
    try {
        // Enforce host or admin role checks
        if (req.user.role !== "host" && req.user.role !== "admin") {
            return next(new AppError("Unauthorized. Only hosts or admins can register stays.", 403));
        }

        const {
            title,
            description,
            price,
            location,
            country,
            image,
            images,
            category,
            amenities,
            coordinates
        } = req.body;

        const listing = await Listing.create({
            title,
            description,
            price: Number(price),
            location,
            country,
            image: image || undefined,
            images: images || [],
            category: category || "All Stays",
            amenities: amenities || [],
            coordinates: coordinates || { lat: 20.5937, lng: 78.9629 },
            owner: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Listing created successfully",
            data: listing
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update listing (Owner only)
// @route   PUT /api/listings/:id
// @access  Private (Owner only)
exports.updateListing = async (req, res, next) => {
    try {
        const listing = await Listing.findById(req.params.id);
        if (!listing) {
            return next(new AppError("Listing stay not found", 404));
        }

        // Verify ownership
        if (listing.owner.toString() !== req.user.id && req.user.role !== "admin") {
            return next(new AppError("Unauthorized. You do not own this listing", 403));
        }

        const {
            title,
            description,
            price,
            location,
            country,
            image,
            images,
            category,
            amenities,
            coordinates
        } = req.body;

        if (title) listing.title = title;
        if (description) listing.description = description;
        if (price) listing.price = Number(price);
        if (location) listing.location = location;
        if (country) listing.country = country;
        if (image) listing.image = image;
        if (images) listing.images = images;
        if (category) listing.category = category;
        if (amenities) listing.amenities = amenities;
        if (coordinates) listing.coordinates = coordinates;

        await listing.save();

        res.status(200).json({
            success: true,
            message: "Listing updated successfully",
            data: listing
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete listing (Owner only)
// @route   DELETE /api/listings/:id
// @access  Private (Owner only)
exports.deleteListing = async (req, res, next) => {
    try {
        const listing = await Listing.findById(req.params.id);
        if (!listing) {
            return next(new AppError("Listing stay not found", 404));
        }

        // Verify ownership
        if (listing.owner.toString() !== req.user.id && req.user.role !== "admin") {
            return next(new AppError("Unauthorized. You do not own this listing", 403));
        }

        await listing.deleteOne();

        res.status(200).json({
            success: true,
            message: "Listing deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};
