import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
// IMPORT the CSS Module (assuming you create Register.module.css)
import styles from "./Register.module.css";

function Register() {
  const navigate = useNavigate();

  // Consolidated form data into a single state object
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false); // Renamed to isLoading for consistency

  // Single handler for input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(""); // Clear previous messages
    setIsLoading(true);

    try {
      // Using formData directly
      const response = await axios.post(
        "http://localhost:5000/api/register",
        formData,
      );

      // Success: Set message and redirect immediately (or after a brief delay if desired, but not necessary)
      setMessage(response.data.message || "Registration successful!");

      // Redirect to login page after a successful action.
      // Removed setTimeout for immediate response.
      setTimeout(() => {
        navigate("/login");
      }, 1500); // 1.5s delay to allow the user to read the success message
    } catch (error) {
      // Error: Display message immediately
      const errorMessage = error.response?.data?.message
        ? error.response.data.message
        : "Registration failed. Please try again.";
      setMessage(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Helper function for message class (same as in Login.jsx)
  const getMessageClass = (msg) => {
    if (!msg) return "";
    return msg.includes("successful")
      ? styles.successMessage
      : styles.errorMessage;
  };

  return (
    // Apply CSS Module classes
    <div className={styles.registerContainer}>
      <div className={styles.registerCard}>
        <h2>Register</h2>

        {/* Message display using dynamic classes */}
        {message && <p className={getMessageClass(message)}>{message}</p>}

        <form onSubmit={handleSubmit}>
          <div className={styles.inputGroup}>
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              name="username" // Added name attribute
              value={formData.username}
              onChange={handleChange}
              placeholder="Username"
              required
              disabled={isLoading}
            />
          </div>
          <div className={styles.inputGroup}>
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password" // Added name attribute
              value={formData.password}
              onChange={handleChange}
              placeholder="Password"
              required
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            className={styles.btnPrimary} // Use CSS Module class
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <div className={styles.registerSpinner}></div>
                Registering...
              </>
            ) : (
              "Register"
            )}
          </button>

          <p className={styles.formFooter}>
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Register;
