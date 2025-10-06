import React, { useState, useEffect } from "react";
import { PlusCircle, X } from "lucide-react";
import axiosInstance from "./axiosInstance";
import "./LeaveRequestPage.css";

const LeaveRequestPage = () => {
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    type: "",
    startDate: "",
    endDate: "",
    reason: "",
  });

  // Fetch existing requests
  useEffect(() => {
    const fetchLeaves = async () => {
      try {
        const response = await axiosInstance.get("/leave/my-requests");
        setLeaveRequests(response.data);
      } catch (error) {
        console.error("Error fetching leaves:", error);
      }
    };
    fetchLeaves();
  }, []);

  // Handle form input changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handle leave request submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.post("/leave/request", formData);
      alert("Leave request submitted!");
      setShowModal(false);
      setFormData({ type: "", startDate: "", endDate: "", reason: "" });
      // Refresh list
      const response = await axiosInstance.get("/leave/my-requests");
      setLeaveRequests(response.data);
    } catch (error) {
      console.error("Error submitting request:", error);
      alert("Error submitting request!");
    }
  };

  const leaveTypes = [
    { title: "Annual Leave", color: "#007bff" },
    { title: "Sick Leave", color: "#28a745" },
    { title: "Personal Leave", color: "#ffc107" },
    { title: "Maternity Leave", color: "#e83e8c" },
  ];

  return (
    <div className="leave-container">
      {/* Header */}
      <div className="leave-header">
        <h2>Leave Management</h2>
        <button className="request-btn" onClick={() => setShowModal(true)}>
          <PlusCircle size={18} />
          Request Leave
        </button>
      </div>

      {/* Leave Type Cards */}
      <div className="leave-cards">
        {leaveTypes.map((type, index) => (
          <div
            key={index}
            className="leave-card"
            style={{ borderLeft: `6px solid ${type.color}` }}
          >
            <h3>{type.title}</h3>
          </div>
        ))}
      </div>

      {/* Leave Requests Table */}
      <div className="leave-table-container">
        <h3>My Leave Requests</h3>
        <table className="leave-table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Days</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Applied Date</th>
            </tr>
          </thead>
          <tbody>
            {leaveRequests.length > 0 ? (
              leaveRequests.map((leave) => (
                <tr key={leave._id}>
                  <td>{leave.type}</td>
                  <td>{new Date(leave.startDate).toLocaleDateString()}</td>
                  <td>{new Date(leave.endDate).toLocaleDateString()}</td>
                  <td>{leave.days}</td>
                  <td>{leave.reason}</td>
                  <td className={`status ${leave.status.toLowerCase()}`}>
                    {leave.status}
                  </td>
                  <td>{new Date(leave.appliedDate).toLocaleDateString()}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="no-data">
                  No leave requests found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Form */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Request Leave</h3>
              <X size={20} className="close-icon" onClick={() => setShowModal(false)} />
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <label>Leave Type</label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                required
              >
                <option value="">Select Type</option>
                <option value="Annual">Annual Leave</option>
                <option value="Sick">Sick Leave</option>
                <option value="Personal">Personal Leave</option>
                <option value="Maternity">Maternity Leave</option>
              </select>

              <label>Start Date</label>
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                required
              />

              <label>End Date</label>
              <input
                type="date"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                required
              />

              <label>Reason</label>
              <textarea
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                rows="3"
                placeholder="Enter reason"
                required
              ></textarea>

              <div className="modal-actions">
                <button type="button" onClick={() => setShowModal(false)} className="cancel-btn">
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeaveRequestPage;
