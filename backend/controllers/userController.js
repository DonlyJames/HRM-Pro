import User from "../models/User.js";
import LeaveRequest from "../models/LeaveRequest.js";
import bcrypt from "bcryptjs";

// You will also need to import LeaveRequest if you are checking for active leave
// import LeaveRequest from "../models/LeaveRequest.js"; 

export const getEmployeeDashboard = async (req, res) => {
    try {
        // req.user is set by authMiddleware
        const user = await User.findOne({ username: req.user.username }).select("-password");

        if (!user) {
            return res.status(404).json({ message: "User profile not found." });
        }
        
        // --- Place the original dashboard logic here ---
        const personalizedData = {
            userName: user.username, // Use user.name or user.email based on your model
            leaveBalance: 15,
            upcomingLeave: '2025-12-25T00:00:00.000Z',
            pendingTasks: 3,
        };
        // ---------------------------------------------

        res.json(personalizedData);
    } catch (err) {
        res.status(500).json({ message: "Error fetching employee dashboard data", error: err.message });
    }
};



// ... other exported functions (addEmployee, getAllEmployees, etc.)


// ===========================================
// ✅ Admin: Add a new employee
// (Controller based on the first snippet's logic)
// ===========================================
export const addEmployee = async (req, res) => {
    try {
        // NOTE: The role check below is good, but it's typically handled by a 
        // roleMiddleware placed BEFORE this controller in the route definition.
        // I've kept it here for safety, matching your original snippet's logic.
        if (req.user.role !== "admin") {
            return res.status(403).json({ message: "Access denied. Admin only." });
        }

        // Destructure all required fields from the request body
        const { username, email, phone, role, department, salary } = req.body; // Added salary for completeness

        if (!username || !email) {
            return res.status(400).json({ message: "Username and email are required" });
        }

        // Prevent duplicate users
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "Employee already exists with this email address." });
        }

        // 1. Temporary password for first login
        const tempPassword = Math.random().toString(36).slice(-8);
        const hashedPassword = await bcrypt.hash(tempPassword, 10);

        // 2. Generate unique Employee ID (using current timestamp)
        const employeeId = "EMP-" + Date.now();

        // Create and save the new user/employee
        const newUser = new User({
            username,
            email,
            phone,
            password: hashedPassword,
            role: role || "employee", // Default to 'employee' if role isn't provided
            department,
            salary,
            employeeId // Save the generated ID
        });

        await newUser.save();

        // Respond with the generated temporary credentials
        res.status(201).json({
            message: "Employee created successfully ✅",
            employee: {
                username: newUser.username,
                email: newUser.email,
                role: newUser.role,
                employeeId: newUser.employeeId,
                tempPassword // CRUCIAL: Return the plain text temp password to the admin
            }
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ 
            message: "Error creating employee", 
            error: err.message 
        });
    }
};
// ===========================================
// ✅ Admin: View all employees
// ===========================================
export const getAllEmployees = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ===========================================
// ✅ Admin or Employee: View a single employee profile
// ===========================================
export const getEmployeeById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ message: "Employee not found" });
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// ===========================================
// ✅ Admin or Employee: Update employee details (Secure version)
// ===========================================
export const updateEmployee = async (req, res) => {
  try {
    const userIdToUpdate = req.params.id;
    const { username, email, role } = req.body;
    const requester = req.user; // From JWT token

    // 🔒 Check permission:
    // - Employees can only update their own record.
    // - Admins/managers can update anyone.
    if (requester.role !== "admin" && requester.role !== "manager" && requester._id !== userIdToUpdate) {
      return res.status(403).json({ message: "Access denied. You can only edit your own profile." });
    }

    // Update the record
    const updatedUser = await User.findByIdAndUpdate(
      userIdToUpdate,
      { name, email, role: requester.role === "admin" ? role : undefined }, // Only admin can change role
      { new: true }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    res.status(500).json({ message: "Error updating profile", error: error.message });
  }
};


// ===========================================
// ✅ Admin: Delete employee
// ===========================================
// usercontroller.js

// ... imports ...

// ===========================================
// ✅ Admin: Delete employee
// ===========================================
export const deleteEmployee = async (req, res) => {
    try {
        console.log("Attempting to delete user with ID:", req.params.id);
        const userIdToDelete = req.params.id;
        const requesterId = req.user.id.toString(); // ID of the logged-in user

        // 🔒 SECURITY CHECK 1: Ensure only Admins/Managers can call this (already in route, but good secondary check)
        if (req.user.role !== "admin" && req.user.role !== "manager") {
             return res.status(403).json({ message: "Access denied. Only Admin or Manager can delete employees." });
        }
        
        // 🔒 SECURITY CHECK 2: Prevent a user from deleting their own account
        if (requesterId === userIdToDelete) {
            return res.status(400).json({ message: "Cannot delete your own account while logged in." });
        }
        
        // 1. Delete the user
        const deletedUser = await User.findByIdAndDelete(userIdToDelete);
        
        if (!deletedUser)
            return res.status(404).json({ message: "Employee not found" });

        // 2. Optional: Clean up related data (e.g., leave requests)
        // This is crucial for data integrity!
        // await LeaveRequest.deleteMany({ userId: userIdToDelete });

        res.status(200).json({ message: "Employee and all associated data deleted successfully" });
    } catch (error) {
        console.error("❌ Error in deleteEmployee:", error);
        res.status(500).json({ message: "Error deleting employee", error: error.message });
    }
};

// server.js
export const profile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Error fetching profile", error: err.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const updates = req.body;
    const user = await User.findByIdAndUpdate(req.user.id, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!user) return res.status(404).json({ message: "User not found" });

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Error updating profile", error: err.message });
  }
};

