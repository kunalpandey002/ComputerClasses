
import mongoose from "mongoose";

import Batch from "../models/Batch.js";
import Course from "../models/Course.js";
import Student from "../models/Student.js";

const escapeRegex = (value = "") =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const validateBatchData = (data) => {
  const {
    name,
    code,
    course,
    startDate,
    endDate,
    startTime,
    endTime,
    maxStudents,
    daysOfWeek,
  } = data;

  if (
    !name?.trim() ||
    !code?.trim() ||
    !course ||
    !startDate ||
    !endDate ||
    !startTime?.trim() ||
    !endTime?.trim() ||
    maxStudents === undefined ||
    maxStudents === null ||
    maxStudents === ""
  ) {
    return "Please fill all required batch fields.";
  }

  if (name.trim().length < 2 || name.trim().length > 100) {
    return "Batch name must be between 2 and 100 characters.";
  }

  if (code.trim().length > 20) {
    return "Batch code cannot exceed 20 characters.";
  }

  if (!mongoose.Types.ObjectId.isValid(course)) {
    return "Invalid course selected.";
  }

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return "Please provide valid batch dates.";
  }

  if (end <= start) {
    return "End date must be after start date.";
  }

  if (
    !Number.isInteger(Number(maxStudents)) ||
    Number(maxStudents) < 1
  ) {
    return "Maximum students must be a positive whole number.";
  }

  if (startTime.trim() >= endTime.trim()) {
    return "End time must be later than start time.";
  }

  if (
    daysOfWeek !== undefined &&
    (!Array.isArray(daysOfWeek) ||
      daysOfWeek.some(
        (day) =>
          ![
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
            "Sunday",
          ].includes(day)
      ))
  ) {
    return "Please select valid class days.";
  }

  return null;
};

const validateCourse = async (courseId) => {
  const course = await Course.findById(courseId);

  if (!course) {
    return { error: "Selected course was not found." };
  }

  if (course.status !== "active") {
    return { error: "Please select an active course." };
  }

  return { course };
};

// CREATE BATCH
export const createBatch = async (req, res) => {
  try {
    const validationError = validateBatchData(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const {
      name,
      code,
      course,
      startDate,
      endDate,
      daysOfWeek,
      startTime,
      endTime,
      maxStudents,
      description,
    } = req.body;

    const normalizedCode = code.trim().toUpperCase();

    const existingBatch = await Batch.findOne({
      code: normalizedCode,
    });

    if (existingBatch) {
      return res.status(409).json({
        success: false,
        message: "A batch with this code already exists.",
      });
    }

    const courseResult = await validateCourse(course);

    if (courseResult.error) {
      return res.status(400).json({
        success: false,
        message: courseResult.error,
      });
    }

    const batch = await Batch.create({
      name: name.trim(),
      code: normalizedCode,
      course,
      startDate,
      endDate,
      daysOfWeek: daysOfWeek || [],
      startTime: startTime.trim(),
      endTime: endTime.trim(),
      maxStudents: Number(maxStudents),
      description: description?.trim() || "",
    });

    const populatedBatch = await Batch.findById(batch._id).populate(
      "course",
      "name code category"
    );

    return res.status(201).json({
      success: true,
      message: "Batch created successfully.",
      batch: populatedBatch,
    });
  } catch (error) {
    console.error("Create Batch Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Batch code already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create batch.",
    });
  }
};

