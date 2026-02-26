// models/company.model.js
import mongoose from "mongoose";

const companySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    companyName: {
      type: String,
      required: true,
    },

    companyLogo: String,

    industry: String,

    companySize: String, // 1-10, 11-50, 50-200, etc

    website: String,

    location: String,

    description: String,

    verified: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

export const Company = mongoose.model("Company", companySchema);
