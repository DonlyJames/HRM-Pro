import express from "express";
import {
  createNotification,
  getUserNotifications,
  markAsRead,
  markAllAsRead,
  getUnreadCount
} from "../controllers/notificationController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { sendBroadcastNotification } from "../controllers/notificationController.js";

const router = express.Router();

// Create notification (e.g. when leave is approved)
router.post("/", authMiddleware, createNotification);

// Get notifications for a specific user
router.get("/", authMiddleware, getUserNotifications);

// Mark as read
router.patch("/:id/read", authMiddleware, markAsRead);

router.patch("/mark-all-read", authMiddleware, markAllAsRead);

router.get("/unread-count", authMiddleware, getUnreadCount)

router.post("/broadcast", authMiddleware, sendBroadcastNotification);

export default router;
