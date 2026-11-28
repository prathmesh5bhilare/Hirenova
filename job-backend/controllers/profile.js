const { validationResult } = require("express-validator");
const User = require("../models/user");

const fields = "name email mobile qualification experience";

exports.get = async (req, res, next) => {
  try {
    const profile = await User.findById(req.userId).select(fields);
    if (!profile) return res.status(404).json({ message: "Profile not found." });
    res.json({ profile });
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ message: errors.array()[0].msg });
  }
  const { name, mobile, qualification, experience } = req.body;
  try {
    const profile = await User.findByIdAndUpdate(
      req.userId,
      { name, mobile, qualification, experience },
      { new: true, runValidators: true }
    ).select(fields);
    if (!profile) return res.status(404).json({ message: "Profile not found." });
    res.json({ profile });
  } catch (error) {
    next(error);
  }
};
