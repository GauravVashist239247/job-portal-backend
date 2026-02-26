// controllers/admin.controller.js

import mongoose from "mongoose";
import { User } from "../models/user.model.js";
import { Job } from "../models/job.model.js";
import { Application } from "../models/application.model.js";
import { Company } from "../models/company.model.js";

/*
========================================
ADMIN DASHBOARD (FULL ANALYTICS)
========================================
*/
export const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalEmployers = await User.countDocuments({ role: "employer" });
    const totalJobSeekers = await User.countDocuments({ role: "jobseeker" });

    const totalJobs = await Job.countDocuments();
    const openJobs = await Job.countDocuments({ status: "open" });
    const closedJobs = await Job.countDocuments({ status: "closed" });

    const totalApplications = await Application.countDocuments();

    const jobsByType = await Job.aggregate([
      {
        $group: {
          _id: "$jobType",
          count: { $sum: 1 },
        },
      },
    ]);

    const applicationsByStatus = await Application.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    res.json({
      totalUsers,
      totalEmployers,
      totalJobSeekers,
      totalJobs,
      openJobs,
      closedJobs,
      totalApplications,
      jobsByType,
      applicationsByStatus,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/*
========================================
GET ALL USERS (WITH PAGINATION)
========================================
*/
export const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, role } = req.query;

    const matchStage = {};
    if (role) matchStage.role = role;

    const skip = (page - 1) * limit;

    const users = await User.aggregate([
      { $match: matchStage },

      {
        $lookup: {
          from: "companies",
          localField: "_id",
          foreignField: "userId",
          as: "companyProfile",
        },
      },

      {
        $project: {
          password: 0,
        },
      },

      {
        $facet: {
          data: [{ $skip: skip }, { $limit: Number(limit) }],
          totalCount: [{ $count: "count" }],
        },
      },
    ]);

    res.json({
      users: users[0].data,
      total: users[0].totalCount[0]?.count || 0,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/*
========================================
GET ALL JOBS (ADMIN VIEW)
========================================
*/
export const getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.aggregate([
      {
        $lookup: {
          from: "companies",
          localField: "companyId",
          foreignField: "_id",
          as: "company",
        },
      },
      { $unwind: "$company" },

      {
        $lookup: {
          from: "users",
          localField: "postedBy",
          foreignField: "_id",
          as: "employer",
        },
      },
      { $unwind: "$employer" },

      {
        $lookup: {
          from: "applications",
          localField: "_id",
          foreignField: "jobId",
          as: "applications",
        },
      },

      {
        $addFields: {
          totalApplications: { $size: "$applications" },
        },
      },

      {
        $project: {
          applications: 0,
        },
      },

      { $sort: { createdAt: -1 } },
    ]);

    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/*
========================================
DELETE USER
========================================
*/
export const deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;

    await User.findByIdAndDelete(userId);
    await Company.deleteOne({ userId });
    await Job.deleteMany({ postedBy: userId });
    await Application.deleteMany({ applicantId: userId });

    res.json({ message: "User and related data deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/*
========================================
BLOCK / UNBLOCK USER
========================================
*/
export const toggleUserVerification = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) return res.status(404).json({ message: "User not found" });

    user.isVerified = !user.isVerified;
    await user.save();

    res.json({
      message: `User ${user.isVerified ? "verified" : "blocked"} successfully`,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
