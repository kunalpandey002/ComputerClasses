
import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

import {
  submitPublicAdmission,
  createAdminAdmission,
  getAdmissions,
  getAdmissionById,
  approveAdmission,
  rejectAdmission,
} from "../controllers/admissionController.js";

const router = express.Router();

// Public application — no login required
router.post("/public", submitPublicAdmission);

// All routes below require Admin login
router.use(authMiddleware, roleMiddleware("admin"));

router.post("/", createAdminAdmission);
router.get("/", getAdmissions);
router.get("/:id", getAdmissionById);
router.patch("/:id/approve", approveAdmission);
router.patch("/:id/reject", rejectAdmission);

export default router;
