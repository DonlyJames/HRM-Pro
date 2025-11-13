import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    // Make it optional if some notifications (like system-generated ones) don't have a direct sender
    required: false,
  },
  message: {
    type: String,
    required: true
  },
  isRead: {
    type: Boolean,
    default: false
  },
  link: { // 🆕 optional link to navigate
    type: String,
    required: false,
  },
  department: { // 🆕 optional filter target
    type: String,
  },
  roleTarget: { // 🆕 admin→manager or manager→employee, etc.
    type: String,
    enum: ["all", "manager", "employee", null],
    default: null,
  },
}, { timestamps: true });

const Notification = mongoose.model("Notification", notificationSchema);

export default Notification;
