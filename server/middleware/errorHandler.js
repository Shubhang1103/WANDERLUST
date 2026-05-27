const errorHandler = (error, req, res, next) => {
    console.log(error);

    if (error.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    if (error.code === 11000) {
        return res.status(409).json({
            success: false,
            message: "Duplicate field value entered"
        });
    }

    res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || "Server error"
    });
};

module.exports = errorHandler;
