const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { errorResponse } = require("../utils/apiResponse");

const protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }
    if (!token) {
      return errorResponse(res, 401, "Not authorized — no token provided");
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (!user) return errorResponse(res, 401, "User belonging to this token no longer exists");
    if (!user.isActive) return errorResponse(res, 403, "This account has been deactivated");
    req.user = user;
    next();
  } catch (err) {
    if (err.name === "JsonWebTokenError") return errorResponse(res, 401, "Invalid token");
    if (err.name === "TokenExpiredError") return errorResponse(res, 401, "Token has expired");
    next(err);
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return errorResponse(res, 403, `Role '${req.user.role}' is not authorized to access this route`);
  }
  next();
};

module.exports = { protect, authorize };
