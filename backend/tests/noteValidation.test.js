const test = require("node:test");
const assert = require("node:assert/strict");
const validateNoteInput = require("../src/utils/noteValidation");

test("note validation trims the title and description", () => {
    assert.deepEqual(validateNoteInput({
        title: "  Database Notes  ",
        description: "  Week one revision  "
    }), {
        valid: true,
        value: {
            title: "Database Notes",
            description: "Week one revision"
        }
    });
});

test("note validation rejects missing, non-string, and blank titles", () => {
    for (const title of [undefined, null, 123, {}, "   "]) {
        const result = validateNoteInput({ title });

        assert.equal(result.valid, false);
        assert.equal(result.message, "Note title is required.");
    }
});

test("note validation rejects non-string descriptions", () => {
    for (const description of [123, {}, []]) {
        const result = validateNoteInput({
            title: "Valid title",
            description
        });

        assert.equal(result.valid, false);
        assert.equal(result.message, "Note description must be a string.");
    }
});

test("note validation treats omitted and blank descriptions as empty", () => {
    for (const description of [undefined, null, "   "]) {
        const result = validateNoteInput({
            title: "Valid title",
            description
        });

        assert.equal(result.valid, true);
        assert.equal(result.value.description, null);
    }
});

test("note validation safely rejects non-object request bodies", () => {
    for (const input of [null, [], "invalid", 42, true]) {
        const result = validateNoteInput(input);

        assert.equal(result.valid, false);
        assert.equal(result.message, "Note title is required.");
    }
});
