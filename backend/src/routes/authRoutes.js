
const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");
const noStore = require("../middleware/noStore");

const {
    uploadProfilePicture
} = require("../middleware/uploadMiddleware");

const router = express.Router();

// Prevent authentication responses from being cached
router.use(noStore);

// ================= REGISTER =================

router.post(
    "/register",
    uploadProfilePicture,
    async (req, res) => {
        try {
            const { name, email, password } = req.body;

            // Profile picture is mandatory
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: "Profile picture is required."
                });
            }

            // Validate required fields
            if (!name || !email || !password) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide name, email and password."
                });
            }

            if (password.length < 6) {
                return res.status(400).json({
                    success: false,
                    message: "Password must contain at least 6 characters."
                });
            }

            // Check existing email
            const [existingUsers] = await db.promise().query(
                "SELECT id FROM users WHERE email = ?",
                [email]
            );

            if (existingUsers.length > 0) {
                return res.status(409).json({
                    success: false,
                    message: "Email is already registered."
                });
            }

            // Encrypt password
            const hashedPassword = await bcrypt.hash(password, 10);

            // Save profile picture path
            const profilePicture =
                `/uploads/profiles/${req.file.filename}`;

            // Insert new user
            const [result] = await db.promise().query(
                `INSERT INTO users
                (name, email, password, profile_picture)
                VALUES (?, ?, ?, ?)`,
                [
                    name,
                    email,
                    hashedPassword,
                    profilePicture
                ]
            );

            return res.status(201).json({
                success: true,
                message: "Registration successful!",
                userId: result.insertId,
                profile_picture: profilePicture
            });

        } catch (error) {
            console.error("REGISTRATION ERROR:", error);

            return res.status(500).json({
                success: false,
                message: "Registration failed."
            });
        }
    }
);

// ================= LOGIN =================

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide email and password."
            });
        }

        const [users] = await db.promise().query(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const user = users[0];

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                success: false,
                message: "JWT_SECRET is missing."
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        return res.status(200).json({
            success: true,
            message: "Login successful!",
            token: token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                created_at: user.created_at,
                profile_picture: user.profile_picture
            }
        });

    } catch (error) {
        console.error("LOGIN ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Login failed."
        });
    }
});

// ================= GET PROFILE =================

router.get("/profile", authMiddleware, async (req, res) => {
    try {
        const [users] = await db.promise().query(
            `SELECT id, name, email, role,
            created_at, profile_picture
            FROM users WHERE id = ?`,
            [req.user.id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        return res.status(200).json({
            success: true,
            user: users[0]
        });

    } catch (error) {
        console.error("PROFILE ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Could not retrieve profile."
        });
    }
});

module.exports = router;
