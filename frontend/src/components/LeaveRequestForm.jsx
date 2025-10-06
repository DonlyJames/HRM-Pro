// src/components/LeaveRequestForm.jsx

import React, { useState } from "react";
import axiosInstance from "./axiosInstance"; // Adjust path if needed

function LeaveRequestForm() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(""); // Clear previous message
    setIsError(false);

    try {
      const response = await axiosInstance.post("/leave/request", {
        startDate,
        endDate,
        reason,
      });
      setMessage(response.data.message);
      // Clear form on success
      setStartDate("");
      setEndDate("");
      setReason("");
    } catch (error) {
      console.error("Submission error:", error);
      setIsError(true);
      setMessage(
        error.response?.data?.message ||
          "Failed to submit request. Please try again.",
      );
    }
  };

  return (
    <div className="leave-request-container">
      <h3>Submit New Leave Request 📅</h3>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="startDate">Start Date:</label>
          <input
            type="date"
            id="startDate"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="endDate">End Date:</label>
          <input
            type="date"
            id="endDate"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="reason">Reason:</label>
          <textarea
            id="reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g., Annual vacation, Sick leave, etc."
            required
          />
        </div>
        <button type="submit" className="btn btn-primary">
          Submit Request
        </button>
      </form>

      {message && (
        <p className={`message ${isError ? "error" : "success"}`}>{message}</p>
      )}
    </div>
  );
}

export default LeaveRequestForm;
