import React from "react";
import DashboardContent from "./DashboardContent";
import EmployeeDepartmentChart from "../components/Charts/EmployeeDepartmentChart";

function AdminDashboard() {
  return (
    <div className="dashboard-container">
      <DashboardContent />

      <div className="charts-grid">
        <EmployeeDepartmentChart />
        {/* Add more charts later (e.g., LeaveSummaryChart, AttendanceChart, etc.) */}
      </div>
    </div>
  );
}

export default AdminDashboard;
