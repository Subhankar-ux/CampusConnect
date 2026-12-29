import { useEffect, useState } from "react";
import "./Messages.css";
import Chat from "./Chat";

function Messages() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedMatch, setSelectedMatch] = useState(null);

  useEffect(() => {
    const userId = localStorage.getItem("user_id");

    if (!userId) {
      setError("Please log in to view your messages.");
      setLoading(false);
      return;
    }

    fetch(`http://127.0.0.1:8000/api/matches/${userId}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Could not load your connections.");
        }
        return response.json();
      })
      .then((data) => setMatches(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (selectedMatch) {
    return (
      <Chat
        match={selectedMatch}
        onBack={() => setSelectedMatch(null)}
      />
    );
  }

  if (loading) {
    return (
      <div className="messages-page">
        <p>Loading your messages... 💬</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="messages-page">
        <p className="messages-error">{error}</p>
      </div>
    );
  }

  return (
    <div className="messages-page">
      <header className="messages-header">
        <p className="messages-eyebrow">CAMPUSCONNECT 💜</p>
        <h1>Your Messages 💬</h1>
        <p>Connect and have meaningful conversations with your matches.</p>
      </header>

      {matches.length === 0 ? (
        <div className="messages-empty">
          <h2>No connections yet</h2>
          <p>
            Accept connection requests or discover new students to start
            conversations.
          </p>
        </div>
      ) : (
        <div className="messages-list">
          {matches.map((match) => (
            <article className="message-card" key={match.user_id}>
              <div className="message-photo">
                {match.profile_photo ? (
                  <img
                    src={`http://127.0.0.1:8000/uploads/${encodeURIComponent(
                      match.profile_photo
                    )}`}
                    alt={`${match.name}'s profile`}
                  />
                ) : (
                  <span>💜</span>
                )}
              </div>

              <div className="message-info">
                <h2>{match.name}</h2>
                <p>
                  {[match.department, match.course]
                    .filter(Boolean)
                    .join(" • ") || "CampusConnect student"}
                </p>
                <span>✓ Connected</span>
              </div>

              <button
                type="button"
                className="message-open-button"
                onClick={() => setSelectedMatch(match)}
              >
                Open Chat 💬
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default Messages;