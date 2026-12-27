
import { useEffect, useState } from "react";
import { apiUrl } from "../config/api";

function Register() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [profilePicture, setProfilePicture] = useState(null);
    const [preview, setPreview] = useState("");

    useEffect(() => {
        if (!profilePicture) {
            setPreview("");
            return;
        }

        const objectUrl = URL.createObjectURL(profilePicture);
        setPreview(objectUrl);

        return () => URL.revokeObjectURL(objectUrl);
    }, [profilePicture]);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [loading, setLoading] = useState(false);

    const handlePictureChange = (e) => {
        const file = e.target.files[0];

        if (!file) return;

        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            setMessage("Please select a JPG, PNG or WEBP image.");
            setMessageType("error");
            e.target.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            setMessage("Profile picture must be smaller than 2 MB.");
            setMessageType("error");
            e.target.value = "";
            return;
        }

        setProfilePicture(file);
        setMessage("");
        setMessageType("");
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setMessage("");
        setMessageType("");

        if (!profilePicture) {
            setMessage("Please select a profile picture.");
            setMessageType("error");
            return;
        }

        setLoading(true);

        try {
            const formData = new FormData();

            formData.append("name", name);
            formData.append("email", email);
            formData.append("password", password);
            formData.append("profile_picture", profilePicture);

            const response = await fetch(
                apiUrl("/api/auth/register"),
                {
                    method: "POST",
                    body: formData
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Registration failed.");
            }

            setMessage("Account created successfully! You can now log in.");
            setMessageType("success");
            setName("");
            setEmail("");
            setPassword("");
            setProfilePicture(null);

            e.target.reset();

        } catch (error) {
            setMessage(error.message);
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.card}>
                <div style={styles.icon}>📚</div>

                <h1 style={styles.title}>Create Account</h1>

                <p style={styles.subtitle}>
                    Join your college learning community.
                </p>

                <form onSubmit={handleRegister}>
                    <label htmlFor="register-name" style={styles.label}>Full Name</label>

                    <input
                        id="register-name"
                        type="text"
                        name="name"
                        autoComplete="name"
                        placeholder="Enter your full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        style={styles.input}
                    />

                    <label htmlFor="register-email" style={styles.label}>Email Address</label>

                    <input
                        id="register-email"
                        type="email"
                        name="email"
                        autoComplete="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        style={styles.input}
                    />

                    <label htmlFor="register-password" style={styles.label}>Password</label>

                    <input
                        id="register-password"
                        type="password"
                        name="password"
                        autoComplete="new-password"
                        placeholder="Create a password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        minLength="6"
                        required
                        style={styles.input}
                    />

                    <label htmlFor="register-profile-picture" style={styles.label}>
                        Profile Picture (Required)
                    </label>

                    <input
                        id="register-profile-picture"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        aria-describedby="profile-picture-help"
                        onChange={handlePictureChange}
                        required
                        style={styles.input}
                    />

                    {preview && (
                        <div style={styles.previewContainer}>
                            <img
                                src={preview}
                                alt="Profile preview"
                                style={styles.preview}
                            />
                            <p style={styles.previewText}>
                                Profile picture preview
                            </p>
                        </div>
                    )}

                    <p id="profile-picture-help" style={styles.help}>
                        JPG, PNG or WEBP. Maximum size: 2 MB.
                    </p>

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            ...styles.button,
                            opacity: loading ? 0.7 : 1
                        }}
                    >
                        {loading ? "Creating Account..." : "Create Account"}
                    </button>
                </form>

                {message && (
                    <p
                        role={messageType === "error" ? "alert" : "status"}
                        style={{
                            ...styles.message,
                            color: messageType === "error" ? "#dc2626" : "#166534"
                        }}
                    >
                        {message}
                    </p>
                )}

                <p style={styles.footer}>
                    Already have an account? <a href="/login">Login</a>
                </p>

                <a href="/" style={styles.home}>
                    ← Back to Home
                </a>
            </div>
        </div>
    );
}

const styles = {
    page: {
        minHeight: "100vh",
        background: "#eef3ff",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "20px",
        fontFamily: "Arial, sans-serif"
    },
    card: {
        background: "white",
        padding: "40px",
        borderRadius: "16px",
        width: "100%",
        maxWidth: "420px",
        boxShadow: "0 10px 40px rgba(0,0,0,0.08)"
    },
    icon: {
        fontSize: "45px",
        textAlign: "center"
    },
    title: {
        textAlign: "center",
        color: "#172554",
        marginBottom: "10px"
    },
    subtitle: {
        textAlign: "center",
        color: "#64748b",
        marginBottom: "30px"
    },
    label: {
        display: "block",
        marginBottom: "8px",
        fontWeight: "bold",
        color: "#334155"
    },
    input: {
        width: "100%",
        padding: "13px",
        marginBottom: "20px",
        border: "1px solid #cbd5e1",
        borderRadius: "8px",
        fontSize: "15px",
        boxSizing: "border-box"
    },
    previewContainer: {
        textAlign: "center",
        marginBottom: "15px"
    },
    preview: {
        width: "100px",
        height: "100px",
        objectFit: "cover",
        borderRadius: "50%",
        border: "3px solid #4169e1"
    },
    previewText: {
        color: "#64748b",
        fontSize: "13px"
    },
    help: {
        color: "#64748b",
        fontSize: "12px",
        marginTop: "-10px",
        marginBottom: "20px"
    },
    button: {
        width: "100%",
        padding: "14px",
        background: "#4169e1",
        color: "white",
        border: "none",
        borderRadius: "8px",
        fontSize: "16px",
        fontWeight: "bold",
        cursor: "pointer"
    },
    message: {
        textAlign: "center",
        marginTop: "18px",
        color: "#166534"
    },
    footer: {
        textAlign: "center",
        marginTop: "25px",
        color: "#64748b"
    },
    home: {
        display: "block",
        textAlign: "center",
        marginTop: "20px",
        color: "#4169e1",
        textDecoration: "none"
    }
};

export default Register;
