// App.jsx (Simplified Example)
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import AdminDashboard from "./components/AdminDashboard"; // Assuming you have this
import ManageUsersPage from "./components/ManageUsersPage"; // Import your component
import LoginPage from "./components/Login";
import Logout from "./components/Logout"; // <-- IMPORT THE NEW COMPONENT
import Register from "./components/Register";
import EmployeeDashboard from "./components/EmployeeDashboard";
import LeaveManagementPage from "./components/LeaveManagementPage";
import ProfilePage from "./components/ProfilePage";
import ProfileDemo from "./components/ProfileDemo";
import LeaveRequestPage from "./components/LeaveRequestPage";
import AdminSendNotification from "./components/SendNotification";

function App() {
  return (
    <Router>
      <Routes>
        {/* Route for pages without the layout (e.g., login) */}
        <Route path="/login" element={<LoginPage />} />

        <Route path="/register" element={<Register />} />

        {/* ADD THE LOGOUT ROUTE HERE - it doesn't need the layout */}
        <Route path="/auth/logout" element={<Logout />} />

        {/* This route renders the Layout component */}
        <Route element={<Layout />}>
          {/* Nested Routes render INSIDE the Layout as the {children} prop */}

          {/* 1. Dashboard Route */}
          <Route path="/admin/dashboard" element={<AdminDashboard />} />

          {/* 2. Employee Dashboard Route */}
          <Route path="/employee/dashboard" element={<EmployeeDashboard />} />

          {/* 3. Manage Users Route - THIS IS THE KEY */}
          <Route path="/manage-users" element={<ManageUsersPage />} />

          {/* 4. Manage Leave Request Route */}
          {/* <Route path="/leaveRequest" element={<LeaveRequestPage />} /> */}

          {/* ADD THE NEW LEAVE MANAGEMENT ROUTE */}
          <Route
            path="/admin/leave-management"
            element={<LeaveManagementPage />}
          />

          <Route path="/employee/profile" element={<ProfilePage />} />

          <Route path="/demo/profile" element={<ProfileDemo />} />

          <Route path="/leave/my-requests" element={<LeaveRequestPage />} />

          {/* 5. Set the root path (/) to the Employee Dashboard by default */}
          <Route path="/" element={<EmployeeDashboard />} />

          <Route path="/admin/notifications/send" element={<AdminSendNotification />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
