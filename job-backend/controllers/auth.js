const bcryptjs = require("bcryptjs");
const { validationResult } = require("express-validator");
const jwt = require("jsonwebtoken");

const User = require("../models/user");
const Job = require("../models/job");

exports.signup = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const error = new Error("Validation failed");
    error.statusCode = 422;
    error.data = errors.array().map(({ msg, param, location }) => ({ msg, param, location }));
    throw error;
  }

  const password = req.body.password;

  bcryptjs
    .hash(password, 12)
    .then((hashedPw) => {
      const { name, email, age, mobile, gender, qualification, experience, role } = req.body;
      const newUser = new User({
        name, email, age, mobile, gender, qualification, experience, role,
        password: hashedPw,
      });
      return newUser.save();
    })
    .then((user) => {
      const token = jwt.sign(
        {
          userId: user._id.toString(),
          userName: user.name,
          role: user.role,
        },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
      );
      res.status(201).json({ message: "Registered Successfully!", token: token });
    })
    .catch((err) => {
      if (!err.statusCode) {
        err.statusCode = 500;
      }
      next(err);
    });
};

exports.login = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const error = new Error("Validation Failed");
    error.statusCode = 422;
    error.data = errors.array().map(({ msg, param, location }) => ({ msg, param, location }));
    throw error;
  }
  const email = req.body.email;
  const password = req.body.password;
  let loadedUser;

  User.findOne({ email: email })
    .then((user) => {
      if (!user) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401;
        throw error;
      }
      loadedUser = user;
      return bcryptjs.compare(password, user.password);
    })
    .then((isEqual) => {
      if (!isEqual) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401;
        throw error;
      }
      const selected = req.body.accountRole;
      if (!selected || selected !== loadedUser.role) {
        const error = new Error("These credentials do not match the selected role. Switch to the correct role tab to sign in.");
        error.statusCode = 403;
        throw error;
      }
      const token = jwt.sign(
        {
          userId: loadedUser._id.toString(),
          userName: loadedUser.name,
          role: loadedUser.role,
        },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
      );

      res.status(200).json({
        message: "Login Successful",
        token: token,
      });
    })
    .catch((err) => {
      if (!err.statusCode) {
        err.statusCode = 500;
      }
      next(err);
    });
};
