const express = require("express");
const { body } = require("express-validator");

const providerController = require("../controllers/provider");

const isAuthenticated = require("../middleware/is-authenticated");
const { isAuthorized, isProvider } = require("../middleware/is-authorized");

const router = express.Router();
const providerAccess = [isAuthenticated, isAuthorized, isProvider];

// job routes

router.get(
  "/dashboard-stats",
  providerAccess,
  providerController.getStats
);

router.get(
  "/dashboard-recents",
  providerAccess,
  providerController.getRecents
);

router.get(
  "/jobs",
  providerAccess,
  providerController.getJobs
);

router.post(
  "/add-job",
  providerAccess,
  [
    body("title").trim().not().isEmpty(),
    body("description").trim().not().isEmpty(),
    body("startDate").trim().not().isEmpty(),
    body("endDate").trim().not().isEmpty(),
    body("category").trim().not().isEmpty(),
  ],
  providerController.addJob
);

router.get(
  "/jobs/:jobId",
  providerAccess,
  providerController.getJob
);

router.put(
  "/edit-job/:jobId",
  providerAccess,
  [
    body("title").trim().not().isEmpty(),
    body("description").trim().not().isEmpty(),
    body("startDate").trim().not().isEmpty(),
    body("endDate").trim().not().isEmpty(),
    body("category").trim().not().isEmpty(),
  ],
  providerController.editJob
);

router.delete(
  "/jobs/:jobId",
  providerAccess,
  providerController.deleteJob
);

router.get(
  "/view-applicants/:jobId",
  providerAccess,
  providerController.getApplicantsForJob
);

router.get(
  "/view-shortlists/:jobId",
  providerAccess,
  providerController.getShortlistsForJob
);

router.get(
  "/applicants/view-resume/:applicantItemId",
  providerAccess,
  providerController.getApplicantResume
);

router.patch(
  "/applicants/shortlist/:applicantItemId",
  providerAccess,
  providerController.shortlistApplicant
);
router.patch(
  "/applicants/reject/:applicantItemId",
  providerAccess,
  providerController.rejectApplicant
);

module.exports = router;
