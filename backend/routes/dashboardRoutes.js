// backend/routes/dashboardRoutes.js

import express from "express";
import { getEmployeeDashboard } from "../controllers/userController.js"; // or dashboardController.js
import authMiddleware from "../middleware/authMiddleware.js";
import { dashboardMetrics, distribution } from "../controllers/userController.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

// This route will handle the GET request for the employee dashboard.
// When mounted under /api/employee (see Step 3), the path becomes /api/employee/dashboard
router.get("/dashboard", authMiddleware, getEmployeeDashboard);
// router.get("/employee/dashboard", authMiddleware, getEmployeeDashboard);

// You can add more specific routes here later if needed
// router.get("/admin/metrics", authMiddleware, roleMiddleware(['admin']), getAdminMetrics);

router.get("/metrics", authMiddleware, roleMiddleware(['admin']), dashboardMetrics);
router.get("/employee-distribution", authMiddleware, distribution);

export default router;