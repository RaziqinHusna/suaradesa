
"use client";
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { 
  FaHistory, FaClipboardList, FaEye, 
  FaSearch, FaUndo, FaFilter 
} from 'react-icons/fa';
import StudentLayout from '../../components/studentLayout'; 
import StatusChip from '@/components/statusButton';
import { 
  Box, 
  Button, 
  Dialog, 
  DialogContent, 
  DialogActions, 
  DialogTitle, 
  TextField,         
  InputAdornment,    
  MenuItem,          
  IconButton,        
  Stack,
  Typography,
  Tooltip              
} from '@mui/material';
import { grey } from '@mui/material/colors';
import { DataGrid, GridRenderCellParams, GridColDef, GridSortModel } from '@mui/x-data-grid';
import { supabase } from '../../lib/supabaseClient'; 
import moment from 'moment';

// Interface
interface Complaint {
  id: number;
  student: string;
  created_at: string;
  complaint_title: string;
  complaint_desc: string;
  complaint_category: string;
  complaint_status: string;
  complaint_location: string;
  complaint_is_private: boolean;
  complaint_media_url?: string;
  user_uuid?: string; // Added to match the user filter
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

const TrackPage: React.FC = () => {
  const router = useRouter();
    const [authLoading, setAuthLoading] = useState(true); // AUTHENTICATION STATE

  // --- Local Responsive State ---
  const [isMobile, setIsMobile] = useState(false); 
  const [isTablet, setIsTablet] = useState(false);
  const [showResetText, setShowResetText] = useState(true); 

  // --- STATE FOR DATA ---
  const [allComplaints, setAllComplaints] = useState<Complaint[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 5 });

