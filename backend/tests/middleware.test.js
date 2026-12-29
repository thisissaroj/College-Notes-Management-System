
const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");

const authMiddleware = require("../src/middleware/authMiddleware");
const notFound = require("../src/middleware/notFound");
const errorHandler = require("../src/middleware/errorHandler");
const logger = require("../src/middleware/logger");
const noStore = require("../src/middleware/noStore");
const securityHeaders = require("../src/middleware/securityHeaders");
const { fileFilter, uploadLimits } = require("../src/middleware/uploadMiddleware");

process.env.JWT_SECRET = "middleware-test-secret";

function createResponse() {
    const headers = {};

    return {
        statusCode: 200,
        body: null,
        headers,
        set(values) {
            Object.assign(headers, values);
            return this;
        },
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(payload) {
            this.body = payload;
            return this;
        }
    };
}

test("auth middleware rejects a request without a bearer token", () => {
    const req = { headers: {} };
    const res = createResponse();
    let nextCalled = false;

    authMiddleware(req, res, () => {
        nextCalled = true;
    });

    assert.equal(res.statusCode, 401);
    assert.equal(res.body.success, false);
    assert.equal(nextCalled, false);
});

test("auth middleware rejects an invalid token", () => {
    const req = { headers: { authorization: "Bearer invalid-token" } };
    const res = createResponse();
    let nextCalled = false;

    authMiddleware(req, res, () => {
        nextCalled = true;
    });

    assert.equal(res.statusCode, 401);
    assert.equal(res.body.message, "Invalid or expired token.");
    assert.equal(nextCalled, false);
});

test("auth middleware attaches a valid token payload and continues", () => {
    const payload = { id: 7, role: "Normal User" };
    const token = jwt.sign(payload, process.env.JWT_SECRET);
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = createResponse();
    let nextCalled = false;

    authMiddleware(req, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(req.user.id, payload.id);
    assert.equal(req.user.role, payload.role);
});

test("not-found middleware returns the standard 404 response", () => {
    const res = createResponse();

    notFound({}, res, () => {});

    assert.equal(res.statusCode, 404);
    assert.deepEqual(res.body, {
        success: false,
        message: "Route not found"
    });
});

test("error handler preserves safe client error messages", () => {
    const res = createResponse();
    const originalConsoleError = console.error;
    console.error = () => {};

    try {
        errorHandler(
            { statusCode: 400, message: "Invalid request" },
            {},
            res,
            () => {}
        );
    } finally {
        console.error = originalConsoleError;
    }

    assert.equal(res.statusCode, 400);
    assert.deepEqual(res.body, {
        success: false,
        message: "Invalid request"
    });
});

test("error handler hides internal server error details", () => {
    const res = createResponse();
    const originalConsoleError = console.error;
    console.error = () => {};

    try {
        errorHandler(
            { statusCode: 500, message: "Database password is invalid" },
            {},
            res,
            () => {}
        );
    } finally {
        console.error = originalConsoleError;
    }

    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, {
        success: false,
        message: "Internal Server Error"
    });
});

test("auth middleware rejects a non-Bearer authorization scheme", () => {
    const req = { headers: { authorization: "Basic abc123" } };
    const res = createResponse();
    let nextCalled = false;

    authMiddleware(req, res, () => {
        nextCalled = true;
    });

    assert.equal(res.statusCode, 401);
    assert.equal(res.body.message, "Access denied. No token provided.");
    assert.equal(nextCalled, false);
});

test("auth middleware rejects an expired token", () => {
    const token = jwt.sign(
        { id: 8, role: "Normal User" },
        process.env.JWT_SECRET,
        { expiresIn: -1 }
    );
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = createResponse();
    let nextCalled = false;

    authMiddleware(req, res, () => {
        nextCalled = true;
    });

    assert.equal(res.statusCode, 401);
    assert.equal(res.body.message, "Invalid or expired token.");
    assert.equal(nextCalled, false);
});

