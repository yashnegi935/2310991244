import React from 'react';
import NotificationCard from './NotificationCard';
import { Box, Typography } from '@mui/material';

const PriorityList = ({ notifications, readIds, onMarkRead }) => {
  if (notifications.length === 0) {
    return <Typography color="text.secondary">No priority notifications found.</Typography>;
  }

  return (
    <Box>
      {notifications.map((notif, index) => (
        <Box key={notif.ID} position="relative">
          <Typography 
            variant="caption" 
            sx={{ 
              position: 'absolute', 
              left: -30, 
              top: '50%', 
              transform: 'translateY(-50%)',
              color: 'text.disabled',
              fontWeight: 'bold'
            }}
          >
            #{index + 1}
          </Typography>
          <NotificationCard
            notification={notif}
            isRead={readIds.includes(notif.ID)}
            onClick={onMarkRead}
          />
        </Box>
      ))}
    </Box>
  );
};

export default React.memo(PriorityList);
