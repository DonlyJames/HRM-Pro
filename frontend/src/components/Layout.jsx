import React, { useEffect, useState, useRef } from "react";
import { Link, Outlet } from "react-router-dom";
import {
  FaCaretDown,
  FaUserCircle,
  FaCog,
  FaSignOutAlt,
} from "react-icons/fa";
import AdminSidebar from "./Sidebar/AdminSidebar";
import EmployeeSidebar from "./Sidebar/EmployeeSidebar";
import { getRole } from "../utils/auth";
import NotificationBell from "./NotificationBell";
import ConfirmLogoutModal from "./ConfirmLogoutModal";

function DashboardLayout() {
  const [userRole, setUserRole] = useState(null);
  const [user, setUser] = useState(null); // Replace with actual user data later
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

// 🆕 ref for detecting outside click
  const userDropdownRef = useRef(null);

  // Handle user role
  useEffect(() => {
    const role = getRole();
    setUserRole(role);

    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  // Handle sidebar responsiveness
  useEffect(() => {
  const handleResize = () => {
    if (window.innerWidth <= 768) {
      setIsSidebarOpen(false); // start closed
      setIsCollapsed(true); // collapsed on mobile
    } else {
      setIsSidebarOpen(true); // visible on desktop
      setIsCollapsed(false); // expanded by default
    }
  };
  handleResize();
  window.addEventListener("resize", handleResize);
  return () => window.removeEventListener("resize", handleResize);
}, []);

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);
  const toggleCollapse = () => setIsCollapsed((prev) => !prev);
  const toggleUserDropdown = () => setIsUserDropdownOpen((prev) => !prev);

  // 🆕 Detect click outside dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        userDropdownRef.current &&
        !userDropdownRef.current.contains(event.target)
      ) {
        setIsUserDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = () => {
    setShowLogoutModal(false);
    window.location.href = "/auth/logout";
  };

  const cancelLogout = () => {
    setShowLogoutModal(false);
  };

  // Render sidebar based on user role
  const renderSidebar = () => {
    if (userRole === "admin" || userRole === "manager") {
      return (
        <AdminSidebar
          isSidebarOpen={isSidebarOpen}
          isCollapsed={isCollapsed}
          toggleSidebar={toggleSidebar}
          toggleCollapse={toggleCollapse}
        />
      );
    }

    if (userRole === "user" || userRole === "employee") {
      return (
        <EmployeeSidebar
          isSidebarOpen={isSidebarOpen}
          isCollapsed={isCollapsed}
          toggleSidebar={toggleSidebar}
          toggleCollapse={toggleCollapse}
        />
      );
    }
    return null;
  };

  // 🧩 Helper to get initials from name
  const getInitials = (name) => {
    if (!name) return "U"; // default
    const parts = name.trim().split(" ");
    return parts.length > 1
      ? parts[0][0] + parts[1][0]
      : parts[0][0];
  };


  return (
    <div className="dashboard">
      {/* Sidebar (role-based) */}
      {renderSidebar()}

      {/* Overlay for mobile when sidebar is open */}
      {isSidebarOpen && window.innerWidth <= 768 && (
        <div
          className="overlay show"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* Main content area shifts with sidebar */}
      <div
        className={`main ${
          window.innerWidth > 768
            ? isSidebarOpen
              ? isCollapsed
                ? "collapsed"
                : "expanded"
              : ""
            : isSidebarOpen
            ? "mobile-open"
            : ""
        }`}
      >


        {/* Topbar */}
        <header className="topbar">
          <h2>Human Resource Management</h2>

          <div className="topbar-right">
            {/* Notifications */}
            <div className="notification-icon">
              <NotificationBell />
            </div>

            {/* 🆕 ref added here */}

            {/* User dropdown */}
            <div
              ref={userDropdownRef} // ✅ attach the ref here
              className={`user-dropdown-container ${isUserDropdownOpen ? "active" : ""}`}
              onClick={(e) => {
                e.stopPropagation(); // prevent closing when clicking inside
                toggleUserDropdown();
              }}
            >

              <div className="user">
                <div
                  className="avatar"
                  style={{
                    backgroundColor:
                      userRole === "admin" || userRole === "manager"
                        ? "#007bff"
                        : userRole === "user" || userRole === "employee"
                        ? "#16a34a"
                        : "#999", // fallback gray if role not set
                  }}
                >
                  {getInitials(user?.name)}
                </div>
                <span>{user?.name || "user"}</span>
                <FaCaretDown className="topbar-icon caret" />
              </div>

              {/* 🆕 dropdown with transition classes */}

              <div
                className={`dropdown-menu ${
                  isUserDropdownOpen ? "show" : "hide"
                }`}
              >
                  <Link to="/employee/profile" className="dropdown-item">
                    <FaUserCircle /> Profile
                  </Link>
                  <Link to="/settings" className="dropdown-item">
                    <FaCog /> Settings
                  </Link>
                  <div className="dropdown-divider"></div>
                  <button
                    onClick={handleLogout}
                    className="dropdown-item logout"
                  >
                    <FaSignOutAlt /> Logout
                  </button>
                </div>
              </div>
            </div>
        </header>

        {/* Page content */}
        <section className="content">
          <Outlet />
        </section>
      </div>
    </div>
  );
}

export default DashboardLayout;
