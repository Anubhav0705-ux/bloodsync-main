const { validationResult } = require("express-validator");
const HospitalProfile = require("../models/HospitalProfile");
const DonorProfile = require("../models/DonorProfile");
const BloodRequest = require("../models/BloodRequest");
const Notification = require("../models/Notification");
const Donation = require("../models/Donation");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { successResponse, errorResponse } = require("../utils/apiResponse");
const { createNotification, createBulkNotifications } = require("../utils/notificationHelper");

// GET /api/hospital/profile
const getProfile = asyncHandler(async (req, res) => {
  const profile = await HospitalProfile.findOne({ userId: req.user._id })
    .populate("userId", "-password");
  if (!profile) return errorResponse(res, 404, "Hospital profile not found");
  return successResponse(res, 200, "Profile fetched successfully", profile);
});

// PUT /api/hospital/profile
const updateProfile = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return errorResponse(res, 422, "Validation failed", errors.array());

  const {
    hospitalName, address, city, licenseNumber,
    contactPerson, latitude, longitude, phone,
  } = req.body;

  const profileUpdates = {};
  if (hospitalName !== undefined) profileUpdates.hospitalName = hospitalName;
  if (address !== undefined) profileUpdates.address = address;
  if (city !== undefined) profileUpdates.city = city;
  if (licenseNumber !== undefined) profileUpdates.licenseNumber = licenseNumber;
  if (contactPerson !== undefined) profileUpdates.contactPerson = contactPerson;
  if (latitude !== undefined) profileUpdates.latitude = latitude;
  if (longitude !== undefined) profileUpdates.longitude = longitude;

  const profile = await HospitalProfile.findOneAndUpdate(
    { userId: req.user._id },
    profileUpdates,
    { new: true, runValidators: true }
  );

  const userUpdates = {};
  if (phone) userUpdates.phone = phone;
  if (city) userUpdates.city = city;
  if (hospitalName) userUpdates.name = hospitalName;
  if (Object.keys(userUpdates).length) {
    await User.findByIdAndUpdate(req.user._id, userUpdates);
  }

  return successResponse(res, 200, "Profile updated successfully", profile);
});

// GET /api/hospital/dashboard
const getDashboard = asyncHandler(async (req, res) => {
  const [
    activeCount, fulfilledCount, pendingCount, cancelledCount,
    pendingVerifications, recentRequests, recentNotifications,
  ] = await Promise.all([
    BloodRequest.countDocuments({ hospitalId: req.user._id, status: { $in: ["matched", "in_progress"] } }),
    BloodRequest.countDocuments({ hospitalId: req.user._id, status: "fulfilled" }),
    BloodRequest.countDocuments({ hospitalId: req.user._id, status: "pending" }),
    BloodRequest.countDocuments({ hospitalId: req.user._id, status: "cancelled" }),
    DonorProfile.countDocuments({ verificationStatus: "pending" }),
    BloodRequest.find({ hospitalId: req.user._id }).sort("-createdAt").limit(5),
    Notification.find({ userId: req.user._id }).sort("-createdAt").limit(5),
  ]);

  return successResponse(res, 200, "Dashboard fetched successfully", {
    stats: {
      activeRequests: activeCount,
      fulfilledRequests: fulfilledCount,
      pendingRequests: pendingCount,
      cancelledRequests: cancelledCount,
      donorVerificationQueue: pendingVerifications,
    },
    recentRequests,
    recentNotifications,
    unreadNotifications: recentNotifications.filter((n) => !n.isRead).length,
  });
});

// POST /api/hospital/request
const createRequest = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return errorResponse(res, 422, "Validation failed", errors.array());

  const { patientName, bloodGroup, unitsRequired, urgency, location, city, notes } = req.body;

  const request = await BloodRequest.create({
    hospitalId: req.user._id,
    patientName, bloodGroup, unitsRequired, urgency, location, city, notes,
  });

  // ── Donor matching ─────────────────────────────────────────────────────────
  const hospitalUser = await User.findById(req.user._id);
  const requestCity = city || hospitalUser?.city;

  // Find verified + available donors with matching blood group
  const matchingProfiles = await DonorProfile.find({
    bloodGroup,
    verificationStatus: "verified",
    availabilityStatus: "available",
  }).populate("userId", "name city");

  // Prefer same-city donors; fall back to all matches
  const cityMatched = matchingProfiles.filter((p) => p.userId?.city === requestCity);
  const matched = cityMatched.length > 0 ? cityMatched : matchingProfiles

  if (matched.length > 0) {
    const matchedDonorIds = matched.map((p) => p.userId._id);
    request.matchedDonors = matchedDonorIds;
    request.status = "matched";
    await request.save();

    // Notify all matched donors
    const urgencyPrefix =
      urgency === "critical" ? "🚨 CRITICAL" :
      urgency === "urgent" ? "⚠️ Urgent" : "🩸 New Request";

    await createBulkNotifications(matchedDonorIds, {
      title: `${urgencyPrefix}: ${bloodGroup} Blood Needed`,
      message: `${hospitalUser?.name || "A hospital"} needs ${unitsRequired} unit(s) of ${bloodGroup} blood${requestCity ? ` in ${requestCity}` : ""}.`,
      type: "request",
      metadata: { requestId: request._id, bloodGroup, urgency, hospitalName: hospitalUser?.name },
    });
  }

  return successResponse(res, 201, "Blood request created successfully", {
    request,
    matchedDonorCount: matched.length,
  });
});



