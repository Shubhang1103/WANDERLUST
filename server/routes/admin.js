const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const protect = require("../middleware/auth");

// Protected Admin dashboard routes
router.get("/stats", protect, adminController.getAdminStats);
router.get("/users", protect, adminController.getAllUsers);
router.put("/users/:id/role", protect, adminController.changeUserRole);

module.exports = router;
