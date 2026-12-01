const { validationResult } = require("express-validator");
const fs = require("fs");
const path = require("path");

const Job = require("../models/job");
const Applicant = require("../models/applicant");
const User = require("../models/user");

const { clearResume } = require("../util/helper");

async function attachJobApplicantStats(jobs) {
  if (!jobs.length) return [];
  const jobIds = jobs.map((j) => j._id);
  const rows = await Applicant.aggregate([
    { $match: { jobId: { $in: jobIds } } },
    { $project: { jobId: 1, status: { $ifNull: ["$status", "Applied"] } } },
  ]);
  const statsMap = new Map();
  for (const r of rows) {
    const key = String(r.jobId);
    const cur = statsMap.get(key) || {
      applicantCount: 0,
      appliedCount: 0,
      shortlistedCount: 0,
      rejectedCount: 0,
    };
    cur.applicantCount += 1;
    const s = r.status.toLowerCase();
    if (s.includes("reject")) cur.rejectedCount += 1;
    else if (s.includes("shortlist") || s.includes("interview")) cur.shortlistedCount += 1;
    else cur.appliedCount += 1;
    statsMap.set(key, cur);
  }
  return jobs.map((job) => ({
    ...job,
    ...(statsMap.get(String(job._id)) || {
      applicantCount: 0,
      appliedCount: 0,
      shortlistedCount: 0,
      rejectedCount: 0,
    }),
  }));
}

exports.getStats = async (req, res, next) => {
  try {
    const weekAgo = new Date(Date.now() - 7 * 86400000);
    const [jobsCount, recentWeekJobsCount, applicants, recentApplicants] = await Promise.all([
      Job.countDocuments({ providerId: req.userId }),
      Job.countDocuments({ providerId: req.userId, createdAt: { $gte: weekAgo } }),
      Applicant.find({ providerId: req.userId }).select("status").lean(),
      Applicant.find({ providerId: req.userId })
        .sort({ _id: -1 })
        .limit(6)
        .populate("userId", "name email qualification experience")
        .populate("jobId", "title company")
        .lean(),
    ]);
    const applicantsCount = applicants.length;
    const shortlistedCount = applicants.filter((a) =>
      (a.status || "").toLowerCase().includes("shortlist")
    ).length;
    const appliedPendingCount = applicants.filter((a) =>
      (a.status || "").toLowerCase().startsWith("applied")
    ).length;
    return res.status(200).json({
      message: "Successfully fetched the stats",
      stats: {
        jobsCount,
        recentWeekJobsCount,
        applicantsCount,
        shortlistedCount,
        appliedPendingCount,
      },
      recentApplicants,
    });
  } catch (err) {
    if (!err.statusCode) err.statusCode = 500;
    next(err);
  }
};

exports.getRecents = (req, res, next) => {
  Job.find({ providerId: req.userId })
    .sort({ createdAt: -1 })
    .limit(5)
    .lean()
    .then(attachJobApplicantStats)
    .then((jobs) => {
      return res.status(200).json({
        message: "Successfully fetched the recent jobs",
        recentJobs: jobs,
      });
    })
    .catch((err) => {
      if (!err.statusCode) {
        err.statusCode = 500;
      }
      next(err);
    });
};

exports.getJobs = (req, res, next) => {
  Job.find({ providerId: req.userId })
    .sort({ createdAt: -1 })
    .lean()
    .then(attachJobApplicantStats)
    .then((jobs) => {
      res.status(200).json({
        message: "Fetched the list of jobs",
        jobs: jobs,
      });
    })
    .catch((err) => {
      if (!err.statusCode) {
        err.statusCode = 500;
      }
      next(err);
    });
};

exports.addJob = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const error = new Error("Validation failed");
    error.statusCode = 422;
    error.data = errors.array();
    throw error;
  }

  const newJob = new Job({
    ...req.body,
    providerId: req.userId,
  });
  let jobId;
  newJob
    .save()
    .then((job) => {
      jobId = job._id;
      return User.findById(req.userId);
    })
    .then((user) => {
      user.jobsPosted.push(jobId);
      return user.save();
    })
    .then((result) => {
      res.status(201).json({ message: "Job Added Successfully" });
    })
    .catch((err) => {
      if (!err.statusCode) {
        err.statusCode = 500;
      }
      next(err);
    });
};

exports.getJob = (req, res, next) => {
  const jobId = req.params.jobId;

  Job.findOne({ _id: jobId, providerId: req.userId })
    .lean()
    .then((job) => {
      if (!job) {
        const error = new Error("Job not found");
        error.statusCode = 404;
        throw error;
      }
      res
        .status(200)
        .json({ message: "Fetched the job Successfully", job: job });
    })
    .catch((err) => {
      if (!err.statusCode) {
        err.statusCode = 500;
      }
      next(err);
    });
};

exports.editJob = (req, res, next) => {
  const jobId = req.params.jobId;
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const error = new Error("Validation failed");
    error.statusCode = 422;
    error.data = errors.array();
    throw error;
  }

  Job.findOneAndUpdate({ _id: jobId, providerId: req.userId }, req.body, {
    useFindAndModify: false,
  })
    .then((data) => {
      if (!data) {
        res.status(404).json({
          message: `Cannot update job with id=${jobId}. Maybe job was not found!`,
        });
      } else res.status(200).json({ message: "Job was updated successfully." });
    })
    .catch((err) => {
      if (!err.statusCode) {
        err.statusCode = 500;
      }
      next(err);
    });
};

