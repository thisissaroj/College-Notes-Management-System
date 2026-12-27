

import { useEffect, useRef, useState } from "react";
import { apiUrl } from "../config/api";

function Notes() {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const [notes, setNotes] = useState([]);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [selectedFile, setSelectedFile] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [deletingIds, setDeletingIds] = useState([]);
    const deletingIdsRef = useRef(new Set());

    const headers = {
        Authorization: `Bearer ${token}`
    };

    useEffect(() => {
        if (!token) {
            window.location.href = "/login";
            return;
        }

        fetchNotes();
    }, []);

    // READ NOTES
    const fetchNotes = async () => {
        try {
            const response = await fetch(
                apiUrl("/api/notes"),
                { headers }
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Could not load notes.");
                return;
            }

            setMessage("");
            setNotes(Array.isArray(data.notes) ? data.notes : []);
        } catch (error) {
            setMessage("Cannot connect to the server.");
        }
    };

    // SELECT PDF FILE
    const handleFileChange = (e) => {
        const file = e.target.files[0];

        if (!file) {
            setSelectedFile(null);
            return;
        }

        if (
            file.type !== "application/pdf" ||
            !file.name.toLowerCase().endsWith(".pdf")
        ) {
            setMessage("Please select a PDF file.");
            e.target.value = "";
            setSelectedFile(null);
            return;
        }

        if (file.size === 0) {
            setMessage("The selected PDF file is empty. Please choose another file.");
            e.target.value = "";
            setSelectedFile(null);
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            setMessage("PDF file must be smaller than 10 MB.");
            e.target.value = "";
            setSelectedFile(null);
            return;
        }

        setMessage("");
        setSelectedFile(file);
    };

    // CREATE OR UPDATE NOTE
    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        if (!title.trim()) {
            setMessage("Please enter a note title.");
            return;
        }

        if (!editingId && !selectedFile) {
            setMessage("Please select a PDF file.");
            return;
        }

        setLoading(true);

        const formData = new FormData();

        formData.append("title", title.trim());
        formData.append("description", description.trim());

        if (selectedFile) {
            formData.append("note_file", selectedFile);
        }

        try {
            const url = editingId
                ? apiUrl(`/api/notes/${editingId}`)
                : apiUrl("/api/notes");

            const response = await fetch(url, {
                method: editingId ? "PUT" : "POST",
                headers,
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Operation failed.");
            } else {
                setMessage(data.message);
                clearForm();
                await fetchNotes();
            }
        } catch (error) {
            setMessage("Cannot connect to the server.");
        } finally {
            setLoading(false);
        }
    };

    // EDIT NOTE

    // OPEN PDF SECURELY
    const handleOpenPDF = async (filePath) => {
        // Open the tab during the click event so the browser does not block it
        // after the authenticated PDF request completes.
        const pdfWindow = window.open("", "_blank");

        if (!pdfWindow) {
            setMessage("Please allow pop-ups to open the PDF.");
            return;
        }

        try {
            const response = await fetch(
                apiUrl(filePath),
                { headers }
            );

            if (!response.ok) {
                pdfWindow.close();
                setMessage("Could not open PDF. Please try again.");
                return;
            }

            const blob = await response.blob();
            const pdfUrl = URL.createObjectURL(blob);
            pdfWindow.location.href = pdfUrl;

            // Release the temporary URL after the new tab has had time to load.
            window.setTimeout(() => URL.revokeObjectURL(pdfUrl), 60000);
        } catch (error) {
            pdfWindow.close();
            setMessage("Could not open PDF.");
        }
    };
    const handleEdit = (note) => {
        setEditingId(note.id);
        setTitle(note.title);
        setDescription(note.description || "");
        setSelectedFile(null);

        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    // DELETE NOTE
    const handleDelete = async (id) => {
        if (deletingIdsRef.current.has(id)) {
            return;
        }

        if (!window.confirm("Are you sure you want to delete this note?")) {
            return;
        }

        deletingIdsRef.current.add(id);
        setDeletingIds((current) => [...current, id]);

        try {
            const response = await fetch(
                apiUrl(`/api/notes/${id}`),
                {
                    method: "DELETE",
                    headers
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Delete failed.");
            } else {
                setMessage(data.message);
                await fetchNotes();
            }
        } catch (error) {
            setMessage("Cannot connect to the server.");
        } finally {
            deletingIdsRef.current.delete(id);
            setDeletingIds((current) => current.filter((deletingId) => deletingId !== id));
        }
    };

    // CLEAR FORM
    const clearForm = () => {
        setTitle("");
        setDescription("");
        setSelectedFile(null);
        setEditingId(null);

        const fileInput = document.getElementById("note_file");

        if (fileInput) {
            fileInput.value = "";
        }
    };

    // CHECK USER PERMISSIONS
    const canManage = (note) =>
        user.role === "Admin" ||
        Number(note.uploaded_by) === Number(user.id);

    return (
        <div style={styles.page}>
            <div style={styles.container}>

                <header style={styles.header}>
                    <div>
                        <h1>📚 Notes Management</h1>
                        <p>Manage your college study resources.</p>
                        <p>
                            Logged in as: <strong>{user.name}</strong>
                            {" "}({user.role})
                        </p>
                    </div>

                    <button
                        style={styles.secondaryButton}
                        onClick={() => window.location.href = "/dashboard"}
                    >
                        Dashboard
                    </button>
                </header>

                <section style={styles.card}>
                    <h2>
                        {editingId ? "Update Note" : "Add New Note"}
                    </h2>

                    <form onSubmit={handleSubmit}>

                        <label style={styles.label}>
                            Note Title
                        </label>

                        <input
                            style={styles.input}
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            maxLength="150"
                            placeholder="Enter note title"
                            required
                        />

                        <label style={styles.label}>
                            Description
                        </label>

                        <textarea
                            style={styles.input}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Describe your notes"
                        />

                        <label style={styles.label}>
                            {editingId
                                ? "Replace PDF (Optional)"
                                : "Select PDF File"}
                        </label>

                        <input
                            id="note_file"
                            style={styles.input}
                            type="file"
                            accept=".pdf,application/pdf"
                            onChange={handleFileChange}
                            required={!editingId}
                        />

                        <p style={styles.helpText}>
                            Only PDF files are allowed. Maximum size: 10 MB.
                        </p>

                        {selectedFile && (
                            <p style={styles.helpText}>
                                Selected: {selectedFile.name}
                            </p>
                        )}

                        <button
                            style={styles.primaryButton}
                            type="submit"
                            disabled={loading}
                        >
                            {loading
                                ? "Saving..."
                                : editingId
                                    ? "Update Note"
                                    : "Upload Note"}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                style={styles.secondaryButton}
                                onClick={clearForm}
                            >
                                Cancel Edit
                            </button>
                        )}
                    </form>

                    {message && <p>{message}</p>}
                </section>

                <section style={styles.card}>
                    <h2>All Notes ({notes.length})</h2>

                    {notes.length === 0 ? (
                        <p>No notes available yet.</p>
                    ) : (
                        notes.map((note) => (
                            <div key={note.id} style={styles.note}>
                                <h3>{note.title}</h3>

                                <p>{note.description}</p>

                                <p>
                                    <strong>File:</strong> {note.file_name}
                                </p>

                                <p>
                                    <strong>Uploaded by:</strong>{" "}
                                    {note.uploaded_by_name}
                                </p>
                               <button
    style={styles.primaryButton}
    onClick={() => handleOpenPDF(note.file_path)}
>
    Open PDF
</button>

                                {canManage(note) && (
                                    <div>
                                        <button
                                            style={styles.primaryButton}
                                            onClick={() => handleEdit(note)}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            style={styles.deleteButton}
                                            onClick={() => handleDelete(note.id)}
                                            disabled={deletingIds.includes(note.id)}
                                        >
                                            {deletingIds.includes(note.id) ? "Deleting..." : "Delete"}
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </section>

            </div>
        </div>
    );
}

const styles = {
    page: {
        minHeight: "100vh",
        background: "#eef3ff",
        padding: "30px 15px",
        fontFamily: "Arial, sans-serif"
    },

    container: {
        maxWidth: "850px",
        margin: "auto"
    },

    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "15px",
        marginBottom: "25px"
    },

    card: {
        background: "white",
        padding: "25px",
        borderRadius: "12px",
        marginBottom: "25px",
        boxShadow: "0 5px 20px rgba(0,0,0,0.06)"
    },

    label: {
        display: "block",
        fontWeight: "bold",
        marginTop: "15px",
        marginBottom: "7px"
    },

    input: {
        width: "100%",
        padding: "12px",
        border: "1px solid #cbd5e1",
        borderRadius: "7px",
        boxSizing: "border-box",
        fontSize: "15px"
    },

    helpText: {
        color: "#64748b",
        fontSize: "13px"
    },

    primaryButton: {
        background: "#4169e1",
        color: "white",
        border: "none",
        padding: "11px 17px",
        borderRadius: "7px",
        cursor: "pointer",
        marginTop: "15px",
        marginRight: "10px"
    },

    secondaryButton: {
        background: "#64748b",
        color: "white",
        border: "none",
        padding: "11px 17px",
        borderRadius: "7px",
        cursor: "pointer"
    },

    deleteButton: {
        background: "#dc2626",
        color: "white",
        border: "none",
        padding: "11px 17px",
        borderRadius: "7px",
        cursor: "pointer",
        marginTop: "15px"
    },

    note: {
        border: "1px solid #e2e8f0",
        padding: "18px",
        borderRadius: "9px",
        marginBottom: "15px"
    }
};

export default Notes;
