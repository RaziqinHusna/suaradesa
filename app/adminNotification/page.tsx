"use client";

import React, { useEffect, useState } from 'react';
import { FaCircle, FaBell } from 'react-icons/fa'; 
import { 
  Box, Button, List, ListItemButton, ListItemIcon, ListItemText, 
  Typography, ToggleButton, ToggleButtonGroup, Divider
} from '@mui/material';
import { grey } from '@mui/material/colors';
import moment from 'moment';
import AdminLayout from '../../components/adminLayout'; 
import { supabase } from '../../lib/supabaseClient'; 

// --- Interface ---
interface Notification {
  id: number;
  created_at: string;
  user_id: string;
  message: string;
  is_read: boolean;
  complaint_id: number | null;
}

// --- UPDATED SAMPLE DATA (Based on your Admin Logic) ---
const sampleNotifications: Notification[] = [
  { 
    id: 1, 
    created_at: moment().subtract(3, 'days').toISOString(), 
    user_id: 's', 
    message: "Your complaint 'Broken chair in library' has been pending review for 3 days.", 
    is_read: false, 
    complaint_id: 101 
  },
  { 
    id: 2, 
    created_at: moment().subtract(3, 'days').toISOString(), 
    user_id: 's', 
    message: "Update: Your complaint 'Leaking faucet' has been In Review for 3 days.", 
    is_read: false, 
    complaint_id: 102 
  },
  { 
    id: 3, 
    created_at: moment().subtract(7, 'days').toISOString(), 
    user_id: 's', 
    message: "Alert: 'Pest issue in Room 201' has been marked as Stuck (7 days In Progress).", 
    is_read: true, 
    complaint_id: 103 
  },
  { 
    id: 4, 
    created_at: moment().subtract(7, 'days').toISOString(), 
    user_id: 's', 
    message: "Reminder: Your complaint 'Wifi Connection' has been Stuck for 7 days.", 
    is_read: true, 
    complaint_id: 104 
  },
];
// --- END SAMPLE DATA ---


const NotificationPage: React.FC = () => {
  // Data states
  const [allNotifications, setAllNotifications] = useState<Notification[]>([]);
  const [filteredNotifications, setFilteredNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [loading, setLoading] = useState(true);

  // --- Fetch Notifications Effect ---
  useEffect(() => {
    async function fetchNotifications() {
      setLoading(true);
      setAllNotifications(sampleNotifications); 
      setLoading(false); 
    }
    fetchNotifications();
  }, []); 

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

  const handleNotificationClick = (notif: Notification) => {
    if (notif.complaint_id) console.log('Navigate to complaint:', notif.complaint_id);
  };
  
  const handleMarkAllAsRead = async () => {
    const updated = allNotifications.map(n => ({ ...n, is_read: true }));
    setAllNotifications(updated);
  };
  
  // --- RENDER ---
  return (
    <AdminLayout>
      <Box
        sx={{
          display: 'flex', 
          flexDirection: 'column', 
          height: '100%', 
          width: '100%',
          maxWidth: '100%',
          mt: 0.65, 
        }}
      >
        {/* Title Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <h1 className="text-left text-xl font-bold">Notifications</h1> 
          <Button 
            variant="text" 
            size="small"
            onClick={handleMarkAllAsRead}
            disabled={allNotifications.filter(n => !n.is_read).length === 0}
            sx={{ 
                color: '#491d74', 
                textTransform: 'none' 
            }}
          >
            Mark all as read
          </Button>
        </Box>

        {/* Filter Toggles */}
        <ToggleButtonGroup
              value={filter}
              exclusive
              onChange={handleFilterChange}
              aria-label="notification filter"
              size="small"
              sx={{ 
                mt: 0.5,
                mb: 2, 
                alignSelf: 'flex-start',
                borderRadius: '50px', 
                boxShadow: 1, 
                '& .MuiToggleButtonGroup-grouped': {
                  '&:first-of-type': { borderTopLeftRadius: '50px', borderBottomLeftRadius: '50px' },
                  '&:last-of-type': { borderTopRightRadius: '50px', borderBottomRightRadius: '50px' },
                }
               }} 
            >
              <ToggleButton 
                value="all" 
                aria-label="all"
                sx={{
                  width: '100px', 
                  height: '40px', 
                  typography: 'body1', 
                  textTransform: 'none', 
                  // Unselected button is white/gray border
                  
                  // --- SELECTED STATE: Solid Yellow ---
                  '&.Mui-selected, &.Mui-selected:hover': { 
                    backgroundColor: 'var(--color-secondary-yellow)', // Solid yellow
                    color: 'var(--color-black)', // Black text for contrast
                  } 
                }}
              >
                All
              </ToggleButton>
              <ToggleButton 
                value="unread" 
                aria-label="unread"
                sx={{
                  width: '100px', 
                  height: '40px', 
                  typography: 'body1', 
                  textTransform: 'none', 
                  
                  // --- SELECTED STATE: Solid Yellow ---
                  '&.Mui-selected, &.Mui-selected:hover': { 
                    backgroundColor: 'var(--color-secondary-yellow)', // SOLID YELLOW BG
                    color: 'var(--color-black)', 
                  } 
                }}
              >
                Unread
              </ToggleButton>
            </ToggleButtonGroup>

        {/* Notification List Container */}
        <Box sx={{ 
          flex: 1, 
          width: '100%', 
          minHeight: '300px', 
          overflowY: 'auto', 
          backgroundColor: 'var(--color-white)', 
          borderTop: `1px solid ${grey[300]}`,
        }}>

          {loading && <Typography sx={{ p: 2 }}>Loading...</Typography>}
          
          {/* Empty State */}
          {!loading && filteredNotifications.length === 0 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: 8, opacity: 0.6 }}>
              <FaBell size={48} color={grey[400]} style={{ marginBottom: '16px' }} />
              <Typography sx={{ color: grey[600] }}>
                {filter === 'unread' ? "You're all caught up!" : "No notifications yet."}
              </Typography>
            </Box>
          )}

          {/* List of Notifications */}
          {!loading && filteredNotifications.length > 0 && (
            <List disablePadding>
              {filteredNotifications.map((notif, index) => (
                <React.Fragment key={notif.id}>
                  <ListItemButton 
                    onClick={() => handleNotificationClick(notif)}
                    sx={{ 
                      backgroundColor: 'transparent',
                      '&:hover': { backgroundColor: !notif.is_read ? grey[200] : grey[50] },
                      pt: 1.5,
                      pb: 1.5
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: '32px' }}>
                      {!notif.is_read && <FaCircle size={8} color="#491d74" />}
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Typography variant="body1" sx={{ fontWeight: !notif.is_read ? 'normal' : 'normal' }}>
                          {notif.message}
                        </Typography>
                      }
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

export default NotificationPage;