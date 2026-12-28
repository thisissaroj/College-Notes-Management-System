const test = require("node:test");
const assert = require("node:assert/strict");

const validateDatabaseEnvironment = require("../src/utils/databaseConfig");

test("database configuration accepts all required environment variables", () => {
    const result = validateDatabaseEnvironment({
        DB_HOST: "localhost",
        DB_USER: "root",
        DB_NAME: "college_notes_db"
    });

    assert.equal(result.valid, true);
    assert.deepEqual(result.missing, []);
});

test("database configuration identifies missing required variables", () => {
    const result = validateDatabaseEnvironment({
        DB_HOST: "localhost"
    });

    assert.equal(result.valid, false);
    assert.deepEqual(result.missing, ["DB_USER", "DB_NAME"]);
});

test("database configuration allows an empty MySQL password", () => {
    const result = validateDatabaseEnvironment({
        DB_HOST: "localhost",
        DB_USER: "root",
        DB_NAME: "college_notes_db",
        DB_PASSWORD: ""
    });

    assert.equal(result.valid, true);
});

test("database configuration rejects whitespace-only required values", () => {
    const result = validateDatabaseEnvironment({
        DB_HOST: "   ",
        DB_USER: "\t",
        DB_NAME: "college_notes_db"
    });

    assert.equal(result.valid, false);
    assert.deepEqual(result.missing, ["DB_HOST", "DB_USER"]);
});

test("database configuration rejects non-string required values", () => {
    const result = validateDatabaseEnvironment({
        DB_HOST: "localhost",
        DB_USER: 123,
        DB_NAME: null
    });

    assert.equal(result.valid, false);
    assert.deepEqual(result.missing, ["DB_USER", "DB_NAME"]);
});