// GET ALL BATCHES
export const getBatches = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const { search, status, course } = req.query;

    const filter = {};

    if (status && ["active", "inactive", "completed"].includes(status)) {
      filter.status = status;
    }

    if (course) {
      if (!mongoose.Types.ObjectId.isValid(course)) {
        return res.status(400).json({
          success: false,
          message: "Invalid course filter.",
        });
      }

      filter.course = course;
    }

    if (search?.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");

      filter.$or = [{ name: regex }, { code: regex }];
    }

    const [batches, total] = await Promise.all([
      Batch.find(filter)
        .populate("course", "name code category")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Batch.countDocuments(filter),
    ]);

    const batchIds = batches.map((batch) => batch._id);

    const studentCounts = await Student.aggregate([
      {
        $match: {
          batch: { $in: batchIds },
        },
      },
      {
        $group: {
          _id: "$batch",
          total: { $sum: 1 },
        },
      },
    ]);

    const countMap = new Map(
      studentCounts.map((item) => [String(item._id), item.total])
    );

    const result = batches.map((batch) => ({
      ...batch,
      enrolledStudents: countMap.get(String(batch._id)) || 0,
    }));

    return res.status(200).json({
      success: true,
      total,
      page,
      pages: Math.ceil(total / limit),
      batches: result,
    });
  } catch (error) {
    console.error("Get Batches Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch batches.",
    });
  }
};

// GET SINGLE BATCH
export const getBatchById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid batch ID.",
      });
    }

    const batch = await Batch.findById(id).populate(
      "course",
      "name code category duration fees"
    );

    if (!batch) {
      return res.status(404).json({
        success: false,
        message: "Batch not found.",
      });
    }

    const enrolledStudents = await Student.countDocuments({
      batch: batch._id,
    });

    return res.status(200).json({
      success: true,
      batch: {
        ...batch.toObject(),
        enrolledStudents,
        availableSeats: Math.max(0, batch.maxStudents - enrolledStudents),
      },
    });
  } catch (error) {
    console.error("Get Batch Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch batch details.",
    });
  }
};

// UPDATE BATCH
export const updateBatch = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid batch ID.",
      });
    }

    const batch = await Batch.findById(id);

    if (!batch) {
      return res.status(404).json({
        success: false,
        message: "Batch not found.",
      });
    }

    const validationError = validateBatchData(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const {
      name,
      code,
      course,
      startDate,
      endDate,
      daysOfWeek,
      startTime,
      endTime,
      maxStudents,
      description,
    } = req.body;

    const normalizedCode = code.trim().toUpperCase();

    const duplicate = await Batch.findOne({
      code: normalizedCode,
      _id: { $ne: id },
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: "Another batch already uses this code.",
      });
    }

    const courseResult = await validateCourse(course);

    if (courseResult.error) {
      return res.status(400).json({
        success: false,
        message: courseResult.error,
      });
    }

    const enrolledStudents = await Student.countDocuments({
      batch: batch._id,
    });

    if (Number(maxStudents) < enrolledStudents) {
      return res.status(400).json({
        success: false,
        message: `This batch already has ${enrolledStudents} enrolled students. Capacity cannot be lower than this.`,
      });
    }

    batch.name = name.trim();
    batch.code = normalizedCode;
    batch.course = course;
    batch.startDate = startDate;
    batch.endDate = endDate;
    batch.daysOfWeek = daysOfWeek || [];
    batch.startTime = startTime.trim();
    batch.endTime = endTime.trim();
    batch.maxStudents = Number(maxStudents);
    batch.description = description?.trim() || "";

    await batch.save();

    const updatedBatch = await Batch.findById(batch._id).populate(
      "course",
      "name code category"
    );

    return res.status(200).json({
      success: true,
      message: "Batch updated successfully.",
      batch: {
        ...updatedBatch.toObject(),
        enrolledStudents,
      },
    });
  } catch (error) {
    console.error("Update Batch Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Batch code already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update batch.",
    });
  }
};

// UPDATE BATCH STATUS
export const updateBatchStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid batch ID.",
      });
    }

    if (!["active", "inactive", "completed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid batch status.",
      });
    }

    const batch = await Batch.findById(id);

    if (!batch) {
      return res.status(404).json({
        success: false,
        message: "Batch not found.",
      });
    }

    batch.status = status;
    await batch.save();

    return res.status(200).json({
      success: true,
      message: "Batch status updated successfully.",
      batch,
    });
  } catch (error) {
    console.error("Update Batch Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update batch status.",
    });
  }
};
