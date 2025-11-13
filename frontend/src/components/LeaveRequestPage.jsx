import React, { useState, useEffect } from "react";
import { PlusCircle, X, Briefcase, HeartPulse, User } from "lucide-react";
import axiosInstance from "./axiosInstance";
import "./LeaveRequestPage.css";

const LeaveRequestPage = () => {
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    leaveType: "",
    startDate: "",
    endDate: "",
    reason: "",
  });

  useEffect(() => {
    const fetchLeaves = async () => {
      try {
        const response = await axiosInstance.get("/leave/my-requests");
        setLeaveRequests(response.data.requests);
      } catch (error) {
        console.error("Error fetching leaves:", error);
      }
    };
    fetchLeaves();
  }, []);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.post("/leave/request", formData);
      alert("Leave request submitted!");
      setShowModal(false);
      setFormData({ leaveType: "", startDate: "", endDate: "", reason: "" });

      const response = await axiosInstance.get("/leave/my-requests");
      setLeaveRequests(response.data.requests);
    } catch (error) {
      console.error("Error submitting request:", error);
      alert("Error submitting request!");
    }
  };

  // Mock leave usage data (later can be computed from backend)
  const leaveTypes = [
    {
      title: "Annual Leave",
      total: 15,
      used: 5,
      icon: <Briefcase size={22} color="#007bff" />,
      color: "#007bff",
    },
    {
      title: "Sick Leave",
      total: 10,
      used: 3,
      icon: <HeartPulse size={22} color="#28a745" />,
      color: "#28a745",
    },
    {
      title: "Personal Leave",
      total: 5,
      used: 2,
      icon: <User size={22} color="#ffc107" />,
      color: "#ffc107",
    },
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

      {/* Leave Summary Cards */}
      <div className="leave-cards">
        {leaveTypes.map((type, index) => {
          const remaining = type.total - type.used;
          const usedPercent = (type.used / type.total) * 100;

          return (
            <div
              key={index}
              className="leave-card detailed-card"
              style={{ borderLeft: `6px solid ${type.color}` }}
            >
              <div className="card-top">
                <h3>{type.title}</h3>
                <div className="card-icon">{type.icon}</div>
              </div>

              <div className="card-row">
                <span>Used</span>
                <span>{type.used} days</span>
              </div>
              <div className="card-row">
                <span>Remaining</span>
                <span>{remaining} days</span>
              </div>

              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{
                    width: `${usedPercent}%`,
                    backgroundColor: type.color,
                  }}
                ></div>
              </div>
            </div>
          );
        })}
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
                  <td>{leave.leaveType}</td>
                  <td>{new Date(leave.startDate).toLocaleDateString()}</td>
                  <td>{new Date(leave.endDate).toLocaleDateString()}</td>
                  <td>{leave.days}</td>
                  <td>{leave.reason}</td>
                  <td className={`status ${leave.status.toLowerCase()}`}>
                    {leave.status}
                  </td>
                  <td>{new Date(leave.createdAt).toLocaleString()}</td>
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
              <X
                size={20}
                className="close-icon"
                onClick={() => setShowModal(false)}
              />
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <label>Leave Type</label>
              <select
                name="leaveType"
                value={formData.leaveType}
                onChange={handleChange}
                required
              >
                <option value="">Select Type</option>
                <option value="annual">Annual Leave</option>
                <option value="sick">Sick Leave</option>
                <option value="personal">Personal Leave</option>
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
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="cancel-btn"
                >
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
