"use client";

import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { FaCircle, FaBell, FaExclamationTriangle, FaInfoCircle, FaClock } from 'react-icons/fa'; 
import { 
  Box, Button, List, ListItemButton, ListItemIcon, ListItemText, 
  Typography, ToggleButton, ToggleButtonGroup, Divider, CircularProgress
} from '@mui/material';
import { grey, red, amber, blue } from '@mui/material/colors';
import moment from 'moment';
import AdminLayout from '../../components/adminLayout'; 
import { supabase } from '../../lib/supabaseClient'; 

interface DbNotification {
  id: number;
  created_at: string;
  message: string;
  is_read: boolean;
  complaint_id: number | null;
  user_id: string;
}

interface ComplaintData {
  complaint_id: number;
  created_at: string;
  complaint_status: string;
  technician_id: string | null;
  complaint_category: string;
}

const AdminNotificationPage: React.FC = () => {
  const router = useRouter();
  
  const hasRunLogic = useRef(false);

  const [hasMounted, setHasMounted] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  const [allNotifications, setAllNotifications] = useState<DbNotification[]>([]);
  const [filteredNotifications, setFilteredNotifications] = useState<DbNotification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setHasMounted(true);
    const checkAdminAccess = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
         router.push('/');
         return;
      }

      const userRole = session.user.user_metadata?.role || session.user.app_metadata?.role;
      if (userRole !== 'admin') {
          console.warn("Unauthorized access attempt blocked.");
          router.push('/dashboard'); 
          return;
      }

      setAuthLoading(false); 
    };
    checkAdminAccess();
  }, [router]);

  useEffect(() => {
    if (authLoading || hasRunLogic.current) return;

    const initializeNotifications = async () => {
        hasRunLogic.current = true; 
        setLoading(true);
        
        const { data: existingData, error: notifError } = await supabase
          .from('notifications')
          .select('*')
          .order('created_at', { ascending: false });

        if (notifError) console.error("Error fetching notifications:", notifError);
        
        let currentNotifications = (existingData as DbNotification[]) || [];

        const { data: complaintData, error: complaintError } = await supabase
          .from('complaint_form')
          .select('complaint_id, created_at, complaint_status, technician_id, complaint_category');

        if (complaintData) {
            const complaints = complaintData as ComplaintData[];
            const now = moment();
            const newInserts = [];

            for (const complaint of complaints) {
                if (!complaint.complaint_id || typeof complaint.complaint_id !== 'number') continue;
                
                const createdTime = moment(complaint.created_at);
                if (!createdTime.isValid()) continue;

                const daysElapsed = now.diff(createdTime, 'days');
                let message = "";
                
                if (complaint.complaint_status === 'Case Submitted') {
                    if (daysElapsed >= 7) {
                        message = `ESCALATION: Complaint #${complaint.complaint_id} (${complaint.complaint_category}) unreviewed for ${daysElapsed} days.`;
                    } else if (daysElapsed >= 3) {
                        message = `Reminder: Complaint #${complaint.complaint_id} pending review for ${daysElapsed} days.`;
                    }
                }

                else if (complaint.complaint_status === 'In Review' && !complaint.technician_id) {
                    if (daysElapsed >= 3) {
                        message = `Action Required: Complaint #${complaint.complaint_id} is 'In Review' but has no technician assigned.`;
                    }
                }

                else if (complaint.complaint_status === 'In Progress') {
                    if (daysElapsed >= 7) {
                        await supabase
                          .from('complaint_form')
                          .update({ 
                              complaint_status: 'Stuck',
                              complaint_reason_stuck: 'Auto-transitioned: In Progress for > 7 days.'
                          })
                          .eq('complaint_id', complaint.complaint_id);

                        message = `SYSTEM UPDATE: Complaint #${complaint.complaint_id} auto-transitioned to 'Stuck' due to 7 days of inactivity.`;
                    }
                }

                else if (complaint.complaint_status === 'Stuck') {
                    if (daysElapsed >= 14) {
                        message = `ESCALATION: Complaint #${complaint.complaint_id} has been 'Stuck' for extended period.`;
                    }
                }

                if (message) {
                    const alreadyExists = currentNotifications.some(n => 
                        n.complaint_id === complaint.complaint_id && 
                        n.message === message
                    );

                    if (!alreadyExists) {
                        newInserts.push({
                            message: message,
                            complaint_id: complaint.complaint_id,
                            is_read: false,
                            created_at: now.toISOString()
                        });
                    }
                }
            }

            if (newInserts.length > 0) {
                const { data: insertedData, error: insertError } = await supabase
                    .from('notifications')
                    .insert(newInserts)
                    .select();

                if (insertError) {
                    console.error("Error creating notifications:", insertError.message);
                } else if (insertedData) {
                    currentNotifications = [...insertedData, ...currentNotifications];
                }
            }
        }

        currentNotifications.sort((a, b) => 
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );

        setAllNotifications(currentNotifications);
        setLoading(false);
    };

    initializeNotifications();
  }, [authLoading]);

  useEffect(() => {
    if (filter === 'unread') {
      setFilteredNotifications(allNotifications.filter(n => !n.is_read));
    } else {
      setFilteredNotifications(allNotifications);
    }
  }, [filter, allNotifications]);

  const handleFilterChange = (event: React.MouseEvent<HTMLElement>, newFilter: 'all' | 'unread') => {
    if (newFilter !== null) setFilter(newFilter);
  };

  const handleNotificationClick = async (notif: DbNotification) => {
    const updatedList = allNotifications.map(n => n.id === notif.id ? { ...n, is_read: true } : n);
    setAllNotifications(updatedList);

    if (!notif.is_read) {
        await supabase
          .from('notifications')
          .update({ is_read: true })
          .eq('id', notif.id);
    }

    if (notif.complaint_id) {
        router.push(`/complaintManagement?search=${notif.complaint_id}`); 
    }
  };
  
  const handleMarkAllAsRead = async () => {
    const updated = allNotifications.map(n => ({ ...n, is_read: true }));
    setAllNotifications(updated);

    await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('is_read', false);
  };

  const getIcon = (message: string) => {
      if (message.includes("ESCALATION")) return <FaExclamationTriangle size={16} color={red[500]} />;
      if (message.includes("Reminder") || message.includes("Action")) return <FaClock size={16} color={amber[700]} />;
      return <FaInfoCircle size={16} color={blue[500]} />;
  };

  if (!hasMounted) return null;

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
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h5" sx={{ fontWeight: 'bold' }}>Notifications</Typography> 
          <Button 
            variant="text" 
            size="small"
            onClick={handleMarkAllAsRead}
            disabled={allNotifications.filter(n => !n.is_read).length === 0}
            sx={{ color: '#491d74', textTransform: 'none', fontWeight: 'bold' }}
          >
            Mark all as read
          </Button>
        </Box>

        <ToggleButtonGroup
          value={filter}
          exclusive
          onChange={handleFilterChange}
          size="small"
          sx={{ 
              mb: 2, 
              alignSelf: 'flex-start', 
              borderRadius: '50px', 
              boxShadow: 1,
              backgroundColor: 'white',
              '& .MuiToggleButtonGroup-grouped': { 
                  border: 0, 
                  '&:first-of-type': { borderRadius: '50px 0 0 50px' }, 
                  '&:last-of-type': { borderRadius: '0 50px 50px 0' } 
               } 
          }} 
        >
          <ToggleButton value="all" sx={{ width: '100px', textTransform: 'none', '&.Mui-selected': { backgroundColor: '#FBDD50', color: 'black' } }}>All</ToggleButton>
          <ToggleButton value="unread" sx={{ width: '100px', textTransform: 'none', '&.Mui-selected': { backgroundColor: '#FBDD50', color: 'black' } }}>Unread</ToggleButton>
        </ToggleButtonGroup>

        <Box sx={{ flex: 1, width: '100%', overflowY: 'auto', backgroundColor: 'white', borderTop: `1px solid ${grey[300]}` }}>
          
          {loading && (
             <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
                <CircularProgress sx={{ color: '#491d74' }} />
             </Box>
          )}
          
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
                  <ListItemButton 
                    onClick={() => handleNotificationClick(notif)} 
                    sx={{ 
                        pt: 1.5, pb: 1.5,
                        backgroundColor: notif.is_read ? 'transparent' : '#fffbeb',
                        '&:hover': { backgroundColor: '#f5f5f5' }
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: '32px', mt: 0.5, alignSelf: 'flex-start' }}>
                       {getIcon(notif.message)}
                    </ListItemIcon>
                    
                    <ListItemText
                      primary={
                        <Box sx={{ 
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            alignItems: 'flex-center',        
                            width: '100%',                   
                            gap: 2, 
                            mb: 0.5 
                        }}>
                             <Typography variant="body1" sx={{ fontWeight: notif.is_read ? 'normal' : 'bold', flex: 1 }}>
                                {notif.message}
                             </Typography>

                             {!notif.is_read && (
                                <Box sx={{ pt: 0.5, flexShrink: 0 }}> 
                                    <FaCircle size={8} color="#491d74" />
                                </Box>
                             )}
                        </Box>
                      }
                      secondary={
                          <Typography variant="caption" sx={{ color: grey[600] }}>
                              {moment(notif.created_at).fromNow()}
                          </Typography>
                      }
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