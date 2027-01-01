import { useState } from "react";

function Navbar({ onNavigate, isLoggedIn, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navigate = (page) => {
    onNavigate(page);
    setMenuOpen(false);
  };

  const handleLogout = () => {
    setMenuOpen(false);
    onLogout();
  };

  return (
    <nav className="navbar">
      <button
        type="button"
        className="logo"
        onClick={() => navigate("home")}
      >
        CampusConnect
      </button>

      <button
        type="button"
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation menu"
        aria-expanded={menuOpen}
      >
        {menuOpen ? "✕" : "☰"}
      </button>

      <div className={`nav-links ${menuOpen ? "open" : ""}`}>
        <button onClick={() => navigate("discover")}>Discover</button>

        <button onClick={() => navigate("connections")}>
          My Connections 💜
        </button>

        <button onClick={() => navigate("matches")}>
          Matches 💜
        </button>

        <button onClick={() => navigate("messages")}>
          Messages 💬
        </button>

        <button onClick={() => navigate("myprofile")}>
          My Profile
        </button>

        <button onClick={() => navigate("assistant")}>
          AI Assistant 🤖
        </button>

        {isLoggedIn ? (
          <button
            type="button"
            className="login-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        ) : (
          <>
            <button onClick={() => navigate("login")}>Login</button>
            <button onClick={() => navigate("register")}>Register</button>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;