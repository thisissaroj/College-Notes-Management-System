const validateNoteInput = (input = {}) => {
    const { title, description } = input;

    if (typeof title !== "string" || !title.trim()) {
        return {
            valid: false,
            message: "Note title is required."
        };
    }

    if (
        description !== undefined &&
        description !== null &&
        typeof description !== "string"
    ) {
        return {
            valid: false,
            message: "Note description must be a string."
        };
    }

    return {
        valid: true,
        value: {
            title: title.trim(),
            description: typeof description === "string" && description.trim()
                ? description.trim()
                : null
        }
    };
};

module.exports = validateNoteInput;