exports.deleteJob = (req, res, next) => {
  const jobId = req.params.jobId;
  let resumes = [];
  let applicants = [];

  Job.findOneAndDelete({ _id: jobId, providerId: req.userId })
    .then((data) => {
      if (!data) {
        const error = new Error("Cannot delete job. Job not found!");
        error.statusCode = 404;
        throw error;
      }
      return User.findOneAndUpdate(
        { _id: req.userId },
        { $pull: { jobsPosted: jobId } }
      );
    })
    .then((result) => {
      return Applicant.find({ jobId: jobId, providerId: req.userId }).then(
        (docs) => {
          docs.forEach((doc) => resumes.push(doc.resume));
          docs.forEach((doc) => applicants.push(doc._id));
        }
      );
    })
    .then((result) => {
      return Applicant.deleteMany({ _id: { $in: applicants } });
    })
    .then((result) => {
      resumes.forEach((resume) => clearResume(resume));
      res.json({
        message: "Job record was deleted successfully!",
      });
    })
    .catch((err) => {
      if (!err.statusCode) {
        err.statusCode = 500;
      }
      next(err);
    });
};

exports.getApplicantsForJob = (req, res, next) => {
  const jobId = req.params.jobId;
  const providerId = req.userId;

  Applicant.find({
    providerId: providerId,
    jobId: jobId,
    status: { $regex: "Applied", $options: "i" },
  })
    .populate("userId", "name")
    .lean()

    .then((applicants) => {
      if (!applicants) {
        return res
          .status(200)
          .json({ message: "Looks like no one has applied yet!" });
      }
      return res.status(200).json({
        message: "Successfully fetched the applicants",
        applicants: applicants,
      });
    })
    .catch((err) => {
      if (!err.statusCode) {
        err.statusCode = 500;
      }
      next(err);
    });
};
exports.getShortlistsForJob = (req, res, next) => {
  const jobId = req.params.jobId;
  const providerId = req.userId;

  Applicant.find({
    providerId: providerId,
    jobId: jobId,
    status: { $regex: "Shortlisted", $options: "i" },
  })
    .populate("userId", "name email")
    .lean()

    .then((applicants) => {
      if (!applicants) {
        return res
          .status(200)
          .json({ message: "Looks like no one has been shortlisted yet!" });
      }
      return res.status(200).json({
        message: "Successfully fetched the applicants",
        shortlists: applicants,
      });
    })
    .catch((err) => {
      if (!err.statusCode) {
        err.statusCode = 500;
      }
      next(err);
    });
};

exports.getApplicantResume = (req, res, next) => {
  const applicantId = req.params.applicantItemId;
  Applicant.findOne({ _id: applicantId, providerId: req.userId })
    .lean()
    .then((applicant) => {
      if (!applicant) {
        return res.status(404).json({ message: "Applicant not found" });
      }
      const resumeFile = applicant.resume;
      const resumePath = path.join(resumeFile);
      fs.readFile(resumePath, (err, data) => {
        if (err) {
          return next(err);
        }
        res.setHeader("Content-type", "application/pdf");
        res.send(data);
      });
    })
    .catch((err) => {
      if (!err.statusCode) {
        err.statusCode = 500;
      }
      next(err);
    });
};

exports.shortlistApplicant = (req, res, next) => {
  const applicantItemId = req.params.applicantItemId;
  Applicant.findById({ _id: applicantItemId })
    .then((applicant) => {
      if (!applicant) {
        const error = new Error("Applicant not found");
        error.statusCode = 404;
        throw error;
      }
      if (applicant.providerId.toString() !== req.userId.toString()) {
        const error = new Error("You are unauthorized to do the action!");
        error.statusCode = 401;
        throw error;
      }
      if (applicant.status === "Shortlisted") {
        const error = new Error("Already shortlisted!");
        error.statusCode = 409;
        throw error;
      }
      applicant.status = "Shortlisted";
      return applicant.save();
    })
    .then((result) => {
      res.status(200).json({ message: "Shortlisted the candidate!" });
    })
    .catch((err) => {
      // console.log(err);
      next(err);
    });
};

exports.rejectApplicant = (req, res, next) => {
  const applicantItemId = req.params.applicantItemId;

  Applicant.findById(applicantItemId)
    .then((applicant) => {
      if (!applicant) {
        const error = new Error("Applicant not found");
        error.statusCode = 404;
        throw error;
      }
      if (req.userId.toString() !== applicant.providerId.toString()) {
        const error = new Error("You are unauthorized to do the action!");
        error.statusCode = 401;
        throw error;
      }
      applicant.status = "Rejected";
      return applicant.save();
    })
    .then((result) => {
      return res
        .status(200)
        .json({ message: "Applicant rejected successfully!" });
    })
    .catch((err) => {
      if (!err.statusCode) {
        err.statusCode = 500;
      }
      next(err);
    });
};
