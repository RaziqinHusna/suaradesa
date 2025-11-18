// components/StudentLayout.tsx
"use client";

import { useRouter, usePathname } from 'next/navigation';
import React, { useState, useEffect, ReactNode } from 'react';
import { 
  FaBars, FaUserCircle, FaBell, FaSignOutAlt, FaTachometerAlt, 
  FaPlus, FaHistory, FaClipboardList, FaCogs 
} from 'react-icons/fa';
import { supabase } from '../lib/supabaseClient'; 

interface StudentLayoutProps {
  children: ReactNode;
}

const StudentLayout: React.FC<StudentLayoutProps> = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  
  // --- Layout State (Copied from NotificationPage) ---
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isVerySmallScreen, setIsVerySmallScreen] = useState(false);
  const headerHeight = 60;
  
  // --- Hover/UI State ---
  const [hoveredIcon, setHoveredIcon] = useState<string | null>(null);
  const [hoveredMenuItem, setHoveredMenuItem] = useState<string | null>(null);

  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };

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
      // Ensure sidebar is closed when switching from mobile to desktop sizes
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

  return (
    <>
      {/* --- HEADER (Exact copy of NotificationPage) --- */}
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
        
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div
            style={{ cursor: 'pointer', color: 'white', fontSize: '10px' }}
            onClick={() => router.push('/adminDashboard')}
          >
            Admin Page
          </div>
          <FaBell 
            size={20} 
            style={{ cursor: 'pointer', color: hoveredIcon === 'bell' ? '#ccc' : 'white' }} 
            onMouseEnter={() => setHoveredIcon('bell')}
            onMouseLeave={() => setHoveredIcon(null)}
            onClick={() => router.push('/notification')} 
          />
          <FaUserCircle 
            size={20} 
            style={{ cursor: 'pointer', color: hoveredIcon === 'profile' ? '#ccc' : 'white' }} 
            onMouseEnter={() => setHoveredIcon('profile')}
            onMouseLeave={() => setHoveredIcon(null)}
            onClick={() => router.push('/profile')} 
          />
        </div>
      </header>

      {/* --- CONTAINER --- */}
      {/* Note: Removed 'display:flex' from this wrapper to prevent mobile overflow */}
      <div style={{ minHeight: 'calc(100vh - 60px)', position: 'relative' }}>
        
        {/* --- SIDEBAR --- */}
        {(isSidebarOpen || !isMobile) && (
          <div
            style={{
              position: isVerySmallScreen && isSidebarOpen ? 'fixed' : 'fixed',
              top: `${headerHeight}px`,
              left: 0,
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
            {/* Top Menu */}
            <div style={{ paddingBottom: '50px' }}>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {[
                  { path: '/dashboard', icon: FaTachometerAlt, label: 'Dashboard' },
                  { path: '/create', icon: FaPlus, label: 'Create Complaint' },
                  { path: '/track', icon: FaClipboardList, label: 'Track Complaint' },
                  { path: '/history', icon: FaHistory, label: 'Complaint History' }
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

            {/* Bottom Menu */}
            <div style={{ position: 'absolute', bottom: '10px', left: 0, width: '250px', padding: '0 15px' }}>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                <li
                  style={{ 
                    padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                    backgroundColor: pathname === '/settings' ? '#491d74' : hoveredMenuItem === 'Setting' ? '#e0e0e0' : 'transparent',   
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
                  style={{ 
                    padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center', color: 'red',
                    backgroundColor: hoveredMenuItem === 'Logout' ? '#e0e0e0' : 'transparent',   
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

        {/* --- MAIN CONTENT WRAPPER (where page content is injected) --- */}
        <div
          style={{
            padding: '20px',
            marginLeft: (isSidebarOpen || !isMobile) ? '250px' : '0',
            marginTop: 60, // Space for the fixed header
            transition: 'margin-left 0.3s ease',
            display: 'flex',
            flexDirection: 'column',
            height: 'calc(100vh - 60px)',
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