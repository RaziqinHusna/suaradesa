"use client";

import { useRouter } from 'next/navigation';
import React, { useMemo, useState } from 'react';
import { FaBars, FaUserCircle, FaBell, FaSignOutAlt, FaTachometerAlt, FaPlus, FaHistory, FaClipboardList, FaCogs } from 'react-icons/fa';
import { Box, Typography } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { supabase } from '../../lib/supabaseClient';


const ComplaintManagementPage: React.FC = () => {
  const router = useRouter(); // Initialize router here
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const headerHeight = 60; // adjust if header height changes

  // Toggle sidebar on small screens
  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };

  const [complaints, setComplaints] = useState([]); // 1. Create a state to hold your complaints
  const [loading, setLoading] = useState(true);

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

    async function fetchComplaints() {
      setLoading(true);

      const { data, error } = await supabase
        .from('complaint_form') // <-- Your Supabase table name
        .select('*'); // <-- Get all columns
      
      if (error) {
        console.error('Error fetching complaints:', error);
      } else if (data) {
        // 6. This is YOUR version of 'dispatch'
        setComplaints(data); 
      }
      setLoading(false);
    }

    // 7. Call the function
    fetchComplaints();
  
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const columns = [
    { field: 'id', headerName: 'ID', width: 80 },
    { field: 'created_at', headerName: 'Submitted Time', width: 120 },
    { field: 'complain_title', headerName: 'Title', width: 150 },
    { field: 'complaint_desc', headerName: 'Description', width: 120 },
    { field: 'complaint_category', headerName: 'Category', width: 80 },
    { field: 'complaint_status', headerName: 'Status', width: 80 },
    { field: 'complaint_location', headerName: 'Location', width: 120 },
    { field: 'complaint_reason_stuck', headerName: 'Reason if Stuck', width: 120 },
    { field: 'complaint_is_private', headerName: 'Visibility', width: 80 },
    { field: 'technician', headerName: 'Technician', width: 120 },
  ];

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
              onClick={() => router.push('/dashboard')}
              >
              Student Page
          </div>
              <FaBell size={20} style={{ cursor: 'pointer', color: 'white' }} onClick={() => router.push('/adminNotification')} />
              <FaUserCircle size={24} style={{ cursor: 'pointer', color: 'white' }} onClick={() => router.push('/adminProfile')} />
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
                      style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                      onClick={() => router.push('/adminDashboard')}
                  >
                      <FaTachometerAlt style={{ marginRight: '10px' }} /> Dashboard
                  </li>
                  <li
                      style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                      onClick={() => router.push('/complaintManagement')}
                  >
                      <FaClipboardList style={{ marginRight: '10px' }} /> Complaint Management
                  </li>
                  <li
                      style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                      onClick={() => router.push('/technicianManagement')}
                  >
                      <FaHistory style={{ marginRight: '10px' }} /> Technician Management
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
                  <li
                      style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                      onClick={() => router.push('/adminSetting')}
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
          {
            <Box
            sx={{
              height: 400,width: '90%',
            }}
            >
            <Typography 
            variant="h3"
            component="h3"
            sx={{textAlign: 'left', mt:3, mb:3}}
            >
              Complaints
            </Typography>
            <DataGrid
              rows={complaints} // 8. Use the complaints state here
              columns={columns}
      _       rowsPerPageOptions={[5]}
              checkboxSelection
              loading={loading} // <-- This will show a spinner while fetching
              />
            </Box>
        }
        </div>
      </div>
    </>
  );
};

export default ComplaintManagementPage;