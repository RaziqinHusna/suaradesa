"use client";

import { useRouter, usePathname } from 'next/navigation';
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  FaBars, FaUserCircle, FaBell, FaSignOutAlt, FaTachometerAlt, FaHistory, FaClipboardList, FaCogs, 
  FaExclamationCircle, FaCheckCircle, FaWrench, FaArrowRight, FaArrowUp, 
  FaTags, FaMapMarkerAlt 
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
  Typography,
  CircularProgress
} from '@mui/material'; 
import { styled } from '@mui/material/styles';
import { grey } from '@mui/material/colors';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, Sector } from 'recharts';
import { supabase } from '../../lib/supabaseClient';
import AdminLayout from '@/components/adminLayout';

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
  complaint_id: number;
  created_at: string; 
  complaint_status: string; 
  complaint_category: string; 
  complaint_title?: string; 
  complaint_desc?: string;
  complaint_location?: string;
  complaint_media_url?: string;
  complaint_is_private: boolean; 
  complaint_upvote: number;      
}
const purpleInputSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '50px', 
      '&.Mui-focused fieldset': {
        borderColor: '#491d74 !important', 
      },
    },
    '& .MuiInputLabel-root.Mui-focused': {
      color: '#491d74 !important', 
    }
  };

// --- CATEGORY COLORS ---
const CATEGORY_COLORS: { [key: string]: string } = {
    'Plumbing': '#491D74',   
    'Electrical': '#FBDD50', 
    'Furniture': '#6A2C91',  
    'Locksmith': '#FBC02D',  
    'Network': '#320B54',    
    'Appliance': '#FFF176',  
    'General': '#8E44AD',    
    'Pest': '#F9A825',       
    'Civil': '#A855F7',      
    'Landscape': '#84CC16',  
    'Other': '#9E9E9E'       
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
const getTimeAgoString = (createdAt: string) => {
  const createdDate = new Date(createdAt);
  const now = new Date();
  const diffMs = now.getTime() - createdDate.getTime();
  const seconds = Math.floor(diffMs / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
};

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

  const isLight = ['Electrical', 'Locksmith', 'Appliance', 'Pest', 'Landscape'].includes(name);
  return (
    <text x={x} y={y} fill={isLight ? "black" : "white"} textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" style={{ fontSize: '12px', fontWeight: 'bold' }}>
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
  const [authLoading, setAuthLoading] = useState(true);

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

   // --- 1. SECURITY: SESSION & ROLE CHECK ---
  useEffect(() => {
  const checkAdminAccess = async () => {
    // 1. Get the current session
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();

    if (sessionError || !session) {
      router.push('/'); // No session -> Redirect to login/landing
      return;
    }

    // 2. Check the role directly from user metadata
    // Supabase stores custom data in user_metadata or app_metadata
    const userRole = session.user.user_metadata?.role || session.user.app_metadata?.role;

    console.log("Current User Email:", session.user.email);
    console.log("Detected Role:", userRole);

    if (userRole !== 'admin') {
      // Logged in but not an admin -> Redirect to user dashboard
      router.push('/dashboard'); 
      return;
    }

    // 3. If we reached here, the user is an admin
    setAuthLoading(false); 
  };

  checkAdminAccess();
}, [router]);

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

    useEffect(() => {
    if (!authLoading) {
      fetchComplaintsData();
      const handleResize = () => {
        setIsMobile(window.innerWidth < 768);
        setIsVerySmallScreen(window.innerWidth < 480);
      };
      handleResize();
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }
  }, [authLoading, fetchComplaintsData]);
  const [kpiStats, setKpiStats] = useState({ new: 0, stuck: 0, closed: 0, total: 0 });
  const [pieData, setPieData] = useState<{name: string, value: number, color: string}[]>([]);
  const [popularComplaints, setPopularComplaints] = useState<Complaint[]>([]);

  // --- FETCH DATA ---
  const fetchDashboardData = useCallback(async () => {
    setIsDataLoading(true);

    // Calculate the start date based on the selected timePeriod
    const startDate = getStartDate(timePeriod);
    // If startDate is null (All Time), use a very old date (e.g., epoch 0)
    const effectiveDate = startDate ? startDate.toISOString() : '1970-01-01T00:00:00Z';

    try {
        // --- REQUEST A: Analytics (Call the RPC we made) ---
        const { data: statsData, error: statsError } = await supabase
            .rpc('get_dashboard_stats', { start_date: effectiveDate });

        if (statsError) throw statsError;

        if (statsData) {
            setKpiStats(statsData.kpis);
            
            const processedPieData = (statsData.category_counts || []).map((item: any) => ({
                name: item.name || 'Other',
                value: item.value,
                color: CATEGORY_COLORS[item.name] || '#9E9E9E'
            }));
            setPieData(processedPieData);
        }

        // --- REQUEST B: High Popularity List (Standard Query) ---
        let query = supabase
            .from('complaint_form')
            .select('*')
            .neq('complaint_status', 'Closed Case') 
            .eq('complaint_is_private', false)
            .gte('created_at', effectiveDate)       
            .order('complaint_upvote', { ascending: false, nullsFirst: false }) 
            .limit(5);                              

        const { data: popularData, error: popularError } = await query;

        if (popularError) throw popularError;
        setPopularComplaints(popularData as Complaint[]);

    } catch (error) {
        console.error('Error fetching dashboard data:', error);
    } finally {
        setIsDataLoading(false);
    }
}, [timePeriod]); // Re-run whenever timePeriod changes

// 3. Use Effect
useEffect(() => {
    fetchDashboardData();
}, [fetchDashboardData]);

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
  { title: 'New Complaints', value: kpiStats.new, icon: <FaExclamationCircle />, color: '#f44336', key: 'new' }, 
  { title: 'Stuck Complaints', value: kpiStats.stuck, icon: <FaWrench />, color: '#ff9800', key: 'stuck' },       
  { title: 'Closed Complaints', value: kpiStats.closed, icon: <FaCheckCircle />, color: '#4caf50', key: 'closed' }, 
  { title: 'Total Complaints', value: kpiStats.total, icon: <FaClipboardList />, color: VAR_PURPLE, key: 'total' }, 
], [kpiStats]);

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
  
  const handlePopularityCardClick = (id: number) => {
    router.push(`/complaintManagement?search=${id}`);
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
    fetchDashboardData();
    return () => window.removeEventListener('resize', handleResize);
  }, [fetchDashboardData]);

  const handlePieEnter = (_: any, index: number) => {
    setActiveIndex(index);
  };

  const handlePieLeave = () => {
    setActiveIndex(-1);
  };

    // --- AUTH LOADING RENDER ---
  if (authLoading) {
    return (
      <Box sx={{ display: 'flex', height: '100vh', justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}>
        <CircularProgress sx={{ color: VAR_PURPLE, mb: 2 }} />
        <Typography sx={{ color: VAR_PURPLE, fontWeight: 'bold' }}>Validating Admin Access...</Typography>
      </Box>
    );
  }


  return (
    <AdminLayout>
          {/* --- MAIN DASHBOARD AREA --- */}
          <Box
                      sx={{
                        display: 'flex', 
                        flexDirection: 'column', 
                        height: 'auto', 
                        width: '100%',
                        maxWidth: '100%',
                        mt: 0.75, 
                      }}
                      >
              {/* --- HEADER ROW --- */}
              <Box sx={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                mb: 2, 
                height: '40px',
              }}>
                
                <h1 style={{ margin: 0, color: VAR_BLACK }}>Dashboard</h1>
                
                {/* Period Filter */}
                <TextField
                    select
                    size="small"
                    label="Period" 
                    value={timePeriod}
                    onChange={(e) => setTimePeriod(e.target.value)}
                    sx={{ 
                        // Note: purpleInputSx needs VAR_PURPLE to be a valid CSS value/variable
                        ...purpleInputSx, 
                        width: '160px', 
                        flexShrink: 0,
                        
                        // Added missing styles from previous fix that were needed to fully style the TextField
                        '& .MuiOutlinedInput-root': {
                            padding: '0 8px', 
                            borderRadius: '50px', 
                            height: '40px', 
                            fontSize: '14px',
                            color: VAR_BLACK,
                            fontWeight: 400, 
                            '&.Mui-focused fieldset': {
                                borderColor: VAR_PURPLE, 
                            },
                        },
                        '& .MuiInputLabel-root': { 
                            transform: 'translate(14px, 10px) scale(1)', 
                            fontSize: '14px' 
                        },
                        '& .MuiInputLabel-root.MuiInputLabel-shrink': {
                            transform: 'translate(14px, -9px) scale(0.75)', 
                        },
                        '& .MuiInputLabel-root.Mui-focused': {
                            color: VAR_PURPLE, 
                        },
                        '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: grey[300], 
                        }
                    }} 
                >
                    {timePeriodOptions.map((option) => (
                        <MenuItem 
                            key={option.value} 
                            value={option.value} 
                            // Apply conditional styling here
                            sx={{
                                fontSize: '14px',
                                
                                // Optional: Highlight background color for clarity when selected
                                backgroundColor: option.value === timePeriod ? grey[200] : 'inherit',
                                '&:hover': {
                                    backgroundColor: grey[100],
                                }
                            }}
                        >
                            {option.label}
                        </MenuItem>
                    ))}
                </TextField>

              </Box>

              {/* --- MAIN GRID LAYOUT --- */}
              <Grid container spacing={2} sx={{ 
                height: 'auto',
                overflow: 'visible' 
              }}>

                {/* === LEFT COLUMN (50%) === */}
                <Grid size={{ xs: 12, md: 6 }} sx={{ 
                    height: 'auto', 
                    display: 'flex', 
                    flexDirection: 'column' 
                }}>
                   <Stack spacing={2} sx={{ 
                       height: 'auto', 
                    }}>

                      {/* 1. KPI CARDS (Nested Grid) */}
                      {isDataLoading ? (
                          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100px' }}>
                              <CircularProgress sx={{ color: VAR_PURPLE }} />
                          </Box>
                      ) : (
                        <Grid container spacing={2}>
                          {kpiData.map((kpi, index) => (
                            <Grid key={index} size={{ xs: 6 }}> 
                              <Card sx={{ 
                                borderRadius: '25px', 
                                height: '100px', 
                                background: VAR_WHITE,
                                boxShadow: '0 4px 4px rgba(0, 0, 0, 0.05)',
                                border: `1px solid ${grey[300]}`, 
                              }}>
                                <CardContent sx={{ position: 'relative', p: '16px !important', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxSizing: 'border-box' }}>
                                  
                                  <h2 style={{ fontSize: '14px', margin: 0, color: VAR_BLACK }}>
                                     {kpi.title}
                                  </h2>

                                  <Box sx={{ 
                                      display: 'flex', 
                                      justifyContent: 'space-between', 
                                      alignItems: 'center', 
                                  }}>
                                    
                                    <h1 style={{ margin: 0, lineHeight: '1', fontSize: '36px', color: VAR_BLACK }}>
                                      {kpi.value}
                                    </h1>

                                    <Box 
                                      onClick={() => handleIconClick(kpi.key)}
                                      sx={{
                                        width: '32px',
                                        height: '32px',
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
                                      <span style={{ fontSize: '16px' }}>{kpi.icon}</span>
                                    </Box>
                                  </Box>

                                </CardContent>
                              </Card>
                            </Grid>
                          ))}
                        </Grid>
                      )}

                      {/* 2. PIE CHART (Category) */}
                      <Card sx={{ 
                        borderRadius: '25px', 
                        height: 'auto', 
                        flex: { md: 'none' }, 
                        background: VAR_WHITE, 
                        boxShadow: '0 4px 4px rgba(0, 0, 0, 0.05)',
                        border: `1px solid ${grey[300]}`, 
                      }}>
                          <Box sx={{ px: 3, pt: 3, pb: 0 }}>
                              <h2 style={{ margin: 0 }}>By Category</h2>
                          </Box>
                          <CardContent sx={{ pt: 0 }}>
                              <Box sx={{ height: { xs: 450, md: 350 }, width: '100%' }}> 
                                  <ResponsiveContainer width="100%" height="100%">
                                      <PieChart>
                                          <Pie
                                              data={pieData}
                                              dataKey="value"
                                              nameKey="name"
                                              cx="50%"
                                              cy="45%"
                                              innerRadius={0} 
                                              outerRadius={100} 
                                              fill="#8884d8"
                                              label={renderCustomizedLabel}
                                              labelLine={false}
                                              // @ts-ignore
                                              activeIndex={activeIndex} 
                                              
                                              activeShape={renderActiveShape}

                                              onMouseEnter={handlePieEnter} 
                                              onMouseLeave={handlePieLeave}
                                          >
                                              {pieData.map((entry, index) => (
                                                  <Cell key={`cell-${index}`} fill={entry.color} />
                                              ))}
                                          </Pie>
                                          <Tooltip formatter={(value, name, props) => [`${value} complaints`, name]} />
                                          <Legend 
                                            layout="horizontal" 
                                            align="center" 
                                            verticalAlign="bottom" 
                                            wrapperStyle={{ paddingTop: '20px' , width: '100%' }} />
                                      </PieChart>
                                  </ResponsiveContainer>
                              </Box>
                          </CardContent>
                      </Card>

                   </Stack>
                </Grid>


                {/* === RIGHT COLUMN (50%) - HIGH POPULARITY === */}
                <Grid key="right-col" size={{ xs: 12, md: 6,}} sx={{ 
                    display: 'flex', 
                    flexDirection: 'column',
                    mb: { xs: 2, md: 0 }
                }}>
                    <Card sx={{ 
                      borderRadius: '25px', 
                      background: VAR_WHITE, 
                      boxShadow: '0 4px 4px rgba(0, 0, 0, 0.05)',
                      border: `1px solid ${grey[300]}`, 
                      display: 'flex', 
                      flexDirection: 'column', 
                      height: { xs: 'auto', md: 'calc(100% - 115px)'},
                      maxHeight: { md: `calc(100vh - 115px)`  }
                    }}>
                        <Box sx={{ px: 3, pt: 3, pb: 0 }}>
                            <h2 style={{ margin: 0 }}>High Popularity</h2>
                        </Box>
                        <CardContent sx={{ 
                            pt: 2, 
                            overflowY: 'auto',
                            flex: 1
                        }}> 
                             {isDataLoading ? (
                                <Box sx={{ display: 'flex', justifyContent: 'center', pt: 5 }}>
                                  <CircularProgress sx={{ color: VAR_PURPLE }} />
                                </Box>
                             ) : (
                                <Stack spacing={2}>
                                    {popularComplaints.map((complaint) => (
                                        <Box 
                                            key={complaint.complaint_id} 
                                            onClick={() => handlePopularityCardClick(complaint.complaint_id)}
                                            sx={{
                                              border: '1px solid #ccc',
                                              borderRadius: '8px',
                                              padding: '15px',
                                              backgroundColor: 'transparent',
                                              cursor: 'pointer', 
                                              transition: 'background-color 0.2s',
                                              '&:hover': {
                                                  backgroundColor: grey[100], 
                                              }
                                            }}
                                        >
                                          <h2>{complaint.complaint_title}</h2>
                                          <div style={{ display: 'flex', gap: '20px', marginTop: '10px', marginBottom: '10px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontStyle: 'italic', color: 'gray' }}>
                                              <FaTags size={16} color='gray'/>
                                              <span style={{ fontSize: '12px' }}>{complaint.complaint_category}</span>
                                            </div>
                                            {complaint.complaint_location && (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontStyle: 'italic', color: 'gray' }}>
                                                  <FaMapMarkerAlt size={16} color='gray'/>
                                                  <span style={{ fontSize: '12px' }}>{complaint.complaint_location}</span>
                                                </div>
                                            )}
                                          </div>
                                          <div style={{marginBottom: '10px'}}>
                                            <p>{complaint.complaint_desc || 'No description available.'}</p>
                                          </div>
                                          
                                          {complaint.complaint_media_url && (
                                            <div style={{ borderRadius: '10px', backgroundColor: '#f0f0f0', padding: '10px', display: 'flex', justifyContent: 'center', marginBottom: '10px'}}
                                            >
                                              <img src={complaint.complaint_media_url} alt="Complaint Media" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '8px' }} />
                                            </div>
                                          )}

                                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                                              <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center' }}>
                                                <div
                                                  style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    backgroundColor: 'white', 
                                                    padding: '6px 12px',
                                                    border: '1px solid #ccc',
                                                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                                    borderRadius: '50px',
                                                    fontSize: '14px',
                                                    color: VAR_PURPLE,
                                                    fontWeight: 'bold'
                                                  }}
                                                >
                                                  <FaArrowUp style={{ marginRight: '5px' }} />
                                                  {complaint.complaint_upvote || 0}
                                                </div>
                                              </div>
                                              <div style={{ fontSize: '12px', color: 'gray', marginTop: '10px' }}>
                                                {getTimeAgoString(complaint.created_at)}
                                              </div>
                                          </div>

                                        </Box>
                                    ))}
                                    {popularComplaints.length === 0 && (
                                        <p style={{ color: grey[500], fontStyle: 'italic', textAlign: 'center', paddingTop: '20px' }}>No popular public complaints found.</p>
                                    )}
                                </Stack>
                             )}
                        </CardContent>
                    </Card>
                </Grid>

              </Grid>

          </Box>
    </AdminLayout>
  );
};

export default AdminDashboardPage;