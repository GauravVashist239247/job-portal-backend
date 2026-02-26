import mongoose from "mongoose";
import { Job } from "../models/job.model.js";

/*
========================================
CREATE JOB
========================================
*/
export const createJob = async (req, res) => {
  try {
    const {
      title,
      description,
      location,
      jobType,
      experienceLevel,
      salaryMin,
      salaryMax,
      skillsRequired,
      companyId,
    } = req.body;

    const userId = req.user?._id || req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Basic validation
    if (
      !title ||
      !description ||
      !location ||
      !jobType ||
      !experienceLevel ||
      !companyId
    ) {
      return res.status(400).json({ message: "All required fields missing" });
    }

    const job = await Job.create({
      title,
      description,
      location,
      jobType,
      experienceLevel,
      salaryMin,
      salaryMax,
      skillsRequired,
      companyId,
      postedBy: userId,
      status: "open",
    });

    res.status(201).json({
      message: "Job created successfully",
      job,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/*
========================================
UPDATE JOB
========================================
*/
export const updateJob = async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    res.json({
      message: "Job updated successfully",
      job,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/*
========================================
DELETE JOB
========================================
*/
export const deleteJob = async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    res.json({ message: "Job deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/*
========================================
SEARCH JOBS (Advanced Aggregation)
========================================
*/

export const searchJobs = async (req, res) => {
  try {
    const {
      keyword,
      location,
      jobType,
      experienceLevel,
      minSalary,
      maxSalary,
      skills,
      page = 1,
      limit = 10,
      sort = "latest",
    } = req.query;

    const matchStage = {
      status: "open",
      companyId: { $type: "objectId" }, // 🔥 ignore broken string records
    };

    // 🔎 Keyword Search
    if (keyword?.trim()) {
      matchStage.$or = [
        { title: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } },
      ];
    }

    // 📍 Filters
    if (location) matchStage.location = location;
    if (jobType) matchStage.jobType = jobType;
    if (experienceLevel) matchStage.experienceLevel = experienceLevel;

    // 💰 Salary Filter
    if (minSalary || maxSalary) {
      matchStage.$expr = {
        $and: [
          ...(minSalary ? [{ $gte: ["$salaryMax", Number(minSalary)] }] : []),
          ...(maxSalary ? [{ $lte: ["$salaryMin", Number(maxSalary)] }] : []),
        ],
      };
    }

    // 🛠 Skills Filter
    if (skills) {
      const skillsArray = Array.isArray(skills) ? skills : skills.split(",");

      matchStage.skillsRequired = { $in: skillsArray };
    }

    const skip = (Number(page) - 1) * Number(limit);

    const sortOption =
      sort === "salary" ? { salaryMax: -1 } : { createdAt: -1 };

    const result = await Job.aggregate([
      { $match: matchStage },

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

      { $sort: sortOption },

      {
        $facet: {
          data: [{ $skip: skip }, { $limit: Number(limit) }],
          totalCount: [{ $count: "count" }],
        },
      },
    ]);

    res.json({
      jobs: result[0]?.data || [],
      total: result[0]?.totalCount[0]?.count || 0,
      page: Number(page),
      limit: Number(limit),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
/*
========================================
GET SINGLE JOB (Aggregation)
========================================
*/
export const getSingleJob = async (req, res) => {
  try {
    const jobId = new mongoose.Types.ObjectId(req.params.id);

    const job = await Job.aggregate([
      { $match: { _id: jobId } },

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
          from: "applications",
          localField: "_id",
          foreignField: "jobId",
          as: "applications",
        },
      },

      {
        $addFields: {
          totalApplicants: { $size: "$applications" },
        },
      },
    ]);

    if (!job.length) {
      return res.status(404).json({ message: "Job not found" });
    }

    res.json(job[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
