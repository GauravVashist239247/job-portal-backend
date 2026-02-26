// models/job.model.js
import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    requirements: [String],

    salaryMin: Number,
    salaryMax: Number,

    jobType: {
      type: String,
      enum: ["full-time", "part-time", "remote", "internship", "contract"],
    },

    experienceLevel: {
      type: String,
      enum: ["fresher", "junior", "mid", "senior"],
    },

    skillsRequired: [String],

    location: String,

    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },

    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    status: {
      type: String,
      enum: ["open", "closed"],
      default: "open",
    },

    applicationDeadline: Date,
  },
  { timestamps: true },
);

export const Job = mongoose.model("Job", jobSchema);
