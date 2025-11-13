// const express = require("express");
// const cors = require("cors");
// const bcrypt = require("bcryptjs");
// const jwt = require("jsonwebtoken");
// const mongoose = require("mongoose");
// const User = require("./models/User"); // Ensure this model exists
// const LeaveRequest = require("./models/LeaveRequest"); // <-- ADD THIS


// const app = express();
// const PORT = 5000;
// const SECRET_KEY = "mysecretkey"; // In production, use a secure .env file

// // Custom CORS Configuration
// const corsOptions = {
//     // 1. Set the origin of your client application (e.g., React on port 3000)
//     // You can also use true to allow all origins during development, but it's less secure.
//     origin: 'http://localhost:5173', // <-- IMPORTANT: Change this to your React app's URL/PORT

//     // 2. Allow credentials (cookies/auth headers)
//     credentials: true,

//     // 3. Allow all common HTTP methods
//     methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',

//     // 4. Explicitly allow Authorization and Content-Type headers
//     allowedHeaders: ['Content-Type', 'Authorization'],
// };

// // Middleware
// app.use(cors(corsOptions));
// app.use(express.json());

// // Connect to MongoDB
// mongoose.connect("mongodb://127.0.0.1:27017/auth_demo")
//   .then(() => console.log("✅ Connected to MongoDB"))
//   .catch(err => console.error("❌ MongoDB connection error:", err));


// // Middleware to protect routes
// const auth = (req, res, next) => {
//   const authHeader = req.headers["authorization"];
//   if (!authHeader) return res.status(401).json({ message: "No token provided" });

//   const token = authHeader.split(" ")[1];
//   jwt.verify(token, SECRET_KEY, (err, decoded) => {
//     if (err) return res.status(403).json({ message: "Invalid token" });

//     req.user = decoded;
//     next();
//   });
// };

// // API Routes

// // ✅ Register
// app.post("/api/register", async (req, res) => {
//   try {
//     const { username, password } = req.body;

//     if (!username || !password) {
//       return res.status(400).json({ message: "All fields are required" });
//     }

//     const existingUser = await User.findOne({ username });
//     if (existingUser) {
//       return res.status(400).json({ message: "User already exists" });
//     }

//     const hashedPassword = await bcrypt.hash(password, 8);

//     const newUser = new User({ username, password: hashedPassword });
//     await newUser.save();

//     res.json({ message: "User registered successfully ✅" });
//   } catch (err) {
//     res.status(500).json({ message: "Error registering user", error: err.message });
//   }
// });

// // ✅ Login
// app.post("/api/login", async (req, res) => {
//   try {
//     const { username, password } = req.body;

//     const user = await User.findOne({ username });
//     if (!user) return res.status(400).json({ message: "User not found" });

//     const isPasswordValid = await bcrypt.compare(password, user.password);
//     if (!isPasswordValid) {
//       return res.status(400).json({ message: "Invalid password" });
//     }

//     const token = jwt.sign({ username: user.username, role: user.role, _id: user._id }, SECRET_KEY, { expiresIn: "1h" });
//     res.json({ message: "Login successful ✅", token, role: user.role });
//   } catch (err) {
//     res.status(500).json({ message: "Error logging in", error: err.message });
//   }
// });

// // ✅ Unified Dashboard Metrics Route (Protected)
// app.get("/api/dashboard/metrics", auth, async (req, res) => {
//   try {
//     const totalUsers = await User.countDocuments({});
//     const approvedUsers = await User.countDocuments({ isApproved: true });
//     const pendingUsers = await User.countDocuments({ isApproved: false });
//     const userName = req.user.username; // Get username from the token

//     res.json({
//       totalUsers,
//       approvedUsers,
//       pendingUsers,
//       userName,
//     });
//   } catch (err) {
//     res.status(500).json({ message: "Error fetching dashboard metrics", error: err.message });
//   }
// });

// // ✅ Protected User Details Route (Example)
// app.get("/api/dashboard", auth, (req, res) => {
//   res.json({ message: `Welcome to the dashboard, ${req.user.username}!` });
// });

// // ✅ Route to fetch all users (Protected - Admin/Manager only)
// app.get("/api/users/all", auth, async (req, res) => {
//   try {
//     // Allow only admin or manager
//     if (req.user.role !== "admin" && req.user.role !== "manager") {
//       return res.status(403).json({ message: "Access denied." });
//     }

//     // Fetch all users
//     const users = await User.find({});

//     // Check if each user is currently on leave
//     const safeUsers = await Promise.all(
//       users.map(async (user) => {
//         const activeLeave = await LeaveRequest.findOne({
//           userId: user._id,
//           status: "Approved",
//           startDate: { $lte: new Date() },
//           endDate: { $gte: new Date() },
//         });

