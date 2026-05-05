const Notification = require('../models/Notification');
const { notificationQueue } = require('../services/queueService');
const { getPriorityInbox } = require('../services/priorityInboxService');

// Create single notification
exports.createNotification = async (req, res) => {
  try {
    const { userId, title, message, notificationType } = req.body;
    const notification = new Notification({ userId, title, message, notificationType });
    await notification.save();
    
    // Stage 1 & 4 Real-time Delivery: Emit via Socket.io directly to user's room
    if (req.io) {
      req.io.to(userId).emit('new_notification', notification);
    }
    
    res.status(201).json(notification);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Stage 3 Query Optimization: Paginated Fetch
exports.getNotifications = async (req, res) => {
  try {
    const { userId, page = 1, limit = 10 } = req.query;
    const limitNum = parseInt(limit, 10);
    const skipNum = (parseInt(page, 10) - 1) * limitNum;
    
    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 })
      .skip(skipNum)
      .limit(limitNum);
      
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Stage 3 Query Optimization: Unread limit & projection
exports.getUnreadNotifications = async (req, res) => {
  try {
    const { userId } = req.query;
    const notifications = await Notification.find(
      { userId: userId, isRead: false },
      { title: 1, message: 1, createdAt: 1, notificationType: 1 }
    ).sort({ createdAt: -1 }).limit(20);
    
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findByIdAndUpdate(id, { isRead: true }, { new: true });
    res.json(notification);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.markAllAsRead = async (req, res) => {
  try {
    const { userId } = req.body; 
    await Notification.updateMany({ userId, isRead: false }, { isRead: true });
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    await Notification.findByIdAndDelete(id);
    res.json({ message: 'Notification deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Stage 5 Bulk Processing utilizing Queue
exports.createBulkNotifications = async (req, res) => {
  try {
    const { notifications } = req.body;
    // Push task to BullMQ for asynchronous background processing
    await notificationQueue.add('bulk-process', { notifications }, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 1000 }
    });
    res.status(202).json({ message: 'Bulk job added to queue for processing' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Stage 6 Priority Inbox Retrieval
exports.fetchPriorityInbox = async (req, res) => {
  try {
    const topNotifications = await getPriorityInbox();
    res.json({ notifications: topNotifications });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
