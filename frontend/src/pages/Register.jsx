
import { useState } from "react";

function Register() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();
        setMessage("");
        setLoading(true);

        try {
            const response = await fetch(
                "http://localhost:5000/api/auth/register",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ name, email, password })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Registration failed.");
            }

            setMessage("Account created successfully! You can now log in.");
            setName("");
            setEmail("");
            setPassword("");

        } catch (error) {
            setMessage(error.message);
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
                    <label style={styles.label}>Full Name</label>
                    <input
                        type="text"
                        placeholder="Enter your full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        style={styles.input}
                    />

                    <label style={styles.label}>Email Address</label>
                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        style={styles.input}
                    />

                    <label style={styles.label}>Password</label>
                    <input
                        type="password"
                        placeholder="Create a password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        minLength="6"
                        required
                        style={styles.input}
                    />

                    <button
                        type="submit"
                        disabled={loading}
                        style={styles.button}
                    >
                        {loading ? "Creating Account..." : "Create Account"}
                    </button>
                </form>

                {message && (
                    <p style={styles.message}>{message}</p>
                )}

                <p style={styles.footer}>
                    Already have an account? <a href="/login">Login</a>
                </p>

                <a href="/" style={styles.home}>← Back to Home</a>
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
    icon: { fontSize: "45px", textAlign: "center" },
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
