import React, { useEffect, useState } from "react";
import CountUp from "react-countup";
import axiosInstance from "./axiosInstance";
import "./Dashboard.css";


function DashboardContent() {
  const [userName, setUserName] = useState("");
  const [totalUsersCount, setTotalUsersCount] = useState(0);
  const [approvedUsersCount, setApprovedUsersCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch dashboard data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axiosInstance.get("/dashboard/metrics");
        const { totalUsers, approvedUsers, pendingUsers, userName } = response.data;

        setTotalUsersCount(totalUsers);
        setApprovedUsersCount(approvedUsers);
        setPendingCount(pendingUsers);
        setUserName(userName);
      } catch (err) {
        console.error("Error fetching dashboard metrics:", err);
        setError("Failed to load dashboard data. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <p className="loading-text">Loading dashboard data...</p>;
  }

  if (error) {
    return <p className="error-text">{error}</p>;
  }

  return (
    <>
      <h2>Metrics Overview for {userName || "User"}</h2>

      <div className="cards">
        <div className="card card-blue">
          <span className="card-icon fas fa-users"></span>
          <h4>Total Employees</h4>
          <p className="number">
            <CountUp end={totalUsersCount} duration={2} />
          </p>
          <span className="trend positive">+12% from last month</span>
        </div>

        <div className="card card-yellow">
          <span className="card-icon fas fa-clock"></span>
          <h4>Pending Requests</h4>
          <p className="number">
            <CountUp end={pendingCount} duration={2} />
          </p>
          <span className="trend positive">+8% from last month</span>
        </div>

        <div className="card card-green">
          <span className="card-icon fas fa-calendar"></span>
          <h4>Approved Users</h4>
          <p className="number">
            <CountUp end={approvedUsersCount} duration={2} />
          </p>
          <span className="trend positive">+10% from last month</span>
        </div>

        <div className="card card-purple">
          <span className="card-icon fas fa-user-plus"></span>
          <h4>New Hires (Month)</h4>
          <p className="number">
            <CountUp end={20} duration={2} />
          </p>
          <span className="trend positive">+5% from last month</span>
        </div>
      </div>
    </>
  );
}

export default DashboardContent;
