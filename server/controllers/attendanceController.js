
import mongoose from "mongoose";
import Attendance from "../models/Attendance.js";
import Student from "../models/Student.js";
import Batch from "../models/Batch.js";

// ADMIN: Get students and attendance for a batch/date
export const getBatchAttendance = async (req, res) => {
  try {
    const { batchId, date } = req.query;

    if (
      !mongoose.isValidObjectId(batchId) ||
      !date ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid batch and date are required.",
      });
    }

    const batch = await Batch.findById(batchId)
      .populate("course", "name title");

    if (!batch) {
      return res.status(404).json({
        success: false,
        message: "Batch not found.",
      });
    }

    const students = await Student.find({
      batch: batchId,
      status: "active",
    }).populate("user", "name email phone status");

    const attendanceRecords = await Attendance.find({
      batch: batchId,
      date,
    });

    const attendanceMap = new Map(
      attendanceRecords.map((record) => [
        record.student.toString(),
        record,
      ])
    );

    const records = students
      .filter((student) => student.user)
      .map((student) => {
        const attendance = attendanceMap.get(student._id.toString());

        return {
          studentId: student._id,
          enrollmentNumber: student.enrollmentNumber,
          name: student.user.name,
          email: student.user.email,
          phone: student.user.phone,
          status: attendance?.status || "unmarked",
          remarks: attendance?.remarks || "",
          attendanceId: attendance?._id || null,
        };
      });

    return res.status(200).json({
      success: true,
      batch,
      date,
      totalStudents: records.length,
      records,
    });
  } catch (error) {
    console.error("Get batch attendance error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch attendance.",
    });
  }
};

// ADMIN: Save or update attendance for a complete batch
export const saveBatchAttendance = async (req, res) => {
  try {
    const { batchId, date, records } = req.body;

    if (
      !mongoose.isValidObjectId(batchId) ||
      !date ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Array.isArray(records) ||
      records.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Batch, valid date and attendance records are required.",
      });
    }

    const batch = await Batch.findById(batchId);

    if (!batch) {
      return res.status(404).json({
        success: false,
        message: "Batch not found.",
      });
    }

    const allowedStatuses = ["present", "absent", "late", "leave"];
    const studentIds = records.map((record) => record.studentId);

    if (
      studentIds.some((id) => !mongoose.isValidObjectId(id)) ||
      new Set(studentIds.map(String)).size !== studentIds.length ||
      records.some((record) => !allowedStatuses.includes(record.status))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or duplicate student attendance records.",
      });
    }

    const students = await Student.find({
      _id: { $in: studentIds },
      batch: batchId,
      status: "active",
    }).select("_id");

    if (students.length !== studentIds.length) {
      return res.status(400).json({
        success: false,
        message: "Some students are not active members of this batch.",
      });
    }

    const operations = records.map((record) => ({
      updateOne: {
        filter: {
          batch: batchId,
          student: record.studentId,
          date,
        },
        update: {
          $set: {
            status: record.status,
            remarks: String(record.remarks || "").trim().slice(0, 300),
            markedBy: req.user._id,
          },
        },
        upsert: true,
      },
    }));

    await Attendance.bulkWrite(operations, { ordered: true });

    const savedRecords = await Attendance.find({
      batch: batchId,
      date,
    }).populate("student", "enrollmentNumber");

    return res.status(200).json({
      success: true,
      message: "Attendance saved successfully.",
      totalSaved: records.length,
      records: savedRecords,
    });
  } catch (error) {
    console.error("Save batch attendance error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save attendance.",
    });
  }
};

// STUDENT: Get logged-in student's attendance
export const getMyAttendance = async (req, res) => {
  try {
    const student = await Student.findOne({
      user: req.user._id,
    }).select("_id enrollmentNumber batch course");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found.",
      });
    }

    const records = await Attendance.find({
      student: student._id,
    })
      .populate("batch", "name code")
      .sort({ date: -1 });

    const summary = {
      total: records.length,
      present: records.filter((item) => item.status === "present").length,
      absent: records.filter((item) => item.status === "absent").length,
      late: records.filter((item) => item.status === "late").length,
      leave: records.filter((item) => item.status === "leave").length,
    };

    const percentage =
      summary.total > 0
        ? Number(
            (((summary.present + summary.late) / summary.total) * 100).toFixed(1)
          )
        : 0;

    return res.status(200).json({
      success: true,
      student,
      summary: {
        ...summary,
        percentage,
      },
      records,
    });
  } catch (error) {
    console.error("Get my attendance error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch your attendance.",
    });
  }
};
