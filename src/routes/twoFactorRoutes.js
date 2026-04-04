import express from "express";
import {
  enableTwoFactor,
  verifyAndEnableTwoFactor,
  verifyTwoFactorToken,
  disableTwoFactor,
  getTwoFactorStatus,
} from "../controllers/twoFactorController.js";
import { protect } from "../middlewares/authMiddleware.js";
import {
  validateTwoFactorToken,
  validateDisableTwoFactor,
  validateTwoFactorLogin,
} from "../utils/validators.js";

const router = express.Router();

// Get 2FA status (protected)
router.get("/status", protect, getTwoFactorStatus);

// Enable 2FA - Generate secret and QR code
router.post("/enable", protect, enableTwoFactor);

// Verify 2FA token and enable it
router.post(
  "/verify-enable",
  protect,
  validateTwoFactorToken,
  verifyAndEnableTwoFactor,
);

// Verify 2FA token during login (no auth required, uses userId)
router.post("/verify-login", validateTwoFactorLogin, verifyTwoFactorToken);

// Disable 2FA
router.post("/disable", protect, validateDisableTwoFactor, disableTwoFactor);

export default router;
