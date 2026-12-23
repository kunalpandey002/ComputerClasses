import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";

const checkAdmin = async () => {
  try {
    await connectDB();

    const email = process.env.ADMIN_EMAIL.trim().toLowerCase();

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      console.log("Admin account not found.");
      return;
    }

    console.log("Admin account found:", true);
    console.log("Role:", user.role);
    console.log("Status:", user.status);
    console.log("Password hash exists:", Boolean(user.password));

    const matches = await user.comparePassword(
      process.env.ADMIN_PASSWORD
    );

    console.log("Current .env password matches:", matches);
  } catch (error) {
    console.error("Diagnostic error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

checkAdmin();