"use client";

import { useRouter } from 'next/navigation';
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
  InputAdornment,
  Chip,
  MenuItem,
  DialogTitle, 
  Stack,
  IconButton,
  Card, 
  CardContent, 
  CardHeader, 
  Typography, 
  Grid, 
  CircularProgress 
} from '@mui/material'; 
import { grey } from '@mui/material/colors'; 
import { DataGrid, GridRenderCellParams, GridColDef, GridSortModel } from '@mui/x-data-grid';
import { supabase } from '../../lib/supabaseClient';
import moment from 'moment';

// --- INTERFACES ---
interface Complaint {
  id: number;
  created_at: string;
  user_id: number; // This is user_matric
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
// --- END INTERFACES ---


// --- FILTER OPTIONS (Unchanged) ---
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

// --- Helper for dialog status options (doesn't include 'all') ---
const dialogStatusOptions = statusOptions.filter(opt => opt.value !== 'all');


const ComplaintManagementPage: React.FC = () => {
  const router = useRouter(); 
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const headerHeight = 60; 

  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };

  const [allComplaints, setAllComplaints] = useState<Complaint[]>([]); 
  const [complaints, setComplaints] = useState<Complaint[]>([]); 
  const [loading, setLoading] = useState(true);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 5 });

  const [searchTerm, setSearchTerm] = useState('');
  const [visibility, setVisibility] = useState<'public' | 'private'>('public');

  const [filterPeriod, setFilterPeriod] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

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
  
  // State for admin controls
  const [selectedTech, setSelectedTech] = useState<string>(''); // Stores tech ID as string
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [stuckReason, setStuckReason] = useState<string>('');
  const [isUpdating, setIsUpdating] = useState(false); // For update button loading

  // --- Fetch Complaints (Moved outside useEffect) ---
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

  // --- Fetch Technicians (Moved outside useEffect) ---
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
        .eq('user_matric', complaint.user_id) // Match complaint user_id to user_matric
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
    setStudentInfo(null); // Clear student info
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
      // You could add an error alert here
    } else {
      // Success
      await fetchComplaints(); // Refetch all complaints to update grid
      handleCloseDialog();
    }
    setIsUpdating(false);
  };

  // --- HANDLERS FOR FILTER DIALOG (Unchanged) ---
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

  // --- RESET HANDLER (Unchanged) ---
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

  // --- Data Fetching Effect ---
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsMobile(true);
        setSidebarOpen(false); 
      } else {
        setIsMobile(false);
        setSidebarOpen(true); 
      }
    };

    fetchComplaints();
    fetchTechnicians(); // <-- Fetch technicians on mount
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [fetchComplaints, fetchTechnicians]); // Added dependencies

  // --- Filtering Effect (Unchanged) ---
  useEffect(() => {
    let filtered = [...allComplaints];
    const now = moment();

    // 1. Filter by visibility
    filtered = filtered.filter(complaint => 
      visibility === 'public' 
        ? complaint.complaint_is_private === false 
        : complaint.complaint_is_private === true
    );

    // 2. Filter by search term (title, id, or category)
    if (searchTerm) {
      const lowerCaseSearch = searchTerm.toLowerCase();
      filtered = filtered.filter(complaint =>
        complaint.complaint_title.toLowerCase().includes(lowerCaseSearch) ||
        complaint.id.toString().includes(lowerCaseSearch) ||
        complaint.complaint_category.toLowerCase().includes(lowerCaseSearch)
      );
    }

    // 3. Filter by Period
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

    // 4. Filter by Category
    if (filterCategory !== 'all') {
      filtered = filtered.filter(complaint => 
        complaint.complaint_category === filterCategory
      );
    }

    // 5. Filter by Status
    if (filterStatus !== 'all') {
      filtered = filtered.filter(complaint =>
        complaint.complaint_status === filterStatus
      );
    }

    setComplaints(filtered); 
  }, [searchTerm, visibility, allComplaints, filterPeriod, filterCategory, filterStatus]); 


  // --- Create Technician Map ---
  // This map helps display technician names in the grid
  const technicianMap = new Map(technicians.map(tech => [String(tech.id), tech.tech_name]));


  // --- Dynamic Column Logic (Unchanged) ---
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
  } else { // 'private'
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
  // --- END DYNAMIC COLUMN LOGIC ---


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
  
  // --- MODIFIED TECHNICIAN COLUMN ---
  { 
    field: 'technician_id', 
    headerName: 'Technician', 
    flex: 1, 
    minWidth: 120,
    renderCell: (params: GridRenderCellParams) => {
      if (!params.value) return 'Not Assigned';
      // Use the map to find the name from the ID
      return technicianMap.get(String(params.value)) || 'Invalid ID';
    }
  },
  // --- END MODIFIED COLUMN ---
  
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

  // --- STYLE FOR FILTER FONTS (Unchanged) ---
  const filterInputSx = {
    '& .MuiInputBase-input': {
      typography: 'body1', 
    },
    '& .MuiOutlinedInput-root': {
      borderRadius: '50px'
    }
  };
  
  const filterMenuItemSx = {
    typography: 'body1', 
  };

  return (
    <>
      {/* Header (Unchanged) */}
      <header
        style={{
          backgroundColor: '#491d74',
          display: 'flex',
          alignItems: 'center',
          padding: '10px 20px',
        }}
        className="w-full"
      >
        {isMobile && (
          <div style={{ cursor: 'pointer', marginRight: '10px' }} onClick={toggleSidebar}>
            <FaBars size={24} color="white" />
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
          <FaBell size={20} style={{ cursor: 'pointer', color: 'white' }} onClick={() => router.push('/adminNotification')} />
          <FaUserCircle size={24} style={{ cursor: 'pointer', color: 'white' }} onClick={() => router.push('/adminProfile')} />
        </div>
      </header>

      {/* Sidebar Container (Unchanged) */}
      <div style={{ minHeight: 'calc(100vh - 60px)', position: 'relative' }}>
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
            {/* Sidebar content */}
            <div style={{ paddingBottom: '50px' }}> 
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

        {/* Main Content (Unchanged) */}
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
              maxWidth: '100%',
            }}
          >
            {/* Header/Toggle Row (Unchanged) */}
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              mb: 2, 
              flexWrap: 'wrap', 
            }}>
              <h1 className="text-left my-0 text-xl font-bold">Complaint List</h1>
              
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
                  '& .MuiToggleButtonGroup-grouped': {
                    '&:first-of-type': {
                      borderTopLeftRadius: '50px',
                      borderBottomLeftRadius: '50px',
                    },
                    '&:last-of-type': {
                      borderTopRightRadius: '50px',
                      borderBottomRightRadius: '50px',
                    },
                  }
                }}
              >
                <ToggleButton 
                  value="public" 
                  aria-label="public"
                  sx={{ 
                    height: '40px', 
                    typography: 'body1', 
                    textTransform: 'none', 
                    '&.Mui-selected, &.Mui-selected:hover': { 
                      backgroundColor: '#FBDD50', 
                      color: '#000',
                      borderColor: '#FBDD50',
                    } 
                  }}
                >
                  Public
                </ToggleButton>
                <ToggleButton 
                  value="private" 
                  aria-label="private"
                  sx={{ 
                    height: '40px', 
                    typography: 'body1', 
                    textTransform: 'none', 
                    '&.Mui-selected, &.Mui-selected:hover': { 
                      backgroundColor: '#FBDD50', 
                      color: '#000',
                      borderColor: '#FBDD50',
                    } 
                  }}
                >
                  Private
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>

            {/* Controls Box (Unchanged) */}
            <Box sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              mb: 2,
              gap: 2, 
              flexWrap: 'wrap' 
            }}>
              
              {!isMobile && (
                <>
                  <TextField
                    variant="outlined"
                    size="small"
                    placeholder="Search by title, ID, category..."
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
                      minWidth: '200px', 
                    }} 
                  />
                  <TextField
                    select
                    size="small"
                    value={filterPeriod}
                    onChange={(e) => setFilterPeriod(e.target.value)}
                    sx={{ ...filterInputSx, minWidth: 180 }}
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
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    sx={{ ...filterInputSx, minWidth: 180 }}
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
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    sx={{ ...filterInputSx, minWidth: 180 }}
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
                      typography: 'body1', 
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
                    borderBottom: '1px solid rgba(224, 224, 224, 1)',
                  },
                  '& .MuiDataGrid-columnHeaderTitle': {
                    fontWeight: 'normal',
                  },
                  '& .MuiDataGrid-cell': {
                    display: 'flex',
                    alignItems: 'center',
                    py: 1, 
                    whiteSpace: 'normal !important', 
                    wordWrap: 'break-word !important',
                    borderRight: 'none', 
                  },
                  '& .MuiDataGrid-columnHeader': {
                    borderRight: 'none',
                  },
                  '& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within, & .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within': {
                    outline: 'none !important',
                  },
                  '& .MuiDataGrid-footerContainer': {
                    backgroundColor: grey[300], 
                    borderTop: '1px solid rgba(224, 224, 1)',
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


      {/* --- $$$ MODIFIED COMPLAINT DETAILS DIALOG $$$ --- */}
      <Dialog 
        open={isDialogOpen} 
        onClose={handleCloseDialog} 
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ m: 0, p: 2 }}>
          Complaint #{selectedComplaint?.id}
        </DialogTitle>

        <DialogContent sx={{ p: 2, bgcolor: 'grey.100' }}> 
          {detailsLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
              <CircularProgress />
            </Box>
          ) : (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              {/* --- CARD 1: Complaint Details (FORMAT MODIFIED) --- */}
              <Grid xs={12}>
                <Card variant="outlined" sx={{ borderRadius: '16px' }}>
                  <CardHeader 
                    title="Complaint Details" 
                    titleTypographyProps={{ variant: 'h6' }}
                    sx={{ pb: 0 }} 
                  />
                  <CardContent>
                    
                    {/* --- NEW FORMAT APPLIED --- */}
                    <Box mb={1.5}>
                      <Typography variant="caption" sx={{ fontWeight: 'bold', textTransform: 'uppercase' }}>
                        Title
                      </Typography>
                      <Typography variant="body2">
                        {selectedComplaint?.complaint_title}
                      </Typography>
                    </Box>

                    <Box mb={1.5}>
                      <Typography variant="caption" sx={{ fontWeight: 'bold', textTransform: 'uppercase' }}>
                        Current Status
                      </Typography>
                      <Typography variant="body2">
                        {selectedComplaint?.complaint_status}
                      </Typography>
                    </Box>

                    <Box mb={1.5}>
                      <Typography variant="caption" sx={{ fontWeight: 'bold', textTransform: 'uppercase' }}>
                        Category
                      </Typography>
                      <Typography variant="body2">
                        {selectedComplaint?.complaint_category}
                      </Typography>
                    </Box>

                    <Box mb={1.5}>
                      <Typography variant="caption" sx={{ fontWeight: 'bold', textTransform: 'uppercase' }}>
                        Location
                      </Typography>
                      <Typography variant="body2">
                        {selectedComplaint?.complaint_location}
                      </Typography>
                    </Box>

                    {visibility === 'public' ? (
                      <Box mb={1.5}>
                        <Typography variant="caption" sx={{ fontWeight: 'bold', textTransform: 'uppercase' }}>
                          Popularity
                        </Typography>
                        <Typography variant="body2">
                          {selectedComplaint?.complaint_upvote}
                        </Typography>
                      </Box>
                    ) : (
                      <Box mb={1.5}>
                        <Typography variant="caption" sx={{ fontWeight: 'bold', textTransform: 'uppercase' }}>
                          Priority
                        </Typography>
                        <Typography variant="body2">
                          {selectedComplaint?.complaint_priority || 'N/A'}
                        </Typography>
                      </Box>
                    )}

                    <Box mb={1.5}>
                      <Typography variant="caption" sx={{ fontWeight: 'bold', textTransform: 'uppercase' }}>
                        Description
                      </Typography>
                      <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                        {selectedComplaint?.complaint_desc || 'No description provided.'}
                      </Typography>
                    </Box>
                    
                    {selectedComplaint?.complaint_media_url && (
                      <Box mt={2}>
                        <Typography variant="caption" sx={{ fontWeight: 'bold', textTransform: 'uppercase' }}>
                          Attached Media
                        </Typography>
                        <img 
                          src={selectedComplaint.complaint_media_url} 
                          alt="Complaint Media" 
                          style={{ width: '100%', borderRadius: '8px', marginTop: '4px' }} 
                        />
                      </Box>
                    )}
                    {/* --- END OF NEW FORMAT --- */}

                  </CardContent>
                </Card>
              </Grid>

              {/* --- CARD 2: Admin Actions --- */}
              <Grid xs={12} sm={6}>
                <Card variant="outlined" sx={{ borderRadius: '16px' }}>
                  <CardHeader 
                    title="Admin Actions" 
                    titleTypographyProps={{ variant: 'h6' }}
                    sx={{ pb: 0 }} 
                  />
                  <CardContent>
                    <Stack spacing={2}>
                      {/* Assign Technician */}
                      <TextField
                        select
                        fullWidth
                        label="Assign Technician"
                        value={selectedTech}
                        onChange={(e) => setSelectedTech(e.target.value)}
                        size="small"
                      >
                        <MenuItem value="">
                          <em>None (Unassign)</em>
                        </MenuItem>
                        {technicians.map((tech) => (
                          <MenuItem key={tech.id} value={String(tech.id)}>
                            {tech.tech_name}
                          </MenuItem>
                        ))}
                      </TextField>
                      
                      {/* Update Status */}
                      <TextField
                        select
                        fullWidth
                        label="Update Status"
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                        size="small"
                      >
                        {dialogStatusOptions.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </TextField>

                      {/* Reason if Stuck (Conditional) */}
                      {selectedStatus === 'Stuck' && (
                        <TextField
                          fullWidth
                          label="Reason for 'Stuck' Status"
                          value={stuckReason}
                          onChange={(e) => setStuckReason(e.target.value)}
                          size="small"
                          multiline
                          rows={3}
                        />
                      )}
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>

              {/* --- CARD 3: Student Information --- */}
              <Grid xs={12} sm={6}>
                <Card variant="outlined" sx={{ borderRadius: '16px' }}>
                  <CardHeader 
                    title="Student Information" 
                    titleTypographyProps={{ variant: 'h6' }}
                    sx={{ pb: 0 }} 
                  />
                  <CardContent>
                    {studentInfo ? (
                      <>
                        <Typography variant="body2" gutterBottom>
                          <strong>Name:</strong> {studentInfo.user_name || 'N/A'}
                        </Typography>
                        <Typography variant="body2" gutterBottom>
                          <strong>Matric No:</strong> {studentInfo.user_matric || 'N/A'}
                        </Typography>
                        <Typography variant="body2" gutterBottom>
                          <strong>Email:</strong> {studentInfo.user_email || 'N/A'}
                        </Typography>
                      </>
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        Student information not found.
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>

            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={handleCloseDialog}
            style={{ backgroundColor: 'gray', color: 'white', marginRight: '8px', marginBottom: '8px' }} 
            variant="contained"
            disabled={isUpdating}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleUpdateComplaint} 
            style={{ backgroundColor: '#491d74', color: '#FFFFFF', marginRight: '8px', marginBottom: '8px' }} 
            variant="contained"
            disabled={isUpdating}
          >
            {isUpdating ? <CircularProgress size={24} color="inherit" /> : 'Update'}
          </Button>
        </DialogActions>
      </Dialog>
      {/* --- END OF MODIFIED DIALOG --- */}


      {/* --- FILTER DIALOG (Unchanged) --- */}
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
              sx={{ ...filterInputSx, width: '100%' }} 
            >
              {periodOptions.map((option) => (
                <MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>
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
              '&:hover': {
                backgroundColor: '#371554'
              }
            }}
          >
            Reset Filter
          </Button>
          <Box>
            <Button onClick={handleCloseFilter}>Cancel</Button>
            <Button onClick={handleApplyFilter} variant="contained">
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