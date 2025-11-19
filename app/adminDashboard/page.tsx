"use client";

import { useRouter, usePathname } from 'next/navigation';
import React, { useState, useEffect, useMemo, useCallback } from 'react'; // <<< FIX 1: ADDED useCallback
import { 
  FaBars, FaUserCircle, FaBell, FaSignOutAlt, FaTachometerAlt, FaHistory, FaClipboardList, FaCogs, 
  FaExclamationCircle, FaCheckCircle, FaWrench, FaArrowRight // Icons for KPIs
} from 'react-icons/fa';
import { 
  Box, 
  Grid, // Grid v2
  Card, 
  CardContent, 
  Stack,
  Chip,
  Paper,
  TextField,
  MenuItem,
  Select, // Import Select component
  SelectChangeEvent,
  CircularProgress // Imported previously, ensuring it's available
} from '@mui/material'; 
import { styled } from '@mui/material/styles';
import { grey } from '@mui/material/colors';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { supabase } from '../../lib/supabaseClient';


const Item = styled(Paper)(({ theme }) => ({
  backgroundColor: '#fff',
  padding: theme.spacing(0),
  boxShadow: 'none', 
  textAlign: 'left',
}));

// --- CSS COLOR VARIABLES (Must use var() function) ---
const VAR_PURPLE = 'var(--color-primary-purple)';
const VAR_YELLOW = 'var(--color-secondary-yellow)';
const VAR_LIGHT_YELLOW = 'var(--color-light-yellow)';
const VAR_WHITE = 'var(--color-white)';
const VAR_BLACK = 'var(--color-black)';


// --- MOCK DATA STRUCTURE (Simulating Supabase table "complaint_form") ---
interface Complaint {
  id: number;
  created_at: string; // ISO string for easy Date object conversion
  complaint_status: 'Case Submitted' | 'Stuck' | 'Closed Case' | 'In Review' | 'In Progress'; // Updated statuses
  complaint_category: string;
}

// Mock complaint data with various dates and statuses (Using 'Case Submitted' as the starting status)
const mockComplaints: Complaint[] = [
    // Today (2025-11-19) - Used for 'Recent 24 hours' check
    { id: 1, created_at: '2025-11-19T10:00:00.000Z', complaint_status: 'Case Submitted', complaint_category: 'Plumbing' }, 
    { id: 2, created_at: '2025-11-19T01:00:00.000Z', complaint_status: 'Stuck', complaint_category: 'Electrical' }, 
    { id: 3, created_at: '2025-11-18T23:00:00.000Z', complaint_status: 'Closed Case', complaint_category: 'Plumbing' }, 
    
    // This Week (e.g., since 2025-11-17 Monday)
    { id: 4, created_at: '2025-11-17T15:00:00.000Z', complaint_status: 'Stuck', complaint_category: 'Furniture' }, 
    { id: 5, created_at: '2025-11-15T09:00:00.000Z', complaint_status: 'Closed Case', complaint_category: 'Plumbing' }, 
    
    // This Month (e.g., Nov 2025)
    { id: 6, created_at: '2025-11-01T10:00:00.000Z', complaint_status: 'Stuck', complaint_category: 'Electrical' }, 
    { id: 7, created_at: '2025-10-25T11:00:00.000Z', complaint_status: 'Closed Case', complaint_category: 'General' }, 

    // This Year (e.g., 2025)
    { id: 8, created_at: '2025-01-05T12:00:00.000Z', complaint_status: 'Case Submitted', complaint_category: 'Plumbing' },

    // All Time (older)
    { id: 9, created_at: '2024-12-05T12:00:00.000Z', complaint_status: 'Closed Case', complaint_category: 'Electrical' },
];

// Mock data for Pie Chart (By Category) based on Figma percentages
const pieChartDataMock = [
  { name: 'Plumbing', value: 45, color: '#EF4444' },
  { name: 'Electrical', value: 30, color: '#F97316' },
  { name: 'Furniture', value: 15, color: '#EAB308' },
  { name: 'Other', value: 10, color: '#333' },
];

