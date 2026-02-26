// models/application.model.js
import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },

    applicantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    resume: String,

    coverLetter: String,

    status: {
      type: String,
      enum: ["pending", "shortlisted", "rejected", "accepted"],
      default: "pending",
    },
  },
  { timestamps: { createdAt: "appliedAt", updatedAt: true } },
);

// Prevent duplicate application
// applicationSchema.index({ jobId: 1, applicantId: 1 }, { unique: true });

export const Application = mongoose.model("Application", applicationSchema);
