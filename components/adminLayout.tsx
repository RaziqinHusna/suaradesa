// components/AdminLayout.tsx
"use client";

import { useRouter, usePathname } from 'next/navigation';
import React, { useState, useEffect, ReactNode } from 'react';
import { 
  FaBars, FaUserCircle, FaBell, FaSignOutAlt, FaTachometerAlt, 
  FaHistory, FaClipboardList, FaCogs 
} from 'react-icons/fa';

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
  // Synchronized header height
  const headerHeight = 65; 
  
  // --- Hover State ---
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
      
      // Ensure sidebar is handled correctly on resize boundary
      if (width >= 768) {
          setSidebarOpen(true); // Open sidebar on desktop view
      } else if (width < 768) {
          setSidebarOpen(false); // Close sidebar on mobile/tablet view
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <>
      {/* --- HEADER (Admin Specific) --- */}
      <header
        style={{
          backgroundColor: '#491d74',
          display: 'flex',
          position: 'fixed',
          top: 0,
          // INCREASED HEIGHT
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
          
          {/* REMOVED: Student Page Link */}

          <FaBell size={26} style={{ cursor: 'pointer', color: hoveredIcon === 'bell' ? '#ccc' : 'white', }} 
          onMouseEnter={() => setHoveredIcon('bell')}
          onMouseLeave={() => setHoveredIcon(null)}
          onClick={() => router.push('/adminNotification')} />
          <FaUserCircle size={26} style={{ cursor: 'pointer', color: hoveredIcon === 'profile' ? '#ccc' : 'white', }} 
          onMouseEnter={() => setHoveredIcon('profile')}
          onMouseLeave={() => setHoveredIcon(null)}
          onClick={() => router.push('/adminProfile')} />
        </div>
      </header>

      {/* --- SIDEBAR CONTAINER --- */}
      <div style={{ minHeight: 'calc(100vh - 65px)', position: 'relative' }}>
        
        {/* --- SIDEBAR --- */}
        {(isSidebarOpen || !isMobile) && (
          <div
            style={{
              position: isVerySmallScreen && isSidebarOpen ? 'fixed' : 'fixed',
              // UPDATED TOP MARGIN
              top: `65px`, 
              left: 0,
              width: isVerySmallScreen && isSidebarOpen ? '100%' : '250px',
              // UPDATED HEIGHT CALCULATION
              height: isVerySmallScreen && isSidebarOpen ? 'calc(100vh - 65px)' : `calc(100vh - 65px)`,
              backgroundColor: '#fff',
              color: '#000',
              paddingTop: '10px',
              boxShadow: isVerySmallScreen && isSidebarOpen ? 'none' : '2px 0 5px rgba(0,0,0,0.1)',
              overflowY: 'auto',
              zIndex: 1000,
            }}
          >
            {/* Top menu items */}
            <div style={{ paddingBottom: '50px' }}> 
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {/* Admin Dashboard */}
                <li
                  style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                    backgroundColor: pathname === '/adminDashboard' ? '#491d74' : hoveredMenuItem === 'Dashboard' ? '#e0e0e0' : 'transparent',   
                    color: pathname === '/adminDashboard' ? 'white' : 'black',                 
                    fontWeight: pathname === '/adminDashboard' ? 'bold' : 'normal',
                  }}
                  onMouseEnter={() => setHoveredMenuItem('Dashboard')}
                  onMouseLeave={() => setHoveredMenuItem(null)}
                  onClick={() => router.push('/adminDashboard')}
                >
                  <FaTachometerAlt size={20} style={{ marginRight: '10px' }} /> Dashboard
                </li>
                {/* Complaint Management */}
                <li
                  style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                      backgroundColor: pathname === '/complaintManagement' ? '#491d74' : hoveredMenuItem === 'Complaint Management' ? '#e0e0e0' : 'transparent',   
                      color: pathname === '/complaintManagement' ? 'white' : 'black',                 
                      fontWeight: pathname === '/complaintManagement' ? 'bold' : 'normal',
                   }}
                   onMouseEnter={() => setHoveredMenuItem('Complaint Management')}
                   onMouseLeave={() => setHoveredMenuItem(null)}
                   onClick={() => router.push('/complaintManagement')}
                >
                  <FaClipboardList size={20} style={{ marginRight: '10px' }} /> Complaint Management
                </li>
                {/* Technician Management */}
                <li
                  style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                    backgroundColor: pathname === '/technicianManagement' ? '#491d74' : hoveredMenuItem === 'Technician Management' ? '#e0e0e0' : 'transparent',   
                    color: pathname === '/technicianManagement' ? 'white' : 'black',                 
                    fontWeight: pathname === '/technicianManagement' ? 'bold' : 'normal',
                   }}
                   onMouseEnter={() => setHoveredMenuItem('Technician Management')}
                   onMouseLeave={() => setHoveredMenuItem(null)}
                   onClick={() => router.push('/technicianManagement')}
                >
                  <FaHistory size={20} style={{ marginRight: '10px' }} /> Technician Management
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
                padding: '2px',
              }}
            >
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {/* Setting */}
                <li
                  style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                    backgroundColor: pathname === '/adminSetting' ? '#491d74' : hoveredMenuItem === 'Setting' ? '#e0e0e0' : 'transparent',   
                    color: pathname === '/adminSetting' ? 'white' : 'black',                 
                    fontWeight: pathname === '/adminSetting' ? 'bold' : 'normal',
                   }}
                   onMouseEnter={() => setHoveredMenuItem('Setting')}
                   onMouseLeave={() => setHoveredMenuItem(null)}
                   onClick={() => router.push('/adminSetting')}
                >
                  <FaCogs size={20} style={{ marginRight: '10px' }} /> Setting
                </li>
                {/* Logout */}
                <li
                  style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center', color: 'red',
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

        {/* --- MAIN CONTENT WRAPPER --- */}
        <div
          style={{
            padding: '20px',
            marginLeft: (isSidebarOpen || !isMobile) ? '250px' : '0',
            // UPDATED MARGIN TOP
            marginTop: 65,
            transition: 'margin-left 0.3s ease',
            display: 'flex',
            flexDirection: 'column',
            // UPDATED HEIGHT CALCULATION
            height: 'calc(100vh - 65px)',
            boxSizing: 'border-box',
            flex: 1 
          }}
        >
          {children}
        </div>
      </div>
    </>
  );
};

export default AdminLayout;