// Mock data for Bar Chart (By Hostel) - Figma shows a column chart setup
const barChartDataMock = [
    { name: 'IK', complaints: 25, color: '#EF4444' }, 
    { name: 'AD', complaints: 10, color: '#F97316' }, 
    { name: 'SJ', complaints: 12, color: '#EAB308' }, 
    { name: 'RT', complaints: 5, color: '#22C55E' }, 
    { name: 'TK', complaints: 2, color: '#10B981' }, 
    { name: 'FH', complaints: 13, color: '#06B6D4' }, 
    { name: 'CGH', complaints: 26, color: '#3B82F6' }, 
    { name: 'BK', complaints: 12, color: '#6366F1' }, 
];

// --- TIME PERIOD OPTIONS ---
const timePeriodOptions = [
    { value: '24hours', label: 'Recent 24 hours' },
    { value: 'thisWeek', label: 'This Week' },
    { value: 'thisMonth', label: 'This Month' },
    { value: 'thisYear', label: 'This Year' },
    { value: 'allTime', label: 'All Time' },
];

// Utility function to get start date for filtering (defined globally)
const getStartDate = (period: string): Date | null => {
    const now = new Date();
    const start = new Date(now);

    switch (period) {
        case '24hours':
            start.setDate(now.getDate() - 1); 
            return start;
        case 'thisWeek':
            const day = now.getDay() || 7; 
            start.setDate(now.getDate() - day + 1); 
            start.setHours(0, 0, 0, 0);
            return start;
        case 'thisMonth':
            start.setDate(1); 
            start.setHours(0, 0, 0, 0);
            return start;
        case 'thisYear':
            start.setMonth(0); 
            start.setDate(1); 
            start.setHours(0, 0, 0, 0);
            return start;
        case 'allTime':
            return null; 
        default:
            return null;
    }
};

// --- Font Weights (Preserved for sizing consistency) ---
const WEIGHT_EXTRA_BOLD = 800;
const WEIGHT_BOLD = 700;
const WEIGHT_SEMI_BOLD = 600;
const WEIGHT_MEDIUM = 500;


