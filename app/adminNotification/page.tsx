"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation'; // Added for redirection
import { FaCircle, FaBell } from 'react-icons/fa'; 
import { 
  Box, Button, List, ListItemButton, ListItemIcon, ListItemText, 
  Typography, ToggleButton, ToggleButtonGroup, Divider, CircularProgress
} from '@mui/material';
import { grey } from '@mui/material/colors';
import moment from 'moment';
import AdminLayout from '../../components/adminLayout'; 
import { supabase } from '../../lib/supabaseClient'; 

// --- Interface ---
interface AdminNotification {
  id: number;
  created_at: string;
  user_id: string;
  message: string;
  is_read: boolean;
  complaint_id: number | null;
}

// --- Sample Data remains the same ---
const sampleNotifications: AdminNotification[] = [
  { id: 1, created_at: moment().subtract(3, 'days').toISOString(), user_id: 's', message: "The complaint 'Broken chair in library' has been pending review for 3 days.", is_read: false, complaint_id: 101 },
  { id: 2, created_at: moment().subtract(3, 'days').toISOString(), user_id: 's', message: "Update: The complaint 'Leaking faucet' has been In Review for 3 days.", is_read: false, complaint_id: 102 },
  { id: 3, created_at: moment().subtract(7, 'days').toISOString(), user_id: 's', message: "Alert: 'Pest issue in Room 201' has been marked as Stuck (7 days In Progress).", is_read: true, complaint_id: 103 },
  { id: 4, created_at: moment().subtract(7, 'days').toISOString(), user_id: 's', message: "Reminder: The complaint 'Wifi Connection' has been Stuck for 7 days.", is_read: true, complaint_id: 104 },
];

const AdminNotificationPage: React.FC = () => {
  const router = useRouter();
  
  // Security and Mounting States
  const [hasMounted, setHasMounted] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  // Data states
  const [allNotifications, setAllNotifications] = useState<AdminNotification[]>([]);
  const [filteredNotifications, setFilteredNotifications] = useState<AdminNotification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [loading, setLoading] = useState(true);

  // --- 1. Combined Security & Mounting Effect ---
  useEffect(() => {
    setHasMounted(true); // Signal that we are now on the client side

    const checkAdminAccess = async () => {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        router.push('/'); // No session -> Login
        return;
      }

      const role = session.user.user_metadata?.role || session.user.app_metadata?.role;

      if (role !== 'admin') {
        router.push('/dashboard'); // Not admin -> Student Dashboard
        return;
      }

      setAuthLoading(false); // Valid admin -> Stop loading
    };

    checkAdminAccess();
  }, [router]);

  // --- 2. Fetch Notifications Effect ---
  useEffect(() => {
    if (!authLoading) {
      async function fetchNotifications() {
        setLoading(true);
        // Replace with actual Supabase fetch if needed later
        setAllNotifications(sampleNotifications); 
        setLoading(false); 
      }
      fetchNotifications();
    }
  }, [authLoading]);

  // --- Filtering Effect ---
  useEffect(() => {
    if (filter === 'unread') {
      setFilteredNotifications(allNotifications.filter(n => !n.is_read));
    } else {
      setFilteredNotifications(allNotifications);
    }
  }, [filter, allNotifications]);

  // --- Handlers ---
  const handleFilterChange = (event: React.MouseEvent<HTMLElement>, newFilter: 'all' | 'unread') => {
    if (newFilter !== null) setFilter(newFilter);
  };

  const handleNotificationClick = (notif: AdminNotification) => {
    if (notif.complaint_id) console.log('Navigate to complaint:', notif.complaint_id);
  };
  
  const handleMarkAllAsRead = async () => {
    const updated = allNotifications.map(n => ({ ...n, is_read: true }));
    setAllNotifications(updated);
  };

  // --- RENDER LOGIC ---

  // Step 1: Prevent Hydration Error by returning null until mounted
  if (!hasMounted) return null;

  // Step 2: Show loading spinner while checking role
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
        {/* Title Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h5" sx={{ fontWeight: 'bold' }}>Notifications</Typography> 
          <Button 
            variant="text" 
            size="small"
            onClick={handleMarkAllAsRead}
            disabled={allNotifications.filter(n => !n.is_read).length === 0}
            sx={{ color: '#491d74', textTransform: 'none' }}
          >
            Mark all as read
          </Button>
        </Box>

        {/* Filter Toggles */}
        <ToggleButtonGroup
          value={filter}
          exclusive
          onChange={handleFilterChange}
          size="small"
          sx={{ mb: 2, alignSelf: 'flex-start', borderRadius: '50px', boxShadow: 1, '& .MuiToggleButtonGroup-grouped': { border: 0, '&:first-of-type': { borderRadius: '50px 0 0 50px' }, '&:last-of-type': { borderRadius: '0 50px 50px 0' } } }} 
        >
          <ToggleButton value="all" sx={{ width: '100px', textTransform: 'none', '&.Mui-selected': { backgroundColor: '#FBDD50', color: 'black' } }}>All</ToggleButton>
          <ToggleButton value="unread" sx={{ width: '100px', textTransform: 'none', '&.Mui-selected': { backgroundColor: '#FBDD50', color: 'black' } }}>Unread</ToggleButton>
        </ToggleButtonGroup>

        {/* Notification List Container */}
        <Box sx={{ flex: 1, width: '100%', overflowY: 'auto', backgroundColor: 'white', borderTop: `1px solid ${grey[300]}` }}>
          {loading && <Typography sx={{ p: 2 }}>Loading...</Typography>}
          
          {!loading && filteredNotifications.length === 0 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: 8, opacity: 0.6 }}>
              <FaBell size={48} color={grey[400]} style={{ marginBottom: '16px' }} />
              <Typography sx={{ color: grey[600] }}>
                {filter === 'unread' ? "You're all caught up!" : "No notifications yet."}
              </Typography>
            </Box>
          )}

          {!loading && filteredNotifications.length > 0 && (
            <List disablePadding>
              {filteredNotifications.map((notif, index) => (
                <React.Fragment key={notif.id}>
                  <ListItemButton onClick={() => handleNotificationClick(notif)} sx={{ pt: 1.5, pb: 1.5 }}>
                    <ListItemIcon sx={{ minWidth: '32px' }}>
                      {!notif.is_read && <FaCircle size={8} color="#491d74" />}
                    </ListItemIcon>
                    <ListItemText
                      primary={<Typography variant="body1">{notif.message}</Typography>}
                      secondary={moment(notif.created_at).fromNow()}
                    />
                  </ListItemButton>
                  {index < filteredNotifications.length - 1 && <Divider component="li" />}
                </React.Fragment>
              ))}
            </List>
          )}
        </Box>
      </Box>
    </AdminLayout>
  );
};

export default AdminNotificationPage;