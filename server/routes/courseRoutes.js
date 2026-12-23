import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

import {
  createCourse,
  getCourses,
  getCourseById,
  updateCourse,
  updateCourseStatus,
} from "../controllers/courseController.js";

const router = express.Router();

// Admin only
router.use(authMiddleware, roleMiddleware("admin"));

router.post("/", createCourse);
router.get("/", getCourses);
router.get("/:id", getCourseById);
router.put("/:id", updateCourse);
router.patch("/:id/status", updateCourseStatus);

export default router;