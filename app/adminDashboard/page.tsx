"use client";

import { useRouter, usePathname } from 'next/navigation';
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  FaBars, FaUserCircle, FaBell, FaSignOutAlt, FaTachometerAlt, FaHistory, FaClipboardList, FaCogs, 
  FaExclamationCircle, FaCheckCircle, FaWrench, FaArrowRight, FaArrowUp 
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
  Select, 
  SelectChangeEvent,
  CircularProgress
} from '@mui/material'; 
import { styled } from '@mui/material/styles';
import { grey } from '@mui/material/colors';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, Sector } from 'recharts';
import { supabase } from '../../lib/supabaseClient';

const Item = styled(Paper)(({ theme }) => ({
  backgroundColor: '#fff',
  padding: theme.spacing(0),
  boxShadow: 'none', 
  textAlign: 'left',
}));

// --- CSS COLOR VARIABLES ---
const VAR_PURPLE = 'var(--color-primary-purple)';
const VAR_YELLOW = 'var(--color-secondary-yellow)';
const VAR_LIGHT_YELLOW = 'var(--color-light-yellow)';
const VAR_WHITE = 'var(--color-white)';
const VAR_BLACK = 'var(--color-black)';

// --- INTERFACES ---
interface Complaint {
  id: number;
  created_at: string; 
  complaint_status: string; 
  complaint_category: string; 
  complaint_title?: string; 
  complaint_is_private: boolean; 
  complaint_upvote: number;      
}

// --- CATEGORY COLORS ---
const CATEGORY_COLORS: { [key: string]: string } = {
    'Plumbing': '#EF4444',
    'Electrical': '#F97316',
    'Furniture': '#EAB308',
    'Locksmith': '#3B82F6',
    'Network': '#6366F1',
    'Appliance': '#22C55E',
    'General': '#06B6D4',
    'Pest': '#10B981',
    'Other': '#333333'
};

// --- TIME PERIOD OPTIONS ---
const timePeriodOptions = [
    { value: '24hours', label: 'Recent 24 hours' },
    { value: 'thisWeek', label: 'This Week' },
    { value: 'thisMonth', label: 'This Month' },
    { value: 'thisYear', label: 'This Year' },
    { value: 'allTime', label: 'All Time' },
];

// Utility function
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

