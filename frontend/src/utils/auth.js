/* Retrieves the user's role from localStorage.
 * @returns {string|null} The stored role or null if not found.
 */
export const getRole = () => {
  return localStorage.getItem("role"); // Ensure your app saves role as "role"
};

/**
 * Executes a full application logout: clearing token, state, and redirecting.
 */
export const performLogout = () => {
  // 1. Clear ALL session/auth-related storage
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  // Add any other specific items here

  // 2. Redirect to the login page with a full page reload.
  // This is often better than React Router navigate() after a forced logout
  // to ensure the entire React application state is fresh.
  window.location.href = "/login?loggedout=true";
};
