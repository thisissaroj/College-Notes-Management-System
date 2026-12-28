const test = require("node:test");
const assert = require("node:assert/strict");
const validateNoteId = require("../src/utils/noteIdValidation");

test("note ID validation accepts positive safe integer IDs", () => {
    for (const value of ["1", "25", "9007199254740991"]) {
        assert.equal(validateNoteId(value), Number(value));
    }
});

test("note ID validation rejects zero, negative, and non-numeric values", () => {
    for (const value of ["0", "-1", "abc", "1.5", "1e2", "", " 2 "]) {
        assert.equal(validateNoteId(value), null);
    }
});

test("note ID validation rejects unsafe integers and non-string values", () => {
    for (const value of ["9007199254740992", 1, null, undefined, {}]) {
        assert.equal(validateNoteId(value), null);
    }
});
