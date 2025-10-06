// components/Logout.jsx
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

function Logout() {
  const navigate = useNavigate();

  useEffect(() => {
    // 1. Perform Cleanup: Remove authentication data
    // If you use Local Storage for JWT/token:
    localStorage.removeItem("authToken");
    // If you use Context/Redux, dispatch an action to clear the user state.

    // 2. Redirect to the login page
    // Use a short delay for a better user experience (optional) or just navigate immediately
    setTimeout(() => {
      navigate("/login");
    }, 1000);
  }, [navigate]);

  // Display a message while the cleanup and redirect are happening
  return (
    <div style={{ padding: "20px", textAlign: "center" }}>
      <h2>Logging out... 👋</h2>
      <p>You are being securely logged out and redirected to the login page.</p>
    </div>
  );
}

export default Logout;
