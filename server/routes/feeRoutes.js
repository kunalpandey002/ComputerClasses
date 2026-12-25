
import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

import {
  getFees,
  getFeeSummary,
  createFee,
  getFeeById,
  addPayment,
  getMyFees,
} from "../controllers/feeController.js";

const router = express.Router();

router.use(authMiddleware);

// Student routes
router.get("/my", roleMiddleware("student"), getMyFees);

// Admin routes
router.get("/summary", roleMiddleware("admin"), getFeeSummary);
router.get("/", roleMiddleware("admin"), getFees);
router.post("/", roleMiddleware("admin"), createFee);
router.get("/:id", roleMiddleware("admin"), getFeeById);
router.post("/:id/payments", roleMiddleware("admin"), addPayment);

export default router;
