import React from 'react';
import { ListItemButton, ListItemIcon, ListItemText, Box, Typography, Divider, SxProps, Theme } from '@mui/material';
import { FaExclamationTriangle, FaClock, FaInfoCircle, FaCircle } from 'react-icons/fa';
import { grey, red, amber, blue } from '@mui/material/colors';
import moment from 'moment';
import { DbNotification } from '../types';

interface NotificationItemProps {
  notification: DbNotification;
  onClick: (notif: DbNotification) => void;
  isLast: boolean;
}

// determine the visual icon based on the urgency keywords in the message
const getNotificationIcon = (message: string) => {
    if (message.includes("ESCALATION")) return <FaExclamationTriangle size={16} color={red[500]} />;
    if (message.includes("Reminder") || message.includes("Action")) return <FaClock size={16} color={amber[700]} />;
    return <FaInfoCircle size={16} color={blue[500]} />;
};

// NotificationItem Component
// render single notification row for read/unread states
const NotificationItem: React.FC<NotificationItemProps> = ({ notification, onClick, isLast }) => {
  
  // define dynamic styles based on read status
  const itemSx: SxProps<Theme> = { 
    pt: 1.5, pb: 1.5,
    backgroundColor: notification.is_read ? 'transparent' : '#fffbeb', // Highlight unread items
    '&:hover': { backgroundColor: '#f5f5f5' }
  };

  return (
    <>
      <ListItemButton onClick={() => onClick(notification)} sx={itemSx}>
        {/* status icon */}
        <ListItemIcon sx={{ minWidth: '32px', mt: 0.5, alignSelf: 'flex-start' }}>
           {getNotificationIcon(notification.message)}
        </ListItemIcon>
        
        <ListItemText
          primary={
            <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', gap: 2, mb: 0.5 }}>
                 {/* main message */}
                 <Typography variant="body1" sx={{ fontWeight: notification.is_read ? 'normal' : 'bold', flex: 1 }}>
                    {notification.message}
                 </Typography>
                 
                 {/* unread dot */}
                 {!notification.is_read && (
                    <Box sx={{ pt: 0.5, flexShrink: 0 }}> <FaCircle size={8} color="#491d74" /> </Box>
                 )}
            </Box>
          }
          secondary={
            /* timestamp */
            <Typography variant="caption" sx={{ color: grey[600] }}>
                {moment(notification.created_at).fromNow()}
            </Typography>
          }
        />
      </ListItemButton>
      
      {/* divider between items */}
      {!isLast && <Divider component="li" />}
    </>
  );
};

export default NotificationItem;