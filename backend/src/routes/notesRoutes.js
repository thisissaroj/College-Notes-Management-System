
const express = require("express");
const fs = require("fs");
const db = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");
const { uploadNoteFile } = require("../middleware/uploadMiddleware");

const router = express.Router();

// Remove an uploaded file when its database operation does not succeed.
const removeUploadedFile = (file) => {
    if (!file) return;

    fs.unlink(file.path, (err) => {
        if (err && err.code !== "ENOENT") {
            console.error("UPLOADED FILE CLEANUP ERROR:", err.message);
        }
    });
};

// CREATE NOTE WITH PDF UPLOAD
router.post("/", authMiddleware, uploadNoteFile, (req, res) => {
    const { title, description } = req.body;

    if (!title || !title.trim() || !req.file) {
        removeUploadedFile(req.file);

        return res.status(400).json({
            success: false,
            message: "Title and PDF file are required."
        });
    }

    const fileName = req.file.originalname;
    const filePath = `/uploads/notes/${req.file.filename}`;

    const sql = `
        INSERT INTO notes
        (title, description, file_name, file_path, uploaded_by)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            title.trim(),
            description ? description.trim() : null,
            fileName,
            filePath,
            req.user.id
        ],
        (err, result) => {
            if (err) {
                console.error("CREATE NOTE ERROR:", err.message);
                removeUploadedFile(req.file);

                return res.status(500).json({
                    success: false,
                    message: "Failed to create note.",
                });
            }

            return res.status(201).json({
                success: true,
                message: "Note created successfully.",
                noteId: result.insertId,
                fileName,
                filePath
            });
        }
    );
});

// READ ALL NOTES
router.get("/", authMiddleware, (req, res) => {
    const sql = `
        SELECT
            notes.*,
            users.name AS uploaded_by_name
        FROM notes
        LEFT JOIN users
            ON notes.uploaded_by = users.id
        ORDER BY notes.created_at DESC
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.error("READ NOTES ERROR:", err.message);

            return res.status(500).json({
                success: false,
                message: "Failed to retrieve notes.",
            });
        }

        return res.status(200).json({
            success: true,
            notes: results
        });
    });
});

// UPDATE NOTE
router.put("/:id", authMiddleware, uploadNoteFile, (req, res) => {
    const { title, description } = req.body;
    const noteId = req.params.id;

    if (!title || !title.trim()) {
        removeUploadedFile(req.file);

        return res.status(400).json({
            success: false,
            message: "Note title is required."
        });
    }

    const fileName = req.file ? req.file.originalname : null;
    const filePath = req.file
        ? `/uploads/notes/${req.file.filename}`
        : null;

    const sql = `
        UPDATE notes
        SET
            title = ?,
            description = ?,
            file_name = COALESCE(?, file_name),
            file_path = COALESCE(?, file_path)
        WHERE id = ?
        AND (uploaded_by = ? OR ? = 'Admin')
    `;

    db.query(
        sql,
        [
            title.trim(),
            description ? description.trim() : null,
            fileName,
            filePath,
            noteId,
            req.user.id,
            req.user.role
        ],
        (err, result) => {
            if (err) {
                console.error("UPDATE NOTE ERROR:", err.message);
                removeUploadedFile(req.file);

                return res.status(500).json({
                    success: false,
                    message: "Failed to update note.",
                });
            }

            if (result.affectedRows === 0) {
                removeUploadedFile(req.file);

                return res.status(404).json({
                    success: false,
                    message: "Note not found or you are not authorised."
                });
            }

            return res.status(200).json({
                success: true,
                message: "Note updated successfully."
            });
        }
    );
});

// DELETE NOTE
router.delete("/:id", authMiddleware, (req, res) => {
    const noteId = req.params.id;

    const sql = `
        DELETE FROM notes
        WHERE id = ?
        AND (uploaded_by = ? OR ? = 'Admin')
    `;

    db.query(
        sql,
        [noteId, req.user.id, req.user.role],
        (err, result) => {
            if (err) {
                console.error("DELETE NOTE ERROR:", err.message);

                return res.status(500).json({
                    success: false,
                    message: "Failed to delete note.",
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Note not found or you are not authorised."
                });
            }

            return res.status(200).json({
                success: true,
                message: "Note deleted successfully."
            });
        }
    );
});

module.exports = router;
