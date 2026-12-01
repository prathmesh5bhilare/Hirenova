const { validationResult } = require("express-validator");
const bcryptjs = require("bcryptjs");

const User = require("../models/user");
const Job = require("../models/job");
const Applicant = require("../models/applicant");
const { clearResume } = require("../util/helper");

exports.getStats = async (req, res, next) => {
  try {
    const monthAgo = new Date(Date.now() - 30 * 86400000);
    const [
      providerCount,
      seekerCount,
      adminCount,
      recentUsersCount,
      jobCount,
      verifiedJobsCount,
      verifiedProvidersCount,
      applicantCount,
      shortlistedCount,
      jobsForCompanies,
      recentUsersSeries,
      recentJobsSeries,
    ] = await Promise.all([
      User.countDocuments({ role: "Job Provider" }),
      User.countDocuments({ role: "User" }),
      User.countDocuments({ role: "Admin" }),
      User.countDocuments({ createdAt: { $gte: monthAgo } }),
      Job.countDocuments(),
      Job.countDocuments({ verified: true }),
      User.countDocuments({ role: "Job Provider", verified: true }),
      Applicant.countDocuments(),
      Applicant.countDocuments({ status: { $regex: "Shortlisted", $options: "i" } }),
      Job.distinct("company"),
      User.find().select("createdAt role").lean(),
      Job.find().select("createdAt").lean(),
    ]);

    const totalUsers = providerCount + seekerCount + adminCount;
    const distinctCompanies = jobsForCompanies.filter(Boolean).length;
    const verifiedCompaniesCount = Math.max(verifiedProvidersCount, distinctCompanies);
    const pendingJobsCount = Math.max(0, jobCount - verifiedJobsCount);
    const pendingProvidersCount = Math.max(0, providerCount - verifiedProvidersCount);
    const pendingReviewsCount = pendingJobsCount + pendingProvidersCount;
    const placementRate = applicantCount
      ? Number(((shortlistedCount / applicantCount) * 100).toFixed(1))
      : 0;

    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        key: `${d.getFullYear()}-${d.getMonth()}`,
        label: d.toLocaleString("en-US", { month: "short" }),
        signups: 0,
        hires: 0,
      });
    }
    const monthMap = new Map(months.map((m) => [m.key, m]));
    for (const u of recentUsersSeries) {
      const d = u.createdAt ? new Date(u.createdAt) : now;
      const bucket = monthMap.get(`${d.getFullYear()}-${d.getMonth()}`);
      if (bucket) bucket.signups += 1;
    }
    for (const j of recentJobsSeries) {
      const d = j.createdAt ? new Date(j.createdAt) : now;
      const bucket = monthMap.get(`${d.getFullYear()}-${d.getMonth()}`);
      if (bucket) bucket.hires += 1;
    }

    res.json({
      message: "Successfully fetched stats",
      stats: {
        jobCount,
        providerCount,
        applicantCount,
        seekerCount,
        totalUsers,
        recentUsersCount,
        verifiedCompaniesCount,
        verifiedJobsCount,
        pendingReviewsCount,
        shortlistedCount,
        placementRate,
        monthlyActivity: months,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getRecent = async (req, res, next) => {
  try {
    const [recentUsers, recentJobs] = await Promise.all([
      User.find({ _id: { $ne: req.userId } })
        .select("-password")
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
      Job.find().sort({ createdAt: -1 }).limit(8).lean(),
    ]);
    res.json({ message: "Successfully fetched recent stats", recentUsers, recentJobs });
  } catch (error) {
    next(error);
  }
};

exports.getUsers = (req, res, next) => {
  User.find({ _id: { $ne: req.userId } })
    .select("-password")
    .sort({ createdAt: -1 })
    .lean()
    .then((users) => {
      res.status(200).json({
        message: "Fetched the list of users",
        users: users,
      });
    })
    .catch((err) => {
      if (!err.statusCode) {
        err.statusCode = 500;
      }
      next(err);
    });
};

exports.postUser = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const error = new Error("Validation failed");
    error.statusCode = 422;
    error.data = errors.array();
    throw error;
  }

  const password = req.body.password;

  bcryptjs
    .hash(password, 12)
    .then((hashedPw) => {
      const newUser = new User({ ...req.body, password: hashedPw });
      return newUser.save();
    })
    .then(() => {
      res.status(201).json({ message: "User Added Successfully!" });
    })
    .catch((err) => {
      if (!err.statusCode) {
        err.statusCode = 500;
      }
      next(err);
    });
};

exports.getUser = (req, res, next) => {
  const userId = req.params.userId;

  User.findById(userId)
    .select("-password")
    .lean()
    .then((user) => {
      if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
      }
      res
        .status(200)
        .json({ message: "Fetched the user Successfully", user: user });
    })
    .catch((err) => {
      if (!err.statusCode) {
        err.statusCode = 500;
      }
      next(err);
    });
};

