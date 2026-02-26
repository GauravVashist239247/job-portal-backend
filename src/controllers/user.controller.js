// controllers/user.controller.js
import { User } from "../models/user.model.js";

export const getProfile = async (req, res) => {
  res.json(req.user);
};
export const updateProfile = async (req, res) => {
  try {
    const { name, profileImage } = req.body;

    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Only update provided fields (PATCH behavior)
    if (name !== undefined) user.name = name;
    if (profileImage !== undefined) user.profileImage = profileImage;

    await user.save();

    res.status(200).json({
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update profile",
      error: error.message,
    });
  }
};
