import React from 'react';
import { Card, CardContent, Typography, Chip, Box } from '@mui/material';
import { format } from 'date-fns';

const typeColors = {
  Placement: 'error',   // Red-ish for highly important
  Result: 'warning',    // Orange
  Event: 'info'         // Blue
};

const NotificationCard = ({ notification, isRead, onClick }) => {
  const { ID, Type, Message, Timestamp } = notification;
  
  // Safe date formatting
  let formattedDate = Timestamp;
  try {
    let timeStr = Timestamp;
    if (timeStr && timeStr.indexOf(' ') !== -1) {
      timeStr = timeStr.replace(' ', 'T'); 
    }
    formattedDate = format(new Date(timeStr), 'PPp');
  } catch (e) {
    // Fallback to original string if invalid
  }

  return (
    <Card 
      onClick={() => onClick(ID)}
      sx={{ 
        mb: 2, 
        cursor: 'pointer', 
        transition: '0.2s',
        bgcolor: isRead ? 'background.paper' : '#f0f7ff',
        borderLeft: isRead ? '4px solid transparent' : '4px solid #1976d2',
        '&:hover': { boxShadow: 3 }
      }}
    >
      <CardContent sx={{ pb: '16px !important' }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
          <Chip label={Type} color={typeColors[Type] || 'default'} size="small" />
          <Typography variant="caption" color="text.secondary">
            {formattedDate}
          </Typography>
        </Box>
        <Typography 
          variant="body1" 
          fontWeight={isRead ? 'normal' : 'bold'}
        >
          {Message}
        </Typography>
      </CardContent>
    </Card>
  );
};

export default React.memo(NotificationCard);
