const User = require("../models/user");

exports.isAuthorized = (req, res, next) => {
  User.findById(req.userId)
    .then((user) => {
      if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
      }
      req.role = user.role;
      next();
    })
    .catch((err) => {
      if (!err.statusCode) {
        err.statusCode = 500;
      }
      return next(err);
    });
};

function requireRole(expectedRole) {
  return (req, res, next) => {
    if (req.role === expectedRole) return next();
    const error = new Error("Not Authorized");
    error.statusCode = 403;
    return next(error);
  };
}

exports.isAdmin = requireRole("Admin");
exports.isProvider = requireRole("Job Provider");
exports.isUser = requireRole("User");