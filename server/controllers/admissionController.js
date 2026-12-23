
import crypto from "node:crypto";
import mongoose from "mongoose";

import Admission from "../models/Admission.js";
import User from "../models/User.js";
import Student from "../models/Student.js";
import Course from "../models/Course.js";
import Batch from "../models/Batch.js";

const VALID_GENDERS = [
  "male",
  "female",
  "other",
  "prefer_not_to_say",
];

const escapeRegex = (value = "") =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const generateEnrollmentNumber = async () => {
  let enrollmentNumber;

  do {
    enrollmentNumber = `CC-${new Date().getFullYear()}-${crypto.randomInt(
      100000,
      999999
    )}`;
  } while (await Student.exists({ enrollmentNumber }));

  return enrollmentNumber;
};

const validateApplicant = (body = {}) => {
  const {
    applicantName,
    email,
    phone,
    course,
    dateOfBirth,
    gender,
  } = body;

  if (
    typeof applicantName !== "string" ||
    applicantName.trim().length < 2 ||
    applicantName.trim().length > 60
  ) {
    return "Applicant name must be between 2 and 60 characters.";
  }

  if (
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return "Please enter a valid email address.";
  }

  if (
    typeof phone !== "string" ||
    !phone.trim() ||
    phone.trim().length > 20
  ) {
    return "Please enter a valid phone number.";
  }

  if (!mongoose.isValidObjectId(course)) {
    return "Please select a valid course.";
  }

  if (dateOfBirth && Number.isNaN(new Date(dateOfBirth).getTime())) {
    return "Please enter a valid date of birth.";
  }

  if (gender && !VALID_GENDERS.includes(gender)) {
    return "Please select a valid gender.";
  }

  return null;
};

const validateCourseAndBatch = async (courseId, batchId = null) => {
  const course = await Course.findById(courseId);

  if (!course || course.status !== "active") {
    return { error: "Selected course is unavailable. Please select an active course." };
  }

  if (!batchId) {
    return { course, batch: null };
  }

  if (!mongoose.isValidObjectId(batchId)) {
    return { error: "Invalid batch selected." };
  }

  const batch = await Batch.findById(batchId);

  if (!batch || batch.status !== "active") {
    return { error: "Selected batch is unavailable." };
  }

  if (String(batch.course) !== String(course._id)) {
    return { error: "Selected batch does not belong to this course." };
  }

  const enrolledStudents = await Student.countDocuments({
    batch: batch._id,
  });

  if (enrolledStudents >= batch.maxStudents) {
    return { error: "Selected batch has no available seats." };
  }

  return { course, batch };
};

const createStudentAccount = async ({
  admission,
  password,
}) => {
  if (typeof password !== "string" || password.length < 8) {
    return {
      error: "An initial password of at least 8 characters is required.",
    };
  }

  const existingUser = await User.findOne({
    email: admission.email,
  });

  if (existingUser) {
    return {
      error: "An account with this email already exists. Check the existing student record before approving.",
    };
  }

  const selection = await validateCourseAndBatch(
    admission.course,
    admission.batch
  );

  if (selection.error) {
    return { error: selection.error };
  }

  let createdUserId = null;
  let createdStudentId = null;

  try {
    const user = await User.create({
      name: admission.applicantName,
      email: admission.email,
      phone: admission.phone,
      password,
      role: "student",
      status: "active",
    });

    createdUserId = user._id;

    const enrollmentNumber = await generateEnrollmentNumber();

    const student = await Student.create({
      user: user._id,
      enrollmentNumber,
      dateOfBirth: admission.dateOfBirth || null,
      gender: admission.gender || "prefer_not_to_say",
      address: admission.address || "",
      guardianName: admission.guardianName || "",
      guardianPhone: admission.guardianPhone || "",
      education: admission.education || "",
      course: admission.course,
      batch: admission.batch || null,
      admissionDate: admission.admissionDate || new Date(),
      remarks: admission.remarks || "",
      status: "active",
    });

    createdStudentId = student._id;

    admission.student = student._id;
    admission.status = "approved";
    admission.reviewedAt = new Date();
    admission.rejectionReason = "";

    await admission.save();

    return {
      user,
      student,
    };
  } catch (error) {
    if (createdStudentId) {
      await Student.findByIdAndDelete(createdStudentId).catch(() => {});
    }

    if (createdUserId) {
      await User.findByIdAndDelete(createdUserId).catch(() => {});
    }

    throw error;
  }
};

