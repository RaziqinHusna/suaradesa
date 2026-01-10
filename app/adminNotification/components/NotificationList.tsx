import React from 'react';
import { Box, List, CircularProgress, Typography } from '@mui/material';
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

const NotificationList: React.FC<NotificationListProps> = ({ loading, notifications, filterType, onItemClick }) => {
  
  if (loading) {
    return (
       <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
          <CircularProgress sx={{ color: '#491d74' }} />
       </Box>
    );
  }

  if (notifications.length === 0) {
    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: 8, opacity: 0.6 }}>
          <FaBell size={48} color={grey[400]} style={{ marginBottom: '16px' }} />
          <Typography sx={{ color: grey[600] }}>
            {filterType === 'unread' ? "You're all caught up!" : "No notifications yet."}
          </Typography>
        </Box>
    );
  }

  return (
    <Box sx={{ flex: 1, width: '100%', overflowY: 'auto', backgroundColor: 'white', borderTop: `1px solid ${grey[300]}` }}>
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