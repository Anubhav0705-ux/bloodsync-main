const path   = require("path");
const dotenv = require("dotenv");

dotenv.config({
  path: path.resolve(__dirname, "../.env"),
});

console.log("🔍 Env check:");
console.log("   MONGO_URI  :", process.env.MONGO_URI  ? "✅ loaded" : "❌ MISSING");
console.log("   JWT_SECRET :", process.env.JWT_SECRET ? "✅ loaded" : "❌ MISSING");
console.log("   PORT       :", process.env.PORT || "5000 (default)");

const app       = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5001;

const start = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`\n🚀 Blood Sync Pro API running on port ${PORT}`);
    console.log(`   Environment : ${process.env.NODE_ENV || "development"}`);
  });
};

start();