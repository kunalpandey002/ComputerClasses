import mongoose from "mongoose";
import Course from "../models/Course.js";

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const validDurationUnits = ["days", "months", "years"];

// ======================================
// CREATE COURSE
// ======================================
export const createCourse = async (req, res) => {
  try {
    const {
      name,
      code,
      category,
      duration,
      fees,
      description,
    } = req.body || {};

    if (
      typeof name !== "string" ||
      typeof code !== "string" ||
      typeof category !== "string" ||
      !name.trim() ||
      !code.trim() ||
      !category.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Course name, code and category are required.",
      });
    }

    if (
      !duration ||
      !Number.isFinite(Number(duration.value)) ||
      Number(duration.value) < 1 ||
      !validDurationUnits.includes(duration.unit)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid course duration.",
      });
    }

    if (
      fees === undefined ||
      fees === null ||
      fees === "" ||
      !Number.isFinite(Number(fees)) ||
      Number(fees) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid course fees.",
      });
    }

    const normalizedCode = code.trim().toUpperCase();

    const existingCourse = await Course.findOne({
      code: normalizedCode,
    });

    if (existingCourse) {
      return res.status(409).json({
        success: false,
        message: "A course with this code already exists.",
      });
    }

    const course = await Course.create({
      name: name.trim(),
      code: normalizedCode,
      category: category.trim(),
      duration: {
        value: Number(duration.value),
        unit: duration.unit,
      },
      fees: Number(fees),
      description:
        typeof description === "string" ? description.trim() : "",
    });

    return res.status(201).json({
      success: true,
      message: "Course created successfully.",
      course,
    });
  } catch (error) {
    console.error("Create course error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This course code is already registered.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create course.",
    });
  }
};

// ======================================
// GET ALL COURSES
// ======================================
export const getCourses = async (req, res) => {
  try {
    const page = Math.max(
      1,
      Number.parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );

    const search =
      typeof req.query.search === "string"
        ? req.query.search.trim()
        : "";

    const filter = {};

    if (req.query.status) {
      if (!["active", "inactive"].includes(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid course status.",
        });
      }

      filter.status = req.query.status;
    }

    if (search) {
      const safeSearch = escapeRegex(search);

      filter.$or = [
        { name: { $regex: safeSearch, $options: "i" } },
        { code: { $regex: safeSearch, $options: "i" } },
        { category: { $regex: safeSearch, $options: "i" } },
      ];
    }

    const [courses, total] = await Promise.all([
      Course.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      Course.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      total,
      page,
      pages: Math.ceil(total / limit),
      courses,
    });
  } catch (error) {
    console.error("Get courses error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch courses.",
    });
  }
};

// ======================================
// GET SINGLE COURSE
// ======================================
export const getCourseById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    return res.status(200).json({
      success: true,
      course,
    });
  } catch (error) {
    console.error("Get course error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch course details.",
    });
  }
};

// ======================================
// UPDATE COURSE
// ======================================
export const updateCourse = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    const body = req.body || {};

    if (body.name !== undefined) {
      if (
        typeof body.name !== "string" ||
        body.name.trim().length < 2 ||
        body.name.trim().length > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Course name must be between 2 and 100 characters.",
        });
      }

      course.name = body.name.trim();
    }

    if (body.code !== undefined) {
      if (
        typeof body.code !== "string" ||
        !body.code.trim() ||
        body.code.trim().length > 20
      ) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid course code.",
        });
      }

      course.code = body.code.trim().toUpperCase();
    }

    if (body.category !== undefined) {
      if (
        typeof body.category !== "string" ||
        !body.category.trim() ||
        body.category.trim().length > 60
      ) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid course category.",
        });
      }

      course.category = body.category.trim();
    }

    if (body.duration !== undefined) {
      if (
        !body.duration ||
        !Number.isFinite(Number(body.duration.value)) ||
        Number(body.duration.value) < 1 ||
        !validDurationUnits.includes(body.duration.unit)
      ) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid course duration.",
        });
      }

      course.duration = {
        value: Number(body.duration.value),
        unit: body.duration.unit,
      };
    }

    if (body.fees !== undefined) {
      if (
        body.fees === "" ||
        !Number.isFinite(Number(body.fees)) ||
        Number(body.fees) < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Please enter valid course fees.",
        });
      }

      course.fees = Number(body.fees);
    }

    if (body.description !== undefined) {
      if (
        typeof body.description !== "string" ||
        body.description.length > 1000
      ) {
        return res.status(400).json({
          success: false,
          message: "Description cannot exceed 1000 characters.",
        });
      }

      course.description = body.description.trim();
    }

    await course.save();

    return res.status(200).json({
      success: true,
      message: "Course updated successfully.",
      course,
    });
  } catch (error) {
    console.error("Update course error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This course code is already in use.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update course.",
    });
  }
};

// ======================================
// UPDATE COURSE STATUS
// ======================================
export const updateCourseStatus = async (req, res) => {
  try {
    const { status } = req.body || {};

    if (!["active", "inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be active or inactive.",
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    course.status = status;
    await course.save();

    return res.status(200).json({
      success: true,
      message: "Course status updated successfully.",
      status: course.status,
    });
  } catch (error) {
    console.error("Update course status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update course status.",
    });
  }
};


// ======================================
// GET ACTIVE COURSES (PUBLIC WEBSITE)
// ======================================
export const getPublicCourses = async (req, res) => {
  try {
    const courses = await Course.find({ status: "active" })
      .select("name code category duration fees description")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: courses.length,
      courses,
    });
  } catch (error) {
    console.error("Get public courses error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch courses.",
    });
  }
};
