const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  notificationType: { type: String, enum: ['Placement', 'Result', 'Event'], required: true },
  isRead: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

// Important Indexes for querying optimization as specified in Stage 2
notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ notificationType: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
