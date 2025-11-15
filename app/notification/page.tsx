"use client";

import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { FaBars, FaUserCircle, FaBell, FaSignOutAlt, FaTachometerAlt, FaPlus, FaHistory, FaClipboardList, FaCogs } from 'react-icons/fa';
import { usePathname } from 'next/navigation';

const NotificationPage: React.FC = () => {
  const router = useRouter(); 
      const [isSidebarOpen, setSidebarOpen] = useState(false);
      const [isMobile, setIsMobile] = useState(false);
      const headerHeight = 60; 
      const [isVerySmallScreen, setIsVerySmallScreen] = useState(false);
      const [hoveredIcon, setHoveredIcon] = React.useState<string | null>(null);
      
    
    
      // COPY THISS
      // Toggle sidebar on small screens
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
  
    // Detect window size for responsiveness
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
      return () => window.removeEventListener('resize', handleResize);
    }, []);
  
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
  
          {/* Main Content */}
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
          <h1>Notification Page Content</h1>
          {/* Your notifications list or content */}
        </div>
      </div>
    </>
  );
};

export default NotificationPage;