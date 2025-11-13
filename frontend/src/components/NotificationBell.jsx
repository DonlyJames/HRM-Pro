import React, { useState, useEffect, useRef } from "react";
import axiosInstance from "./axiosInstance";
import { Bell, Loader2, CheckCheck } from "lucide-react";
import styles from "./NotificationBell.module.css";
import { useNavigate } from "react-router-dom";

const NOTIFICATION_LIMIT = 5;

function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isMarkingAll, setIsMarkingAll] = useState(false);

  const bellRef = useRef(null);
  const navigate = useNavigate();

  // ------------------------------------
  // I. Fetch notifications (top 5 + unread count)
  // ------------------------------------
  const fetchNotifications = async () => {
    setIsLoading(true);
    try {
      const userRaw = localStorage.getItem("user");
      const token = localStorage.getItem("token");
      const user = userRaw ? JSON.parse(userRaw) : null;

      if (!user || !token) {
        setIsLoading(false);
        return;
      }

      // Get limited notifications
      const res = await axiosInstance.get(`/notifications?limit=${NOTIFICATION_LIMIT}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Fetch total unread count
      const countRes = await axiosInstance.get("/notifications/unread-count", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setNotifications(res.data);
      setUnreadCount(countRes.data.count);
    } catch (err) {
      console.error("Error fetching notifications:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const intervalId = setInterval(fetchNotifications, 60000); // auto-refresh every 60s
    return () => clearInterval(intervalId);
  }, []);

  // ------------------------------------
  // II. Dropdown toggle + outside click
  // ------------------------------------
  const toggleDropdown = (e) => {
    e?.stopPropagation();
    setShowDropdown((prev) => !prev);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ------------------------------------
  // III. Mark single notification as read
  // ------------------------------------
  const markAsRead = async (id, isCurrentlyRead, link) => {
    if (!isCurrentlyRead) {
      // Optimistic update
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((c) => Math.max(c - 1, 0));

      try {
        const token = localStorage.getItem("token");
        await axiosInstance.patch(`/notifications/${id}/read`, {}, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch (err) {
        console.error("Error marking as read:", err);
        // revert on error
        setNotifications((prev) =>
          prev.map((n) => (n._id === id ? { ...n, isRead: false } : n))
        );
        setUnreadCount((c) => c + 1);
      }
    }

    // Close dropdown slightly after
    setTimeout(() => setShowDropdown(false), 100);

    if (link) {
      try {
        navigate(link);
      } catch {
        window.location.href = link;
      }
    }
  };

  // ------------------------------------
  // IV. Mark ALL as read
  // ------------------------------------
  const markAllAsRead = async (e) => {
    e.stopPropagation();
    if (unreadCount === 0 || isMarkingAll) return;

    setIsMarkingAll(true);
    // Optimistic update
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);

    try {
      const token = localStorage.getItem("token");
      await axiosInstance.patch(`/notifications/mark-all-read`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch (err) {
      console.error("Error marking all as read:", err);
      fetchNotifications(); // restore on error
    } finally {
      setIsMarkingAll(false);
    }
  };

  // ------------------------------------
  // V. Navigate to full page
  // ------------------------------------
  const handleSeeMore = (e) => {
    e.stopPropagation();
    setShowDropdown(false);
    navigate("/notifications");
  };

  // ------------------------------------
  // VI. Render
  // ------------------------------------
  return (
    <div className={styles.container} ref={bellRef}>
      {/* Bell Icon */}
      <div className={styles.bellContainer} onClick={toggleDropdown}>
        <Bell size={24} />
        {unreadCount > 0 && <span className={styles.badge}>{unreadCount}</span>}
      </div>

      {/* Dropdown */}
      {showDropdown && (
        <div className={styles.dropdown}>
          {/* Header with "Mark All Read" */}
          <div className={styles.dropdownHeader}>
            <h3>Notifications</h3>
            <button
              className={styles.markAllButton}
              onClick={markAllAsRead}
              disabled={unreadCount === 0 || isMarkingAll}
            >
              {isMarkingAll ? (
                <Loader2 size={16} className={styles.spinner} />
              ) : (
                <CheckCheck size={16} />
              )}
              <span>{isMarkingAll ? "Reading..." : "Mark All Read"}</span>
            </button>
          </div>

          {/* Notification list */}
          {isLoading ? (
            <p className={styles.loading}>
              <Loader2 size={16} className={styles.spinner} />
              Loading...
            </p>
          ) : notifications.length === 0 ? (
            <p className={styles.empty}>No recent notifications</p>
          ) : (
            notifications.map((n) => (
              <div
                key={n._id}
                className={`${styles.notification} ${!n.isRead ? styles.unread : ""}`}
                onClick={(e) => {
                  e.stopPropagation();
                  markAsRead(n._id, n.isRead, n.link);
                }}
              >
                {n.sender?.username && (
                  <small className={styles.sender}>
                    From: <strong>{n.sender.username}</strong>
                  </small>
                )}
                {!n.sender && n.senderId && (
                  <small className={styles.sender}>From: System/Unknown</small>
                )}
                <p>{n.message}</p>
                <small>{new Date(n.createdAt).toLocaleString()}</small>
              </div>
            ))
          )}

          {/* Footer */}
          <div className={styles.dropdownFooter}>
            <button className={styles.seeMoreButton} onClick={handleSeeMore}>
              See All Notifications
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
