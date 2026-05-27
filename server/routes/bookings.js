const express = require("express");
const router = express.Router();
const bookingController = require("../controllers/bookingController");
const protect = require("../middleware/auth");

// Protected reservation routes
router.post("/", protect, bookingController.createBooking);
router.get("/my-bookings", protect, bookingController.getMyBookings);

module.exports = router;
