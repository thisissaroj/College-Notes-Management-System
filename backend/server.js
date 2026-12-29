const express = require("express");
const path = require("path");
const db = require("./src/config/db");
const cors = require("cors");

require("dotenv").config();

const { createCorsOptions } = require("./src/config/corsOptions");
const logger = require("./src/middleware/logger");
const securityHeaders = require("./src/middleware/securityHeaders");
const notFound = require("./src/middleware/notFound");
const errorHandler = require("./src/middleware/errorHandler");
const authMiddleware = require("./src/middleware/authMiddleware");
const noStore = require("./src/middleware/noStore");

const app = express();

// Do not expose the Express framework through the default response header.
app.disable("x-powered-by");

// Basic middleware
app.use(cors(createCorsOptions()));
app.use(securityHeaders);
app.use(express.json());
app.use(logger);

// Serve profile pictures
app.use(
    "/uploads/profiles",
    express.static(
        path.join(__dirname, "uploads", "profiles")
    )
);

// Protect academic documents with JWT authentication
app.use(
    "/uploads/notes",
    noStore,
    authMiddleware,
    express.static(
        path.join(__dirname, "uploads", "notes")
    )
);

// Health check
app.use("/api/health", require("./src/routes/healthRoutes"));

// API routes
app.use("/api/auth", require("./src/routes/authRoutes"));
app.use("/api/notes", require("./src/routes/notesRoutes"));

// Home route
app.get("/", (req, res) => {
    res.send("College Notes Management System API is running!");
});

// Not Found Middleware
app.use(notFound);

// Error Handler
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);

    db.query("SELECT 1", (err) => {
        if (err) {
            console.error("MySQL connection failed:", err.message);
        } else {
            console.log("MySQL connected successfully!");
        }
    });
});
