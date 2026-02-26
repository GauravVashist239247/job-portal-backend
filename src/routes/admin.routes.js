import express from "express";
import { getAllUsers, deleteUser } from "../controllers/admin.controller.js";

import { protect, authorizeRoles } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/users", protect, authorizeRoles("admin"), getAllUsers);

router.delete("/users/:id", protect, authorizeRoles("admin"), deleteUser);

export default router;
