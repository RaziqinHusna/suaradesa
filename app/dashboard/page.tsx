"use client";

import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { FaBars, FaUserCircle, FaBell, FaSignOutAlt, FaTachometerAlt, FaPlus, FaHistory, FaClipboardList, FaCogs } from 'react-icons/fa';


const DashboardPage: React.FC = () => {
  const router = useRouter(); // Initialize router here
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const headerHeight = 60; // adjust if header height changes

  // Toggle sidebar on small screens
  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };

  // Detect window size for responsiveness
  React.useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsMobile(true);
        setSidebarOpen(false); // hide sidebar by default on small screens
      } else {
        setIsMobile(false);
        setSidebarOpen(true); // show sidebar on larger screens
      }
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
          alignItems: 'center',
          padding: '10px 20px',
        }}
        className="w-full"
      >
        {/* Hamburger icon visible only on mobile */}
        {isMobile && (
          <div style={{ cursor: 'pointer', marginRight: '10px' }} onClick={toggleSidebar}>
            <FaBars size={24} color="white" />
          </div>
        )}

        {/* Logo */}
        <img
          src="/logobw.png"
          alt="Logo"
          className="h-8 w-auto"
          style={{ cursor: 'pointer' }}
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
            <FaBell size={20} style={{ cursor: 'pointer', color: 'white' }} onClick={() => router.push('/notification')} />
            <FaUserCircle size={24} style={{ cursor: 'pointer', color: 'white' }} onClick={() => router.push('/profile')} />
        </div>
    </header>


    {/* Container for sidebar and content */}
      <div style={{ display: 'flex', minHeight: 'calc(100vh - 60px)', position: 'relative' }}>
        {/* Sidebar */}
        {(isSidebarOpen || !isMobile) && (
          <div
            style={{
                position: 'fixed',
                top: `${headerHeight}px`,
                left: 0,
                width: '250px',
                height: `calc(100vh - ${headerHeight}px)`,
                backgroundColor: '#fff',
                color: '#000',
                paddingTop: '10px',
                boxShadow: '2px 0 5px rgba(0,0,0,0.1)',
                overflowY: 'auto',
                zIndex: 1000,
            }}
            >
            {/* Top menu items */}
            <div style={{ paddingBottom: '50px' }}> {/* Add bottom padding to avoid overlap with bottom menu */}
                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                <li
                    style={{ padding: '15px', margin:'7px', cursor: 'pointer', display: 'flex', alignItems: 'center',backgroundColor: '#491d74', color: 'white', borderRadius: '5px' }}
                    onClick={() => router.push('/dashboard')}
                >
                    <FaTachometerAlt style={{ marginRight: '10px' }} /> Dashboard
                </li>
                <li
                    style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                    onClick={() => router.push('/create')}
                >
                    <FaPlus style={{ marginRight: '10px' }} /> Create Complaint
                </li>
                <li
                    style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                    onClick={() => router.push('/track')}
                >
                    <FaClipboardList style={{ marginRight: '10px' }} /> Track Complaint
                </li>
                <li
                    style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                    onClick={() => router.push('/history')}
                >
                    <FaHistory style={{ marginRight: '10px' }} /> Complaint History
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
                    style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                    onClick={() => router.push('/settings')}
                >
                    <FaCogs style={{ marginRight: '10px' }} /> Setting
                </li>
                <li
                    style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center', color: 'red' }}
                    onClick={() => router.push('/')}
                >
                    <FaSignOutAlt style={{ marginRight: '10px' }} /> Logout
                </li>
                </ul>
            </div>
            </div>
        )}

        {/* Main Content */}
        <div
          style={{
            flex: 1,
            padding: '20px',
            marginLeft: (isSidebarOpen || !isMobile) ? '250px' : '0',
            transition: 'margin-left 0.3s ease',
          }}
        >
          <h1>Dashboard Content</h1>
          {/* Your other components */}
        </div>
      </div>
    </>
  );
};

export default DashboardPage;