"use client";

import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { 
  FaBars, FaUserCircle, FaBell, FaSignOutAlt, FaTachometerAlt, 
  FaPlus, FaHistory, FaClipboardList, FaCogs 
} from 'react-icons/fa';
// --- 1. Added new imports for the layout ---
import { 
  Box, 
  Button, 
  List, 
  ListItem, 
  ListItemButton, 
  ListItemIcon, 
  ListItemText, 
  Typography,
  ToggleButton,
  ToggleButtonGroup,
  Divider,
  Paper // Used for the main container
} from '@mui/material';
import { grey } from '@mui/material/colors';
import { supabase } from '../../lib/supabaseClient'; // Make sure this path is correct
import moment from 'moment';
import { User } from '@supabase/supabase-js';
import { FaCircle } from 'react-icons/fa'; // A simple dot icon

// --- 2. Define the Notification interface (matches your new table) ---
interface Notification {
  id: number;
  created_at: string;
  user_id: string;
  message: string;
  is_read: boolean;
  complaint_id: number | null;
}

// --- 3. SAMPLE DATA (Remove this when you fetch real data) ---
const sampleNotifications: Notification[] = [
  {
    id: 1,
    created_at: moment().subtract(5, 'minutes').toISOString(),
    user_id: 'sample-user-id',
    message: "Your complaint 'Broken chair in library' has been updated to 'In Progress'.",
    is_read: false,
    complaint_id: 101,
  },
  {
    id: 2,
    created_at: moment().subtract(1, 'hour').toISOString(),
    user_id: 'sample-user-id',
    message: "Your complaint 'Leaking faucet in Block A' has been assigned a technician.",
    is_read: false,
    complaint_id: 102,
  },
  {
    id: 3,
    created_at: moment().subtract(1, 'day').toISOString(),
    user_id: 'sample-user-id',
    message: "Your complaint 'Pest issue in Room 201' has been 'Closed'.",
    is_read: true,
    complaint_id: 103,
  },
  {
    id: 4,
    created_at: moment().subtract(2, 'days').toISOString(),
    user_id: 'sample-user-id',
    message: "Welcome to the new complaint system!",
    is_read: true,
    complaint_id: null,
  },
];

import { usePathname } from 'next/navigation';

