"use client";

import { useRouter } from 'next/navigation';
import React, { useState, useEffect } from 'react';
import { FaBars, FaUserCircle, FaBell, FaSignOutAlt, FaTachometerAlt, FaPlus, FaHistory, FaClipboardList, FaCogs, FaEdit, FaSearch, FaUndo, FaFilter } from 'react-icons/fa';
import { usePathname } from 'next/navigation';
import { 
  Box, 
  Button, 
  Dialog, 
  DialogContent, 
  DialogActions, 
  DialogTitle, 
  Chip,
  Typography,
  TextField,         // Added
  InputAdornment,    // Added
  MenuItem,          // Added
  IconButton,        // Added
  Stack              // Added
} from '@mui/material';
import { grey } from '@mui/material/colors';
import { DataGrid, GridRenderCellParams, GridColDef, GridSortModel } from '@mui/x-data-grid'; // --- GridSortModel Added ---
import { supabase } from '../../lib/supabaseClient'; 
import moment from 'moment';
// 'User' import removed as we are not using auth

// Interface based on your provided schema
interface Complaint {
  id: number;
  student: string; // This is the user ID / matric card
  created_at: string;
  complaint_title: string;
  complaint_desc: string;
  complaint_category: string;
  complaint_status: string;
  complaint_location: string;
  complaint_is_private: boolean;
  complaint_media_url?: string;
}

// --- 2. FILTER OPTIONS ---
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


