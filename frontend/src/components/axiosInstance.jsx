// src/axiosInstance.js
import axios from "axios";

const axiosInstance = axios.create({
  baseURL: "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// --------------------
// Request Interceptor
// --------------------
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      // Attach JWT token to every request
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// --------------------
// Response Interceptor
// --------------------
axiosInstance.interceptors.response.use(
  (response) => {
    // Return only the response data (no need for res.data.data in frontend)
    return response;
  },
  (error) => {
    if (
      error.response &&
      (error.response.status === 401 || error.response.status === 403)
    ) {
      // Remove token and force logout
      localStorage.removeItem("token");
      console.error("Token expired or invalid. Redirecting to login.");
      window.location.href = "/login?expired=true";
    }
    return Promise.reject(error);
  },
);

export default axiosInstance;
