const express = require("express");
const router = express.Router();
const { getNotifications, markAsRead, markAllAsRead } = require("../controllers/notificationController");
const { protect } = require("../middleware/authMiddleware");

// All notification routes require authentication
router.use(protect);

router.get("/", getNotifications);
// read-all MUST be before /:id to avoid treating "read-all" as an id
router.put("/read-all", markAllAsRead);
router.put("/:id/read", markAsRead);

module.exports = router;
