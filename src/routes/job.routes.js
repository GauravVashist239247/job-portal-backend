import express from "express";
import {
  searchJobs,
  getSingleJob,
  createJob,
  updateJob,
  deleteJob,
} from "../controllers/job.controller.js";

import { protect, authorizeRoles } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", searchJobs);
router.get("/:id", getSingleJob);

router.post("/", protect, authorizeRoles("employer"), createJob);

router.put("/:id", protect, authorizeRoles("employer"), updateJob);

router.delete("/:id", protect, authorizeRoles("employer", "admin"), deleteJob);

export default router;
