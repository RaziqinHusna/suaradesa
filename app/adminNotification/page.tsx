"use client";

import React, { useEffect, useState } from 'react';
import { Box, CircularProgress } from '@mui/material';
import AdminLayout from '../../components/adminLayout'; 
import { useAdminNotifications } from './hooks/useAdminNotifications';

import NotificationHeader from './components/NotificationHeader';
import NotificationFilter from './components/NotificationFilter';
import NotificationList from './components/NotificationList';

const AdminNotificationPage: React.FC = () => {
  // Use the custom hook to access all data and logic
  const { 
    authLoading, 
    dataLoading, 
    filteredNotifications, 
    filter, 
    hasUnread,
    handleFilterChange, 
    markAsReadAndRedirect, 
    markAllAsRead 
  } = useAdminNotifications();

  // Hydration fix
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return null;

  // Authentication Loading State
  if (authLoading) {
    return (
      <Box sx={{ height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <CircularProgress sx={{ color: '#491d74' }} />
      </Box>
    );
  }
  
  return (
    <AdminLayout>
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', mt: 0.65 }}>
        
        {/* Header Section */}
        <NotificationHeader 
            onMarkAllRead={markAllAsRead} 
            hasUnread={hasUnread} 
        />

        {/* Filter Toggles */}
        <NotificationFilter 
            value={filter} 
            onChange={handleFilterChange} 
        />

        {/* List Section */}
        <NotificationList 
            loading={dataLoading}
            notifications={filteredNotifications}
            filterType={filter}
            onItemClick={markAsReadAndRedirect}
        />

      </Box>
    </AdminLayout>
  );
};

export default AdminNotificationPage;