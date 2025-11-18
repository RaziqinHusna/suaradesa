"use client";

import React, { useEffect, useState } from 'react';
import { FaCircle, FaBell } from 'react-icons/fa'; // Used for empty state/unread dot
import { 
  Box, Button, List, ListItemButton, ListItemIcon, ListItemText, 
  Typography, ToggleButton, ToggleButtonGroup, Divider
} from '@mui/material';
import { grey } from '@mui/material/colors';
import moment from 'moment';
import StudentLayout from '../../components/studentLayout'; 
import { supabase } from '../../lib/supabaseClient'; 

// Notification Interface and Sample Data here ---
interface Notification {
  id: number;
  created_at: string;
  user_id: string;
  message: string;
  is_read: boolean;
  complaint_id: number | null;
}

const sampleNotifications: Notification[] = [
  { id: 1, created_at: moment().subtract(5, 'minutes').toISOString(), user_id: 's', message: "Your complaint 'Broken chair in library' has been updated to 'In Progress'.", is_read: false, complaint_id: 101 },
  { id: 2, created_at: moment().subtract(1, 'hour').toISOString(), user_id: 's', message: "Your complaint 'Leaking faucet in Block A' has been assigned a technician.", is_read: false, complaint_id: 102 },
  { id: 3, created_at: moment().subtract(1, 'day').toISOString(), user_id: 's', message: "Your complaint 'Pest issue in Room 201' has been 'Closed'.", is_read: true, complaint_id: 103 },
  { id: 4, created_at: moment().subtract(2, 'days').toISOString(), user_id: 's', message: "Welcome to the new complaint system!", is_read: true, complaint_id: null },
];
// --- END OF REQUIRED INTERFACE/DATA ---


const NotificationPage: React.FC = () => {
  // Data states
  const [allNotifications, setAllNotifications] = useState<Notification[]>([]);
  const [filteredNotifications, setFilteredNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [loading, setLoading] = useState(true);

  // --- Fetch Notifications Effect (Using Sample Data) ---
  useEffect(() => {
    async function fetchNotifications() {
      setLoading(true);
      setAllNotifications(sampleNotifications); // Use sample data for frontend development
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
    // Logic to mark as read and navigate (placeholder)
    if (notif.complaint_id) console.log('Navigate to complaint:', notif.complaint_id);
  };
  
  const handleMarkAllAsRead = async () => {
    // Optimistic update for visual feedback
    const updated = allNotifications.map(n => ({ ...n, is_read: true }));
    setAllNotifications(updated);
  };
  
  // --- RENDER ---
  return (
    <StudentLayout>
      <Box
        sx={{
          display: 'flex', 
          flexDirection: 'column', 
          height: '100%', 
          width: '100%',
          maxWidth: '100%',
          mt: 0.65, // Spacing consistency with TrackPage
        }}
      >
        {/* Title Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          {/* Title styling consistent with other pages */}
          <h1 className="text-left text-xl font-bold">Notifications</h1> 
          <Button 
            variant="text" 
            size="small"
            onClick={handleMarkAllAsRead}
            disabled={allNotifications.filter(n => !n.is_read).length === 0}
            sx={{ 
                color: '#491d74', 
                textTransform: 'none' // Ensures text is not all caps
            }}
          >
            Mark all as read
          </Button>
        </Box>

        {/* Filter Toggles (Pill Style) */}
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
              '&.Mui-selected, &.Mui-selected:hover': { 
                backgroundColor: 'var(--color-light-yellow)', // Light yellow BG
                color: 'var(--color-black)', // Black text
                borderColor: 'var(--color-secondary-yellow', // Solid yellow border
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
              '&.Mui-selected, &.Mui-selected:hover': { 
                backgroundColor: 'rgba(251, 221, 80, 0.2)', // Light yellow BG
                color: '#000', 
                borderColor: '#FBDD50', 
              } 
            }}
          >
            Unread
          </ToggleButton>
        </ToggleButtonGroup>

        {/* Notification List Container (Scrollable Area) */}
        <Box sx={{ 
          flex: 1, 
          width: '100%', 
          minHeight: '300px', 
          overflowY: 'auto', 
          backgroundColor: 'rgba(0, 0, 0, 0.02)', 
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
                      backgroundColor: !notif.is_read ? grey[100] : 'transparent', // Light background for unread
                      '&:hover': { backgroundColor: !notif.is_read ? grey[200] : grey[50] },
                      pt: 1.5,
                      pb: 1.5
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: '32px' }}>
                      {!notif.is_read && <FaCircle size={8} color="#491d74" />} {/* Unread dot */}
                    </ListItemIcon>
                    <ListItemText
                      primary={<Typography variant="body1" sx={{ fontWeight: !notif.is_read ? 'normal' : 'normal' }}>{notif.message}</Typography>}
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