// components/StudentLayout.tsx
"use client";

import { useRouter, usePathname } from 'next/navigation';
import React, { useState, useEffect, useRef, ReactNode } from 'react';
import { 
  FaBars, FaUserCircle, FaBell, FaSignOutAlt, FaTachometerAlt, 
  FaPlus, FaClipboardList, FaKey, FaArrowLeft
} from 'react-icons/fa';
import { TextField, Button } from '@mui/material'; 

interface StudentLayoutProps {
  children: ReactNode;
}

const StudentLayout: React.FC<StudentLayoutProps> = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  
  // --- Layout State ---
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isVerySmallScreen, setIsVerySmallScreen] = useState(false);
  
  // --- Profile Menu State ---
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  // Added 'password' to menuMode type
  const [menuMode, setMenuMode] = useState<'main' | 'edit' | 'password'>('main'); 
  const profileMenuRef = useRef<HTMLDivElement>(null);

  // --- Hover/UI State ---
  const [hoveredIcon, setHoveredIcon] = useState<string | null>(null);
  const [hoveredMenuItem, setHoveredMenuItem] = useState<string | null>(null);

  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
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
      if (width < 768) {
        setIsMobile(true);
      } else {
        setIsMobile(false);
      }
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

  // --- Styles ---
  const inputSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '35px', 
      '&:hover fieldset': {
        borderColor: '#B0B0B0', 
      },
      '&.Mui-focused fieldset': {
        borderColor: '#491d74', // Purple Focus
      },
    },
    '& .MuiInputLabel-root.Mui-focused': {
      color: '#491d74', 
    },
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
              color="white" 
              style={{color: hoveredIcon === 'sidebar' ? '#ccc' : 'white'}} 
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
          onClick={() => { if (isMobile) toggleSidebar(); }}
        />
        
        {/* Right Side Icons Container */}
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '15px' }}>
          
          {/* 1. Notification Bell */}
          <FaBell 
            size={26} 
            style={{ cursor: 'pointer', color: hoveredIcon === 'bell' ? '#ccc' : 'white' }} 
            onMouseEnter={() => setHoveredIcon('bell')}
            onMouseLeave={() => setHoveredIcon(null)}
            onClick={() => router.push('/notification')} 
          />

          {/* 2. USM Logo - Positioned before Profile Icon */}
          <img
            src="/usm_logo.png"
            alt="USM Logo"
            className="h-9 w-auto"
            style={{ height: '36px', width: 'auto' }} 
          />
          
          {/* 3. Profile Icon & Popup */}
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

            {/* Popup Menu */}
            {isProfileMenuOpen && (
              <div 
                style={{
                  position: 'absolute',
                  top: '45px',
                  right: '0', // Align dropdown right edge to the profile icon
                  backgroundColor: 'white',
                  borderRadius: '12px',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                  width: menuMode === 'main' ? '220px' : '300px', // Wider for edit/password modes
                  padding: '8px',
                  zIndex: 1001,
                  border: '1px solid #eee',
                  transition: 'width 0.2s ease'
                }}
              >
                {/* === MAIN MENU VIEW === */}
                {menuMode === 'main' && (
                  <>
                    <div style={{ padding: '8px 12px', borderBottom: '1px solid #eee', marginBottom: '5px' }}>
                        <p style={{ fontSize: '14px', fontWeight: 'bold', margin: 0 }}>Student Account</p>
                        <p style={{ fontSize: '12px', color: '#666', margin: 0 }}>student@student.usm.my</p>
                    </div>

                    <button
                      onClick={() => setMenuMode('edit')} 
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '10px 12px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        backgroundColor: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        color: '#333',
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f5f5f5'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                    >
                      <FaUserCircle size={14} /> My Profile
                    </button>

                    {/* Updated: Switches to 'password' mode */}
                    <button
                      onClick={() => setMenuMode('password')} 
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '10px 12px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        backgroundColor: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        color: '#333',
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f5f5f5'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                    >
                      <FaKey size={14} /> Change Password
                    </button>

                    <button
                      onClick={() => router.push('/')}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '10px 12px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        backgroundColor: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        color: '#dc2626', 
                        marginTop: '4px'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fee2e2'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                    >
                      <FaSignOutAlt size={14} /> Sign Out
                    </button>
                  </>
                )}

                {/* === EDIT PROFILE VIEW === */}
                {menuMode === 'edit' && (
                  <div style={{ padding: '10px 5px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px', paddingBottom: '10px', borderBottom: '1px solid #eee' }}>
                      <FaArrowLeft 
                        size={14} 
                        style={{ cursor: 'pointer', color: '#666', marginRight: '10px' }} 
                        onClick={() => setMenuMode('main')}
                      />
                      <span style={{ fontWeight: 'bold', fontSize: '14px' }}>Edit Profile Details</span>
                    </div>

                    <TextField
                      label="Name"
                      defaultValue="Ali bin Abu"
                      size="small"
                      fullWidth
                      sx={inputSx}
                    />

                    <TextField
                      label="Matric No"
                      defaultValue="153421"
                      size="small"
                      fullWidth
                      disabled
                      sx={{ ...inputSx, backgroundColor: '#f5f5f5' }}
                    />

                    <TextField
                      label="Email"
                      defaultValue="ali@student.usm.my"
                      size="small"
                      fullWidth
                      disabled
                      sx={{ ...inputSx, backgroundColor: '#f5f5f5' }}
                    />

                    <TextField
                      label="Phone Number"
                      defaultValue="+60 12-345 6789"
                      size="small"
                      fullWidth
                      sx={inputSx}
                    />

                    <Button
                      onClick={() => {
                        setMenuMode('main');
                      }}
                      variant="contained"
                      fullWidth
                      sx={{
                        backgroundColor: '#491d74',
                        color: 'white',
                        borderRadius: '50px',
                        textTransform: 'none',
                        fontWeight: 'bold',
                        marginTop: '5px',
                        padding: '10px',
                        boxShadow: 'none',
                        '&:hover': {
                          backgroundColor: '#371554' 
                        }
                      }}
                    >
                      Save Changes
                    </Button>
                  </div>
                )}

                {/* === CHANGE PASSWORD VIEW === */}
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

                    <TextField
                      label="Current Password"
                      type="password"
                      size="small"
                      fullWidth
                      sx={inputSx}
                    />

                    <TextField
                      label="New Password"
                      type="password"
                      size="small"
                      fullWidth
                      sx={inputSx}
                    />

                    <TextField
                      label="Confirm New Password"
                      type="password"
                      size="small"
                      fullWidth
                      sx={inputSx}
                    />

                    <Button
                      onClick={() => {
                        // Handle Password Change Logic Here
                        setMenuMode('main');
                      }}
                      variant="contained"
                      fullWidth
                      sx={{
                        backgroundColor: '#491d74',
                        color: 'white',
                        borderRadius: '50px',
                        textTransform: 'none',
                        fontWeight: 'bold',
                        marginTop: '5px',
                        padding: '10px',
                        boxShadow: 'none',
                        '&:hover': {
                          backgroundColor: '#371554' 
                        }
                      }}
                    >
                      Save Changes
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>

        </div>
      </header>

      {/* --- CONTAINER --- */}
      <div style={{ minHeight: 'calc(100vh - 65px)', position: 'relative' }}>
        
        {/* --- SIDEBAR --- */}
        {(isSidebarOpen || !isMobile) && (
          <div
            style={{
              position: isVerySmallScreen && isSidebarOpen ? 'fixed' : 'fixed',
              top: `65px`, 
              left: 0,
              width: isVerySmallScreen && isSidebarOpen ? '100%' : '250px',
              height: isVerySmallScreen && isSidebarOpen ? 'calc(100vh - 65px)' : `calc(100vh - 65px)`,
              backgroundColor: '#fff',
              color: '#000',
              paddingTop: '10px',
              boxShadow: isVerySmallScreen && isSidebarOpen ? 'none' : '2px 0 5px rgba(0,0,0,0.1)',
              overflowY: 'auto',
              zIndex: 1000,
            }}
          >
            {/* Top Menu */}
            <div style={{ paddingBottom: '50px' }}>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {[
                  { path: '/dashboard', icon: FaTachometerAlt, label: 'Dashboard' },
                  { path: '/create', icon: FaPlus, label: 'Create Complaint' },
                  { path: '/track', icon: FaClipboardList, label: 'Track Complaint' },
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
                    <item.icon size={20} style={{ marginRight: '10px' }} /> {item.label}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* --- MAIN CONTENT WRAPPER --- */}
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
          }}
        >
          {children}
        </div>
      </div>
    </>
  );
};

export default StudentLayout;