import React, { useEffect, useState } from "react";
import axiosInstance from "./axiosInstance";
import CountUp from "react-countup";
import { FaCalendarAlt, FaTasks, FaRegCalendarCheck } from "react-icons/fa";
import LeaveRequestForm from "./LeaveRequestForm"; // Ensure this component is available and correct

function EmployeeDashboard() {
  const [data, setData] = useState({
    userName: "Employee",
    leaveBalance: 0,
    upcomingLeave: "N/A",
    pendingTasks: 0,
  });
  const [myRequests, setMyRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false); // State to toggle the form

  // Function to fetch all dashboard data and requests
  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch user specific metrics (from /api/employee/dashboard)
      const userResponse = await axiosInstance.get("/employee/dashboard");
      // Assuming the server returns data like { userName, leaveBalance, upcomingLeave, pendingTasks }
      setData(userResponse.data);

      // 2. Fetch user's leave requests (from /api/leave/my-requests)
      const requestsResponse = await axiosInstance.get("/leave/my-requests");
      setMyRequests(requestsResponse.data.requests);
    } catch (err) {
      console.error("Error fetching employee data:", err);
      // The response interceptor in axiosInstance should handle 401/403 errors (forced logout)
      setError("Could not load dashboard data. Please log in again.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on component mount
  useEffect(() => {
    fetchData();
  }, []);

  // Helper for status styling
  const getStatusClass = (status) => {
    switch (status) {
      case "Approved":
        return "status-approved";
      case "Rejected":
        return "status-rejected";
      default:
        return "status-pending";
    }
  };

  if (loading) {
    return <div>Loading your personalized dashboard...</div>;
  }

  if (error) {
    return <div className="error-message">Error: {error}</div>;
  }

  return (
    <>
      <h2>Welcome Back, {data.userName}! 👋</h2>
      <p>Here is your personalized overview and immediate action items.</p>

      {/* Employee Metrics Cards (from your previous dashboard) */}
      <div className="cards employee-metrics">
        {/* Metric Card 1: Leave Balance */}
        <div className="card metric-card card-blue">
          <FaCalendarAlt className="card-icon" />
          <h4>Annual Leave Balance</h4>
          {/* Use CountUp for animation */}
          <p className="number">
            <CountUp end={data.leaveBalance} duration={1.5} suffix=" Days" />
          </p>
          <span className="trend">Remaining Balance</span>
        </div>

        {/* Metric Card 2: Upcoming Leave */}
        <div className="card metric-card card-green">
          <FaRegCalendarCheck className="card-icon" />
          <h4>Upcoming Leave</h4>
          <p className="number upcoming-text">
            {/* Format date or show N/A */}
            {data.upcomingLeave === "N/A" || !data.upcomingLeave
              ? "N/A"
              : new Date(data.upcomingLeave).toLocaleDateString()}
          </p>
          <span className="trend">Your Next Approved Time Off</span>
        </div>

        {/* Metric Card 3: Pending Tasks/Approvals */}
        <div className="card metric-card card-yellow">
          <FaTasks className="card-icon" />
          <h4>Pending Tasks</h4>
          {/* Use CountUp for animation */}
          <p className="number">
            <CountUp end={data.pendingTasks} duration={1.5} />
          </p>
          <span className="trend">Items requiring your attention</span>
        </div>
      </div>

      <hr style={{ margin: "30px 0" }} />

      {/* Quick Actions (Updated) */}
      <div className="quick-actions">
        <h3>Quick Actions</h3>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "Hide Request Form" : "Request Time Off"}
        </button>
        {/* You can keep other action buttons here */}
        <button className="btn btn-secondary" style={{ marginLeft: "10px" }}>
          Submit Expense
        </button>
      </div>

      {/* Leave Request Form (Toggle visibility) */}
      {showForm && (
        <div
          style={{
            marginTop: "20px",
            padding: "20px",
            border: "1px solid #ddd",
            borderRadius: "8px",
          }}
        >
          <LeaveRequestForm onSuccess={fetchData} />{" "}
          {/* Pass refetch function */}
        </div>
      )}

      <hr style={{ margin: "30px 0" }} />

      {/* My Leave Requests History (New feature integration) */}
      <h3>My Leave History</h3>
      {myRequests.length === 0 ? (
        <p>No leave requests submitted yet.</p>
      ) : (
        <table className="requests-table">
          <thead>
            <tr>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Submitted</th>
            </tr>
          </thead>
          <tbody>
            {myRequests.map((req) => (
              <tr key={req._id}>
                <td>{new Date(req.startDate).toLocaleDateString()}</td>
                <td>{new Date(req.endDate).toLocaleDateString()}</td>
                <td>{req.reason}</td>
                <td className={getStatusClass(req.status)}>{req.status}</td>
                <td>{new Date(req.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

export default EmployeeDashboard;
