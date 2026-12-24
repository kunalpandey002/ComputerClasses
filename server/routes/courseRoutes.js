
import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

import {
  createCourse,
  getCourses,
  getCourseById,
  updateCourse,
  updateCourseStatus,
  getPublicCourses,
} from "../controllers/courseController.js";

const router = express.Router();

// Public route - no login required
router.get("/public", getPublicCourses);

// Admin only routes
router.use(authMiddleware, roleMiddleware("admin"));

router.post("/", createCourse);
router.get("/", getCourses);
router.get("/:id", getCourseById);
router.put("/:id", updateCourse);
router.patch("/:id/status", updateCourseStatus);

export default router;
