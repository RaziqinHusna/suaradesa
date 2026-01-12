"use client";

import { useRouter, usePathname } from 'next/navigation';
import React, { useState, useEffect, useRef, ReactNode } from 'react';
import { 
  FaBars, FaUserCircle, FaBell, FaSignOutAlt, FaTachometerAlt, 
  FaHistory, FaClipboardList, FaKey, FaArrowLeft 
} from 'react-icons/fa';
import { TextField, Button } from '@mui/material';
import { supabase } from '@/lib/supabaseClient';  // Ensure this path is correct

interface AdminLayoutProps {
  children: ReactNode;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  
  // --- Layout State ---
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isVerySmallScreen, setIsVerySmallScreen] = useState(false);
  
  // --- Notification State (NEW) ---
  const [unreadCount, setUnreadCount] = useState(0);

  // --- Profile Menu State ---
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [menuMode, setMenuMode] = useState<'main' | 'password'>('main');
  const profileMenuRef = useRef<HTMLDivElement>(null);

  // --- Hover State ---
  const [hoveredIcon, setHoveredIcon] = useState<string | null>(null);
  const [hoveredMenuItem, setHoveredMenuItem] = useState<string | null>(null);

  // --- Session Timer + Logout Warning ---
    const [secondsLeft, setSecondsLeft] = useState(600);
    const [showTimeoutModal, setShowTimeoutModal] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };

  // --- FETCH & LISTEN FOR NOTIFICATIONS ---
  useEffect(() => {
    const fetchUnread = async () => {
      const { count } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('is_read', false)
        .is('user_id', null); 
      
      setUnreadCount(count || 0);
    };

    fetchUnread();

    const channel = supabase
      .channel('admin-badge-layout')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notifications' },
        () => fetchUnread()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // --- IDLE TIMEOUT LOGIC WITH MODAL WARNING ---
    useEffect(() => {
      const countdownInterval = setInterval(() => {
        setSecondsLeft((prev) => {
          // Show modal when only 10 seconds are left
          if (prev === 11) {
            setShowTimeoutModal(true);
          }
  
          if (prev <= 1) {
            clearInterval(countdownInterval);
            setShowTimeoutModal(false);
            handleLogout(); 
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
  
      const resetTimer = () => {
        // Only auto-reset if the modal isn't showing
        // If modal is showing, user MUST click the button
        if (!showTimeoutModal) {
          setSecondsLeft(600); 
        }
      };
  
      const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
      events.forEach(event => window.addEventListener(event, resetTimer));
  
      return () => {
        clearInterval(countdownInterval);
        events.forEach(event => window.removeEventListener(event, resetTimer));
      };
    }, [showTimeoutModal]); // Re-bind listeners when modal state changes

  // --- Log Out Logic ---
  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      // Clear any local state if necessary and redirect to login
      setIsProfileMenuOpen(false);
      router.push('/'); 
      router.refresh(); // Forces a refresh to clear any cached auth states in Next.js
    } catch (error: any) {
      console.error('Error logging out:', error.message);
      alert('Logout failed. Please try again.');
    }
  };

  // --- Close Profile Menu on Click Outside ---
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
        setMenuMode('main'); 
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  
  // --- Resize Effect ---
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width < 768);
      setIsVerySmallScreen(width < 480);
      
      if (width >= 768) {
        setSidebarOpen(true); 
      } else {
        setSidebarOpen(false); 
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const inputSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '35px', 
      '&:hover fieldset': { borderColor: '#B0B0B0' },
      '&.Mui-focused fieldset': { borderColor: '#491d74' },
    },
    '& .MuiInputLabel-root.Mui-focused': { color: '#491d74' },
    marginBottom: '20px', 
    backgroundColor: 'white'
  };

  return (
    <>
      {/* --- HEADER --- */}
      <header
        style={{
          backgroundColor: '#491d74',
          display: 'flex',
          position: 'fixed',
          top: 0,
          height: 65, 
          width: '100%',
          alignItems: 'center',
          padding: '10px 20px',
          zIndex: 1000,
        }}
        className="w-full"
      >
        {isMobile && (
          <div style={{ cursor: 'pointer', marginRight: '10px' }} onClick={toggleSidebar}>
            <FaBars 
              size={20} 
              style={{ color: hoveredIcon === 'sidebar' ? '#ccc' : 'white' }} 
              onMouseEnter={() => setHoveredIcon('sidebar')}
              onMouseLeave={() => setHoveredIcon(null)}
            /> 
          </div>
        )}
        <img
          src="/logobw.png"
          alt="Logo"
          className="h-8 w-auto"
          style={{ cursor: 'pointer' }}
          onClick={() => isMobile ? toggleSidebar() : router.push('/adminDashboard')}
        />
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '15px' }}>

          {/* Only appears during the final 30 seconds */}
          {secondsLeft <= 30 && (
            <div style={{ 
              backgroundColor: secondsLeft < 15 ? '#dc2626' : 'rgba(255,255,255,0.15)', 
              color: 'white', 
              padding: '4px 12px', 
              borderRadius: '20px', 
              fontSize: '11px',
              fontWeight: 'bold',
              border: '1px solid rgba(255,255,255,0.3)',
              display: 'flex',
              alignItems: 'center',
              gap: '5px'
            }}>
              <span style={{ fontSize: '10px', opacity: 0.9 }}>TIMEOUT SESSION:</span>
              {Math.floor(secondsLeft / 60)}:{(secondsLeft % 60).toString().padStart(2, '0')}
            </div>
          )}
          
          {/* --- BELL ICON --- */}
          <div 
            style={{ position: 'relative', cursor: 'pointer' }}
            onClick={() => router.push('/adminNotification')}
            onMouseEnter={() => setHoveredIcon('bell')}
            onMouseLeave={() => setHoveredIcon(null)}
          >
            <FaBell 
              size={26} 
              style={{ color: hoveredIcon === 'bell' ? '#ccc' : 'white' }} 
            />
            {unreadCount > 0 && (
              <div style={{
                position: 'absolute', top: -5, right: -5,
                backgroundColor: '#ef4444', color: 'white',
                borderRadius: '50%', width: '18px', height: '18px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '10px', fontWeight: 'bold', border: '2px solid #491d74'
              }}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </div>
            )}
          </div>
          
          {/* --- PROFILE ICON & POPUP --- */}
          <div style={{ position: 'relative' }} ref={profileMenuRef}>
            <FaUserCircle 
              size={26} 
              style={{ cursor: 'pointer', color: (hoveredIcon === 'profile' || isProfileMenuOpen) ? '#ccc' : 'white' }} 
              onMouseEnter={() => setHoveredIcon('profile')}
              onMouseLeave={() => setHoveredIcon(null)}
              onClick={() => {
                setIsProfileMenuOpen(!isProfileMenuOpen);
                if (!isProfileMenuOpen) setMenuMode('main');
              }} 
            />

            {isProfileMenuOpen && (
              <div 
                style={{
                  position: 'absolute',
                  top: '45px',
                  right: '0',
                  backgroundColor: 'white',
                  borderRadius: '12px',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                  width: menuMode === 'main' ? '220px' : '300px',
                  padding: '8px',
                  zIndex: 1001,
                  border: '1px solid #eee',
                }}
              >
                {menuMode === 'main' && (
                  <>
                     <div style={{ padding: '8px 12px', borderBottom: '1px solid #eee', marginBottom: '5px' }}>
                        <p style={{ fontSize: '14px', fontWeight: 'bold', margin: 0 }}>Admin Account</p>
                        <p style={{ fontSize: '12px', color: '#666', margin: 0 }}>admin@usm.my</p>
                     </div>

                    <button
                      onClick={handleLogout} // UPDATED HERE
                      style={{
                        width: '100%', textAlign: 'left', padding: '10px 12px', display: 'flex',
                        alignItems: 'center', gap: '10px', backgroundColor: 'white', border: 'none',
                        borderRadius: '8px', cursor: 'pointer', fontSize: '14px', color: '#dc2626',
                        marginTop: '4px'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fee2e2'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                    >
                      <FaSignOutAlt size={14} /> Sign Out
                    </button>
                  </>
                )}

                {menuMode === 'password' && (
                  <div style={{ padding: '10px 5px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px', paddingBottom: '10px', borderBottom: '1px solid #eee' }}>
                      <FaArrowLeft 
                        size={14} 
                        style={{ cursor: 'pointer', color: '#666', marginRight: '10px' }} 
                        onClick={() => setMenuMode('main')}
                      />
                      <span style={{ fontWeight: 'bold', fontSize: '14px' }}>Change Password</span>
                    </div>

                    <TextField label="Current Password" type="password" size="small" fullWidth sx={inputSx} />
                    <TextField label="New Password" type="password" size="small" fullWidth sx={inputSx} />
                    <TextField label="Confirm New Password" type="password" size="small" fullWidth sx={inputSx} />

                    <Button
                      onClick={() => setMenuMode('main')}
                      variant="contained"
                      fullWidth
                      sx={{
                        backgroundColor: '#491d74', color: 'white', borderRadius: '50px',
                        textTransform: 'none', fontWeight: 'bold', marginTop: '5px',
                        padding: '10px', boxShadow: 'none', '&:hover': { backgroundColor: '#371554' }
                      }}
                    >
                      Save Changes
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
          <img src="/usm_logo.png" alt="Logo" className="h-9 w-auto" />
        </div>
      </header>

      {/* --- SIDEBAR & CONTENT --- */}
      <div style={{ minHeight: 'calc(100vh - 65px)', position: 'relative' }}>
        {(isSidebarOpen || !isMobile) && (
          <div
            style={{
              position: 'fixed',
              top: `65px`, 
              left: 0,
              width: isVerySmallScreen && isSidebarOpen ? '100%' : '250px',
              height: `calc(100vh - 65px)`,
              backgroundColor: '#fff',
              color: '#000',
              paddingTop: '10px',
              boxShadow: '2px 0 5px rgba(0,0,0,0.1)',
              overflowY: 'auto',
              zIndex: 1000,
            }}
          >
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {[
                { label: 'Dashboard', path: '/adminDashboard', icon: <FaTachometerAlt size={20} /> },
                { label: 'Complaint Management', path: '/complaintManagement', icon: <FaClipboardList size={20} /> },
                { label: 'Technician Management', path: '/technicianManagement', icon: <FaHistory size={20} /> }
              ].map((item) => (
                <li
                  key={item.label}
                  style={{ 
                    padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                    backgroundColor: pathname === item.path ? '#491d74' : hoveredMenuItem === item.label ? '#e0e0e0' : 'transparent',   
                    color: pathname === item.path ? 'white' : 'black',                 
                    fontWeight: pathname === item.path ? 'bold' : 'normal',
                  }}
                  onMouseEnter={() => setHoveredMenuItem(item.label)}
                  onMouseLeave={() => setHoveredMenuItem(null)}
                  onClick={() => router.push(item.path)}
                >
                  <span style={{ marginRight: '10px' }}>{item.icon}</span> {item.label}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div
          style={{
            padding: '20px',
            marginLeft: (isSidebarOpen || !isMobile) ? '250px' : '0',
            marginTop: 65,
            transition: 'margin-left 0.3s ease',
            display: 'flex',
            flexDirection: 'column',
            height: 'calc(100vh - 65px)',
            boxSizing: 'border-box',
            flex: 1 
          }}
        >
          {children}
        </div>
      </div>

      {/* --- TIMEOUT WARNING MODAL (Styled to match Password Reset) --- */}
            {showTimeoutModal && (
              <div style={{
                position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
                backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex',
                justifyContent: 'center', alignItems: 'center', zIndex: 9999
              }}>
                <div style={{
                  backgroundColor: 'white', 
                  borderRadius: '16px', // rounded-2xl
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)', // shadow-md
                  width: '450px', 
                  maxWidth: '90%',
                  overflow: 'hidden' // Ensures header corners stay rounded
                }}>
                  {/* Purple Header */}
                  <div style={{
                    backgroundColor: '#491d74',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '16px 0',
                  }}>
                    <h1 style={{ fontSize: '16px', fontWeight: '600', margin: 0 }}>Inactive Session</h1>
                  </div>
      
                  {/* Body Content */}
                  <div style={{ padding: '30px', textAlign: 'center' }}>
                    <p style={{ marginBottom: '20px', color: '#4b5563', fontSize: '15px' }}>
                      Your session is about to expire due to inactivity. 
                      <br />You will be logged out in:
                    </p>
                    
                    <div style={{ 
                      fontSize: '32px', 
                      fontWeight: 'bold', 
                      color: '#491d74', 
                      marginBottom: '25px',
                      backgroundColor: '#f3eef8',
                      display: 'inline-block',
                      padding: '10px 30px',
                      borderRadius: '12px'
                    }}>
                      {secondsLeft}s
                    </div>
      
                    <Button 
                      variant="contained" 
                      onClick={() => {
                        setSecondsLeft(60);
                        setShowTimeoutModal(false);
                      }}
                      sx={{ 
                        backgroundColor: '#491d74',
                        color: 'white',
                        borderRadius: '50px',
                        textTransform: 'none',
                        fontWeight: 'bold',
                        width: '100%',
                        padding: '10px',
                        '&:hover': { backgroundColor: '#371554' }
                      }}
                    >
                      Stay Logged In
                    </Button>
                  </div>
                </div>
              </div>
            )}
    </>
  );
};

export default AdminLayout;