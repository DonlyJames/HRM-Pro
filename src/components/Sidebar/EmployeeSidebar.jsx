import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FaBars,
  FaTimes,
  FaSignOutAlt,
  FaTachometerAlt,
  FaUserCircle,
  FaCalendarPlus,
} from "react-icons/fa";
import styles from "./Sidebar.module.css";
import ConfirmLogoutModal from "../ConfirmLogoutModal";

// Now accepting props for state management, like AdminSidebar
const EmployeeSidebar = ({ isSidebarOpen, isCollapsed, toggleSidebar, toggleCollapse }) => {
  const location = useLocation();
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // ✅ Detect screen size dynamically
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isActive = (path) => location.pathname === path;

  // ✅ Closes sidebar after clicking a link on mobile
  const handleMenuClick = () => {
    // Only call toggleSidebar if it's mobile and the sidebar is open
    if (isMobile && isSidebarOpen) toggleSidebar();
  };

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const cancelLogout = () => {
    setShowLogoutModal(false);
  };

  const confirmLogout = () => {
    setShowLogoutModal(false);
    window.location.href = "/auth/logout"
  };

  // Construct sidebar classes based on mobile/desktop and open/collapsed state
  const sidebarClasses = `
    ${styles.sidebar}
    ${styles.employeeSidebar}
    ${isMobile
      ? isSidebarOpen
        ? styles.open
        : styles.collapsed
      : isCollapsed
      ? styles.collapsed
      : styles.open}
  `.trim();

  return (
    <>
      <aside className={sidebarClasses}>
        <div className={styles.sidebarHeader}>
          <span
            onClick={() => {
              if (isMobile) {
                toggleSidebar(); // Toggle sidebar open/closed on mobile
              } else {
                toggleCollapse(); // Toggle sidebar collapse/expand on desktop
              }
            }}
            className="toggle-icon" // Assuming you have a global style or the default class 'toggle-icon'
          >
            {/* Toggle icon logic matches AdminSidebar */}
            {isMobile
              ? isSidebarOpen
                ? <FaTimes />
                : <FaBars />
              : isCollapsed
              ? <FaBars />
              : <FaTimes />}
          </span>

          {/* ✅ Show logo only when expanded/open */}
          {(!isMobile && !isCollapsed) || (isMobile && isSidebarOpen) ? (
             <h2 className={styles.logo}>
               HRM<span className={styles.logoSpan}>Pro</span>
             </h2>
          ) : null}
        </div>

        <ul className={styles.menu}>
          {/* Menu Items: Updated Icons and functionality */}
          <li
            onClick={handleMenuClick}
            className={isActive("/employee/dashboard") ? styles.active : ""}
          >
            <Link to="/employee/dashboard">
              <FaTachometerAlt /> <span>My Dashboard</span>
            </Link>
          </li>

          <li
            onClick={handleMenuClick}
            className={isActive("/employee/profile") ? styles.active : ""}
          >
            <Link to="/employee/profile">
              <FaUserCircle /> <span>My Profile</span>
            </Link>
          </li>
          <li
            onClick={handleMenuClick}
            className={isActive("/demo/profile") ? styles.active : ""}
          >
            <Link to="/demo/profile">
              <FaUserCircle /> <span>Demo Profile</span>
            </Link>
          </li>
          <li
            onClick={handleMenuClick}
            className={isActive("/leave/my-requests") ? styles.active : ""}
          >
            <Link to="/leave/my-requests">
              <FaCalendarPlus /> <span>Leave Request</span>
            </Link>
          </li>
          <li onClick={handleLogout}>
            <Link to="#">
              <FaSignOutAlt /> <span>Logout</span>
            </Link>
          </li>
        </ul>
      </aside>

      {/* ✅ Overlay for mobile when sidebar is open */}
      {isMobile && isSidebarOpen && (
        <div className={styles.overlay} onClick={toggleSidebar}></div>
      )}

      <ConfirmLogoutModal
        show={showLogoutModal}
        onConfirm={confirmLogout}
        onCancel={cancelLogout}
      />
    </>
  );
};

export default EmployeeSidebar;