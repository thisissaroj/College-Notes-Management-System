const test = require("node:test");
const assert = require("node:assert/strict");

const createHealthCheckHandler = require("../src/utils/healthCheck");

function createResponse() {
    return {
        statusCode: 200,
        body: null,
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

test("health check reports a healthy database connection", () => {
    const db = {
        query(sql, callback) {
            assert.equal(sql, "SELECT 1");
            callback(null, [{ 1: 1 }]);
        }
    };
    const req = {};
    const res = createResponse();

    createHealthCheckHandler(db)(req, res);

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, {
        success: true,
        status: "healthy",
        message: "API and database are operational."
    });
});

test("health check reports an unavailable database connection", () => {
    const db = {
        query(sql, callback) {
            assert.equal(sql, "SELECT 1");
            callback(new Error("Private database connection details"));
        }
    };
    const req = {};
    const res = createResponse();

    createHealthCheckHandler(db)(req, res);

    assert.equal(res.statusCode, 503);
    assert.deepEqual(res.body, {
        success: false,
        status: "unhealthy",
        message: "Database connection unavailable."
    });
    assert.doesNotMatch(JSON.stringify(res.body), /Private database connection details/);
});

test("health check reports an unavailable database when the query throws", () => {
    const db = {
        query() {
            throw new Error("Private database connection details");
        }
    };
    const res = createResponse();

    createHealthCheckHandler(db)({}, res);

    assert.equal(res.statusCode, 503);
    assert.deepEqual(res.body, {
        success: false,
        status: "unhealthy",
        message: "Database connection unavailable."
    });
    assert.doesNotMatch(JSON.stringify(res.body), /Private database connection details/);
});

test("health check handles asynchronous database query callbacks", async () => {
    for (const scenario of [
        {
            error: null,
            expectedStatus: 200,
            expectedHealth: "healthy"
        },
        {
            error: new Error("Private asynchronous database failure"),
            expectedStatus: 503,
            expectedHealth: "unhealthy"
        }
    ]) {
        const db = {
            query(sql, callback) {
                assert.equal(sql, "SELECT 1");
                setImmediate(() => callback(scenario.error));
            }
        };
        const res = createResponse();

        createHealthCheckHandler(db)({}, res);
        await new Promise((resolve) => setImmediate(resolve));

        assert.equal(res.statusCode, scenario.expectedStatus);
        assert.equal(res.body.status, scenario.expectedHealth);
        assert.doesNotMatch(
            JSON.stringify(res.body),
            /Private asynchronous database failure/
        );
    }
});
