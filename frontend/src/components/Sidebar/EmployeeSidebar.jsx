import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FaBars,
  FaTimes,
  FaSignOutAlt,
  FaTasks,
  FaClipboardList,
} from "react-icons/fa"; // Added FaTasks, FaClipboardList
// Import the CSS Module
import styles from "./Sidebar.module.css";

const EmployeeSidebar = () => {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) setIsSidebarOpen(true);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isActive = (path) => location.pathname === path;

  // Construct the sidebar class using the module styles
  const sidebarClass = `${isSidebarOpen ? styles.sidebar : `${styles.sidebar} ${styles.collapsed}`} ${styles.employeeSidebar}`;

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
        <li className={isActive("/employee/dashboard") ? styles.active : ""}>
          <Link to="/employee/dashboard">
            <FaTasks /> <span>My Dashboard</span>
          </Link>
        </li>
        <li className={isActive("/employee-attendance") ? styles.active : ""}>
          <Link to="/employee-attendance">
            <FaClipboardList /> <span>Attendance</span>
          </Link>
        </li>
        <li className={isActive("/profile") ? styles.active : ""}>
          <Link to="/profile">
            <FaClipboardList /> <span>My Profile</span>
          </Link>
        </li>
        <li className={isActive("/demo/profile") ? styles.active : ""}>
          <Link to="/demo/profile">
            <FaClipboardList /> <span>Demo Profile</span>
          </Link>
        </li>
        <li className={isActive("/leave/request") ? styles.active : ""}>
          <Link to="/leave/request">
            <FaTasks /> <span>Leave Request</span>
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

export default EmployeeSidebar;
