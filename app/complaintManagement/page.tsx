"use client";

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import React, { useState, useEffect, useCallback } from 'react'; 
import { FaBars, FaUserCircle, FaBell, FaSignOutAlt, FaTachometerAlt, FaHistory, FaClipboardList, FaCogs, FaEdit, FaSearch, FaUndo, FaFilter } from 'react-icons/fa';
import { 
  Box, 
  Button, 
  Dialog, 
  DialogContent, 
  DialogActions, 
  TextField, 
  ToggleButton, 
  ToggleButtonGroup,
  DialogTitle,
  InputAdornment,
  Chip,
  MenuItem, 
  Stack,
  IconButton,
  Card, 
  CardContent, 
  Grid, 
  CircularProgress,
  Paper 
} from '@mui/material'; 
import { styled } from '@mui/material/styles'; 
import { grey } from '@mui/material/colors'; 
import { DataGrid, GridRenderCellParams, GridColDef, GridSortModel } from '@mui/x-data-grid';
import { supabase } from '../../lib/supabaseClient';
import moment from 'moment';

// --- DEFINING THE ITEM COMPONENT ---
const Item = styled(Paper)(({ theme }) => ({
  backgroundColor: '#fff',
  ...theme.typography.body2,
  padding: theme.spacing(0), 
  textAlign: 'left',
  color: (theme.vars ?? theme).palette.text.secondary,
  boxShadow: 'none', 
  ...theme.applyStyles('dark', {
    backgroundColor: '#1A2027',
  }),
}));

// --- INTERFACES ---
interface Complaint {
  id: number;
  created_at: string;
  user_id: number;
  complaint_title: string;
  complaint_desc: string; 
  complaint_category: string;
  complaint_status: string;
  complaint_location: string;
  complaint_reason_stuck: string | null; 
  complaint_media_url: string | null; 
  complaint_is_private: boolean; 
  complaint_upvote: number; 
  complaint_priority: string | null; 
  technician_id: string | null; 
}

interface Technician {
  id: number;
  tech_name: string;
}

interface Student {
  id: number;
  user_name: string;
  user_matric: number;
  user_email: string;
}

// --- FILTER OPTIONS ---
const periodOptions = [
  { value: 'all', label: 'All Time' },
  { value: '24hours', label: 'Recent 24 Hours' },
  { value: 'thisWeek', label: 'This Week' },
  { value: 'thisMonth', label: 'This Month' },
  { value: 'thisYear', label: 'This Year' },
];

const categoryOptions = [
  { value: 'all', label: 'All Categories' },
  { value: 'Plumbing', label: 'Plumbing' },
  { value: 'Electrical', label: 'Electrical' },
  { value: 'Furniture', label: 'Furniture' },
  { value: 'Locksmith', label: 'Locksmith' },
  { value: 'Network', label: 'Network' },
  { value: 'Appliance', label: 'Appliance' },
  { value: 'General', label: 'General' },
  { value: 'Pest', label: 'Pest' },
];

const statusOptions = [
  { value: 'all', label: 'All Statuses' },
  { value: 'Case Submitted', label: 'Case Submitted' },
  { value: 'In Review', label: 'In Review' },
  { value: 'Assigned Technician', label: 'Assigned Technician' },
  { value: 'In Progress', label: 'In Progress' },
  { value: 'Request to Close Case', label: 'Request to Close Case' },
  { value: 'Closed Case', label: 'Closed Case' },
  { value: 'Stuck', label: 'Stuck' },
];

const dialogStatusOptions = statusOptions.filter(opt => opt.value !== 'all');


