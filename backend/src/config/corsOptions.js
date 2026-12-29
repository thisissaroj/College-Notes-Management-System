const DEFAULT_ALLOWED_ORIGINS = ["http://localhost:5173"];

const parseAllowedOrigins = (value) => {
    if (typeof value !== "string" || value.trim() === "") {
        return [...DEFAULT_ALLOWED_ORIGINS];
    }

    return [...new Set(
        value
            .split(",")
            .map((origin) => origin.trim())
            .filter(Boolean)
    )];
};

const createCorsOptions = (allowedOrigins = parseAllowedOrigins(process.env.CORS_ORIGINS)) => ({
    origin: (origin, callback) => {
        // Requests without an Origin header (for example, local server tools)
        // are not browser cross-origin requests and remain allowed.
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(null, false);
    }
});

module.exports = {
    DEFAULT_ALLOWED_ORIGINS,
    parseAllowedOrigins,
    createCorsOptions
};
