const mongoose = require("mongoose");

const bloodRequestSchema = new mongoose.Schema(
  {
    hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    patientName: { type: String, required: true, trim: true },
    bloodGroup: {
      type: String,
      required: true,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
    },
    unitsRequired: { type: Number, required: true, min: 1 },
    urgency: {
      type: String,
      enum: ["normal", "urgent", "critical"],
      default: "normal",
    },
    location: { type: String },
    city: { type: String },
    status: {
      type: String,
      enum: ["pending", "matched", "in_progress", "fulfilled", "cancelled"],
      default: "pending",
    },
    matchedDonors: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    responses: [
      {
        donorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        status: {
          type: String,
          enum: ["accepted", "declined", "pending"],
          default: "pending",
        },
        respondedAt: { type: Date },
      }
    ],
    respondedDonors: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    notes: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("BloodRequest", bloodRequestSchema);
