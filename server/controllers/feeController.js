
import mongoose from "mongoose";
import Fee from "../models/Fee.js";
import Student from "../models/Student.js";
import Course from "../models/Course.js";

const isValidId = (id) => mongoose.isValidObjectId(id);

const populateFee = (query) => {
  return query
    .populate({
      path: "student",
      populate: {
        path: "user",
        select: "name email phone",
      },
    })
    .populate("course", "name code fees")
    .populate("batch", "name code")
    .populate("payments.receivedBy", "name");
};

// GET ALL FEES
export const getFees = async (req, res, next) => {
  try {
    const { status, studentId, courseId, search } = req.query;
    const filter = {};

    if (status && ["pending", "partial", "paid"].includes(status)) {
      filter.status = status;
    }

    if (studentId) {
      if (!isValidId(studentId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid student ID.",
        });
      }
      filter.student = studentId;
    }

    if (courseId) {
      if (!isValidId(courseId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid course ID.",
        });
      }
      filter.course = courseId;
    }

    let fees = await populateFee(
      Fee.find(filter).sort({ createdAt: -1 })
    );

    if (search?.trim()) {
      const term = search.trim().toLowerCase();

      fees = fees.filter((fee) => {
        const name = fee.student?.user?.name || "";
        const enrollment = fee.student?.enrollmentNumber || "";
        const email = fee.student?.user?.email || "";

        return (
          name.toLowerCase().includes(term) ||
          enrollment.toLowerCase().includes(term) ||
          email.toLowerCase().includes(term)
        );
      });
    }

    return res.status(200).json({
      success: true,
      count: fees.length,
      fees,
    });
  } catch (error) {
    next(error);
  }
};

// GET FEE SUMMARY
export const getFeeSummary = async (req, res, next) => {
  try {
    const fees = await Fee.find().select(
      "totalAmount paidAmount status"
    );

    const summary = fees.reduce(
      (result, fee) => {
        result.totalFees += fee.totalAmount;
        result.collected += fee.paidAmount;
        result.pending += Math.max(
          fee.totalAmount - fee.paidAmount,
          0
        );

        if (fee.status === "paid") result.paidCount++;
        if (fee.status === "partial") result.partialCount++;
        if (fee.status === "pending") result.pendingCount++;

        return result;
      },
      {
        totalFees: 0,
        collected: 0,
        pending: 0,
        paidCount: 0,
        partialCount: 0,
        pendingCount: 0,
        totalRecords: fees.length,
      }
    );

    return res.status(200).json({
      success: true,
      summary,
    });
  } catch (error) {
    next(error);
  }
};

// CREATE FEE RECORD
export const createFee = async (req, res, next) => {
  try {
    const {
      studentId,
      courseId,
      discount = 0,
      dueDate,
      academicYear = "",
      remarks = "",
    } = req.body;

    if (!studentId || !isValidId(studentId)) {
      return res.status(400).json({
        success: false,
        message: "Valid student is required.",
      });
    }

    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Admin authentication required.",
      });
    }

    const student = await Student.findById(studentId)
      .populate("course")
      .populate("batch");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    const selectedCourseId = courseId || student.course?._id;

    if (!selectedCourseId || !isValidId(selectedCourseId)) {
      return res.status(400).json({
        success: false,
        message: "Please assign a course to this student first.",
      });
    }

    const course = await Course.findById(selectedCourseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    const courseFee = Number(course.fees);
    const discountAmount = Number(discount);

    if (!Number.isFinite(courseFee) || courseFee < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid course fee.",
      });
    }

    if (
      !Number.isFinite(discountAmount) ||
      discountAmount < 0 ||
      discountAmount > courseFee
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid discount amount.",
      });
    }

    // Prevent duplicate unpaid fee for the same student and course.
    // Different students can always have their own fee records.
    const existingFee = await Fee.findOne({
      student: student._id,
      course: course._id,
      status: { $ne: "paid" },
    }).select("_id");

    if (existingFee) {
      return res.status(409).json({
        success: false,
        message:
          "An unpaid fee record already exists for this student and course.",
      });
    }

    if (dueDate && Number.isNaN(Date.parse(dueDate))) {
      return res.status(400).json({
        success: false,
        message: "Invalid due date.",
      });
    }

    const totalAmount = courseFee - discountAmount;

    const fee = new Fee({
      student: student._id,
      course: course._id,
      batch: student.batch?._id || null,
      courseFee,
      discount: discountAmount,
      totalAmount,
      paidAmount: 0,
      dueDate: dueDate || null,
      academicYear: String(academicYear || "").trim(),
      remarks: String(remarks || "").trim(),
      createdBy: req.user._id,
      payments: [],
    });

    await fee.save();

    const populatedFee = await populateFee(
      Fee.findById(fee._id)
    );

    return res.status(201).json({
      success: true,
      message: "Fee record created successfully.",
      fee: populatedFee,
    });
  } catch (error) {
    console.error("CREATE FEE ERROR:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Duplicate database index detected.",
        error: error.keyValue || null,
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Fee validation failed.",
        errors: Object.values(error.errors).map(
          (item) => item.message
        ),
      });
    }

    next(error);
  }
};

