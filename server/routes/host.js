const express = require("express");
const router = express.Router();
const hostController = require("../controllers/hostController");
const protect = require("../middleware/auth");

// Protected Host dashboard routes
router.get("/stats", protect, hostController.getHostStats);

module.exports = router;
