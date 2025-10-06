import React, { useEffect, useState, useCallback } from "react";
import axiosInstance from "./axiosInstance";
import EmployeeFormModal from "./AddEmployeeModal"; // Changed import name to match file name (see below)
import { FaEdit, FaTrash } from "react-icons/fa";


function ManageUsers({ token }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newEmployee, setNewEmployee] = useState(null); // store newly created employee


  // Function to fetch the list of users
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.get("/users/all", {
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

  // Function to handle the form data submission from the modal
  const handleAddEmployee = async (employeeData) => {
    setIsSubmitting(true);
    setError(null); // Clear previous errors

    try {
      // NOTE: Update this endpoint to your actual backend registration route
      const response = await axiosInstance.post("/admin/add-employee", employeeData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const { employee } = response.data;

      // Success: Close modal and refresh user list
      setShowModal(false);
      setNewEmployee(employee); // open credentials modal
      fetchUsers();

    } catch (err) {
      // Failure: Extract error message and keep modal open
      const errorMessage =
        err.response?.data?.message || "Failed to add employee. Check data.";
      setError(errorMessage);
      console.error("Error adding employee:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Edit employee (open modal prefilled)
const handleEditEmployee = (employee) => {
  setNewEmployee(employee); // optional: reuse your modal for editing
  setShowModal(true);
};

// Delete employee
const handleDeleteEmployee = async (userId) => {
  if (!window.confirm("Are you sure you want to delete this employee?")) return;

  try {
    await axiosInstance.delete(`/admin/delete-employee/${userId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    // Refresh list after deletion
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
            setError(null); // Clear errors before opening a new attempt
            setShowModal(true);
          }}
          className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded shadow"
        >
          ➕ Add Employee
        </button>
      </div>

      {/* Display errors related to submission or overall API issues */}
      {error && (
        <div className="text-red-600 mb-3 p-2 border border-red-300 rounded">
          {error}
        </div>
      )}

      {/* Add Employee Modal (now correctly wired up) */}
      <EmployeeFormModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSubmit={handleAddEmployee} // Passes data to the API call
        isSubmitting={isSubmitting} // Disables buttons during submission
      />

      {/* Employees Table */}
      {users.length === 0 ? (
        <p>No employees found.</p>
      ) : (
        <table className="w-full border-collapse mt-4 shadow">
          <thead>
            <tr className="bg-gray-200 text-left">
              <th>Employees</th>
              <th>Department</th>
              <th>Role</th>
              <th>Salary</th>
              <th className="p-2 border">Status</th>
              <th className="p-2 border">Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id} className="hover:bg-gray-50">
                <td className="p-2 border">{user.username}</td>
                <td>{user.department}</td>
                <td className="p-2 border">{user.role}</td>
                <td>{user.salary}</td>
                <td>{user.status}</td>
                <td>
                  <button
    onClick={() => handleEditEmployee(user)}
    className="text-blue-600 hover:text-blue-800"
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
          <p><strong>Username:</strong> {newEmployee.username}</p>
          <p><strong>Employee ID:</strong> {newEmployee.employeeId}</p>
          <p><strong>Temporary Password:</strong> {newEmployee.tempPassword}</p>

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

          <button className="close-btn" onClick={() => setNewEmployee(null)}>
            Close
          </button>
        </div>
      </div>
    )}

    </div>
  );
}

export default ManageUsers;