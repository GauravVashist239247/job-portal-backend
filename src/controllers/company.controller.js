import mongoose from "mongoose";
import { Company } from "../models/company.model.js";

/*
========================================
CREATE COMPANY (Employer)
========================================
*/
export const createCompany = async (req, res) => {
  try {
    const { companyName, description, website, location, logo } = req.body;

    if (!companyName) {
      return res.status(400).json({
        message: "Company name is required",
      });
    }

    // Prevent duplicate company per employer
    const existingCompany = await Company.findOne({
      userId: req.user._id,
    });

    if (existingCompany) {
      return res.status(400).json({
        message: "You already created a company",
      });
    }

    const company = await Company.create({
      companyName,
      description,
      website,
      location,
      logo,
      userId: req.user._id,
    });

    res.status(201).json({
      message: "Company created successfully",
      company,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create company",
      error: error.message,
    });
  }
};

/*
========================================
GET MY COMPANY (Employer)
========================================
*/
export const getMyCompany = async (req, res) => {
  try {
    const company = await Company.findOne({
      userId: req.user._id,
    }).populate("userId", "name email");

    if (!company) {
      return res.status(404).json({
        message: "Company not found",
      });
    }

    res.status(200).json(company);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch company",
      error: error.message,
    });
  }
};

/*
========================================
GET SINGLE COMPANY (Public)
========================================
*/
export const getCompany = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid company ID",
      });
    }

    const company = await Company.findById(req.params.id)
      .populate("userId", "name email")
      .lean();

    if (!company) {
      return res.status(404).json({
        message: "Company not found",
      });
    }

    res.status(200).json(company);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch company",
      error: error.message,
    });
  }
};

/*
========================================
UPDATE COMPANY (Employer - PATCH)
========================================
*/
export const updateCompany = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid company ID",
      });
    }

    const company = await Company.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!company) {
      return res.status(404).json({
        message: "Company not found or unauthorized",
      });
    }

    // Allowed fields only
    const allowedFields = [
      "companyName",
      "description",
      "website",
      "location",
      "logo",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        company[field] = req.body[field];
      }
    });

    await company.save();

    res.status(200).json({
      message: "Company updated successfully",
      company,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update company",
      error: error.message,
    });
  }
};

/*
========================================
DELETE COMPANY (Employer)
========================================
*/
export const deleteCompany = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid company ID",
      });
    }

    const company = await Company.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!company) {
      return res.status(404).json({
        message: "Company not found or unauthorized",
      });
    }

    res.status(200).json({
      message: "Company deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete company",
      error: error.message,
    });
  }
};