test("logger middleware records the request path without query parameters", () => {
    const req = {
        method: "GET",
        path: "/health",
        url: "/health?access_token=private-value"
    };
    let nextCalled = false;
    let loggedMessage = "";
    const originalConsoleLog = console.log;

    console.log = (message) => {
        loggedMessage = message;
    };

    try {
        logger(req, {}, () => {
            nextCalled = true;
        });
    } finally {
        console.log = originalConsoleLog;
    }

    assert.match(loggedMessage, /GET \/health$/);
    assert.doesNotMatch(loggedMessage, /access_token|private-value/);
    assert.match(loggedMessage, /^\d{4}-\d{2}-\d{2}T/);
    assert.equal(nextCalled, true);
});

test("upload file size errors return HTTP 413", () => {
    const res = createResponse();
    const originalConsoleError = console.error;
    console.error = () => {};

    try {
        errorHandler(
            {
                name: "MulterError",
                code: "LIMIT_FILE_SIZE",
                message: "File too large"
            },
            {},
            res,
            () => {}
        );
    } finally {
        console.error = originalConsoleError;
    }

    assert.equal(res.statusCode, 413);
    assert.deepEqual(res.body, {
        success: false,
        message: "File too large"
    });
});

test("upload file type validation errors return HTTP 400", () => {
    let receivedError;

    fileFilter(
        {},
        { fieldname: "note_file", mimetype: "text/plain" },
        (error) => {
            receivedError = error;
        }
    );

    assert.equal(receivedError.statusCode, 400);
    assert.equal(
        receivedError.message,
        "Invalid file type. Please upload an allowed file."
    );
});

test("error handler defaults unexpected errors to a safe 500 response", () => {
    const res = createResponse();
    const originalConsoleError = console.error;
    console.error = () => {};

    try {
        errorHandler(new Error("Sensitive database details"), {}, res, () => {});
    } finally {
        console.error = originalConsoleError;
    }

    assert.equal(res.statusCode, 500);
    assert.equal(res.body.message, "Internal Server Error");
});

test("error handler returns HTTP 400 for other Multer errors", () => {
    const res = createResponse();
    const originalConsoleError = console.error;
    console.error = () => {};

    try {
        errorHandler({
            name: "MulterError",
            code: "LIMIT_UNEXPECTED_FILE",
            message: "Unexpected upload field"
        }, {}, res, () => {});
    } finally {
        console.error = originalConsoleError;
    }

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.message, "Unexpected upload field");
});

test("logger middleware falls back to request URL when path is unavailable", () => {
    const req = {
        method: "POST",
        url: "/api/notes"
    };
    let loggedMessage = "";
    let nextCalled = false;
    const originalConsoleLog = console.log;

    console.log = (message) => {
        loggedMessage = message;
    };

    try {
        logger(req, {}, () => {
            nextCalled = true;
        });
    } finally {
        console.log = originalConsoleLog;
    }

    assert.match(loggedMessage, /POST \/api\/notes$/);
    assert.equal(nextCalled, true);
});

test("upload file filter rejects unsupported upload fields", () => {
    let receivedError;

    fileFilter(
        {},
        { fieldname: "unknown_file", mimetype: "application/pdf" },
        (error) => {
            receivedError = error;
        }
    );

    assert.ok(receivedError);
    assert.equal(receivedError.statusCode, 400);
    assert.equal(receivedError.message, "Invalid file type. Please upload an allowed file.");
});

test("error handler rejects non-error and out-of-range custom status codes", () => {
    for (const statusCode of [200, 399, 600, "400"]) {
        const res = createResponse();
        const originalConsoleError = console.error;
        console.error = () => {};

        try {
            errorHandler(
                { statusCode, message: "Invalid custom status" },
                {},
                res,
                () => {}
            );
        } finally {
            console.error = originalConsoleError;
        }

        assert.equal(res.statusCode, 500);
        assert.equal(res.body.message, "Internal Server Error");
    }
});


test("error handler rejects invalid standard status properties", () => {
    for (const status of [200, 399, 600, "400"]) {
        const res = createResponse();
        const originalConsoleError = console.error;
        console.error = () => {};

        try {
            errorHandler(
                { status, message: "Untrusted status value" },
                {},
                res,
                () => {}
            );
        } finally {
            console.error = originalConsoleError;
        }

        assert.equal(res.statusCode, 500);
        assert.equal(res.body.message, "Internal Server Error");
    }
});

