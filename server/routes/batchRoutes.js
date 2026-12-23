
import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

import {
  createBatch,
  getBatches,
  getBatchById,
  updateBatch,
  updateBatchStatus,
} from "../controllers/batchController.js";

const router = express.Router();

router.use(authMiddleware, roleMiddleware("admin"));

router.post("/", createBatch);
router.get("/", getBatches);
router.get("/:id", getBatchById);
router.put("/:id", updateBatch);
router.patch("/:id/status", updateBatchStatus);

export default router;
