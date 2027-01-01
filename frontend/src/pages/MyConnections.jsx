import { useEffect, useState } from "react";
import "./MyConnections.css";
import API_BASE_URL from "../api";

function MyConnections() {
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const userId = localStorage.getItem("user_id");

    if (!userId) {
      setError("Please log in to view your connections.");
      setLoading(false);
      return;
    }

    fetch(`${API_BASE_URL}/api/connections/${userId}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Could not load your connections.");
        }

        return response.json();
      })
      .then((data) => {
        setConnections(data);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const incoming = connections.filter(
    (connection) => connection.direction === "incoming",
  );

  const outgoing = connections.filter(
    (connection) => connection.direction === "outgoing",
  );
  const accepted = connections.filter(
    (connection) => connection.status === "accepted",
  );

  async function handleResponse(connectionId, action) {
    const userId = localStorage.getItem("user_id");

    if (!userId) {
      setError("Please log in to continue.");
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/connections/${connectionId}/respond?user_id=${userId}&action=${action}`,
        {
          method: "PUT",
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not update the request.");
      }

      // Refresh the connection list
      const updatedResponse = await fetch(
        `${API_BASE_URL}/api/connections/${userId}`,
      );

      if (!updatedResponse.ok) {
        throw new Error("Request updated, but the list could not refresh.");
      }

      const updatedConnections = await updatedResponse.json();
      setConnections(updatedConnections);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  function renderConnectionCard(connection) {
    return (
      <article className="connection-card" key={connection.connection_id}>
        <div className="connection-avatar">
          {connection.profile_photo ? (
            <img
              src={`${API_BASE_URL}/uploads/${encodeURIComponent(
                connection.profile_photo,
              )}`}
              alt={`${connection.name}'s profile`}
            />
          ) : (
            <span>👤</span>
          )}
        </div>

        <div className="connection-info">
          <h3>
            {connection.name}
            {connection.age ? `, ${connection.age}` : ""}
          </h3>

          <p>
            {[connection.department, connection.course]
              .filter(Boolean)
              .join(" • ") || "CampusConnect student"}
          </p>

          <span className={`connection-status ${connection.status}`}>
            {connection.status}
          </span>
          {connection.direction === "incoming" &&
            connection.status === "pending" && (
              <div className="connection-response-actions">
                <button
                  type="button"
                  onClick={() =>
                    handleResponse(connection.connection_id, "accept")
                  }
                >
                  Accept
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleResponse(connection.connection_id, "reject")
                  }
                >
                  Reject
                </button>
              </div>
            )}
        </div>
      </article>
    );
  }

  if (loading) {
    return (
      <div className="connections-page">
        <p>Loading your connections...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="connections-page">
        <p className="connections-error">{error}</p>
      </div>
    );
  }

  return (
    <div className="connections-page">
      <header className="connections-header">
        <p className="connections-eyebrow">YOUR CAMPUS, YOUR PEOPLE</p>

        <h1>My Connections 💜</h1>

        <p>Keep track of the people you're connecting with.</p>
      </header>

      <section className="connections-section">
        <h2>
          Incoming Requests <span>{incoming.length}</span>
        </h2>

        {incoming.length === 0 ? (
          <p className="connections-empty">
            No incoming requests yet. New connections may appear here.
          </p>
        ) : (
          <div className="connections-grid">
            {incoming.map(renderConnectionCard)}
          </div>
        )}
      </section>

      <section className="connections-section">
        <h2>
          Sent Requests <span>{outgoing.length}</span>
        </h2>

        {outgoing.length === 0 ? (
          <p className="connections-empty">
            You haven't sent any connection requests yet.
          </p>
        ) : (
          <div className="connections-grid">
            {outgoing.map(renderConnectionCard)}
          </div>
        )}
      </section>
      <section className="connections-section">
        <h2>
          Accepted Connections <span>{accepted.length}</span>
        </h2>

        {accepted.length === 0 ? (
          <p className="connections-empty">
            Your accepted connections will appear here.
          </p>
        ) : (
          <div className="connections-grid">
            {accepted.map(renderConnectionCard)}
          </div>
        )}
      </section>
    </div>
  );
}

export default MyConnections;