//         return {
//           _id: user._id,
//           username: user.username,
//           email: user.email,
//           phone: user.phone,
//           department: user.department || "N/A",
//           salary: user.salary || "N/A",
//           role: user.role || "employee",
//           status: activeLeave ? "On Leave 🏖️" : "Active ✅",
//           createdAt: user.createdAt,
//         };
//       })
//     );

//     // Respond with clean data
//     res.status(200).json({
//       message: "Successfully fetched all users.",
//       users: safeUsers,
//     });
//   } catch (err) {
//     res.status(500).json({
//       message: "Error fetching user list.",
//       error: err.message,
//     });
//   }
// });


// // Add this route to your Express server file (app.js or server.js)

// // ✅ Employee Dashboard Route (Protected)
// app.get("/api/employee/dashboard", auth, async (req, res) => {
//   try {
//     // 1. Get the current user's data from the database
//     // req.user.username comes from the JWT payload
//     const user = await User.findOne({ username: req.user.username }).select('+leaveBalance +upcomingLeave +pendingTasks'); 

//     if (!user) {
//         return res.status(404).json({ message: "User profile not found." });
//     }

//     // 2. Simulate/Retrieve personalized metrics (replace with actual database logic)
//     // NOTE: You would typically get this data from separate tables (Leave, Tasks, etc.)
//     const personalizedData = {
//         userName: user.username,
//         // --- Replace these placeholders with actual DB queries ---
//         leaveBalance: 15, // Example: Get from Leave table where user=req.user.id
//         upcomingLeave: '2025-12-25T00:00:00.000Z', // Example: Get next approved leave date
//         pendingTasks: 3, // Example: Get count from Tasks table where assignee=req.user.id AND status=pending
//         // --------------------------------------------------------
//     };

//     res.json(personalizedData);
//   } catch (err) {
//     res.status(500).json({ message: "Error fetching employee dashboard data", error: err.message });
//   }
// });

// // DELETE employee (admin only)
// app.delete("/api/admin/delete-employee/:id", auth, async (req, res) => {
//   try {
//     if (req.user.role !== "admin") {
//       return res.status(403).json({ message: "Access denied." });
//     }

//     const employee = await User.findByIdAndDelete(req.params.id);
//     if (!employee) {
//       return res.status(404).json({ message: "Employee not found." });
//     }

//     res.status(200).json({ message: "Employee deleted successfully." });
//   } catch (err) {
//     res.status(500).json({ message: "Error deleting employee.", error: err.message });
//   }
// });


// // server.js (add these after your existing routes)

// // ===================================================
// // ✅ Route to create a new leave request (Employee)
// // ===================================================
// app.post("/api/leave/request", auth, async (req, res) => {
//     try {
//         const { startDate, endDate, reason } = req.body;
//         const { username, _id } = req.user; // Get user info from the token payload

//         if (!startDate || !endDate || !reason) {
//             return res.status(400).json({ message: "All fields are required (Start Date, End Date, Reason)" });
//         }

//         // Basic date validation
//         if (new Date(startDate) >= new Date(endDate)) {
//             return res.status(400).json({ message: "Start date must be before end date." });
//         }

//         const newRequest = new LeaveRequest({
//             userId: _id, // Assuming your JWT payload includes the user's MongoDB ID
//             username: username,
//             startDate: new Date(startDate),
//             endDate: new Date(endDate),
//             reason: reason,
//             status: 'Pending',
//         });

//         await newRequest.save();

//         res.status(201).json({ message: "Leave request submitted successfully! Status: Pending.", request: newRequest });
//     } catch (err) {
//         console.error(err);
//         res.status(500).json({ message: "Error submitting leave request", error: err.message });
//     }
// });

// // ===================================================
// // ✅ Route to view all of *my* leave requests (Employee)
// // ===================================================
// app.get("/api/leave/my-requests", auth, async (req, res) => {
//     try {
//         // Get user's ID from the token payload
//         const userId = req.user._id; // Ensure your JWT payload has the user ID
//         const myRequests = await LeaveRequest.find({ userId: userId }).sort({ createdAt: -1 });

//         res.status(200).json({ requests: myRequests });
//     } catch (err) {
//         res.status(500).json({ message: "Error fetching user leave requests", error: err.message });
//     }
// });

// // ===================================================
// // ✅ UPDATED: Route to fetch ALL leave requests + stats
// // Endpoint: /api/leave/all
// // ===================================================
// app.get("/api/leave/all", auth, async (req, res) => {
//   try {
//     // Role check
//     if (req.user.role !== "admin" && req.user.role !== "manager") {
//       return res.status(403).json({ message: "Access denied. Admin/Manager role required." });
//     }

