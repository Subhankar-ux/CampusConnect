import { useEffect, useState, useCallback } from "react";
import "./Chat.css";
import API_BASE_URL from "../api";

const API = API_BASE_URL;

function Chat({ match, onBack }) {
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const userId = localStorage.getItem("user_id");

  const loadMessages = useCallback(async () => {
    if (!userId || !match?.user_id) {
      setError("Please log in and select a match.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `${API}/api/messages/${userId}/${match.user_id}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not load messages.");
      }

      setMessages(data);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }, [userId, match?.user_id]);

  useEffect(() => {
    loadMessages();

    // Refresh the conversation every 5 seconds.
    const interval = setInterval(loadMessages, 5000);

    return () => clearInterval(interval);
  }, [loadMessages]);

  async function handleSend(event) {
    event.preventDefault();

    const trimmedContent = content.trim();

    if (!trimmedContent || sending) return;

    setSending(true);
    setError("");

    try {
      const response = await fetch(`${API}/api/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sender_id: Number(userId),
          receiver_id: Number(match.user_id),
          content: trimmedContent,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not send message.");
      }

      setContent("");
      await loadMessages();
    } catch (err) {
      setError(err.message || "Unable to send your message.");
    } finally {
      setSending(false);
    }
  }

  if (!match) {
    return (
      <div className="chat-page">
        <p>Please select a match to start chatting.</p>
        <button onClick={onBack}>← Back to Matches</button>
      </div>
    );
  }

  return (
    <div className="chat-page">
      <div className="chat-container">
        <header className="chat-header">
          <button className="chat-back" onClick={onBack}>
            ← Matches
          </button>

          <div className="chat-person">
            <div className="chat-avatar">
              {match.profile_photo ? (
                <img
                  src={`${API}/uploads/${encodeURIComponent(
                    match.profile_photo
                  )}`}
                  alt={match.name}
                />
              ) : (
                <span>💜</span>
              )}
            </div>

            <div>
              <h2>{match.name}</h2>
              <p>
                {[match.department, match.course]
                  .filter(Boolean)
                  .join(" • ") || "Your CampusConnect match"}
              </p>
            </div>
          </div>
        </header>

        <main className="chat-messages">
          {loading ? (
            <p className="chat-notice">Loading conversation...</p>
          ) : messages.length === 0 ? (
            <div className="chat-empty">
              <span>💌</span>
              <h3>Start something lovely</h3>
              <p>Send a friendly hello to begin your conversation.</p>
            </div>
          ) : (
            messages.map((message) => {
              const isMine = Number(message.sender_id) === Number(userId);

              return (
                <div
                  key={message.id}
                  className={`chat-message ${
                    isMine ? "chat-message-mine" : "chat-message-theirs"
                  }`}
                >
                  <div className="chat-bubble">
                    <p>{message.content}</p>
                    <time>
                      {message.created_at
                        ? new Date(message.created_at).toLocaleTimeString(
                            [],
                            { hour: "2-digit", minute: "2-digit" }
                          )
                        : ""}
                    </time>
                  </div>
                </div>
              );
            })
          )}
        </main>

        {error && <p className="chat-error">{error}</p>}

        <form className="chat-input-area" onSubmit={handleSend}>
          <input
            type="text"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Write something nice..."
            maxLength={2000}
            aria-label="Write a message"
            disabled={sending}
          />

          <button
            type="submit"
            disabled={sending || !content.trim()}
          >
            {sending ? "Sending..." : "Send 💜"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Chat;