function Navbar({ onNavigate, isLoggedIn, onLogout }) {
  return (
    <nav className="navbar">
      <button type="button" className="logo" onClick={() => onNavigate("home")}>
        CampusConnect
      </button>

      <div className="nav-links">
        <button onClick={() => onNavigate("discover")}>Discover</button>

        <button onClick={() => onNavigate("connections")}>
          My Connections 💜
        </button>

        <button onClick={() => onNavigate("matches")}>Matches 💜</button>
        <button onClick={() => onNavigate("messages")}>Messages 💬</button>
        <button onClick={() => onNavigate("myprofile")}>My Profile</button>
        <button onClick={() => onNavigate("assistant")}>AI Assistant 🤖</button>
        {isLoggedIn ? (
          <button type="button" className="login-btn" onClick={onLogout}>
            Logout
          </button>
        ) : (
          <>
            <button onClick={() => onNavigate("login")}>Login</button>

            <button onClick={() => onNavigate("register")}>Register</button>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
