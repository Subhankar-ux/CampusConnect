import { useEffect, useState } from "react";
import "./MyProfile.css";
import API_BASE_URL from "../api";

function MyProfile({onNavigate}) {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const userId = localStorage.getItem("user_id");

    if (!userId) {
      setError("You are not logged in.");
      return;
    }

    fetch(`${API_BASE_URL}/api/profiles/${userId}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Could not load profile");
        }

        return response.json();
      })
      .then((data) => {
        setProfile(data);
      })
      .catch((error) => {
        setError(error.message);
      });
  }, []);

  if (error) {
    return (
      <div className="my-profile-page">
        <div className="my-profile-card">
          <button
            type="button"
            onClick={() => {
              window.location.href = "/?page=discover";
            }}
          >
            Discover People
          </button>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="my-profile-page">
        <div className="my-profile-card">
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="my-profile-page">
      <div className="my-profile-card">
        <div className="my-profile-photo">
          {profile.profile_photo ? (
            <img
             src={`${API_BASE_URL}/uploads/${profile.profile_photo}`}
              alt="Profile"
            />
          ) : (
            <div className="no-photo">👤</div>
          )}
        </div>

        <h1>{profile.name}</h1>

        <p className="profile-age">{profile.age} years old</p>

        <p className="profile-bio">{profile.bio || "No bio added yet."}</p>

        <div className="profile-details">
          <div>
            <strong>Department</strong>
            <span>{profile.department || "Not added"}</span>
          </div>

          <div>
            <strong>Course</strong>
            <span>{profile.course || "Not added"}</span>
          </div>

          <div>
            <strong>Year</strong>
            <span>{profile.year || "Not added"}</span>
          </div>

          <div>
            <strong>Looking for</strong>
            <span>{profile.relationship_goal || "Not specified"}</span>
          </div>
        </div>
        <div style={{ marginTop: "24px", textAlign: "center" }}>
          <button
            type="button"
            onClick={() => onNavigate("editprofile")}
            style={{
              background: "#7c3aed",
              color: "white",
              padding: "12px 24px",
              border: "none",
              borderRadius: "10px",
              cursor: "pointer",
              fontWeight: "600",
            }}
          >
            ✏️ Edit Profile
          </button>
        </div>
        <div className="profile-interests">
          <h3>My Interests</h3>

          {profile.interests && profile.interests.length > 0 ? (
            <div className="interests-list">
              {profile.interests.map((interest) => (
                <span key={interest} className="interest-tag">
                  {interest}
                </span>
              ))}
            </div>
          ) : (
            <p>No interests added yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default MyProfile;
