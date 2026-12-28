const errorHandler = (err, req, res, next) => {
    console.error(err.stack);

    const uploadStatusCode = err.name === "MulterError"
        ? (err.code === "LIMIT_FILE_SIZE" ? 413 : 400)
        : null;
    const hasValidStatusCode = Number.isInteger(err.statusCode) &&
        err.statusCode >= 400 &&
        err.statusCode <= 599;
    const statusCode = hasValidStatusCode
        ? err.statusCode
        : uploadStatusCode || 500;
    const message = statusCode >= 500
        ? "Internal Server Error"
        : err.message || "Request failed";

    res.status(statusCode).json({
        success: false,
        message
    });
};

module.exports = errorHandler;
