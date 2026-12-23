
import mongoose from "mongoose";

const admissionSchema = new mongoose.Schema(
  {
    applicantName: {
      type: String,
      required: [true, "Applicant name is required."],
      trim: true,
      minlength: 2,
      maxlength: 60,
    },
    email: {
      type: String,
      required: [true, "Email is required."],
      lowercase: true,
      trim: true,
      maxlength: 120,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required."],
      trim: true,
      maxlength: 20,
    },
    dateOfBirth: {
      type: Date,
      default: null,
    },
    gender: {
      type: String,
      enum: ["male", "female", "other", "prefer_not_to_say"],
      default: "prefer_not_to_say",
    },
    address: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
    },
    guardianName: {
      type: String,
      trim: true,
      default: "",
      maxlength: 60,
    },
    guardianPhone: {
      type: String,
      trim: true,
      default: "",
      maxlength: 20,
    },
    education: {
      type: String,
      trim: true,
      default: "",
      maxlength: 150,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    batch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Batch",
      default: null,
    },
    admissionDate: {
      type: Date,
      default: Date.now,
    },
    remarks: {
      type: String,
      trim: true,
      default: "",
      maxlength: 1000,
    },
    source: {
      type: String,
      enum: ["website", "admin"],
      default: "website",
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

admissionSchema.index({ status: 1, createdAt: -1 });
admissionSchema.index({ email: 1 });
admissionSchema.index({ course: 1 });

const Admission = mongoose.model("Admission", admissionSchema);

export default Admission;
