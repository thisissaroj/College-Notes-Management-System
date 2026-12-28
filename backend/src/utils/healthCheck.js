const createHealthCheckHandler = (db) => (req, res) => {
    try {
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
    } catch (error) {
        return res.status(503).json({
            success: false,
            status: "unhealthy",
            message: "Database connection unavailable."
        });
    }
};

module.exports = createHealthCheckHandler;
