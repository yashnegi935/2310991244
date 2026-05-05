const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');

// Standard REST endpoints
router.post('/', notificationController.createNotification);
router.get('/', notificationController.getNotifications);
router.get('/unread', notificationController.getUnreadNotifications);
router.patch('/:id/read', notificationController.markAsRead);
router.patch('/read-all', notificationController.markAllAsRead);
router.delete('/:id', notificationController.deleteNotification);

// Advanced endpoints
router.post('/bulk', notificationController.createBulkNotifications);
router.get('/priority-inbox', notificationController.fetchPriorityInbox);

module.exports = router;
