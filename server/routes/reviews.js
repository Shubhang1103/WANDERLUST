const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController");
const protect = require("../middleware/auth");

// Protected CRUD review routes
router.post("/", protect, reviewController.addReview);
router.put("/:id", protect, reviewController.updateReview);
router.delete("/:id", protect, reviewController.deleteReview);

module.exports = router;
