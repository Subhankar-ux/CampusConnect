import "./ProfileSetup.css";
import { useState } from "react";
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

function ProfileSetup() {
  const [formData, setFormData] = useState({
    gender: "",
    bio: "",
    department: "",
    course: "",
    year: "",
    relationship_goal: "",
    profile_photo: null,
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [interests, setInterests] = useState([]);
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    try {
      const uploadData = new FormData();

      uploadData.append("user_id", localStorage.getItem("user_id"));
      uploadData.append("interests", JSON.stringify(interests));
      uploadData.append("gender", formData.gender);
      uploadData.append("bio", formData.bio);
      uploadData.append("department", formData.department);
      uploadData.append("course", formData.course);
      uploadData.append("year", formData.year);
      uploadData.append("relationship_goal", formData.relationship_goal);

      if (formData.profile_photo) {
        uploadData.append("profile_photo", formData.profile_photo);
      }

      const response = await fetch(`${API_BASE_URL}/api/profiles`, {
        method: "POST",
        body: uploadData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Profile creation failed");
      }

      setMessage("Profile created successfully! 🎉");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-container">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-violet-600">
            Complete Your Profile
          </h1>

          <p className="text-gray-500 mt-2">
            Tell the CampusConnect community a little about yourself.
          </p>
        </div>

        <div className="profile-form-card">
          {message && (
            <div className="mb-6 p-3 rounded-xl bg-green-50 text-green-700">
              {message}
            </div>
          )}

          {error && (
            <div className="mb-6 p-3 rounded-xl bg-red-50 text-red-600">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Gender */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Gender
              </label>

              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white outline-none focus:ring-2 focus:ring-violet-400"
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Non-binary">Non-binary</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>

            {/* Bio */}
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
                className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-violet-400 resize-none"
              />
            </div>

            {/* Profile Photo */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Profile Photo
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={(event) =>
                  setFormData((previousData) => ({
                    ...previousData,
                    profile_photo: event.target.files[0],
                  }))
                }
                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white"
              />

              <p className="text-sm text-gray-500 mt-2">
                Choose a clear photo for your profile.
              </p>
            </div>

            {/* Department */}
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
                className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-violet-400"
              />
            </div>

            {/* Course */}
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
                className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-violet-400"
              />
            </div>

            {/* Year */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Year
              </label>

              <select
                name="year"
                value={formData.year}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white outline-none focus:ring-2 focus:ring-violet-400"
              >
                <option value="">Select year</option>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
              </select>
            </div>

            {/* Relationship goal */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                What are you looking for?
              </label>

              <select
                name="relationship_goal"
                value={formData.relationship_goal}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white outline-none focus:ring-2 focus:ring-violet-400"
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
              disabled={loading}
              className="w-full bg-violet-600 hover:bg-violet-700 disabled:bg-violet-300 text-white py-3 rounded-xl font-semibold transition"
            >
              {loading ? "Creating profile..." : "Complete Profile"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ProfileSetup;