  // --- STATE FOR FILTERS AND SEARCH ---
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPeriod, setFilterPeriod] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all'); 
  const [sortModel, setSortModel] = useState<GridSortModel>([]);

  // --- STATE FOR DIALOGS ---
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [tempFilterPeriod, setTempFilterPeriod] = useState('all');
  const [tempFilterCategory, setTempFilterCategory] = useState('all');
  const [tempFilterStatus, setTempFilterStatus] = useState('all');

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

  useEffect(() => {
          const checkUser = async () => {
              const { data: { session } } = await supabase.auth.getSession();
              if (!session) {
                  router.push("/"); 
              } else {
                  const role = session.user.user_metadata?.role || session.user.app_metadata?.role;
                  if (role === 'admin') {
                      router.push("/adminDashboard"); 
                  } else {
                      setAuthLoading(false);
                  }
              }
          };
          checkUser();
      }, [router]);

  // --- Local Resize Handler ---
  useEffect(() => {
    const handleResize = () => {
        const width = window.innerWidth;
        document.body.style.overflowX = 'hidden';

        if (width < 768) {
            setIsMobile(true);
            setIsTablet(false);
            setShowResetText(false);
        } 
        else if (width >= 768 && width < 1100) { 
            setIsMobile(false);
            setIsTablet(true);
            setShowResetText(false);
        } 
        else {
            setIsMobile(false);
            setIsTablet(false);
            if (width < 1450) {
              setShowResetText(false); 
            } else {
              setShowResetText(true);
            }
        }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      document.body.style.overflowX = 'auto';
    };
  }, []);

  // --- UPDATED Data Fetching Effect (Public and Private for Current User) ---
  useEffect(() => {
    async function fetchComplaints() {
      setLoading(true);
      
      // 1. Get the current logged-in user session
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        console.warn('No active session found');
        setLoading(false);
        return;
      }

      // 2. Query complaints where user_uuid matches current user
      // This retrieves all records (regardless of complaint_is_private value) for THIS user
      const { data, error } = await supabase
        .from('complaint_form')
        .select('*')
        .eq('user_uuid', session.user.id) 
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching complaints:', error);
      } else if (data) {
        setAllComplaints(data as Complaint[]);
      }
      setLoading(false);
    }

    fetchComplaints();
  }, []); 

  // --- Filtering Effect ---
  useEffect(() => {
    let filtered = [...allComplaints];
    const now = moment();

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
  }, [searchTerm, allComplaints, filterPeriod, filterCategory, filterStatus]);


  // --- HANDLERS ---
  const handleOpenDialog = (complaint: Complaint) => {
    setSelectedComplaint(complaint);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedComplaint(null);
  };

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

  const handleResetFilters = () => {
    setSearchTerm('');
    setFilterPeriod('all');
    setFilterCategory('all');
    setFilterStatus('all'); 
    setSortModel([]); 
    
    setTempFilterPeriod('all');
    setTempFilterCategory('all');
    setTempFilterStatus('all');
    setIsFilterOpen(false);
  };

  // --- COLUMNS DEFINITIONS ---
  let columns: GridColDef[] = [];

  const mobileColumns: GridColDef[] = [
    { 
      field: 'complaint_title', 
      headerName: 'Title', 
      flex: 2,
      minWidth: 100,
      headerClassName: 'bold-header' 
    },
    { 
      field: 'complaint_status', 
      headerName: 'Status', 
      flex: 1, 
      minWidth: 140,
      headerClassName: 'bold-header',
      renderCell: (params: GridRenderCellParams) => (
        <StatusChip status={params.value as string} />
      ),
    },
    {
      field: 'actions',
      headerName: 'Action', 
      flex: 1, 
      sortable: false,
      filterable: false,
      minWidth: 100, 
      headerClassName: 'bold-header',
      renderCell: (params: GridRenderCellParams) => (
        <Button
          size="small"
          sx={{
            minWidth: 'auto',
            padding: '6px 10px',
            textTransform: 'none',
            color: '#000000', 
            display: 'inline-flex',
            alignItems: 'center',
            gap: 1, 
            '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.05)' }
          }}
          onClick={() => handleOpenDialog(params.row as Complaint)}
        >
          <FaEye size={16} /> 
          <Typography variant="body2" sx={{ fontWeight: 400 }}>View</Typography>
        </Button>
      )
    }
  ];

  const tabletColumns: GridColDef[] = [
    { field: 'complaint_title', headerName: 'Title', flex: 1.5, minWidth: 140 },
    { field: 'complaint_category', headerName: 'Category', flex: 1, minWidth: 100 },
    { 
        field: 'complaint_status', 
        headerName: 'Status', 
        flex: 1, 
        minWidth: 140, 
        renderCell: (params: GridRenderCellParams) => <StatusChip status={params.value as string} /> 
    },
    {
      field: 'actions',
      headerName: 'Action', 
      flex: 0.8,
      minWidth: 90,
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams) => (
        <Button
          size="small"
          sx={{
            minWidth: 'auto',
            padding: '6px 10px',
            textTransform: 'none',
            color: '#000000', 
            display: 'inline-flex',
            alignItems: 'center',
            gap: 1, 
            '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.05)' }
          }}
          onClick={() => handleOpenDialog(params.row as Complaint)}
        >
          <FaEye size={16} /> 
          <Typography variant="body2" sx={{ fontWeight: 400 }}>View</Typography>
        </Button>
      )
    }
  ];

  const desktopColumns: GridColDef[] = [
    { field: 'complaint_title', headerName: 'Title', flex: 2, minWidth: 150 },
    { field: 'complaint_category', headerName: 'Category', flex: 1, minWidth: 100 },
    { field: 'complaint_status', headerName: 'Status', flex: 1, minWidth: 140, renderCell: (params: GridRenderCellParams) => <StatusChip status={params.value as string} /> },
    { field: 'created_at', headerName: 'Submitted', flex: 1, minWidth: 150, renderCell: (params: GridRenderCellParams) => moment(params.row.created_at).format('YYYY-MM-DD HH:mm') },
    {
      field: 'actions',
      headerName: 'Action', 
      flex: 0.8,
      minWidth: 100,
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams) => (
        <Button
          size="small"
          sx={{
            minWidth: 'auto',
            padding: '6px 10px',
            textTransform: 'none',
            color: '#000000', 
            display: 'inline-flex',
            alignItems: 'center',
            gap: 1, 
            '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.05)' }
          }}
          onClick={() => handleOpenDialog(params.row as Complaint)}
        >
          <FaEye size={16} /> 
          <Typography variant="body2" sx={{ fontWeight: 400 }}>View</Typography>
        </Button>
      )
    }
  ];

  if (isMobile) {
    columns = mobileColumns;
  } else if (isTablet) {
    columns = tabletColumns;
  } else {
    columns = desktopColumns;
  }

  // --- STYLES ---
  const filterInputSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '50px',
      '&:hover fieldset': { borderColor: 'black' },
      '&.Mui-focused fieldset': { borderColor: '#491d74' },
    },
    '& .MuiInputLabel-root.Mui-focused': { color: '#491d74' },
  };

  const purpleReadonlySx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '30px', 
      '&:hover fieldset': {
        borderColor: '#491d74 !important', 
      },
      '&.Mui-focused fieldset': {
        borderColor: '#491d74 !important', 
      },
    },
    '& .MuiInputLabel-root.Mui-focused': {
      color: '#491d74 !important',
    }
  };
  
  const filterMenuItemSx = {
    '&.Mui-selected': {
        backgroundColor: '#e0e0e0 !important', 
        '&:hover': { backgroundColor: '#d5d5d5 !important' }
    },
    '&:hover': { backgroundColor: '#f5f5f5' }
  };

  if (authLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        Verifying session...
      </div>
    );
  }

  return (
      <StudentLayout>
        <Box 
          sx={{ 
            display: 'flex', 
            flexDirection: 'column', 
            height: '100%', 
            width: '100%', 
            mt: 0.75,
            overflowX: 'hidden' 
          }}
        >
          
          <h1 className="text-left text-xl font-bold">Track My Complaints</h1>
          
          {/* --- CONTROLS BOX --- */}
          <Box 
            key={isMobile ? 'mobile-controls' : 'desktop-controls'} 
            sx={{ display: 'flex', flexDirection: 'column', mt: 2.75, mb: 2, gap: 2, width: '100%' }}
          >

            {/* DESKTOP CONTROLS (> 1100px) */}
            {!isMobile && !isTablet && (
              <Box 
                sx={{ 
                  display: 'flex', 
                  gap: 1.5, 
                  alignItems: 'center', 
                  flexWrap: 'nowrap', 
                  width: '100%',
                }}
              >
                <TextField
                  variant="outlined"
                  size="small"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start"><FaSearch size={16} color="grey" /></InputAdornment>
                    ),
                  }}
                  sx={{ ...filterInputSx, flex: 1, minWidth: '150px' }} 
                />
                
                <TextField
                  select size="small" label="Period" value={filterPeriod}
                  onChange={(e) => setFilterPeriod(e.target.value)}
                  sx={{ ...filterInputSx, width: '160px', flexShrink: 0 }} 
                >
                  {periodOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>{option.label}</MenuItem>
                  ))}
                </TextField>

                <TextField
                  select size="small" label="Category" value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  sx={{ ...filterInputSx, width: '160px', flexShrink: 0 }} 
                >
                  {categoryOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>{option.label}</MenuItem>
                  ))}
                </TextField>

                <TextField
                  select size="small" label="Status" value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  sx={{ ...filterInputSx, width: '160px', flexShrink: 0 }} 
                >
                  {statusOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>{option.label}</MenuItem>
                  ))}
                </TextField>

                {showResetText ? (
                  <Button
                    variant="contained" 
                    size="small" 
                    onClick={handleResetFilters} 
                    startIcon={<FaUndo />}
                    sx={{
                      borderRadius: '50px', height: '40px', backgroundColor: '#491d74', fontSize: '16px',
                      color: '#FFFFFF', textTransform: 'none', whiteSpace: 'nowrap', flexShrink: 0, minWidth: 'auto', px: 2,
                      '&:hover': { backgroundColor: '#371554' }
                    }}
                  >
                    Reset Filter
                  </Button>
                ) : (
                  <Tooltip title="Reset Filter">
                    <IconButton
                      onClick={handleResetFilters}
                      sx={{
                        borderRadius: '50%', height: 40, width: 40, flexShrink: 0, backgroundColor: '#491d74', color: '#FFFFFF', 
                        '&:hover': { backgroundColor: '#371554' }
                      }}
                    >
                      <FaUndo size={16} />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
            )}

            {/* MOBILE & TABLET CONTROLS (< 1100px) */}
            {(isMobile || isTablet) && (
              <Box 
                sx={{ 
                  display: 'flex', gap: 1.5, width: '100%', alignItems: 'center', flexWrap: 'nowrap'
                }}
              >
                <TextField
                  variant="outlined"
                  size="small"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start"><FaSearch size={16} color="grey" /></InputAdornment>
                    ),
                  }}
                  sx={{ ...filterInputSx, flexGrow: 1 }} 
                />
                <IconButton
                  onClick={handleOpenFilter}
                  sx={{
                    border: '1px solid rgba(0, 0, 0, 0.23)', borderRadius: '50%', height: 40, width: 40, flexShrink: 0, color: 'text.secondary'
                  }}
                >
                  <FaFilter size={18} />
                </IconButton>
                
                <Tooltip title="Reset Filter">
                  <IconButton
                    onClick={handleResetFilters}
                    sx={{
                      borderRadius: '50%', height: 40, width: 40, flexShrink: 0, backgroundColor: '#491d74', color: '#FFFFFF', 
                      '&:hover': { backgroundColor: '#371554' }
                    }}
                  >
                    <FaUndo size={16} />
                  </IconButton>
                </Tooltip>

              </Box>
            )}
          </Box>
          
          {/* DataGrid Container */}
          <Box sx={{ flex: 1, width: '100%', minHeight: '300px' }}>
            <DataGrid
              key={isMobile ? 'mobile-grid' : 'desktop-grid'} 
              rows={complaints}
              columns={columns}
              getRowId={(row) => row.complaint_id}
              paginationModel={paginationModel}
              onPaginationModelChange={setPaginationModel}
              loading={loading}
              disableRowSelectionOnClick
              disableColumnResize 
              getRowHeight={() => 'auto'} 
              sortModel={sortModel}
              onSortModelChange={(newModel) => setSortModel(newModel)}
              sx={{
                border: 'none', borderRadius: 0, backgroundColor: 'var(--color-white)', 
                '& .MuiDataGrid-columnHeaders': { backgroundColor: 'var(--color-white)', borderBottom: '1px solid rgba(224, 224, 224, 1)' },
                '& .MuiDataGrid-columnHeaderTitle': { fontWeight: 'bold' },
                '& .MuiDataGrid-cell': { display: 'flex', alignItems: 'center', py: 1, whiteSpace: 'normal !important', wordWrap: 'break-word !important', borderRight: 'none' },
                '& .MuiDataGrid-columnHeader': { borderRight: 'none' },
                '& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within, & .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within': { outline: 'none !important' },
                '& .MuiDataGrid-footerContainer': { backgroundColor: 'var(--color-white)', borderTop: '1px solid rgba(224, 224, 224, 1)', color: 'var(--color-black)' },
                '& .MuiDataGrid-row': { backgroundColor: 'var(--color-white)', '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.05) !important' } }
              }}
            />
          </Box>
        </Box>

        {/* --- DETAILS DIALOG --- */}
        <Dialog 
          open={isDialogOpen} 
          onClose={handleCloseDialog} 
          fullWidth 
          maxWidth="sm"
        >
          <DialogContent sx={{ padding: '25px' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography style={{fontSize: '18px'}} fontWeight="bold">
                Complaint Details
              </Typography>
              {selectedComplaint && (
                <StatusChip status={selectedComplaint.complaint_status} />
              )}
            </Box>

            <TextField
              label="Complaint Title"
              fullWidth
              margin="normal"
              size="small"
              value={selectedComplaint?.complaint_title || ''}
              InputProps={{ readOnly: true }}
              sx={purpleReadonlySx} 
            />

            <TextField
              label="Category"
              fullWidth
              margin="normal"
              size="small"
              value={selectedComplaint?.complaint_category || ''}
              InputProps={{ readOnly: true }}
              sx={purpleReadonlySx} 
            />

             <TextField
              label="Location"
              fullWidth
              margin="normal"
              size="small"
              value={selectedComplaint?.complaint_location || 'N/A'}
              InputProps={{ readOnly: true }}
              sx={purpleReadonlySx} 
            />

            <TextField
              label="Date Submitted"
              fullWidth
              margin="normal"
              size="small"
              value={selectedComplaint ? moment(selectedComplaint.created_at).format('LLL') : ''}
              InputProps={{ readOnly: true }}
              sx={purpleReadonlySx} 
            />

            <TextField
              label="Description"
              fullWidth
              margin="normal"
              size="small"
              multiline
              rows={4}
              value={selectedComplaint?.complaint_desc || 'No description provided.'}
              InputProps={{ readOnly: true }}
              sx={purpleReadonlySx} 
            />

            {selectedComplaint?.complaint_media_url && (
                <Box sx={{ mt: 1 }}>
                    <Typography variant="caption" display="block" gutterBottom>Attached Media</Typography>
                    <img
                        src={selectedComplaint.complaint_media_url}
                        alt="Complaint Media"
                        style={{ 
                            maxWidth: '100%', 
                            maxHeight: '300px', 
                            borderRadius: '8px', 
                            cursor: 'pointer'
                        }}
                    />
                </Box>
            )}

          </DialogContent>
          <DialogActions>
            <Button
              onClick={handleCloseDialog}
              sx={{ 
                backgroundColor: '#491d74', 
                color: 'white', 
                marginRight: '8px', 
                marginBottom: '8px',
                borderRadius: '50px', 
                paddingLeft: '20px',
                paddingRight: '20px',
                textTransform: 'none',
                '&:hover': {
                  backgroundColor: '#371554' 
                }
              }}
              variant="contained"
            >
              Close
            </Button>
          </DialogActions>
        </Dialog>

        {/* --- FILTER DIALOG --- */}
        <Dialog open={isFilterOpen} onClose={handleCloseFilter} fullWidth maxWidth="xs">
          <DialogTitle sx={{ typography: 'h6' }}>Filters</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <TextField select label="Period" size="small" value={tempFilterPeriod} onChange={(e) => setTempFilterPeriod(e.target.value)} sx={{ ...filterInputSx, width: '100%' }}>
                {periodOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>{option.label}</MenuItem>
                ))}
              </TextField>
              <TextField select label="Category" size="small" value={tempFilterCategory} onChange={(e) => setTempFilterCategory(e.target.value)} sx={{ ...filterInputSx, width: '100%' }}>
                {categoryOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>{option.label}</MenuItem>
                ))}
              </TextField>
              <TextField select label="Status" size="small" value={tempFilterStatus} onChange={(e) => setTempFilterStatus(e.target.value)} sx={{ ...filterInputSx, width: '100%' }}>
                {statusOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>{option.label}</MenuItem>
                ))}
              </TextField>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ justifyContent: 'flex-end', padding: '16px 24px' }}>
            <Box>
              <Button 
                onClick={handleCloseFilter} 
                sx={{ color: 'gray', marginRight: 1, borderRadius: '50px', textTransform: 'none' }}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleApplyFilter} 
                variant="contained" 
                sx={{ 
                  bgcolor: '#491d74', 
                  borderRadius: '50px', 
                  textTransform: 'none',
                  '&:hover': { backgroundColor: '#371554' }
                }}
              >
                Apply
              </Button>
            </Box>
          </DialogActions>
        </Dialog>
      </StudentLayout>
  );
};

