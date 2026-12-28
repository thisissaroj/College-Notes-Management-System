const express = require("express");
const db = require("../config/db");
const createHealthCheckHandler = require("../utils/healthCheck");

const router = express.Router();

router.get("/", createHealthCheckHandler(db));

module.exports = router;
