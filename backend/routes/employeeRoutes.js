import express from "express";
import { getEmployeeDashboard } from "../controllers/userController.js";
import { profile } from "../controllers/userController.js";
import { updateProfile } from "../controllers/userController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Employee dashboard route
router.get("/dashboard", authMiddleware, getEmployeeDashboard);
router.get("/test", (req, res) => res.send( "Employee route working!" ));
router.get("/profile", authMiddleware, profile);
router.put("/profile", authMiddleware, updateProfile); // 👈 add this line



export default router;
