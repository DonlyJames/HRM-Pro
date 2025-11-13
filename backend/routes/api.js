import express from "express";
import authRoutes from "./authRoutes.js";
import userRoutes from "./userRoutes.js";
import leaveRoutes from "./leaveRoutes.js";
import employeeRoutes from "./employeeRoutes.js";
import dashboardRoutes from "./dashboardRoutes.js";
import notificationRoutes from "./notificationRoutes.js";


const router = express.Router();

// Mount all route modules
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/leave", leaveRoutes);
router.use("/employee", employeeRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/notifications", notificationRoutes);

export default router;

