import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';

const API_URL = 'http://localhost:5000/api/v1/notifications';
// Make sure to connect to the backend's port
const socket = io('http://localhost:5000');

function NotificationFeed({ userId }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchNotifications();
    fetchUnreadCount();

    // Setup Socket.io for Real-Time Updates
    socket.emit('join', userId);

    socket.on('new_notification', (notification) => {
      // Prepend new notification for instant feedback (Stage 1 Real-Time)
      setNotifications(prev => [notification, ...prev]);
      setUnreadCount(prev => prev + 1);
    });

    return () => {
      socket.off('new_notification');
    };
  }, [userId, page]);

  const fetchNotifications = async () => {
    try {
      const res = await axios.get(`${API_URL}?userId=${userId}&page=${page}&limit=10`);
      setNotifications(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const res = await axios.get(`${API_URL}/unread?userId=${userId}`);
      setUnreadCount(res.data.length);
    } catch (err) {
      console.error(err);
    }
  };

  const markAsRead = async (id) => {
    try {
      await axios.patch(`${API_URL}/${id}/read`);
      setNotifications(notifications.map(n => n._id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <h2>Real-Time Feed</h2>
      <p style={{ color: '#0984e3', fontWeight: 'bold' }}>Unread: {unreadCount}</p>
      
      <div className="feed-list">
        {notifications.length === 0 ? <p>No notifications.</p> : notifications.map(notif => (
          <div key={notif._id} className={`notification-card ${notif.isRead ? '' : 'unread'} ${notif.notificationType}`}>
            <span className={`type-badge type-${notif.notificationType}`}>{notif.notificationType}</span>
            <h3>{notif.title}</h3>
            <p>{notif.message}</p>
            <small style={{ color: '#7f8c8d' }}>{new Date(notif.createdAt).toLocaleString()}</small>
            
            <div style={{ marginTop: '10px' }}>
              {!notif.isRead && (
                <button onClick={() => markAsRead(notif._id)}>Mark as Read</button>
              )}
            </div>
          </div>
        ))}
      </div>
      
      <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous Page</button>
        <span>Page {page}</span>
        <button onClick={() => setPage(page + 1)}>Next Page</button>
      </div>
    </div>
  );
}

export default NotificationFeed;
