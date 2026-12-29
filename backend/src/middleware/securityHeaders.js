const securityHeaders = (req, res, next) => {
    res.set({
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "X-Permitted-Cross-Domain-Policies": "none",
        "X-DNS-Prefetch-Control": "off",
        "X-Download-Options": "noopen",
        "Permissions-Policy": "camera=(), microphone=(), geolocation=()"
    });

    next();
};

module.exports = securityHeaders;
