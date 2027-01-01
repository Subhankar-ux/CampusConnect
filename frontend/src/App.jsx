import Login from "./pages/Login";
import ProfileSetup from "./pages/ProfileSetup";
import { useState, useEffect } from "react";
import "./App.css";
import API_BASE_URL from "./api";
import Register from "./pages/Register";
import MyProfile from "./pages/MyProfile";
import Discover from "./pages/Discover";
import MyConnections from "./pages/MyConnections";
import Matches from "./pages/Matches";
import Messages from "./pages/Messages";
import Navbar from "./pages/Navbar";
import AIAssistant from "./pages/AIAssistant";
import EditProfile from "./pages/EditProfile";

function App() {
  const [backendStatus, setBackendStatus] = useState("Checking backend...");
  useEffect(() => {
    const handlePopState = (event) => {
      setPage(event.state?.page || "home");
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/health`)
      .then((response) => response.json())
      .then((data) => {
        setBackendStatus(data.status);
      })
      .catch(() => {
        setBackendStatus("Backend connection failed");
      });
  }, []);

  const [page, setPage] = useState(() => {
    return window.history.state?.page || "home";
  });
  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem("user_id")),
  );

  function requireLogin(targetPage) {
    if (!localStorage.getItem("user_id")) {
      setIsLoggedIn(false);
      handleNavigate("login");
      return;
    }

    handleNavigate(targetPage);
  }

  function handleNavigate(targetPage) {
    if (
      targetPage !== "home" &&
      targetPage !== "login" &&
      targetPage !== "register"
    ) {
      if (!localStorage.getItem("user_id")) {
        setIsLoggedIn(false);
        targetPage = "login";
      }
    }

    window.history.pushState({ page: targetPage }, "", `/#${targetPage}`);
    setPage(targetPage);
  }

  function handleLogout() {
    localStorage.removeItem("user_id");
    setIsLoggedIn(false);
    setPage("home");
  }

  function renderPageWithNavbar(component) {
    return (
      <div className="app">
        <Navbar
          onNavigate={handleNavigate}
          isLoggedIn={isLoggedIn}
          onLogout={handleLogout}
        />
        {component}
      </div>
    );
  }

  if (page === "register") {
    return <Register setPage={setPage} />;
  }

  if (page === "login") {
    return (
      <Login
        onLogin={(userId, hasProfile) => {
          setIsLoggedIn(true);

          if (hasProfile) {
            setPage("myprofile");
          } else {
            setPage("profile");
          }
        }}
      />
    );
  }

  if (page === "profile") {
    return <ProfileSetup />;
  }

  if (page === "discover") {
    return localStorage.getItem("user_id") ? (
      renderPageWithNavbar(<Discover />)
    ) : (
      <Login
        onLogin={(userId, hasProfile) => {
          setIsLoggedIn(true);
          setPage(hasProfile ? "myprofile" : "profile");
        }}
      />
    );
  }

  if (page === "myprofile") {
    return localStorage.getItem("user_id") ? (
      renderPageWithNavbar(<MyProfile onNavigate={handleNavigate} />)
    ) : (
      <Login
        onLogin={(userId, hasProfile) => {
          setIsLoggedIn(true);
          setPage(hasProfile ? "myprofile" : "profile");
        }}
      />
    );
  }

  if (page === "editprofile") {
    return localStorage.getItem("user_id") ? (
      renderPageWithNavbar(<EditProfile onNavigate={handleNavigate} />)
    ) : (
      <Login
        onLogin={(userId, hasProfile) => {
          setIsLoggedIn(true);
          setPage(hasProfile ? "myprofile" : "profile");
        }}
      />
    );
  }

  if (page === "connections") {
    return localStorage.getItem("user_id") ? (
      renderPageWithNavbar(<MyConnections />)
    ) : (
      <Login
        onLogin={(userId, hasProfile) => {
          setIsLoggedIn(true);
          setPage(hasProfile ? "myprofile" : "profile");
        }}
      />
    );
  }

  if (page === "matches") {
    return localStorage.getItem("user_id") ? (
      renderPageWithNavbar(<Matches />)
    ) : (
      <Login
        onLogin={(userId, hasProfile) => {
          setIsLoggedIn(true);
          setPage(hasProfile ? "myprofile" : "profile");
        }}
      />
    );
  }

  if (page === "messages") {
    return isLoggedIn
      ? renderPageWithNavbar(<Messages />)
      : renderPageWithNavbar(<Login />);
  }

  if (page === "assistant" && isLoggedIn) {
    return renderPageWithNavbar(<AIAssistant onNavigate={handleNavigate} />);
  }
  return (
    <div className="app">
      <Navbar
        onNavigate={handleNavigate}
        isLoggedIn={isLoggedIn}
        onLogout={handleLogout}
      />

      <main className="hero">
        <div className="hero-content">
          <p className="eyebrow">MADE FOR CAMPUS CONNECTIONS</p>

          <h1>
            Meet someone who
            <span> gets you.</span>
          </h1>

          <p className="description">
            Discover people with shared interests, personalities and
            experiences. Find meaningful connections within your campus
            community.
          </p>
          <p>Backend: {backendStatus}</p>
          <div className="hero-buttons">
            <button className="primary-btn" onClick={() => setPage("register")}>
              Get Started
            </button>
            <button
              className="secondary-btn"
              onClick={() => requireLogin("discover")}
            >
              Explore
            </button>
            <button
              className="secondary-btn"
              onClick={() => requireLogin("myprofile")}
            >
              My Profile
            </button>
          </div>

          <div className="features">
            <div>
              <strong>🤝</strong>
              <p>Meaningful connections</p>
            </div>

            <div>
              <strong>🤖</strong>
              <p>AI-powered matching</p>
            </div>

            <div>
              <strong>🔒</strong>
              <p>Privacy focused</p>
            </div>
          </div>
        </div>

        <div className="hero-card">
          <div className="profile-card">
            <div className="profile-image">💜</div>

            <div className="profile-info">
              <h2>Find your people</h2>
              <p>Shared interests • Similar vibes</p>

              <div className="interest-list">
                <span>🎵 Music</span>
                <span>💻 Coding</span>
                <span>☕ Cafés</span>
                <span>🎬 Movies</span>
              </div>
            </div>

            <div className="match-badge">
              <strong>87%</strong>
              <small>compatibility</small>
            </div>
          </div>
        </div>
      </main>

      <footer>
        <p>
          CampusConnect · An independent student project made by @Prince_Subho
        </p>
      </footer>
    </div>
  );
}

export default App;
