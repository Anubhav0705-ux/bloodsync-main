require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");
const DonorProfile = require("./models/DonorProfile");
const HospitalProfile = require("./models/HospitalProfile");
const BloodRequest = require("./models/BloodRequest");
const Notification = require("./models/Notification");
const Donation = require("./models/Donation");

const seed = async () => {
  await connectDB();

  // Clear existing data
  await Promise.all([
    User.deleteMany({}),
    DonorProfile.deleteMany({}),
    HospitalProfile.deleteMany({}),
    BloodRequest.deleteMany({}),
    Notification.deleteMany({}),
    Donation.deleteMany({}),
  ]);
  console.log("🗑️  Cleared existing data");

  // ── Create hospital user ────────────────────────────────────────────────────
  const hospitalUser = await User.create({
    name: "City General Hospital",
    email: "hospital@bloodsync.com",
    password: "Test@1234",
    role: "hospital",
    phone: "9876500001",
    city: "Pune",
  });
  await HospitalProfile.create({
    userId: hospitalUser._id,
    hospitalName: "City General Hospital",
    address: "123 MG Road, Pune",
    city: "Pune",
    licenseNumber: "MH-HOS-2024-001",
    contactPerson: "Dr. Rajan Mehta",
    latitude: 18.5204,
    longitude: 73.8567,
    isVerified: true,
  });

  // ── Create donor 1 (verified, available, O+) ────────────────────────────────
  const donor1 = await User.create({
    name: "Rahul Sharma",
    email: "rahul@bloodsync.com",
    password: "Test@1234",
    role: "donor",
    phone: "9876500002",
    city: "Pune",
  });
  await DonorProfile.create({
    userId: donor1._id,
    bloodGroup: "O+",
    age: 28,
    weight: 72,
    gender: "male",
    lastDonationDate: new Date("2024-12-15"),
    availabilityStatus: "available",
    verificationStatus: "verified",
    emergencyAvailability: true,
    totalDonations: 12,
    achievementPoints: 360,
    achievements: ["First Donation", "5 Donations", "10 Donations", "Emergency Hero"],
    idProofUrl: "uploads/sample-id-proof.pdf",
    medicalCertificateUrl: "uploads/sample-medical-cert.pdf",
  });

  // ── Create donor 2 (pending, A+) ─────────────────────────────────────────
  const donor2 = await User.create({
    name: "Priya Nair",
    email: "priya@bloodsync.com",
    password: "Test@1234",
    role: "donor",
    phone: "9876500003",
    city: "Pune",
  });
  await DonorProfile.create({
    userId: donor2._id,
    bloodGroup: "A+",
    age: 24,
    weight: 58,
    gender: "female",
    availabilityStatus: "available",
    verificationStatus: "pending",
    totalDonations: 0,
    achievementPoints: 0,
  });

  // ── Create blood requests ───────────────────────────────────────────────────
  const req1 = await BloodRequest.create({
    hospitalId: hospitalUser._id,
    patientName: "Sarah Williams",
    bloodGroup: "O+",
    unitsRequired: 2,
    urgency: "critical",
    location: "ICU Ward 3",
    city: "Pune",
    status: "matched",
    matchedDonors: [donor1._id],
    notes: "Post-trauma surgery — immediate response needed",
  });

  const req2 = await BloodRequest.create({
    hospitalId: hospitalUser._id,
    patientName: "James Carter",
    bloodGroup: "A+",
    unitsRequired: 1,
    urgency: "urgent",
    location: "Operation Theatre",
    city: "Pune",
    status: "pending",
  });

  await BloodRequest.create({
    hospitalId: hospitalUser._id,
    patientName: "Maria Lopez",
    bloodGroup: "B-",
    unitsRequired: 3,
    urgency: "normal",
    location: "General Ward",
    city: "Pune",
    status: "fulfilled",
  });

  // ── Create donations ────────────────────────────────────────────────────────
  await Donation.create({
    donorId: donor1._id,
    hospitalId: hospitalUser._id,
    requestId: req1._id,
    bloodGroup: "O+",
    units: 1,
    donationDate: new Date("2024-12-15"),
    status: "completed",
    notes: "Emergency donation",
  });

  // ── Create notifications ────────────────────────────────────────────────────
  await Notification.insertMany([
    {
      userId: donor1._id,
      title: "🚨 CRITICAL: O+ Blood Needed",
      message: "City General Hospital urgently needs 2 units of O+ blood in Pune.",
      type: "request",
      isRead: false,
      metadata: { requestId: req1._id, bloodGroup: "O+", urgency: "critical" },
    },
    {
      userId: donor1._id,
      title: "✅ Profile Verified!",
      message: "Your donor profile has been verified. You can now receive blood requests.",
      type: "verification",
      isRead: true,
    },
    {
      userId: donor1._id,
      title: "🩸 You're Eligible to Donate Again!",
      message: "It has been over 90 days since your last donation. Consider scheduling your next one!",
      type: "reminder",
      isRead: false,
    },
    {
      userId: donor2._id,
      title: "⚠️ Verification Pending",
      message: "Your documents are under review. You will be notified once verified.",
      type: "info",
      isRead: false,
    },
    {
      userId: hospitalUser._id,
      title: "Donor Responded to Request",
      message: "Rahul Sharma has responded to your O+ blood request.",
      type: "info",
      isRead: false,
      metadata: { requestId: req1._id },
    },
  ]);

  console.log("\n✅ Seed completed successfully!\n");
  console.log("─────────────────────────────────────────────");
  console.log("🏥  Hospital  : hospital@bloodsync.com / Test@1234");
  console.log("🩸  Donor 1   : rahul@bloodsync.com   / Test@1234  (verified, O+)");
  console.log("🩸  Donor 2   : priya@bloodsync.com   / Test@1234  (pending, A+)");
  console.log("─────────────────────────────────────────────\n");

  await mongoose.connection.close();
  process.exit(0);
};

seed().catch((err) => {
  console.error("❌ Seed failed:", err.message);
  process.exit(1);
});