exports.editUser = (req, res, next) => {
  const userId = req.params.userId;
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const error = new Error("Validation failed");
    error.statusCode = 422;
    error.data = errors.array();
    throw error;
  }

  if (userId === req.userId) {
    const error = new Error("Cannot edit the current User");
    error.statusCode = 401;
    throw error;
  }

  User.findByIdAndUpdate(userId, req.body, { useFindAndModify: false })
    .then((data) => {
      if (!data) {
        res.status(404).json({
          message: `Cannot update user with id=${userId}. Maybe user was not found!`,
        });
      } else {
        res.status(200).json({ message: "User was updated successfully." });
      }
    })
    .catch((err) => {
      if (!err.statusCode) {
        err.statusCode = 500;
      }
      next(err);
    });
};

exports.deleteUser = (req, res, next) => {
  const userId = req.params.userId;

  if (userId === req.userId) {
    const error = new Error("Cannot delete the current User");
    error.statusCode = 401;
    throw error;
  }

  let jobs;
  let role;
  let resumes = [];
  let applicants = [];

  User.findById(userId)
    .then((user) => {
      if (!user) {
        const error = new Error("Cannot delete user. User not found!");
        error.statusCode = 404;
        throw error;
      }
      role = user.role;
      if (role === "Job Provider") {
        jobs = user.jobsPosted;
      }
      return User.findByIdAndDelete(userId);
    })
    .then(() => {
      if (role === "Job Provider") {
        return Job.deleteMany({ _id: { $in: jobs } });
      }
    })
    .then(() => {
      if (role === "Job Provider") {
        return Applicant.find({ providerId: userId }).then((docs) => {
          docs.forEach((doc) => {
            resumes.push(doc.resume);
            applicants.push(doc._id);
          });
        });
      }
      if (role === "User") {
        return Applicant.find({ userId: userId }).then((docs) => {
          docs.forEach((doc) => {
            resumes.push(doc.resume);
            applicants.push(doc._id);
          });
        });
      }
    })
    .then(() => {
      return Applicant.deleteMany({ _id: { $in: applicants } });
    })
    .then(() => {
      resumes.forEach((resume) => clearResume(resume));
      res.json({
        message: "User record was deleted successfully!",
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
  Job.find()
    .sort({ createdAt: -1 })
    .lean()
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

  let jobId;

  const newJob = new Job({ ...req.body, providerId: req.userId });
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
    .then(() => {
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

  Job.findById(jobId)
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

  Job.findByIdAndUpdate(jobId, req.body, { useFindAndModify: false })
    .then((data) => {
      if (!data) {
        res.status(404).json({
          message: `Cannot update job with id=${jobId}. Maybe job was not found!`,
        });
      } else {
        res.status(200).json({ message: "Job was updated successfully." });
      }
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
  let providerId;
  let resumes = [];
  let applicants = [];

  Job.findById(jobId)
    .then((job) => {
      if (!job) {
        const error = new Error("Cannot delete job. Job not found!");
        error.statusCode = 404;
        throw error;
      }
      providerId = job.providerId;
      return Job.findByIdAndDelete(jobId);
    })
    .then(() => {
      return User.findByIdAndUpdate(
        { _id: providerId },
        { $pull: { jobsPosted: jobId } }
      );
    })
    .then(() => {
      return Applicant.find({ jobId: jobId }).then((docs) => {
        docs.forEach((doc) => resumes.push(doc.resume));
        docs.forEach((doc) => applicants.push(doc._id));
      });
    })
    .then(() => {
      return Applicant.deleteMany({ _id: { $in: applicants } });
    })
    .then(() => {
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

exports.approveJob = async (req, res, next) => {
  try {
    const job = await Job.findByIdAndUpdate(
      req.params.jobId,
      { verified: true, flagged: false },
      { new: true }
    );
    if (!job) return res.status(404).json({ message: "Job not found." });
    res.status(200).json({ message: "Job listing approved!", job });
  } catch (error) {
    next(error);
  }
};

exports.approveUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { verified: true },
      { new: true }
    ).select("-password");
    if (!user) return res.status(404).json({ message: "User not found." });
    res.status(200).json({ message: "Account approved & verified!", user });
  } catch (error) {
    next(error);
  }
};
