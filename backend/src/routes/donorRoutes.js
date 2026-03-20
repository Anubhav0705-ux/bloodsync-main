const express = require("express");
const router = express.Router();
const {
  getProfile, updateProfile, uploadDocuments, getDashboard,
  getRelevantRequests, respondToRequest, getDonations,
  getCertificates, getAnalytics,
} = require("../controllers/donorController");
const { protect, authorize } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");
const { updateDonorProfileValidation } = require("../validators/donorValidators");

// All donor routes require authentication + donor role
router.use(protect, authorize("donor"));

router.get("/profile", getProfile);
router.put("/profile", updateDonorProfileValidation, updateProfile);

router.post(
  "/upload-documents",
  upload.fields([
    { name: "idProof", maxCount: 1 },
    { name: "medicalCertificate", maxCount: 1 },
  ]),
  uploadDocuments
);

router.get("/dashboard", getDashboard);
router.get("/requests", getRelevantRequests);
router.post("/respond/:requestId", respondToRequest);
router.get("/donations", getDonations);
router.get("/certificates", getCertificates);
router.get("/analytics", getAnalytics);

module.exports = router;