// --- PIE CHART RENDERERS ---
const RADIAN = Math.PI / 180;
const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }: any) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  if (percent * 100 < 5) return null;

  return (
    <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" style={{ fontSize: '12px', fontWeight: 'bold' }}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

const renderActiveShape = (props: any) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props;
  return (
    <Sector
      cx={cx}
      cy={cy}
      innerRadius={innerRadius}
      outerRadius={outerRadius + 8} 
      startAngle={startAngle}
      endAngle={endAngle}
      fill={fill}
      stroke={VAR_BLACK}
      strokeWidth={2}
    />
  );
};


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
  const [activeIndex, setActiveIndex] = useState(-1); 

  const [realComplaints, setRealComplaints] = useState<Complaint[]>([]); 
  const [isDataLoading, setIsDataLoading] = useState(true); 

  // --- FETCH DATA ---
  const fetchComplaintsData = useCallback(async () => {
      setIsDataLoading(true);
      const { data, error } = await supabase
          .from('complaint_form')
          .select('*')
          .order('created_at', { ascending: false });

      if (error) {
          console.error('Error fetching complaints:', error);
          setRealComplaints([]); 
      } else if (data) {
          setRealComplaints(data as Complaint[]); 
      }
      setIsDataLoading(false);
  }, []);

  const handleTimePeriodChange = (event: SelectChangeEvent<string>) => {
    setTimePeriod(event.target.value);
  };

  // --- FILTER & KPI CALCULATIONS ---
  const filteredComplaints = useMemo(() => {
    const startDate = getStartDate(timePeriod);
    const startTime = startDate ? startDate.getTime() : 0; 
    
    return realComplaints.filter(complaint => {
        const complaintTime = new Date(complaint.created_at).getTime();
        return startDate === null || complaintTime >= startTime;
    });
  }, [timePeriod, realComplaints]);


  const kpiValues = useMemo(() => {
    const newComplaints = filteredComplaints.filter(c => c.complaint_status === 'Case Submitted').length;
    const stuckComplaints = filteredComplaints.filter(c => c.complaint_status === 'Stuck').length;
    const closedComplaints = filteredComplaints.filter(c => c.complaint_status === 'Closed Case').length;
    const totalComplaints = filteredComplaints.length; 
    return { newComplaints, stuckComplaints, closedComplaints, totalComplaints };
  }, [filteredComplaints]);

  const kpiData = useMemo(() => [
    { title: 'New Complaints', value: kpiValues.newComplaints, icon: <FaExclamationCircle />, color: '#f44336', key: 'new' }, 
    { title: 'Stuck Complaints', value: kpiValues.stuckComplaints, icon: <FaWrench />, color: '#ff9800', key: 'stuck' },       
    { title: 'Closed Complaints', value: kpiValues.closedComplaints, icon: <FaCheckCircle />, color: '#4caf50', key: 'closed' }, 
    { title: 'Total Complaints', value: kpiValues.totalComplaints, icon: <FaClipboardList />, color: VAR_PURPLE, key: 'total' }, 
  ], [kpiValues]);


  const pieChartData = useMemo(() => {
    const initialData: { [key: string]: number } = {
        'Plumbing': 0, 'Electrical': 0, 'Furniture': 0, 'Locksmith': 0, 
        'Network': 0, 'Appliance': 0, 'General': 0, 'Pest': 0,
    };
    filteredComplaints.forEach(c => {
        const category = c.complaint_category || 'Other'; 
        if (initialData.hasOwnProperty(category)) {
            initialData[category]++;
        }
    });
    return Object.keys(initialData)
        .map(name => ({
            name,
            value: initialData[name],
            color: CATEGORY_COLORS[name] || '#999999',
        }))
        .filter(item => item.value > 0); 
  }, [filteredComplaints]);

  // --- POPULAR COMPLAINTS (PUBLIC ONLY) ---
  const popularComplaints = useMemo(() => {
    return filteredComplaints
      .filter(c => c.complaint_is_private === false) 
      .sort((a, b) => (b.complaint_upvote || 0) - (a.complaint_upvote || 0)) 
      .slice(0, 5); 
  }, [filteredComplaints]);

  
  // --- NAVIGATION HANDLER ---
  const handleIconClick = (key: string) => {
    if (key === 'new') {
      router.push('/complaintManagement?status=Case Submitted');
    } else if (key === 'stuck') {
      router.push('/complaintManagement?status=Stuck'); 
    } else if (key === 'closed') {
      router.push('/complaintManagement?status=Closed Case');
    } else if (key === 'total') {
      router.push('/complaintManagement?status=all');
    }
  };
  
  const toggleSidebar = () => { setSidebarOpen(prev => !prev); };

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width < 768);
      setIsVerySmallScreen(width < 480);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    fetchComplaintsData();
    return () => window.removeEventListener('resize', handleResize);
  }, [fetchComplaintsData]);


  return (
    <>
      {/* Header */}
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
                                ? VAR_PURPLE 
                                : hoveredMenuItem === 'Dashboard'
                                  ? '#e0e0e0' 
                                  : 'transparent',   
                          color: pathname === '/adminDashboard' ? VAR_WHITE : VAR_BLACK, 
                          fontWeight: 700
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
                            fontWeight: 700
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
                                fontWeight: 700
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
                                fontWeight: 700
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
                          fontWeight: 700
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
              {/* --- HEADER ROW --- */}
              <Box sx={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                mb: 4, 
              }}>
                
                <h1 style={{ margin: 0, color: VAR_BLACK }}>Dashboard</h1>
                
                {/* Period Filter */}
                <TextField
                  select
                  size="small"
                  label="Period" 
                  value={timePeriod}
                  onChange={handleTimePeriodChange}
                  sx={{ 
                    bgcolor: VAR_WHITE, 
                    borderRadius: '50px', 
                    width: '180px', 
                    '& .MuiOutlinedInput-root': {
                      padding: '0 8px', 
                      borderRadius: '50px', 
                      height: '40px', 
                      fontSize: '14px',
                      color: VAR_BLACK,
                      fontWeight: 400, 
                    },
                    '& .MuiInputLabel-root': { 
                        transform: 'translate(14px, 10px) scale(1)', 
                        fontSize: '14px' 
                    },
                    '& .MuiInputLabel-root.MuiInputLabel-shrink': {
                        transform: 'translate(14px, -9px) scale(0.75)', 
                    },
                    '& .MuiSelect-select': { 
                        paddingTop: '9px', 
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


              {/* --- MAIN GRID LAYOUT (2 COLUMNS: 50% / 50%) --- */}
              <Grid container spacing={3}>

                {/* === LEFT COLUMN (50%) === */}
                <Grid size={{ xs: 12, md: 6 }}>
                   <Stack spacing={3}>

                      {/* 1. KPI CARDS (Nested Grid) */}
                      <Grid container spacing={3}>
                        {kpiData.map((kpi, index) => (
                          <Grid key={index} size={{ xs: 12, sm: 6 }}> {/* 2 per row */}
                            <Card sx={{ 
                              borderRadius: '25px', 
                              height: '160px', 
                              background: VAR_WHITE,
                              boxShadow: '0 4px 4px rgba(0, 0, 0, 0.05)',
                              border: `1px solid ${grey[300]}`, 
                            }}>
                              <CardContent sx={{ position: 'relative', p: '24px', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxSizing: 'border-box' }}>
                                
                                <h2>{kpi.title}</h2>

                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '65px', marginTop: '10px' }}>
                                  <h1 style={{ margin: 0, lineHeight: '65px', color: VAR_BLACK }}>{kpi.value}</h1>
                                  <Box 
                                    onClick={() => handleIconClick(kpi.key)}
                                    sx={{
                                      width: '40px',
                                      height: '40px',
                                      borderRadius: '50%',
                                      bgcolor: VAR_YELLOW, 
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      color: VAR_BLACK, 
                                      cursor: 'pointer',
                                      transition: 'transform 0.2s',
                                      '&:hover': { transform: 'scale(1.1)' }
                                  }}>
                                    <span style={{ fontSize: '20px' }}>{kpi.icon}</span>
                                  </Box>
                                </Box>

                              </CardContent>
                            </Card>
                          </Grid>
                        ))}
                      </Grid>

                      {/* 2. PIE CHART (Category) */}
                      <Card sx={{ 
                        borderRadius: '25px', 
                        height: '340px', 
                        background: VAR_WHITE, 
                        boxShadow: '0 4px 4px rgba(0, 0, 0, 0.05)',
                        border: `1px solid ${grey[300]}`, 
                      }}>
                          <Box sx={{ px: 3, pt: 3, pb: 0 }}>
                              <h2 style={{ margin: 0 }}>By Category</h2>
                          </Box>
                          <CardContent sx={{ pt: 0 }}>
                              <Box sx={{ height: 240 }}> 
                                  <ResponsiveContainer width="100%" height="100%">
                                      <PieChart onMouseEnter={(_, index) => setActiveIndex(index)} onMouseLeave={() => setActiveIndex(-1)}>
                                          <Pie
                                              data={pieChartData}
                                              dataKey="value"
                                              nameKey="name"
                                              cx="50%"
                                              cy="50%"
                                              innerRadius={75} 
                                              outerRadius={100} 
                                              fill="#8884d8"
                                              label={renderCustomizedLabel}
                                              labelLine={false}
                                              activeIndex={activeIndex}
                                              activeShape={renderActiveShape}
                                          >
                                              {pieChartData.map((entry, index) => (
                                                  <Cell key={`cell-${index}`} fill={entry.color} />
                                              ))}
                                          </Pie>
                                          <Tooltip formatter={(value, name, props) => [`${value} complaints`, name]} />
                                          <Legend layout="horizontal" align="center" verticalAlign="bottom" wrapperStyle={{ paddingTop: '10px' }} />
                                      </PieChart>
                                  </ResponsiveContainer>
                              </Box>
                          </CardContent>
                      </Card>

                   </Stack>
                </Grid>


                {/* === RIGHT COLUMN (50%) - HIGH POPULARITY === */}
                <Grid size={{ xs: 12, md: 6 }}>
                    <Card sx={{ 
                      borderRadius: '25px', 
                      height: '100%', // Full height of column
                      minHeight: '680px', // Approximate height of Left Column (160+160+gap+340) to align bottom
                      background: VAR_WHITE, 
                      boxShadow: '0 4px 4px rgba(0, 0, 0, 0.05)',
                      border: `1px solid ${grey[300]}`, 
                    }}>
                        <Box sx={{ px: 3, pt: 3, pb: 0 }}>
                            <h2 style={{ margin: 0 }}>High Popularity</h2>
                        </Box>
                        <CardContent sx={{ pt: 2, overflowY: 'auto', maxHeight: '650px' }}> 
                             {isDataLoading ? (
                                <Box sx={{ display: 'flex', justifyContent: 'center', pt: 5 }}>
                                  <CircularProgress sx={{ color: VAR_PURPLE }} />
                                </Box>
                             ) : (
                                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                                    {popularComplaints.map((complaint) => (
                                        <li key={complaint.id} style={{ 
                                            borderBottom: `1px solid ${grey[200]}`, 
                                            padding: '16px 0', 
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center'
                                        }}>
                                            <Box>
                                                <p style={{ margin: '0 0 4px 0', fontWeight: 'bold', color: VAR_BLACK }}>
                                                    {complaint.complaint_title || `Complaint #${complaint.id}`}
                                                </p>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: grey[600] }}>
                                                  <p style={{ margin: 0, fontSize: '12px' }}>
                                                      {complaint.complaint_category} • {new Date(complaint.created_at).toLocaleDateString()}
                                                  </p>
                                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, ml: 1, fontSize: '12px', color: VAR_PURPLE, fontWeight: 'bold' }}>
                                                      <FaArrowUp size={10} /> 
                                                      <span>{complaint.complaint_upvote || 0}</span>
                                                  </Box>
                                                </Box>
                                            </Box>
                                            <Chip 
                                                label={complaint.complaint_status} 
                                                size="small" 
                                                sx={{ 
                                                    bgcolor: complaint.complaint_status === 'Stuck' ? '#F97316' : 
                                                             complaint.complaint_status === 'Closed Case' ? '#22C55E' : VAR_PURPLE,
                                                    color: VAR_WHITE,
                                                    fontWeight: 500
                                                }}
                                            />
                                        </li>
                                    ))}
                                    {popularComplaints.length === 0 && (
                                        <p style={{ color: grey[500], fontStyle: 'italic', textAlign: 'center', paddingTop: '20px' }}>No popular public complaints found.</p>
                                    )}
                                </ul>
                             )}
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