import { useState } from "react";
import "./AIAssistant.css";
import API_BASE_URL from "../api";

function AIAssistant({ onNavigate }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! I'm your CampusConnect AI assistant. Ask me anything about the app, or try saying 'Open Discover'.",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);

  async function sendMessage(messageText = input) {
    const message = messageText.trim();

    if (!message || loading) return;

    // Handle navigation commands locally.
    const command = message.toLowerCase().replace(/[.!?]/g, "").trim();

    const navigationCommands = [
      {
        phrases: ["open discover", "show discover", "go to discover"],
        page: "discover",
      },
      {
        phrases: ["open my profile", "show my profile", "go to my profile"],
        page: "myprofile",
      },
      {
        phrases: ["show my matches", "open matches", "show matches"],
        page: "matches",
      },
      {
        phrases: ["show my connections", "open connections"],
        page: "connections",
      },
      {
        phrases: ["open messages", "show messages", "go to messages"],
        page: "messages",
      },
    ];

    const matchedCommand = navigationCommands.find((item) =>
      item.phrases.includes(command),
    );

    if (matchedCommand) {
      setMessages((previous) => [
        ...previous,
        { role: "user", text: message },
        {
          role: "assistant",
          text: `Opening ${matchedCommand.page === "myprofile" ? "your profile" : matchedCommand.page}.`,
        },
      ]);

      onNavigate(matchedCommand.page);
      return;
    }

    // Capture previous conversation before adding the current message.
    const conversationHistory = messages
      .slice(1)
      .slice(-10)
      .map(({ role, text }) => ({ role, text }));

    setMessages((previous) => [...previous, { role: "user", text: message }]);

    setInput("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/assistant/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
          history: conversationHistory,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "The assistant couldn't respond.");
      }

      setMessages((previous) => [
        ...previous,
        { role: "assistant", text: data.reply },
      ]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: error.message || "Unable to connect to the AI assistant.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function startVoiceInput() {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert(
        "Voice recognition isn't supported by this browser. Please type your message instead.",
      );
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);

    recognition.onresult = (event) => {
      const spokenMessage = event.results[0][0].transcript;
      setInput(spokenMessage);
      sendMessage(spokenMessage);
    };

    recognition.onerror = () => {
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.start();
  }

  function speakMessage(text) {
    if (!("speechSynthesis" in window)) {
      alert("Speech output isn't supported by this browser.");
      return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = "en-IN";
    speech.rate = 1;

    window.speechSynthesis.speak(speech);
  }

  return (
    <div className="ai-page">
      <div className="ai-header">
        <div>
          <h1>CampusConnect AI</h1>
          <p>Your personal student connection assistant</p>
        </div>

        <button className="ai-back-button" onClick={() => onNavigate("home")}>
          Back to Home
        </button>
      </div>

      <div className="ai-chat-container">
        <div className="ai-messages">
          {messages.map((message, index) => (
            <div key={index} className={`ai-message ${message.role}`}>
              <div className="ai-message-bubble">{message.text}</div>

              {message.role === "assistant" && (
                <button
                  className="ai-speak-button"
                  onClick={() => speakMessage(message.text)}
                  title="Read response aloud"
                  aria-label="Read response aloud"
                >
                  🔊
                </button>
              )}
            </div>
          ))}

          {loading && (
            <div className="ai-loading">CampusConnect AI is thinking...</div>
          )}
        </div>

        <form
          className="ai-input-area"
          onSubmit={(event) => {
            event.preventDefault();
            sendMessage();
          }}
        >
          <button
            type="button"
            className={`ai-mic-button ${listening ? "listening" : ""}`}
            onClick={startVoiceInput}
            disabled={loading}
            title="Speak to the assistant"
            aria-label="Speak to the assistant"
          >
            {listening ? "🎙️" : "🎤"}
          </button>

          <input
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask CampusConnect AI..."
            maxLength={2000}
            disabled={loading}
          />

          <button
            type="submit"
            className="ai-send-button"
            disabled={loading || !input.trim()}
          >
            Send
          </button>
        </form>

        <p className="ai-hint">Try: "Open Discover" or "Show my matches".</p>
      </div>
    </div>
  );
}

export default AIAssistant;
