import React from 'react';
import { Box, Typography, Button } from '@mui/material';

interface NotificationHeaderProps {
  onMarkAllRead: () => void;
  hasUnread: boolean;
}

const NotificationHeader: React.FC<NotificationHeaderProps> = ({ onMarkAllRead, hasUnread }) => {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
      <Typography variant="h5" sx={{ fontWeight: 'bold' }}>Notifications</Typography> 
      <Button 
        variant="text" 
        size="small"
        onClick={onMarkAllRead}
        disabled={!hasUnread}
        sx={{ color: '#491d74', textTransform: 'none', fontWeight: 'bold' }}
      >
        Mark all as read
      </Button>
    </Box>
  );
};

export default NotificationHeader;