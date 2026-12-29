const test = require("node:test");
const assert = require("node:assert/strict");

const securityHeaders = require("../src/middleware/securityHeaders");

function createResponse() {
    const headers = {};

    return {
        headers,
        set(values) {
            Object.assign(headers, values);
            return this;
        }
    };
}

test("security headers middleware sets browser protection headers", () => {
    const res = createResponse();
    let nextCalled = false;

    securityHeaders({}, res, () => {
        nextCalled = true;
    });

    assert.equal(res.headers["X-Content-Type-Options"], "nosniff");
    assert.equal(res.headers["X-Frame-Options"], "DENY");
    assert.equal(
        res.headers["Referrer-Policy"],
        "strict-origin-when-cross-origin"
    );
    assert.equal(res.headers["X-Permitted-Cross-Domain-Policies"], "none");
    assert.equal(res.headers["X-DNS-Prefetch-Control"], "off");
    assert.equal(res.headers["X-Download-Options"], "noopen");
    assert.equal(
        res.headers["Permissions-Policy"],
        "camera=(), microphone=(), geolocation=()"
    );
    assert.equal(nextCalled, true);
});

test("security headers middleware continues the request exactly once", () => {
    const res = createResponse();
    let nextCalls = 0;

    securityHeaders({}, res, () => {
        nextCalls += 1;
    });

    assert.equal(nextCalls, 1);
});
