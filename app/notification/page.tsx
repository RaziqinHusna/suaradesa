"use client";

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation'; // Import useRouter
import { FaCircle, FaBell } from 'react-icons/fa'; 
import { 
  Box, Button, List, ListItemButton, ListItemIcon, ListItemText, 
  Typography, ToggleButton, ToggleButtonGroup, Divider, CircularProgress
} from '@mui/material';
import { grey } from '@mui/material/colors';
import moment from 'moment';
import StudentLayout from '../../components/studentLayout'; 
import { supabase } from '../../lib/supabaseClient'; 

interface Notification {
  id: number;
  created_at: string;
  user_id: string;
  message: string;
  is_read: boolean;
  complaint_id: number | null;
}

const NotificationPage: React.FC = () => {
  const router = useRouter();
  
  // Auth and Data states
  const [allNotifications, setAllNotifications] = useState<Notification[]>([]);
  const [filteredNotifications, setFilteredNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(true); // Tracking session check

  // --- 1. Session Check (Gatekeeper) ---
  useEffect(() => {
          const checkUser = async () => {
              const { data: { session } } = await supabase.auth.getSession();
              if (!session) {
                  router.push("/"); 
              } else {
                  const role = session.user.user_metadata?.role || session.user.app_metadata?.role;
                  if (role === 'admin') {
                      router.push("/adminDashboard"); 
                  } else {
                      setAuthLoading(false);
                  }
              }
          };
          checkUser();
      }, [router]);

  // --- 2. Fetch Notifications (Modified to fetch real user data) ---
  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    
    // Get the current user's ID
    const { data: { user } } = await supabase.auth.getUser();
    
    if (user) {
      const { data, error } = await supabase
        .from('notifications') // Ensure your table name is correct
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (!error && data) {
        setAllNotifications(data as Notification[]);
      } else {
        console.error("Error fetching notifications:", error);
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!authLoading) {
      fetchNotifications();
    }
  }, [authLoading, fetchNotifications]);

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

  const handleNotificationClick = async (notif: Notification) => {
    if (!notif.is_read) {
      // Mark as read in DB
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notif.id);

      if (!error) {
        setAllNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, is_read: true } : n));
      }
    }
    
    if (notif.complaint_id) {
      router.push(`/track?id=${notif.complaint_id}`); // Redirect user to the specific complaint
    }
  };
  
  const handleMarkAllAsRead = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', user.id)
      .eq('is_read', false);

    if (!error) {
      setAllNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    }
  };


  // --- LOGIC: PREVENT PAGE FLASH ---
    if (authLoading) {
        return (
            <div style={{ display: 'flex', height: '100vh', width: '100vw', justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
                <p style={{ color: '#491d74', fontWeight: 'bold' }}>Verifying Session...</p>
            </div>
        );
    }


  return (
    <StudentLayout>
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', mt: 0.65 }}>
        {/* Title Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <h1 className="text-left text-xl font-bold">Notifications</h1> 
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
          sx={{ 
            mt: 0.5, mb: 2, alignSelf: 'flex-start', borderRadius: '50px', boxShadow: 1, 
            '& .MuiToggleButtonGroup-grouped': {
              '&:first-of-type': { borderTopLeftRadius: '50px', borderBottomLeftRadius: '50px' },
              '&:last-of-type': { borderTopRightRadius: '50px', borderBottomRightRadius: '50px' },
            }
          }} 
        >
          <ToggleButton value="all" sx={{ width: '100px', height: '40px', textTransform: 'none', '&.Mui-selected': { backgroundColor: 'var(--color-secondary-yellow)', color: 'black' } }}>
            All
          </ToggleButton>
          <ToggleButton value="unread" sx={{ width: '100px', height: '40px', textTransform: 'none', '&.Mui-selected': { backgroundColor: 'var(--color-secondary-yellow)', color: 'black' } }}>
            Unread
          </ToggleButton>
        </ToggleButtonGroup>

        {/* Notification List Container */}
        <Box sx={{ flex: 1, width: '100%', overflowY: 'auto', bgcolor: 'white', borderTop: `1px solid ${grey[300]}` }}>
          {loading ? (
             <Box sx={{ p: 4, textAlign: 'center' }}><CircularProgress size={24} /></Box>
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
                <React.Fragment key={notif.id}>
                  <ListItemButton 
                    onClick={() => handleNotificationClick(notif)}
                    sx={{ py: 1.5, bgcolor: notif.is_read ? 'transparent' : 'rgba(73, 29, 116, 0.03)' }}
                  >
                    <ListItemIcon sx={{ minWidth: '32px' }}>
                      {!notif.is_read && <FaCircle size={8} color="#491d74" />}
                    </ListItemIcon>
                    <ListItemText
                      primary={<Typography variant="body1" sx={{ fontWeight: !notif.is_read ? '600' : 'normal' }}>{notif.message}</Typography>}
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
    </StudentLayout>
  );
};

export default NotificationPage;