const TrackPage: React.FC = () => {
  const router = useRouter();
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const headerHeight = 60;
  const [isVerySmallScreen, setIsVerySmallScreen] = useState(false);
  const [hoveredIcon, setHoveredIcon] = React.useState<string | null>(null);
      
  // --- 3. STATE FOR DATA ---
  const [allComplaints, setAllComplaints] = useState<Complaint[]>([]); // Master list
  const [complaints, setComplaints] = useState<Complaint[]>([]); // Filtered list for DataGrid
  const [loading, setLoading] = useState(true);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 5 }); // For DataGrid

  // --- 4. STATE FOR FILTERS AND SEARCH ---
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPeriod, setFilterPeriod] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortModel, setSortModel] = useState<GridSortModel>([]);

  // --- 5. STATE FOR DIALOGS ---
  const [isFilterOpen, setIsFilterOpen] = useState(false); // Mobile filter dialog
  const [tempFilterPeriod, setTempFilterPeriod] = useState('all');
  const [tempFilterCategory, setTempFilterCategory] = useState('all');
  const [tempFilterStatus, setTempFilterStatus] = useState('all');

  const [isDialogOpen, setIsDialogOpen] = useState(false); // Details dialog
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);


  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };
  const [hoveredMenuItem, setHoveredMenuItem] = useState<string | null>(null);
      const pathname = usePathname();
  
    const [gridKey, setGridKey] = useState(0);
    
      const handleSidebarToggle = () => {
        setSidebarOpen(prev => !prev);
        setGridKey(prev => prev + 1); // force remount
      };
  
    // Detect window size for responsiveness
    useEffect(() => {
        // Handle resize
        const handleResize = () => {
          const width = window.innerWidth;
            if (width < 768) {
              setIsMobile(true);
            } else {
              setIsMobile(false);
            }
            setIsVerySmallScreen(width < 480); // For example, less than 480px is very small
          };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // --- 6. MODIFIED EFFECT to fetch complaints ---
  useEffect(() => {
    async function fetchComplaints() {
      setLoading(true);
      const { data, error } = await supabase
        .from('complaint_form')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching complaints:', error);
      } else if (data) {
        setAllComplaints(data as Complaint[]); // Set the MASTER list
      }
      setLoading(false);
    }

    fetchComplaints();
  }, []); // Runs once on mount

  // --- 7. NEW Filtering Effect ---
  useEffect(() => {
    let filtered = [...allComplaints];
    const now = moment();

    // 1. Filter by search term (title, id, or category)
    if (searchTerm) {
      const lowerCaseSearch = searchTerm.toLowerCase();
      filtered = filtered.filter(complaint =>
        complaint.complaint_title.toLowerCase().includes(lowerCaseSearch) ||
        complaint.id.toString().includes(lowerCaseSearch) ||
        complaint.complaint_category.toLowerCase().includes(lowerCaseSearch)
      );
    }

    // 2. Filter by Period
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

    // 3. Filter by Category
    if (filterCategory !== 'all') {
      filtered = filtered.filter(complaint => 
        complaint.complaint_category === filterCategory
      );
    }

    // 4. Filter by Status
    if (filterStatus !== 'all') {
      filtered = filtered.filter(complaint =>
        complaint.complaint_status === filterStatus
      );
    }

    setComplaints(filtered); // Set the FILTERED list for the DataGrid
  }, [searchTerm, allComplaints, filterPeriod, filterCategory, filterStatus]);


  // --- 8. HANDLERS for Details Dialog (Unchanged) ---
  const handleOpenDialog = (complaint: Complaint) => {
    setSelectedComplaint(complaint);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedComplaint(null);
  };

  // --- 9. NEW HANDLERS for Filter Dialog ---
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

  // --- 10. NEW Reset Handler ---
  const handleResetFilters = () => {
    setSearchTerm('');
    setFilterPeriod('all');
    setFilterCategory('all');
    setFilterStatus('all');
    setSortModel([]); 
    
    // Reset temp filters and close dialog
    setTempFilterPeriod('all');
    setTempFilterCategory('all');
    setTempFilterStatus('all');
    setIsFilterOpen(false);
  };

  // DataGrid columns 
  const columns: GridColDef[] = isMobile ? [
    { 
      field: 'complaint_title', 
      headerName: 'Title', 
      flex: 2,
      minWidth: 100,
    },
    { 
      field: 'complaint_status', 
      headerName: 'Status', 
      flex: 1, 
      minWidth: 170, 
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
    {
      field: 'actions',
      headerName: 'Actions',
      flex: 1, 
      sortable: false,
      filterable: false,
      minWidth: 80, 
      renderCell: (params: GridRenderCellParams) => (
        <Button
          variant="contained"
          size="small"
          style={{ backgroundColor: '#FBDD50', minWidth: 'auto', padding: '6px 8px' }}
          onClick={() => handleOpenDialog(params.row as Complaint)}
          aria-label="view details"
        >
          <FaEdit size={16} color="#000000" />
        </Button>
      )
    }
  ] : [
    // --- DESKTOP COLUMNS ---
    { 
      field: 'complaint_title', 
      headerName: 'Title', 
      flex: 2,
      minWidth: 150,
    },
    { 
      field: 'complaint_category', 
      headerName: 'Category', 
      flex: 1,
      minWidth: 100,
    },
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
    { 
      field: 'created_at', 
      headerName: 'Submitted', 
      flex: 1, 
      minWidth: 150,
      renderCell: (params: GridRenderCellParams) => moment(params.row.created_at).format('YYYY-MM-DD HH:mm'),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      flex: 0.8,
      minWidth: 80,
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams) => (
        <Button
          variant="contained"
          size="small"
          style={{ backgroundColor: '#FBDD50', minWidth: 'auto', padding: '6px 8px' }}
          onClick={() => handleOpenDialog(params.row as Complaint)}
          aria-label="view details"
        >
          <FaEdit size={16} color="#000000" />
        </Button>
      )
    }
  ];

  // --- 11. NEW STYLE OBJECTS ---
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
                      style={{ cursor: 'pointer'}}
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
              <FaBell size={20} style={{ cursor: 'pointer', color: hoveredIcon === 'bell' ? '#ccc' : 'white' }} 
                
                onMouseEnter={() => setHoveredIcon('bell')}
                onMouseLeave={() => setHoveredIcon(null)}
                onClick={() => router.push('/notification')} />
              <FaUserCircle size={20} style={{ cursor: 'pointer', color: hoveredIcon === 'profile' ? '#ccc' : 'white' }} 
                onMouseEnter={() => setHoveredIcon('profile')}
                onMouseLeave={() => setHoveredIcon(null)}
                onClick={() => router.push('/profile')} />
          </div>
      </header>
  
  
      {/* Container for sidebar and content */}
        <div style={{ display: 'flex', minHeight: 'calc(100vh - 60px)', position: 'relative' }}>
          {/* Sidebar */}
          {(isSidebarOpen || !isMobile) && (
            <div
              style={{
                  position: isVerySmallScreen && isSidebarOpen ? 'fixed' : 'fixed', // keep fixed for small screens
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
              {/* Top menu items */}
              <div style={{ paddingBottom: '50px' }}> {/* Add bottom padding to avoid overlap with bottom menu */}
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                  <li
                      style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                      backgroundColor: pathname === '/dashboard'
                            ? '#491d74' // active page: purple background
                            : hoveredMenuItem === 'Dashboard'
                              ? '#e0e0e0' // hover: gray background
                              : 'transparent',   
                            color: pathname === '/dashboard' ? 'white' : 'black',                 
                            fontWeight: pathname === '/dashboard' ? 'bold' : 'normal',
                          }}
                      onMouseEnter={() => setHoveredMenuItem('Dashboard')}
                      onMouseLeave={() => setHoveredMenuItem(null)}
                      onClick={() => router.push('/dashboard')}
                  >
                      <FaTachometerAlt size={20} style={{ marginRight: '10px' }} /> Dashboard
                  </li>
                  <li
                      style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                      backgroundColor: pathname === '/create'
                            ? '#491d74' // active page: purple background
                            : hoveredMenuItem === 'Create Complaint'
                              ? '#e0e0e0' // hover: gray background
                              : 'transparent',   
                            color: pathname === '/create' ? 'white' : 'black',                 
                            fontWeight: pathname === '/create' ? 'bold' : 'normal',
                          }}
                      onMouseEnter={() => setHoveredMenuItem('Create Complaint')}
                      onMouseLeave={() => setHoveredMenuItem(null)}
                      onClick={() => router.push('/create')}
                  >
                      <FaPlus size={20} style={{ marginRight: '10px' }} /> Create Complaint
                  </li>
                  <li
                      style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                      backgroundColor: pathname === '/track'
                            ? '#491d74' // active page: purple background
                            : hoveredMenuItem === 'Track Complaint'
                              ? '#e0e0e0' // hover: gray background
                              : 'transparent',   
                            color: pathname === '/track' ? 'white' : 'black',                 
                            fontWeight: pathname === '/track' ? 'bold' : 'normal',
                          }}
                      onMouseEnter={() => setHoveredMenuItem('Track Complaint')}
                      onMouseLeave={() => setHoveredMenuItem(null)}
                      onClick={() => router.push('/track')}
                  >
                      <FaClipboardList size={20} style={{ marginRight: '10px' }} /> Track Complaint
                  </li>
                  <li
                      style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                      backgroundColor: pathname === '/history'
                            ? '#491d74' // active page: purple background
                            : hoveredMenuItem === 'Complaint History'
                              ? '#e0e0e0' // hover: gray background
                              : 'transparent',   
                            color: pathname === '/history' ? 'white' : 'black',                 
                            fontWeight: pathname === '/history' ? 'bold' : 'normal',
                          }}
                      onMouseEnter={() => setHoveredMenuItem('Complaint History')}
                      onMouseLeave={() => setHoveredMenuItem(null)}
                      onClick={() => router.push('/history')}
                  >
                      <FaHistory size={20} style={{ marginRight: '10px' }} /> Complaint History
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
                      style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                      backgroundColor: pathname === '/settings'
                            ? '#491d74' // active page: purple background
                            : hoveredMenuItem === 'Setting'
                              ? '#e0e0e0' // hover: gray background
                              : 'transparent',   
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
                      style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center', color: 'red',
                      backgroundColor:
                              hoveredMenuItem === 'Logout'
                              ? '#e0e0e0' // hover: gray background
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
              marginTop: 60,
              transition: 'margin-left 0.3s ease',
              display: 'flex',
              flexDirection: 'column',
              height: 'calc(100vh - 60px)',
              boxSizing: 'border-box',
              flex: 1 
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
              mt: 0.75,
            }}
          >
            
            <h1 className="text-left text-xl font-bold">Track My Complaints</h1>
            
            {/* --- 13. NEW CONTROLS BOX --- */}
            <Box sx={{ 
              display: 'flex', 
              flexDirection: 'column',
              mt: 2.75, // Margin top to separate from title
              mb: 2, // Margin bottom
              gap: 2, 
            }}>

              {/* WIDE SCREEN CONTROLS */}
              {!isMobile && (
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
                </Box>
              )}

              {/* MOBILE CONTROLS (Single Row) */}
              {isMobile && (
                <Box sx={{ display: 'flex', gap: 2, width: '100%', alignItems: 'center' }}>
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
                </Box>
              )}
            </Box>
            
            {/* DataGrid Container (Flex Grow) */}
            <Box sx={{ flex: 1, width: '100%', minHeight: '300px' }}>
              <DataGrid
                key={isMobile ? 'mobile-grid' : 'desktop-grid'}
                rows={complaints} // <-- Now points to the FILTERED list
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
                    fontWeight: 'bold',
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
                    borderTop: '1px solid rgba(224, 224, 224, 1)',
                  },
                }}
              />
            </Box>
          </Box>
        </div>
      </div>

      {/* Details Dialog */}
      <Dialog 
        open={isDialogOpen} 
        onClose={handleCloseDialog} 
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ paddingBottom: 1, fontWeight: 'bold', borderBottom: `1px solid ${grey[300]}`}}>
          Complaint Details 
        </DialogTitle>

        {/* Applied 'style' to dialog */}
        <DialogContent style={{ padding: '25px' }}>
          {selectedComplaint && (
            <Box>

              {/* Title */}
              <Box sx={{ mb: 2 }}>
                <Typography variant="body1" sx={{ fontWeight: 'bold' }}>Title</Typography>
                <Box sx={{ border: '1px solid', borderColor: grey[300], borderRadius: 1, padding: '8px 12px', mt: 0.5, bgcolor: grey[50] }}>
                  <Typography variant="body2">
                    {selectedComplaint.complaint_title}
                  </Typography>
                </Box>
              </Box>

              {/* Category */}
              <Box sx={{ mb: 2 }}>
                <Typography variant="body1" sx={{ fontWeight: 'bold' }}>Category</Typography>
                <Box sx={{ border: '1px solid', borderColor: grey[300], borderRadius: 1, padding: '8px 12px', mt: 0.5, bgcolor: grey[50] }}>
                  <Typography variant="body2">
                    {selectedComplaint.complaint_category}
                  </Typography>
                </Box>
              </Box>

              {/* Location */}
              <Box sx={{ mb: 2 }}>
                <Typography variant="body1" sx={{ fontWeight: 'bold' }}>Location</Typography>
                <Box sx={{ border: '1px solid', borderColor: grey[300], borderRadius: 1, padding: '8px 12px', mt: 0.5, bgcolor: grey[50] }}>
                  <Typography variant="body2">
                    {selectedComplaint.complaint_location || 'N/A'}
                  </Typography>
                </Box>
              </Box>

              {/* Submitted */}
              <Box sx={{ mb: 2 }}>
                <Typography variant="body1" sx={{ fontWeight: 'bold' }}>Date Submitted</Typography>
                <Box sx={{ border: '1px solid', borderColor: grey[300], borderRadius: 1, padding: '8px 12px', mt: 0.5, bgcolor: grey[50] }}>
                  <Typography variant="body2">
                    {moment(selectedComplaint.created_at).format('LLL')}
                  </Typography>
                </Box>
              </Box>

              {/* Description */}
              <Box sx={{ mb: 2 }}> {/* Added margin bottom  */}
                <Typography variant="body1" sx={{ fontWeight: 'bold' }}>Description</Typography>
                <Box sx={{ border: '1px solid', borderColor: grey[300], borderRadius: 1, padding: '8px 12px', mt: 0.5, bgcolor: grey[50] }}>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                    {selectedComplaint.complaint_desc || 'No description provided.'}
                  </Typography>
                </Box>
              </Box>

              {/* Conditional Image Field */}
              {selectedComplaint.complaint_media_url && (
                <Box sx={{ mb: 0 }}> {/* No margin-bottom on the last item */}
                  <Typography variant="body1" sx={{ fontWeight: 'bold' }}>Attached Media</Typography>
                  <Box sx={{ 
                    border: '1px solid', 
                    borderColor: grey[300], 
                    borderRadius: 1, 
                    padding: '8px', // Padding around the image
                    mt: 0.5, 
                    bgcolor: grey[50] 
                  }}>
                    <img 
                      src={selectedComplaint.complaint_media_url} 
                      alt="Complaint Media" 
                      style={{ 
                        width: '100%', 
                        height: 'auto', 
                        display: 'block', // Good practice for images
                        borderRadius: '4px' // A slight radius for the image
                      }} 
                    />
                  </Box>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>

        {/* Applied 'style' to Close button */}
        <DialogActions>
          <Button 
            onClick={handleCloseDialog} 
            style={{ 
              backgroundColor: '#491d74', 
              color: 'white', 
              marginRight: '8px', 
              marginBottom: '8px' 
            }} 
            variant="contained"
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* --- 14. NEW FILTER DIALOG --- */}
      <Dialog open={isFilterOpen} onClose={handleCloseFilter} fullWidth maxWidth="xs">
        <DialogTitle sx={{ typography: 'h6' }}>Filters</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {/* Filter 1: Period */}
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
    </>
  );
};

export default TrackPage;