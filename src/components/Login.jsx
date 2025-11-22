import React, { useState } from "react";
// Assuming axiosInstance is configured with a base URL
import axiosInstance from "./axiosInstance";
import { useNavigate, Link } from "react-router-dom";
// IMPORTANT: Change the import to use CSS Modules naming convention
// This assumes your CSS file is named Login.module.css
import styles from "./Login.module.css";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false); // State for button loading

  // Use a single handler for both input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage(""); // Clear previous messages
    setIsLoading(true);

    try {
      const res = await axiosInstance.post("/auth/login", formData);

      // 1. Success Handling
      // const { token, role, user } = res.data; // ✨ Destructure user from res.data
      const token = res.data.token;
      const role = res.data.role;
      const loggedInUser = res.data.user; // This comes from your backend response


      if (token && role && loggedInUser) {
        // 👇 ADD THIS LINE TO SAVE THE USER ROLE 🛠️
        localStorage.setItem("role", role);

        localStorage.setItem("token", token); // Save token
        localStorage.setItem("user", JSON.stringify(loggedInUser));
        setMessage("Login successful! Redirecting...");

        // Navigate is generally preferred over location.replace() for standard SPA navigation.
        // It replaces the current entry in the history stack, preventing the user from going back to the login page.
        if (role === "admin" || role === "manager") {
          navigate("/admin/dashboard", { replace: true });
        } else {
          navigate("/employee/dashboard", { replace: true });
        }
      } else {
        // Handle case where API call succeeds but no token is returned
        setMessage("Login failed: No token received.");
      }
    } catch (err) {
      // 2. Error Handling
      const errorMessage = err.response?.data?.message
        ? err.response.data.message
        : "Login failed. Please check your credentials.";
      setMessage(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // Applying CSS Module classes (styles.className)
    <div className={styles.loginContainer}>
      <div className={styles.loginCard}>
        <h2>Login</h2>
        {/* Display general messages (success/error) */}
        {message && (
          <p
            className={
              message.includes("successful")
                ? styles.successMessage
                : styles.errorMessage
            }
          >
            {message}
          </p>
        )}

        <form onSubmit={handleLogin}>
          <div className={styles.inputGroup}>
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              name="username" // Added name attribute for single handleChange
              placeholder="Enter your username"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password" // Added name attribute for single handleChange
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            className={styles.btnPrimary}
            disabled={isLoading} // Disable button while loading
          >
            {isLoading ? "Logging in..." : "Login"}
          </button>

          <p className={styles.formFooter}>
            Don’t have an account? <Link to="/register">Register</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Login;