export default TrackPage;


//-----------------------------------

// "use client";

// import React, { useEffect, useState } from 'react';
// import { 
//   FaHistory, FaClipboardList, FaEye, 
//   FaSearch, FaUndo, FaFilter, FaTimes 
// } from 'react-icons/fa';
// import StudentLayout from '../../components/studentLayout'; 
// import StatusChip from '@/components/statusButton';
// import { 
//   Box, 
//   Button, 
//   Dialog, 
//   DialogContent, 
//   DialogActions, 
//   DialogTitle, 
//   TextField,         
//   InputAdornment,    
//   MenuItem,          
//   IconButton,        
//   Stack,
//   Typography,
//   Tooltip,
//   CircularProgress
// } from '@mui/material';
// import { DataGrid, GridRenderCellParams, GridColDef, GridSortModel } from '@mui/x-data-grid';
// import { supabase } from '../../lib/supabaseClient'; 
// import moment from 'moment';

// // Interface
// interface Complaint {
//   id: number;
//   student: string;
//   created_at: string;
//   complaint_title: string;
//   complaint_desc: string;
//   complaint_category: string;
//   complaint_status: string;
//   complaint_location: string;
//   complaint_is_private: boolean;
//   complaint_media_url?: string;
//   user_uuid: string;
// }

// const periodOptions = [
//   { value: 'all', label: 'All Time' },
//   { value: '24hours', label: 'Recent 24 Hours' },
//   { value: 'thisWeek', label: 'This Week' },
//   { value: 'thisMonth', label: 'This Month' },
//   { value: 'thisYear', label: 'This Year' },
// ];

// const categoryOptions = [
//   { value: 'all', label: 'All Categories' },
//   { value: 'Plumbing', label: 'Plumbing' },
//   { value: 'Electrical', label: 'Electrical' },
//   { value: 'Furniture', label: 'Furniture' },
//   { value: 'Locksmith', label: 'Locksmith' },
//   { value: 'Network', label: 'Network' },
//   { value: 'Appliance', label: 'Appliance' },
//   { value: 'General', label: 'General' },
//   { value: 'Pest', label: 'Pest' },
// ];

// const statusOptions = [
//   { value: 'all', label: 'All Statuses' },
//   { value: 'Case Submitted', label: 'Case Submitted' },
//   { value: 'In Review', label: 'In Review' },
//   { value: 'Assigned Technician', label: 'Assigned Technician' },
//   { value: 'In Progress', label: 'In Progress' },
//   { value: 'Request to Close Case', label: 'Request to Close Case' },
//   { value: 'Closed Case', label: 'Closed Case' },
//   { value: 'Stuck', label: 'Stuck' },
// ];

// const TrackPage: React.FC = () => {
//   const [isMobile, setIsMobile] = useState(false); 
//   const [isTablet, setIsTablet] = useState(false);
//   const [showResetText, setShowResetText] = useState(true); 

//   const [allComplaints, setAllComplaints] = useState<Complaint[]>([]);
//   const [complaints, setComplaints] = useState<Complaint[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 5 });

//   const [searchTerm, setSearchTerm] = useState('');
//   const [filterPeriod, setFilterPeriod] = useState('all');
//   const [filterCategory, setFilterCategory] = useState('all');
//   const [filterStatus, setFilterStatus] = useState('all'); 
//   const [sortModel, setSortModel] = useState<GridSortModel>([]);

//   const [isFilterOpen, setIsFilterOpen] = useState(false);
//   const [tempFilterPeriod, setTempFilterPeriod] = useState('all');
//   const [tempFilterCategory, setTempFilterCategory] = useState('all');
//   const [tempFilterStatus, setTempFilterStatus] = useState('all');

