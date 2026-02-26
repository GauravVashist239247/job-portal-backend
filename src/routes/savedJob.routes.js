// import express from "express";
// import {
//   saveJob,
//   getSavedJobs,
//   removeSavedJob,
// } from "../controllers/savedJob.controller.js";

// import { protect, authorizeRoles } from "../middleware/auth.middleware.js";

// const router = express.Router();

// router.post("/", protect, authorizeRoles("jobseeker"), saveJob);
// router.get("/", protect, authorizeRoles("jobseeker"), getSavedJobs);
// router.delete("/:jobId", protect, authorizeRoles("jobseeker"), removeSavedJob);

// export default router;
