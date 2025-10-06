// ProfilePage.jsx
import React, { useState } from "react";
import { Menu, Bell, User, Calendar, Clock, DollarSign, TrendingUp, BookOpen, Award } from "lucide-react";
import "./ProfilePage.css";

const ProfilePage = () => {
  // Hardcoded profile data
  const [profile] = useState({
    name: "John Doe",
    role: "Software Engineer",
    email: "john.doe@example.com",
    phone: "+1 (555) 123-4566",
    birthDate: "1990-05-15",
    address: "123 Main Street, New York, NY 10001",
    nationality: "American",
    emergencyContact: "Jane Doe - +1 (555) 987-6543",
    skills: [
      { name: "JavaScript", percentage: 90 },
      { name: "React", percentage: 80 },
      { name: "Node.js", percentage: 75 },
    ],
    achievements: [
      { title: "Employee of the Month", date: "March 2023" },
      { title: "Best Team Player", date: "June 2024" },
    ],
    stats: [
      { label: "Projects", value: 12 },
      { label: "Trainings Completed", value: 5 },
      { label: "Awards", value: 3 },
    ],
  });

  return (
    <div className="employee-portal">
      {/* Sidebar (commented out for now)
      <aside className="sidebar">
        <div className="logo">
          <h2>Employee Portal</h2>
          <Menu size={20} />
        </div>

        <nav className="nav-menu">
          <a href="#" className="nav-item"><User size={18} /><span>My Dashboard</span></a>
          <a href="#" className="nav-item active"><User size={18} /><span>My Profile</span></a>
          <a href="#" className="nav-item"><Calendar size={18} /><span>Leave Requests</span></a>
          <a href="#" className="nav-item"><Clock size={18} /><span>Time Tracking</span></a>
          <a href="#" className="nav-item"><DollarSign size={18} /><span>My Payroll</span></a>
          <a href="#" className="nav-item"><TrendingUp size={18} /><span>Performance</span></a>
          <a href="#" className="nav-item"><BookOpen size={18} /><span>Training</span></a>
        </nav>

        <div className="sidebar-footer">
          <div className="user-avatar">JD</div>
          <div className="user-info">
            <div className="user-name">{profile.name}</div>
            <div className="user-role">{profile.role}</div>
          </div>
        </div>
      </aside>
      */}

      <div className="main-content">
        {/* Header */}
        <header className="top-header">
          <div className="header-left">
            <h1>Employee Portal</h1>
            <span className="welcome-text">
              Welcome back, {profile.name}! Today is 10/3/2025
            </span>
          </div>
          <div className="header-right">
            <button className="btn-checkin">Check In/Out</button>
            <button className="btn-request">Request Leave</button>
            <div className="notification-icon">
              <Bell size={20} />
              <span className="badge">3</span>
            </div>
            <div className="user-dropdown">
              <div className="avatar-small">JD</div>
              <span>{profile.name}</span>
            </div>
          </div>
        </header>

        <div className="content-wrapper">
          {/* Profile Section */}
          <div className="profile-section">
            <div className="section-header">
              <h2>My Profile</h2>
              <button className="btn-edit">Edit Profile</button>
            </div>

            <div className="info-card">
              <h3>Personal Information</h3>
              <div className="info-grid">
                <div className="info-item"><label>Full Name</label><p>{profile.name}</p></div>
                <div className="info-item"><label>Email</label><p>{profile.email}</p></div>
                <div className="info-item"><label>Phone</label><p>{profile.phone}</p></div>
                <div className="info-item"><label>Birth Date</label><p>{profile.birthDate}</p></div>
                <div className="info-item"><label>Address</label><p>{profile.address}</p></div>
                <div className="info-item"><label>Nationality</label><p>{profile.nationality}</p></div>
                <div className="info-item"><label>Emergency Contact</label><p>{profile.emergencyContact}</p></div>
              </div>
            </div>

            <div className="skills-card">
              <h3>Skills & Competencies</h3>
              <div className="skills-list">
                {profile.skills.map((skill, index) => (
                  <div key={index} className="skill-item">
                    <div className="skill-header">
                      <span>{skill.name}</span>
                      <span>{skill.percentage}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${skill.percentage}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="sidebar-right">
            <div className="profile-card">
              <div className="profile-avatar">JD</div>
              <h3>{profile.name}</h3>
              <p className="profile-role">{profile.role}</p>
              <p className="profile-dept">Engineering</p>
              <div className="profile-details">
                <div className="detail-item"><span>ID: EMP001</span></div>
                <div className="detail-item"><span>Joined: 3/15/2022</span></div>
                <div className="detail-item"><span>Manager: Sarah Chen</span></div>
              </div>
            </div>

            <div className="achievements-card">
              <h3>Achievements</h3>
              {profile.achievements.map((achievement, index) => (
                <div key={index} className="achievement-item">
                  <div className="achievement-icon"><Award size={20} /></div>
                  <div className="achievement-info">
                    <p className="achievement-title">{achievement.title}</p>
                    <p className="achievement-date">{achievement.date}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="stats-card">
              <h3>Quick Stats</h3>
              {profile.stats.map((stat, index) => (
                <div key={index} className="stat-item">
                  <span className="stat-label">{stat.label}</span>
                  <span className="stat-value">{stat.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
