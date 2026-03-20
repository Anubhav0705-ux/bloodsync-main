require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./src/models/User");

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    const existing = await User.findOne({ email: "admin@bloodsync.com" });
    if (existing) {
      console.log("Admin already exists");
      process.exit(0);
    }

    const admin = await User.create({
      name: "Admin",
      email: "admin@bloodsync.com",
      password: "Admin@123",
      role: "admin",
      phone: "9999999999",
      city: "Mumbai",
      isActive: true,
    });

    console.log("Admin created successfully");
    console.log({
      id: admin._id,
      email: admin.email,
      role: admin.role,
    });

    process.exit(0);
  } catch (error) {
    console.error("Error creating admin:", error);
    process.exit(1);
  }
}

createAdmin();