// ======================================
// PUBLIC ADMISSION APPLICATION
// POST /api/admissions/public
// ======================================
export const submitPublicAdmission = async (req, res) => {
  try {
    const body = req.body || {};
    const validationError = validateApplicant(body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const email = body.email.trim().toLowerCase();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered.",
      });
    }

    const existingPending = await Admission.findOne({
      email,
      status: "pending",
    });

    if (existingPending) {
      return res.status(409).json({
        success: false,
        message: "An application with this email is already pending.",
      });
    }

    const selection = await validateCourseAndBatch(
      body.course,
      body.batch || null
    );

    if (selection.error) {
      return res.status(400).json({
        success: false,
        message: selection.error,
      });
    }

    const admission = await Admission.create({
      applicantName: body.applicantName.trim(),
      email,
      phone: body.phone.trim(),
      dateOfBirth: body.dateOfBirth || null,
      gender: body.gender || "prefer_not_to_say",
      address: body.address?.trim() || "",
      guardianName: body.guardianName?.trim() || "",
      guardianPhone: body.guardianPhone?.trim() || "",
      education: body.education?.trim() || "",
      course: body.course,
      batch: body.batch || null,
      admissionDate: new Date(),
      remarks: "",
      source: "website",
      status: "pending",
    });

    return res.status(201).json({
      success: true,
      message: "Admission application submitted successfully. It is awaiting admin review.",
      applicationId: admission._id,
      status: admission.status,
    });
  } catch (error) {
    console.error("Submit Public Admission Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit admission application.",
    });
  }
};

// ======================================
// ADMIN: CREATE DIRECT ADMISSION
// POST /api/admissions
// ======================================
export const createAdminAdmission = async (req, res) => {
  try {
    const body = req.body || {};
    const validationError = validateApplicant(body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    if (
      typeof body.password !== "string" ||
      body.password.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message: "Initial password must contain at least 8 characters.",
      });
    }

    const email = body.email.trim().toLowerCase();

    if (await User.exists({ email })) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const selection = await validateCourseAndBatch(
      body.course,
      body.batch || null
    );

    if (selection.error) {
      return res.status(400).json({
        success: false,
        message: selection.error,
      });
    }

    const admission = await Admission.create({
      applicantName: body.applicantName.trim(),
      email,
      phone: body.phone.trim(),
      dateOfBirth: body.dateOfBirth || null,
      gender: body.gender || "prefer_not_to_say",
      address: body.address?.trim() || "",
      guardianName: body.guardianName?.trim() || "",
      guardianPhone: body.guardianPhone?.trim() || "",
      education: body.education?.trim() || "",
      course: body.course,
      batch: body.batch || null,
      admissionDate: body.admissionDate || new Date(),
      remarks: body.remarks?.trim() || "",
      source: "admin",
      status: "pending",
    });

    const result = await createStudentAccount({
      admission,
      password: body.password,
    });

    if (result.error) {
      await Admission.findByIdAndDelete(admission._id);

      return res.status(400).json({
        success: false,
        message: result.error,
      });
    }

    const populatedAdmission = await Admission.findById(admission._id)
      .populate("course", "name code category")
      .populate("batch", "name code")
      .populate({
        path: "student",
        populate: {
          path: "user",
          select: "name email phone status",
        },
      });

    return res.status(201).json({
      success: true,
      message: "Admission created and student registered successfully.",
      admission: populatedAdmission,
    });
  } catch (error) {
    console.error("Create Admin Admission Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create admission.",
    });
  }
};

