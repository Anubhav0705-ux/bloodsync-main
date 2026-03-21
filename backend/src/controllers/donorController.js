const { validationResult } = require("express-validator");
const DonorProfile = require("../models/DonorProfile");
const User = require("../models/User");
const BloodRequest = require("../models/BloodRequest");
const Donation = require("../models/Donation");
const Notification = require("../models/Notification");
const asyncHandler = require("../utils/asyncHandler");
const { successResponse, errorResponse } = require("../utils/apiResponse");



// GET /api/donor/profile
const getProfile = asyncHandler(async (req, res) => {
  const profile = await DonorProfile.findOne({ userId: req.user._id })
    .populate("userId", "-password");
  if (!profile) return errorResponse(res, 404, "Donor profile not found");
  return successResponse(res, 200, "Profile fetched successfully", profile);
});

// PUT /api/donor/profile
const updateProfile = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return errorResponse(res, 422, "Validation failed", errors.array());

  const {
    bloodGroup, age, weight, gender, lastDonationDate,
    availabilityStatus, medicalNotes, emergencyAvailability,
    phone, city,
  } = req.body;

  const profileUpdates = {};
  if (bloodGroup !== undefined) profileUpdates.bloodGroup = bloodGroup;
  if (age !== undefined) profileUpdates.age = age;
  if (weight !== undefined) profileUpdates.weight = weight;
  if (gender !== undefined) profileUpdates.gender = gender;
  if (lastDonationDate !== undefined) profileUpdates.lastDonationDate = lastDonationDate;
  if (availabilityStatus !== undefined) profileUpdates.availabilityStatus = availabilityStatus;
  if (medicalNotes !== undefined) profileUpdates.medicalNotes = medicalNotes;
  if (emergencyAvailability !== undefined) profileUpdates.emergencyAvailability = emergencyAvailability;

  const profile = await DonorProfile.findOneAndUpdate(
    { userId: req.user._id },
    profileUpdates,
    { new: true, runValidators: true }
  );

  // Update user-level fields if provided
  const userUpdates = {};
  if (phone) userUpdates.phone = phone;
  if (city) userUpdates.city = city;
  if (Object.keys(userUpdates).length) {
    await User.findByIdAndUpdate(req.user._id, userUpdates);
  }

  return successResponse(res, 200, "Profile updated successfully", profile);
});

// POST /api/donor/upload-documents
const uploadDocuments = asyncHandler(async (req, res) => {
  const updates = {};

  if (req.files?.idProof?.[0]) {
    updates.idProofUrl = req.files.idProof[0].path;
  }
  if (req.files?.medicalCertificate?.[0]) {
    updates.medicalCertificateUrl = req.files.medicalCertificate[0].path;
  }

  if (!Object.keys(updates).length) {
    return errorResponse(res, 400, "No files were uploaded. Send idProof and/or medicalCertificate");
  }

  // Reset to pending whenever new docs are uploaded
  updates.verificationStatus = "pending";

  const profile = await DonorProfile.findOneAndUpdate(
    { userId: req.user._id },
    updates,
    { new: true }
  );

  return successResponse(res, 200, "Documents uploaded successfully. Verification is pending.", profile);
});

// GET /api/donor/dashboard
const getDashboard = asyncHandler(async (req, res) => {
  const [profile, notifications, recentDonations] = await Promise.all([
    DonorProfile.findOne({ userId: req.user._id }),
    Notification.find({ userId: req.user._id }).sort("-createdAt").limit(5),
    Donation.find({ donorId: req.user._id })
      .populate("hospitalId", "name city")
      .sort("-donationDate")
      .limit(5),
  ]);

  // Calculate next eligible donation date (90-day rule)
  let nextEligibleDate = null;
  let isEligible = true;
  if (profile?.lastDonationDate) {
    const next = new Date(profile.lastDonationDate);
    next.setDate(next.getDate() + 90);
    nextEligibleDate = next;
    isEligible = new Date() >= next;
  }

  return successResponse(res, 200, "Dashboard fetched successfully", {
    user: req.user,
    profile,
    verificationStatus: profile?.verificationStatus || "pending",
    availabilityStatus: profile?.availabilityStatus || "unavailable",
    totalDonations: profile?.totalDonations || 0,
    achievementPoints: profile?.achievementPoints || 0,
    achievements: profile?.achievements || [],
    isEligible,
    nextEligibleDate,
    recentNotifications: notifications,
    recentDonations,
    unreadNotifications: notifications.filter((n) => !n.isRead).length,
  });
});