//   const [isDialogOpen, setIsDialogOpen] = useState(false);
//   const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

//   useEffect(() => {
//     const handleResize = () => {
//         const width = window.innerWidth;
//         document.body.style.overflowX = 'hidden';
//         if (width < 768) { setIsMobile(true); setIsTablet(false); setShowResetText(false); } 
//         else if (width >= 768 && width < 1100) { setIsMobile(false); setIsTablet(true); setShowResetText(false); } 
//         else { setIsMobile(false); setIsTablet(false); setShowResetText(width >= 1450); }
//     };
//     handleResize();
//     window.addEventListener('resize', handleResize);
//     return () => window.removeEventListener('resize', handleResize);
//   }, []);

//   // --- FETCH USER-SPECIFIC DATA ---
//   useEffect(() => {
//     async function fetchUserComplaints() {
//       setLoading(true);
//       const { data: { session } } = await supabase.auth.getSession();
      
//       if (!session) {
//         setLoading(false);
//         return;
//       }

//       const { data, error } = await supabase
//         .from('complaint_form')
//         .select('*')
//         .eq('user_uuid', session.user.id) // Only fetch complaints for the logged-in user
//         .order('created_at', { ascending: false });

//       if (error) console.error('Error:', error);
//       else if (data) setAllComplaints(data as Complaint[]);
      
//       setLoading(false);
//     }
//     fetchUserComplaints();
//   }, []); 

//   // --- FILTERING LOGIC ---
//   useEffect(() => {
//     let filtered = [...allComplaints];
//     const now = moment();

//     if (searchTerm) {
//       const lowerCaseSearch = searchTerm.toLowerCase();
//       filtered = filtered.filter(c =>
//         c.complaint_title.toLowerCase().includes(lowerCaseSearch) ||
//         c.id.toString().includes(lowerCaseSearch) ||
//         c.complaint_category.toLowerCase().includes(lowerCaseSearch)
//       );
//     }

//     if (filterPeriod !== 'all') {
//       filtered = filtered.filter(c => {
//         const date = moment(c.created_at);
//         if (filterPeriod === '24hours') return date.isAfter(now.clone().subtract(24, 'hours'));
//         if (filterPeriod === 'thisWeek') return date.isSame(now, 'week');
//         if (filterPeriod === 'thisMonth') return date.isSame(now, 'month');
//         if (filterPeriod === 'thisYear') return date.isSame(now, 'year');
//         return true;
//       });
//     }

//     if (filterCategory !== 'all') filtered = filtered.filter(c => c.complaint_category === filterCategory);
//     if (filterStatus !== 'all') filtered = filtered.filter(c => c.complaint_status === filterStatus);

//     setComplaints(filtered);
//   }, [searchTerm, allComplaints, filterPeriod, filterCategory, filterStatus]);

//   const handleOpenDialog = (complaint: Complaint) => { setSelectedComplaint(complaint); setIsDialogOpen(true); };
//   const handleCloseDialog = () => { setIsDialogOpen(false); setSelectedComplaint(null); };
//   const handleOpenFilter = () => { setTempFilterPeriod(filterPeriod); setTempFilterCategory(filterCategory); setTempFilterStatus(filterStatus); setIsFilterOpen(true); };
//   const handleApplyFilter = () => { setFilterPeriod(tempFilterPeriod); setFilterCategory(tempFilterCategory); setFilterStatus(tempFilterStatus); setIsFilterOpen(false); };
//   const handleResetFilters = () => { setSearchTerm(''); setFilterPeriod('all'); setFilterCategory('all'); setFilterStatus('all'); setSortModel([]); setIsFilterOpen(false); };

//   // --- COLUMN DEFINITIONS ---
//   const actionColumn: GridColDef = {
//     field: 'actions', headerName: 'Action', flex: 0.8, minWidth: 100, sortable: false,
//     renderCell: (params: GridRenderCellParams) => (
//       <Button size="small" onClick={() => handleOpenDialog(params.row as Complaint)} sx={{ color: '#000', textTransform: 'none', display: 'flex', gap: 1 }}>
//         <FaEye size={16} /> <Typography variant="body2">View</Typography>
//       </Button>
//     )
//   };

//   const columns: GridColDef[] = isMobile ? [
//     { field: 'complaint_title', headerName: 'Title', flex: 2, minWidth: 100 },
//     { field: 'complaint_status', headerName: 'Status', flex: 1, minWidth: 140, renderCell: (p) => <StatusChip status={p.value} /> },
//     actionColumn
//   ] : [
//     { field: 'complaint_title', headerName: 'Title', flex: 2, minWidth: 150 },
//     { field: 'complaint_category', headerName: 'Category', flex: 1, minWidth: 100 },
//     { field: 'complaint_status', headerName: 'Status', flex: 1, minWidth: 140, renderCell: (p) => <StatusChip status={p.value} /> },
//     { field: 'created_at', headerName: 'Submitted', flex: 1, minWidth: 150, renderCell: (p) => moment(p.value).format('YYYY-MM-DD HH:mm') },
//     actionColumn
//   ];

//   const filterInputSx = {
//     '& .MuiOutlinedInput-root': { borderRadius: '50px', '&:hover fieldset': { borderColor: 'black' }, '&.Mui-focused fieldset': { borderColor: '#491d74' } }
//   };

//   const purpleReadonlySx = {
//     '& .MuiOutlinedInput-root': { borderRadius: '30px', '&:hover fieldset': { borderColor: '#491d74 !important' }, '&.Mui-focused fieldset': { borderColor: '#491d74 !important' } }
//   };

//   return (
//     <StudentLayout>
//       <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', mt: 0.75, overflowX: 'hidden' }}>
//         <h1 className="text-left text-xl font-bold">Track My Complaints</h1>
        
//         <Box sx={{ display: 'flex', mt: 2.75, mb: 2, gap: 2, width: '100%' }}>
//           <TextField
//             variant="outlined" size="small" placeholder="Search..."
//             value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
//             InputProps={{ startAdornment: <InputAdornment position="start"><FaSearch size={16} color="grey" /></InputAdornment> }}
//             sx={{ ...filterInputSx, flex: 1 }}
//           />
//           {!isMobile && !isTablet && (
//             <>
//               <TextField select size="small" label="Category" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} sx={{ ...filterInputSx, width: '160px' }}>
//                 {categoryOptions.map((opt) => <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>)}
//               </TextField>
//               <TextField select size="small" label="Status" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} sx={{ ...filterInputSx, width: '160px' }}>
//                 {statusOptions.map((opt) => <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>)}
//               </TextField>
//             </>
//           )}
//           {(isMobile || isTablet) && (
//             <IconButton onClick={handleOpenFilter} sx={{ border: '1px solid #ccc' }}><FaFilter size={18} /></IconButton>
//           )}
//           <Tooltip title="Reset Filter">
//             <IconButton onClick={handleResetFilters} sx={{ bgcolor: '#491d74', color: '#fff', '&:hover': { bgcolor: '#371554' } }}>
//               <FaUndo size={16} />
//             </IconButton>
//           </Tooltip>
//         </Box>

//         <Box sx={{ flex: 1, width: '100%', minHeight: '400px', bgcolor: 'white' }}>
//           <DataGrid
//             rows={complaints}
//             columns={columns}
//             loading={loading}
//             // --- UNIQUE KEY ERROR FIX ---
//             getRowId={(row) => row.id || `row-${Math.random()}`} 
//             paginationModel={paginationModel}
//             onPaginationModelChange={setPaginationModel}
//             pageSizeOptions={[5, 10, 25]}
//             disableRowSelectionOnClick
//             sx={{ border: 'none', '& .MuiDataGrid-columnHeaderTitle': { fontWeight: 'bold' } }}
//           />
//         </Box>
//       </Box>

