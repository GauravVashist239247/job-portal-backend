import express from "express";
import {
  createCompany,
  updateCompany,
  getCompany,
  getMyCompany,
  deleteCompany,
} from "../controllers/company.controller.js";

import { protect, authorizeRoles } from "../middleware/auth.middleware.js";

const router = express.Router();

/*
========================================
EMPLOYER ROUTES
========================================
*/

// Create company (Employer only)
router.post("/", protect, authorizeRoles("employer"), createCompany);

// Get my company
router.get("/my", protect, authorizeRoles("employer"), getMyCompany);

// Update company by ID
router.patch("/:id", protect, authorizeRoles("employer"), updateCompany);

// Delete company
router.delete("/:id", protect, authorizeRoles("employer"), deleteCompany);

/*
========================================
PUBLIC ROUTE
========================================
*/

// Get single company by ID
router.get("/:id", getCompany);

export default router;
