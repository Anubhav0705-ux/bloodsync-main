const Notification = require("../models/Notification");
const asyncHandler = require("../utils/asyncHandler");
const { successResponse, errorResponse } = require("../utils/apiResponse");

// GET /api/notifications
const getNotifications = asyncHandler(async (req, res) => {
  const { unreadOnly } = req.query;
  const query = { userId: req.user._id };
  if (unreadOnly === "true") query.isRead = false;

  const notifications = await Notification.find(query).sort("-createdAt");
  const unreadCount = await Notification.countDocuments({ userId: req.user._id, isRead: false });

  return successResponse(res, 200, "Notifications fetched", { notifications, unreadCount });
});

// PUT /api/notifications/:id/read
const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { isRead: true },
    { new: true }
  );
  if (!notification) return errorResponse(res, 404, "Notification not found");
  return successResponse(res, 200, "Notification marked as read", notification);
});

// PUT /api/notifications/read-all
const markAllAsRead = asyncHandler(async (req, res) => {
  const result = await Notification.updateMany(
    { userId: req.user._id, isRead: false },
    { isRead: true }
  );
  return successResponse(res, 200, `${result.modifiedCount} notification(s) marked as read`);
});

module.exports = { getNotifications, markAsRead, markAllAsRead };
