const { validationResult } = require("express-validator");
const User = require("../models/User");
const DonorProfile = require("../models/DonorProfile");
const HospitalProfile = require("../models/HospitalProfile");
const generateToken = require("../utils/generateToken");
const asyncHandler = require("../utils/asyncHandler");
const { successResponse, errorResponse } = require("../utils/apiResponse");

// POST /api/auth/signup
const signup = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return errorResponse(res, 422, "Validation failed", errors.array());
  }

  const { name, email, password, role, phone, city } = req.body;

  const allowedRoles = ["donor", "hospital"];
  if (!allowedRoles.includes(role)) {
    return errorResponse(res, 400, "Invalid role selected");
  }

  const existing = await User.findOne({ email });
  if (existing) {
    return errorResponse(res, 409, "An account with this email already exists");
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
    phone,
    city,
  });

  // Auto-create the corresponding profile
  if (role === "donor") {
    await DonorProfile.create({ userId: user._id });
  } else if (role === "hospital") {
    await HospitalProfile.create({
      userId: user._id,
      hospitalName: name,
      city,
    });
  }

  const token = generateToken(user._id);
  return successResponse(res, 201, "Account created successfully", { token, user });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return errorResponse(res, 422, "Validation failed", errors.array());
  }

  const { email, password } = req.body;

  // Explicitly select password (it's excluded by default)
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    return errorResponse(res, 401, "Invalid email or password");
  }
  if (!user.isActive) {
    return errorResponse(res, 403, "Your account has been deactivated. Contact support.");
  }

  const token = generateToken(user._id);
  user.password = undefined; // strip before sending
  return successResponse(res, 200, "Login successful", { token, user });
});

// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  let profile = null;
  if (user.role === "donor") {
    profile = await DonorProfile.findOne({ userId: user._id });
  } else {
    profile = await HospitalProfile.findOne({ userId: user._id });
  }

  return successResponse(res, 200, "User fetched successfully", { user, profile });
});

module.exports = { signup, login, getMe };
