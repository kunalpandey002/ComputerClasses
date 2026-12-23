
import mongoose from "mongoose";

const batchSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Batch name is required."],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    code: {
      type: String,
      required: [true, "Batch code is required."],
      unique: true,
      trim: true,
      uppercase: true,
      maxlength: 20,
    },

    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: [true, "Please select a course."],
    },

    startDate: {
      type: Date,
      required: [true, "Start date is required."],
    },

    endDate: {
      type: Date,
      required: [true, "End date is required."],
    },

    daysOfWeek: {
      type: [
        {
          type: String,
          enum: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
            "Sunday",
          ],
        },
      ],
      default: [],
    },

    startTime: {
      type: String,
      required: [true, "Class start time is required."],
      trim: true,
    },

    endTime: {
      type: String,
      required: [true, "Class end time is required."],
      trim: true,
    },

    maxStudents: {
      type: Number,
      required: [true, "Maximum students is required."],
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Maximum students must be a whole number.",
      },
    },

    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    status: {
      type: String,
      enum: ["active", "inactive", "completed"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

batchSchema.index({ name: 1 });
batchSchema.index({ course: 1 });
batchSchema.index({ status: 1 });

const Batch = mongoose.model("Batch", batchSchema);

export default Batch;
