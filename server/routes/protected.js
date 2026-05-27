const express = require("express");
const router = express.Router();

const protect = require("../middleware/auth");

router.get("/dashboard", protect, (req, res) => {
    res.status(200).json({
        success: true,
        message: "Protected dashboard data",
        user: {
            id: req.user._id,
            username: req.user.username,
            email: req.user.email
        }
    });
});

module.exports = router;
