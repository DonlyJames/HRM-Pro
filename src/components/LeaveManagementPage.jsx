import React, { useEffect, useState, useCallback, useMemo } from "react";
import axiosInstance from "./axiosInstance";
import { FaCheckCircle, FaTimesCircle, FaSearch, FaClock, FaCheck, FaBan, FaEnvelope } from "react-icons/fa"; // Added FaClock, FaCheck, FaBan, FaEnvelope
import CountUp from "react-countup";
import "./LeaveManagement.css";

const STATUS_FILTERS = ["All", "Pending", "Approved", "Rejected"];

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
  const [filterStatus, setFilterStatus] = useState("All");
  const [searchLeave, setSearchLeave] = useState("");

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
        setError("You do not have permission to view this page.");
      } else {
        setError("Failed to load dashboard data. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const filteredRequests = useMemo(() => {
    return leaveRequests.filter((req) => {
      const matchesStatus =
        filterStatus === "All" || req.status === filterStatus;
      const matchesSearch = req.userId?.username
        ?.toLowerCase()
        .includes(searchLeave.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [leaveRequests, filterStatus, searchLeave]);

  const handleUpdateStatus = async (requestId, status) => {
    try {
      // Assuming the backend returns the updated request including the admin/manager's details who made the change (or we refetch)
      await axiosInstance.patch(`/leave/update-status/${requestId}`, { status });
      await fetchDashboardData(); // Refetching updates the table with the new status and approver name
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

  if (loading) return <div className="loading-state">Loading Leave Management Dashboard...</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="leave-management-page">
      <h2>Leave Management 📝</h2>
      <p>View and manage all employee leave requests.</p>

      {/* ===== Stats Cards - Updated Structure ===== */}
      <div className="cards">
        <div className="card">
          <div className="card-icon-container icon-blue">
            <FaEnvelope />
          </div>
          <div className="card-content">
            <h4>Total Requests</h4>
            <p className="number">
              <CountUp end={stats.totalRequests} duration={2} />
            </p>
          </div>
        </div>
        <div className="card">
          <div className="card-icon-container icon-yellow">
            <FaClock />
          </div>
          <div className="card-content">
            <h4>Pending</h4>
            <p className="number">
              <CountUp end={stats.pendingCount} duration={2} />
            </p>
          </div>
        </div>
        <div className="card">
          <div className="card-icon-container icon-green">
            <FaCheck />
          </div>
          <div className="card-content">
            <h4>Approved</h4>
            <p className="number">
              <CountUp end={stats.approvedCount} duration={2} />
            </p>
          </div>
        </div>
        <div className="card">
          <div className="card-icon-container icon-red">
            <FaBan />
          </div>
          <div className="card-content">
            <h4>Rejected</h4>
            <p className="number">
              <CountUp end={stats.rejectedCount} duration={2} />
            </p>
          </div>
        </div>
      </div>

      {/* ===== Filters and Search Bar (Unchanged) ===== */}
      <div className="filters-section">
        <div className="status-filters">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              className={`filter-btn ${
                filterStatus === status ? "active" : ""
              } status-${status.toLowerCase()}`}
              onClick={() => setFilterStatus(status)}
            >
              {status} (
              {status === "All"
                ? stats.totalRequests
                : status === "Pending"
                ? stats.pendingCount
                : status === "Approved"
                ? stats.approvedCount
                : stats.rejectedCount}
              )
            </button>
          ))}
        </div>

        <div className="search-container">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by employee name..."
            value={searchLeave}
            onChange={(e) => setSearchLeave(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      {/* ===== Table - Added Responsive Wrapper ===== */}
      {filteredRequests.length === 0 ? (
        <div className="empty-state">
          <FaTimesCircle className="empty-icon" />
          <p>No leave requests match your filters or search.</p>
        </div>
      ) : (
        <div className="table-responsive-wrapper">
          <table className="management-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th className="hide-on-mobile">Department</th>
                <th>Dates</th>
                <th className="hide-on-mobile">Reason</th>
                <th>Status</th>
                <th className="hide-on-mobile">Submitted On</th>
                <th>Action/Admin</th>
              </tr>
            </thead>
            <tbody>
              {filteredRequests.map((req) => (
                <tr key={req._id}>
                  <td>{req.userId?.username || "Unknown"}</td>
                  <td className="hide-on-mobile">{req.userId?.department || "—"}</td>
                  <td>
                    {new Date(req.startDate).toLocaleDateString()} -{" "}
                    {new Date(req.endDate).toLocaleDateString()}
                  </td>
                  <td className="reason-cell hide-on-mobile">{req.reason}</td>
                  <td>
                    <span
                      className={`status-tag status-${req.status.toLowerCase()}`}
                    >
                      {req.status}
                    </span>
                  </td>
                  <td className="hide-on-mobile">{new Date(req.createdAt).toLocaleDateString()}</td>
                  <td>
                    {req.status === "Pending" && (
                      <div className="action-buttons-group">
                        <button
                          className="btn btn-approve"
                          onClick={() => handleUpdateStatus(req._id, "Approved")}
                        >
                          <FaCheckCircle />
                        </button>
                        <button
                          className="btn btn-reject"
                          onClick={() => handleUpdateStatus(req._id, "Rejected")}
                        >
                          <FaTimesCircle />
                        </button>
                      </div>
                    )}
                    {/* Display who approved/rejected the request */}
                    {(req.status === "Approved" || req.status === "Rejected") && (
                      <span className="admin-response">
                        by **{req.processedBy || "Admin"}**
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default LeaveManagementPage;