const mongoose = require("mongoose");

const hospitalProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    hospitalName: { type: String, trim: true },
    address: { type: String },
    city: { type: String },
    licenseNumber: { type: String },
    contactPerson: { type: String },
    latitude: { type: Number },
    longitude: { type: Number },
    isVerified: { type: Boolean, default: false },
    bloodStockSummary: {
      type: Map,
      of: Number,
      default: {},
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("HospitalProfile", hospitalProfileSchema);
