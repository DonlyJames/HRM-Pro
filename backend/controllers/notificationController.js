import Notification from "../models/notification.js";
import User from "../models/User.js"; // Assuming you have a User model
import mongoose from "mongoose";

// Create a new notification
export const createNotification = async (req, res) => {
  try {
    const { userId, message } = req.body;
    const senderId = req.user.id;

    if (!userId || !message) {
      return res.status(400).json({ message: "userId and message are required" });
    }

    const notification = await Notification.create({ userId, message, sender: senderId });
    res.status(201).json(notification);
  } catch (error) {
    console.error("Error creating notification:", error);
    res.status(500).json({ message: "Server error while creating notification" });
  }
};

// Fetch all notifications for a specific user
export const getUserNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const limit = parseInt(req.query.limit) || 20;

    const notifications = await Notification.find({ userId }).populate('sender', 'username').sort({ createdAt: -1 }).limit(limit);
    res.json(notifications);
  } catch (error) {
    console.error("Error fetching notifications:", error);
    res.status(500).json({ message: "Server error while fetching notifications" });
  }
};

// Mark a notification as read
export const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findByIdAndUpdate(
      id,
      { isRead: true },
      { new: true }
    );

    // Check if the notification was found
    if (!notification) {
        return res.status(404).json({ message: "Notification not found" });
    }
    
    res.json(notification);
  } catch (error) {
    console.error("Error marking notification as read:", error);
    res.status(500).json({ message: "Server error while marking as read" });
  }
};

export const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const updateResult = await Notification.updateMany(
      { userId, isRead: false }, // Only update unread notifications for the current user
      { $set: { isRead: true } }
    );

    res.json({ 
      message: "All notifications marked as read",
      modifiedCount: updateResult.modifiedCount
    });
  } catch (error) {
    console.error("Error marking all notifications as read:", error);
    res.status(500).json({ message: "Server error while marking all as read" });
  }
};

// 🚨 NEW FUNCTION 2: Get the total count of unread notifications
export const getUnreadCount = async (req, res) => {
    try {
        const userId = req.user.id;

        const count = await Notification.countDocuments({
            userId,
            isRead: false
        });

        res.json({ count });
    } catch (error) {
        console.error("Error fetching unread count:", error);
        res.status(500).json({ message: "Server error while fetching unread count" });
    }
};



// ... existing imports ...
// import Notification from "../models/notification.js";
// import User from "../models/User.js"; // Assuming you have a User model
// import mongoose from "mongoose";

// ... existing controller functions (createNotification, getUserNotifications, markAsRead) ...

// Send a broadcast message to a group of users
export const sendBroadcastNotification = async (req, res) => {
    try {
        const { message, targetRole, department } = req.body;
        const senderId = req.user.id; // User making the request (Admin/Manager)

        if (!message || !targetRole) {
            return res.status(400).json({ message: "message and targetRole are required" });
        }

        let query = {};
        
        // 1. Determine the target users based on targetType
        switch (targetRole) {
            case 'all_employees':
                // Assuming "employee" role exists
                query = { role: { $in: ['employee', 'manager', 'admin'] } }; 
                break;
            case 'all_managers':
                query = { role: 'manager' }; // Assuming 'manager' role exists
                break;
            case 'department_employees':
                if (!department) return res.status(400).json({ message: "Department is required for department_employees targetType" });
                query = { department: department }; // Assuming 'department' field exists on User model
                break;
            case 'all_users':
                query = {}; // All users
                break;
            default:
                return res.status(400).json({ message: "Invalid targetType" });
        }

        // 2. Fetch the list of user IDs to notify
        const targetUsers = await User.find(query, '_id');

        // 3. Separate the sender from the main recipient list
        // This ensures the sender does NOT receive the standard broadcast message.
        const recipients = targetUsers.filter(user => 
            user._id.toString() !== senderId.toString()
        );

        // 4. Create individual notifications for each non-sender recipient
        const broadcastMessage = `[Broadcast] ${message}`;
        
        const recipientNotificationPromises = recipients.map(user => 
            Notification.create({ 
                userId: user._id, 
                message: broadcastMessage, 
                sender: senderId,
                // You might want to add a 'sender' field to the Notification model 
                // to distinguish the source, though not strictly required by your prompt.
            })
        );
        
        // 5. Create a separate *confirmation* notification for the sender
        const senderConfirmationMessage = `✅ You successfully sent a broadcast: "${message.substring(0, 50)}..."`;

        const senderNotificationPromise = Notification.create({
            userId: senderId,
            message: senderConfirmationMessage,
            sender: senderId,
            link: '/notifications' // Optional: Link back to the notifications page
        });
        
        // 6. Execute all notification creation promises
        await Promise.all([...recipientNotificationPromises, senderNotificationPromise]);

        res.status(201).json({ message: `Broadcast sent successfully to ${recipients.length} users and you (the sender).` });
    } catch (error) {
        console.error("Error sending broadcast notification:", error);
        res.status(500).json({ message: "Server error while sending broadcast" });
    }
};