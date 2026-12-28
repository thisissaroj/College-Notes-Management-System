const createHealthCheckHandler = (db) => (req, res) => {
    db.query("SELECT 1", (error) => {
        if (error) {
            return res.status(503).json({
                success: false,
                status: "unhealthy",
                message: "Database connection unavailable."
            });
        }

        return res.status(200).json({
            success: true,
            status: "healthy",
            message: "API and database are operational."
        });
    });
};

module.exports = createHealthCheckHandler;
