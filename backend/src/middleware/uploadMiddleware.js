const multer = require("multer");
const crypto = require("crypto");
const path = require("path");

const createUploadError = (message) => {
    const error = new Error(message);
    error.statusCode = 400;
    return error;
};

// Store files in separate folders
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        if (file.fieldname === "profile_picture") {
            cb(null, path.join(__dirname, "../../uploads/profiles"));
        } else if (file.fieldname === "note_file") {
            cb(null, path.join(__dirname, "../../uploads/notes"));
        } else {
            cb(createUploadError("Invalid upload field."));
        }
    },

    filename: (req, file, cb) => {
        const uniqueName =
            crypto.randomUUID() +
            path.extname(file.originalname).toLowerCase();

        cb(null, uniqueName);
    }
});

// Check allowed file types
const fileFilter = (req, file, cb) => {
    const extension = path.extname(file.originalname || "").toLowerCase();
    const allowedImageTypes = {
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".png": "image/png",
        ".webp": "image/webp"
    };

    if (
        file.fieldname === "profile_picture" &&
        allowedImageTypes[extension] === file.mimetype
    ) {
        return cb(null, true);
    }

    if (
        file.fieldname === "note_file" &&
        extension === ".pdf" &&
        file.mimetype === "application/pdf"
    ) {
        return cb(null, true);
    }

    cb(createUploadError("Invalid file type. Please upload an allowed file."));
};

// Bound multipart form parsing as well as uploaded file sizes.
const uploadLimits = {
    files: 1,
    fields: 10,
    parts: 11,
    fieldNameSize: 100,
    fieldSize: 64 * 1024
};

// Profile picture upload: maximum 2 MB
const uploadProfilePicture = multer({
    storage,
    fileFilter,
    limits: { ...uploadLimits, fileSize: 2 * 1024 * 1024 }
}).single("profile_picture");

// Academic PDF upload: maximum 10 MB
const uploadNoteFile = multer({
    storage,
    fileFilter,
    limits: { ...uploadLimits, fileSize: 10 * 1024 * 1024 }
}).single("note_file");

module.exports = {
    uploadProfilePicture,
    uploadNoteFile,
    fileFilter,
    uploadLimits
};