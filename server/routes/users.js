const express = require("express");
const router = express.Router();

const User = require("../models/User");
const protect = require("../middleware/auth");

// GET populated wishlist of logged-in user
router.get("/wishlist", protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).populate("wishlist");
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        res.status(200).json({
            success: true,
            data: user.wishlist
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// TOGGLE add/remove listing in wishlist
router.post("/wishlist/:id", protect, async (req, res) => {
    try {
        const listingId = req.params.id;
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const isFav = user.wishlist.includes(listingId);
        if (isFav) {
            // Remove
            user.wishlist = user.wishlist.filter(id => id.toString() !== listingId);
        } else {
            // Add
            user.wishlist.push(listingId);
        }

        await user.save();
        res.status(200).json({
            success: true,
            message: isFav ? "Listing removed from wishlist" : "Listing added to wishlist",
            data: user.wishlist
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
