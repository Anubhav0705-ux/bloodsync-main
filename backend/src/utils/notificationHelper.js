const Notification = require("../models/Notification");

/**
 * Create a notification silently (won't crash the parent operation if it fails)
 */
const createNotification = async ({ userId, title, message, type = "info", metadata = {} }) => {
  try {
    await Notification.create({ userId, title, message, type, metadata });
  } catch (err) {
    console.error("[Notification] Failed to create:", err.message);
  }
};

/**
 * Bulk-create notifications for multiple users
 */
const createBulkNotifications = async (userIds, { title, message, type = "info", metadata = {} }) => {
  try {
    const docs = userIds.map((userId) => ({ userId, title, message, type, metadata }));
    await Notification.insertMany(docs, { ordered: false });
  } catch (err) {
    console.error("[Notification] Bulk create failed:", err.message);
  }
};

module.exports = { createNotification, createBulkNotifications };
