import React, { useEffect, useState } from "react";
import { Link, Outlet } from "react-router-dom";
import {
  FaBell,
  FaCaretDown,
  FaUserCircle,
  FaCog,
  FaSignOutAlt,
} from "react-icons/fa";
import AdminSidebar from "./Sidebar/AdminSidebar";
import EmployeeSidebar from "./Sidebar/EmployeeSidebar";
import { getRole } from "../utils/auth";

function DashboardLayout() {
  const [userRole, setUserRole] = useState(null);
  const [userName] = useState("Admin User"); // Replace with actual user data later
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);

  // Handle user role
  useEffect(() => {
    const role = getRole();
    setUserRole(role);
  }, []);

  // Handle sidebar responsiveness
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 768) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);
  const toggleUserDropdown = () => setIsUserDropdownOpen((prev) => !prev);

  // Render sidebar based on user role
  const renderSidebar = () => {
    if (userRole === "admin" || userRole === "manager") {
      return (
        <AdminSidebar
          isSidebarOpen={isSidebarOpen}
          toggleSidebar={toggleSidebar}
        />
      );
    }

    if (userRole === "user" || userRole === "employee") {
      return (
        <EmployeeSidebar
          isSidebarOpen={isSidebarOpen}
          toggleSidebar={toggleSidebar}
        />
      );
    }

    return null;
  };

  return (
    <div className="dashboard">
      {/* Sidebar (role-based) */}
      {renderSidebar()}

      {/* Main content area shifts with sidebar */}
      <div className={`main ${isSidebarOpen ? "expanded" : "collapsed"}`}>
        {/* Topbar */}
        <header className="topbar">
          <h2>Human Resource Management</h2>

          <div className="topbar-right">
            {/* Notifications */}
            <div className="notification-icon">
              <FaBell className="topbar-icon" />
              <span className="notification-badge">3</span>
            </div>

            {/* User dropdown */}
            <div
              className={`user-dropdown-container ${
                isUserDropdownOpen ? "active" : ""
              }`}
              onClick={toggleUserDropdown}
            >
              <div className="user">
                <div className="avatar">SA</div>
                <span>{userName}</span>
                <FaCaretDown className="topbar-icon caret" />
              </div>

              {isUserDropdownOpen && (
                <div className="dropdown-menu">
                  <Link to="/profile" className="dropdown-item">
                    <FaUserCircle /> Profile
                  </Link>
                  <Link to="/settings" className="dropdown-item">
                    <FaCog /> Settings
                  </Link>
                  <div className="dropdown-divider"></div>
                  <Link to="/auth/logout" className="dropdown-item logout">
                    <FaSignOutAlt /> Logout
                  </Link>
                </div>
              )}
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
