
import "./Home.css";

function Home() {
    return (
        <div className="home-page">
            <nav className="navbar">
                <div className="brand">
                    <span className="brand-icon">📚</span>
                    <span>College<span className="brand-highlight">Notes</span></span>
                </div>

                <div className="nav-links">
                    <a href="/">Home</a>
                    <a href="#resources">Resources</a>
                    <a href="/terms">About</a>
                </div>

                <div className="nav-actions">
                    <a className="login-link" href="/login">Login</a>
                    <a className="register-btn" href="/register">Get Started</a>
                </div>
            </nav>

            <main>
                <section className="hero">
                    <div className="hero-content">
                        <span className="eyebrow">YOUR LEARNING SPACE</span>
                        <h1>All Your College Notes. <span>One Place.</span></h1>
                        <p>
                            Discover, organize and share academic resources.
                            Make studying easier with your college learning community.
                        </p>

                        <div className="hero-actions">
                            <a href="#resources" className="primary-btn">Explore Resources →</a>
                            <a href="/register" className="secondary-btn">Create Account</a>
                        </div>

                        <div className="hero-stats">
                            <div><strong>Easy</strong><small>Resource Access</small></div>
                            <div><strong>Organized</strong><small>Study Materials</small></div>
                            <div><strong>Secure</strong><small>File Management</small></div>
                        </div>
                    </div>

                    <div className="hero-visual">
                        <div className="book-card">
                            <div className="book-icon">📖</div>
                            <h3>Your Learning Library</h3>
                            <p>Everything you need for your studies.</p>
                            <div className="resource-row">📘 Lecture Notes</div>
                            <div className="resource-row">📄 Exam Preparation</div>
                            <div className="resource-row">💻 Programming Resources</div>
                        </div>
                    </div>
                </section>

                <section className="resources-section" id="resources">
                    <span className="eyebrow">LEARN WITHOUT LIMITS</span>
                    <h2>Explore Study Resources</h2>
                    <p>Find academic materials organized for easier learning.</p>

                    <div className="resource-grid">
                        <article className="resource-card">
                            <span>📚</span>
                            <h3>Lecture Notes</h3>
                            <p>Access useful notes from your subjects.</p>
                        </article>
                        <article className="resource-card">
                            <span>📝</span>
                            <h3>Exam Materials</h3>
                            <p>Prepare with organized academic materials.</p>
                        </article>
                        <article className="resource-card">
                            <span>💻</span>
                            <h3>Practical Resources</h3>
                            <p>Explore programming and practical study files.</p>
                        </article>
                    </div>
                </section>
            </main>

            <footer className="footer">
                <p>© 2026 College Notes Management System. All rights reserved.</p>
            </footer>
        </div>
    );
}

export default Home;
