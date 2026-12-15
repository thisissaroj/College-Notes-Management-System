const express = require("express");
const db = require("./src/config/db");
const cors = require("cors");
require("dotenv").config();

const logger = require("./src/middleware/logger");
const notFound = require("./src/middleware/notFound");
const errorHandler = require("./src/middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());
app.use(logger);
app.use("/api/auth", require("./src/routes/authRoutes"));
app.use("/api/notes", require("./src/routes/notesRoutes"));

// Home route
app.get("/", (req, res) => {
    res.send("College Notes Management System API is running!");
});

// Not Found Middleware (must come after routes)
app.use(notFound);
app.use(errorHandler);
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