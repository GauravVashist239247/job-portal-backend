// models/jobSeekerProfile.model.js
import mongoose from "mongoose";

const jobSeekerProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    headline: String,

    skills: [
      {
        type: String,
        trim: true,
      },
    ],

    experience: {
      type: Number, // years
      default: 0,
    },

    education: [
      {
        degree: String,
        institution: String,
        year: Number,
      },
    ],

    resume: String, // Cloudinary URL

    location: String,

    expectedSalary: Number,

    bio: String,
  },
  { timestamps: true },
);

export const JobSeekerProfile = mongoose.model(
  "JobSeekerProfile",
  jobSeekerProfileSchema,
);
