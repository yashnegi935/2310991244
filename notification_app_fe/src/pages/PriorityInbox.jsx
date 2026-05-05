import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Box, Typography, CircularProgress, Alert } from '@mui/material';
import { fetchNotifications } from '../services/api';
import { calculatePriorityAndSort } from '../utils/priority';
import PriorityList from '../components/PriorityList';
import FilterBar from '../components/FilterBar';

const PriorityInbox = () => {
  const [allNotifications, setAllNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // UI States
  const [topN, setTopN] = useState(10);
  const [filter, setFilter] = useState('All');
  
  // LocalStorage read states
  const [readIds, setReadIds] = useState(() => {
    const saved = localStorage.getItem('readNotifications');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('readNotifications', JSON.stringify(readIds));
  }, [readIds]);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError('');
      try {
        // Fetch a larger dataset so we have enough items to sort and filter priorities accurately
        const data = await fetchNotifications({ limit: 100 });
        setAllNotifications(data);
      } catch (err) {
        setError('Failed to fetch priority inbox data.');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleMarkRead = useCallback((id) => {
    setReadIds(prev => {
      if (!prev.includes(id)) {
        return [...prev, id];
      }
      return prev;
    });
  }, []);

  // Performance Optimization: useMemo prevents recalculating sorting unless dependencies change
  const filteredNotifications = useMemo(() => {
    if (filter === 'All') return allNotifications;
    return allNotifications.filter(n => n.Type === filter);
  }, [allNotifications, filter]);

  const topNotifications = useMemo(() => {
    return calculatePriorityAndSort(filteredNotifications, topN);
  }, [filteredNotifications, topN]);

  return (
    <Box sx={{ ml: { sm: 0, md: 4 } }}>
      <Typography variant="h4" mb={1} fontWeight="bold" color="error.main">
        Priority Inbox
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" mb={3}>
        Showing Top {topN} notifications powered by Weight + Recency algorithms.
      </Typography>

      <FilterBar 
        filter={filter} 
        setFilter={setFilter} 
        limit={topN} 
        setLimit={setTopN} 
        showLimit={true}
      />

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {loading ? (
        <Box display="flex" justifyContent="center" my={5}><CircularProgress color="error" /></Box>
      ) : (
        <PriorityList 
          notifications={topNotifications} 
          readIds={readIds} 
          onMarkRead={handleMarkRead} 
        />
      )}
    </Box>
  );
};

export default PriorityInbox;
