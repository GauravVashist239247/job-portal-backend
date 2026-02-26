import express from "express";
import { register, login, logout } from "../controllers/auth.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { getProfile, updateProfile } from "../controllers/user.controller.js";
// import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);

router.get("/users/me", protect, getProfile);
router.patch("/users/me", protect, updateProfile);

export default router;
