
import { useState } from "react";
import { apiUrl } from "../config/api";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();

        setMessage("");
        setLoading(true);

        try {
            const response = await fetch(
                apiUrl("/api/auth/login"),
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email,
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Login failed.");
                setLoading(false);
                return;
            }

            // Save login information
            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));

            alert("Login successful! Welcome, " + data.user.name);

            window.location.href = "/dashboard";
        } catch (error) {
            setMessage("Cannot connect to the server. Please try again.");
        }

        setLoading(false);
    };

    return (
        <div style={styles.page}>
            <div style={styles.card}>
                <div style={styles.icon}>📚</div>

                <h1 style={styles.title}>Welcome Back</h1>

                <p style={styles.subtitle}>
                    Login to access your study resources.
                </p>

                <form onSubmit={handleLogin}>
                    <label htmlFor="login-email" style={styles.label}>
                        Email Address
                    </label>

                    <input
                        id="login-email"
                        type="email"
                        name="email"
                        autoComplete="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        style={styles.input}
                    />

                    <label htmlFor="login-password" style={styles.label}>
                        Password
                    </label>

                    <input
                        id="login-password"
                        type="password"
                        name="password"
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        style={styles.input}
                    />

                    {message && (
                        <p role="alert" aria-live="polite" style={styles.error}>{message}</p>
                    )}

                    <button
                        type="submit"
                        style={styles.button}
                        disabled={loading}
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>

                <p style={styles.footer}>
                    Don't have an account?{" "}
                    <a href="/register">Create Account</a>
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
    error: {
        color: "#dc2626",
        fontSize: "14px",
        marginBottom: "15px"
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

export default Login;
