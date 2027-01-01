import { useEffect, useState } from "react";
import "./Matches.css";
import Chat from "./Chat";
import API_BASE_URL from "../api";

function Matches() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedMatch, setSelectedMatch] = useState(null);

  useEffect(() => {
    const userId = localStorage.getItem("user_id");

    if (!userId) {
      setError("Please log in to view your matches.");
      setLoading(false);
      return;
    }

    fetch(`${API_BASE_URL}/api/matches/${userId}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Could not load matches.");
        }

        return response.json();
      })
      .then((data) => {
        setMatches(data);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (selectedMatch) {
    return <Chat match={selectedMatch} onBack={() => setSelectedMatch(null)} />;
  }

  if (loading) {
    return (
      <div className="matches-page">
        <p>Finding your matches... 💜</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="matches-page">
        <p className="matches-error">{error}</p>
      </div>
    );
  }

  return (
    <div className="matches-page">
      <header className="matches-header">
        <p className="matches-eyebrow">CAMPUSCONNECT 💜</p>

        <h1>Your Matches ✨</h1>

        <p>
          Discover the people you've connected with and explore what you have in
          common.
        </p>
      </header>

      {matches.length === 0 ? (
        <div className="matches-empty">
          <div className="matches-heart">♡</div>

          <h2>No matches yet</h2>

          <p>Keep discovering students and building meaningful connections.</p>
        </div>
      ) : (
        <div className="matches-grid">
          {matches.map((match) => (
            <article className="match-card" key={match.user_id}>
              <div className="match-photo">
                {match.profile_photo ? (
                  <img
                    src={`${API_BASE_URL}/uploads/${encodeURIComponent(
                      match.profile_photo,
                    )}`}
                    alt={`${match.name}'s profile`}
                  />
                ) : (
                  <span>💜</span>
                )}
              </div>

              <div className="match-info">
                <h2>
                  {match.name}
                  {match.age ? `, ${match.age}` : ""}
                </h2>

                <p>
                  {[match.department, match.course]
                    .filter(Boolean)
                    .join(" • ") || "CampusConnect student"}
                </p>

                <span className="match-badge">✓ Connection accepted</span>

                {match.match_score !== null && (
                  <div className="match-compatibility">
                    <h3>Compatibility: {match.match_score}%</h3>

                    <p>
                      Profile information coverage: {match.match_confidence}%
                    </p>
                  </div>
                )}

                {match.bio && <p className="match-bio">{match.bio}</p>}

                {match.common_interests?.length > 0 && (
                  <div className="match-interests">
                    <h3>Common Interests</h3>

                    <div className="interest-tags">
                      {match.common_interests.map((interest) => (
                        <span key={interest}>{interest}</span>
                      ))}
                    </div>
                  </div>
                )}

                {match.match_reasons?.length > 0 && (
                  <div className="match-reasons">
                    <h3>Why you match</h3>

                    <ul>
                      {match.match_reasons.map((reason, index) => (
                        <li key={index}>{reason}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {match.relationship_goal && (
                  <p>
                    <strong>Relationship goal:</strong>{" "}
                    {match.relationship_goal}
                  </p>
                )}

                <button
                  className="open-chat-button"
                  type="button"
                  onClick={() => setSelectedMatch(match)}
                >
                  💬 Chat now
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="matches-disclaimer">
        Compatibility scores are experimental profile similarity indicators, not
        guarantees of personal compatibility.
      </p>
    </div>
  );
}

export default Matches;
