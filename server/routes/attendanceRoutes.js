
import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

import {
  getBatchAttendance,
  saveBatchAttendance,
  getMyAttendance,
} from "../controllers/attendanceController.js";

const router = express.Router();

// All attendance routes require login
router.use(authMiddleware);

// Student: own attendance only
router.get(
  "/my",
  roleMiddleware("student"),
  getMyAttendance
);

// Admin: batch attendance management
router.get(
  "/",
  roleMiddleware("admin"),
  getBatchAttendance
);

router.post(
  "/",
  roleMiddleware("admin"),
  saveBatchAttendance
);

export default router;
