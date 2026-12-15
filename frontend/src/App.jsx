
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Terms from "./pages/Terms";
import Dashboard from "./pages/Dashboard";
import Notes from "./pages/Notes";

function App() {
    const path = window.location.pathname;

    if (path === "/login") return <Login />;
    if (path === "/register") return <Register />;
    if (path === "/terms") return <Terms />;
    if (path === "/dashboard") return <Dashboard />;
    if (path === "/notes") return <Notes />;

    return <Home />;
}

export default App;

