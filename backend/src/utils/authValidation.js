const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateRegistrationInput = (input = {}) => {
    const values = input && typeof input === "object" && !Array.isArray(input)
        ? input
        : {};
    const { name, email, password } = values;

    if (
        typeof name !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string" ||
        !name.trim() ||
        !email.trim() ||
        !password.trim()
    ) {
        return {
            valid: false,
            message: "Please provide name, email and password."
        };
    }

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!EMAIL_PATTERN.test(normalizedEmail)) {
        return {
            valid: false,
            message: "Please provide a valid email address."
        };
    }

    if (password.length < 6) {
        return {
            valid: false,
            message: "Password must contain at least 6 characters."
        };
    }

    return {
        valid: true,
        value: {
            name: normalizedName,
            email: normalizedEmail,
            password
        }
    };
};

const validateLoginInput = (input = {}) => {
    const values = input && typeof input === "object" && !Array.isArray(input)
        ? input
        : {};
    const { email, password } = values;

    if (
        typeof email !== "string" ||
        typeof password !== "string" ||
        !email.trim() ||
        !password.trim()
    ) {
        return {
            valid: false,
            message: "Please provide email and password."
        };
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!EMAIL_PATTERN.test(normalizedEmail)) {
        return {
            valid: false,
            message: "Please provide a valid email address."
        };
    }

    return {
        valid: true,
        value: {
            email: normalizedEmail,
            password
        }
    };
};

module.exports = {
    validateRegistrationInput,
    validateLoginInput
};
