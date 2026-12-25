
import crypto from "node:crypto";
import mongoose from "mongoose";

import User from "../models/User.js";
import Student from "../models/Student.js";
import Batch from "../models/Batch.js";

// Generate unique enrollment number
const generateEnrollmentNumber = () => {
  const year = new Date().getFullYear();
  const randomNumber = crypto.randomInt(100000, 999999);

  return `CC-${year}-${randomNumber}`;
};

// Escape special regex characters
const escapeRegex = (value = "") =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Validate and fetch an active batch with available capacity
const validateBatchAssignment = async (batchId, excludeStudentId = null) => {
  if (!batchId) {
    return { batch: null };
  }

  if (!mongoose.isValidObjectId(batchId)) {
    return { error: "Invalid batch selected." };
  }

  const batch = await Batch.findById(batchId);

  if (!batch || batch.status !== "active") {
    return { error: "Please select a valid active batch." };
  }

  const filter = {
    batch: batch._id,
    status: "active",
  };

  if (excludeStudentId) {
    filter._id = { $ne: excludeStudentId };
  }

  const enrolledCount = await Student.countDocuments(filter);

  if (enrolledCount >= batch.maxStudents) {
    return {
      error: "Selected batch has reached its maximum capacity.",
    };
  }

  return { batch };
};

// ======================================
// ADD STUDENT - ADMIN ONLY
// ======================================
export const createStudent = async (req, res) => {
  let createdUserId = null;

  try {
    const {
      name,
      email,
      phone,
      password,
      dateOfBirth,
      gender,
      address,
      guardianName,
      guardianPhone,
      education,
      admissionDate,
      remarks,
      batch: batchId,
    } = req.body || {};

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof phone !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email, phone and password are required.",
      });
    }

    if (name.trim().length < 2 || name.trim().length > 60) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 60 characters.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    // Validate batch before creating user
    const batchResult = await validateBatchAssignment(batchId);

    if (batchResult.error) {
      return res.status(400).json({
        success: false,
        message: batchResult.error,
      });
    }

    const selectedBatch = batchResult.batch;

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password,
      role: "student",
      status: "active",
    });

    createdUserId = user._id;

    let enrollmentNumber = generateEnrollmentNumber();

    while (await Student.exists({ enrollmentNumber })) {
      enrollmentNumber = generateEnrollmentNumber();
    }

    const student = await Student.create({
      user: user._id,
      enrollmentNumber,

      dateOfBirth: dateOfBirth || null,
      gender: gender || "prefer_not_to_say",
      address: address || "",

      guardianName: guardianName || "",
      guardianPhone: guardianPhone || "",

      education: education || "",
      admissionDate: admissionDate || new Date(),
      remarks: remarks || "",

      // Assign selected batch and its course
      batch: selectedBatch?._id || null,
      course: selectedBatch?.course || null,

      status: "active",
    });

    const populatedStudent = await Student.findById(student._id)
      .populate("user", "name email phone status")
      .populate("batch", "name code")
      .populate("course", "name code");

    return res.status(201).json({
      success: true,
      message: "Student registered successfully.",
      student: populatedStudent,
    });
  } catch (error) {
    if (createdUserId) {
      await User.findByIdAndDelete(createdUserId).catch(() => {});
    }

    console.error("Create student error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Duplicate email or enrollment number.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to register student.",
    });
  }
};

// ======================================
// GET ALL STUDENTS - ADMIN ONLY
// ======================================
export const getStudents = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);

    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );

    const search = (req.query.search || "").trim();
    const filter = {};

    if (req.query.status) {
      if (!["active", "inactive", "completed"].includes(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid student status.",
        });
      }

      filter.status = req.query.status;
    }

    if (search) {
      const matchingUsers = await User.find({
        role: "student",
        $or: [
          { name: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
          { phone: { $regex: search, $options: "i" } },
        ],
      }).select("_id");

      filter.$or = [
        { enrollmentNumber: { $regex: search, $options: "i" } },
        { user: { $in: matchingUsers.map((user) => user._id) } },
      ];
    }

    const [students, total] = await Promise.all([
      Student.find(filter)
        .populate("user", "name email phone status")
        .populate("batch", "name code")
        .populate("course", "name code")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      Student.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      total,
      page,
      pages: Math.ceil(total / limit),
      students,
    });
  } catch (error) {
    console.error("Get students error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch students.",
    });
  }
};