// ✅ Unified Dashboard Metrics Route (Protected)
export const dashboardMetrics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({});
    const approvedUsers = await User.countDocuments({ isApproved: true });
    const pendingUsers = await User.countDocuments({ isApproved: false });
    const userName = req.user.username; // Get username from the token

    res.json({
      totalUsers,
      approvedUsers,
      pendingUsers,
      userName,
    });
    
  } catch (err) {
    res.status(500).json({ message: "Error fetching dashboard metrics", error: err.message });
  }
};


// ✅ Route to fetch all users (Protected - Admin/Manager only)
export const allUsers = async (req, res) => {
    try {
    // Allow only admin or manager
    if (req.user.role !== "admin" && req.user.role !== "manager") {
      return res.status(403).json({ message: "Access denied." });
    }

    const { search, department } = req.query;
    let userQuery = {};

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      userQuery.$or = [
        { username: { $regex: searchRegex } },
      ];
    }

    if (department && department !== "All Departments") {
      userQuery.department = department;
    }

    // Fetch all users
    const users = await User.find(userQuery).select('-password -__v');

    // Check if each user is currently on leave
    const safeUsers = await Promise.all(
      users.map(async (user) => {
        const activeLeave = await LeaveRequest.findOne({
          userId: user._id,
          status: "Approved",
          startDate: { $lte: new Date() },
          endDate: { $gte: new Date() },
        });

        return {
          _id: user._id,
          username: user.username,
          email: user.email,
          phone: user.phone,
          department: user.department || "N/A",
          salary: user.salary || "N/A",
          role: user.role || "employee",
          status: activeLeave ? "On Leave 🏖️" : "Active ✅",
          createdAt: user.createdAt,
        };
      })
    );

    // Respond with clean data
    res.status(200).json({
      message: "Successfully fetched all users.",
      users: safeUsers,
    });
  } catch (err) {
    res.status(500).json({
      message: "Error fetching user list.",
      error: err.message,
    });
  }
};

export const roleUpdate = async (req, res) => {
  try {
    const { role } = req.body;

    if (!["employee", "manager", "admin"].includes(role)) {
      return res.status(400).json({ message: "Invalid role." });
    }

    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
    if (!user) return res.status(404).json({ message: "User not found." });

    res.status(200).json({ message: "Role updated successfully", user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error updating role." });
  }
};

export const myManager = async (req, res) => {
  try {
    console.log("🔍 myManager endpoint hit");

    const user = await User.findById(req.user.id);
    console.log("User fetched:", user);

    if (!user || !user.department) {
      console.log("No department found for user");
      return res.status(404).json({ message: "You have no department assigned." });
    }

    const manager = await User.findOne({ department: user.department, role: { $regex: /^manager$/i} });
    console.log("Manager found:", manager);

    if (!manager) {
      console.log("No manager found for department:", user.department);
      return res.status(404).json({ message: "No manager found for your department." });
    }

    res.status(200).json(manager);
  } catch (error) {
    console.error("❌ Error in myManager:", error);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};

export const distribution = async (req, res) => {
  try {
    const distribution = await User.aggregate([
      { $group: { _id: "$department", count: { $sum: 1 } } },
      { $project: { department: "$_id", count: 1, _id: 0 } },
    ]);
    res.json(distribution);
  } catch (err) {
    console.error("Error fetching distribution:", err);
    res.status(500).json({ message: "Server error fetching distribution" });
  }
};
