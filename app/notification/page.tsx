"use client";

import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { FaCircle, FaBell, FaExclamationTriangle, FaCheckCircle, FaInfoCircle } from 'react-icons/fa'; 
import { 
  Box, Button, List, ListItemButton, ListItemIcon, ListItemText, 
  Typography, ToggleButton, ToggleButtonGroup, Divider, CircularProgress
} from '@mui/material';
import { grey, amber, green, blue } from '@mui/material/colors';
import moment from 'moment';
import StudentLayout from '../../components/studentLayout'; 
import { supabase } from '../../lib/supabaseClient'; 

// --- Interfaces ---
interface DbNotification {
  id: number;
  created_at: string;
  message: string;
  is_read: boolean;
  complaint_id: number | null;
  user_id: string; // Mandatory for student notifications
}

interface ComplaintData {
  complaint_id: number;
  created_at: string;
  complaint_status: string;
  complaint_title: string;
}

const NotificationPage: React.FC = () => {
  const router = useRouter();
  
  // Ref to ensure logic runs only once per mount
  const hasRunLogic = useRef(false);

  const [hasMounted, setHasMounted] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [userUuid, setUserUuid] = useState<string | null>(null);

  const [allNotifications, setAllNotifications] = useState<DbNotification[]>([]);
  const [filteredNotifications, setFilteredNotifications] = useState<DbNotification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [loading, setLoading] = useState(true);

  // --- 1. Session Check ---
  useEffect(() => {
    setHasMounted(true);
    const checkUser = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
            router.push("/"); 
        } else {
            // Ensure strictly student access if needed, or just valid user
            setUserUuid(session.user.id);
            setAuthLoading(false);
        }
    };
    checkUser();
  }, [router]);

  // --- 2. LOGIC ENGINE (Automated Checks) ---
  useEffect(() => {
    if (authLoading || !userUuid || hasRunLogic.current) return;

    const runStudentLogic = async () => {
        hasRunLogic.current = true;
        setLoading(true);

        // A. Fetch Existing Notifications (for this user)
        const { data: existingData } = await supabase
            .from('notifications')
            .select('*')
            .eq('user_id', userUuid)
            .order('created_at', { ascending: false });
        
        let currentNotifications = (existingData as DbNotification[]) || [];

        // B. Fetch Student's Complaints
        const { data: complaintData } = await supabase
            .from('complaint_form')
            .select('complaint_id, created_at, complaint_status, complaint_title')
            .eq('user_uuid', userUuid); // Only fetch this student's complaints

        if (complaintData) {
            const complaints = complaintData as ComplaintData[];
            const now = moment();
            const newInserts = [];

            for (const complaint of complaints) {
                const createdTime = moment(complaint.created_at);
                const daysElapsed = now.diff(createdTime, 'days');
                let message = "";
                let shouldInsert = false;

                // --- TRIGGER 1: "Stuck" Alert ---
                if (complaint.complaint_status === 'Stuck') {
                    message = `Update: Your complaint '${complaint.complaint_title}' is currently marked as 'Stuck'. We are addressing the delay.`;
                    shouldInsert = true;
                }

                // --- TRIGGER 2: "Request to Close Case" (Primary Alert) ---
                else if (complaint.complaint_status === 'Request to Close Case') {
                    
                    // --- TRIGGER 3: Auto-Close Logic (7 Days Timeout) ---
                    // Note: In a real app, we'd check when the status CHANGED. 
                    // For this demo, we check if the complaint itself is old enough or use a specific logic.
                    // Here we simulate: If it's been in this state (checked via simple age or logic), close it.
                    // For safety in this demo, I will use a logic that checks if a notification ALREADY exists for this.
                    
                    const closeRequestNotif = currentNotifications.find(n => 
                        n.complaint_id === complaint.complaint_id && 
                        n.message.includes("Action Required")
                    );

                    if (closeRequestNotif && moment(now).diff(moment(closeRequestNotif.created_at), 'days') >= 7) {
                        // AUTOMATION: If the user ignored the "Action Required" notif for 7 days, CLOSE IT.
                        await supabase
                            .from('complaint_form')
                            .update({ complaint_status: 'Closed Case' })
                            .eq('complaint_id', complaint.complaint_id);
                        
                        // Notify about auto-closure
                        message = `System: Complaint '${complaint.complaint_title}' was automatically Closed due to 7 days of inactivity.`;
                        shouldInsert = true;

                    } else {
                        // Normal notification asking for verification
                        message = `Action Required: Admin has resolved '${complaint.complaint_title}'. Please verify and close the case.`;
                        shouldInsert = true;
                    }
                }

                // --- DUPLICATE CHECK ---
                if (shouldInsert && message) {
                    const alreadyExists = currentNotifications.some(n => 
                        n.complaint_id === complaint.complaint_id && 
                        n.message === message
                    );

                    if (!alreadyExists) {
                        newInserts.push({
                            user_id: userUuid,
                            message: message,
                            complaint_id: complaint.complaint_id,
                            is_read: false,
                            created_at: now.toISOString()
                        });
                    }
                }
            }

            // Batch Insert
            if (newInserts.length > 0) {
                const { data: insertedData } = await supabase
                    .from('notifications')
                    .insert(newInserts)
                    .select();
                
                if (insertedData) {
                    currentNotifications = [...insertedData, ...currentNotifications];
                }
            }
        }

        setAllNotifications(currentNotifications);
        setLoading(false);
    };

    runStudentLogic();
  }, [authLoading, userUuid]);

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

  const handleNotificationClick = async (notif: DbNotification) => {
    // 1. Optimistic Update
    const updatedList = allNotifications.map(n => n.id === notif.id ? { ...n, is_read: true } : n);
    setAllNotifications(updatedList);

    // 2. Database Update
    if (!notif.is_read) {
      await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notif.id);
    }
    
    // 3. Navigation
    if (notif.complaint_id) {
      router.push(`/track?id=${notif.complaint_id}`);
    }
  };
  
  const handleMarkAllAsRead = async () => {
    if (!userUuid) return;
    setAllNotifications(prev => prev.map(n => ({ ...n, is_read: true })));

    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userUuid)
      .eq('is_read', false);
  };

  // Helper for icons based on message content
  const getIcon = (message: string) => {
      if (message.includes("Action Required")) return <FaCheckCircle size={16} color={green[500]} />;
      if (message.includes("Stuck")) return <FaExclamationTriangle size={16} color={amber[700]} />;
      return <FaInfoCircle size={16} color={blue[500]} />;
  };

  if (authLoading) {
      return (
          <Box sx={{ display: 'flex', height: '100vh', justifyContent: 'center', alignItems: 'center' }}>
              <CircularProgress sx={{ color: '#491d74' }} />
          </Box>
      );
  }

  return (
    <StudentLayout>
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', mt: 0.65 }}>
        {/* Title Header */}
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

        {/* Filter Toggles */}
        <ToggleButtonGroup
          value={filter}
          exclusive
          onChange={handleFilterChange}
          size="small"
          sx={{ 
            mb: 2, alignSelf: 'flex-start', borderRadius: '50px', boxShadow: 1, backgroundColor: 'white',
            '& .MuiToggleButtonGroup-grouped': {
              border: 0,
              '&:first-of-type': { borderRadius: '50px 0 0 50px' },
              '&:last-of-type': { borderRadius: '0 50px 50px 0' },
            }
          }} 
        >
          <ToggleButton value="all" sx={{ width: '100px', textTransform: 'none', '&.Mui-selected': { backgroundColor: '#FBDD50', color: 'black' } }}>
            All
          </ToggleButton>
          <ToggleButton value="unread" sx={{ width: '100px', textTransform: 'none', '&.Mui-selected': { backgroundColor: '#FBDD50', color: 'black' } }}>
            Unread
          </ToggleButton>
        </ToggleButtonGroup>

        {/* Notification List Container */}
        <Box sx={{ flex: 1, width: '100%', overflowY: 'auto', bgcolor: 'white', borderTop: `1px solid ${grey[300]}` }}>
          {loading ? (
             <Box sx={{ display: 'flex', justifyContent: 'center', pt: 4 }}><CircularProgress sx={{ color: '#491d74' }} /></Box>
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
                    sx={{ 
                        py: 1.5, 
                        backgroundColor: notif.is_read ? 'transparent' : '#fffbeb', // Highlight unread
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
                            alignItems: 'center',
                            width: '100%',                   
                            gap: 2, 
                            mb: 0.5 
                        }}>
                             <Typography variant="body1" sx={{ fontWeight: notif.is_read ? 'normal' : 'bold', flex: 1 }}>
                                {notif.message}
                             </Typography>

                             {!notif.is_read && (
                                <Box sx={{ flexShrink: 0 }}> 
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
    </StudentLayout>
  );
};

export default NotificationPage;