// ======================================
// GET SINGLE STUDENT
// ======================================
export const getStudentById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID.",
      });
    }

    const student = await Student.findById(req.params.id)
      .populate("user", "name email phone status")
      .populate("batch", "name code course status")
      .populate("course", "name code");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    return res.status(200).json({
      success: true,
      student,
    });
  } catch (error) {
    console.error("Get student error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch student details.",
    });
  }
};

// ======================================
// UPDATE STUDENT
// ======================================
export const updateStudent = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID.",
      });
    }

    const body = req.body || {};

    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    const user = await User.findById(student.user);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Student login account not found.",
      });
    }

    // Validate name
    if (body.name !== undefined) {
      if (
        typeof body.name !== "string" ||
        body.name.trim().length < 2 ||
        body.name.trim().length > 60
      ) {
        return res.status(400).json({
          success: false,
          message: "Name must be between 2 and 60 characters.",
        });
      }
    }

    // Validate phone
    if (body.phone !== undefined) {
      if (
        typeof body.phone !== "string" ||
        !body.phone.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Valid phone number is required.",
        });
      }
    }

    // Validate email
    if (body.email !== undefined) {
      if (
        typeof body.email !== "string" ||
        !body.email.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Valid email address is required.",
        });
      }

      const normalizedEmail = body.email.trim().toLowerCase();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(normalizedEmail)) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid email address.",
        });
      }

      const existingUser = await User.findOne({
        email: {
          $regex: new RegExp(`^${escapeRegex(normalizedEmail)}$`, "i"),
        },
        _id: { $ne: user._id },
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "This email is already registered with another account.",
        });
      }

      user.email = normalizedEmail;
    }

    // Validate batch only when batch field is sent
    if (body.batch !== undefined) {
      if (body.batch === "" || body.batch === null) {
        student.batch = null;
        student.course = null;
      } else {
        const batchResult = await validateBatchAssignment(
          body.batch,
          student._id
        );

        if (batchResult.error) {
          return res.status(400).json({
            success: false,
            message: batchResult.error,
          });
        }

        student.batch = batchResult.batch._id;
        student.course = batchResult.batch.course;
      }
    }

    // Update User fields
    if (body.name !== undefined) {
      user.name = body.name.trim();
    }

    if (body.phone !== undefined) {
      user.phone = body.phone.trim();
    }

    // Update Student fields
    const allowedStudentFields = [
      "dateOfBirth",
      "gender",
      "address",
      "guardianName",
      "guardianPhone",
      "education",
      "admissionDate",
      "remarks",
    ];

    for (const field of allowedStudentFields) {
      if (body[field] !== undefined) {
        student[field] = body[field];
      }
    }

    await Promise.all([
      user.save(),
      student.save(),
    ]);

    const updatedStudent = await Student.findById(student._id)
      .populate("user", "name email phone status")
      .populate("batch", "name code")
      .populate("course", "name code");

    return res.status(200).json({
      success: true,
      message: "Student updated successfully.",
      student: updatedStudent,
    });
  } catch (error) {
    console.error("Update student error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered with another account.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update student.",
    });
  }
};

// ======================================
// CHANGE STUDENT STATUS
// ======================================
export const updateStudentStatus = async (req, res) => {
  try {
    const { status } = req.body || {};

    if (!["active", "inactive", "completed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be active, inactive or completed.",
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID.",
      });
    }

    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    const user = await User.findById(student.user);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Student login account not found.",
      });
    }

    student.status = status;
    user.status = status === "active" ? "active" : "inactive";

    await Promise.all([
      student.save(),
      user.save(),
    ]);

    return res.status(200).json({
      success: true,
      message: "Student status updated successfully.",
      status: student.status,
    });
  } catch (error) {
    console.error("Update student status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update student status.",
    });
  }
};