test("error handler preserves standard parser status codes", () => {
    const res = createResponse();
    const originalConsoleError = console.error;
    console.error = () => {};

    try {
        errorHandler(
            { status: 413, message: "Payload too large" },
            {},
            res,
            () => {}
        );
    } finally {
        console.error = originalConsoleError;
    }

    assert.equal(res.statusCode, 413);
    assert.equal(res.body.message, "Payload too large");
});

test("error handler accepts valid 4xx and 5xx custom status codes", () => {
    for (const statusCode of [401, 422, 503]) {
        const res = createResponse();
        const originalConsoleError = console.error;
        console.error = () => {};

        try {
            errorHandler(
                { statusCode, message: "Request rejected" },
                {},
                res,
                () => {}
            );
        } finally {
            console.error = originalConsoleError;
        }

        assert.equal(res.statusCode, statusCode);
        assert.equal(
            res.body.message,
            statusCode >= 500 ? "Internal Server Error" : "Request rejected"
        );
    }
});

test("auth middleware accepts case-insensitive Bearer schemes", () => {
    const payload = { id: 9, role: "Normal User" };
    const token = jwt.sign(payload, process.env.JWT_SECRET);
    const req = { headers: { authorization: `bearer ${token}` } };
    const res = createResponse();
    let nextCalled = false;

    authMiddleware(req, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(req.user.id, payload.id);
});

test("auth middleware rejects empty or malformed bearer credentials", () => {
    for (const authorization of ["Bearer ", "Bearer", "Bearer token extra", 123]) {
        const req = { headers: { authorization } };
        const res = createResponse();
        let nextCalled = false;

        authMiddleware(req, res, () => {
            nextCalled = true;
        });

        assert.equal(res.statusCode, 401);
        assert.equal(res.body.message, "Access denied. No token provided.");
        assert.equal(nextCalled, false);
    }
});

test("upload file filter accepts supported profile images and note PDFs", () => {
    for (const file of [
        { fieldname: "profile_picture", originalname: "photo.jpg", mimetype: "image/jpeg" },
        { fieldname: "profile_picture", originalname: "photo.jpeg", mimetype: "image/jpeg" },
        { fieldname: "profile_picture", originalname: "photo.png", mimetype: "image/png" },
        { fieldname: "profile_picture", originalname: "photo.webp", mimetype: "image/webp" },
        { fieldname: "note_file", originalname: "notes.pdf", mimetype: "application/pdf" }
    ]) {
        let receivedError;
        let accepted = false;

        fileFilter({}, file, (error, isAccepted) => {
            receivedError = error;
            accepted = isAccepted === true;
        });

        assert.equal(receivedError, null);
        assert.equal(accepted, true);
    }
});

test("upload file filter rejects mismatched file types for each upload field", () => {
    for (const file of [
        { fieldname: "profile_picture", mimetype: "application/pdf" },
        { fieldname: "note_file", mimetype: "image/png" }
    ]) {
        let receivedError;

        fileFilter({}, file, (error) => {
            receivedError = error;
        });

        assert.equal(receivedError.statusCode, 400);
        assert.equal(
            receivedError.message,
            "Invalid file type. Please upload an allowed file."
        );
    }
});

test("upload file filter rejects extensions that do not match the declared MIME type", () => {
    for (const file of [
        { fieldname: "profile_picture", originalname: "photo.html", mimetype: "image/png" },
        { fieldname: "profile_picture", originalname: "photo.png", mimetype: "image/jpeg" },
        { fieldname: "note_file", originalname: "notes.exe", mimetype: "application/pdf" },
        { fieldname: "note_file", originalname: "notes.pdf", mimetype: "text/plain" },
        { fieldname: "profile_picture", originalname: "photo", mimetype: "image/png" }
    ]) {
        let receivedError;

        fileFilter({}, file, (error) => {
            receivedError = error;
        });

        assert.equal(receivedError.statusCode, 400);
        assert.equal(
            receivedError.message,
            "Invalid file type. Please upload an allowed file."
        );
    }
});

test("auth middleware rejects signed tokens with invalid user claims", () => {
    const invalidPayloads = [
        { role: "Normal User" },
        { id: 0, role: "Normal User" },
        { id: -3, role: "Normal User" },
        { id: "7", role: "Normal User" },
        { id: 7, role: "Unknown Role" }
    ];

    for (const payload of invalidPayloads) {
        const token = jwt.sign(payload, process.env.JWT_SECRET);
        const req = { headers: { authorization: `Bearer ${token}` } };
        const res = createResponse();
        let nextCalled = false;

        authMiddleware(req, res, () => {
            nextCalled = true;
        });

        assert.equal(res.statusCode, 401);
        assert.equal(res.body.message, "Invalid or expired token.");
        assert.equal(nextCalled, false);
    }
});

test("auth middleware rejects tokens before their not-before time", () => {
    const token = jwt.sign(
        { id: 10, role: "Normal User" },
        process.env.JWT_SECRET,
        { notBefore: "1h" }
    );
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = createResponse();
    let nextCalled = false;

    authMiddleware(req, res, () => {
        nextCalled = true;
    });

    assert.equal(res.statusCode, 401);
    assert.equal(res.body.message, "Invalid or expired token.");
    assert.equal(nextCalled, false);
});

test("auth middleware rejects tokens signed with an unapproved algorithm", () => {
    const token = jwt.sign(
        { id: 11, role: "Normal User" },
        process.env.JWT_SECRET,
        { algorithm: "HS384" }
    );
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = createResponse();
    let nextCalled = false;

    authMiddleware(req, res, () => {
        nextCalled = true;
    });

    assert.equal(res.statusCode, 401);
    assert.equal(res.body.message, "Invalid or expired token.");
    assert.equal(nextCalled, false);
});

test("no-store middleware sets private no-cache headers", () => {
    const res = createResponse();
    let nextCalled = false;

    noStore({}, res, () => {
        nextCalled = true;
    });

    assert.equal(
        res.headers["Cache-Control"],
        "no-store, no-cache, must-revalidate, private"
    );
    assert.equal(res.headers.Pragma, "no-cache");
    assert.equal(res.headers.Expires, "0");
    assert.equal(nextCalled, true);
});

test("no-store middleware continues the request", () => {
    const res = createResponse();
    let nextCalls = 0;

    noStore({}, res, () => {
        nextCalls += 1;
    });

    assert.equal(nextCalls, 1);
});

test("auth middleware rejects user IDs outside the safe integer range", () => {
    const token = jwt.sign(
        { id: Number.MAX_SAFE_INTEGER + 1, role: "Normal User" },
        process.env.JWT_SECRET
    );
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = createResponse();
    let nextCalled = false;

    authMiddleware(req, res, () => {
        nextCalled = true;
    });

    assert.equal(res.statusCode, 401);
    assert.equal(res.body.message, "Invalid or expired token.");
    assert.equal(nextCalled, false);
});

test("security headers include a restrictive content security policy", () => {
    const res = createResponse();
    let nextCalled = false;

    securityHeaders({}, res, () => {
        nextCalled = true;
    });

    assert.equal(
        res.headers["Content-Security-Policy"],
        "default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'; object-src 'none'"
    );
    assert.equal(nextCalled, true);
});

test("error handler returns a safe message for malformed JSON request bodies", () => {
    const res = createResponse();
    const originalConsoleError = console.error;
    console.error = () => {};

    try {
        errorHandler(
            {
                status: 400,
                type: "entity.parse.failed",
                message: "Unexpected token with parser details"
            },
            {},
            res,
            () => {}
        );
    } finally {
        console.error = originalConsoleError;
    }

    assert.equal(res.statusCode, 400);
    assert.deepEqual(res.body, {
        success: false,
        message: "Invalid JSON request body."
    });
});

test("upload middleware applies limits to multipart form fields and parts", () => {
    assert.deepEqual(uploadLimits, {
        files: 1,
        fields: 10,
        parts: 11,
        fieldNameSize: 100,
        fieldSize: 64 * 1024
    });
});

test("multipart text fields exceeding their size limit return HTTP 413", () => {
    const res = createResponse();
    const originalConsoleError = console.error;
    console.error = () => {};

    try {
        errorHandler(
            {
                name: "MulterError",
                code: "LIMIT_FIELD_VALUE",
                message: "Field value too long"
            },
            {},
            res,
            () => {}
        );
    } finally {
        console.error = originalConsoleError;
    }

    assert.equal(res.statusCode, 413);
    assert.deepEqual(res.body, {
        success: false,
        message: "Field value too long"
    });
});