// GET /api/hospital/requests
const getRequests = asyncHandler(async (req, res) => {
  const { status, bloodGroup, urgency } = req.query;
  const query = { hospitalId: req.user._id };
  if (status) query.status = status;
  if (bloodGroup) query.bloodGroup = bloodGroup;
  if (urgency) query.urgency = urgency;

  const requests = await BloodRequest.find(query).sort("-createdAt");
  return successResponse(res, 200, "Requests fetched successfully", requests);
});

 // const matchedProfiles = await DonorProfile.find({
 //   bloodGroup: bloodGroup,
 //   availabilityStatus: "available",
 //   verificationStatus: "verified",
 // }).populate("userId");

// const matchedDonorIds = matchedProfiles.map((d) => d.userId._id);

// request.matchedDonors = matchedDonorIds;
// await request.save();

// GET /api/hospital/request/:id
const getRequestById = asyncHandler(async (req, res) => {
  const request = await BloodRequest.findOne({
    _id: req.params.id,
    hospitalId: req.user._id,
  })
    .populate("matchedDonors", "name email city phone bloodGroup")
    .populate("respondedDonors", "name email city phone bloodGroup")
    .populate("responses.donorId", "name email city phone bloodGroup");

  if (!request) {
    return errorResponse(res, 404, "Request not found");
  }

  return successResponse(res, 200, "Request fetched successfully", request);
});

// PUT /api/hospital/request/:id/status
const updateRequestStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const validStatuses = ["pending", "matched", "in_progress", "fulfilled", "cancelled"];
  if (!validStatuses.includes(status)) {
    return errorResponse(res, 400, `Invalid status. Must be one of: ${validStatuses.join(", ")}`);
  }

  const request = await BloodRequest.findOneAndUpdate(
    { _id: req.params.id, hospitalId: req.user._id },
    { status },
    { new: true }
  );
  if (!request) return errorResponse(res, 404, "Blood request not found");

  // Notify responded donors when request is resolved
  if (["fulfilled", "cancelled"].includes(status) && request.respondedDonors.length > 0) {
    await createBulkNotifications(request.respondedDonors, {
      title: status === "fulfilled" ? "✅ Request Fulfilled" : "❌ Request Cancelled",
      message: `The ${request.bloodGroup} blood request (${request.patientName}) has been marked as ${status}.`,
      type: "info",
      metadata: { requestId: request._id, status },
    });
  }

  return successResponse(res, 200, `Request status updated to '${status}'`, request);
});

// GET /api/hospital/donors/pending
const getPendingDonors = asyncHandler(async (req, res) => {
  const donors = await DonorProfile.find({ verificationStatus: "pending" })
    .populate("userId", "name email phone city createdAt")
    .sort("-createdAt");
  return successResponse(res, 200, "Pending donors fetched", donors);
});

// PUT /api/hospital/donors/:donorId/verify
const verifyDonor = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return errorResponse(res, 422, "Validation failed", errors.array());

  const { verificationStatus, note } = req.body;

  const donor = await DonorProfile.findByIdAndUpdate(
    req.params.donorId,
    { verificationStatus, verificationNote: note || "" },
    { new: true }
  ).populate("userId", "name email");

  if (!donor) return errorResponse(res, 404, "Donor profile not found");

  // Build notification content
  const titles = {
    verified: "✅ Profile Verified!",
    rejected: "❌ Profile Rejected",
    needs_update: "⚠️ Profile Needs Update",
  };
  const messages = {
    verified: "Your donor profile has been verified. You can now receive blood requests.",
    rejected: `Your profile was rejected.${note ? ` Reason: ${note}` : ""}`,
    needs_update: `Your profile requires updates before it can be verified.${note ? ` Note: ${note}` : ""}`,
  };

  await createNotification({
    userId: donor.userId._id,
    title: titles[verificationStatus],
    message: messages[verificationStatus],
    type: "verification",
    metadata: { verificationStatus, donorProfileId: donor._id },
  });

  return successResponse(res, 200, `Donor ${verificationStatus} successfully`, donor);
});

// GET /api/hospital/donors/verified
const getVerifiedDonors = asyncHandler(async (req, res) => {
  const { bloodGroup, city, availability } = req.query;

  const profileQuery = { verificationStatus: "verified" };
  if (bloodGroup) profileQuery.bloodGroup = bloodGroup;
  if (availability) profileQuery.availabilityStatus = availability;

  const donors = await DonorProfile.find(profileQuery)
    .populate("userId", "name email phone city")
    .sort("-updatedAt");

  const filtered = city
    ? donors.filter((d) => d.userId?.city?.toLowerCase() === city.toLowerCase())
    : donors;

  return successResponse(res, 200, "Verified donors fetched", filtered);
});

