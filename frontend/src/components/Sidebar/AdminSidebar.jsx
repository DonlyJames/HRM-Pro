import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaBars, FaTimes, FaUserCog, FaBell, FaCalendarCheck, FaTachometerAlt, FaSignOutAlt } from "react-icons/fa";
import styles from "./Sidebar.module.css";
import ConfirmLogoutModal from "../ConfirmLogoutModal"; // 👈 import

const AdminSidebar = ({ isSidebarOpen, isCollapsed, toggleSidebar, toggleCollapse }) => {
  const location = useLocation();
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [showLogoutModal, setShowLogoutModal] = useState(false); // 👈 state

  // ✅ Detect screen size dynamically
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isActive = (path) =>
    location.pathname === path ||
    (path === "/dashboard" && location.pathname === "/");

  // ✅ Closes sidebar after clicking a link on mobile
  const handleMenuClick = () => {
    if (isMobile && isSidebarOpen) toggleSidebar();
  };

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

  const sidebarClasses = `
  ${styles.sidebar}
  ${styles.adminSidebar}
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
                toggleSidebar();
              } else {
                toggleCollapse();
              }
            }}
            className="toggle-icon"
          >
            {isMobile
              ? isSidebarOpen
                ? <FaTimes />
                : <FaBars />
              : isCollapsed
              ? <FaBars />
              : <FaTimes />}
          </span>

          {/* ✅ Show logo only when expanded */}
          {isSidebarOpen && (
            <h2 className={styles.logo}>
              HRM<span className={styles.logoSpan}>Pro</span>
            </h2>
          )}
        </div>

        <ul className={styles.menu}>
          <li
            onClick={handleMenuClick}
            className={isActive("/admin/dashboard") ? styles.active : ""}
          >
            <Link to="/admin/dashboard">
              <FaTachometerAlt /> <span>Dashboard</span>
            </Link>
          </li>
          <li
            onClick={handleMenuClick}
            className={isActive("/manage-users") ? styles.active : ""}
          >
            <Link to="/manage-users">
              <FaUserCog /> <span>Manage Users</span>
            </Link>
          </li>
          <li
            onClick={handleMenuClick}
            className={isActive("/admin/leave-management") ? styles.active : ""}
          >
            <Link to="/admin/leave-management">
              <FaCalendarCheck /> <span>Leave Management</span>
            </Link>
          </li>
          <li
            onClick={handleMenuClick}
            className={isActive("/admin/notifications/send") ? styles.active : ""}
          >
            <Link to="/admin/notifications/send">
              <FaBell /> <span>Send Notification</span>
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

      {/* ✅ Confirmation Modal */}
      <ConfirmLogoutModal
        show={showLogoutModal}
        onConfirm={confirmLogout}
        onCancel={cancelLogout}
      />
    </>
  );
};

export default AdminSidebar;
