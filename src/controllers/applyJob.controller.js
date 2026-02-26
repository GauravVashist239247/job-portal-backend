import { Application } from "../models/application.model.js";

export const applyJob = async (req, res) => {
  const { jobId, coverLetter } = req.body;

  const application = await Application.create({
    jobId,
    applicantId: req.user._id,
    resume: req.body.resume,
    coverLetter,
  });

  res.status(201).json(application);
};
