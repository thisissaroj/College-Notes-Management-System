const errorHandler = (err, req, res, next) => {
    console.error(err.stack);

    const uploadStatusCode = err.name === "MulterError"
        ? (err.code === "LIMIT_FILE_SIZE" ? 413 : 400)
        : null;
    const errorStatusCode = Number.isInteger(err.statusCode)
        ? err.statusCode
        : err.status;
    const hasValidStatusCode = Number.isInteger(errorStatusCode) &&
        errorStatusCode >= 400 &&
        errorStatusCode <= 599;
    const statusCode = hasValidStatusCode
        ? errorStatusCode
        : uploadStatusCode || 500;
    const message = statusCode >= 500
        ? "Internal Server Error"
        : err.type === "entity.parse.failed"
            ? "Invalid JSON request body."
            : err.message || "Request failed";

    res.status(statusCode).json({
        success: false,
        message
    });
};

module.exports = errorHandler;
