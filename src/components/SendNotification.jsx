import React, { useState, useEffect } from "react";
import axiosInstance from "../components/axiosInstance";

function AdminSendNotification() {
  const [message, setMessage] = useState("");
  const [targetRole, setTargetRole] = useState("all_users");
  const [department, setDepartment] = useState("");
  const [departments, setDepartments] = useState([]); // ✅ added this
  const [link, setLink] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState("");

  // ✅ Fetch unique departments from users
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axiosInstance.get("/users/departments", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setDepartments(res.data.departments);
      } catch (err) {
        console.error("Error loading departments:", err);
      }
    };
    fetchDepartments();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback("");
    if (!message.trim()) {
      setFeedback("Message cannot be empty.");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem("token");

      const res = await axiosInstance.post(
        "/notifications/broadcast",
        { message, targetRole, department: department || null, link },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setFeedback(res.data.message || "Message sent successfully!");
      setMessage("");
      setDepartment("");
      setLink("");
    } catch (err) {
      console.error(err);
      setFeedback(err.response?.data?.message || "Error sending message.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <h2>📢 Send Notification</h2>
      <form onSubmit={handleSubmit} style={styles.form}>
        <label style={styles.label}>Message:</label>
        <textarea
          style={styles.textarea}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type your message here..."
        />

        <label style={styles.label}>Send To:</label>
        <select
          style={styles.select}
          value={targetRole}
          onChange={(e) => setTargetRole(e.target.value)}
        >
          <option value="all_users">All Users</option>
          <option value="all_managers">Managers Only</option>
          <option value="all_employees">Employees Only</option>
          <option value="department_employees">Specific Department</option>
        </select>

        {targetRole === "department_employees" && (
          <>
            <label style={styles.label}>Department:</label>
            <select
              style={styles.select}
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            >
              <option value="">Select Department</option>
              {departments.map((dep, index) => (
                <option key={index} value={dep}>
                  {dep}
                </option>
              ))}
            </select>
          </>
        )}

        <label style={styles.label}>Optional Link:</label>
        <input
          style={styles.input}
          type="text"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder="/leaves or /dashboard"
        />

        <button style={styles.button} type="submit" disabled={loading}>
          {loading ? "Sending..." : "Send Notification"}
        </button>
      </form>

      {feedback && <p style={styles.feedback}>{feedback}</p>}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "600px",
    margin: "30px auto",
    background: "#fff",
    padding: "20px",
    borderRadius: "12px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
  },
  form: { display: "flex", flexDirection: "column", gap: "10px" },
  label: { fontWeight: "bold" },
  textarea: { minHeight: "80px", padding: "8px", borderRadius: "6px" },
  select: { padding: "8px", borderRadius: "6px" },
  input: { padding: "8px", borderRadius: "6px" },
  button: {
    background: "#2563eb",
    color: "#fff",
    border: "none",
    padding: "10px",
    borderRadius: "8px",
    cursor: "pointer",
  },
  feedback: { marginTop: "15px", color: "green", fontWeight: "bold" },
};

export default AdminSendNotification;
