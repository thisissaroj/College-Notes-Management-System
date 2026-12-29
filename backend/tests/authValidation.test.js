const test = require("node:test");
const assert = require("node:assert/strict");

const {
    validateRegistrationInput,
    validateLoginInput
} = require("../src/utils/authValidation");

test("registration validation trims the name and normalizes the email", () => {
    const result = validateRegistrationInput({
        name: "  Saroj Bhattarai  ",
        email: "  SAROJ@example.com ",
        password: "secret123"
    });

    assert.equal(result.valid, true);
    assert.deepEqual(result.value, {
        name: "Saroj Bhattarai",
        email: "saroj@example.com",
        password: "secret123"
    });
});

test("registration validation rejects missing and non-string fields", () => {
    for (const input of [
        {},
        { name: {}, email: "user@example.com", password: "secret123" },
        { name: "Saroj", email: "user@example.com", password: 123456 },
        { name: "   ", email: "user@example.com", password: "secret123" }
    ]) {
        assert.equal(validateRegistrationInput(input).valid, false);
    }
});

test("registration validation rejects malformed email addresses", () => {
    const result = validateRegistrationInput({
        name: "Saroj",
        email: "not-an-email",
        password: "secret123"
    });

    assert.equal(result.valid, false);
    assert.equal(result.message, "Please provide a valid email address.");
});

test("registration validation rejects passwords shorter than six characters", () => {
    const result = validateRegistrationInput({
        name: "Saroj",
        email: "saroj@example.com",
        password: "12345"
    });

    assert.equal(result.valid, false);
    assert.equal(
        result.message,
        "Password must contain at least 6 characters."
    );
});

test("login validation normalizes email and preserves the password", () => {
    const result = validateLoginInput({
        email: " SAROJ@EXAMPLE.COM ",
        password: "secret123"
    });

    assert.equal(result.valid, true);
    assert.deepEqual(result.value, {
        email: "saroj@example.com",
        password: "secret123"
    });
});

test("login validation rejects missing, non-string, and malformed credentials", () => {
    for (const input of [
        {},
        { email: "saroj@example.com", password: "" },
        { email: {}, password: "secret123" },
        { email: "invalid-email", password: "secret123" }
    ]) {
        assert.equal(validateLoginInput(input).valid, false);
    }
});

test("registration and login reject whitespace-only passwords", () => {
    const registration = validateRegistrationInput({
        name: "Saroj",
        email: "saroj@example.com",
        password: "      "
    });

    const login = validateLoginInput({
        email: "saroj@example.com",
        password: "      "
    });

    assert.equal(registration.valid, false);
    assert.equal(login.valid, false);
});

test("registration accepts a password at the six-character minimum", () => {
    const result = validateRegistrationInput({
        name: "Saroj",
        email: "saroj@example.com",
        password: "123456"
    });

    assert.equal(result.valid, true);
    assert.equal(result.value.password, "123456");
});

test("registration and login preserve intentional password whitespace", () => {
    const registration = validateRegistrationInput({
        name: "Saroj",
        email: "saroj@example.com",
        password: " secret123 "
    });
    const login = validateLoginInput({
        email: "saroj@example.com",
        password: " secret123 "
    });

    assert.equal(registration.valid, true);
    assert.equal(login.valid, true);
    assert.equal(registration.value.password, " secret123 ");
    assert.equal(login.value.password, " secret123 ");
});

test("registration and login reject email addresses with invalid formats", () => {
    const invalidEmails = [
        "missing-at.example.com",
        "missing-domain@",
        "@missing-local.example.com",
        "contains spaces@example.com",
        "two@@example.com"
    ];

    for (const email of invalidEmails) {
        assert.equal(
            validateRegistrationInput({
                name: "Saroj",
                email,
                password: "secret123"
            }).valid,
            false,
            `Registration should reject ${email}`
        );

        assert.equal(
            validateLoginInput({
                email,
                password: "secret123"
            }).valid,
            false,
            `Login should reject ${email}`
        );
    }
});

test("registration and login safely reject non-object request bodies", () => {
    for (const input of [null, [], "invalid", 42, true]) {
        assert.equal(validateRegistrationInput(input).valid, false);
        assert.equal(validateLoginInput(input).valid, false);
    }
});
