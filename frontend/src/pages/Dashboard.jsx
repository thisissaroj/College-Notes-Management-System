
import { useEffect, useState } from "react";
import { apiUrl } from "../config/api";

function Dashboard() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchProfile = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                window.location.href = "/login";
                return;
            }

            try {
                const response = await fetch(
                    apiUrl("/api/auth/profile"),
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok || !data.success) {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                    window.location.href = "/login";
                    return;
                }

                setUser(data.user);

                localStorage.setItem(
                    "user",
                    JSON.stringify(data.user)
                );

            } catch (err) {
                setError("Unable to connect to the server. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
    };

    const handleNotesManagement = () => {
        window.location.href = "/notes";
    };

    if (loading) {
        return <p>Loading dashboard...</p>;
    }

    if (error) {
        return <p>{error}</p>;
    }

    if (!user) {
        return <p>Unable to load user information.</p>;
    }

    return (
        <div style={styles.page}>
            <div style={styles.card}>

                <h1 style={styles.title}>
                    📚 Student Dashboard
                </h1>

                <p style={styles.welcome}>
                    Welcome, {user.name}!
                </p>

                {/* Profile Picture */}
                <div style={styles.profileContainer}>
                    {user.profile_picture ? (
                        <img
                            src={apiUrl(user.profile_picture)}
                            alt="User Profile"
                            style={styles.profilePicture}
                        />
                    ) : (
                        <div style={styles.noPicture}>
                            No Photo
                        </div>
                    )}
                </div>

                {/* Account Information */}
                <div style={styles.info}>
                    <h3>Account Information</h3>

                    <p><strong>Name:</strong> {user.name}</p>
                    <p><strong>Email:</strong> {user.email}</p>
                    <p><strong>Role:</strong> {user.role}</p>

                    <p>
                        <strong>Account Created:</strong>{" "}
                        {user.created_at
                            ? new Date(user.created_at).toLocaleString()
                            : "Not available"}
                    </p>
                </div>

                {/* Notes Management Button */}
                <button
                    onClick={handleNotesManagement}
                    style={styles.notesButton}
                >
                    📚 Notes Management
                </button>

                {/* Logout Button */}
                <button
                    onClick={handleLogout}
                    style={styles.button}
                >
                    Logout
                </button>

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
        padding: "35px",
        borderRadius: "15px",
        width: "100%",
        maxWidth: "550px",
        boxShadow: "0 10px 30px rgba(0,0,0,0.08)"
    },

    title: {
        color: "#172554",
        textAlign: "center"
    },

    welcome: {
        textAlign: "center",
        fontSize: "20px",
        color: "#4169e1"
    },

    profileContainer: {
        display: "flex",
        justifyContent: "center",
        marginTop: "20px"
    },

    profilePicture: {
        width: "120px",
        height: "120px",
        borderRadius: "50%",
        objectFit: "cover",
        border: "4px solid #4169e1"
    },

    noPicture: {
        width: "120px",
        height: "120px",
        borderRadius: "50%",
        background: "#e2e8f0",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        color: "#64748b"
    },

    info: {
        background: "#f8fafc",
        padding: "20px",
        borderRadius: "10px",
        marginTop: "25px",
        lineHeight: "1.8"
    },

    notesButton: {
        width: "100%",
        padding: "13px",
        marginTop: "25px",
        background: "#16a34a",
        color: "white",
        border: "none",
        borderRadius: "8px",
        cursor: "pointer",
        fontSize: "16px",
        fontWeight: "bold"
    },

    button: {
        width: "100%",
        padding: "13px",
        marginTop: "15px",
        background: "#4169e1",
        color: "white",
        border: "none",
        borderRadius: "8px",
        cursor: "pointer",
        fontSize: "16px"
    }
};

export default Dashboard;
