const mongoose = require("mongoose");

const donorProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    bloodGroup: {
      type: String,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
    },
    age: { type: Number, min: 18, max: 65 },
    weight: { type: Number, min: 45 },
    gender: { type: String, enum: ["male", "female", "other"] },
    lastDonationDate: { type: Date },
    availabilityStatus: {
      type: String,
      enum: ["available", "unavailable"],
      default: "available",
    },
    verificationStatus: {
      type: String,
      enum: ["pending", "verified", "rejected", "needs_update"],
      default: "pending",
    },
    medicalNotes: { type: String },
    idProofUrl: { type: String },
    medicalCertificateUrl: { type: String },
    emergencyAvailability: { type: Boolean, default: false },
    totalDonations: { type: Number, default: 0 },
    achievementPoints: { type: Number, default: 0 },
    achievements: [{ type: String }],
    certificateUrls: [{ type: String }],
    verificationNote: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("DonorProfile", donorProfileSchema);
