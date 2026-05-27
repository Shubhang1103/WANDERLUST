const express = require("express");
const router = express.Router();
const listingController = require("../controllers/listingController");
const protect = require("../middleware/auth");

// Public routes
router.get("/", listingController.getAllListings);
router.get("/:id", listingController.getListingById);

// Protected routes (Host or Admin only for creation; owner only for updates)
router.post("/", protect, listingController.createListing);
router.put("/:id", protect, listingController.updateListing);
router.delete("/:id", protect, listingController.deleteListing);

module.exports = router;