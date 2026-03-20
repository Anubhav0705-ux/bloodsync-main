const { body } = require("express-validator");

const updateDonorProfileValidation = [
  body("bloodGroup")
    .optional()
    .isIn(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"])
    .withMessage("Invalid blood group"),
  body("age")
    .optional()
    .isInt({ min: 18, max: 65 })
    .withMessage("Age must be between 18 and 65"),
  body("weight")
    .optional()
    .isFloat({ min: 45 })
    .withMessage("Weight must be at least 45 kg"),
  body("gender")
    .optional()
    .isIn(["male", "female", "other"])
    .withMessage("Gender must be male, female, or other"),
  body("availabilityStatus")
    .optional()
    .isIn(["available", "unavailable"])
    .withMessage("Availability must be available or unavailable"),
  body("lastDonationDate")
    .optional()
    .isISO8601()
    .withMessage("Last donation date must be a valid date"),
  body("emergencyAvailability")
    .optional()
    .isBoolean()
    .withMessage("Emergency availability must be true or false"),
];

module.exports = { updateDonorProfileValidation };
