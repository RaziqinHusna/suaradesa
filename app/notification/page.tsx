"use client";

import React from 'react';
import { Box, List, CircularProgress, Typography } from '@mui/material';
import { grey } from '@mui/material/colors';
import { FaBell } from 'react-icons/fa';

import StudentLayout from '@/components/studentLayout'; // Adjusted path based on your structure
import { useStudentNotifications } from './hooks/useStudentNotifications';

// Reuse Generic Components from Admin Module
import NotificationHeader from '../adminNotification/components/NotificationHeader';
import NotificationFilter from '../adminNotification/components/NotificationFilter';

// Use Student-Specific Item
import StudentNotificationItem from './components/StudentNotificationItem';

const NotificationPage: React.FC = () => {
  const { 
    loading, 
    filteredNotifications, 
    filter, 
    hasUnread, 
    handleFilterChange, 
    markAsRead, 
    markAllRead 
  } = useStudentNotifications();

  return (
    <StudentLayout>
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', mt: 0.65 }}>
        
        {/* 1. Header */}
        <NotificationHeader 
            onMarkAllRead={markAllRead} 
            hasUnread={hasUnread} 
        />

        {/* 2. Filter */}
        <NotificationFilter 
            value={filter} 
            onChange={handleFilterChange} 
        />

        {/* 3. List Section */}
        <Box sx={{ flex: 1, width: '100%', overflowY: 'auto', bgcolor: 'white', borderTop: `1px solid ${grey[300]}` }}>
          
          {loading ? (
             <Box sx={{ display: 'flex', justifyContent: 'center', pt: 4 }}>
                <CircularProgress sx={{ color: '#491d74' }} />
             </Box>
          ) : filteredNotifications.length === 0 ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: 8, opacity: 0.6 }}>
              <FaBell size={48} color={grey[400]} style={{ marginBottom: '16px' }} />
              <Typography sx={{ color: grey[600] }}>
                {filter === 'unread' ? "You're all caught up!" : "No notifications yet."}
              </Typography>
            </Box>
          ) : (
            <List disablePadding>
              {filteredNotifications.map((notif, index) => (
                <StudentNotificationItem
                  key={notif.id}
                  notification={notif}
                  onClick={markAsRead}
                  isLast={index === filteredNotifications.length - 1}
                />
              ))}
            </List>
          )}
        </Box>
      </Box>
    </StudentLayout>
  );
};

export default NotificationPage;