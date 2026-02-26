import mongoose from "mongoose";
import { Application } from "../models/application.model.js";
import { Job } from "../models/job.model.js";

export const applyJob = async (req, res) => {
  try {
    const { jobId, coverLetter, resume } = req.body;

    const applicantId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({ message: "Invalid Job ID" });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    if (job.postedBy.toString() === applicantId.toString()) {
      return res.status(400).json({
        message: "You cannot apply to your own job",
      });
    }

    // 🔥 Prevent duplicate (manual check)
    const alreadyApplied = await Application.findOne({
      jobId,
      applicantId,
    });

    if (alreadyApplied) {
      return res.status(400).json({
        message: "You already applied for this job",
      });
    }

    const application = await Application.create({
      jobId,
      applicantId,
      coverLetter,
      resume,
    });

    res.status(201).json({
      message: "Applied successfully",
      application,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getApplicationsForEmployer = async (req, res) => {
  try {
    const employerId = new mongoose.Types.ObjectId(req.user._id);
    // console.log("employerId", employerId);
    const applications = await Application.aggregate([
      // Join Jobs
      {
        $lookup: {
          from: "jobs",
          localField: "jobId",
          foreignField: "_id",
          as: "job",
        },
      },
      { $unwind: "$job" },

      // Join Users (Applicant)
      {
        $lookup: {
          from: "users",
          localField: "applicantId", // ✅ FIXED HERE
          foreignField: "_id",
          as: "applicant",
        },
      },
      { $unwind: "$applicant" },

      // Final projection
      {
        $project: {
          resume: 1,
          coverLetter: 1,
          status: 1,
          appliedAt: 1,
          jobTitle: "$job.title",
          jobLocation: "$job.location",
          applicantName: "$applicant.name",
          applicantEmail: "$applicant.email",
        },
      },
    ]);

    res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
