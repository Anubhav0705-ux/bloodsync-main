const path = require("path");
const dotenv = require("dotenv");

dotenv.config({
  path: path.resolve(__dirname, "../.env"),
});

console.log("🔍 Env check:");
console.log("   MONGO_URI  :", process.env.MONGO_URI ? "✅ loaded" : "❌ MISSING");
console.log("   JWT_SECRET :", process.env.JWT_SECRET ? "✅ loaded" : "❌ MISSING");
console.log("   PORT       :", process.env.PORT || "10000 (platform/default)");

const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 10000;

const start = async () => {
  try {
    await connectDB();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`\n🚀 Blood Sync Pro API running on port ${PORT}`);
      console.log(`   Environment: ${process.env.NODE_ENV || "development"}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error.message);
    process.exit(1);
  }
};

start();