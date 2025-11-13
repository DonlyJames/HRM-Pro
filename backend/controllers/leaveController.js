import LeaveRequest from "../models/LeaveRequest.js";
import Notification from "../models/notification.js";
import User from "../models/User.js"; // You'll need access to the User model
// ===========================================
// ✅ Employee: Submit a new leave request (Corrected)
// ===========================================
export const createLeaveRequest = async (req, res) => {
    try {
        // 1. Destructure and validate required fields, including leaveType
        const { leaveType, startDate, endDate, reason } = req.body;
        const { id: employeeId, username } = req.user; // Rename 'id' to clarity

        if (!leaveType || !startDate || !endDate || !reason) {
            return res.status(400).json({ 
                message: "All fields are required (Leave Type, Start Date, End Date, Reason)." 
            });
        }

        // 2. Basic date validation
        const start = new Date(startDate);
        const end = new Date(endDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Normalize 'today' to midnight for comparison

        if (start < today) {
            return res.status(400).json({ message: "Start date cannot be in the past." });
        }
        
        if (start > end) {
            return res.status(400).json({ message: "Start date must be before or equal to the end date." });
        }

        // --- Critical Missing Step (Placeholder): Leave Balance & Day Calculation ---
        /* * NOTE: In a complete system, you would insert logic here to:
         * 1. Calculate the number of working days requested.
         * 2. Fetch the employee's available leave balance.
         * 3. Check if the balance is sufficient.
         * 4. If insufficient, return res.status(400).json({ message: "Insufficient leave balance." });
        */
        
        // 3. Create the Leave Request
        const leave = await LeaveRequest.create({
            userId: employeeId, // Use a single, consistent field for the employee ID
            username: username,
            leaveType,
            startDate,
            endDate,
            reason,
            // status field should default to "Pending" in your Mongoose Schema
        });

        // 4. ✅ CRITICAL STEP: Notify the Admin
        const adminUser = await User.findOne({ role: 'admin' });
        if (adminUser) {
            await Notification.create({
                userId: adminUser._id, // Notify the Admin
                message: `New Leave Request from ${username} (${leaveType}) for ${start.toDateString()} to ${end.toDateString()}.`,
                link: '/admin/leave-management'
            });
        }

        res.status(201).json({
            message: "Leave request submitted successfully. Awaiting approval.",
            leave,
        });

    } catch (error) {
        console.error("Error creating leave request:", error);
        res.status(500).json({ 
            message: "An internal server error occurred while processing the request.",
            details: error.message 
        });
    }
};



// ===========================================
// ✅ Employee: View all their own leave requests
// ===========================================

export const getMyLeaveRequests = async (req, res) => {
  try {
    // ✅ Get user ID from the decoded token
    const userId = req.user.id; // 'id' because in your generateToken you used { id: userId }

    // ✅ Find all leave requests belonging to this user
    const myRequests = await LeaveRequest.find({ userId: req.user.id }).sort({ createdAt: -1 });

    // ✅ Respond with data
    res.status(200).json({ requests: myRequests });
  } catch (err) {
    res.status(500).json({
      message: "Error fetching user leave requests",
      error: err.message,
    });
  }
};

// ===========================================
// ✅ Admin/Manager: View all leave requests
// ===========================================

export const getAllLeaveRequests = async (req, res) => {
    try {
        if (req.user.role !== "admin" && req.user.role !== "manager") {
            return res.status(403).json({ 
                message: "Access denied. Only Admin or Manager can view all leave requests." 
            });
        }
        
        // 1. Fetch all leave requests
        const leaves = await LeaveRequest.find()
            .populate("userId", "username department") // NOTE: Frontend uses 'userId' in table
            .populate("processedBy", "name email")
            .sort({ createdAt: -1 });

        // 2. Calculate the statistics required by the frontend
        const totalRequests = leaves.length;
        const approvedCount = leaves.filter(req => req.status === "Approved").length;
        const rejectedCount = leaves.filter(req => req.status === "Rejected").length;
        const pendingCount = leaves.filter(req => req.status === "Pending").length;

        // 3. FIX: Return the data in the object format the frontend expects
        res.status(200).json({
            message: "Successfully fetched all leave requests and stats.",
            requests: leaves, // Renamed 'leaves' to 'requests' to match frontend
            totalRequests: totalRequests,
            approvedCount: approvedCount,
            rejectedCount: rejectedCount,
            pendingCount: pendingCount,
        });
        
    } catch (error) {
        res.status(500).json({ 
            message: "Error fetching all leave requests.", 
            error: error.message 
        });
    }
};


// ===========================================
// ✅ Admin/Manager: Approve or Reject a request
// ===========================================
export const updateLeaveStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'approved' or 'rejected'

    const leave = await LeaveRequest.findById(id);
    if (!leave) return res.status(404).json({ message: "Leave not found" });

    leave.status = status;
    leave.processedBy = req.user.id;
    await leave.save();

    // ✅ CRITICAL STEP: Notify the employee whose leave was processed
    const employeeId = leave.userId; // ID of the original requester
    const message = `Your leave request (${leave.leaveType}) was ${status}.`;
    const requestLink = '/leave/my-requests/${leave._id}';

    await Notification.create({
        userId: employeeId,
        message: message,
        link: requestLink,
    });

    res.status(200).json({ message: `Leave ${status} successfully`, leave });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
