const { body } = require("express-validator");

const createBloodRequestValidation = [
  body("patientName").trim().notEmpty().withMessage("Patient name is required"),
  body("bloodGroup")
    .isIn(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"])
    .withMessage("Valid blood group is required"),
  body("unitsRequired")
    .isInt({ min: 1, max: 20 })
    .withMessage("Units required must be between 1 and 20"),
  body("urgency")
    .optional()
    .isIn(["normal", "urgent", "critical"])
    .withMessage("Urgency must be normal, urgent, or critical"),
  body("location").optional().trim(),
  body("city").optional().trim(),
  body("notes").optional().trim().isLength({ max: 500 }),
];

const updateHospitalProfileValidation = [
  body("hospitalName").optional().trim().notEmpty(),
  body("licenseNumber").optional().trim(),
  body("contactPerson").optional().trim(),
  body("latitude").optional().isFloat({ min: -90, max: 90 }).withMessage("Invalid latitude"),
  body("longitude").optional().isFloat({ min: -180, max: 180 }).withMessage("Invalid longitude"),
];

const verifyDonorValidation = [
  body("verificationStatus")
    .isIn(["verified", "rejected", "needs_update"])
    .withMessage("Status must be verified, rejected, or needs_update"),
  body("note").optional().trim().isLength({ max: 300 }),
];

module.exports = {
  createBloodRequestValidation,
  updateHospitalProfileValidation,
  verifyDonorValidation,
};