//       {/* DETAILS DIALOG */}
//       <Dialog open={isDialogOpen} onClose={handleCloseDialog} fullWidth maxWidth="sm">
//         <DialogContent sx={{ p: 3 }}>
//           <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
//             <Typography variant="h6" fontWeight="bold">Complaint Details</Typography>
//             {selectedComplaint && <StatusChip status={selectedComplaint.complaint_status} />}
//           </Box>
//           <Stack spacing={2}>
//             <TextField label="Title" fullWidth size="small" value={selectedComplaint?.complaint_title || ''} InputProps={{ readOnly: true }} sx={purpleReadonlySx} />
//             <TextField label="Category" fullWidth size="small" value={selectedComplaint?.complaint_category || ''} InputProps={{ readOnly: true }} sx={purpleReadonlySx} />
//             <TextField label="Location" fullWidth size="small" value={selectedComplaint?.complaint_location || ''} InputProps={{ readOnly: true }} sx={purpleReadonlySx} />
//             <TextField label="Description" fullWidth multiline rows={3} value={selectedComplaint?.complaint_desc || ''} InputProps={{ readOnly: true }} sx={purpleReadonlySx} />
//             {selectedComplaint?.complaint_media_url && (
//               <Box>
//                 <Typography variant="caption">Media</Typography>
//                 <img src={selectedComplaint.complaint_media_url} style={{ width: '100%', borderRadius: '8px', marginTop: '8px' }} alt="Media" />
//               </Box>
//             )}
//           </Stack>
//         </DialogContent>
//         <DialogActions sx={{ p: 2 }}>
//           <Button onClick={handleCloseDialog} variant="contained" sx={{ bgcolor: '#491d74', borderRadius: '50px', textTransform: 'none', px: 4 }}>Close</Button>
//         </DialogActions>
//       </Dialog>

//       {/* MOBILE FILTER DIALOG */}
//       <Dialog open={isFilterOpen} onClose={() => setIsFilterOpen(false)} fullWidth maxWidth="xs">
//         <DialogTitle>Filters</DialogTitle>
//         <DialogContent>
//           <Stack spacing={2} sx={{ mt: 1 }}>
//             <TextField select label="Category" fullWidth size="small" value={tempFilterCategory} onChange={(e) => setTempFilterCategory(e.target.value)}>
//                 {categoryOptions.map(opt => <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>)}
//             </TextField>
//             <TextField select label="Status" fullWidth size="small" value={tempFilterStatus} onChange={(e) => setTempFilterStatus(e.target.value)}>
//                 {statusOptions.map(opt => <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>)}
//             </TextField>
//           </Stack>
//         </DialogContent>
//         <DialogActions>
//             <Button onClick={handleApplyFilter} variant="contained" sx={{ bgcolor: '#491d74' }}>Apply</Button>
//         </DialogActions>
//       </Dialog>
//     </StudentLayout>
//   );
// };

// export default TrackPage;

//------------------------------------------------------

// ORIGINAL CODE

// "use client";

// import React, { useEffect, useState } from 'react';
// import { useRouter } from "next/navigation";
// import { 
//   FaHistory, FaClipboardList, FaEye, 
//   FaSearch, FaUndo, FaFilter 
// } from 'react-icons/fa';
// import StudentLayout from '../../components/studentLayout'; 
// import StatusChip from '@/components/statusButton';
// import { 
//   Box, 
//   Button, 
//   Dialog, 
//   DialogContent, 
//   DialogActions, 
//   DialogTitle, 
//   TextField,         
//   InputAdornment,    
//   MenuItem,          
//   IconButton,        
//   Stack,
//   Typography,
//   Tooltip              
// } from '@mui/material';
// import { grey } from '@mui/material/colors';
// import { DataGrid, GridRenderCellParams, GridColDef, GridSortModel } from '@mui/x-data-grid';
// import { supabase } from '../../lib/supabaseClient'; 
// import moment from 'moment';

// // Interface
// interface Complaint {
//   id: number;
//   student: string;
//   created_at: string;
//   complaint_title: string;
//   complaint_desc: string;
//   complaint_category: string;
//   complaint_status: string;
//   complaint_location: string;
//   complaint_is_private: boolean;
//   complaint_media_url?: string;
// }

// // --- FILTER OPTIONS ---
// const periodOptions = [
//   { value: 'all', label: 'All Time' },
//   { value: '24hours', label: 'Recent 24 Hours' },
//   { value: 'thisWeek', label: 'This Week' },
//   { value: 'thisMonth', label: 'This Month' },
//   { value: 'thisYear', label: 'This Year' },
// ];

// const categoryOptions = [
//   { value: 'all', label: 'All Categories' },
//   { value: 'Plumbing', label: 'Plumbing' },
//   { value: 'Electrical', label: 'Electrical' },
//   { value: 'Furniture', label: 'Furniture' },
//   { value: 'Locksmith', label: 'Locksmith' },
//   { value: 'Network', label: 'Network' },
//   { value: 'Appliance', label: 'Appliance' },
//   { value: 'General', label: 'General' },
//   { value: 'Pest', label: 'Pest' },
// ];

// const statusOptions = [
//   { value: 'all', label: 'All Statuses' },
//   { value: 'Case Submitted', label: 'Case Submitted' },
//   { value: 'In Review', label: 'In Review' },
//   { value: 'Assigned Technician', label: 'Assigned Technician' },
//   { value: 'In Progress', label: 'In Progress' },
//   { value: 'Request to Close Case', label: 'Request to Close Case' },
//   { value: 'Closed Case', label: 'Closed Case' },
//   { value: 'Stuck', label: 'Stuck' },
// ];

// const TrackPage: React.FC = () => {
//   const router = useRouter(); // Ensure this is initialized
//   const [authLoading, setAuthLoading] = useState(true); // New state to handle auth check flash

//   // --- Local Responsive State ---
//   const [isMobile, setIsMobile] = useState(false); 
//   const [isTablet, setIsTablet] = useState(false);
//   const [showResetText, setShowResetText] = useState(true); 

//   // --- STATE FOR DATA ---
//   const [allComplaints, setAllComplaints] = useState<Complaint[]>([]);
//   const [complaints, setComplaints] = useState<Complaint[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 5 });
  
//   // --- STATE FOR FILTERS AND SEARCH ---
//   const [searchTerm, setSearchTerm] = useState('');
//   const [filterPeriod, setFilterPeriod] = useState('all');
//   const [filterCategory, setFilterCategory] = useState('all');
//   const [filterStatus, setFilterStatus] = useState('all'); 
//   const [sortModel, setSortModel] = useState<GridSortModel>([]);

//   // --- STATE FOR DIALOGS ---
//   const [isFilterOpen, setIsFilterOpen] = useState(false);
//   const [tempFilterPeriod, setTempFilterPeriod] = useState('all');
//   const [tempFilterCategory, setTempFilterCategory] = useState('all');
//   const [tempFilterStatus, setTempFilterStatus] = useState('all');

//   const [isDialogOpen, setIsDialogOpen] = useState(false);
//   const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

//   // --- LOGIC: SESSION CHECK (MATCHED FROM CREATEPAGE) ---
//   useEffect(() => {
//     const checkSession = async () => {
//       const { data: { session } } = await supabase.auth.getSession();
//       if (!session) {
//         router.push('/'); // Redirect to login (root) page if no session
//       } else {
//         setAuthLoading(false); // Session exists, stop loading
//       }
//     };
//     checkSession();
//   }, [router]);

//   // --- 2. PROTECT RENDER ---
//   // if (authLoading) {
//   //   return (
//   //     <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
//   //       <Typography>Loading...</Typography>
//   //     </Box>
//   //   );
//   // }
  
//   // --- Local Resize Handler ---
//   useEffect(() => {
//     const handleResize = () => {
//         const width = window.innerWidth;
        
