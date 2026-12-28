
const express = require("express");
const fs = require("fs");
const path = require("path");
const db = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");
const { uploadNoteFile } = require("../middleware/uploadMiddleware");
const validateNoteInput = require("../utils/noteValidation");
const validateNoteId = require("../utils/noteIdValidation");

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

// Remove a stored note PDF only when its path belongs to the notes upload folder.
const removeStoredNoteFile = (filePath) => {
    const uploadPrefix = "/uploads/notes/";

    if (typeof filePath !== "string" || !filePath.startsWith(uploadPrefix)) {
        return;
    }

    const fileName = path.basename(filePath);
    if (!fileName) return;

    const storedFilePath = path.join(__dirname, "../../uploads/notes", fileName);

    fs.unlink(storedFilePath, (err) => {
        if (err && err.code !== "ENOENT") {
            console.error("NOTE FILE CLEANUP ERROR:", err.message);
        }
    });
};

// CREATE NOTE WITH PDF UPLOAD
router.post("/", authMiddleware, uploadNoteFile, (req, res) => {
    const validation = validateNoteInput(req.body || {});

    if (!validation.valid || !req.file) {
        removeUploadedFile(req.file);

        return res.status(400).json({
            success: false,
            message: validation.valid
                ? "Title and PDF file are required."
                : validation.message
        });
    }

    const { title, description } = validation.value;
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
            title,
            description,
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
    const validation = validateNoteInput(req.body || {});
    const noteId = validateNoteId(req.params.id);

    if (noteId === null) {
        removeUploadedFile(req.file);

        return res.status(400).json({
            success: false,
            message: "Invalid note ID."
        });
    }

    if (!validation.valid) {
        removeUploadedFile(req.file);

        return res.status(400).json({
            success: false,
            message: validation.message
        });
    }

    const { title, description } = validation.value;
    const fileName = req.file ? req.file.originalname : null;
    const filePath = req.file
        ? `/uploads/notes/${req.file.filename}`
        : null;

    const findExistingSql = `
        SELECT file_path
        FROM notes
        WHERE id = ?
        AND (uploaded_by = ? OR ? = 'Admin')
    `;

    db.query(
        findExistingSql,
        [noteId, req.user.id, req.user.role],
        (findErr, notes) => {
            if (findErr) {
                console.error("FIND NOTE FOR UPDATE ERROR:", findErr.message);
                removeUploadedFile(req.file);

                return res.status(500).json({
                    success: false,
                    message: "Failed to update note.",
                });
            }

            if (notes.length === 0) {
                removeUploadedFile(req.file);

                return res.status(404).json({
                    success: false,
                    message: "Note not found or you are not authorised."
                });
            }

            const previousFilePath = notes[0].file_path;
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
                    title,
                    description,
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

                    if (req.file && previousFilePath !== filePath) {
                        removeStoredNoteFile(previousFilePath);
                    }

                    return res.status(200).json({
                        success: true,
                        message: "Note updated successfully."
                    });
                }
            );
        }
    );
});

// DELETE NOTE
router.delete("/:id", authMiddleware, (req, res) => {
    const noteId = validateNoteId(req.params.id);

    if (noteId === null) {
        return res.status(400).json({
            success: false,
            message: "Invalid note ID."
        });
    }

    const findNoteSql = `
        SELECT file_path
        FROM notes
        WHERE id = ?
        AND (uploaded_by = ? OR ? = 'Admin')
    `;

    db.query(
        findNoteSql,
        [noteId, req.user.id, req.user.role],
        (findErr, notes) => {
            if (findErr) {
                console.error("FIND NOTE FOR DELETE ERROR:", findErr.message);

                return res.status(500).json({
                    success: false,
                    message: "Failed to delete note.",
                });
            }

            if (notes.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Note not found or you are not authorised."
                });
            }

            const deleteSql = `
                DELETE FROM notes
                WHERE id = ?
                AND (uploaded_by = ? OR ? = 'Admin')
            `;

            db.query(
                deleteSql,
                [noteId, req.user.id, req.user.role],
                (deleteErr, result) => {
                    if (deleteErr) {
                        console.error("DELETE NOTE ERROR:", deleteErr.message);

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

                    removeStoredNoteFile(notes[0].file_path);

                    return res.status(200).json({
                        success: true,
                        message: "Note deleted successfully."
                    });
                }
            );
        }
    );
});

module.exports = router;