const AdminDashboardPage: React.FC = () => {
  const router = useRouter(); 
  const pathname = usePathname();
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const headerHeight = 60; 
  const [isVerySmallScreen, setIsVerySmallScreen] = useState(false);
  const [hoveredIcon, setHoveredIcon] = React.useState<string | null>(null);
  const [hoveredMenuItem, setHoveredMenuItem] = useState<string | null>(null);
  const [timePeriod, setTimePeriod] = useState('allTime'); 

  // --- NEW STATE FOR SUPABASE DATA ---
  const [realComplaints, setRealComplaints] = useState<Complaint[]>(mockComplaints); 
  const [isDataLoading, setIsDataLoading] = useState(false); // <<< FIX 2: DEFINED STATE

  // --- SUPABASE FETCH FUNCTION (Simplified for demonstration) ---
  const fetchComplaintsData = useCallback(async () => {
      setIsDataLoading(true);
      
      // NOTE: Replace this mock fetch with your actual Supabase call:
      // const { data, error } = await supabase.from('complaint_form').select('*');
      
      // SIMULATION: Using mock data for immediate UI rendering
      setTimeout(() => {
          setIsDataLoading(false);
      }, 500); 

  }, []);


  // --- HANDLER FOR FILTER CHANGE ---
  // The TextField select handles the SelectChangeEvent type correctly
  const handleTimePeriodChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    // Casting event.target.value to string is required for TypeScript compatibility 
    // when using TextField with the select prop and SelectChangeEvent.
    setTimePeriod(event.target.value as string);
  };


  // --- DYNAMIC DATA FILTERING AND CALCULATION (useMemo for performance) ---

  const filteredComplaints = useMemo(() => {
    const startDate = getStartDate(timePeriod);
    const startTime = startDate ? startDate.getTime() : 0; 
    
    // Filter real complaints data based on the selected period
    return realComplaints.filter(complaint => {
        const complaintTime = new Date(complaint.created_at).getTime();
        return startDate === null || complaintTime >= startTime;
    });
  }, [timePeriod, realComplaints]); 


  const kpiValues = useMemo(() => {
    
    // 1. New Complaints (Status: 'Case Submitted')
    const newComplaints = filteredComplaints.filter(c => c.complaint_status === 'Case Submitted').length;
    
    // 2. Stuck Complaints
    const stuckComplaints = filteredComplaints.filter(c => c.complaint_status === 'Stuck').length;
    
    // 3. Closed Complaints
    const closedComplaints = filteredComplaints.filter(c => c.complaint_status === 'Closed Case').length;
    
    // 4. Total Complaints
    const totalComplaints = filteredComplaints.length; 

    return { newComplaints, stuckComplaints, closedComplaints, totalComplaints };
  }, [filteredComplaints]);

  
  const kpiData = useMemo(() => [
    { title: 'New Complaints', value: kpiValues.newComplaints, icon: <FaExclamationCircle />, color: '#f44336', key: 'new' }, 
    { title: 'Stuck Complaints', value: kpiValues.stuckComplaints, icon: <FaWrench />, color: '#ff9800', key: 'stuck' },       
    { title: 'Closed Complaints', value: kpiValues.closedComplaints, icon: <FaCheckCircle />, color: '#4caf50', key: 'closed' }, 
    { title: 'Total Complaints', value: kpiValues.totalComplaints, icon: <FaClipboardList />, color: VAR_PURPLE, key: 'total' }, 
  ], [kpiValues]);
  
  // --- STANDARD SETUP LOGIC (Sidebar/Header) ---
  const toggleSidebar = () => { setSidebarOpen(prev => !prev); };

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width < 768);
      setIsVerySmallScreen(width < 480);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    
    // Execute data fetch on mount
    fetchComplaintsData();

    return () => window.removeEventListener('resize', handleResize);
  }, [fetchComplaintsData]);


  return (
    <>
      {/* Header (Using VAR_PURPLE) */}
      <header
        style={{
          backgroundColor: VAR_PURPLE,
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
            <FaBars size={20} style={{color: hoveredIcon === 'sidebar' ? '#ccc' : VAR_WHITE, }} 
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
              style={{ cursor: 'pointer', color: VAR_WHITE, fontSize: '10px' }}
              onClick={() => router.push('/dashboard')}
            >
              Student Page
            </div>
            <FaBell size={20} style={{ cursor: 'pointer', color: hoveredIcon === 'bell' ? '#ccc' : VAR_WHITE, }} 
              onMouseEnter={() => setHoveredIcon('bell')}
              onMouseLeave={() => setHoveredIcon(null)}
              onClick={() => router.push('/adminNotification')} />
            <FaUserCircle size={20} style={{ cursor: 'pointer', color: hoveredIcon === 'profile' ? '#ccc' : VAR_WHITE, }} 
              onMouseEnter={() => setHoveredIcon('profile')}
              onMouseLeave={() => setHoveredIcon(null)}
              onClick={() => router.push('/adminProfile')} />
          </div>
      </header>

      {/* Sidebar Container */}
      <div style={{ minHeight: 'calc(100vh - 60px)', position: 'relative' }}>
        {(isSidebarOpen || !isMobile) && (
          <div
            style={{
              position: isVerySmallScreen && isSidebarOpen ? 'fixed' : 'fixed', 
              top: `${headerHeight}px`,
              left: 0,
              width: isVerySmallScreen && isSidebarOpen ? '100%' : '250px',
              height: isVerySmallScreen && isSidebarOpen ? 'calc(100vh - 60px)' : `calc(100vh - ${headerHeight}px)`,
              backgroundColor: VAR_WHITE,
              color: VAR_BLACK,
              paddingTop: '10px',
              boxShadow: '2px 0 5px rgba(0,0,0,0.1)',
              overflowY: 'auto',
              zIndex: 1000,
            }}
          >
            {/* Sidebar content */}
            <div style={{ paddingBottom: '50px' }}> 
                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                      <li
                        style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                          backgroundColor: pathname === '/adminDashboard'
                                ? VAR_PURPLE // Active page color
                                : hoveredMenuItem === 'Dashboard'
                                  ? '#e0e0e0' 
                                  : 'transparent',   
                          color: pathname === '/adminDashboard' ? VAR_WHITE : VAR_BLACK, 
                          fontWeight: WEIGHT_BOLD
                        }}
                        onMouseEnter={() => setHoveredMenuItem('Dashboard')}
                        onMouseLeave={() => setHoveredMenuItem(null)}
                        onClick={() => router.push('/adminDashboard')}
                      >
                        <FaTachometerAlt size={20} style={{ marginRight: '10px' }} /> Dashboard
                      </li>
                      <li
                        style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                            backgroundColor: pathname === '/complaintManagement'
                                  ? VAR_PURPLE 
                                  : hoveredMenuItem === 'Complaint Management'
                                    ? '#e0e0e0' 
                                    : 'transparent',   
                            color: pathname === '/complaintManagement' ? VAR_WHITE : VAR_BLACK,                 
                            fontWeight: WEIGHT_BOLD
                         }}
                         onMouseEnter={() => setHoveredMenuItem('Complaint Management')}
                        onMouseLeave={() => setHoveredMenuItem(null)}
                        onClick={() => router.push('/complaintManagement')}
                      >
                        <FaClipboardList size={20} style={{ marginRight: '10px' }} /> Complaint Management
                      </li>
                      <li
                        style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                          backgroundColor: pathname === '/technicianManagement'
                                ? VAR_PURPLE 
                                : hoveredMenuItem === 'Technician Management'
                                  ? '#e0e0e0' 
                                  : 'transparent',   
                                color: pathname === '/technicianManagement' ? VAR_WHITE : VAR_BLACK,                 
                                fontWeight: WEIGHT_BOLD
                         }}
                         onMouseEnter={() => setHoveredMenuItem('Technician Management')}
                        onMouseLeave={() => setHoveredMenuItem(null)}
                        onClick={() => router.push('/technicianManagement')}
                      >
                        <FaHistory size={20} style={{ marginRight: '10px' }} /> Technician Management
                      </li>
                  </ul>
                  </div>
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
                        style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                          backgroundColor: pathname === '/adminSetting'
                                ? VAR_PURPLE
                                : hoveredMenuItem === 'Setting'
                                  ? '#e0e0e0' 
                                  : 'transparent',   
                                color: pathname === '/adminSetting' ? VAR_WHITE : VAR_BLACK,                 
                                fontWeight: WEIGHT_BOLD
                               }}
                        onMouseEnter={() => setHoveredMenuItem('Setting')}
                        onMouseLeave={() => setHoveredMenuItem(null)}
                        onClick={() => router.push('/adminSetting')}
                      >
                        <FaCogs size={20} style={{ marginRight: '10px' }} /> Setting
                      </li>
                      <li
                        style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center', color: '#D20000',
                          backgroundColor: hoveredMenuItem === 'Logout' ? '#e0e0e0' : 'transparent',
                          fontWeight: WEIGHT_BOLD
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

          {/* --- MAIN DASHBOARD AREA --- */}
          <Box
            sx={{
              padding: '20px',
              marginLeft: (isSidebarOpen || !isMobile) ? '250px' : '0',
              transition: 'margin-left 0.3s ease',
              minHeight: 'calc(100vh - 55px)',
              backgroundColor: VAR_WHITE, 
              pt: '75px', // Space for fixed header
            }}
          >
              {/* --- HEADER ROW: TITLE and FILTER ALIGNMENT --- */}
              <Box sx={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                mb: 4, 
              }}>
                
                {/* DASHBOARD TITLE (Leftmost) */}
                <h1 style={{ margin: 0, color: VAR_BLACK }}>Dashboard</h1>
                
                {/* TIME PERIOD FILTER (Rightmost) */}
                <TextField
                  select
                  size="small"
                  label="Period" // Explicit label
                  value={timePeriod}
                  // <<< FIX 1: Corrected onChange handler to use native event and cast value >>>
                  onChange={(e) => setTimePeriod(e.target.value as string)} 
                  sx={{ 
                    bgcolor: VAR_WHITE, 
                    borderRadius: '50px', // Standard Filter Radius
                    width: '180px', 
                    '& .MuiOutlinedInput-root': {
                      padding: '0 8px', 
                      borderRadius: '50px', 
                      height: '40px', // Full 40px Height
                      fontSize: '14px',
                      color: VAR_BLACK,
                      fontWeight: 400, 
                    },
                    // Ensure the label shrinks correctly within the 40px height
                    '& .MuiInputLabel-root': { 
                        transform: 'translate(14px, 10px) scale(1)', // Start position
                        fontSize: '14px' 
                    },
                    '& .MuiInputLabel-root.MuiInputLabel-shrink': {
                        transform: 'translate(14px, -9px) scale(0.75)', // Shrunk position
                    },
                    '& .MuiSelect-select': { 
                        paddingTop: '9px', // Adjust internal padding
                        paddingBottom: '9px',
                        minHeight: 'auto',
                    },
                    '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: grey[300], 
                    }
                  }} 
                  SelectProps={{
                    MenuProps: {
                        sx: {
                            '& .MuiMenu-paper': {
                                borderRadius: '10px',
                            },
                            '& .MuiMenuItem-root': {
                                fontSize: '14px',
                                fontWeight: 400,
                            }
                        }
                    }
                  }}
                  variant="outlined"
                >
                    {timePeriodOptions.map((option) => (
                         <MenuItem key={option.value} value={option.value}>
                            {option.label}
                        </MenuItem>
                    ))}
                </TextField>

              </Box>

              {/* 1. KPI CARDS ROW (4 CARDS) */}
              {isDataLoading ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
                      <CircularProgress sx={{ color: VAR_PURPLE }} />
                  </Box>
              ) : (
                <Grid container spacing={3}>
                  {kpiData.map((kpi, index) => (
                    <Grid key={index} size={{ xs: 12, sm: 6, md: 3 }}>
                      <Card sx={{ 
                        borderRadius: '25px', 
                        height: '127px', 
                        background: VAR_WHITE,
                        boxShadow: '0 4px 4px rgba(0, 0, 0, 0.05)',
                        border: `1px solid ${grey[300]}`, // Card Border
                      }}>
                        <CardContent sx={{ position: 'relative', p: '20px' }}>
                          
                          {/* Title (16px, Semi-Bold) */}
                          <h2 style={{ 
                            fontWeight: WEIGHT_BOLD, 
                            fontSize: '16px', 
                            margin: 0, 
                            color: VAR_BLACK
                          }}>
                            {kpi.title}
                          </h2>

                          {/* Value (60px, Extra Bold) / Icon Row */}
                          <Box sx={{ 
                              display: 'flex', 
                              justifyContent: 'space-between', 
                              alignItems: 'center', 
                              height: '65px',
                              marginTop: '10px' // Spacing between title and value/icon row
                          }}>
                            
                            {/* KPI Value */}
                            <h1 style={{ 
                              margin: 0, 
                              lineHeight: '65px',
                              color: VAR_BLACK
                            }}>
                              {kpi.value}
                            </h1>

                            {/* Icon Ellipse */}
                            <Box sx={{
                              width: '40px',
                              height: '40px',
                              borderRadius: '50%',
                              bgcolor: VAR_YELLOW, // Primary brand yellow
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: VAR_BLACK // Icon color
                            }}>
                              <span style={{ fontSize: '20px' }}>{kpi.icon}</span>
                            </Box>
                          </Box>

                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}

              {/* 2. CHARTS ROW (Using Figma Rectangles 12 & 13) */}
              <Grid container spacing={3} sx={{ mt: 3 }}>
                  
                  {/* CHART 1: By Category (Figma Left Chart) */}
                  <Grid size={{ xs: 12, md: 6 }}>
                      <Card sx={{ 
                        borderRadius: '25px', 
                        height: '280px', 
                        background: VAR_WHITE, 
                        boxShadow: '0 4px 4px rgba(0, 0, 0, 0.05)',
                        border: `1px solid ${grey[300]}`, // Card Border
                      }}>
                          <Box sx={{ p: 3, pt: 3, pb: 0 }}>
                              <h2 style={{ margin: 0 }}>By Category</h2>
                          </Box>
                          <CardContent sx={{ pt: 0 }}>
                              <Box sx={{ height: 180 }}>
                                  {/* PIE CHART IMPLEMENTATION */}
                                  <ResponsiveContainer width="100%" height="100%">
                                      <PieChart>
                                          <Pie
                                              data={pieChartDataMock}
                                              dataKey="value"
                                              nameKey="name"
                                              cx="50%"
                                              cy="50%"
                                              outerRadius={60}
                                              fill="#8884d8"
                                              labelLine={false}
                                          >
                                              {pieChartDataMock.map((entry, index) => (
                                                  <Cell key={`cell-${index}`} fill={entry.color} />
                                              ))}
                                          </Pie>
                                          <Tooltip formatter={(value, name, props) => [`${value} complaints`, props.payload.name]} />
                                          <Legend layout="horizontal" align="center" verticalAlign="bottom" wrapperStyle={{ paddingTop: '10px' }} />
                                      </PieChart>
                                  </ResponsiveContainer>
                                  {/* END PIE CHART IMPLEMENTATION */}
                                  <Stack direction="row" spacing={2} justifyContent="center" sx={{ mt: 2 }}>
                                      {/* Using VAR_WHITE for Chip text */}
                                      {pieChartDataMock.map(d => <Chip key={d.name} label={`${d.name}: ${d.value}`} size="small" sx={{ bgcolor: d.color, color: VAR_WHITE, fontWeight: WEIGHT_MEDIUM }} />)}
                                  </Stack>
                              </Box>
                          </CardContent>
                      </Card>
                  </Grid>

                  {/* CHART 2: By Hostel (Figma Right Chart) */}
                  <Grid size={{ xs: 12, md: 6 }}>
                      <Card sx={{ 
                        borderRadius: '25px', 
                        height: '280px', 
                        background: VAR_WHITE, 
                        boxShadow: '0 4px 4px rgba(0, 0, 0, 0.05)',
                        border: `1px solid ${grey[300]}`, // Card Border
                      }}>
                          <Box sx={{ px: 3, pt: 3, pb: 0 }}>
                              <h2 style={{ margin: 0 }}>By Hostel</h2>
                          </Box>
                          <CardContent sx={{ pt: 0 }}>
                              <Box sx={{ height: 180 }}>
                                  {/* BAR CHART IMPLEMENTATION (LineChart structure for minimal refactor) */}
                                  <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={barChartDataMock} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="name" />
                                            <YAxis />
                                            <Tooltip />
                                            <Legend />
                                            <Line type="monotone" dataKey="complaints" stroke="#8884d8" name="Complaints" /> 
                                        </LineChart>
                                  </ResponsiveContainer>
                              </Box>
                          </CardContent>
                      </Card>
                  </Grid>
              </Grid>

              {/* 3. HIGH POPULARITY / RECENT ACTIVITY ROW (Figma Frame 1) */}
              <Grid container spacing={3} sx={{ mt: 3 }}>
                <Grid size={12}>
                    <Card sx={{ 
                      borderRadius: '25px', 
                      background: VAR_WHITE, 
                      boxShadow: '0 4px 4px rgba(0, 0, 0, 0.05)',
                      border: `1px solid ${grey[300]}`, // Card Border
                    }}>
                        <Box sx={{ px: 3, pt: 3, pb: 0 }}>
                            <h2 style={{ margin: 0 }}>High Popularity</h2>
                        </Box>
                        <CardContent sx={{ pt: 0 }}>
                            <p style={{ fontSize: '14px' }}>[Placeholder for list of High Popularity Complaints/Recent Activity]</p>
                        </CardContent>
                    </Card>
                </Grid>
              </Grid>

          </Box>
      </div>
    </>
  );
};

export default AdminDashboardPage;