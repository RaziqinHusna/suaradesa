import React from 'react';
import { Box, List, CircularProgress, Typography, SxProps, Theme } from '@mui/material';
import { grey } from '@mui/material/colors';
import { FaBell } from 'react-icons/fa';
import { DbNotification, NotificationFilterType } from '../types';
import NotificationItem from './NotificationItem';

interface NotificationListProps {
  loading: boolean;
  notifications: DbNotification[];
  filterType: NotificationFilterType;
  onItemClick: (notif: DbNotification) => void;
}

// define styles
const centerContainerSx: SxProps<Theme> = { 
  display: 'flex', 
  justifyContent: 'center', 
  alignItems: 'center', 
  height: '200px' 
};

const emptyStateSx: SxProps<Theme> = { 
  display: 'flex', 
  flexDirection: 'column', 
  alignItems: 'center', 
  mt: 8, 
  opacity: 0.6 
};

const listContainerSx: SxProps<Theme> = { 
  flex: 1, 
  width: '100%', 
  overflowY: 'auto', 
  backgroundColor: 'white', 
  borderTop: `1px solid ${grey[300]}` 
};

// NotificationList Component
// display logic: loading Spinner -> empty State -> List of Items
const NotificationList: React.FC<NotificationListProps> = ({ 
  loading, 
  notifications, 
  filterType, 
  onItemClick 
}) => {
  
  // 1. Loading State
  if (loading) {
    return (
       <Box sx={centerContainerSx}>
          <CircularProgress sx={{ color: '#491d74' }} />
       </Box>
    );
  }

  // 2. Empty State 
  if (notifications.length === 0) {
    return (
        <Box sx={emptyStateSx}>
          <FaBell size={48} color={grey[400]} style={{ marginBottom: '16px' }} />
          <Typography sx={{ color: grey[600] }}>
            {filterType === 'unread' ? "You're all caught up!" : "No notifications yet."}
          </Typography>
        </Box>
    );
  }

  // 3. Data List State
  return (
    <Box sx={listContainerSx}>
        <List disablePadding>
          {notifications.map((notif, index) => (
            <NotificationItem 
                key={notif.id} 
                notification={notif} 
                onClick={onItemClick} 
                isLast={index === notifications.length - 1}
            />
          ))}
        </List>
    </Box>
  );
};

export default NotificationList;