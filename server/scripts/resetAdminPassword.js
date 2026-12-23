
import "dotenv/config";
import mongoose from "mongoose";

import connectDB from "../config/db.js";
import User from "../models/User.js";

const resetAdminPassword = async () => {
  try {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const newPassword = process.env.ADMIN_PASSWORD;

    if (!email || !newPassword) {
      throw new Error("ADMIN_EMAIL or ADMIN_PASSWORD is missing.");
    }

    if (newPassword.length < 8) {
      throw new Error("Password must contain at least 8 characters.");
    }

    await connectDB();

    const admin = await User.findOne({ email }).select("+password");

    if (!admin) {
      throw new Error("Admin account not found.");
    }

    if (admin.role !== "admin") {
      throw new Error("This account does not have the admin role.");
    }

    // User model pre-save hook will hash this password.
    admin.password = newPassword;
    admin.status = "active";

    await admin.save();

    console.log("Admin password reset successfully.");
    console.log("Admin email:", admin.email);
    console.log("Admin role:", admin.role);
  } catch (error) {
    console.error("Password reset failed:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

resetAdminPassword();