// GET /api/donor/requests
// GET /api/donor/requests
const getRelevantRequests = asyncHandler(async (req, res) => {
  const [profile, user] = await Promise.all([
    DonorProfile.findOne({ userId: req.user._id }),
    User.findById(req.user._id),
  ]);

  if (!profile) {
    return errorResponse(res, 404, "Donor profile not found");
  }

<<<<<<< HEAD
  if (profile.verificationStatus !== "verified") {
    return successResponse(res, 200, "Matching requests fetched", []);
  }

  const request = await BloodRequest.findOne({
    _id: req.params.id,
    hospitalId: req.user._id,
  })
    .populate("matchedDonors", "name email city phone")
    .populate("respondedDonors", "name email city phone")
    .populate("responses.donorId", "name email city phone")
    .sort({ createdAt: -1 });

  const city = user?.city;
  const sorted = city
=======
  // Only verified donors should receive matching requests
  if (profile.verificationStatus !== "verified") {
    return successResponse(res, 200, "Matching requests fetched", []);
  }

    // Unavailable donors should not receive matching requests
    if (profile.availabilityStatus !== "available") {
      return successResponse(res, 200, "Matching requests fetched", []);
    }

  // Only donors with a blood group can be matched
  if (!profile.bloodGroup) {
    return successResponse(res, 200, "Matching requests fetched", []);
  }

  const requests = await BloodRequest.find({
    bloodGroup: profile.bloodGroup,
    status: { $in: ["pending", "matched", "in_progress"] },
  })
    .populate("hospitalId", "name email city phone")
    .populate("matchedDonors", "name email city phone")
    .populate("respondedDonors", "name email city phone")
    .populate({
      path: "responses.donorId",
      select: "_id name email city phone",
    })
    .sort({ createdAt: -1 });

  const donorCity = user?.city?.trim()?.toLowerCase();

  const sorted = donorCity
>>>>>>> a2aeea4 (Almost Final Commit)
    ? [
        ...requests.filter(
          (r) => r.city?.trim()?.toLowerCase() === donorCity
        ),
        ...requests.filter(
          (r) => r.city?.trim()?.toLowerCase() !== donorCity
        ),
      ]
    : requests;

  return successResponse(res, 200, "Matching requests fetched", sorted);
});

// POST /api/donor/respond/:requestId
// POST /api/donor/respond/:requestId
const respondToRequest = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!["accepted", "declined"].includes(status)) {
    return errorResponse(res, 400, "Status must be either 'accepted' or 'declined'");
  }

  const [request, profile] = await Promise.all([
    BloodRequest.findById(req.params.requestId),
    DonorProfile.findOne({ userId: req.user._id }),
  ]);

  if (!request) return errorResponse(res, 404, "Blood request not found");

  if (!["pending", "matched", "in_progress"].includes(request.status)) {
    return errorResponse(
      res,
      400,
      `Cannot respond to a request with status '${request.status}'`
    );
  }

  if (!profile) {
    return errorResponse(res, 404, "Donor profile not found");
  }

  if (profile.verificationStatus !== "verified") {
    return errorResponse(res, 403, "Only verified donors can respond to requests");
  }

  if (profile.availabilityStatus !== "available") {
    return errorResponse(res, 403, "You must be available to respond to requests");
  }

  if (profile.bloodGroup !== request.bloodGroup) {
    return errorResponse(res, 403, "This request does not match your blood group");
  }

  const existingResponseIndex = request.responses.findIndex(
    (r) => String(r.donorId) === String(req.user._id)
  );

  if (existingResponseIndex !== -1) {
    request.responses[existingResponseIndex].status = status;
    request.responses[existingResponseIndex].respondedAt = new Date();
  } else {
    request.responses.push({
      donorId: req.user._id,
      status,
      respondedAt: new Date(),
    });
  }

  const alreadyInResponded = request.respondedDonors
    .map(String)
    .includes(String(req.user._id));

  if (!alreadyInResponded) {
    request.respondedDonors.push(req.user._id);
  }

  if (status === "accepted" && request.status === "pending") {
    request.status = "matched";
  }

  await request.save();

  return successResponse(
    res,
    200,
    `Response recorded as '${status}'. The hospital will be notified.`,
    request
  );
});

// GET /api/donor/donations
const getDonations = asyncHandler(async (req, res) => {
  const donations = await Donation.find({ donorId: req.user._id })
    .populate("hospitalId", "name city")
    .populate("requestId", "bloodGroup patientName location city")
    .sort("-donationDate");

  return successResponse(res, 200, "Donation history fetched", donations);
});

// GET /api/donor/certificates
const getCertificates = asyncHandler(async (req, res) => {
  const profile = await DonorProfile.findOne({ userId: req.user._id });
  return successResponse(res, 200, "Certificates fetched", {
    certificateUrls: profile?.certificateUrls || [],
    totalDonations: profile?.totalDonations || 0,
  });
});

// GET /api/donor/analytics
const getAnalytics = asyncHandler(async (req, res) => {
  const [profile, donations] = await Promise.all([
    DonorProfile.findOne({ userId: req.user._id }),
    Donation.find({ donorId: req.user._id }).sort("-donationDate"),
  ]);

  // Group donations by month/year
  const monthlyMap = {};
  donations.forEach((d) => {
    const date = new Date(d.donationDate);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const label = date.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
    if (!monthlyMap[key]) monthlyMap[key] = { month: label, donations: 0, livesSaved: 0 };
    monthlyMap[key].donations += 1;
    monthlyMap[key].livesSaved += 3; // standard: 1 donation = ~3 lives
  });

  const monthlyDonations = Object.entries(monthlyMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, v]) => v);

  return successResponse(res, 200, "Analytics fetched", {
    totalDonations: profile?.totalDonations || 0,
    achievementPoints: profile?.achievementPoints || 0,
    certificateCount: profile?.certificateUrls?.length || 0,
    livesSaved: (profile?.totalDonations || 0) * 3,
    monthlyDonations,
    bloodGroup: profile?.bloodGroup,
  });
});

module.exports = {
  getProfile,
  updateProfile,
  uploadDocuments,
  getDashboard,
  getRelevantRequests,
  respondToRequest,
  getDonations,
  getCertificates,
  getAnalytics,
};
