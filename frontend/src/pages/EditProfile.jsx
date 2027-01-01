import { useEffect, useState } from "react";
import "./ProfileSetup.css";
import API_BASE_URL from "../api";

const availableInterests = [
  "Music",
  "Movies",
  "Coding & Technology",
  "Reading",
  "Travelling",
  "Sports",
  "Art",
  "Photography",
  "Gaming",
  "Cafés & Exploring",
];

function EditProfile({ onNavigate }) {
  const [formData, setFormData] = useState({
    gender: "",
    bio: "",
    department: "",
    course: "",
    year: "",
    relationship_goal: "",
    profile_photo: null,
  });

  const [interests, setInterests] = useState([]);
  const [currentPhoto, setCurrentPhoto] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const userId = localStorage.getItem("user_id");

    if (!userId) {
      setError("Please log in to edit your profile.");
      setLoading(false);
      return;
    }

    fetch(`${API_BASE_URL}/api/profiles/${userId}`)
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.detail || "Could not load your profile.");
        }

        return data;
      })
      .then((data) => {
        setFormData({
          gender: data.gender || "",
          bio: data.bio || "",
          department: data.department || "",
          course: data.course || "",
          year: data.year || "",
          relationship_goal: data.relationship_goal || "",
          profile_photo: null,
        });

        setInterests(Array.isArray(data.interests) ? data.interests : []);
        setCurrentPhoto(data.profile_photo || "");
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const userId = localStorage.getItem("user_id");

    if (!userId) {
      setError("Please log in to edit your profile.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const uploadData = new FormData();

      uploadData.append("gender", formData.gender);
      uploadData.append("bio", formData.bio);
      uploadData.append("department", formData.department);
      uploadData.append("course", formData.course);
      uploadData.append("year", formData.year);
      uploadData.append("relationship_goal", formData.relationship_goal);
      uploadData.append("interests", JSON.stringify(interests));

      if (formData.profile_photo) {
        uploadData.append("profile_photo", formData.profile_photo);
      }

      const response = await fetch(
        `${API_BASE_URL}/api/profiles/${userId}`,
        {
          method: "PUT",
          body: uploadData,
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Profile update failed.");
      }

      setMessage("Profile updated successfully! 🎉");

      if (data.profile_photo) {
        setCurrentPhoto(data.profile_photo);
      }

      setFormData((previous) => ({
        ...previous,
        profile_photo: null,
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-container">
          <p>Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-container">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-violet-600">
            Edit Your Profile
          </h1>

          <p className="text-gray-500 mt-2">
            Keep your CampusConnect profile up to date.
          </p>
        </div>

        <div className="profile-form-card">
          {error && (
            <div className="mb-6 p-3 rounded-xl bg-red-50 text-red-600">
              {error}
            </div>
          )}

          {message && (
            <div className="mb-6 p-3 rounded-xl bg-green-50 text-green-700">
              {message}
            </div>
          )}

          {currentPhoto && (
            <div style={{ marginBottom: "20px", textAlign: "center" }}>
              <img
                src={`${API_BASE_URL}/uploads/${currentPhoto}`}
                alt="Current profile"
                style={{
                  width: "120px",
                  height: "120px",
                  objectFit: "cover",
                  borderRadius: "50%",
                  margin: "0 auto",
                }}
              />
              <p className="text-sm text-gray-500 mt-2">Current profile photo</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Gender
              </label>

              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white"
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Non-binary">Non-binary</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                About You
              </label>

              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                placeholder="Tell people something interesting about you..."
                rows="4"
                maxLength="500"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Profile Photo
              </label>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => {
                  setFormData((previous) => ({
                    ...previous,
                    profile_photo: event.target.files?.[0] || null,
                  }));
                }}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white"
              />

              <p className="text-sm text-gray-500 mt-2">
                Choose a new photo only if you want to replace your current one.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Department
              </label>

              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleChange}
                placeholder="e.g. Information Technology"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Course
              </label>

              <input
                type="text"
                name="course"
                value={formData.course}
                onChange={handleChange}
                placeholder="e.g. M.Tech"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Year
              </label>

              <select
                name="year"
                value={formData.year}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white"
              >
                <option value="">Select year</option>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                What are you looking for?
              </label>

              <select
                name="relationship_goal"
                value={formData.relationship_goal}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white"
              >
                <option value="">Select one</option>
                <option value="Long-term relationship">
                  Long-term relationship
                </option>
                <option value="Dating">Dating</option>
                <option value="Friendship">Friendship</option>
                <option value="Not sure yet">Not sure yet</option>
              </select>
            </div>

            <div className="form-group">
              <label>Choose Your Interests</label>

              <div className="interests-container">
                {availableInterests.map((interest) => (
                  <label key={interest} className="interest-option">
                    <input
                      type="checkbox"
                      checked={interests.includes(interest)}
                      onChange={() => {
                        setInterests((previous) =>
                          previous.includes(interest)
                            ? previous.filter((item) => item !== interest)
                            : [...previous, interest],
                        );
                      }}
                    />

                    <span>{interest}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-violet-600 hover:bg-violet-700 disabled:bg-violet-300 text-white py-3 rounded-xl font-semibold"
            >
              {saving ? "Saving changes..." : "Save Changes"}
            </button>

            <button
              type="button"
              onClick={() => onNavigate("myprofile")}
              className="w-full border border-gray-300 py-3 rounded-xl font-semibold"
            >
              Cancel
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default EditProfile;