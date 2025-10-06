import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaBars, FaTimes, FaUsers, FaSignOutAlt } from "react-icons/fa";
// Import the CSS Module
import styles from "./Sidebar.module.css";

const AdminSidebar = () => {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) setIsSidebarOpen(true);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isActive = (path) =>
    location.pathname === path ||
    (path === "/dashboard" && location.pathname === "/");

  // Construct the sidebar class using the module styles
  // The base class is 'styles.sidebar', and 'styles.collapsed' is added if not open
  const sidebarClass = `${isSidebarOpen ? styles.sidebar : `${styles.sidebar} ${styles.collapsed}`} ${styles.adminSidebar}`;
  // Combine base and modifier class

  return (
    <aside className={sidebarClass}>
      <div className={styles.sidebarHeader}>
        <span
          className={styles.toggleIconStart} // Use module class
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        >
          {isSidebarOpen ? <FaTimes /> : <FaBars />}
        </span>
        {isSidebarOpen && (
          <h2 className={styles.logo}>
            HRM<span className={styles.logoSpan}>Pro</span>
          </h2>
        )}
      </div>

      <ul className={styles.menu}>
        <li className={isActive("/admin/dashboard") ? styles.active : ""}>
          {/* Note: Icons from 'fa-solid' are not React-Icons, so they remain. 
             If you switch to React-Icons, you'd use them like FaUsers below. */}
          <Link to="/admin/dashboard">
            <i className="fa-solid fa-chart-line"></i> <span>Dashboard</span>
          </Link>
        </li>
        <li className={isActive("/manage-users") ? styles.active : ""}>
          <Link to="/manage-users">
            <FaUsers /> <span>Manage Users</span>
          </Link>
        </li>
        <li
          className={isActive("/admin/leave-management") ? styles.active : ""}
        >
          <Link to="/admin/leave-management">
            <FaUsers /> <span>Leave Management</span>
          </Link>
        </li>
        <li className={isActive("/logout") ? styles.active : ""}>
          <Link to="/auth/logout">
            <FaSignOutAlt /> <span>Logout</span>
          </Link>
        </li>
      </ul>
    </aside>
  );
};

export default AdminSidebar;