//     // Fetch all requests and counts in parallel
//     const [allRequests, totalRequests, approvedCount, rejectedCount, pendingCount] = await Promise.all([
//       LeaveRequest.find({})
//         .populate("userId", "username department")
//         .sort({ createdAt: -1 }), // show latest first
//       LeaveRequest.countDocuments({}),
//       LeaveRequest.countDocuments({ status: "Approved" }),
//       LeaveRequest.countDocuments({ status: "Rejected" }),
//       LeaveRequest.countDocuments({ status: "Pending" }),
//     ]);

//     res.status(200).json({
//       requests: allRequests,
//       totalRequests,
//       approvedCount,
//       rejectedCount,
//       pendingCount,
//     });
//   } catch (err) {
//     console.error("Error fetching leave stats and requests:", err);
//     res.status(500).json({
//       message: "Error fetching leave stats and requests",
//       error: err.message,
//     });
//   }
// });



// // REMOVED: /api/leave/all, /api/leave/approved/count, /api/leave/rejected/count
// // They are now obsolete and replaced by /api/leave/stats-and-pending

// // server.js (Add this route after your existing leave routes)

// // ===================================================
// // ✅ Route to update leave request status (Admin/Manager)
// // ===================================================
// app.patch("/api/leave/update-status/:requestId", auth, async (req, res) => {
//     try {
//         const { requestId } = req.params;
//         const { status } = req.body; // 'Approved' or 'Rejected'

//         // 1. SECURITY CHECK: Ensure only authorized roles can access this
//         if (req.user.role !== 'admin' && req.user.role !== 'manager') {
//             return res.status(403).json({ message: "Access denied. Only Admins or Managers can update requests." });
//         }

//         // 2. Input Validation
//         if (!['Approved', 'Rejected'].includes(status)) {
//             return res.status(400).json({ message: "Invalid status provided. Must be 'Approved' or 'Rejected'." });
//         }
        
//         // 3. Find and Update the Request
//         const updatedRequest = await LeaveRequest.findByIdAndUpdate(
//             requestId,
//             {
//                 status: status,
//                 processedBy: req.user.username, // Record who processed it
//                 processedAt: new Date(),
//             },
//             { new: true, runValidators: true } // Return the updated document
//         );

//         if (!updatedRequest) {
//             return res.status(404).json({ message: "Leave request not found." });
//         }

//         // 4. Success Response
//         res.status(200).json({ 
//             message: `Leave request for ${updatedRequest.username} has been ${status}.`,
//             request: updatedRequest 
//         });
//     } catch (err) {
//         console.error("Error updating leave request status:", err);
//         res.status(500).json({ message: "Error updating leave request status", error: err.message });
//     }
// });

// // server.js
// app.get("/api/profile", auth, async (req, res) => {
//   try {
//     const user = await User.findById(req.user._id).select("-password");
//     if (!user) return res.status(404).json({ message: "User not found" });
//     res.json(user);
//   } catch (err) {
//     res.status(500).json({ message: "Error fetching profile", error: err.message });
//   }
// });

// app.put("/api/profile", auth, async (req, res) => {
//   try {
//     const updates = req.body; // { name, email, phone, address }
//     const user = await User.findByIdAndUpdate(
//       req.user._id,
//       updates,
//       { new: true, runValidators: true }
//     ).select("-password");

//     if (!user) return res.status(404).json({ message: "User not found" });

//     res.json(user);
//   } catch (err) {
//     res.status(500).json({ message: "Error updating profile", error: err.message });
//   }
// });

// // ===================================================
// // ✅ Route: Admin adds a new employee
// // ===================================================
// app.post("/api/admin/add-employee", auth, async (req, res) => {
//   try {
//     // Only admins should be allowed
//     if (req.user.role !== "admin") {
//       return res.status(403).json({ message: "Access denied. Admin only." });
//     }

//     const { username, email, phone, role, department } = req.body;

//     if (!username || !email) {
//       return res.status(400).json({ message: "Username and email are required" });
//     }

//     // Temporary password for first login
//     const tempPassword = Math.random().toString(36).slice(-8);
//     const hashedPassword = await bcrypt.hash(tempPassword, 10);

//     // Generate unique Employee ID
//     const employeeId = "EMP-" + Date.now();

//     const newUser = new User({
//       username,
//       email,
//       phone,
//       password: hashedPassword,
//       role,
//       department,
//       employeeId
//     });

//     await newUser.save();

//     res.status(201).json({
//       message: "Employee created successfully ✅",
//       employee: {
//         username: newUser.username,
//         email: newUser.email,
//         role: newUser.role,
//         employeeId: newUser.employeeId,
//         tempPassword // give this to admin to share with employee
//       }
//     });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Error creating employee", error: err.message });
//   }
// });




// app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));





















































import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import apiRoutes from "./routes/api.js";
import userRoutes from "./routes/userRoutes.js"

dotenv.config();
const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Base API routes
app.use("/api", apiRoutes);

// Error handler (optional centralized)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Server Error", error: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
