const express = require("express");
const { body } = require("express-validator");

const profile = require("../controllers/profile");
const userController = require("../controllers/user");

const isAuthenticated = require("../middleware/is-authenticated");
const isApply = require("../middleware/is-apply");
const { isAuthorized, isUser } = require("../middleware/is-authorized");

const router = express.Router();
const userAccess = [isAuthenticated, isAuthorized, isUser];

router.get("/public-jobs", userController.getPublicJobs);

router.get(
  "/jobsAvailable",
  userAccess,
  userController.getAvailableJobs
);
router.get(
  "/jobsApplied",
  userAccess,
  userController.getAppliedJobs
);

router.post(
  "/apply/:jobId",
  userAccess,
  isApply,
  userController.applyJob
);

router.get("/profile", userAccess, profile.get);
router.patch("/profile", userAccess, [
  body("name").isString().bail().trim().isLength({ min: 1, max: 120 }).withMessage("Enter your name."),
  body("mobile").isString().bail().trim().matches(/^\d{10}$/).withMessage("Enter a 10-digit mobile number."),
  body("qualification").isString().bail().trim().isLength({ min: 1, max: 120 }).withMessage("Enter your qualification."),
  body("experience").isString().bail().trim().isLength({ max: 120 }).withMessage("Use up to 120 characters for experience."),
], profile.update);

module.exports = router;
