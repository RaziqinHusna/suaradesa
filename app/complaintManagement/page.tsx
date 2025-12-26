"use client";

import { useRouter, useSearchParams } from 'next/navigation';
import React, { useState, useEffect, useCallback } from 'react'; 
import { FaEdit, FaSearch, FaUndo, FaFilter } from 'react-icons/fa';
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
  MenuItem, 
  Stack,
  IconButton,
  CircularProgress,
  Paper,
  Typography,
  Tooltip,
  Divider
} from '@mui/material'; 
import { styled } from '@mui/material/styles'; 
import { DataGrid, GridRenderCellParams, GridColDef, GridSortModel } from '@mui/x-data-grid';
import { supabase } from '../../lib/supabaseClient';
import moment from 'moment';
import AdminLayout from '@/components/adminLayout';
import StatusChip from '@/components/statusButton'; 
import { grey } from '@mui/material/colors'; 

// --- CSS COLOR VARIABLES ---
const VAR_PURPLE = '#491d74'; 
const VAR_YELLOW = '#FBDD50'; 
const VAR_WHITE = 'white';
const VAR_BLACK = 'black'; 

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
  complaint_id: number;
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
  { value: '24hours', label: '24 Hours' },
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
  const [authLoading, setAuthLoading] = useState(true);

  const searchParams = useSearchParams();
  
  // --- STATE FOR RESPONSIVENESS ---
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [showResetText, setShowResetText] = useState(true); 
  
  const [filterStatus, setFilterStatus] = useState('all');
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
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [studentInfo, setStudentInfo] = useState<Student | null>(null);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [isImageZoomed, setIsImageZoomed] = useState(false);
  
  // State for admin controls
  const [selectedTech, setSelectedTech] = useState<string>(''); 
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [stuckReason, setStuckReason] = useState<string>('');
  const [isUpdating, setIsUpdating] = useState(false); 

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

  useEffect(() => {
      if (!authLoading) {
        fetchComplaints();
        const handleResize = () => {
          setIsMobile(window.innerWidth < 768);
        };
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
      }
    }, [authLoading, fetchComplaints]);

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

    setSelectedStatus(complaint.complaint_status);
    setSelectedTech(complaint.technician_id || '');
    setStuckReason(complaint.complaint_reason_stuck || '');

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

    if (searchParams.get('search')) {
      const params = new URLSearchParams(searchParams.toString());
      params.delete('search');
      router.replace(`/complaintManagement?${params.toString()}`);
    }
  };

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
      .eq('complaint_id', selectedComplaint.complaint_id);

    if (error) {
      console.error('Error updating complaint:', error);
    } else {
      if (searchParams.get('search')) {
        const params = new URLSearchParams(searchParams.toString());
        params.delete('search');
        router.replace(`/complaintManagement?${params.toString()}`);
      }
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
        const isValid = statusOptions.some(opt => opt.value === statusParam);
        if (isValid) {
            setFilterStatus(statusParam);
        }
    }
    const searchId = searchParams.get('search');
      if (searchId && !loading && allComplaints.length > 0 && !isDialogOpen) {
        setSearchTerm(searchId);
        const targetComplaint = allComplaints.find(c => c.complaint_id === Number(searchId));
        if (targetComplaint) {
            handleOpenDialog(targetComplaint);
        }
    }
  }, [searchParams, loading, allComplaints]);

  // --- STYLES ---

  // 1. Circular + Purple (For Filter Toolbar inputs only)
  const purpleInputSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '35px', 
      '&.Mui-focused fieldset': {
        borderColor: `${VAR_PURPLE} !important`, 
      },
    },
    '& .MuiInputLabel-root.Mui-focused': {
      color: `${VAR_PURPLE} !important`, 
    }
  };

  // 2. Dialog Inputs (Purple Focus + 50px Radius)
  const dialogInputSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '30px', 
      '&:hover fieldset': {
        borderColor: `${VAR_PURPLE} !important`, // Purple on hover
      },
      '&.Mui-focused fieldset': {
        borderColor: `${VAR_PURPLE} !important`, // Purple on focus
      },
    },
    '& .MuiInputLabel-root.Mui-focused': {
      color: `${VAR_PURPLE} !important`, // Purple label
    }
  };

  // 3. Menu Items (Gray Selected)
  const grayMenuItemSx = {
    '&.Mui-selected': {
      backgroundColor: 'rgba(0, 0, 0, 0.08) !important', 
      color: 'black',
      '&:hover': {
        backgroundColor: 'rgba(0, 0, 0, 0.12) !important', 
      },
    },
  };

  // --- RESIZE LOGIC ---
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      
      // Safety: Prevent horizontal scroll on body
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
          // Responsive Reset Button Logic for Desktop
          if (width < 1450) {
            setShowResetText(false); 
          } else {
            setShowResetText(true);
          }
      }
    };

    fetchComplaints();
    fetchTechnicians(); 
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      document.body.style.overflowX = 'auto';
    };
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
        complaint.complaint_id.toString().includes(lowerCaseSearch) ||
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


  // --- COLUMNS DEFINITION ---
  let columns: GridColDef[] = [];

  // 1. MOBILE COLUMNS (<768px)
  const mobileColumns: GridColDef[] = [
    { 
      field: 'complaint_id', 
      headerName: 'ID', 
      flex: 0.5, 
      minWidth: 50,
      headerClassName: 'bold-header'
    },
    { 
      field: 'complaint_title', 
      headerName: 'Title', 
      flex: 2, 
      minWidth: 100,
      headerClassName: 'bold-header'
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
            color: 'text.secondary',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 1,
            '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.05)' }
          }}
          onClick={() => handleOpenDialog(params.row as Complaint)}
        >
          <FaEdit size={16} color="#000000" />
          <Typography variant="body2" sx={{ color: 'black', fontWeight: 400 }}>Edit</Typography>
        </Button>
      )
    }
  ];

  // 2. TABLET COLUMNS (768px - 1100px)
  const tabletColumns: GridColDef[] = [
    { field: 'complaint_id', headerName: 'ID', flex: 0.5, minWidth: 50 },
    { field: 'complaint_title', headerName: 'Title', flex: 2, minWidth: 140 },
    { field: 'complaint_category', headerName: 'Category', flex: 1, minWidth: 100 },
    { 
      field: 'complaint_status', 
      headerName: 'Status', 
      flex: 1, 
      minWidth: 130, 
      renderCell: (params: GridRenderCellParams) => (
        <StatusChip status={params.value as string} /> 
      ),
    },
    {
      field: 'actions',
      headerName: 'Action',
      flex: 0.8,
      minWidth: 110, 
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams) => (
        <Button
          size="small"
          sx={{
            minWidth: 'auto',
            padding: '6px 10px',
            textTransform: 'none',
            color: 'text.secondary',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 1,
            '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.05)' }
          }}
          onClick={() => handleOpenDialog(params.row as Complaint)}
        >
          <FaEdit size={16} color="#000000" />
          <Typography variant="body2" sx={{ color: 'black', fontWeight: 400, whiteSpace: 'nowrap' }}>Edit</Typography>
        </Button>
      )
    }
  ];

  // 3. DESKTOP COLUMNS (>1100px)
  const desktopColumns: GridColDef[] = [
    { field: 'complaint_id', headerName: 'ID', flex: 0.5, minWidth: 80 },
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
      renderCell: (params: GridRenderCellParams) => (
        <StatusChip status={params.value as string} /> 
      ),
    },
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
            color: 'text.secondary',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 1,
            '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.05)' }
          }}
          onClick={() => handleOpenDialog(params.row as Complaint)}
        >
          <FaEdit size={16} color="#000000" />
          <Typography variant="body2" sx={{ color: 'black', fontWeight: 400 }}>Edit</Typography>
        </Button>
      )
    }
  ];

  // ASSIGN COLUMNS BASED ON STATE
  if (isMobile) {
    columns = mobileColumns;
  } else if (isTablet) {
    columns = tabletColumns;
  } else {
    columns = desktopColumns;
  }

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
          <Box
            sx={{
              display: 'flex', 
              flexDirection: 'column', 
              height: '100%', 
              width: '100%',
              maxWidth: '100%',
              mt: 0.75, 
              overflowX: 'hidden' 
            }}
          >
            {/* Header/Toggle Row */}
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              mb: 0, 
              flexWrap: 'wrap', 
            }}>
              <h1 className="text-left my-0 text-xl font-bold">Complaints</h1>
              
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
                      backgroundColor: VAR_YELLOW, 
                      color: `${VAR_BLACK} !important`, 
                      borderColor: `${VAR_YELLOW} !important`, 
                      borderLeft: `1px solid ${VAR_YELLOW} !important`, 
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
                      backgroundColor: VAR_YELLOW, 
                      color: VAR_BLACK, 
                      borderColor: VAR_YELLOW, 
                      borderLeft: `1px solid ${VAR_YELLOW}`,
                      zIndex: 1,
                    } 
                  }}
                >
                  Private
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>

            {/* CONTROLS BOX */}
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
                  {/* Search Bar - Flex 1 to take available space */}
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
                        ...purpleInputSx, 
                        flex: 1,
                        minWidth: '150px', 
                      }} 
                    />

                  {/* Filters - Fixed Width */}
                  <TextField
                    select
                    size="small"
                    label="Period" 
                    value={filterPeriod}
                    onChange={(e) => setFilterPeriod(e.target.value)}
                    sx={{ 
                      ...purpleInputSx, 
                      width: '160px', 
                      flexShrink: 0      
                    }} 
                  >
                    {periodOptions.map((option) => (
                      <MenuItem 
                          key={option.value} 
                          value={option.value} 
                          sx={{ 
                              ...grayMenuItemSx,
                          }}
                      >
                        {option.label}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    select
                    size="small"
                    label="Category" 
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    sx={{ 
                      ...purpleInputSx, 
                      width: '160px', 
                      flexShrink: 0      
                    }} 
                  >
                    {categoryOptions.map((option) => (
                      <MenuItem 
                          key={option.value} 
                          value={option.value} 
                          sx={{
                            ...grayMenuItemSx,
                          }}
                      >
                        {option.label}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    select
                    size="small"
                    label="Status" 
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    sx={{ 
                      ...purpleInputSx, 
                      width: '160px', 
                      flexShrink: 0      
                    }} 
                  >
                    {statusOptions.map((option) => (
                      <MenuItem 
                          key={option.value} 
                          value={option.value} 
                          sx={{
                            ...grayMenuItemSx,
                          }}
                      >
                        {option.label}
                      </MenuItem>
                    ))}
                  </TextField>

                  {/* Responsive Reset Button */}
                  {showResetText ? (
                    // Text Button (Large Screens)
                    <Button
                      variant="contained" 
                      size="small"
                      onClick={handleResetFilters}
                      startIcon={<FaUndo />}
                      sx={{
                        borderRadius: '50px', 
                        height: '40px', 
                        backgroundColor: VAR_PURPLE, 
                        color: VAR_WHITE, 
                        fontSize: '16px',
                        textTransform: 'none', 
                        whiteSpace: 'nowrap', 
                        flexShrink: 0, 
                        minWidth: 'auto', 
                        px: 2,
                        '&:hover': {
                          backgroundColor: '#371554' 
                        }
                      }}
                    >
                      Reset Filter
                    </Button>
                  ) : (
                    // Icon Button (Small Desktop)
                    <Tooltip title="Reset Filter">
                      <IconButton
                        onClick={handleResetFilters}
                        sx={{
                          borderRadius: '50%', 
                          height: 40,
                          width: 40,
                          flexShrink: 0, 
                          backgroundColor: VAR_PURPLE, 
                          color: VAR_WHITE, 
                          '&:hover': {
                            backgroundColor: '#371554' 
                          }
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
                        <InputAdornment position="start">
                          <FaSearch size={16} color="grey" />
                        </InputAdornment>
                      ),
                    }}
                    sx={{ 
                      ...purpleInputSx, 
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
                      flexShrink: 0,
                      color: 'text.secondary'
                    }}
                    aria-label="filter"
                  >
                    <FaFilter size={18} />
                  </IconButton>

                  <Tooltip title="Reset Filter">
                    <IconButton
                      onClick={handleResetFilters}
                      sx={{
                        borderRadius: '50%', 
                        height: 40,
                        width: 40,
                        flexShrink: 0, 
                        backgroundColor: VAR_PURPLE, 
                        color: VAR_WHITE, 
                        '&:hover': {
                          backgroundColor: '#371554' 
                        }
                      }}
                      aria-label="reset"
                    >
                      <FaUndo size={16} />
                    </IconButton>
                  </Tooltip>
                </Box>
              )}
            </Box>

            {/* DataGrid Container */}
            <Box 
              sx={{ 
                flex: 1, 
                width: '100%', 
                minHeight: '300px', 
                overflowX: 'hidden', 
                minWidth: 0, 
              }}
            >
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
                  border: 'none',
                  borderRadius: 0, 
                  backgroundColor: 'var(--color-white)', 
                  
                  // Force hide the internal horizontal scrollbar of DataGrid
                  '& .MuiDataGrid-virtualScroller': {
                    overflowX: 'hidden',
                  },
                  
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
                    color: 'var(--color-black)', 
                  },
                  '& .MuiDataGrid-row': {
                      backgroundColor: 'transparent',
                      '&:hover': {
                           backgroundColor: 'rgba(0, 0, 0, 0.05) !important', 
                      }
                  }
                }}
              />
            </Box>
          </Box>

      {/* --- COMPLAINT DETAILS DIALOG --- */}
      <Dialog 
        open={isDialogOpen} 
        onClose={handleCloseDialog} 
        fullWidth
        maxWidth="sm" 
        scroll="paper"
      >
        {/* Adjusted padding to '25px' to exactly match TrackPage */}
        <DialogContent sx={{ padding: '25px', bgcolor: 'white' }}> 
            
          {/* Header with Title and Status Button (Exact match of TrackPage structure) */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography style={{fontSize: '18px'}} fontWeight="bold">
                Complaint Details
              </Typography>
              {selectedComplaint && (
                <StatusChip status={selectedComplaint.complaint_status} />
              )}
          </Box>

          {detailsLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
              <CircularProgress />
            </Box>
          ) : (
            // REMOVED <Stack> and added margin="normal" to TextFields below to exactly match page.tsx spacing/positioning.
            <>
                {/* COMPLAINT INFO */}
                <TextField
                  label="Complaint Title"
                  fullWidth
                  margin="normal"
                  size="small"
                  value={selectedComplaint?.complaint_title || ''}
                  InputProps={{ readOnly: true }}
                  sx={dialogInputSx} 
                />

                <TextField
                    label="Category"
                    fullWidth
                    margin="normal"
                    size="small"
                    value={selectedComplaint?.complaint_category || ''}
                    InputProps={{ readOnly: true }}
                    sx={dialogInputSx} 
                />
                
                <TextField
                    label="Location"
                    fullWidth
                    margin="normal"
                    size="small"
                    value={selectedComplaint?.complaint_location || ''}
                    InputProps={{ readOnly: true }}
                    sx={dialogInputSx} 
                />

                <TextField
                    label="Date Submitted"
                    fullWidth
                    margin="normal"
                    size="small"
                    value={selectedComplaint ? moment(selectedComplaint.created_at).format('LLL') : ''}
                    InputProps={{ readOnly: true }}
                    sx={dialogInputSx} 
                />
                
                {/* FIX: Ensure the value is always defined (string) to prevent controlled/uncontrolled error */}
                <TextField
                    label={visibility === 'public' ? "Popularity" : "Priority"}
                    fullWidth
                    margin="normal"
                    size="small"
                    value={
                        selectedComplaint
                            ? (visibility === 'public' 
                                ? String(selectedComplaint.complaint_upvote ?? 0) // Ensures string value for popularity
                                : (selectedComplaint.complaint_priority || 'N/A') // Ensures string value for priority
                            )
                            : '' // Returns empty string when dialog is closed (selectedComplaint is null)
                    }
                    InputProps={{ readOnly: true }}
                    sx={dialogInputSx} 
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
                  sx={dialogInputSx} 
                />

                {selectedComplaint?.complaint_media_url && (
                    <Box sx={{ mt: 1 }}>
                        <Typography variant="caption" display="block" gutterBottom>Attached Media</Typography>
                        <img
                            src={selectedComplaint.complaint_media_url}
                            alt="Complaint Media"
                            onClick={() => setIsImageZoomed(true)}
                            style={{ 
                                maxWidth: '100%', 
                                maxHeight: '300px', 
                                borderRadius: '8px', 
                                border: '1px solid #e0e0e0',
                                cursor: 'pointer'
                            }}
                        />
                    </Box>
                )}

                <Divider sx={{ my: 2 }} />

                {/* ADMIN ACTIONS */}
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>Admin Actions</Typography>
                
                <TextField
                    select
                    fullWidth
                    margin="normal"
                    size="small"
                    label="Assign Technician"
                    value={selectedTech}
                    onChange={(e) => setSelectedTech(e.target.value)}
                    sx={dialogInputSx} 
                >
                    <MenuItem value="" sx={grayMenuItemSx}><em>None (Unassign)</em></MenuItem>
                    {technicians.map((tech) => (
                      <MenuItem key={tech.id} value={String(tech.id)} sx={grayMenuItemSx}>{tech.tech_name}</MenuItem>
                    ))}
                </TextField>

                <TextField
                    select
                    fullWidth
                    margin="normal"
                    size="small"
                    label="Update Status"
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    sx={dialogInputSx} 
                >
                    {dialogStatusOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value} sx={grayMenuItemSx}>{option.label}</MenuItem>
                    ))}
                </TextField>

                {selectedStatus === 'Stuck' && (
                  <TextField
                    fullWidth
                    margin="normal"
                    size="small"
                    label="Reason for 'Stuck' Status"
                    value={stuckReason}
                    onChange={(e) => setStuckReason(e.target.value)}
                    multiline
                    rows={2}
                    placeholder="Why is this case stuck?"
                    sx={dialogInputSx} 
                  />
                )}

                <Divider sx={{ my: 2 }} />

                {/* STUDENT INFO */}
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>Student Information</Typography>
                
                <TextField
                    label="Name"
                    fullWidth
                    margin="normal"
                    size="small"
                    value={studentInfo?.user_name || 'N/A'}
                    InputProps={{ readOnly: true }}
                    sx={dialogInputSx}
                />
                <TextField
                    label="Matric No"
                    fullWidth
                    margin="normal"
                    size="small"
                    value={studentInfo?.user_matric || 'N/A'}
                    InputProps={{ readOnly: true }}
                    sx={dialogInputSx}
                />
                <TextField
                    label="Email"
                    fullWidth
                    margin="normal"
                    size="small"
                    value={studentInfo?.user_email || 'N/A'}
                    InputProps={{ readOnly: true }}
                    sx={dialogInputSx}
                />

            </>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, bgcolor: 'white', borderTop: '1px solid #e0e0e0' }}>
          <Button 
            onClick={handleCloseDialog} 
            sx={{ 
                color: 'gray', 
                fontWeight: 'bold', 
                textTransform: 'none',
                borderRadius: '50px',
                paddingLeft: '24px',
                paddingRight: '24px'
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleUpdateComplaint} 
            sx={{ 
                backgroundColor: VAR_PURPLE, 
                color: VAR_WHITE, 
                paddingLeft: '32px', 
                paddingRight: '32px', 
                textTransform: 'none',
                borderRadius: '50px',
                '&:hover': {
                  backgroundColor: '#371554' 
                }
            }} 
            variant="contained"
            disabled={isUpdating}
            startIcon={isUpdating && <CircularProgress size={20} color="inherit" />}
          >
            {isUpdating ? 'Updating...' : 'Save'}
          </Button>
        </DialogActions>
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
              sx={{ ...purpleInputSx, width: '100%' }}
            >
              {periodOptions.map((option) => (
                <MenuItem 
                    key={option.value} 
                    value={option.value} 
                    sx={{
                        ...grayMenuItemSx,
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
              sx={{ ...purpleInputSx, width: '100%' }}
            >
              {categoryOptions.map((option) => (
                <MenuItem 
                    key={option.value} 
                    value={option.value} 
                    sx={{
                        ...grayMenuItemSx,
                    }}
                >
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
              sx={{ ...purpleInputSx, width: '100%' }}
            >
              {statusOptions.map((option) => (
                <MenuItem 
                    key={option.value} 
                    value={option.value} 
                    sx={{
                        ...grayMenuItemSx,
                    }}
                >
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        
        {/* Dialog Actions */}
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
                    bgcolor: VAR_PURPLE, 
                    borderRadius: '50px', 
                    textTransform: 'none',
                    color: VAR_WHITE,
                    '&:hover': {
                      backgroundColor: '#371554' 
                    }
                }}
                >
                Apply
                </Button>
            </Box>
        </DialogActions>
      </Dialog>

      <style jsx>{`
        @media (max-width: 768px) {
        }
      `}</style>
    </AdminLayout>
  );
};

export default ComplaintManagementPage;