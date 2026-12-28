const REQUIRED_DATABASE_FIELDS = [
    "DB_HOST",
    "DB_USER",
    "DB_NAME"
];

const validateDatabaseEnvironment = (env = process.env) => {
    const missing = REQUIRED_DATABASE_FIELDS.filter(
        (field) => typeof env[field] !== "string" || !env[field].trim()
    );

    return {
        valid: missing.length === 0,
        missing
    };
};

module.exports = validateDatabaseEnvironment;
