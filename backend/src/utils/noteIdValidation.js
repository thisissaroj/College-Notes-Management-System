const validateNoteId = (value) => {
    if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
        return null;
    }

    const noteId = Number(value);
    return Number.isSafeInteger(noteId) ? noteId : null;
};

module.exports = validateNoteId;
