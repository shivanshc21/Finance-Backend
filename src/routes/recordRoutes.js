import express from "express";
import {
  createRecord,
  getRecords,
  updateRecord,
  deleteRecord,
} from "../controllers/recordController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { authorize } from "../middlewares/roleMiddleware.js";
import {
  validateCreateRecord,
  validateUpdateRecord,
} from "../utils/validators.js";

const router = express.Router();

router.post(
  "/",
  protect,
  authorize("admin"),
  validateCreateRecord,
  createRecord,
);
router.get("/", protect, authorize("admin", "analyst"), getRecords);
router.put(
  "/:id",
  protect,
  authorize("admin"),
  validateUpdateRecord,
  updateRecord,
);
router.delete("/:id", protect, authorize("admin"), deleteRecord);

export default router;
