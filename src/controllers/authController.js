import User from "../models/userModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashed,
      role,
    });

    res.status(201).json({
      message: "User registered successfully",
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

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    // Check account lock
    if (user.lockedUntil && new Date() < new Date(user.lockedUntil)) {
      return res
        .status(429)
        .json({ message: "Account locked. Try again later." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      // Increment failed login attempts
      user.loginAttempts = (user.loginAttempts || 0) + 1;
      if (user.loginAttempts >= 5) {
        user.lockedUntil = new Date(Date.now() + 15 * 60 * 1000); // Lock for 15 minutes
      }
      await user.save();
      return res.status(400).json({ message: "Wrong password" });
    }

    // Reset failed login attempts on successful password match
    user.loginAttempts = 0;
    user.lockedUntil = null;

    // If 2FA is enabled, return temporary token
    if (user.twoFactorEnabled) {
      const tempToken = jwt.sign(
        { id: user._id, temp: true },
        process.env.JWT_SECRET,
        { expiresIn: "5m" },
      );

      await user.save();
      return res.json({
        message: "2FA required",
        tempToken: tempToken,
        userId: user._id,
        requiresTwoFactor: true,
      });
    }

    // If 2FA not enabled, complete login
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
    );

    user.lastLogin = new Date();
    await user.save();

    res.json({
      token: token,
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
