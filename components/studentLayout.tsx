"use client";

import { useRouter, usePathname } from 'next/navigation';
import React, { useState, useEffect, useRef, ReactNode } from 'react';
import { 
  FaBars, FaUserCircle, FaBell, FaSignOutAlt, FaTachometerAlt, 
  FaPlus, FaClipboardList, FaKey, FaArrowLeft
} from 'react-icons/fa';
import { TextField, Button, CircularProgress } from '@mui/material'; 

// --- IMPORT SUPABASE ---
import { supabase } from '@/lib/supabaseClient'; 

interface StudentLayoutProps {
  children: ReactNode;
}

const StudentLayout: React.FC<StudentLayoutProps> = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  
  // --- User State ---
  const [userData, setUserData] = useState({
    id: '',
    email: '',
    full_name: '',
    student_id: '', 
    phone: ''
  });
  const [loading, setLoading] = useState(false);

  // --- Notification State ---
  const [unreadCount, setUnreadCount] = useState(0);

  // --- Layout State ---
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isVerySmallScreen, setIsVerySmallScreen] = useState(false);
  
  // --- Profile Menu State ---
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [menuMode, setMenuMode] = useState<'main' | 'edit' | 'password'>('main'); 
  const profileMenuRef = useRef<HTMLDivElement>(null);

  // --- Hover State (RESTORED) ---
  const [hoveredIcon, setHoveredIcon] = useState<string | null>(null);
  const [hoveredMenuItem, setHoveredMenuItem] = useState<string | null>(null);

  // --- Session Timer + Logout Warning ---
  const [secondsLeft, setSecondsLeft] = useState(600);
  const [showTimeoutModal, setShowTimeoutModal] = useState(false);

  // --- 1. FETCH USER ON LOAD ---
  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserData({
          id: user.id || '',
          email: user.email || '',
          full_name: user.user_metadata?.full_name || '',
          student_id: user.user_metadata?.student_id || '',
          phone: user.phone || user.user_metadata?.phone || ''
        });
      }
    };
    fetchUser();
  }, []);

  // --- 2. FETCH & LISTEN FOR NOTIFICATIONS ---
  useEffect(() => {
    if (!userData.id) return; // Wait for user ID

    const fetchUnread = async () => {
      const { count } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('is_read', false)
        .eq('user_id', userData.id); // Filter by Student ID
      
      setUnreadCount(count || 0);
    };

    fetchUnread();

    // Realtime Listener
    const channel = supabase
      .channel('student-badge-layout')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notifications' },
        () => fetchUnread()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userData.id]);

  // --- 3. UPDATE PROFILE LOGIC ---
  const handleUpdateProfile = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        data: { 
          full_name: userData.full_name,
          student_id: userData.student_id 
        }
      });
      if (error) throw error;
      alert("Profile updated successfully!");
      setMenuMode('main');
    } catch (error: any) {
      alert(error.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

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
  
  // --- 3. LOGOUT LOGIC ---
  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      localStorage.clear();
      sessionStorage.clear();
      window.location.href = '/'; 
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  // Close Profile Menu on Click Outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
        setMenuMode('main'); 
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Responsive Sidebar Handling
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width < 768);
      setIsVerySmallScreen(width < 480);
      setSidebarOpen(width >= 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const inputSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '35px', 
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
          zIndex: 1001,
        }}
      >
        {isMobile && (
          <div style={{ cursor: 'pointer', marginRight: '10px' }} onClick={() => setSidebarOpen(!isSidebarOpen)}>
            <FaBars 
                size={20} 
                style={{color: hoveredIcon === 'sidebar' ? '#ccc' : 'white'}} 
                onMouseEnter={() => setHoveredIcon('sidebar')}
                onMouseLeave={() => setHoveredIcon(null)}
            /> 
          </div>
        )}
        <img src="/logobw.png" alt="Logo" className="h-8 w-auto" />


        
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
            onClick={() => router.push('/notification')}
            onMouseEnter={() => setHoveredIcon('bell')}
            onMouseLeave={() => setHoveredIcon(null)}
          >
            <FaBell size={26} style={{ color: hoveredIcon === 'bell' ? '#ccc' : 'white' }} />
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
          
          <div style={{ position: 'relative' }} ref={profileMenuRef}>
            <FaUserCircle 
              size={26} 
              style={{ cursor: 'pointer', color: (hoveredIcon === 'profile' || isProfileMenuOpen) ? '#ccc' : 'white' }} 
              onMouseEnter={() => setHoveredIcon('profile')}
              onMouseLeave={() => setHoveredIcon(null)}
              onClick={() => { setIsProfileMenuOpen(!isProfileMenuOpen); setMenuMode('main'); }} 
            />

            {isProfileMenuOpen && (
              <div style={{ position: 'absolute', top: '45px', right: '0', backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.15)', width: menuMode === 'main' ? '220px' : '300px', padding: '8px', zIndex: 1002, border: '1px solid #eee' }}>
                {menuMode === 'main' && (
                  <>
                    <div style={{ padding: '8px 12px', borderBottom: '1px solid #eee', marginBottom: '5px' }}>
                        <p style={{ fontSize: '14px', fontWeight: 'bold', margin: 0 }}>{userData.full_name || "Student"}</p>
                        <p style={{ fontSize: '12px', color: '#666', margin: 0 }}>{userData.email}</p>
                    </div>
                    
                    <button 
                        onClick={() => setMenuMode('edit')} 
                        onMouseEnter={() => setHoveredMenuItem('profile')}
                        onMouseLeave={() => setHoveredMenuItem(null)}
                        style={{ ...menuButtonStyle, backgroundColor: hoveredMenuItem === 'profile' ? '#f5f5f5' : 'white' }}
                    >
                        <FaUserCircle size={14} /> My Profile
                    </button>

                    <button 
                        onClick={() => setMenuMode('password')} 
                        onMouseEnter={() => setHoveredMenuItem('password')}
                        onMouseLeave={() => setHoveredMenuItem(null)}
                        style={{ ...menuButtonStyle, backgroundColor: hoveredMenuItem === 'password' ? '#f5f5f5' : 'white' }}
                    >
                        <FaKey size={14} /> Change Password
                    </button>

                    <button 
                        onClick={handleLogout} 
                        onMouseEnter={() => setHoveredMenuItem('logout')}
                        onMouseLeave={() => setHoveredMenuItem(null)}
                        style={{ ...menuButtonStyle, color: '#dc2626', backgroundColor: hoveredMenuItem === 'logout' ? '#fee2e2' : 'white' }}
                    >
                        <FaSignOutAlt size={14} /> Sign Out
                    </button>
                  </>
                )}

                {menuMode === 'edit' && (
                  <div style={{ padding: '10px 5px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
                      <FaArrowLeft size={14} style={{ cursor: 'pointer', marginRight: '10px' }} onClick={() => setMenuMode('main')} />
                      <span style={{ fontWeight: 'bold' }}>Edit Profile</span>
                    </div>
                    
                    <TextField label="Full Name" value={userData.full_name} onChange={(e) => setUserData({...userData, full_name: e.target.value})} size="small" fullWidth sx={inputSx} />
                    <TextField label="Matric No" value={userData.student_id} onChange={(e) => setUserData({...userData, student_id: e.target.value})} size="small" fullWidth sx={inputSx} />
                    <TextField label="Email" value={userData.email} size="small" fullWidth disabled sx={{ ...inputSx, backgroundColor: '#f5f5f5' }} />

                    <Button onClick={handleUpdateProfile} variant="contained" fullWidth sx={saveBtnSx} disabled={loading}>
                      {loading ? <CircularProgress size={24} color="inherit" /> : "Save Changes"}
                    </Button>
                  </div>
                )}

                {menuMode === 'password' && (
                  <div style={{ padding: '10px 5px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
                      <FaArrowLeft size={14} style={{ cursor: 'pointer', marginRight: '10px' }} onClick={() => setMenuMode('main')} />
                      <span style={{ fontWeight: 'bold' }}>Change Password</span>
                    </div>
                    <p style={{ fontSize: '12px', color: '#666', marginBottom: '10px' }}>A reset link will be sent to your email.</p>
                    <Button 
                      variant="contained" 
                      fullWidth 
                      sx={saveBtnSx} 
                      onClick={async () => {
                        const { error } = await supabase.auth.resetPasswordForEmail(userData.email, {
                          redirectTo: `${window.location.origin}/resetPassword`, 
                        });
                        if (error) alert(error.message);
                        else alert("Password reset email sent!");
                      }}
                    >
                      Send Reset Email
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
          <img src="/usm_logo.png" alt="USM Logo" style={{ height: '36px' }} />
        </div>
      </header>

      {/* --- SIDEBAR & CONTENT WRAPPER --- */}
      <div style={{ minHeight: 'calc(100vh - 65px)', position: 'relative', display: 'flex' }}>
        {(isSidebarOpen || !isMobile) && (
          <div style={{ 
            position: 'fixed', 
            top: '65px', 
            left: 0, 
            width: isVerySmallScreen && isSidebarOpen ? '100%' : '250px', 
            height: 'calc(100vh - 65px)', 
            backgroundColor: '#fff', 
            borderRight: '1px solid #eee', 
            zIndex: 1000,
            boxShadow: '2px 0 5px rgba(0,0,0,0.05)'
          }}>
            <ul style={{ listStyle: 'none', padding: '10px 0', margin: 0 }}>
              {[
                { path: '/dashboard', icon: FaTachometerAlt, label: 'Dashboard' },
                { path: '/create', icon: FaPlus, label: 'Create Complaint' },
                { path: '/track', icon: FaClipboardList, label: 'Track Complaint' },
              ].map((item) => (
                <li key={item.label} 
                  style={{ 
                    padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                    backgroundColor: pathname === item.path ? '#491d74' : (hoveredMenuItem === item.label ? '#e0e0e0' : 'transparent'),
                    color: pathname === item.path ? 'white' : 'black',
                    fontWeight: pathname === item.path ? 'bold' : 'normal',
                  }}
                  onMouseEnter={() => setHoveredMenuItem(item.label)}
                  onMouseLeave={() => setHoveredMenuItem(null)}
                  onClick={() => router.push(item.path)}
                >
                  <item.icon size={20} style={{ marginRight: '10px' }} /> {item.label}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div style={{ 
          flexGrow: 1, 
          marginLeft: (isSidebarOpen || !isMobile) ? '250px' : '0', 
          marginTop: '65px', 
          padding: '20px',
          transition: 'margin-left 0.3s ease',
          minHeight: 'calc(100vh - 65px)',
          boxSizing: 'border-box'
        }}>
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

const menuButtonStyle: React.CSSProperties = { 
    width: '100%', 
    textAlign: 'left', 
    padding: '10px 12px', 
    display: 'flex', 
    alignItems: 'center', 
    gap: '10px', 
    border: 'none', 
    borderRadius: '8px', 
    cursor: 'pointer', 
    fontSize: '14px',
    transition: 'background-color 0.2s ease'
};

const saveBtnSx = { 
    backgroundColor: '#491d74', 
    color: 'white', 
    borderRadius: '50px', 
    textTransform: 'none', 
    fontWeight: 'bold', 
    '&:hover': { backgroundColor: '#371554' } 
};

export default StudentLayout;

//----------------------------------------------------------------------------------------------

// "use client";

// import { useRouter, usePathname } from 'next/navigation';
// import React, { useState, useEffect, useRef, ReactNode } from 'react';
// import { 
//   FaBars, FaUserCircle, FaBell, FaSignOutAlt, FaTachometerAlt, 
//   FaPlus, FaClipboardList, FaKey, FaArrowLeft
// } from 'react-icons/fa';
// import { TextField, Button } from '@mui/material'; 

// interface StudentLayoutProps {
//   children: ReactNode;
// }

// const StudentLayout: React.FC<StudentLayoutProps> = ({ children }) => {
//   const router = useRouter();
//   const pathname = usePathname();
  
//   // --- Layout State ---
//   const [isSidebarOpen, setSidebarOpen] = useState(false);
//   const [isMobile, setIsMobile] = useState(false);
//   const [isVerySmallScreen, setIsVerySmallScreen] = useState(false);
  
//   // --- Profile Menu State ---
//   const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
//   const [menuMode, setMenuMode] = useState<'main' | 'edit' | 'password'>('main'); 
//   const profileMenuRef = useRef<HTMLDivElement>(null);

//   // --- Hover/UI State ---
//   const [hoveredIcon, setHoveredIcon] = useState<string | null>(null);
//   const [hoveredMenuItem, setHoveredMenuItem] = useState<string | null>(null);

//   const toggleSidebar = () => {
//     setSidebarOpen(prev => !prev);
//   };

//   // --- Close Profile Menu on Click Outside ---
//   useEffect(() => {
//     const handleClickOutside = (event: MouseEvent) => {
//       if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
//         setIsProfileMenuOpen(false);
//         setMenuMode('main'); 
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => {
//       document.removeEventListener("mousedown", handleClickOutside);
//     };
//   }, []);

//   // --- Resize Effect ---
//   useEffect(() => {
//     const handleResize = () => {
//       const width = window.innerWidth;
//       if (width < 768) {
//         setIsMobile(true);
//       } else {
//         setIsMobile(false);
//       }
//       setIsVerySmallScreen(width < 480);
      
//       if (width >= 768) {
//           setSidebarOpen(true);
//       } else {
//           setSidebarOpen(false);
//       }
//     };

//     handleResize();
//     window.addEventListener('resize', handleResize);
//     return () => window.removeEventListener('resize', handleResize);
//   }, []);

//   // --- Styles ---
//   const inputSx = {
//     '& .MuiOutlinedInput-root': {
//       borderRadius: '35px', 
//       '&:hover fieldset': {
//         borderColor: '#B0B0B0', 
//       },
//       '&.Mui-focused fieldset': {
//         borderColor: '#491d74', // Purple Focus
//       },
//     },
//     '& .MuiInputLabel-root.Mui-focused': {
//       color: '#491d74', 
//     },
//     marginBottom: '20px', 
//     backgroundColor: 'white'
//   };

//   return (
//     <>
//       {/* --- HEADER --- */}
//       <header
//         style={{
//           backgroundColor: '#491d74',
//           display: 'flex',
//           position: 'fixed',
//           top: 0,
//           height: 65,
//           width: '100%',
//           alignItems: 'center',
//           padding: '10px 20px',
//           zIndex: 1000,
//         }}
//         className="w-full"
//       >
//         {isMobile && (
//           <div style={{ cursor: 'pointer', marginRight: '10px' }} onClick={toggleSidebar}>
//             <FaBars 
//               size={20} 
//               color="white" 
//               style={{color: hoveredIcon === 'sidebar' ? '#ccc' : 'white'}} 
//               onMouseEnter={() => setHoveredIcon('sidebar')}
//               onMouseLeave={() => setHoveredIcon(null)}
//             /> 
//           </div>
//         )}
//         <img
//           src="/logobw.png"
//           alt="Logo"
//           className="h-8 w-auto"
//           style={{ cursor: 'pointer'}}
//           onClick={() => { if (isMobile) toggleSidebar(); }}
//         />
        
//         {/* Right Side Icons Container */}
//         <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '15px' }}>
          
//           {/* 1. Notification Bell */}
//           <FaBell 
//             size={26} 
//             style={{ cursor: 'pointer', color: hoveredIcon === 'bell' ? '#ccc' : 'white' }} 
//             onMouseEnter={() => setHoveredIcon('bell')}
//             onMouseLeave={() => setHoveredIcon(null)}
//             onClick={() => router.push('/notification')} 
//           />
          
//           {/* 2. Profile Icon & Popup */}
//           <div style={{ position: 'relative' }} ref={profileMenuRef}>
//             <FaUserCircle 
//               size={26} 
//               style={{ cursor: 'pointer', color: (hoveredIcon === 'profile' || isProfileMenuOpen) ? '#ccc' : 'white' }} 
//               onMouseEnter={() => setHoveredIcon('profile')}
//               onMouseLeave={() => setHoveredIcon(null)}
//               onClick={() => {
//                  setIsProfileMenuOpen(!isProfileMenuOpen);
//                  if (!isProfileMenuOpen) setMenuMode('main'); 
//               }} 
//             />

//             {/* Popup Menu */}
//             {isProfileMenuOpen && (
//               <div 
//                 style={{
//                   position: 'absolute',
//                   top: '45px',
//                   right: '0', // Align dropdown right edge to the profile icon
//                   backgroundColor: 'white',
//                   borderRadius: '12px',
//                   boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
//                   width: menuMode === 'main' ? '220px' : '300px', 
//                   padding: '8px',
//                   zIndex: 1001,
//                   border: '1px solid #eee',
//                   transition: 'width 0.2s ease'
//                 }}
//               >
//                 {/* === MAIN MENU VIEW === */}
//                 {menuMode === 'main' && (
//                   <>
//                     <div style={{ padding: '8px 12px', borderBottom: '1px solid #eee', marginBottom: '5px' }}>
//                         <p style={{ fontSize: '14px', fontWeight: 'bold', margin: 0 }}>Student Account</p>
//                         <p style={{ fontSize: '12px', color: '#666', margin: 0 }}>student@student.usm.my</p>
//                     </div>

//                     <button
//                       onClick={() => setMenuMode('edit')} 
//                       style={{
//                         width: '100%',
//                         textAlign: 'left',
//                         padding: '10px 12px',
//                         display: 'flex',
//                         alignItems: 'center',
//                         gap: '10px',
//                         backgroundColor: 'white',
//                         border: 'none',
//                         borderRadius: '8px',
//                         cursor: 'pointer',
//                         fontSize: '14px',
//                         color: '#333',
//                       }}
//                       onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f5f5f5'}
//                       onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
//                     >
//                       <FaUserCircle size={14} /> My Profile
//                     </button>

//                     <button
//                       onClick={() => setMenuMode('password')} 
//                       style={{
//                         width: '100%',
//                         textAlign: 'left',
//                         padding: '10px 12px',
//                         display: 'flex',
//                         alignItems: 'center',
//                         gap: '10px',
//                         backgroundColor: 'white',
//                         border: 'none',
//                         borderRadius: '8px',
//                         cursor: 'pointer',
//                         fontSize: '14px',
//                         color: '#333',
//                       }}
//                       onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f5f5f5'}
//                       onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
//                     >
//                       <FaKey size={14} /> Change Password
//                     </button>

//                     <button
//                       onClick={() => router.push('/')}
//                       style={{
//                         width: '100%',
//                         textAlign: 'left',
//                         padding: '10px 12px',
//                         display: 'flex',
//                         alignItems: 'center',
//                         gap: '10px',
//                         backgroundColor: 'white',
//                         border: 'none',
//                         borderRadius: '8px',
//                         cursor: 'pointer',
//                         fontSize: '14px',
//                         color: '#dc2626', 
//                         marginTop: '4px'
//                       }}
//                       onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fee2e2'}
//                       onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
//                     >
//                       <FaSignOutAlt size={14} /> Sign Out
//                     </button>
//                   </>
//                 )}

//                 {/* === EDIT PROFILE VIEW === */}
//                 {menuMode === 'edit' && (
//                   <div style={{ padding: '10px 5px' }}>
//                     <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px', paddingBottom: '10px', borderBottom: '1px solid #eee' }}>
//                       <FaArrowLeft 
//                         size={14} 
//                         style={{ cursor: 'pointer', color: '#666', marginRight: '10px' }} 
//                         onClick={() => setMenuMode('main')}
//                       />
//                       <span style={{ fontWeight: 'bold', fontSize: '14px' }}>Edit Profile Details</span>
//                     </div>

//                     <TextField
//                       label="Name"
//                       defaultValue="Ali bin Abu"
//                       size="small"
//                       fullWidth
//                       sx={inputSx}
//                     />

//                     <TextField
//                       label="Matric No"
//                       defaultValue="153421"
//                       size="small"
//                       fullWidth
//                       disabled
//                       sx={{ ...inputSx, backgroundColor: '#f5f5f5' }}
//                     />

//                     <TextField
//                       label="Email"
//                       defaultValue="ali@student.usm.my"
//                       size="small"
//                       fullWidth
//                       disabled
//                       sx={{ ...inputSx, backgroundColor: '#f5f5f5' }}
//                     />

//                     <TextField
//                       label="Phone Number"
//                       defaultValue="+60 12-345 6789"
//                       size="small"
//                       fullWidth
//                       sx={inputSx}
//                     />

//                     <Button
//                       onClick={() => {
//                         setMenuMode('main');
//                       }}
//                       variant="contained"
//                       fullWidth
//                       sx={{
//                         backgroundColor: '#491d74',
//                         color: 'white',
//                         borderRadius: '50px',
//                         textTransform: 'none',
//                         fontWeight: 'bold',
//                         marginTop: '5px',
//                         padding: '10px',
//                         boxShadow: 'none',
//                         '&:hover': {
//                           backgroundColor: '#371554' 
//                         }
//                       }}
//                     >
//                       Save Changes
//                     </Button>
//                   </div>
//                 )}

//                 {/* === CHANGE PASSWORD VIEW === */}
//                 {menuMode === 'password' && (
//                   <div style={{ padding: '10px 5px' }}>
//                     <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px', paddingBottom: '10px', borderBottom: '1px solid #eee' }}>
//                       <FaArrowLeft 
//                         size={14} 
//                         style={{ cursor: 'pointer', color: '#666', marginRight: '10px' }} 
//                         onClick={() => setMenuMode('main')}
//                       />
//                       <span style={{ fontWeight: 'bold', fontSize: '14px' }}>Change Password</span>
//                     </div>

//                     <TextField
//                       label="Current Password"
//                       type="password"
//                       size="small"
//                       fullWidth
//                       sx={inputSx}
//                     />

//                     <TextField
//                       label="New Password"
//                       type="password"
//                       size="small"
//                       fullWidth
//                       sx={inputSx}
//                     />

//                     <TextField
//                       label="Confirm New Password"
//                       type="password"
//                       size="small"
//                       fullWidth
//                       sx={inputSx}
//                     />

//                     <Button
//                       onClick={() => {
//                         // Handle Password Change Logic Here
//                         setMenuMode('main');
//                       }}
//                       variant="contained"
//                       fullWidth
//                       sx={{
//                         backgroundColor: '#491d74',
//                         color: 'white',
//                         borderRadius: '50px',
//                         textTransform: 'none',
//                         fontWeight: 'bold',
//                         marginTop: '5px',
//                         padding: '10px',
//                         boxShadow: 'none',
//                         '&:hover': {
//                           backgroundColor: '#371554' 
//                         }
//                       }}
//                     >
//                       Save Changes
//                     </Button>
//                   </div>
//                 )}
//               </div>
//             )}
//           </div>

//           {/* 3. USM Logo - Positioned at the far right edge */}
//           <img
//             src="/usm_logo.png"
//             alt="USM Logo"
//             className="h-9 w-auto"
//             style={{ height: '36px', width: 'auto' }} 
//           />

//         </div>
//       </header>

//       {/* --- CONTAINER --- */}
//       <div style={{ minHeight: 'calc(100vh - 65px)', position: 'relative' }}>
        
//         {/* --- SIDEBAR --- */}
//         {(isSidebarOpen || !isMobile) && (
//           <div
//             style={{
//               position: isVerySmallScreen && isSidebarOpen ? 'fixed' : 'fixed',
//               top: `65px`, 
//               left: 0,
//               width: isVerySmallScreen && isSidebarOpen ? '100%' : '250px',
//               height: isVerySmallScreen && isSidebarOpen ? 'calc(100vh - 65px)' : `calc(100vh - 65px)`,
//               backgroundColor: '#fff',
//               color: '#000',
//               paddingTop: '10px',
//               boxShadow: isVerySmallScreen && isSidebarOpen ? 'none' : '2px 0 5px rgba(0,0,0,0.1)',
//               overflowY: 'auto',
//               zIndex: 1000,
//             }}
//           >
//             {/* Top Menu */}
//             <div style={{ paddingBottom: '50px' }}>
//               <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
//                 {[
//                   { path: '/dashboard', icon: FaTachometerAlt, label: 'Dashboard' },
//                   { path: '/create', icon: FaPlus, label: 'Create Complaint' },
//                   { path: '/track', icon: FaClipboardList, label: 'Track Complaint' },
//                 ].map((item) => (
//                   <li
//                     key={item.label}
//                     style={{ 
//                       padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
//                       backgroundColor: pathname === item.path ? '#491d74' : hoveredMenuItem === item.label ? '#e0e0e0' : 'transparent',   
//                       color: pathname === item.path ? 'white' : 'black',                 
//                       fontWeight: pathname === item.path ? 'bold' : 'normal',
//                     }}
//                     onMouseEnter={() => setHoveredMenuItem(item.label)}
//                     onMouseLeave={() => setHoveredMenuItem(null)}
//                     onClick={() => router.push(item.path)}
//                   >
//                     <item.icon size={20} style={{ marginRight: '10px' }} /> {item.label}
//                   </li>
//                 ))}
//               </ul>
//             </div>
//           </div>
//         )}

//         {/* --- MAIN CONTENT WRAPPER --- */}
//         <div
//           style={{
//             padding: '20px',
//             marginLeft: (isSidebarOpen || !isMobile) ? '250px' : '0',
//             marginTop: 65, 
//             transition: 'margin-left 0.3s ease',
//             display: 'flex',
//             flexDirection: 'column',
//             height: 'calc(100vh - 65px)',
//             boxSizing: 'border-box',
//           }}
//         >
//           {children}
//         </div>
//       </div>
//     </>
//   );
// };

// export default StudentLayout;