// ======================================
// ADMIN: GET ALL ADMISSIONS
// GET /api/admissions
// ======================================
export const getAdmissions = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );

    const filter = {};
    const { search, status, source, course } = req.query;

    if (status) {
      if (!["pending", "approved", "rejected"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid admission status.",
        });
      }

      filter.status = status;
    }

    if (source) {
      if (!["website", "admin"].includes(source)) {
        return res.status(400).json({
          success: false,
          message: "Invalid admission source.",
        });
      }

      filter.source = source;
    }

    if (course) {
      if (!mongoose.isValidObjectId(course)) {
        return res.status(400).json({
          success: false,
          message: "Invalid course filter.",
        });
      }

      filter.course = course;
    }

    if (search?.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");

      filter.$or = [
        { applicantName: regex },
        { email: regex },
        { phone: regex },
      ];
    }

    const [admissions, total] = await Promise.all([
      Admission.find(filter)
        .populate("course", "name code")
        .populate("batch", "name code")
        .populate("student", "enrollmentNumber")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Admission.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      total,
      page,
      pages: Math.ceil(total / limit),
      admissions,
    });
  } catch (error) {
    console.error("Get Admissions Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch admissions.",
    });
  }
};

// ======================================
// ADMIN: GET SINGLE ADMISSION
// GET /api/admissions/:id
// ======================================
export const getAdmissionById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid admission ID.",
      });
    }

    const admission = await Admission.findById(req.params.id)
      .populate("course", "name code category duration fees")
      .populate("batch", "name code startDate endDate maxStudents")
      .populate({
        path: "student",
        populate: {
          path: "user",
          select: "name email phone status",
        },
      });

    if (!admission) {
      return res.status(404).json({
        success: false,
        message: "Admission not found.",
      });
    }

    return res.status(200).json({
      success: true,
      admission,
    });
  } catch (error) {
    console.error("Get Admission Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch admission details.",
    });
  }
};

// ======================================
// ADMIN: APPROVE ADMISSION
// PATCH /api/admissions/:id/approve
// ======================================
export const approveAdmission = async (req, res) => {
  try {
    const { id } = req.params;
    const { password } = req.body || {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid admission ID.",
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Set an initial password of at least 8 characters.",
      });
    }

    const admission = await Admission.findById(id);

    if (!admission) {
      return res.status(404).json({
        success: false,
        message: "Admission not found.",
      });
    }

    if (admission.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending applications can be approved.",
      });
    }

    const result = await createStudentAccount({
      admission,
      password,
    });

    if (result.error) {
      return res.status(400).json({
        success: false,
        message: result.error,
      });
    }

    const updatedAdmission = await Admission.findById(id)
      .populate("course", "name code")
      .populate("batch", "name code")
      .populate({
        path: "student",
        populate: {
          path: "user",
          select: "name email phone status",
        },
      });

    return res.status(200).json({
      success: true,
      message: "Admission approved and student account created successfully.",
      admission: updatedAdmission,
    });
  } catch (error) {
    console.error("Approve Admission Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Duplicate account or enrollment record detected.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to approve admission.",
    });
  }
};

// ======================================
// ADMIN: REJECT ADMISSION
// PATCH /api/admissions/:id/reject
// ======================================
export const rejectAdmission = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body || {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid admission ID.",
      });
    }

    if (typeof reason !== "string" || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a rejection reason.",
      });
    }

    if (reason.trim().length > 500) {
      return res.status(400).json({
        success: false,
        message: "Rejection reason cannot exceed 500 characters.",
      });
    }

    const admission = await Admission.findById(id);

    if (!admission) {
      return res.status(404).json({
        success: false,
        message: "Admission not found.",
      });
    }

    if (admission.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending applications can be rejected.",
      });
    }

    admission.status = "rejected";
    admission.rejectionReason = reason.trim();
    admission.reviewedAt = new Date();

    await admission.save();

    return res.status(200).json({
      success: true,
      message: "Admission application rejected successfully.",
      admission,
    });
  } catch (error) {
    console.error("Reject Admission Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reject admission.",
    });
  }
};
