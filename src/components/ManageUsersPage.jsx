import React, { useEffect, useState, useCallback, useMemo } from "react";
import axiosInstance from "./axiosInstance";
import EmployeeFormModal from "./AddEmployeeModal";
import { FaEdit, FaTrash, FaSearch } from "react-icons/fa";

const DEPARTMENTS = [
  "All Departments",
  "HR",
  "Finance",
  "Engineer",
  "Marketing",
  "Sales",
  "Operations",
];

function ManageUsers({ token }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newEmployee, setNewEmployee] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState(DEPARTMENTS[0]);

  // Fetch all users once on mount
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.get("/users/manage-users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(response.data.users);
    } catch (err) {
      setError("Failed to fetch user data.");
      console.error("Error fetching users:", err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Filter users locally (no API calls)
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.employeeId?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesDepartment =
        selectedDepartment === "All Departments" ||
        user.department === selectedDepartment;
      return matchesSearch && matchesDepartment;
    });
  }, [users, searchTerm, selectedDepartment]);

  const handleAddEmployee = async (employeeData) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const response = await axiosInstance.post(
        "/users/add-employee",
        employeeData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const { employee } = response.data;
      setShowModal(false);
      setNewEmployee(employee);
      fetchUsers(); // Refresh list
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to add employee. Check data.";
      setError(errorMessage);
      console.error("Error adding employee:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditEmployee = (employee) => {
    setNewEmployee(employee);
    setShowModal(true);
  };

  const handleDeleteEmployee = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this employee?"))
      return;
    try {
      await axiosInstance.delete(`/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchUsers();
    } catch (err) {
      console.error("Error deleting employee:", err);
      alert(err.response?.data?.message || "Failed to delete employee.");
    }
  };

  if (loading) return <div className="p-4">Loading users...</div>;

  return (
    <div className="manage-users-container p-4">
      <div className="header-line flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Employee Management</h2>
        <button
          onClick={() => {
            setError(null);
            setShowModal(true);
          }}
          className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded shadow"
        >
          ➕ Add Employee
        </button>
      </div>

      {/* Search and Filter Bar */}
      <div className="filter-bar flex gap-4 mb-6">
        <div className="relative flex-grow">
          <input
            type="text"
            placeholder="Search by name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
        </div>

        <select
          value={selectedDepartment}
          onChange={(e) => setSelectedDepartment(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {DEPARTMENTS.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="text-red-600 mb-3 p-2 border border-red-300 rounded">
          {error}
        </div>
      )}

      <EmployeeFormModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSubmit={handleAddEmployee}
        isSubmitting={isSubmitting}
      />

      {filteredUsers.length === 0 ? (
        <p>No employees found.</p>
      ) : (
        <table className="w-full border-collapse mt-4 shadow">
          <thead>
            <tr className="bg-gray-200 text-left">
              <th>Employee</th>
              <th>Department</th>
              <th>Role</th>
              <th>Salary</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user._id} className="hover:bg-gray-50">
                <td className="p-2 border">{user.username}</td>
                <td className="p-2 border">{user.department}</td>
                <td className="p-2 border">{user.role}</td>
                <td className="p-2 border">{user.salary}</td>
                <td className="p-2 border">{user.status}</td>
                <td className="p-2 border">
                  <button
                    onClick={() => handleEditEmployee(user)}
                    className="text-blue-600 hover:text-blue-800 mr-3"
                    title="Edit Employee"
                  >
                    <FaEdit />
                  </button>
                  <button
                    onClick={() => handleDeleteEmployee(user._id)}
                    className="text-red-600 hover:text-red-800"
                    title="Delete Employee"
                  >
                    <FaTrash />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {newEmployee && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>🎉 Employee Created</h2>
            <p>
              <strong>Username:</strong> {newEmployee.username}
            </p>
            <p>
              <strong>Employee ID:</strong> {newEmployee.employeeId}
            </p>
            <p>
              <strong>Temporary Password:</strong> {newEmployee.tempPassword}
            </p>

            <button
              onClick={() => {
                navigator.clipboard.writeText(
                  `Username: ${newEmployee.username}\nEmployee ID: ${newEmployee.employeeId}\nTemp Password: ${newEmployee.tempPassword}`
                );
                alert("Copied to clipboard ✅");
              }}
              className="copy-btn"
            >
              Copy Credentials
            </button>

            <button
              className="close-btn"
              onClick={() => setNewEmployee(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageUsers;
