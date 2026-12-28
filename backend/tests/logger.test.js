const test = require("node:test");
const assert = require("node:assert/strict");

const logger = require("../src/middleware/logger");

test("logger removes query parameters when falling back to request URL", () => {
    const req = {
        method: "GET",
        url: "/api/notes?access_token=private-value&search=biology"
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

    assert.match(loggedMessage, /GET \/api\/notes$/);
    assert.doesNotMatch(loggedMessage, /access_token|private-value|biology/);
    assert.equal(nextCalled, true);
});

test("logger prefers the Express path when it is available", () => {
    const req = {
        method: "POST",
        path: "/api/notes",
        url: "/api/notes?access_token=private-value"
    };
    let loggedMessage = "";
    const originalConsoleLog = console.log;

    console.log = (message) => {
        loggedMessage = message;
    };

    try {
        logger(req, {}, () => {});
    } finally {
        console.log = originalConsoleLog;
    }

    assert.match(loggedMessage, /POST \/api\/notes$/);
    assert.doesNotMatch(loggedMessage, /private-value/);
});
