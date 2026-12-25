
import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema(
  {
    batch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Batch",
      required: true,
    },

    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },

    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },

    status: {
      type: String,
      enum: ["present", "absent", "late", "leave"],
      required: true,
      default: "present",
    },

    remarks: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },

    markedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Same student, same batch, same date: only one record.
attendanceSchema.index(
  { batch: 1, student: 1, date: 1 },
  { unique: true }
);

attendanceSchema.index({ student: 1, date: -1 });
attendanceSchema.index({ batch: 1, date: 1 });

const Attendance = mongoose.model("Attendance", attendanceSchema);

export default Attendance;
