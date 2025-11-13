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
    const fetchProfileAndManager = async () => {
      try {
        const profileRes = await axiosInstance.get("/employee/profile");
        setProfile(profileRes.data);
        setDraft(profileRes.data);

      // Fetch manager only if employee has department
      if (profileRes.data.department) {
        try {
          const managerRes = await axiosInstance.get("/users/my-manager");
          if (managerRes.data && managerRes.data.username) {
            setProfile((prev) => ({ ...prev, manager: managerRes.data.username }));
          } else {
            setProfile((prev) => ({ ...prev, manager: "No manager assigned" }));
          }
        } catch {
          setProfile((prev) => ({ ...prev, manager: "No manager assigned" }));
        }
      } else {
        setProfile((prev) => ({ ...prev, manager: "No department assigned" }));
      }

      } catch (err) {
        console.error("Error fetching profile/manager", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfileAndManager();
  }, []);

  // ✅ Calculate dynamic stats
  const joinDate = profile?.joinDate ? new Date(profile.joinDate) : null;

  // Years at company (e.g. 2.4 yrs)
  const yearsAtCompany = joinDate
    ? ((Date.now() - joinDate) / (1000 * 60 * 60 * 24 * 365)).toFixed(1)
    : null;

  // Days since joined (e.g. 630 days)
  const daysAtCompany = joinDate
    ? Math.floor((Date.now() - joinDate) / (1000 * 60 * 60 * 24))
    : null;

  // Total skills listed
  const skillCount = profile?.skills ? profile.skills.length : 0;

  // Example performance or other custom stat (optional placeholder)
  const performanceScore = profile?.performanceScore || "N/A";


  // Save changes
  const handleSave = async () => {
    try {
      const res = await axiosInstance.put("/employee/profile", draft);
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
                <div className="detail-item">Joined: {profile.joinDate ? new Date(profile.joinDate).toLocaleDateString("en-GB", {day: "2-digit", month: "short", year: "numeric", }) : "N/A"}</div>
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

              <div className="stat-item">
                <span className="stat-label">Years at Company</span>
                <span className="stat-value">
                  {yearsAtCompany ? `${yearsAtCompany} yrs` : "N/A"}
                </span>
              </div>

              <div className="stat-item">
                <span className="stat-label">Days at Company</span>
                <span className="stat-value">
                  {daysAtCompany ? `${daysAtCompany} days` : "N/A"}
                </span>
              </div>

              <div className="stat-item">
                <span className="stat-label">Skills Count</span>
                <span className="stat-value">{skillCount}</span>
              </div>

              <div className="stat-item">
                <span className="stat-label">Performance Score</span>
                <span className="stat-value">{performanceScore}</span>
              </div>

              {profile.stats?.length > 0 ? (
                profile.stats.map((stat, index) => (
                  <div key={index} className="stat-item">
                    <span className="stat-label">{stat.label}</span>
                    <span className="stat-value">{stat.value}</span>
                  </div>
                ))
              ) : (
                <p>No additional stats available.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePageBackend;
