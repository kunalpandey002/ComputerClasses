
import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

import {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  updateStudentStatus,
} from "../controllers/studentController.js";

const router = express.Router();

// All student management routes require Admin login
router.use(authMiddleware, roleMiddleware("admin"));

router.post("/", createStudent);
router.get("/", getStudents);
router.get("/:id", getStudentById);
router.put("/:id", updateStudent);
router.patch("/:id/status", updateStudentStatus);

export default router;
