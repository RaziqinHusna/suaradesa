"use client";

import { useRouter } from 'next/navigation';
import React, { useState, useEffect } from 'react';
// --- 1. FaCaretDown removed, FaFilter and IconButton added ---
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
  IconButton // --- ADDED ---
} from '@mui/material'; 
import { grey } from '@mui/material/colors'; 
import { DataGrid, GridRenderCellParams, GridColDef, GridSortModel } from '@mui/x-data-grid';
import { supabase } from '../../lib/supabaseClient';
import moment from 'moment';

interface Complaint {
  id: number;
  created_at: string;
  complaint_title: string;
  complaint_desc: string; 
  complaint_category: string;
  complaint_status: string;
  complaint_location: string;
  technician: string | null; 
  complaint_reason_stuck: string | null; 
  complaint_media_url: string | null; 
  complaint_is_private: boolean; 
  complaint_upvote: number; 
  complaint_priority: string | null; 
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


const ComplaintManagementPage: React.FC = () => {
  const router = useRouter(); 
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const headerHeight = 60; 

  // Toggle sidebar on small screens
  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };

  const [allComplaints, setAllComplaints] = useState<Complaint[]>([]); // Master list
  const [complaints, setComplaints] = useState<Complaint[]>([]); // Filtered list
  const [loading, setLoading] = useState(true);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 5 });

  const [searchTerm, setSearchTerm] = useState('');
  const [visibility, setVisibility] = useState<'public' | 'private'>('public');

  const [filterPeriod, setFilterPeriod] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  const [sortModel, setSortModel] = useState<GridSortModel>([]);

  // --- STATE FOR FILTER DIALOG ---
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [tempFilterPeriod, setTempFilterPeriod] = useState('all');
  const [tempFilterCategory, setTempFilterCategory] = useState('all');
  const [tempFilterStatus, setTempFilterStatus] = useState('all');

  // --- State for Complaint Details Dialog ---
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

  // Handlers for Complaint Details Dialog
  const handleOpenDialog = (complaint: Complaint) => {
    setSelectedComplaint(complaint);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedComplaint(null);
  };

  // --- HANDLERS FOR FILTER DIALOG ---
  const handleOpenFilter = () => {
    // Load current filters into temp state
    setTempFilterPeriod(filterPeriod);
    setTempFilterCategory(filterCategory);
    setTempFilterStatus(filterStatus);
    setIsFilterOpen(true);
  };

  const handleCloseFilter = () => {
    setIsFilterOpen(false);
  };

  const handleApplyFilter = () => {
    // Apply temp filters to main state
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
    
    // Reset temp filters and close dialog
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

    async function fetchComplaints() {
      setLoading(true);
      const { data, error } = await supabase
        .from('complaint_form') 
        .select('*'); 

      if (error) {
        console.error('Error fetching complaints:', error);
      } else if (data) {
        setAllComplaints(data as Complaint[]); // Set the master list
      }
      setLoading(false);
    }

    fetchComplaints();
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // --- Filtering Effect ---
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

    setComplaints(filtered); // Set the filtered list for the DataGrid
  }, [searchTerm, visibility, allComplaints, filterPeriod, filterCategory, filterStatus]); // Added new dependencies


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
  } else { // 'private'
    dynamicColumn = {
      field: 'complaint_priority',
      headerName: 'Priority',
      flex: 1,
      minWidth: 100,
      renderCell: (params: GridRenderCellParams) => {
        if (!params.value) return <Chip label="N/A" size="small" />; // Handle null/empty
        const priority = params.value as string;

        // Color mapping for priority
        const colorMap: { [key: string]: 'error' | 'warning' | 'success' | 'default' } = {
          'High': 'error',   // Red
          'Medium': 'warning', // Yellow
          'Low': 'success',  // Green
        };
        
        const color = colorMap[priority] || 'default';

        return (
          <Chip 
            label={priority} 
            color={color} 
            size="small" 
          />
        );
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
  // Your full columns definition here, as before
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
  
  // --- MODIFIED STATUS COLUMN (REMOVED EDITING) ---
  { 
    field: 'complaint_status', 
    headerName: 'Status', 
    flex: 1, 
    minWidth: 140, 
    // Removed: type, valueOptions, editable
    renderCell: (params: GridRenderCellParams) => {
      if (!params.value) return null;
      const status = params.value as string;

      // Color mapping for all possible statuses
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

      // Now just returns the Chip
      return (
        <Chip 
          label={status} 
          color={color} 
          size="small" 
        />
      );
    },
  },
  // --- END OF MODIFIED COLUMN ---
  
  dynamicColumn, // <-- Inserted the dynamic column here

  { field: 'complaint_location', headerName: 'Location', flex: 1, minWidth: 90 },
  { field: 'technician', headerName: 'Technician', flex: 1, minWidth: 120 },  {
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

  // --- STYLE FOR FILTER FONTS ---
  const filterInputSx = {
    // Style for the input field itself
    '& .MuiInputBase-input': {
      typography: 'body1', // Use 'p' tag font style
    },
    // Style for the pill outline
    '& .MuiOutlinedInput-root': {
      borderRadius: '50px'
    }
  };
  
  const filterMenuItemSx = {
    typography: 'body1', // Use 'p' tag font style
  };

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

      {/* Sidebar Container */}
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

        {/* Main Content */}
        <div
          style={{
            padding: '20px',
            marginLeft: (isSidebarOpen || !isMobile) ? '250px' : '0',
            transition: 'margin-left 0.3s ease',
            display: 'flex',
            flexDirection: 'column',
            height: 'calc(100vh - 60px)',
            boxSizing: 'border-box'
          }}
        >
          {/* Main Content Box (Flex Column) */}
          <Box
            sx={{
              display: 'flex', 
              flexDirection: 'column', 
              height: '100%', // Fills parent
              width: '100%',
              maxWidth: '100%',
            }}
          >
            {/* --- 2. NEW HEADER/TOGGLE ROW --- */}
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              mb: 2, // Margin below this row
              flexWrap: 'wrap', // Allow wrap just in case
            }}>
              <h1 className="text-left text-xl font-bold">Complaint List</h1>
              
              {/* Toggle Button (Visible on all sizes) */}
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

            {/* --- CONTROLS BOX --- */}
            {/* --- CONTROLS BOX --- */}
            <Box sx={{ 
              display: 'flex', 
              flexDirection: 'column', // Main axis is column
              mb: 2,
              gap: 2, // Gap between rows
            }}>

              {/* WIDE SCREEN CONTROLS */}
              {!isMobile && (
                <>
                  {/* Row 1: Search + Filters + Reset */}
                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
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
                        flexGrow: 1, // Search bar takes available space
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
                      Reset
                    </Button>
                  </Box>
                  {/* Row 2: Toggle (Right-aligned) is handled by the Box above */}
                </>
              )}

              {/* MOBILE CONTROLS (Single Row) */}
              {isMobile && (
                <Box sx={{ display: 'flex', gap: 2, width: '100%', alignItems: 'center' }}>
                  {/* Search Bar (Mobile) */}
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
                      flexGrow: 1, // Take up most space
                      width: 'auto', // Override 100% width
                    }} 
                  />
                  {/* Filter Button (Mobile) */}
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

                  {/* Reset Button (Mobile) */}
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
                </Box>
              )}
            </Box>

            {/* DataGrid Container (Flex Grow) */}
            <div style={{ flex: 1, width: '100%', minHeight: '300px' }}>
              <DataGrid
                rows={complaints} 
                columns={columns} // This now includes the dynamic column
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
                    py: 1, // Row spacing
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

      {/* Complaint Details Dialog */}
      <Dialog 
        open={isDialogOpen} 
        onClose={handleCloseDialog} 
        fullWidth
        maxWidth="sm"
      >
        <div className="p-6 pb-4">
          <h2 className="mb-0">Complaint Details (ID: {selectedComplaint?.id})</h2>
        </div>
        <DialogContent>
          {selectedComplaint && (
            <div>
              {/* Display details here */}
              <p className="mb-2"><strong>Title:</strong> {selectedComplaint.complaint_title}</p>
              <p className="mb-2"><strong>Status:</strong> {selectedComplaint.complaint_status}</p>
              {visibility === 'public' ? (
                <p className="mb-2"><strong>Popularity:</strong> {selectedComplaint.complaint_upvote}</p>
              ) : (
                <p className="mb-2"><strong>Priority:</strong> {selectedComplaint.complaint_priority || 'N/A'}</p>
              )}
              <p className="mb-2"><strong>Description:</strong> {selectedComplaint.complaint_desc || 'No description provided.'}</p>
              <p className="mb-2"><strong>Category:</strong> {selectedComplaint.complaint_category}</p>
              <p className="mb-2"><strong>Location:</strong> {selectedComplaint.complaint_location}</p>
              <p className="mb-2"><strong>Technician:</strong> {selectedComplaint.technician || 'Not Assigned'}</p>
              <p className="mb-2"><strong>Reason if Stuck:</strong> {selectedComplaint.complaint_reason_stuck || 'N/A'}</p>
              {selectedComplaint.complaint_media_url && (
                <div className="mt-4">
                  <h2 className="mb-2">Attached Media:</h2>
                  <img src={selectedComplaint.complaint_media_url} alt="Complaint Media" className="w-full rounded-lg" />
                </div>
              )}
            </div>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* --- ADDED FILTER DIALOG --- */}
      <Dialog open={isFilterOpen} onClose={handleCloseFilter} fullWidth maxWidth="xs">
        <DialogTitle sx={{ typography: 'h6' }}>Filters</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}> {/* pt: 1 to add space after title */}
            {/* Filter 1: Period */}
            <TextField
              select
              label="Period"
              size="small"
              value={tempFilterPeriod}
              onChange={(e) => setTempFilterPeriod(e.target.value)}
              sx={{ ...filterInputSx, width: '100%' }} // Use 100% width
            >
              {periodOptions.map((option) => (
                <MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>

            {/* Filter 2: Category */}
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

            {/* Filter 3: Status */}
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
          {/* Reset button inside dialog */}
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
            Reset
          </Button>
          <Box>
            <Button onClick={handleCloseFilter}>Cancel</Button>
            <Button onClick={handleApplyFilter} variant="contained">
              Apply Filter
            </Button>
          </Box>
        </DialogActions>
      </Dialog>

      {/* Additional styles */}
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