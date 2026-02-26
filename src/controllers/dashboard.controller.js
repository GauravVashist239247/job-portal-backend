import mongoose from "mongoose";
import { Job } from "../models/job.model.js";
import { Application } from "../models/application.model.js";
import { User } from "../models/user.model.js";

/*
========================================
EMPLOYER DASHBOARD
========================================
*/
export const employerDashboard = async (req, res) => {
  try {
    const employerId = new mongoose.Types.ObjectId(req.user._id);

    const stats = await Job.aggregate([
      { $match: { postedBy: employerId } },

      {
        $lookup: {
          from: "applications",
          localField: "_id",
          foreignField: "jobId",
          as: "applications",
        },
      },

      {
        $group: {
          _id: null,
          totalJobs: { $sum: 1 },
          totalApplications: { $sum: { $size: "$applications" } },
        },
      },
    ]);

    res.json(stats[0] || { totalJobs: 0, totalApplications: 0 });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/*
========================================
JOB SEEKER DASHBOARD
========================================
*/
export const jobSeekerDashboard = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);

    const stats = await Application.aggregate([
      { $match: { applicantId: userId } },

      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/*
========================================
ADMIN DASHBOARD
========================================
*/
export const adminDashboard = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalJobs = await Job.countDocuments();
    const totalApplications = await Application.countDocuments();

    const jobsByType = await Job.aggregate([
      {
        $group: {
          _id: "$jobType",
          count: { $sum: 1 },
        },
      },
    ]);

    res.json({
      totalUsers,
      totalJobs,
      totalApplications,
      jobsByType,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
