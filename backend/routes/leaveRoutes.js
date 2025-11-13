import express from "express";
import {
  createLeaveRequest,
  getMyLeaveRequests,
  getAllLeaveRequests,
  updateLeaveStatus,
} from "../controllers/leaveController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

// Employee routes
router.post("/request", authMiddleware, createLeaveRequest);
// router.get("/all", authMiddleware, getMyLeaveRequests);
router.get("/my-requests", authMiddleware, getMyLeaveRequests)


// Admin routes
router.get("/all", authMiddleware, roleMiddleware(["admin", "manager"]), getAllLeaveRequests);
router.patch("/update-status/:id", authMiddleware, roleMiddleware(["admin", "manager"]), updateLeaveStatus);

export default router;
