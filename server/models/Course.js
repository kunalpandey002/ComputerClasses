import mongoose from "mongoose";

const courseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Course name is required."],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    code: {
      type: String,
      required: [true, "Course code is required."],
      unique: true,
      trim: true,
      uppercase: true,
      maxlength: 20,
    },

    category: {
      type: String,
      required: [true, "Course category is required."],
      trim: true,
      maxlength: 60,
    },

    duration: {
      value: {
        type: Number,
        required: true,
        min: 1,
      },
      unit: {
        type: String,
        enum: ["days", "months", "years"],
        default: "months",
      },
    },

    fees: {
      type: Number,
      required: [true, "Course fees are required."],
      min: 0,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

courseSchema.index({ name: 1 });
courseSchema.index({ status: 1 });

const Course = mongoose.model("Course", courseSchema);

export default Course;