// GET SINGLE FEE
export const getFeeById = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid fee ID.",
      });
    }

    const fee = await populateFee(
      Fee.findById(req.params.id)
    );

    if (!fee) {
      return res.status(404).json({
        success: false,
        message: "Fee record not found.",
      });
    }

    return res.status(200).json({
      success: true,
      fee,
    });
  } catch (error) {
    next(error);
  }
};

// ADD PAYMENT
export const addPayment = async (req, res, next) => {
  try {
    const {
      amount,
      method,
      transactionId = "",
      paymentDate,
      remarks = "",
    } = req.body;

    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid fee ID.",
      });
    }

    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Admin authentication required.",
      });
    }

    const paymentAmount = Number(amount);

    const allowedMethods = [
      "cash",
      "upi",
      "bank_transfer",
      "cheque",
      "card",
    ];

    if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid payment amount.",
      });
    }

    if (!allowedMethods.includes(method)) {
      return res.status(400).json({
        success: false,
        message: "Select a valid payment method.",
      });
    }

    if (paymentDate && Number.isNaN(Date.parse(paymentDate))) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment date.",
      });
    }

    const fee = await Fee.findById(req.params.id);

    if (!fee) {
      return res.status(404).json({
        success: false,
        message: "Fee record not found.",
      });
    }

    const balance = fee.totalAmount - fee.paidAmount;

    if (paymentAmount > balance) {
      return res.status(400).json({
        success: false,
        message: `Payment exceeds remaining balance of ${balance}.`,
      });
    }

    const receiptNumber = fee.addPayment({
      amount: paymentAmount,
      method,
      transactionId,
      paymentDate: paymentDate || new Date(),
      remarks,
      receivedBy: req.user._id,
    });

    await fee.save();

    const updatedFee = await populateFee(
      Fee.findById(fee._id)
    );

    return res.status(201).json({
      success: true,
      message: "Payment recorded successfully.",
      receiptNumber,
      fee: updatedFee,
    });
  } catch (error) {
    console.error("ADD PAYMENT ERROR:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Duplicate receipt number detected.",
      });
    }

    next(error);
  }
};

// STUDENT: MY FEES
export const getMyFees = async (req, res, next) => {
  try {
    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const student = await Student.findOne({
      user: req.user._id,
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found.",
      });
    }

    const fees = await Fee.find({
      student: student._id,
    })
      .populate("course", "name code")
      .populate("batch", "name code")
      .sort({ createdAt: -1 });

    const summary = fees.reduce(
      (result, fee) => {
        result.totalFees += fee.totalAmount;
        result.paid += fee.paidAmount;
        result.balance += Math.max(
          fee.totalAmount - fee.paidAmount,
          0
        );
        return result;
      },
      {
        totalFees: 0,
        paid: 0,
        balance: 0,
      }
    );

    return res.status(200).json({
      success: true,
      summary,
      fees,
    });
  } catch (error) {
    next(error);
  }
};