//         // 1. Safety: Prevent horizontal scroll on body
//         document.body.style.overflowX = 'hidden';

//         // 2. Define Responsive Logic
//         if (width < 768) {
//             setIsMobile(true);
//             setIsTablet(false);
//             setShowResetText(false);
//         } 
//         // Tablet Range (Condensed view with Filter Icon)
//         else if (width >= 768 && width < 1100) { 
//             setIsMobile(false);
//             setIsTablet(true);
//             setShowResetText(false);
//         } 
//         // Desktop Range
//         else {
//             setIsMobile(false);
//             setIsTablet(false);
            
//             // 3. Responsive Reset Button Logic
//             if (width < 1450) {
//               setShowResetText(false); 
//             } else {
//               setShowResetText(true);
//             }
//         }
//     };

//     handleResize();
//     window.addEventListener('resize', handleResize);
//     return () => {
//       window.removeEventListener('resize', handleResize);
//       document.body.style.overflowX = 'auto';
//     };
//   }, []);

//   // --- Data Fetching Effect ---
//   useEffect(() => {
//     // Only fetch if authenticated
//     if (authLoading) return;

//     async function fetchComplaints() {
//       setLoading(true);
//       const { data, error } = await supabase
//         .from('complaint_form')
//         .select('*')
//         .order('created_at', { ascending: false });

//       if (error) {
//         console.error('Error fetching complaints:', error);
//       } else if (data) {
//         setAllComplaints(data as Complaint[]);
//       }
//       setLoading(false);
//     }
//     fetchComplaints();
//   }, [authLoading]);

//   // --- Filtering Effect ---
//   useEffect(() => {
//     let filtered = [...allComplaints];
//     const now = moment();

//     if (searchTerm) {
//       const lowerCaseSearch = searchTerm.toLowerCase();
//       filtered = filtered.filter(complaint =>
//         complaint.complaint_title.toLowerCase().includes(lowerCaseSearch) ||
//         complaint.id.toString().includes(lowerCaseSearch) ||
//         complaint.complaint_category.toLowerCase().includes(lowerCaseSearch)
//       );
//     }

//     if (filterPeriod !== 'all') {
//       filtered = filtered.filter(complaint => {
//         const complaintDate = moment(complaint.created_at);
//         switch (filterPeriod) {
//           case '24hours':
//             return complaintDate.isAfter(now.clone().subtract(24, 'hours'));
//           case 'thisWeek':
//             return complaintDate.isSame(now, 'week');
//           case 'thisMonth':
//             return complaintDate.isSame(now, 'month');
//           case 'thisYear':
//             return complaintDate.isSame(now, 'year');
//           default:
//             return true;
//         }
//       });
//     }

//     if (filterCategory !== 'all') {
//       filtered = filtered.filter(complaint => 
//         complaint.complaint_category === filterCategory
//       );
//     }

//     if (filterStatus !== 'all') { 
//       filtered = filtered.filter(complaint =>
//         complaint.complaint_status === filterStatus
//       );
//     }

//     setComplaints(filtered);
//   }, [searchTerm, allComplaints, filterPeriod, filterCategory, filterStatus]);


//   // --- HANDLERS ---
//   const handleOpenDialog = (complaint: Complaint) => {
//     setSelectedComplaint(complaint);
//     setIsDialogOpen(true);
//   };

//   const handleCloseDialog = () => {
//     setIsDialogOpen(false);
//     setSelectedComplaint(null);
//   };

//   const handleOpenFilter = () => {
//     setTempFilterPeriod(filterPeriod);
//     setTempFilterCategory(filterCategory);
//     setTempFilterStatus(filterStatus);
//     setIsFilterOpen(true);
//   };

//   const handleCloseFilter = () => {
//     setIsFilterOpen(false);
//   };

//   const handleApplyFilter = () => {
//     setFilterPeriod(tempFilterPeriod);
//     setFilterCategory(tempFilterCategory);
//     setFilterStatus(tempFilterStatus);
//     handleCloseFilter();
//   };

//   const handleResetFilters = () => {
//     setSearchTerm('');
//     setFilterPeriod('all');
//     setFilterCategory('all');
//     setFilterStatus('all'); 
//     setSortModel([]); 
    
//     setTempFilterPeriod('all');
//     setTempFilterCategory('all');
//     setTempFilterStatus('all');
//     setIsFilterOpen(false);
//   };

//   // --- COLUMNS DEFINITIONS ---
//   let columns: GridColDef[] = [];

//   // 1. Mobile Columns (< 768px)
//   const mobileColumns: GridColDef[] = [
//     { 
//       field: 'complaint_title', 
//       headerName: 'Title', 
//       flex: 2,
//       minWidth: 100,
//       headerClassName: 'bold-header' 
//     },
//     { 
//       field: 'complaint_status', 
//       headerName: 'Status', 
//       flex: 1, 
//       minWidth: 140,
//       headerClassName: 'bold-header',
//       renderCell: (params: GridRenderCellParams) => (
//         <StatusChip status={params.value as string} />
//       ),
//     },
//     {
//       field: 'actions',
//       headerName: 'Action', 
//       flex: 1, 
//       sortable: false,
//       filterable: false,
//       minWidth: 100, 
//       headerClassName: 'bold-header',
//       renderCell: (params: GridRenderCellParams) => (
//         <Button
//           size="small"
//           sx={{
//             minWidth: 'auto',
//             padding: '6px 10px',
//             textTransform: 'none',
//             color: '#000000', 
//             display: 'inline-flex',
//             alignItems: 'center',
//             gap: 1, 
//             '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.05)' }
//           }}
//           onClick={() => handleOpenDialog(params.row as Complaint)}
//         >
//           <FaEye size={16} /> 
//           <Typography variant="body2" sx={{ fontWeight: 400 }}>View</Typography>
//         </Button>
//       )
//     }
//   ];

//   // 2. Tablet Columns (768px - 1100px)
//   const tabletColumns: GridColDef[] = [
//     { field: 'complaint_title', headerName: 'Title', flex: 1.5, minWidth: 140 },
//     { field: 'complaint_category', headerName: 'Category', flex: 1, minWidth: 100 },
//     { 
//         field: 'complaint_status', 
//         headerName: 'Status', 
//         flex: 1, 
//         minWidth: 140, 
//         renderCell: (params: GridRenderCellParams) => <StatusChip status={params.value as string} /> 
//     },
//     {
//       field: 'actions',
//       headerName: 'Action', 
//       flex: 0.8,
//       minWidth: 90,
//       sortable: false,
//       filterable: false,
//       renderCell: (params: GridRenderCellParams) => (
//         <Button
//           size="small"
//           sx={{
//             minWidth: 'auto',
//             padding: '6px 10px',
//             textTransform: 'none',
//             color: '#000000', 
//             display: 'inline-flex',
//             alignItems: 'center',
//             gap: 1, 
//             '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.05)' }
//           }}
//           onClick={() => handleOpenDialog(params.row as Complaint)}
//         >
//           <FaEye size={16} /> 
//           <Typography variant="body2" sx={{ fontWeight: 400 }}>View</Typography>
//         </Button>
//       )
//     }
//   ];

