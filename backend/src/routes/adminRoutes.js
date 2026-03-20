const express = require("express");
const router = express.Router();

const {
  getAllUsersForAdmin,
  verifyUserByAdmin,
  getAdminStats,
} = require("../controllers/adminController");

const { protect } = require("../middleware/authMiddleware");

// Temporary inline admin-check middleware
const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Admin only.",
    });
  }
  next();
};

router.get("/stats", protect, adminOnly, getAdminStats);
router.get("/users", protect, adminOnly, getAllUsersForAdmin);
router.put("/verify/:id", protect, adminOnly, verifyUserByAdmin);

module.exports = router;