import express from "express";
import {
  applyJob,
  getApplicationsForEmployer,
} from "../controllers/application.controller.js";

import { protect, authorizeRoles } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/apply", protect, applyJob);

router.get("/employer", protect, getApplicationsForEmployer);

export default router;
