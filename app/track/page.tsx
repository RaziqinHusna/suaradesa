"use client";

import React, { useEffect, useState } from 'react';
import { 
  FaPlus, FaHistory, FaClipboardList, FaEye, // FaEye for view icon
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
  Chip,
  Typography,
  TextField,         
  InputAdornment,    
  MenuItem,          
  IconButton,        
  Stack              
} from '@mui/material';
import { grey } from '@mui/material/colors';
import { DataGrid, GridRenderCellParams, GridColDef, GridSortModel } from '@mui/x-data-grid';
import { supabase } from '../../lib/supabaseClient'; 
import moment from 'moment';

// Interface based on your provided schema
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
}

// --- FILTER OPTIONS (UNCHANGED) ---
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
  // --- ADDED: Local Responsive State ---
  const [isMobile, setIsMobile] = useState(false); 
      
  // --- STATE FOR DATA ---
  const [allComplaints, setAllComplaints] = useState<Complaint[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 5 });

  // --- 4. STATE FOR FILTERS AND SEARCH ---
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPeriod, setFilterPeriod] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all'); // Synchronized with page.tsx
  const [sortModel, setSortModel] = useState<GridSortModel>([]);

  // --- 5. STATE FOR DIALOGS ---
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [tempFilterPeriod, setTempFilterPeriod] = useState('all');
  const [tempFilterCategory, setTempFilterCategory] = useState('all');
  const [tempFilterStatus, setTempFilterStatus] = useState('all');

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

  // --- ADDED: Local Resize Handler ---
  useEffect(() => {
    const handleResize = () => {
        if (window.innerWidth < 768) {
            setIsMobile(true);
        } else {
            setIsMobile(false);
        }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // --- Data Fetching Effect (UNCHANGED) ---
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
        setAllComplaints(data as Complaint[]);
      }
      setLoading(false);
    }

    fetchComplaints();
  }, []); 

  // --- Filtering Effect (UNCHANGED) ---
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
    if (filterStatus !== 'all') { // Uses filterStatus from state
      filtered = filtered.filter(complaint =>
        complaint.complaint_status === filterStatus
      );
    }

    setComplaints(filtered);
  }, [searchTerm, allComplaints, filterPeriod, filterCategory, filterStatus]);


  // --- HANDLERS for Dialogs ---
  const handleOpenDialog = (complaint: Complaint) => {
    setSelectedComplaint(complaint);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedComplaint(null);
  };

  // --- HANDLERS for Filter Dialog ---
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

  // --- Reset Handler ---
  const handleResetFilters = () => {
    setSearchTerm('');
    setFilterPeriod('all');
    setFilterCategory('all');
    setFilterStatus('all'); // Reset status
    setSortModel([]); 
    
    setTempFilterPeriod('all');
    setTempFilterCategory('all');
    setTempFilterStatus('all');
    setIsFilterOpen(false);
  };

  // --- DataGrid Columns (Re-implemented Responsive Logic) ---
  const columns: GridColDef[] = isMobile ? [
    // --- MOBILE COLUMNS (ICON + TEXT, TRANSPARENT STYLE) ---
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
        // Using StatusChip component logic directly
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
            '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.05)', 
            }
          }}
          onClick={() => handleOpenDialog(params.row as Complaint)}
          aria-label="View details"
        >
          <FaEye size={16} /> 
          <Typography variant="body2" sx={{ fontWeight: 400 }}>
              View
          </Typography>
        </Button>
      )
    }
  ] : [
    // --- DESKTOP COLUMNS (ICON + TEXT, TRANSPARENT STYLE) ---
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
      renderCell: (params: GridRenderCellParams) => (
        <StatusChip status={params.value as string} />
      ), 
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
            '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.05)',
            }
          }}
          onClick={() => handleOpenDialog(params.row as Complaint)}
          aria-label="View details"
        >
          <FaEye size={16} /> 
          <Typography variant="body2" sx={{ fontWeight: 400 }}>
              View
          </Typography>
        </Button>
      )
    }
  ];

  // --- STYLE OBJECTS (Synchronized from ComplaintManagementPage) ---
  const filterInputSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '50px'
    }
  };
  
  const filterMenuItemSx = {
    // Standard style
  };


  return (
      <StudentLayout>
        {/* Main Content Box (Flex Column) */}
        <Box
          sx={{
            display: 'flex', 
            flexDirection: 'column', 
            height: '100%', // Fills parent
            width: '100%',
            maxWidth: '100%',
            mt: 0.75, // Spacing consistency with TrackPage
          }}
        >
          
          <h1 className="text-left text-xl font-bold">Track My Complaints</h1>
          
          {/* --- CONTROLS BOX --- */}
          <Box 
            key={isMobile ? 'mobile-controls' : 'desktop-controls'} // Added key for stability
            sx={{ 
              display: 'flex', 
              flexDirection: 'column',
              mt: 2.75, // Margin top to separate from title
              mb: 2, // Margin bottom
              gap: 2, 
            }}
          >

            {/* WIDE SCREEN CONTROLS */}
            {!isMobile && (
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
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
                    minWidth: 300, 
                  }} 
                />
                
                {/* FILTERS with LABELS */}
                <TextField
                  select
                  size="small"
                  label="Period" // ADDED LABEL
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
                  label="Category" // ADDED LABEL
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
                  label="Status" // ADDED LABEL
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
                    fontSize: '16px',
                    color: '#FFFFFF', 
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
              key={isMobile ? 'mobile-grid' : 'desktop-grid'} // Added key for stability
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
                backgroundColor: 'var(--color-white)', 
                '& .MuiDataGrid-columnHeaders': {
                  backgroundColor: 'var(--color-white)', 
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
                  backgroundColor: 'var(--color-white)', 
                  borderTop: '1px solid rgba(224, 224, 224, 1)',
                  color: 'var(--color-black)', // Fixed pagination text color
                },
                '& .MuiDataGrid-row': {
                    backgroundColor: 'var(--color-white)',
                    '&:hover': {
                         backgroundColor: 'rgba(0, 0, 0, 0.05) !important', 
                    }
                }
              }}
            />
          </Box>
        </Box>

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
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body1" sx={{ fontWeight: 'bold' }}>Description</Typography>
                  <Box sx={{ border: '1px solid', borderColor: grey[300], borderRadius: 1, padding: '8px 12px', mt: 0.5, bgcolor: grey[50] }}>
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                      {selectedComplaint.complaint_desc || 'No description provided.'}
                    </Typography>
                  </Box>
                </Box>

                {/* Conditional Image Field */}
                {selectedComplaint?.complaint_media_url && (
                  <Box sx={{ mb: 0 }}>
                    <Typography variant="body1" sx={{ fontWeight: 'bold' }}>Attached Media</Typography>
                    <Box sx={{ 
                      border: '1px solid', 
                      borderColor: grey[300], 
                      borderRadius: 1, 
                      padding: '8px',
                      mt: 0.5, 
                      bgcolor: grey[50] 
                    }}>
                      <img 
                        src={selectedComplaint.complaint_media_url} 
                        alt="Complaint Media" 
                        style={{ 
                          width: '100%', 
                          height: 'auto', 
                          display: 'block',
                          borderRadius: '4px'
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

        {/* --- FILTER DIALOG --- */}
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
      </StudentLayout>
  );
};

export default TrackPage;