const test = require("node:test");
const assert = require("node:assert/strict");

const {
    DEFAULT_ALLOWED_ORIGINS,
    parseAllowedOrigins,
    createCorsOptions
} = require("../src/config/corsOptions");

test("CORS uses the local Vite origin when no allowlist is configured", () => {
    assert.deepEqual(DEFAULT_ALLOWED_ORIGINS, ["http://localhost:5173"]);
    assert.deepEqual(parseAllowedOrigins(undefined), ["http://localhost:5173"]);
    assert.deepEqual(parseAllowedOrigins("   "), ["http://localhost:5173"]);
});

test("CORS parses, trims, and deduplicates configured origins", () => {
    assert.deepEqual(
        parseAllowedOrigins("https://college.example, http://localhost:5173,https://college.example"),
        ["https://college.example", "http://localhost:5173"]
    );
});

test("CORS allows configured browser origins", () => {
    const options = createCorsOptions(["https://college.example"]);
    let result;

    options.origin("https://college.example", (error, allowed) => {
        result = { error, allowed };
    });

    assert.deepEqual(result, { error: null, allowed: true });
});

test("CORS rejects browser origins outside the allowlist", () => {
    const options = createCorsOptions(["https://college.example"]);
    let result;

    options.origin("https://untrusted.example", (error, allowed) => {
        result = { error, allowed };
    });

    assert.deepEqual(result, { error: null, allowed: false });
});

test("CORS allows requests without an Origin header", () => {
    const options = createCorsOptions([]);
    let result;

    options.origin(undefined, (error, allowed) => {
        result = { error, allowed };
    });

    assert.deepEqual(result, { error: null, allowed: true });
});
