const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  const authorization = req.get("Authorization") || "";
  const match = /^Bearer\s+(\S+)$/i.exec(authorization);
  if (!match) {
    return res.status(401).json({ message: "Sign in to continue." });
  }

  let claims;
  try {
    claims = jwt.verify(match[1], process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch {
    return res.status(401).json({ message: "Your session is invalid or expired. Sign in again." });
  }

  if (typeof claims.userId !== "string") {
    return res.status(401).json({ message: "Sign in to continue." });
  }

  req.userId = claims.userId;
  next();
};
