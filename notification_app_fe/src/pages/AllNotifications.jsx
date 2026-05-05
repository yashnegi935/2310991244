import React, { useState, useEffect, useCallback } from 'react';
import { Box, Typography, CircularProgress, Pagination, Alert } from '@mui/material';
import { fetchNotifications } from '../services/api';
import NotificationCard from '../components/NotificationCard';
import FilterBar from '../components/FilterBar';

const AllNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Query parameters state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [filter, setFilter] = useState('All');
  
  // Track read/unread state using localStorage
  const [readIds, setReadIds] = useState(() => {
    const saved = localStorage.getItem('readNotifications');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('readNotifications', JSON.stringify(readIds));
  }, [readIds]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit };
      if (filter !== 'All') {
        params.notification_type = filter;
      }
      const data = await fetchNotifications(params);
      setNotifications(data);
    } catch (err) {
      setError('Failed to fetch notifications from the server.');
    } finally {
      setLoading(false);
    }
  }, [page, limit, filter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle clicking a notification to mark as read
  const handleMarkRead = useCallback((id) => {
    setReadIds(prev => {
      if (!prev.includes(id)) {
        return [...prev, id];
      }
      return prev;
    });
  }, []);

  const handlePageChange = (event, value) => {
    setPage(value);
  };

  return (
    <Box>
      <Typography variant="h4" mb={3} fontWeight="bold" color="primary.main">
        All Notifications
      </Typography>
      
      <FilterBar 
        filter={filter} 
        setFilter={(f) => { setFilter(f); setPage(1); }} 
        limit={limit} 
        setLimit={(l) => { setLimit(l); setPage(1); }} 
      />

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      
      {loading ? (
        <Box display="flex" justifyContent="center" my={5}><CircularProgress /></Box>
      ) : notifications.length === 0 ? (
        <Alert severity="info">No notifications found.</Alert>
      ) : (
        <>
          {notifications.map(notif => (
            <NotificationCard
              key={notif.ID}
              notification={notif}
              isRead={readIds.includes(notif.ID)}
              onClick={handleMarkRead}
            />
          ))}
          <Box display="flex" justifyContent="center" mt={4}>
            {/* Simple pagination: assuming 10 pages maximum for demo since external API isn't returning totalCount */}
            <Pagination count={10} page={page} onChange={handlePageChange} color="primary" />
          </Box>
        </>
      )}
    </Box>
  );
};

export default AllNotifications;
