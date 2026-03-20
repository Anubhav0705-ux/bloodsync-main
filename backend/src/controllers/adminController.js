const asyncHandler = require("../utils/asyncHandler");
const User = require("../models/User");
const DonorProfile = require("../models/DonorProfile");
const { successResponse, errorResponse } = require("../utils/apiResponse");

// GET /api/admin/users
const getAllUsersForAdmin = asyncHandler(async (req, res) => {
  const users = await User.find({})
    .select("-password")
    .sort({ createdAt: -1 });

  const donorProfiles = await DonorProfile.find({}).lean();
  const donorProfileMap = new Map(
    donorProfiles.map((profile) => [String(profile.userId), profile])
  );

  const mergedUsers = users.map((user) => {
    const donorProfile = donorProfileMap.get(String(user._id));

    return {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone || "",
      city: user.city || "",
      bloodGroup: donorProfile?.bloodGroup || "",
      verificationStatus: donorProfile?.verificationStatus || "pending",
      identityProofName: donorProfile?.idProofUrl ? "Uploaded Document" : "",
      identityProofData: donorProfile?.idProofUrl || "",
    };
  });

  return successResponse(res, 200, "Users fetched successfully", mergedUsers);
});

// PUT /api/admin/verify/:id
const verifyUserByAdmin = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const allowedStatuses = ["pending", "verified", "rejected", "needs_update"];
  if (!allowedStatuses.includes(status)) {
    return errorResponse(res, 400, "Invalid verification status");
  }

  const user = await User.findById(id);
  if (!user) {
    return errorResponse(res, 404, "User not found");
  }

  if (user.role !== "donor") {
    return errorResponse(res, 400, "Only donor accounts can be verified");
  }

  const donorProfile = await DonorProfile.findOne({ userId: user._id });
  if (!donorProfile) {
    return errorResponse(res, 404, "Donor profile not found");
  }

  donorProfile.verificationStatus = status;
  await donorProfile.save();

  return successResponse(res, 200, "User verification updated successfully", {
    id: String(user._id),
    verificationStatus: donorProfile.verificationStatus,
  });
});

const HospitalProfile = require("../models/HospitalProfile");

// GET /api/admin/stats
const getAdminStats = asyncHandler(async (req, res) => {
  const totalUsers = await User.countDocuments();
  const totalDonors = await User.countDocuments({ role: "donor" });
  const totalHospitals = await User.countDocuments({ role: "hospital" });
  const totalAdmins = await User.countDocuments({ role: "admin" });

  const pendingVerifications = await DonorProfile.countDocuments({
    verificationStatus: "pending",
  });

  const verifiedDonors = await DonorProfile.countDocuments({
    verificationStatus: "verified",
  });

  const rejectedDonors = await DonorProfile.countDocuments({
    verificationStatus: "rejected",
  });

  const needsUpdateDonors = await DonorProfile.countDocuments({
    verificationStatus: "needs_update",
  });

  return successResponse(res, 200, "Admin stats fetched successfully", {
    totalUsers,
    totalDonors,
    totalHospitals,
    totalAdmins,
    pendingVerifications,
    verifiedDonors,
    rejectedDonors,
    needsUpdateDonors,
  });
});

module.exports = {
  getAllUsersForAdmin,
  verifyUserByAdmin,
  getAdminStats,
};