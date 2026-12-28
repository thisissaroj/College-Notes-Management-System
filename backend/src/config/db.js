require("dotenv").config();

const mysql = require("mysql2");

const validateDatabaseEnvironment = require("../utils/databaseConfig");
const databaseValidation = validateDatabaseEnvironment();

if (!databaseValidation.valid) {
    throw new Error(
        `Missing required database environment variables: ${databaseValidation.missing.join(", ")}`
    );
}

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    waitForConnections: true,   
    allowPublicKeyRetrieval: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = db;