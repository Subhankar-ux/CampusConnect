import { useEffect, useState } from "react";
import "./Discover.css";
import API_BASE_URL from "../api";

function Discover() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const userId = localStorage.getItem("user_id");

    if (!userId) {
      setError("Please log in to discover people.");
      setLoading(false);
      return;
    }

    fetch(`${API_BASE_URL}/api/discover/${userId}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Could not load profiles.");
        }

        return response.json();
      })
      .then((data) => {
        setProfiles(data);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  async function handleAction(profile, action) {
    const userId = localStorage.getItem("user_id");

    if (!userId) {
      setError("Please log in to continue.");
      return;
    }

    setProcessingId(profile.user_id);
    setMessage("");
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/connections`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sender_id: Number(userId),
          receiver_id: profile.user_id,
          action,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not save your action.");
      }

      setMessage(
        action === "connect"
          ? `💜 Connection request sent to ${profile.name}!`
          : `You passed on ${profile.name}.`,
      );

      setProfiles((currentProfiles) =>
        currentProfiles.filter((item) => item.user_id !== profile.user_id),
      );
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setProcessingId(null);
    }
  }

  if (loading) {
    return (
      <div className="discover-page">
        <p>Finding your campus connections...</p>
      </div>
    );
  }

  if (error && profiles.length === 0) {
    return (
      <div className="discover-page">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="discover-page">
      <header className="discover-header">
        <div>
          <p className="discover-eyebrow">YOUR CAMPUS, YOUR CONNECTIONS</p>

          <h1>
            Discover people <span>✨</span>
          </h1>

          <p className="discover-subtitle">
            Meet students, share interests, and make meaningful connections.
          </p>
        </div>

        <span className="discover-count">
          {profiles.length} {profiles.length === 1 ? "person" : "people"}
        </span>
      </header>

      {message && (
        <p className="discover-message" role="status">
          {message}
        </p>
      )}

      {error && profiles.length > 0 && (
        <p className="discover-error" role="alert">
          {error}
        </p>
      )}

      {profiles.length === 0 ? (
        <div className="discover-empty">
          <div>💜</div>
          <h2>No profiles to discover right now</h2>
          <p>
            You've reached the end of the current list. Check back later when
            more students join CampusConnect.
          </p>
        </div>
      ) : (
        <div className="discover-grid">
          {profiles.map((profile) => {
            const score =
              profile.match_score !== null &&
              profile.match_score !== undefined &&
              Number.isFinite(Number(profile.match_score))
                ? Math.min(100, Math.max(0, Number(profile.match_score)))
                : null;

            const coverage =
              profile.match_confidence !== null &&
              profile.match_confidence !== undefined &&
              Number.isFinite(Number(profile.match_confidence))
                ? Math.min(100, Math.max(0, Number(profile.match_confidence)))
                : null;

            const hasEnoughInformation = coverage !== null && coverage >= 50;

            const scoreClass =
              score === null
                ? ""
                : score >= 70
                  ? "match-high"
                  : score >= 40
                    ? "match-medium"
                    : "match-low";

            const personalizationBoost =
              profile.personalization_boost !== null &&
              profile.personalization_boost !== undefined &&
              Number.isFinite(Number(profile.personalization_boost))
                ? Math.max(
                    0,
                    Math.min(5, Number(profile.personalization_boost)),
                  )
                : 0;

            const rankingScore =
              profile.ranking_score !== null &&
              profile.ranking_score !== undefined &&
              Number.isFinite(Number(profile.ranking_score))
                ? Math.max(0, Math.min(105, Number(profile.ranking_score)))
                : score;

            const personalizationEnabled =
              profile.personalization_enabled === true;

            const breakdown = profile.score_breakdown;

            const breakdownItems = [
              {
                key: "interests",
                label: "Shared interests",
                icon: "🎯",
                weight: 40,
              },
              {
                key: "bio",
                label: "Bio similarity",
                icon: "🧠",
                weight: 30,
              },
              {
                key: "relationship_goal",
                label: "Relationship goals",
                icon: "💜",
                weight: 20,
              },
              {
                key: "academic_context",
                label: "Academic context",
                icon: "🎓",
                weight: 10,
              },
            ];

            return (
              <article className="discover-card" key={profile.user_id}>
                <div className="discover-photo">
                  {profile.profile_photo ? (
                    <img
                      src={`${API_BASE_URL}/uploads/${encodeURIComponent(
                        profile.profile_photo,
                      )}`}
                      alt={`${profile.name}'s profile`}
                    />
                  ) : (
                    <div className="discover-no-photo">👤</div>
                  )}
                </div>

                <div className="discover-card-content">
                  {/* Profile information */}
                  <h2>
                    {profile.name}
                    {profile.age ? `, ${profile.age}` : ""}
                  </h2>

                  <p className="discover-course">
                    {[profile.department, profile.course, profile.year]
                      .filter(Boolean)
                      .join(" • ") || "CampusConnect student"}
                  </p>

                  <p className="discover-bio">
                    {profile.bio || "This student hasn't added a bio yet."}
                  </p>

                  {profile.relationship_goal && (
                    <div className="discover-goal">
                      💜 {profile.relationship_goal}
                    </div>
                  )}

                  {/* Compatibility and personalised recommendation */}
                  <section
                    className="match-section"
                    aria-label="Profile compatibility and recommendation"
                  >
                    {score !== null && hasEnoughInformation ? (
                      <>
                        <div className="match-score-row">
                          <div>
                            <p className="match-label">YOUR COMPATIBILITY</p>

                            <p className="match-caption">
                              Based on available profile details
                            </p>
                          </div>

                          <span className={`match-score ${scoreClass}`}>
                            {score.toFixed(0)}%
                          </span>
                        </div>

                        <div
                          className="match-progress-track"
                          role="progressbar"
                          aria-label="Compatibility score"
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={score}
                        >
                          <div
                            className={`match-progress-fill ${scoreClass}`}
                            style={{ width: `${score}%` }}
                          />
                        </div>

                        {coverage < 80 && (
                          <p className="match-information-notice">
                            ℹ️ Limited profile information. This estimate may
                            change as more details become available.
                          </p>
                        )}
                      </>
                    ) : (
                      <div className="match-insufficient">
                        <p className="match-label">YOUR COMPATIBILITY</p>

                        <p className="match-insufficient-title">
                          ℹ️ Not enough profile information
                        </p>

                        <p className="match-caption">
                          A reliable estimate isn't available yet. More profile
                          details can help improve the suggestion.
                        </p>
                      </div>
                    )}

                    {/* Personalised recommendation information */}
                    <div className="personalization-panel">
                      <p className="personalization-title">
                        ✨ Personalised recommendation
                      </p>

                      {personalizationEnabled ? (
                        <>
                          <p className="personalization-description">
                            Your recommendations now take the interests of your
                            existing connections into account.
                          </p>

                          {personalizationBoost > 0 ? (
                            <div className="personalization-boost">
                              <span>Personalisation adjustment</span>
                              <strong>
                                +{personalizationBoost.toFixed(1)} points
                              </strong>
                            </div>
                          ) : (
                            <p className="personalization-description">
                              No additional adjustment was needed for this
                              profile.
                            </p>
                          )}

                          {rankingScore !== null && (
                            <p className="personalization-ranking">
                              Recommendation ranking score:{" "}
                              <strong>{rankingScore.toFixed(1)}</strong>
                            </p>
                          )}
                        </>
                      ) : (
                        <p className="personalization-description">
                          Personalisation unlocks after at least two accepted
                          connections. For now, recommendations use profile
                          compatibility alone.
                        </p>
                      )}
                    </div>

                    {/* Shared interests */}
                    {profile.common_interests?.length > 0 && (
                      <div className="common-interests-section">
                        <p className="match-detail-title">
                          🎯 {profile.common_interests.length} shared{" "}
                          {profile.common_interests.length === 1
                            ? "interest"
                            : "interests"}
                        </p>

                        <div className="common-interests">
                          {profile.common_interests.map((interest) => (
                            <span key={interest} className="interest-tag">
                              {interest}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Matching explanations */}
                    {profile.match_reasons?.length > 0 && (
                      <div className="match-reasons">
                        <p className="match-detail-title">
                          💜 Why you might connect
                        </p>

                        <div className="match-reasons-list">
                          {profile.match_reasons.map((reason, index) => (
                            <div
                              className="match-reason-item"
                              key={`${reason}-${index}`}
                            >
                              <span className="match-reason-icon">✓</span>
                              <span>{reason}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Expandable compatibility score breakdown */}
                    {breakdown && (
                      <details className="match-breakdown">
                        <summary>
                          <span>📊 How we calculated this match</span>
                          <span className="breakdown-arrow" aria-hidden="true">
                            ⌄
                          </span>
                        </summary>

                        <div className="breakdown-content">
                          <p className="breakdown-intro">
                            Your compatibility estimate uses these profile
                            signals:
                          </p>

                          {breakdownItems.map((item) => {
                            const rawValue = breakdown[item.key];

                            const componentScore =
                              rawValue !== null &&
                              rawValue !== undefined &&
                              Number.isFinite(Number(rawValue))
                                ? Math.min(100, Math.max(0, Number(rawValue)))
                                : null;

                            return (
                              <div className="breakdown-item" key={item.key}>
                                <div className="breakdown-item-heading">
                                  <span>
                                    {item.icon} {item.label}
                                  </span>

                                  <span className="breakdown-weight">
                                    Weight: {item.weight}%
                                  </span>
                                </div>

                                {componentScore !== null ? (
                                  <>
                                    <div className="breakdown-bar-track">
                                      <div
                                        className="breakdown-bar-fill"
                                        style={{
                                          width: `${componentScore}%`,
                                        }}
                                      />
                                    </div>

                                    <p className="breakdown-score">
                                      {componentScore.toFixed(1)}%
                                    </p>
                                  </>
                                ) : (
                                  <p className="breakdown-unavailable">
                                    Not enough information
                                  </p>
                                )}
                              </div>
                            );
                          })}

                          <p className="breakdown-disclaimer">
                            Component scores measure profile similarity, not the
                            probability of personal compatibility. Missing
                            information changes how the available weights are
                            normalized. Personalisation affects recommendation
                            ordering separately and does not change this
                            compatibility score.
                          </p>
                        </div>
                      </details>
                    )}
                  </section>

                  {/* Existing Connect and Pass actions */}
                  <div className="discover-actions">
                    <button
                      type="button"
                      className="pass-btn"
                      disabled={processingId === profile.user_id}
                      onClick={() => handleAction(profile, "pass")}
                    >
                      {processingId === profile.user_id
                        ? "Saving..."
                        : "✕ Pass"}
                    </button>

                    <button
                      type="button"
                      className="connect-btn"
                      disabled={processingId === profile.user_id}
                      onClick={() => handleAction(profile, "connect")}
                    >
                      {processingId === profile.user_id
                        ? "Saving..."
                        : "♡ Connect"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="match-disclaimer">
        Compatibility scores are experimental estimates based on profile
        information, not guarantees of personal compatibility. Personalised
        ranking is also experimental and is not a prediction of whether a
        relationship will succeed.
      </p>
    </div>
  );
}

export default Discover;
