import express from "express";
import {
  getEmployeeDashboard,
  addEmployee,
  getAllEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
  roleUpdate,
  // profile,
  // updateProfile,
} from "../controllers/userController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import { allUsers } from "../controllers/userController.js";
import User from "../models/User.js";
import { myManager } from "../controllers/userController.js";


const router = express.Router();

// ============================
// 👨‍💼 Admin Routes
// ============================
router.get("/my-manager", authMiddleware, myManager);

router.post("/add-employee", authMiddleware, roleMiddleware(["admin"]), addEmployee);
router.delete("/:id", authMiddleware, roleMiddleware(["admin"]), deleteEmployee);
router.get("/manage-users", authMiddleware, roleMiddleware(['admin', 'manager']), allUsers);

// ============================
// 👨‍🔧 Shared Routes (Admin or Employee)
// ============================
router.get("/dashboard", authMiddleware, getEmployeeDashboard);
router.get("/:id", authMiddleware, getEmployeeById);
router.put("/:id", authMiddleware, updateEmployee);

// router.get("/profile", authMiddleware, profile);
// router.put("/profile", authMiddleware, updateProfile);

// Get unique departments
router.get("/departments", async (req, res) => {
  try {
    const departments = await User.distinct("department");
    res.status(200).json({ departments });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching departments" });
  }
});

router.put("/:id/role", authMiddleware, roleMiddleware(["admin"]), roleUpdate);

export default router;