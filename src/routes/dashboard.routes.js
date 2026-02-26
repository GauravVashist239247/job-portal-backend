import express from "express";
import {
  employerDashboard,
  jobSeekerDashboard,
  adminDashboard,
} from "../controllers/dashboard.controller.js";

import { protect, authorizeRoles } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/employer", protect, authorizeRoles("employer"), employerDashboard);

router.get(
  "/jobseeker",
  protect,
  authorizeRoles("jobseeker"),
  jobSeekerDashboard,
);

router.get("/admin", protect, authorizeRoles("admin"), adminDashboard);

export default router;
