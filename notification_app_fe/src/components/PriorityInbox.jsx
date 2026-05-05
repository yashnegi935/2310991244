import React, { useState, useEffect } from 'react';
import axios from 'axios';

function PriorityInbox() {
  const [topNotifications, setTopNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPriorityInbox();
  }, []);

  const fetchPriorityInbox = async () => {
    try {
      setLoading(true);
      // Calls Stage 6 MinHeap Backend Logic
      const res = await axios.get('http://localhost:5000/api/v1/notifications/priority-inbox');
      setTopNotifications(res.data.notifications);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p>Loading Priority Inbox...</p>;

  return (
    <div>
      <h2 style={{ color: '#d35400' }}>🔥 Priority Inbox (Top 10)</h2>
      <p style={{ fontSize: '0.85rem', color: '#7f8c8d' }}>Algorithm: Min-Heap by Weight + Recency</p>
      
      <div className="priority-list">
        {topNotifications.map((notif, idx) => (
          <div key={idx} className="priority-card">
            <span className={`type-badge type-${notif.Type}`}>{notif.Type}</span>
            <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>{notif.Message}</div>
            <small style={{ color: '#95a5a6' }}>
              {new Date(notif.Timestamp).toLocaleString()} | <strong>Score:</strong> {notif.score}
            </small>
          </div>
        ))}
      </div>
      
      <button style={{ width: '100%', marginTop: '15px' }} onClick={fetchPriorityInbox}>
        Refresh Priority
      </button>
    </div>
  );
}

export default PriorityInbox;
