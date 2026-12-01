const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const jobSchema = new Schema(
  {
    skills: [String],
    industry: String,
    employeeRange: String,
    experienceRange: String,
    employmentType: String,
    workMode: String,
    salaryMinLpa: { type: Number, min: 0 },
    salaryMaxLpa: { type: Number, min: 0 },
    verified: { type: Boolean, default: false },
    flagged: { type: Boolean, default: false },
    company: { type: String, trim: true },
    location: { type: String, trim: true },
    packageLpa: { type: Number, min: 0 },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    startDate: {
      type: String,
      required: true,
    },
    endDate: {
      type: String,
      required: true,
    },
    providerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Job", jobSchema);

