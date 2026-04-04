import speakeasy from "speakeasy";
import qrcode from "qrcode";
import User from "../models/userModel.js";
import crypto from "crypto";

// Generate backup codes
const generateBackupCodes = () => {
  const codes = [];
  for (let i = 0; i < 10; i++) {
    codes.push(crypto.randomBytes(4).toString("hex").toUpperCase());
  }
  return codes;
};

// Enable 2FA - Generate secret and QR code
export const enableTwoFactor = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.twoFactorEnabled)
      return res.status(400).json({ message: "2FA already enabled" });

    // Generate secret
    const secret = speakeasy.generateSecret({
      name: `Finance Backend (${user.email})`,
      issuer: "Finance Backend",
      length: 32,
    });

    // Generate QR code
    const qrCodeUrl = await qrcode.toDataURL(secret.otpauth_url);

    // Generate backup codes
    const backupCodes = generateBackupCodes();

    // Store secret temporarily (not enabled until verified)
    user.twoFactorSecret = secret.base32;
    user.backupCodes = backupCodes;
    await user.save();

    res.json({
      message: "2FA setup initiated. Verify with your authenticator app.",
      secret: secret.base32,
      qrCode: qrCodeUrl,
      backupCodes: backupCodes,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Verify 2FA token and enable
export const verifyAndEnableTwoFactor = async (req, res) => {
  try {
    if (!req.body)
      return res
        .status(400)
        .json({
          message:
            "Request body is required. Ensure Content-Type is application/json",
        });

    const { token } = req.body;
    const userId = req.user.id;

    if (!token) return res.status(400).json({ message: "Token required" });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Verify the token
    const verified = speakeasy.totp.verify({
      secret: user.twoFactorSecret,
      encoding: "base32",
      token: token,
      window: 2, // Allow 2 time windows (30 seconds each)
    });

    if (!verified)
      return res.status(400).json({ message: "Invalid or expired token" });

    // Enable 2FA
    user.twoFactorEnabled = true;
    await user.save();

    res.json({
      message: "2FA enabled successfully",
      backupCodes: user.backupCodes,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Verify 2FA token during login
export const verifyTwoFactorToken = async (req, res) => {
  try {
    if (!req.body)
      return res
        .status(400)
        .json({
          message:
            "Request body is required. Ensure Content-Type is application/json",
        });

    const { userId, token } = req.body;

    if (!userId || !token)
      return res.status(400).json({ message: "User ID and token required" });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (!user.twoFactorEnabled)
      return res.status(400).json({ message: "2FA not enabled" });

    // Check if using backup code
    const backupCodeIndex = user.backupCodes.indexOf(token.toUpperCase());
    let verified = backupCodeIndex !== -1;

    // If not a backup code, verify TOTP
    if (!verified) {
      verified = speakeasy.totp.verify({
        secret: user.twoFactorSecret,
        encoding: "base32",
        token: token,
        window: 2,
      });
    } else {
      // Remove used backup code
      user.backupCodes.splice(backupCodeIndex, 1);
      await user.save();
    }

    if (!verified)
      return res.status(401).json({ message: "Invalid 2FA token" });

    // 2FA verified - generate JWT token to complete login
    const jwt = await import("jsonwebtoken");
    const loginToken = jwt.default.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
    );

    user.lastLogin = new Date();
    user.loginAttempts = 0;
    user.lockedUntil = null;
    await user.save();

    res.json({
      message: "2FA verified successfully",
      token: loginToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Disable 2FA
export const disableTwoFactor = async (req, res) => {
  try {
    if (!req.body)
      return res
        .status(400)
        .json({
          message:
            "Request body is required. Ensure Content-Type is application/json",
        });

    const { password } = req.body;
    const userId = req.user.id;

    if (!password)
      return res.status(400).json({ message: "Password required" });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Verify password
    const bcrypt = await import("bcryptjs");
    const isMatch = await bcrypt.default.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid password" });

    // Disable 2FA
    user.twoFactorEnabled = false;
    user.twoFactorSecret = null;
    user.backupCodes = [];
    await user.save();

    res.json({ message: "2FA disabled successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get 2FA status
export const getTwoFactorStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({
      twoFactorEnabled: user.twoFactorEnabled,
      backupCodesRemaining: user.backupCodes ? user.backupCodes.length : 0,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
