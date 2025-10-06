import React, { useEffect, useState, useCallback } from "react";
import axiosInstance from "./axiosInstance";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import CountUp from "react-countup";
// import "./LeaveManagementPage.css";

function LeaveManagementPage() {
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [stats, setStats] = useState({
    totalRequests: 0,
    approvedCount: 0,
    rejectedCount: 0,
    pendingCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ✅ Fetch all requests + stats
  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.get("/leave/all");
      setLeaveRequests(response.data.requests);
      setStats({
        totalRequests: response.data.totalRequests,
        approvedCount: response.data.approvedCount,
        rejectedCount: response.data.rejectedCount,
        pendingCount: response.data.pendingCount,
      });
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      if (err.response?.status === 403) {
        setError(
          "You do not have the required role (Admin/Manager) to access this page."
        );
      } else {
        setError("Failed to load dashboard data. Server or network error.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // ✅ Approve or Reject handler
  const handleUpdateStatus = async (requestId, status) => {
    try {
      await axiosInstance.patch(`/leave/update-status/${requestId}`, { status });
      await fetchDashboardData();
      alert(`Request successfully ${status.toLowerCase()}!`);
    } catch (err) {
      console.error(`Error processing request:`, err);
      alert(
        `Failed to ${status.toLowerCase()} request: ${
          err.response?.data?.message || "Server error."
        }`
      );
    }
  };

  if (loading) return <div>Loading Leave Management Dashboard...</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="leave-management-page">
      <h2>Leave Management 📝</h2>
      <p>View and manage all employee leave requests.</p>

      {/* ===== Stats Cards ===== */}
      <div className="cards">
        <div className="card card-blue">
          <h4>Total Requests</h4>
          <p className="number">
            <CountUp end={stats.totalRequests} duration={2} />
          </p>
        </div>
        <div className="card card-yellow">
          <h4>Pending</h4>
          <p className="number">
            <CountUp end={stats.pendingCount} duration={2} />
          </p>
        </div>
        <div className="card card-green">
          <h4>Approved</h4>
          <p className="number">
            <CountUp end={stats.approvedCount} duration={2} />
          </p>
        </div>
        <div className="card card-purple">
          <h4>Rejected</h4>
          <p className="number">
            <CountUp end={stats.rejectedCount} duration={2} />
          </p>
        </div>
      </div>

      {/* ===== Leave Requests Table ===== */}
      {leaveRequests.length === 0 ? (
        <div className="empty-state">
          <FaCheckCircle style={{ color: "green", marginRight: "10px" }} />
          <p>No leave requests found.</p>
        </div>
      ) : (
        <table className="management-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Department</th>
              <th>Dates</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Submitted On</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {leaveRequests.map((req) => (
              <tr key={req._id}>
                <td>{req.userId?.username || "Unknown"}</td>
                <td>{req.userId?.department || "—"}</td>
                <td>
                  {new Date(req.startDate).toLocaleDateString()} -{" "}
                  {new Date(req.endDate).toLocaleDateString()}
                </td>
                <td style={{ maxWidth: "300px" }}>{req.reason}</td>
                <td>
                  <span
                    className={`status-tag ${
                      req.status === "Approved"
                        ? "status-approved"
                        : req.status === "Rejected"
                        ? "status-rejected"
                        : "status-pending"
                    }`}
                  >
                    {req.status}
                  </span>
                </td>
                <td>{new Date(req.createdAt).toLocaleDateString()}</td>
                <td>
                  {req.status === "Pending" && (
                    <>
                      <button
                        className="btn btn-approve"
                        onClick={() => handleUpdateStatus(req._id, "Approved")}
                      >
                        <FaCheckCircle /> Approve
                      </button>
                      <button
                        className="btn btn-reject"
                        onClick={() => handleUpdateStatus(req._id, "Rejected")}
                        style={{ marginLeft: "8px" }}
                      >
                        <FaTimesCircle /> Reject
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default LeaveManagementPage;
