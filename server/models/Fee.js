
import mongoose from "mongoose";
import crypto from "crypto";

const paymentSchema = new mongoose.Schema(
  {
    receiptNumber: {
      type: String,
      required: true,
      trim: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },

    method: {
      type: String,
      enum: ["cash", "upi", "bank_transfer", "cheque", "card"],
      required: true,
    },

    transactionId: {
      type: String,
      trim: true,
      default: "",
    },

    paymentDate: {
      type: Date,
      default: Date.now,
    },

    remarks: {
      type: String,
      trim: true,
      default: "",
      maxlength: 300,
    },

    receivedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

const feeSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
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

    courseFee: {
      type: Number,
      required: true,
      min: 0,
    },

    discount: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    paidAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    dueDate: {
      type: Date,
      default: null,
    },

    academicYear: {
      type: String,
      trim: true,
      default: "",
    },

    status: {
      type: String,
      enum: ["pending", "partial", "paid"],
      default: "pending",
    },

    payments: {
      type: [paymentSchema],
      default: [],
    },

    remarks: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

// Normal indexes
feeSchema.index({ student: 1, createdAt: -1 });
feeSchema.index({ status: 1 });

// Unique receipt number index.
// Only actual string receipt numbers are indexed.


// Automatically update fee status
feeSchema.pre("validate", function () {
  if (this.paidAmount >= this.totalAmount && this.totalAmount > 0) {
    this.status = "paid";
  } else if (this.paidAmount > 0) {
    this.status = "partial";
  } else {
    this.status = "pending";
  }
});

// Add payment and generate unique receipt number
feeSchema.methods.addPayment = function (paymentData) {
  const receiptNumber = `CC-RCP-${Date.now()}-${crypto
    .randomBytes(4)
    .toString("hex")
    .toUpperCase()}`;

  this.payments.push({
    ...paymentData,
    receiptNumber,
  });

  this.paidAmount = this.payments.reduce(
    (total, payment) => total + payment.amount,
    0
  );

  return receiptNumber;
};

const Fee = mongoose.model("Fee", feeSchema);

export default Fee;
