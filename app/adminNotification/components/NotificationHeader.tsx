import React from 'react';
import { Box, Typography, Button, SxProps, Theme } from '@mui/material';

interface NotificationHeaderProps {
  // callback to mark all notifications as read
  onMarkAllRead: () => void;
  // controls if the button is active
  hasUnread: boolean;
}

// define styles outside component
const containerSx: SxProps<Theme> = { 
  display: 'flex', 
  justifyContent: 'space-between', 
  alignItems: 'center', 
  mb: 2 
};

const buttonSx: SxProps<Theme> = { 
  color: '#491d74', 
  textTransform: 'none', 
  fontWeight: 'bold' 
};

// NotificationHeader Component
// displays the page title and the "Mark all as read" action button
const NotificationHeader: React.FC<NotificationHeaderProps> = ({ onMarkAllRead, hasUnread }) => {
  return (
    <Box sx={containerSx}>
      <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
        Notifications
      </Typography> 
      
      <Button 
        variant="text" 
        size="small"
        onClick={onMarkAllRead}
        disabled={!hasUnread} 
        sx={buttonSx}
      >
        Mark all as read
      </Button>
    </Box>
  );
};

export default NotificationHeader;