//   // 3. Desktop Columns (> 1100px)
//   const desktopColumns: GridColDef[] = [
//     { field: 'complaint_title', headerName: 'Title', flex: 2, minWidth: 150 },
//     { field: 'complaint_category', headerName: 'Category', flex: 1, minWidth: 100 },
//     { field: 'complaint_status', headerName: 'Status', flex: 1, minWidth: 140, renderCell: (params: GridRenderCellParams) => <StatusChip status={params.value as string} /> },
//     { field: 'created_at', headerName: 'Submitted', flex: 1, minWidth: 150, renderCell: (params: GridRenderCellParams) => moment(params.row.created_at).format('YYYY-MM-DD HH:mm') },
//     {
//       field: 'actions',
//       headerName: 'Action', 
//       flex: 0.8,
//       minWidth: 100,
//       sortable: false,
//       filterable: false,
//       renderCell: (params: GridRenderCellParams) => (
//         <Button
//           size="small"
//           sx={{
//             minWidth: 'auto',
//             padding: '6px 10px',
//             textTransform: 'none',
//             color: '#000000', 
//             display: 'inline-flex',
//             alignItems: 'center',
//             gap: 1, 
//             '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.05)' }
//           }}
//           onClick={() => handleOpenDialog(params.row as Complaint)}
//         >
//           <FaEye size={16} /> 
//           <Typography variant="body2" sx={{ fontWeight: 400 }}>View</Typography>
//         </Button>
//       )
//     }
//   ];

//   if (isMobile) {
//     columns = mobileColumns;
//   } else if (isTablet) {
//     columns = tabletColumns;
//   } else {
//     columns = desktopColumns;
//   }

//   // --- STYLES ---
//   // UPDATED: Hover color is now black
//   const filterInputSx = {
//     '& .MuiOutlinedInput-root': {
//       borderRadius: '50px',
//       '&:hover fieldset': { borderColor: 'black' }, // Changed to Black
//       '&.Mui-focused fieldset': { borderColor: '#491d74' },
//     },
//     '& .MuiInputLabel-root.Mui-focused': { color: '#491d74' },
//   };

//   const purpleReadonlySx = {
//     '& .MuiOutlinedInput-root': {
//       borderRadius: '30px', 
//       '&:hover fieldset': {
//         borderColor: '#491d74 !important', 
//       },
//       '&.Mui-focused fieldset': {
//         borderColor: '#491d74 !important', 
//       },
//     },
//     '& .MuiInputLabel-root.Mui-focused': {
//       color: '#491d74 !important',
//     }
//   };
  
//   const filterMenuItemSx = {
//     '&.Mui-selected': {
//         backgroundColor: '#e0e0e0 !important', 
//         '&:hover': { backgroundColor: '#d5d5d5 !important' }
//     },
//     '&:hover': { backgroundColor: '#f5f5f5' }
//   };

//   // --- PREVENT PAGE FLASH (MATCHED FROM CREATEPAGE) ---
//   if (authLoading) {
//     return (
//       <div style={{ display: 'flex', height: '100vh', width: '100vw', justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
//         <p style={{ color: '#491d74', fontWeight: 'bold' }}>Verifying Session...</p>
//       </div>
//     );
//   }

//   return (
//       <StudentLayout>
//         <Box 
//           sx={{ 
//             display: 'flex', 
//             flexDirection: 'column', 
//             height: '100%', 
//             width: '100%', 
//             mt: 0.75,
//             overflowX: 'hidden' 
//           }}
//         >
          
//           <h1 className="text-left text-xl font-bold">Track My Complaints</h1>
          
//           {/* --- CONTROLS BOX --- */}
//           <Box 
//             key={isMobile ? 'mobile-controls' : 'desktop-controls'} 
//             sx={{ display: 'flex', flexDirection: 'column', mt: 2.75, mb: 2, gap: 2, width: '100%' }}
//           >

//             {/* DESKTOP CONTROLS (> 1100px) */}
//             {!isMobile && !isTablet && (
//               <Box 
//                 sx={{ 
//                   display: 'flex', 
//                   gap: 1.5, 
//                   alignItems: 'center', 
//                   flexWrap: 'nowrap', 
//                   width: '100%',
//                 }}
//               >
//                 <TextField
//                   variant="outlined"
//                   size="small"
//                   placeholder="Search..."
//                   value={searchTerm}
//                   onChange={(e) => setSearchTerm(e.target.value)}
//                   InputProps={{
//                     startAdornment: (
//                       <InputAdornment position="start"><FaSearch size={16} color="grey" /></InputAdornment>
//                     ),
//                   }}
//                   sx={{ ...filterInputSx, flex: 1, minWidth: '150px' }} 
//                 />
                
//                 <TextField
//                   select size="small" label="Period" value={filterPeriod}
//                   onChange={(e) => setFilterPeriod(e.target.value)}
//                   sx={{ ...filterInputSx, width: '160px', flexShrink: 0 }} 
//                 >
//                   {periodOptions.map((option) => (
//                     <MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>{option.label}</MenuItem>
//                   ))}
//                 </TextField>

//                 <TextField
//                   select size="small" label="Category" value={filterCategory}
//                   onChange={(e) => setFilterCategory(e.target.value)}
//                   sx={{ ...filterInputSx, width: '160px', flexShrink: 0 }} 
//                 >
//                   {categoryOptions.map((option) => (
//                     <MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>{option.label}</MenuItem>
//                   ))}
//                 </TextField>

//                 <TextField
//                   select size="small" label="Status" value={filterStatus}
//                   onChange={(e) => setFilterStatus(e.target.value)}
//                   sx={{ ...filterInputSx, width: '160px', flexShrink: 0 }} 
//                 >
//                   {statusOptions.map((option) => (
//                     <MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>{option.label}</MenuItem>
//                   ))}
//                 </TextField>

//                 {/* Responsive Reset Button */}
//                 {showResetText ? (
//                   // Full Text Button (Large Screens)
//                   <Button
//                     variant="contained" 
//                     size="small" 
//                     onClick={handleResetFilters} 
//                     startIcon={<FaUndo />}
//                     sx={{
//                       borderRadius: '50px', height: '40px', backgroundColor: '#491d74', fontSize: '16px',
//                       color: '#FFFFFF', textTransform: 'none', whiteSpace: 'nowrap', flexShrink: 0, minWidth: 'auto', px: 2,
//                       '&:hover': { backgroundColor: '#371554' }
//                     }}
//                   >
//                     Reset Filter
//                   </Button>
//                 ) : (
//                   // Icon Only Button (Smaller Desktop Screens)
//                   <Tooltip title="Reset Filter">
//                     <IconButton
//                       onClick={handleResetFilters}
//                       sx={{
//                         borderRadius: '50%', height: 40, width: 40, flexShrink: 0, backgroundColor: '#491d74', color: '#FFFFFF', 
//                         '&:hover': { backgroundColor: '#371554' }
//                       }}
//                     >
//                       <FaUndo size={16} />
//                     </IconButton>
//                   </Tooltip>
//                 )}
//               </Box>
//             )}

//             {/* MOBILE & TABLET CONTROLS (< 1100px) */}
//             {(isMobile || isTablet) && (
//               <Box 
//                 sx={{ 
//                   display: 'flex', gap: 1.5, width: '100%', alignItems: 'center', flexWrap: 'nowrap'
//                 }}
//               >
//                 <TextField
//                   variant="outlined"
//                   size="small"
//                   placeholder="Search..."
//                   value={searchTerm}
//                   onChange={(e) => setSearchTerm(e.target.value)}
//                   InputProps={{
//                     startAdornment: (
//                       <InputAdornment position="start"><FaSearch size={16} color="grey" /></InputAdornment>
//                     ),
//                   }}
//                   sx={{ ...filterInputSx, flexGrow: 1 }} 
//                 />
//                 <IconButton
//                   onClick={handleOpenFilter}
//                   sx={{
//                     border: '1px solid rgba(0, 0, 0, 0.23)', borderRadius: '50%', height: 40, width: 40, flexShrink: 0, color: 'text.secondary'
//                   }}
//                 >
//                   <FaFilter size={18} />
//                 </IconButton>
                
//                 <Tooltip title="Reset Filter">
//                   <IconButton
//                     onClick={handleResetFilters}
//                     sx={{
//                       borderRadius: '50%', height: 40, width: 40, flexShrink: 0, backgroundColor: '#491d74', color: '#FFFFFF', 
//                       '&:hover': { backgroundColor: '#371554' }
//                     }}
//                   >
//                     <FaUndo size={16} />
//                   </IconButton>
//                 </Tooltip>

