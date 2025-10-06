// src/components/ProfilePageBackend.jsx
import React, { useEffect, useState } from "react";
import axiosInstance from "./axiosInstance";
import { Award } from "lucide-react";
import "./ProfilePage.css";

const ProfilePageBackend = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState({});

  // Fetch profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axiosInstance.get("/profile");
        setProfile(res.data);
        setDraft(res.data);
      } catch (err) {
        console.error("Error fetching profile", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  // Save changes
  const handleSave = async () => {
    try {
      const res = await axiosInstance.put("/profile", draft);
      setProfile(res.data);
      setIsEditing(false);
    } catch (err) {
      console.error("Error updating profile", err);
    }
  };

  // Cancel editing
  const handleCancel = () => {
    setDraft(profile);
    setIsEditing(false);
  };

  // Input change handler
  const handleChange = (field, value) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  if (loading) return <div className="loading-spinner">Loading profile...</div>;
  if (!profile) return <p>No profile found.</p>;

  return (
    <div className="employee-portal">
      <div className="main-content">
        {/* Top Header */}
        <div className="top-header">
          <div className="header-left">
            <h1>My Profile</h1>
            <p className="welcome-text">Welcome back, {profile.username}</p>
          </div>
          <div className="header-right">
            {!isEditing ? (
              <button onClick={() => setIsEditing(true)} className="btn-edit">
                Edit Profile
              </button>
            ) : (
              <>
                <button onClick={handleSave} className="btn-save">
                  Save
                </button>
                <button onClick={handleCancel} className="btn-cancel">
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>

        {/* Content Layout */}
        <div className="content-wrapper">
          {/* Left Section */}
          <div className="profile-section">
            {/* Personal Info */}
            <div className="info-card">
              <h3>Personal Information</h3>
              <div className="info-grid">
                {/* Full Name */}
                <div className="info-item">
                  <label>Full Name</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={draft.username || ""}
                      onChange={(e) => handleChange("username", e.target.value)}
                    />
                  ) : (
                    <p>{profile.username}</p>
                  )}
                </div>

                {/* Email */}
                <div className="info-item">
                  <label>Email</label>
                  {isEditing ? (
                    <input
                      type="email"
                      value={draft.email || ""}
                      onChange={(e) => handleChange("email", e.target.value)}
                    />
                  ) : (
                    <p>{profile.email}</p>
                  )}
                </div>

                {/* Phone */}
                <div className="info-item">
                  <label>Phone</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={draft.phone || ""}
                      onChange={(e) => handleChange("phone", e.target.value)}
                    />
                  ) : (
                    <p>{profile.phone}</p>
                  )}
                </div>

                {/* Birth Date */}
                <div className="info-item">
                  <label>Birth Date</label>
                  {isEditing ? (
                    <input
                      type="date"
                      value={draft.birthDate || ""}
                      onChange={(e) =>
                        handleChange("birthDate", e.target.value)
                      }
                    />
                  ) : (
                    <p>{profile.birthDate}</p>
                  )}
                </div>

                {/* Address */}
                <div className="info-item">
                  <label>Address</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={draft.address || ""}
                      onChange={(e) => handleChange("address", e.target.value)}
                    />
                  ) : (
                    <p>{profile.address}</p>
                  )}
                </div>

                {/* Nationality */}
                <div className="info-item">
                  <label>Nationality</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={draft.nationality || ""}
                      onChange={(e) =>
                        handleChange("nationality", e.target.value)
                      }
                    />
                  ) : (
                    <p>{profile.nationality}</p>
                  )}
                </div>

                {/* Emergency Contact */}
                <div className="info-item">
                  <label>Emergency Contact</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={draft.emergencyContact || ""}
                      onChange={(e) =>
                        handleChange("emergencyContact", e.target.value)
                      }
                    />
                  ) : (
                    <p>{profile.emergencyContact}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Skills */}
            <div className="skills-card">
              <h3>Skills & Competencies</h3>
              <div className="skills-list">
                {draft.skills?.map((skill, index) => (
                  <div key={index} className="skill-item">
                    {isEditing ? (
                      <>
                        <input
                          type="text"
                          value={skill.name}
                          onChange={(e) => {
                            const updated = [...draft.skills];
                            updated[index].name = e.target.value;
                            setDraft((prev) => ({ ...prev, skills: updated }));
                          }}
                        />
                        <input
                          type="number"
                          value={skill.percentage}
                          onChange={(e) => {
                            const updated = [...draft.skills];
                            updated[index].percentage = e.target.value;
                            setDraft((prev) => ({ ...prev, skills: updated }));
                          }}
                        />
                      </>
                    ) : (
                      <>
                        <div className="skill-header">
                          <span>{skill.name}</span>
                          <span>{skill.percentage}%</span>
                        </div>
                        <div className="progress-bar">
                          <div
                            className="progress-fill"
                            style={{ width: `${skill.percentage}%` }}
                          ></div>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>

              {isEditing && (
                <button
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      skills: [...(prev.skills || []), { name: "", percentage: 0 }],
                    }))
                  }
                  className="btn-edit"
                >
                  + Add Skill
                </button>
              )}
            </div>
          </div>

          {/* Right Section */}
          <div className="sidebar-right">
            {/* Profile Card */}
            <div className="profile-card">
              <div className="profile-avatar">
                {profile.username?.charAt(0).toUpperCase()}
                {profile.username?.split(" ")[1]?.charAt(0).toUpperCase()}
              </div>
              <h3>{profile.username}</h3>
              <p className="profile-role">{profile.role}</p>
              <p className="profile-dept">{profile.department}</p>

              <div className="profile-details">
                <div className="detail-item">ID: {profile.employeeId}</div>
                <div className="detail-item">Joined: {profile.joinDate}</div>
                <div className="detail-item">Manager: {profile.manager}</div>
              </div>
            </div>

            {/* Achievements */}
            <div className="achievements-card">
              <h3>Achievements</h3>
              {profile.achievements?.length > 0 ? (
                profile.achievements.map((achievement, index) => (
                  <div key={index} className="achievement-item">
                    <div className="achievement-icon">
                      <Award size={20} />
                    </div>
                    <div className="achievement-info">
                      <p className="achievement-title">{achievement.title}</p>
                      <p className="achievement-date">{achievement.date}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p>No achievements yet.</p>
              )}
            </div>

            {/* Stats */}
            <div className="stats-card">
              <h3>Quick Stats</h3>
              {profile.stats?.length > 0 ? (
                profile.stats.map((stat, index) => (
                  <div key={index} className="stat-item">
                    <span className="stat-label">{stat.label}</span>
                    <span className="stat-value">{stat.value}</span>
                  </div>
                ))
              ) : (
                <p>No stats available.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePageBackend;