const NotificationPage: React.FC = () => {
  const router = useRouter();
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const headerHeight = 60;
  const [isVerySmallScreen, setIsVerySmallScreen] = useState(false);
  const [hoveredIcon, setHoveredIcon] = React.useState<string | null>(null);

  // --- 4. State for notifications ---
  const [user, setUser] = useState<User | null>(null);
  const [allNotifications, setAllNotifications] = useState<Notification[]>([]);
  const [filteredNotifications, setFilteredNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [loading, setLoading] = useState(true);

  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };
  const [hoveredMenuItem, setHoveredMenuItem] = useState<string | null>(null);
  const pathname = usePathname();

  const [gridKey, setGridKey] = useState(0);

  const handleSidebarToggle = () => {
    setSidebarOpen(prev => !prev);
    setGridKey(prev => prev + 1); // force remount
  };

  // --- 5. Resize and User Effects (Slightly modified) ---
  useEffect(() => {
    // Handle resize
    const handleResize = () => {
    const width = window.innerWidth;
      if (width < 768) {
        setIsMobile(true);
      } else {
        setIsMobile(false);
      }
      setIsVerySmallScreen(width < 480); // For example, less than 480px is very small
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    getUser();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

// --- 6. Effect to fetch or load notifications ---
  useEffect(() => {
    // This function will fetch your real data.
    async function fetchNotifications() {
      setLoading(true); // <--- Moved inside
      
      // const { data, error } = await supabase
      //   .from('notifications')
      //   .select('*')
      //   .order('created_at', { ascending: false });
      // ... (rest of your fetch logic)

      // --- Using Sample Data ---
      setAllNotifications(sampleNotifications);
      // --- End of Sample Data block ---

      setLoading(false); // <--- This will now be called
    }
    
    fetchNotifications();
  }, []); // <-- Changed dependency array to empty

  // --- 7. Effect to filter notifications ---
  useEffect(() => {
    if (filter === 'unread') {
      setFilteredNotifications(allNotifications.filter(n => !n.is_read));
    } else {
      setFilteredNotifications(allNotifications);
    }
  }, [filter, allNotifications]);

  // --- 8. Handlers ---
  const handleFilterChange = (
    event: React.MouseEvent<HTMLElement>,
    newFilter: 'all' | 'unread',
  ) => {
    if (newFilter !== null) {
      setFilter(newFilter);
    }
  };

  const handleNotificationClick = (notif: Notification) => {
    // Mark as read
    // ... (logic to update Supabase)
    
    // Navigate to the complaint
    if (notif.complaint_id) {
      // You can't just push to /track. You need to pass the ID.
      // Let's assume /track can handle a query param
      // router.push(`/track?complaint_id=${notif.complaint_id}`);
      
      // For now, let's just log it
      console.log('Navigate to complaint:', notif.complaint_id);
    }
  };
  
  const handleMarkAllAsRead = async () => {
    if (!user) return;
    
    // This is for visual testing
    const updated = allNotifications.map(n => ({ ...n, is_read: true }));
    setAllNotifications(updated);

    // --- Real Supabase query ---
    // const { error } = await supabase
    //   .from('notifications')
    //   .update({ is_read: true })
    //   .eq('user_id', user.id)
    //   .eq('is_read', false);
      
    // if (error) {
    //   console.error('Error marking all as read:', error);
    // }
  };
  
    return (
      <>
        {/* Header */}
        <header
          style={{
            backgroundColor: '#491d74',
            display: 'flex',
            position: 'fixed',
            top: 0,
            height: 55,
            width: '100%',
            alignItems: 'center',
            padding: '10px 20px',
            zIndex: 1000,
            
            }}
            className="w-full"
             >
                    {isMobile && (
                      <div style={{ cursor: 'pointer', marginRight: '10px' }} onClick={toggleSidebar}>
                        <FaBars size={20} color="white" style={{color: hoveredIcon === 'sidebar' ? '#ccc' : 'white', }} 
                        onMouseEnter={() => setHoveredIcon('sidebar')}
                        onMouseLeave={() => setHoveredIcon(null)}
                      /> 
                      </div>
                    )}
                    <img
                      src="/logobw.png"
                      alt="Logo"
                      className="h-8 w-auto"
                      style={{ cursor: 'pointer'}}
                      onClick={() => {
                        if (isMobile) toggleSidebar();
                      }}
                    />
        
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div
              style={{ cursor: 'pointer', color: 'white', fontSize: '10px' }}
              onClick={() => router.push('/adminDashboard')}
              >
              Admin Page
          </div>
              <FaBell size={20} style={{ cursor: 'pointer', color: hoveredIcon === 'bell' ? '#ccc' : 'white' }} 
                
                onMouseEnter={() => setHoveredIcon('bell')}
                onMouseLeave={() => setHoveredIcon(null)}
                onClick={() => router.push('/notification')} />
              <FaUserCircle size={20} style={{ cursor: 'pointer', color: hoveredIcon === 'profile' ? '#ccc' : 'white' }} 
                onMouseEnter={() => setHoveredIcon('profile')}
                onMouseLeave={() => setHoveredIcon(null)}
                onClick={() => router.push('/profile')} />
          </div>
      </header>

      {/* Container for sidebar and content */}
        <div style={{ display: 'flex', minHeight: 'calc(100vh - 60px)', position: 'relative' }}>
          {/* Sidebar */}
          {(isSidebarOpen || !isMobile) && (
            <div
              style={{
                  position: isVerySmallScreen && isSidebarOpen ? 'fixed' : 'fixed', // keep fixed for small screens
                  top: `${headerHeight}px`,
                  left: isVerySmallScreen && isSidebarOpen ? 0 : 0,
                  width: isVerySmallScreen && isSidebarOpen ? '100%' : '250px',
                  height: isVerySmallScreen && isSidebarOpen ? 'calc(100vh - 60px)' : `calc(100vh - ${headerHeight}px)`,
                  backgroundColor: '#fff',
                  color: '#000',
                  paddingTop: '10px',
                  boxShadow: isVerySmallScreen && isSidebarOpen ? 'none' : '2px 0 5px rgba(0,0,0,0.1)',
                  overflowY: 'auto',
                  zIndex: 1000,
              }}
              >
              {/* Top menu items */}
              <div style={{ paddingBottom: '50px' }}> {/* Add bottom padding to avoid overlap with bottom menu */}
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                  <li
                      style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                      backgroundColor: pathname === '/dashboard'
                            ? '#491d74' // active page: purple background
                            : hoveredMenuItem === 'Dashboard'
                              ? '#e0e0e0' // hover: gray background
                              : 'transparent',   
                            color: pathname === '/dashboard' ? 'white' : 'black',                 
                            fontWeight: pathname === '/dashboard' ? 'bold' : 'normal',
                          }}
                      onMouseEnter={() => setHoveredMenuItem('Dashboard')}
                      onMouseLeave={() => setHoveredMenuItem(null)}
                      onClick={() => router.push('/dashboard')}
                  >
                      <FaTachometerAlt size={20} style={{ marginRight: '10px' }} /> Dashboard
                  </li>
                  <li
                      style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                      backgroundColor: pathname === '/create'
                            ? '#491d74' // active page: purple background
                            : hoveredMenuItem === 'Create Complaint'
                              ? '#e0e0e0' // hover: gray background
                              : 'transparent',   
                            color: pathname === '/create' ? 'white' : 'black',                 
                            fontWeight: pathname === '/create' ? 'bold' : 'normal',
                          }}
                      onMouseEnter={() => setHoveredMenuItem('Create Complaint')}
                      onMouseLeave={() => setHoveredMenuItem(null)}
                      onClick={() => router.push('/create')}
                  >
                      <FaPlus size={20} style={{ marginRight: '10px' }} /> Create Complaint
                  </li>
                  <li
                      style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                      backgroundColor: pathname === '/track'
                            ? '#491d74' // active page: purple background
                            : hoveredMenuItem === 'Track Complaint'
                              ? '#e0e0e0' // hover: gray background
                              : 'transparent',   
                            color: pathname === '/track' ? 'white' : 'black',                 
                            fontWeight: pathname === '/track' ? 'bold' : 'normal',
                          }}
                      onMouseEnter={() => setHoveredMenuItem('Track Complaint')}
                      onMouseLeave={() => setHoveredMenuItem(null)}
                      onClick={() => router.push('/track')}
                  >
                      <FaClipboardList size={20} style={{ marginRight: '10px' }} /> Track Complaint
                  </li>
                  <li
                      style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                      backgroundColor: pathname === '/history'
                            ? '#491d74' // active page: purple background
                            : hoveredMenuItem === 'Complaint History'
                              ? '#e0e0e0' // hover: gray background
                              : 'transparent',   
                            color: pathname === '/history' ? 'white' : 'black',                 
                            fontWeight: pathname === '/history' ? 'bold' : 'normal',
                          }}
                      onMouseEnter={() => setHoveredMenuItem('Complaint History')}
                      onMouseLeave={() => setHoveredMenuItem(null)}
                      onClick={() => router.push('/history')}
                  >
                      <FaHistory size={20} style={{ marginRight: '10px' }} /> Complaint History
                  </li>
                  </ul>
              </div>
  
              {/* Bottom menu items */}
              <div
                  style={{
                  position: 'absolute',
                  bottom: '10px',
                  left: 0,
                  width: '250px',
                  padding: '0 15px',
                  }}
              >
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                  <li
                      style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                      backgroundColor: pathname === '/settings'
                            ? '#491d74' // active page: purple background
                            : hoveredMenuItem === 'Setting'
                              ? '#e0e0e0' // hover: gray background
                              : 'transparent',   
                            color: pathname === '/settings' ? 'white' : 'black',                 
                            fontWeight: pathname === '/settings' ? 'bold' : 'normal',
                          }}
                      onMouseEnter={() => setHoveredMenuItem('Setting')}
                      onMouseLeave={() => setHoveredMenuItem(null)}
                      onClick={() => router.push('/settings')}
                  >
                      <FaCogs size={20} style={{ marginRight: '10px' }} /> Setting
                  </li>
                  <li
                      style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center', color: 'red',
                      backgroundColor:
                              hoveredMenuItem === 'Logout'
                              ? '#e0e0e0' // hover: gray background
                              : 'transparent',   
                           }}
                      onMouseEnter={() => setHoveredMenuItem('Logout')}
                      onMouseLeave={() => setHoveredMenuItem(null)}
                      onClick={() => router.push('/')}
                  >
                      <FaSignOutAlt size={20} style={{ marginRight: '10px' }} /> Logout
                  </li>
                  </ul>
              </div>
              </div>
          )}
  

        {/* --- 9. AMENDED MAIN CONTENT LAYOUT --- */}
        <div
          style={{
            padding: '20px',
              marginLeft: (isSidebarOpen || !isMobile) ? '250px' : '0',
              marginTop: 60,
              transition: 'margin-left 0.3s ease',
              display: 'flex',
              flexDirection: 'column',
              height: 'calc(100vh - 60px)',
              boxSizing: 'border-box',
              flex: 1 
          }}
        >
          {/* Main Content Box (Flex Column) - Replaces Paper */}
          <Box
            sx={{
              display: 'flex', 
              flexDirection: 'column', 
              height: '100%', // Fills parent
              width: '100%',
              maxWidth: '100%',
              mt: 0.65,
            }}
          >
            {/* Header: Title + Mark all as read */}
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
              aria-label="notification filter"
              size="small"
              sx={{ 
                mt: 0.5,
                mb: 2, 
                alignSelf: 'flex-start',
                
                // --- Standard pill container ---
                borderRadius: '50px', 
                boxShadow: 1, 
                '& .MuiToggleButtonGroup-grouped': {
                  // This ensures the buttons fit the pill shape
                  '&:first-of-type': {
                    borderTopLeftRadius: '50px',
                    borderBottomLeftRadius: '50px',
                  },
                  '&:last-of-type': {
                    borderTopRightRadius: '50px',
                    borderBottomRightRadius: '50px',
                  },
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
                  // Default (unselected) state is white with gray text

                  // --- Selected State Styling ---
                  '&.Mui-selected, &.Mui-selected:hover': { 
                    backgroundColor: 'rgba(255, 223, 12, 0.2)', // Light yellow background
                    color: '#000', // Black text
                    borderColor: '#FBDD50', // Solid yellow border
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
                  // Default (unselected) state is white with gray text
                  
                  // --- Selected State Styling ---
                  '&.Mui-selected, &.Mui-selected:hover': { 
                    backgroundColor: 'rgba(255, 223, 12, 0.2)', // Light yellow background
                    color: '#000', // Black text
                    borderColor: '#FBDD50', // Solid yellow border
                  } 
                }}
              >
                Unread
              </ToggleButton>
            </ToggleButtonGroup>

            {/* Notification List Container (Takes remaining space) */}
            <Box sx={{ 
              flex: 1, // <-- Takes remaining space
              width: '100%', 
              minHeight: '300px', // For smaller screens
              overflowY: 'auto', // <-- Makes the LIST scroll, not the page
              backgroundColor: 'rgba(0, 0, 0, 0.02)', // <-- Matches TrackPage DataGrid
              borderTop: `1px solid ${grey[300]}`,
            }}>

              {loading && <Typography sx={{ p: 2 }}>Loading...</Typography>}
              
              {!loading && filteredNotifications.length === 0 && (
                <Typography sx={{ textAlign: 'center', color: grey[600], mt: 4 }}>
                  {filter === 'unread' ? "You're all caught up!" : "No notifications found."}
                </Typography>
              )}

              {!loading && filteredNotifications.length > 0 && (
                <List disablePadding>
                  {filteredNotifications.map((notif, index) => (
                    <React.Fragment key={notif.id}>
                      <ListItemButton 
                        onClick={() => handleNotificationClick(notif)}
                        sx={{ 
                          backgroundColor: !notif.is_read ? grey[100] : 'transparent',
                          '&:hover': {
                            backgroundColor: !notif.is_read ? grey[200] : grey[50]
                          },
                          pt: 1.5,
                          pb: 1.5
                        }}
                      >
                        <ListItemIcon sx={{ minWidth: '32px' }}>
                          {!notif.is_read && (
                            <FaCircle size={8} color="#491d74" />
                          )}
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Typography variant="body1">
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
        </div>
      </div>
    </>
  );
};

export default NotificationPage;