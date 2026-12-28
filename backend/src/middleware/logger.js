const logger = (req, res, next) => {
    const requestPath = req.path || (req.url || "").split("?")[0];

    console.log(
        new Date().toISOString() + " - " + req.method + " " + requestPath
    );

    next();
};

module.exports = logger;
