const express = require("express");
const router = express.Router();
const {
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
} = require("../controllers/hospitalController");

const { protect, authorize } = require("../middleware/authMiddleware");
const {
  createBloodRequestValidation,
  updateHospitalProfileValidation,
  verifyDonorValidation,
} = require("../validators/hospitalValidators");

// All hospital routes require authentication + hospital role
router.use(protect, authorize("hospital"));

router.get("/profile", getProfile);
router.put("/profile", updateHospitalProfileValidation, updateProfile);
router.get("/dashboard", getDashboard);
router.get("/analytics", getAnalytics);

// Blood request routes
router.post("/request", createBloodRequestValidation, createRequest);
router.get("/requests", getRequests);
router.get("/request/:id", getRequestById);
router.put("/request/:id/status", updateRequestStatus);

// Donor management routes
// NOTE: /donors/pending MUST come before /donors/:donorId to avoid route conflict
router.get("/donors/pending", getPendingDonors);
router.get("/donors/verified", getVerifiedDonors);
router.put("/donors/:donorId/verify", verifyDonorValidation, verifyDonor);

router.get("/inventory", protect, getInventory);
router.put("/inventory", protect, updateInventory);

router.post("/request/:id/confirm-donation/:donorId", confirmDonation);

module.exports = router;