//               </Box>
//             )}
//           </Box>
          
//           {/* DataGrid Container */}
//           <Box sx={{ flex: 1, width: '100%', minHeight: '300px' }}>
//             <DataGrid
//               key={isMobile ? 'mobile-grid' : 'desktop-grid'} 
//               rows={complaints}
//               columns={columns}
//               getRowId={(row) => row.complaint_id}
//               paginationModel={paginationModel}
//               onPaginationModelChange={setPaginationModel}
//               loading={loading}
//               disableRowSelectionOnClick
//               disableColumnResize 
//               getRowHeight={() => 'auto'} 
//               sortModel={sortModel}
//               onSortModelChange={(newModel) => setSortModel(newModel)}
//               sx={{
//                 border: 'none', borderRadius: 0, backgroundColor: 'var(--color-white)', 
//                 '& .MuiDataGrid-columnHeaders': { backgroundColor: 'var(--color-white)', borderBottom: '1px solid rgba(224, 224, 224, 1)' },
//                 '& .MuiDataGrid-columnHeaderTitle': { fontWeight: 'bold' },
//                 '& .MuiDataGrid-cell': { display: 'flex', alignItems: 'center', py: 1, whiteSpace: 'normal !important', wordWrap: 'break-word !important', borderRight: 'none' },
//                 '& .MuiDataGrid-columnHeader': { borderRight: 'none' },
//                 '& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within, & .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within': { outline: 'none !important' },
//                 '& .MuiDataGrid-footerContainer': { backgroundColor: 'var(--color-white)', borderTop: '1px solid rgba(224, 224, 224, 1)', color: 'var(--color-black)' },
//                 '& .MuiDataGrid-row': { backgroundColor: 'var(--color-white)', '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.05) !important' } }
//               }}
//             />
//           </Box>
//         </Box>

//         {/* --- DETAILS DIALOG --- */}
//         <Dialog 
//           open={isDialogOpen} 
//           onClose={handleCloseDialog} 
//           fullWidth 
//           maxWidth="sm"
//         >
//           <DialogContent sx={{ padding: '25px' }}>
//             {/* Header with Title and Status Button */}
//             <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
//               <Typography style={{fontSize: '18px'}} fontWeight="bold">
//                 Complaint Details
//               </Typography>
//               {/* STATUS BUTTON (CHIP) ON THE RIGHT */}
//               {selectedComplaint && (
//                 <StatusChip status={selectedComplaint.complaint_status} />
//               )}
//             </Box>

//             {/* Title - Added size="small" */}
//             <TextField
//               label="Complaint Title"
//               fullWidth
//               margin="normal"
//               size="small"
//               value={selectedComplaint?.complaint_title || ''}
//               InputProps={{ readOnly: true }}
//               sx={purpleReadonlySx} 
//             />

//             {/* Category - Added size="small" */}
//             <TextField
//               label="Category"
//               fullWidth
//               margin="normal"
//               size="small"
//               value={selectedComplaint?.complaint_category || ''}
//               InputProps={{ readOnly: true }}
//               sx={purpleReadonlySx} 
//             />

//             {/* Location - Added size="small" */}
//              <TextField
//               label="Location"
//               fullWidth
//               margin="normal"
//               size="small"
//               value={selectedComplaint?.complaint_location || 'N/A'}
//               InputProps={{ readOnly: true }}
//               sx={purpleReadonlySx} 
//             />

//             {/* Date Submitted - Added size="small" */}
//             <TextField
//               label="Date Submitted"
//               fullWidth
//               margin="normal"
//               size="small"
//               value={selectedComplaint ? moment(selectedComplaint.created_at).format('LLL') : ''}
//               InputProps={{ readOnly: true }}
//               sx={purpleReadonlySx} 
//             />

//             {/* Description - Added size="small" */}
//             <TextField
//               label="Description"
//               fullWidth
//               margin="normal"
//               size="small"
//               multiline
//               rows={4}
//               value={selectedComplaint?.complaint_desc || 'No description provided.'}
//               InputProps={{ readOnly: true }}
//               sx={purpleReadonlySx} 
//             />

//             {/* Image Preview - Modified to remove border */}
//             {selectedComplaint?.complaint_media_url && (
//                 <Box sx={{ mt: 1 }}>
//                     <Typography variant="caption" display="block" gutterBottom>Attached Media</Typography>
//                     <img
//                         src={selectedComplaint.complaint_media_url}
//                         alt="Complaint Media"
//                         style={{ 
//                             maxWidth: '100%', 
//                             maxHeight: '300px', 
//                             borderRadius: '8px', 
//                             // Border removed per user request
//                             cursor: 'pointer'
//                         }}
//                     />
//                 </Box>
//             )}

//           </DialogContent>
//           <DialogActions>
//             {/* Close Button - Rounded/Circular + Title Case */}
//             <Button
//               onClick={handleCloseDialog}
//               sx={{ 
//                 backgroundColor: '#491d74', 
//                 color: 'white', 
//                 marginRight: '8px', 
//                 marginBottom: '8px',
//                 borderRadius: '50px', 
//                 paddingLeft: '20px',
//                 paddingRight: '20px',
//                 textTransform: 'none',
//                 // Hover state is now supported inside sx
//                 '&:hover': {
//                   backgroundColor: '#371554' 
//                 }
//               }}
//               variant="contained"
//             >
//               Close
//             </Button>
//           </DialogActions>
//         </Dialog>

//         {/* --- FILTER DIALOG --- */}
//         <Dialog open={isFilterOpen} onClose={handleCloseFilter} fullWidth maxWidth="xs">
//           <DialogTitle sx={{ typography: 'h6' }}>Filters</DialogTitle>
//           <DialogContent>
//             <Stack spacing={2} sx={{ pt: 1 }}>
//               <TextField select label="Period" size="small" value={tempFilterPeriod} onChange={(e) => setTempFilterPeriod(e.target.value)} sx={{ ...filterInputSx, width: '100%' }}>
//                 {periodOptions.map((option) => (
//                   <MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>{option.label}</MenuItem>
//                 ))}
//               </TextField>
//               <TextField select label="Category" size="small" value={tempFilterCategory} onChange={(e) => setTempFilterCategory(e.target.value)} sx={{ ...filterInputSx, width: '100%' }}>
//                 {categoryOptions.map((option) => (
//                   <MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>{option.label}</MenuItem>
//                 ))}
//               </TextField>
//               <TextField select label="Status" size="small" value={tempFilterStatus} onChange={(e) => setTempFilterStatus(e.target.value)} sx={{ ...filterInputSx, width: '100%' }}>
//                 {statusOptions.map((option) => (
//                   <MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>{option.label}</MenuItem>
//                 ))}
//               </TextField>
//             </Stack>
//           </DialogContent>
//           <DialogActions sx={{ justifyContent: 'flex-end', padding: '16px 24px' }}>
//             <Box>
//               <Button 
//                 onClick={handleCloseFilter} 
//                 sx={{ color: 'gray', marginRight: 1, borderRadius: '50px', textTransform: 'none' }}
//               >
//                 Cancel
//               </Button>
//               <Button 
//                 onClick={handleApplyFilter} 
//                 variant="contained" 
//                 sx={{ 
//                   bgcolor: '#491d74', 
//                   borderRadius: '50px', 
//                   textTransform: 'none',
//                   '&:hover': { backgroundColor: '#371554' }
//                 }}
//               >
//                 Apply
//               </Button>
//             </Box>
//           </DialogActions>
//         </Dialog>
//       </StudentLayout>
//   );
// };

// export default TrackPage;