const ComplaintManagementPage: React.FC = () => {
  const router = useRouter(); 
  const searchParams = useSearchParams();
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const headerHeight = 60; 
  const [isVerySmallScreen, setIsVerySmallScreen] = useState(false);
  const [hoveredIcon, setHoveredIcon] = React.useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };
  const [hoveredMenuItem, setHoveredMenuItem] = useState<string | null>(null);
  const pathname = usePathname();

  const [gridKey, setGridKey] = useState(0);
  
  const handleSidebarToggle = () => {
      setSidebarOpen(prev => !prev);
      setGridKey(prev => prev + 1); 
  };

  const [allComplaints, setAllComplaints] = useState<Complaint[]>([]); 
  const [complaints, setComplaints] = useState<Complaint[]>([]); 
  const [loading, setLoading] = useState(true);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 5 });

  const [searchTerm, setSearchTerm] = useState('');
  const [visibility, setVisibility] = useState<'public' | 'private'>('public');

  const [filterPeriod, setFilterPeriod] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');

  const [sortModel, setSortModel] = useState<GridSortModel>([]);

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [tempFilterPeriod, setTempFilterPeriod] = useState('all');
  const [tempFilterCategory, setTempFilterCategory] = useState('all');
  const [tempFilterStatus, setTempFilterStatus] = useState('all');

  // --- State for Complaint Details Dialog ---
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

  // --- NEW STATE FOR DIALOG ---
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [studentInfo, setStudentInfo] = useState<Student | null>(null);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [isImageZoomed, setIsImageZoomed] = useState(false);
  
  // State for admin controls
  const [selectedTech, setSelectedTech] = useState<string>(''); 
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [stuckReason, setStuckReason] = useState<string>('');
  const [isUpdating, setIsUpdating] = useState(false); 

  // --- Fetch Complaints ---
  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('complaint_form') 
      .select('*'); 

    if (error) {
      console.error('Error fetching complaints:', error);
    } else if (data) {
      setAllComplaints(data as Complaint[]); 
    }
    setLoading(false);
  }, []);

  // --- Fetch Technicians ---
  const fetchTechnicians = useCallback(async () => {
    const { data, error } = await supabase
      .from('technician')
      .select('id, tech_name');
    
    if (error) {
      console.error('Error fetching technicians:', error);
    } else if (data) {
      setTechnicians(data as Technician[]);
    }
  }, []);


  // --- Handlers for Complaint Details Dialog ---
  const handleOpenDialog = async (complaint: Complaint) => {
    setDetailsLoading(true);
    setSelectedComplaint(complaint);

    // Set initial state for controls
    setSelectedStatus(complaint.complaint_status);
    setSelectedTech(complaint.technician_id || '');
    setStuckReason(complaint.complaint_reason_stuck || '');

    // Fetch student info using user_matric
    if (complaint.user_id) {
      const { data, error } = await supabase
        .from('user')
        .select('id, user_name, user_matric, user_email')
        .eq('user_matric', complaint.user_id) 
        .single();
      
      if (error) {
        console.error('Error fetching student info:', error);
        setStudentInfo(null);
      } else if (data) {
        setStudentInfo(data as Student);
      }
    } else {
      setStudentInfo(null);
    }

    setDetailsLoading(false);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedComplaint(null);
    setStudentInfo(null); 
  };

  // --- NEW HANDLER: Update Complaint ---
  const handleUpdateComplaint = async () => {
    if (!selectedComplaint) return;

    setIsUpdating(true);
    const updateData = {
      technician_id: selectedTech || null,
      complaint_status: selectedStatus,
      complaint_reason_stuck: selectedStatus === 'Stuck' ? stuckReason : null
    };

    const { error } = await supabase
      .from('complaint_form')
      .update(updateData)
      .eq('id', selectedComplaint.id);

    if (error) {
      console.error('Error updating complaint:', error);
    } else {
      // Success
      await fetchComplaints(); 
      handleCloseDialog();
    }
    setIsUpdating(false);
  };

  // --- HANDLERS FOR FILTER DIALOG ---
  const handleOpenFilter = () => {
    setTempFilterPeriod(filterPeriod);
    setTempFilterCategory(filterCategory);
    setTempFilterStatus(filterStatus);
    setIsFilterOpen(true);
  };

  const handleCloseFilter = () => {
    setIsFilterOpen(false);
  };

  const handleApplyFilter = () => {
    setFilterPeriod(tempFilterPeriod);
    setFilterCategory(tempFilterCategory);
    setFilterStatus(tempFilterStatus);
    handleCloseFilter();
  };

  // --- RESET HANDLER ---
  const handleResetFilters = () => {
    setSearchTerm('');
    setFilterPeriod('all');
    setFilterCategory('all');
    setFilterStatus('all');
    setVisibility('public');
    setSortModel([]); 
    
    setTempFilterPeriod('all');
    setTempFilterCategory('all');
    setTempFilterStatus('all');
    setIsFilterOpen(false);
  };

  useEffect(() => {
    const statusParam = searchParams.get('status');
    if (statusParam) {
        // Optional: Verify it's a valid status
        const isValid = statusOptions.some(opt => opt.value === statusParam);
        if (isValid) {
            setFilterStatus(statusParam);
        }
    }
  }, [searchParams]);

  // --- Data Fetching Effect ---
  useEffect(() => {
        const handleResize = () => {
          const width = window.innerWidth;
            if (width < 768) {
              setIsMobile(true);
            } else {
              setIsMobile(false);
            }
            setIsVerySmallScreen(width < 480); 
          };

    fetchComplaints();
    fetchTechnicians(); 
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [fetchComplaints, fetchTechnicians]); 

  // --- Filtering Effect ---
  useEffect(() => {
    let filtered = [...allComplaints];
    const now = moment();

    filtered = filtered.filter(complaint => 
      visibility === 'public' 
        ? complaint.complaint_is_private === false 
        : complaint.complaint_is_private === true
    );

    if (searchTerm) {
      const lowerCaseSearch = searchTerm.toLowerCase();
      filtered = filtered.filter(complaint =>
        complaint.complaint_title.toLowerCase().includes(lowerCaseSearch) ||
        complaint.id.toString().includes(lowerCaseSearch) ||
        complaint.complaint_category.toLowerCase().includes(lowerCaseSearch)
      );
    }

    if (filterPeriod !== 'all') {
      filtered = filtered.filter(complaint => {
        const complaintDate = moment(complaint.created_at);
        switch (filterPeriod) {
          case '24hours':
            return complaintDate.isAfter(now.clone().subtract(24, 'hours'));
          case 'thisWeek':
            return complaintDate.isSame(now, 'week');
          case 'thisMonth':
            return complaintDate.isSame(now, 'month');
          case 'thisYear':
            return complaintDate.isSame(now, 'year');
          default:
            return true;
        }
      });
    }

    if (filterCategory !== 'all') {
      filtered = filtered.filter(complaint => 
        complaint.complaint_category === filterCategory
      );
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(complaint =>
        complaint.complaint_status === filterStatus
      );
    }

    setComplaints(filtered); 
  }, [searchTerm, visibility, allComplaints, filterPeriod, filterCategory, filterStatus]); 


  const technicianMap = new Map(technicians.map(tech => [String(tech.id), tech.tech_name]));


  // --- Dynamic Column Logic ---
  let dynamicColumn: GridColDef;

  if (visibility === 'public') {
    dynamicColumn = {
      field: 'complaint_upvote',
      headerName: 'Popularity',
      type: 'number',
      align: 'center',
      headerAlign: 'center',
      flex: 0.8,
      minWidth: 90,
    };
  } else { 
    dynamicColumn = {
      field: 'complaint_priority',
      headerName: 'Priority',
      flex: 1,
      minWidth: 100,
      renderCell: (params: GridRenderCellParams) => {
        if (!params.value) return <Chip label="N/A" size="small" />; 
        const priority = params.value as string;
        const colorMap: { [key: string]: 'error' | 'warning' | 'success' | 'default' } = {
          'High': 'error', 
          'Medium': 'warning',
          'Low': 'success', 
        };
        const color = colorMap[priority] || 'default';
        return <Chip label={priority} color={color} size="small" />;
      },
    };
  }


  // --- Columns Definition ---
  const columns: GridColDef[] = isMobile ? [
  { 
    field: 'id', 
    headerName: 'ID', 
    flex: 0.5, 
    minWidth: 50 
  },
  {
    field: 'complaint_title',
    headerName: 'Title',
    flex: 2, 
    minWidth: 100, 
  },
  {
    field: 'actions',
    headerName: 'Actions',
    flex: 1, 
    sortable: false,
    filterable: false,
    minWidth: 80, 
    renderCell: (params: GridRenderCellParams) => (
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', height: '100%' }}> 
        <Button
          variant="contained"
          size="small"
          style={{ backgroundColor: '#FBDD50', minWidth: 'auto', padding: '6px 8px' }}
          onClick={() => handleOpenDialog(params.row as Complaint)}
          aria-label="view details"
        >
          <FaEdit size={16} color="#000000" />
        </Button>
      </Box>
    )
  }
] : [
  // Full columns
  { field: 'id', headerName: 'ID', flex: 0.5, minWidth: 80 },
  { 
    field: 'created_at', 
    headerName: 'Submitted', 
    flex: 1, 
    minWidth: 120,
    renderCell: (params: GridRenderCellParams) => moment(params.row.created_at).format('YYYY-MM-DD HH:mm'),
  },
  { field: 'complaint_title', headerName: 'Title', flex: 2, minWidth: 120 },
  { field: 'complaint_category', headerName: 'Category', flex: 1, minWidth: 100 },
  
  { 
    field: 'complaint_status', 
    headerName: 'Status', 
    flex: 1, 
    minWidth: 140, 
    renderCell: (params: GridRenderCellParams) => {
      if (!params.value) return null;
      const status = params.value as string;
      const colorMap: { [key: string]: 'primary' | 'error' | 'warning' | 'success' | 'default' | 'info' } = {
        'In Progress': 'primary',
        'Stuck': 'error',
        'Request to Close Case': 'warning',
        'Closed Case': 'success',
        'Case Submitted': 'default',
        'In Review': 'info',
        'Assigned Technician': 'info',
      };
      const color = colorMap[status] || 'default';
      return <Chip label={status} color={color} size="small" />;
    },
  },
  
  dynamicColumn, 

  { field: 'complaint_location', headerName: 'Location', flex: 1, minWidth: 90 },
  
  { 
    field: 'technician_id', 
    headerName: 'Technician', 
    flex: 1, 
    minWidth: 120,
    renderCell: (params: GridRenderCellParams) => {
      if (!params.value) return 'Not Assigned';
      return technicianMap.get(String(params.value)) || 'Invalid ID';
    }
  },
  
  {
    field: 'actions',
    headerName: 'Actions',
    flex: 0.8,
    sortable: false,
    filterable: false,
    renderCell: (params: GridRenderCellParams) => (
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', height: '100%' }}> 
        <Button
          variant="contained"
          size="small"
          style={{ backgroundColor: '#FBDD50', minWidth: 'auto', padding: '6px 8px' }}
          onClick={() => handleOpenDialog(params.row as Complaint)}
          aria-label="view details"
        >
          <FaEdit size={16} color="#000000" />
        </Button>
      </Box>
    )
  }
];

  // Standardized styles for all dropdowns (desktop filters)
  const filterInputSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '50px', // Match the dialog style
    }
  };
  
  const filterMenuItemSx = {
    // Removed custom font hacks
  };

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
          <FaBell 
            size={20} 
            style={{ cursor: 'pointer', color: 'white' }} 
            onMouseEnter={() => setHoveredIcon('bell')}
            onMouseLeave={() => setHoveredIcon(null)}
            onClick={() => router.push('/adminNotification')} />
          <FaUserCircle 
            size={20} 
            style={{ cursor: 'pointer', color: hoveredIcon === 'profile' ? '#ccc' : 'white', }} 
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
            {/* Sidebar content */}
            <div style={{ paddingBottom: '50px' }}> 
                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                    <li
                    style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                        backgroundColor: pathname === '/adminDashboard'
                            ? '#491d74' 
                            : hoveredMenuItem === 'Dashboard'
                                ? '#e0e0e0' 
                                : 'transparent',   
                        color: pathname === '/adminDashboard' ? 'white' : 'black',                 
                        fontWeight: pathname === '/adminDashboard' ? 'bold' : 'normal',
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
                                ? '#491d74' 
                                : hoveredMenuItem === 'Complaint Management'
                                ? '#e0e0e0' 
                                : 'transparent',   
                        color: pathname === '/complaintManagement' ? 'white' : 'black',                 
                        fontWeight: pathname === '/complaintManagement' ? 'bold' : 'normal',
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
                            ? '#491d74' 
                            : hoveredMenuItem === 'Technician Management'
                                ? '#e0e0e0' 
                                : 'transparent',   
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
                                ? '#491d74' 
                                : hoveredMenuItem === 'Setting'
                                ? '#e0e0e0' 
                                : 'transparent',   
                                color: pathname === '/adminSetting' ? 'white' : 'black',                 
                                fontWeight: pathname === '/adminSetting' ? 'bold' : 'normal',
                                }}
                        onMouseEnter={() => setHoveredMenuItem('Setting')}
                        onMouseLeave={() => setHoveredMenuItem(null)}
                        onClick={() => router.push('/adminSetting')}
                    >
                        <FaCogs size={20} style={{ marginRight: '10px' }} /> Setting
                    </li>
                    <li
                        style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center', color: 'red',
                        backgroundColor:
                                hoveredMenuItem === 'Logout'
                                ? '#e0e0e0' 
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
            transition: 'margin-left 0.3s ease',
            height: 'calc(100vh - 60px)',
            boxSizing: 'border-box'
          }}
        >
          {/* Main Content Box (Flex Column) */}
          <Box
            sx={{
              display: 'flex', 
              flexDirection: 'column', 
              height: '100%', 
              width: '100%',
              mt: '60px',
              maxWidth: '100%',
            }}
          >
            {/* Header/Toggle Row */}
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              mb: 2, 
              flexWrap: 'wrap', 
            }}>
              <h1 className="text-left my-0 text-xl font-bold">Complaints</h1>
              
              {/* --- UPDATED TOGGLE BUTTON GROUP --- */}
              <ToggleButtonGroup
                value={visibility}
                exclusive
                onChange={(event, newVisibility) => {
                  if (newVisibility !== null) { 
                    setVisibility(newVisibility);
                  }
                }}
                aria-label="complaint visibility"
                size="small"
                sx={{ 
                  borderRadius: '50px', 
                  boxShadow: 1, 
                  backgroundColor: 'white', 
                  '& .MuiToggleButtonGroup-grouped': {
                    border: '1px solid #e0e0e0', 
                    '&:first-of-type': {
                      borderTopLeftRadius: '50px',
                      borderBottomLeftRadius: '50px',
                    },
                    '&:last-of-type': {
                      borderTopRightRadius: '50px',
                      borderBottomRightRadius: '50px',
                    },
                    '&:not(:first-of-type)': {
                      borderLeft: '1px solid transparent',
                      marginLeft: '-1px', 
                    }
                  }
                }}
              >
                <ToggleButton 
                  value="public" 
                  aria-label="public"
                  sx={{ 
                    width: '100px', 
                    height: '40px', 
                    typography: 'body1', 
                    textTransform: 'none', 
                    color: 'grey.600',
                    
                    '&.Mui-selected, &.Mui-selected:hover': { 
                      backgroundColor: '#FBDD50', 
                      color: '#000 !important', 
                      borderColor: '#FBDD50 !important', 
                      borderLeft: '1px solid #FBDD50 !important', 
                      zIndex: 1, 
                    } 
                  }}
                >
                  Public
                </ToggleButton>
                <ToggleButton 
                  value="private" 
                  aria-label="private"
                  sx={{ 
                    width: '100px', 
                    height: '40px', 
                    typography: 'body1', 
                    textTransform: 'none', 
                    color: 'grey.600',

                    '&.Mui-selected, &.Mui-selected:hover': { 
                      backgroundColor: '#FBDD50', 
                      color: '#000', 
                      borderColor: '#FBDD50', 
                      borderLeft: '1px solid #FBDD50',
                      zIndex: 1,
                    } 
                  }}
                >
                  Private
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>

            {/* Controls Box */}
            <Box sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              mb: 2,
              gap: 2, 
              flexWrap: 'wrap' 
            }}>
              
              {/* 1. SEARCH BAR (LEFT MOST) */}
              {!isMobile && (
                <TextField
                    variant="outlined"
                    size="small"
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <FaSearch size={16} color="grey" />
                        </InputAdornment>
                      ),
                    }}
                    sx={{ 
                      ...filterInputSx, 
                      flexGrow: 1,
                      minWidth: 300, // Fixed width so it doesn't push others too far, but stays left
                    }} 
                  />
              )}

              {/* 2. FILTERS (NEXT TO SEARCH) */}
              {!isMobile && (
                <>
                  <TextField
                    select
                    size="small"
                    label="Period" // Added Label
                    value={filterPeriod}
                    onChange={(e) => setFilterPeriod(e.target.value)}
                    sx={{ ...filterInputSx, minWidth: 150 }}
                  >
                    {periodOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    select
                    size="small"
                    label="Category" // Added Label
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    sx={{ ...filterInputSx, minWidth: 150 }}
                  >
                    {categoryOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    select
                    size="small"
                    label="Status" // Added Label
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    sx={{ ...filterInputSx, minWidth: 150 }}
                  >
                    {statusOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </TextField>
                  <Button
                    variant="contained" 
                    size="small"
                    onClick={handleResetFilters}
                    startIcon={<FaUndo />}
                    sx={{
                      borderRadius: '50px', 
                      height: '40px', 
                      backgroundColor: '#491d74', 
                      color: '#FFFFFF', 
                      textTransform: 'none', 
                      '&:hover': {
                        backgroundColor: '#371554' 
                      }
                    }}
                  >
                    Reset Filter
                  </Button>
                </>
              )}

              {isMobile && (
                <>
                  <TextField
                    variant="outlined"
                    size="small"
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <FaSearch size={16} color="grey" />
                        </InputAdornment>
                      ),
                    }}
                    sx={{ 
                      ...filterInputSx, 
                      flexGrow: 1, 
                      width: 'auto', 
                    }} 
                  />
                  <IconButton
                    onClick={handleOpenFilter}
                    sx={{
                      border: '1px solid rgba(0, 0, 0, 0.23)',
                      borderRadius: '50%',
                      height: 40,
                      width: 40,
                      color: 'text.secondary'
                    }}
                    aria-label="filter"
                  >
                    <FaFilter size={18} />
                  </IconButton>

                  <IconButton
                    onClick={handleResetFilters}
                    sx={{
                      borderRadius: '50%', 
                      height: 40,
                      width: 40,
                      backgroundColor: '#491d74', 
                      color: '#FFFFFF', 
                      '&:hover': {
                        backgroundColor: '#371554' 
                      }
                    }}
                    aria-label="reset"
                  >
                    <FaUndo size={16} />
                  </IconButton>
                </>
              )}
            </Box>


            {/* DataGrid Container (Unchanged) */}
            <div style={{ flex: 1, width: '100%', minHeight: '300px' }}>
              <DataGrid
                rows={complaints} 
                columns={columns} 
                getRowId={(row) => row.id}
                paginationModel={paginationModel}
                onPaginationModelChange={setPaginationModel}
                loading={loading}
                disableRowSelectionOnClick
                disableColumnResize 
                getRowHeight={() => 'auto'} 
                sortModel={sortModel}
                onSortModelChange={(newModel) => setSortModel(newModel)}
                sx={{
                  border: 'none',
                  borderRadius: 0, 
                  backgroundColor: 'rgba(0, 0, 0, 0.02)', 
                  '& .MuiDataGrid-columnHeaders': {
                    backgroundColor: grey[300], 
                  },
                  '& .MuiDataGrid-columnHeaderTitle': {
                    fontWeight: 'normal',
                    // Ensuring DataGrid headers inherit font
                    fontFamily: 'inherit'
                  },
                  '& .MuiDataGrid-cell': {
                    display: 'flex',
                    alignItems: 'center',
                    py: 1, 
                    whiteSpace: 'normal !important', 
                    wordWrap: 'break-word !important',
                    borderRight: 'none', 
                    // Ensuring DataGrid cells inherit font
                    fontFamily: 'inherit'
                  },
                  '& .MuiDataGrid-columnHeader': {
                    borderRight: 'none',
                  },
                  '& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within, & .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within': {
                    outline: 'none !important',
                  },
                  '& .MuiDataGrid-footerContainer': {
                    backgroundColor: 'white', 
                    borderTop: '1px solid rgba(224, 224, 224, 1)',
                  },
                  '& .MuiDataGrid-row': {
                      backgroundColor: 'transparent',
                      '&:hover': {
                           backgroundColor: 'rgba(0, 0, 0, 0.05) !important', 
                      }
                  }
                }}
              />
            </div>
          </Box>
        </div>
      </div>

      {/* --- $$$ STATUS BANNER LAYOUT DIALOG $$$ --- */}
      <Dialog 
        open={isDialogOpen} 
        onClose={handleCloseDialog} 
        fullWidth
        maxWidth="lg" 
        scroll="paper"
      >
        {/* 1. STATUS BANNER HEADER (White Background, Black Text) */}
        <Box sx={{ 
          bgcolor: 'white', // Changed to white
          color: 'black', // Changed text to black
          p: 3, 
          display: 'flex', 
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
          }}>
          <Box>
            {/* Using h1 which picks up global CSS style (20px, Roboto) */}
            <h1 style={{ margin: 0, color: 'black' }}>
              Complaint #{selectedComplaint?.id}
            </h1>
            <p style={{ margin: 0, fontSize: '0.875rem', opacity: 0.6 }}>
              Submitted: {selectedComplaint && moment(selectedComplaint.created_at).format('DD MMM YYYY, HH:mm')}
            </p>
          </Box>

          <Stack direction="row" spacing={1} alignItems="center">
            {/* Status Chip */}
            <Chip 
              label={selectedComplaint?.complaint_status} 
              sx={{ 
                bgcolor: '#f5f5f5', // Light grey background for contrast
                color: 'black', 
                fontWeight: 'bold',
                fontFamily: 'inherit',
                border: '1px solid #e0e0e0'
              }} 
            />
            {/* Priority Chip (Only if private/admin view) */}
            {selectedComplaint?.complaint_priority && (
               <Chip 
                 label={selectedComplaint.complaint_priority} 
                 size="small"
                 sx={{ 
                   bgcolor: '#fff', 
                   color: 'black',
                   border: '1px solid #e0e0e0',
                   fontFamily: 'inherit'
                 }} 
               />
            )}
          </Stack>
        </Box>

        {/* Dialog Content (White Background) */}
        <DialogContent sx={{ p: 3, bgcolor: 'white' }}> 
          {detailsLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
              <CircularProgress />
            </Box>
          ) : (
            <Grid container spacing={3}>
              
              {/* LEFT COLUMN: Complaint Details (70% Width) */}
              <Grid size={{ xs: 12, md: 8 }}>
                <Item>
                  <Card variant="outlined" sx={{ borderRadius: '12px', height: '100%' }}>
                    <Box sx={{ px: 2, py: 1.5, }}>
                        <h2 style={{ margin: 0 }}>
                        Complaint Details
                        </h2>
                    </Box>
                    <CardContent>
                      <Stack spacing={2.5}>
                        {/* Replaced Typography with HTML tags and Tailwind classes to maintain style without Typography component */}
                        <Box>
                          <p>Title</p>
                          <p className="text-sm m-0">{selectedComplaint?.complaint_title}</p>
                        </Box>
                        
                        <Grid container spacing={2}>
                          <Grid size={6}>
                            <p>Category</p>
                            <p className="text-sm m-0">{selectedComplaint?.complaint_category}</p>
                          </Grid>
                          <Grid size={6}>
                            <p>Location</p>
                            <p className="text-sm m-0">{selectedComplaint?.complaint_location}</p>
                          </Grid>
                        </Grid>

                        {visibility === 'public' ? (
                          <Box>
                              <p>Popularity</p>
                              <p className="text-sm m-0">{selectedComplaint?.complaint_upvote}</p>
                          </Box>
                        ) : (
                          <Box>
                              <p>Priority</p>
                              <p className="text-sm m-0">{selectedComplaint?.complaint_priority || 'N/A'}</p>
                          </Box>
                        )}

                        <Box>
                          <p>Description</p>
                          <p className="text-sm m-0 whitespace-pre-wrap text-gray-700 mt-1">
                            {selectedComplaint?.complaint_desc || 'No description provided.'}
                          </p>
                        </Box>

                        {selectedComplaint?.complaint_media_url && (
                          <Box>
                            <p>Attached Media</p>
                            <Box sx={{ display: 'flex', flexDirection: 'row', gap: 2, mt: 1, overflowX: 'auto', pb: 1 }}>
                              <img 
                                src={selectedComplaint.complaint_media_url} 
                                alt="Complaint Thumbnail" 
                                onClick={() => setIsImageZoomed(true)}
                                style={{ 
                                  height: '100px', 
                                  width: 'auto', 
                                  borderRadius: '8px', 
                                  cursor: 'pointer',
                                  border: '1px solid #e0e0e0',
                                  transition: 'transform 0.2s'
                                }} 
                                onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
                                onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                              />
                            </Box>
                          </Box>
                        )}
                      </Stack>
                    </CardContent>
                  </Card>
                </Item>
              </Grid>

              {/* RIGHT COLUMN: SIDEBAR (Admin Actions + Student Info) (30% Width) */}
              <Grid size={{ xs: 12, md: 4 }}>
                 <Stack spacing={3}>
                    {/* 2. ADMIN ACTION TOOLBAR */}
                    <Item>
                      <Card variant="outlined" sx={{ borderRadius: '12px', overflow: 'visible' }}>
                        <Box sx={{ bgcolor: 'white', px: 2, py: 1, borderRadius: '12px' }}>
                          <h2 style={{ margin: 0 }}>
                            Admin Actions
                          </h2>
                        </Box>
                        <CardContent sx={{ pb: '16px !important' }}>
                          {/* Nested Grid for Actions */}
                          <Grid container spacing={2} alignItems="center">
                            
                            {/* 1. Assign Technician (Half width) */}
                            <Grid size={6}>
                              <TextField
                                select
                                fullWidth
                                label="Assign Technician"
                                value={selectedTech}
                                onChange={(e) => setSelectedTech(e.target.value)}
                                size="small"
                                variant="outlined"
                                sx={{
                                  '& .MuiOutlinedInput-root': {
                                    borderRadius: '50px', 
                                  },
                                }}
                              >
                                <MenuItem value=""><em>None (Unassign)</em></MenuItem>
                                {technicians.map((tech) => (
                                  <MenuItem key={tech.id} value={String(tech.id)}>{tech.tech_name}</MenuItem>
                                ))}
                              </TextField>
                            </Grid>

                            {/* 2. Update Status (Half width) */}
                            <Grid size={6}>
                              <TextField
                                select
                                fullWidth
                                label="Update Status"
                                value={selectedStatus}
                                onChange={(e) => setSelectedStatus(e.target.value)}
                                size="small"
                                variant="outlined"
                                sx={{
                                  '& .MuiOutlinedInput-root': {
                                    borderRadius: '50px', 
                                  },
                                }}
                              >
                                {dialogStatusOptions.map((option) => (
                                  <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>
                                ))}
                              </TextField>
                            </Grid>
                            
                            {/* 3. Stuck Reason (Full width - forces new line) */}
                            {selectedStatus === 'Stuck' && (
                              <Grid size={12}>
                                <TextField
                                  fullWidth
                                  label="Reason for 'Stuck' Status"
                                  value={stuckReason}
                                  onChange={(e) => setStuckReason(e.target.value)}
                                  size="small"
                                  multiline
                                  rows={2}
                                  placeholder="Why is this case stuck?"
                                  sx={{
                                  '& .MuiOutlinedInput-root': {
                                    borderRadius: '15px', 
                                  },
                                }}
                                />
                              </Grid>
                            )}
                          </Grid>
                        </CardContent>
                      </Card>
                    </Item>

                    {/* 3. STUDENT INFO (Stacked below) */}
                    <Item>
                      <Card variant="outlined" sx={{ borderRadius: '12px', height: '100%' }}>
                        <Box sx={{ px: 2, py: 1.5, bgcolor: '#ffffff' }}>
                          <h2 style={{ margin: 0 }}>
                            Student Information
                          </h2>
                        </Box>
                        <CardContent>
                          {studentInfo ? (
                            <Stack spacing={2}>
                              <Box>
                                <p>Name</p>
                                <p>{studentInfo.user_name || 'N/A'}</p>
                              </Box>
                              <Box>
                                <p>Matric No</p>
                                <p>{studentInfo.user_matric || 'N/A'}</p>
                              </Box>
                              <Box>
                                <p>Email</p>
                                <p>{studentInfo.user_email || 'N/A'}</p>
                              </Box>
                            </Stack>
                          ) : (
                            <p>Student information not found.</p>
                          )}
                        </CardContent>
                      </Card>
                    </Item>
                 </Stack>
              </Grid>

            </Grid>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2, bgcolor: 'white', borderTop: '1px solid #e0e0e0' }}>
          <Button 
            onClick={handleCloseDialog}
            style={{ color: 'gray', fontWeight: 'bold', textTransform: 'none' }} 
          >
            CANCEL
          </Button>
          <Button 
            onClick={handleUpdateComplaint} 
            style={{ backgroundColor: '#491d74', color: '#FFFFFF', paddingLeft: '32px', paddingRight: '32px', textTransform: 'none' }} 
            variant="contained"
            disabled={isUpdating}
            startIcon={isUpdating && <CircularProgress size={20} color="inherit" />}
          >
            {isUpdating ? 'Updating...' : 'SAVE'}
          </Button>
        </DialogActions>
      </Dialog>

       {/* -- IMAGE ZOOM DIALOG --- */}
       <Dialog 
        open={isImageZoomed} 
        onClose={() => setIsImageZoomed(false)}
        maxWidth="xl"
        slotProps={{
          backdrop: {
            style: { backgroundColor: 'rgba(0, 0, 0, 0.9)' }
          }
        }}
        PaperProps={{
          style: { backgroundColor: 'transparent', boxShadow: 'none' }
        }}
      >
        <Box 
          onClick={() => setIsImageZoomed(false)} 
          sx={{ position: 'relative', cursor: 'pointer', display: 'flex', justifyContent: 'center' }}
        >
          <img 
            src={selectedComplaint?.complaint_media_url || ''} 
            alt="Full Size Media" 
            style={{ 
              maxWidth: '90vw', 
              maxHeight: '90vh', 
              objectFit: 'contain',
              borderRadius: '8px'
            }} 
          />
        </Box>
      </Dialog>

      {/* --- FILTER DIALOG --- */}
      <Dialog open={isFilterOpen} onClose={handleCloseFilter} fullWidth maxWidth="xs">
        <DialogTitle sx={{ typography: 'h6' }}>Filters</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}> 
            <TextField
              select
              label="Period"
              size="small"
              value={tempFilterPeriod}
              onChange={(e) => setTempFilterPeriod(e.target.value)}
              sx={{ ...filterInputSx, width: '100%' ,fontFamily: 'Roboto, sans-serif',
                  fontSize: '15px',}} 
              
            >
              {periodOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}
                                    sx={{
                                        fontSize: '15px',
                                        fontFamily: 'YourFontFamily, Arial, sans-serif',
                                      }}
                                    >
                                    {option.label}
                                  </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Category"
              size="small"
              value={tempFilterCategory}
              onChange={(e) => setTempFilterCategory(e.target.value)}
              sx={{ ...filterInputSx, width: '100%' }}
            >
              {categoryOptions.map((option) => (
                <MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Status"
              size="small"
              value={tempFilterStatus}
              onChange={(e) => setTempFilterStatus(e.target.value)}
              sx={{ ...filterInputSx, width: '100%' }}
            >
              {statusOptions.map((option) => (
                <MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'space-between', padding: '16px 24px' }}>
          <Button 
            onClick={handleResetFilters} 
            startIcon={<FaUndo />}
            sx={{
              color: '#FFFFFF',
              backgroundColor: '#491d74',
              textTransform: 'none',
              '&:hover': {
                backgroundColor: '#371554'
              }
            }}
          >
            Reset Filter
          </Button>
          <Box>
            <Button onClick={handleCloseFilter} sx={{ color: 'gray' }}>Cancel</Button>
            <Button onClick={handleApplyFilter} variant="contained" sx={{ bgcolor: '#491d74', '&:hover': { bgcolor: '#371554' } }}>
              Apply Filter
            </Button>
          </Box>
        </DialogActions>
      </Dialog>

      {/* Additional styles (Unchanged) */}
      <style jsx>{`
        /* Responsive adjustments if needed */
        @media (max-width: 768px) {
          /* You can add further adjustments here */
        }
      `}</style>
    </>
  );
};

export default ComplaintManagementPage;