// GET /api/hospital/analytics
const getAnalytics = asyncHandler(async (req, res) => {
  const requests = await BloodRequest.find({ hospitalId: req.user._id });

  // Group by blood group
  const byBloodGroup = {};
  // Group by urgency
  const byUrgency = { normal: 0, urgent: 0, critical: 0 };
  // Group by month
  const byMonth = {};

  requests.forEach((r) => {
    byBloodGroup[r.bloodGroup] = (byBloodGroup[r.bloodGroup] || 0) + 1;
    byUrgency[r.urgency] = (byUrgency[r.urgency] || 0) + 1;

    const d = new Date(r.createdAt);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    byMonth[key] = (byMonth[key] || 0) + 1;
  });

  const verificationCounts = await DonorProfile.aggregate([
    { $group: { _id: "$verificationStatus", count: { $sum: 1 } } },
  ]);

  return successResponse(res, 200, "Analytics fetched successfully", {
    totalRequests: requests.length,
    fulfilledRequests: requests.filter((r) => r.status === "fulfilled").length,
    pendingRequests: requests.filter((r) => r.status === "pending").length,
    inProgressRequests: requests.filter((r) => r.status === "in_progress").length,
    cancelledRequests: requests.filter((r) => r.status === "cancelled").length,
    requestsByBloodGroup: byBloodGroup,
    requestsByUrgency: byUrgency,
    requestsByMonth: byMonth,
    donorVerificationCounts: Object.fromEntries(
      verificationCounts.map((v) => [v._id, v.count])
    ),
  });
});

// GET /api/hospital/inventory
const getInventory = asyncHandler(async (req, res) => {
  const profile = await HospitalProfile.findOne({ userId: req.user._id });

  if (!profile) {
    return errorResponse(res, 404, "Hospital profile not found");
  }

  return successResponse(res, 200, "Inventory fetched successfully", {
    inventory: profile.bloodStockSummary || {},
  });
});

// PUT /api/hospital/inventory
const updateInventory = asyncHandler(async (req, res) => {
  const { bloodGroup, units } = req.body;

  if (!bloodGroup || typeof units !== "number") {
    return errorResponse(res, 400, "bloodGroup and units are required");
  }

  const profile = await HospitalProfile.findOne({ userId: req.user._id });

  if (!profile) {
    return errorResponse(res, 404, "Hospital profile not found");
  }

  // Update stock
  profile.bloodStockSummary.set(bloodGroup, units);

  await profile.save();

  return successResponse(res, 200, "Inventory updated successfully", {
    bloodGroup,
    units,
  });
});

// POST /api/hospital/request/:id/confirm-donation/:donorId
const confirmDonation = asyncHandler(async (req, res) => {
  const { id: requestId, donorId } = req.params;

  const request = await BloodRequest.findOne({
    _id: requestId,
    hospitalId: req.user._id,
  });

  if (!request) {
    return errorResponse(res, 404, "Blood request not found");
  }

  const acceptedResponse = request.responses.find(
    (r) =>
      r.status === "accepted" &&
      r.donorId.toString() === donorId
  );

  if (!acceptedResponse) {
    return errorResponse(res, 400, "This donor has not accepted the request");
  }

  const existingDonation = await Donation.findOne({
    requestId,
    donorId,
    hospitalId: req.user._id,
  });

  if (existingDonation) {
    return errorResponse(res, 400, "Donation already confirmed for this donor");
  }

  const donorProfile = await DonorProfile.findOne({ userId: donorId });
  if (!donorProfile) {
    return errorResponse(res, 404, "Donor profile not found");
  }

  const donation = await Donation.create({
    donorId,
    hospitalId: req.user._id,
    requestId,
    bloodGroup: request.bloodGroup,
    units: 1,
    donationDate: new Date(),
    status: "completed",
    notes: `Confirmed from request ${request._id}`,
  });

  donorProfile.lastDonationDate = new Date();
  donorProfile.totalDonations = (donorProfile.totalDonations || 0) + 1;
  donorProfile.availabilityStatus = "unavailable";
  await donorProfile.save();

  const completedDonationsForRequest = await Donation.countDocuments({
    requestId,
    hospitalId: req.user._id,
    status: "completed",
  });

  if (completedDonationsForRequest >= request.unitsRequired) {
    request.status = "fulfilled";
  } else if (completedDonationsForRequest > 0) {
    request.status = "in_progress";
  }

  await request.save();

  await createNotification({
    userId: donorId,
    title: "✅ Donation Confirmed",
    message: `Your donation for ${request.bloodGroup} blood has been confirmed by the hospital.`,
    type: "info",
    metadata: {
      requestId: request._id,
      donationId: donation._id,
    },
  });

  return successResponse(res, 201, "Donation confirmed successfully", {
    donation,
    requestStatus: request.status,
  });
});

module.exports = {
  getProfile,
  updateProfile,
  getDashboard,
  createRequest,
  getRequests,
  getRequestById,
  updateRequestStatus,
  confirmDonation,
  getPendingDonors,
  verifyDonor,
  getVerifiedDonors,
  getAnalytics,
  getInventory,
  updateInventory,
};