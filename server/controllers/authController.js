
import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";

// ======================================
// ADMIN / STUDENT LOGIN
// ======================================
export const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    // Validate request body
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid email and password are required.",
      });
    }

    // Normalize email only. Never trim or modify password.
    const normalizedEmail = email.trim().toLowerCase();

    // Find user including hidden password field
    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    if (!user) {
      console.log("Login failed: User not found.");
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Check account status
    if (user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive. Contact administrator.",
      });
    }

    // Verify password
    const passwordMatched = await user.comparePassword(password);

    if (!passwordMatched) {
      console.log("Login failed: Password mismatch.");
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Generate JWT
    const token = generateToken(user._id);

    console.log("Login successful:", user.email, user.role);

    return res.status(200).json({
      success: true,
      message: "Login successful!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
      },
    });
  } catch (error) {
    console.error("Login controller error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong during login.",
    });
  }
};

// ======================================
// GET LOGGED-IN USER PROFILE
// ======================================
export const getMe = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    return res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone,
        role: req.user.role,
        status: req.user.status,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch profile.",
    });
  }
};
