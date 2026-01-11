"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabaseClient'; // Ensure path is correct
import AdminLayout from '@/components/adminLayout'; // Ensure path is correct

// UI Components
import { 
  Box, IconButton, Stack, DialogTitle, Button, Dialog, 
  DialogContent, DialogActions, Typography, TextField, 
  MenuItem, CircularProgress, InputAdornment 
} from '@mui/material'; 
import { grey } from '@mui/material/colors'; 
import { DataGrid, GridRenderCellParams, GridColDef, GridSortModel } from '@mui/x-data-grid';

// Icons
import { FaEdit, FaSearch, FaUndo, FaFilter } from 'react-icons/fa';

// --- TYPES ---
interface Technicians {
  id: number;
  tech_image_url: string;
  staff_id: string;
  tech_name: string;
  specialization: string;
  tech_phone: string; 
  availability: boolean;
}

interface TechnicianFormState {
  tech_image_url: string;
  tech_name: string;
  staff_id: string;
  tech_phone: string;
  specialization: string;
}

// --- CONSTANTS & OPTIONS ---
const PURPLE = '#491d74';

const specializationOptions = [
  { value: 'all', label: 'All Specializations' },
  { value: 'General Maintenance', label: 'General Maintenance' },
  { value: 'Plumber', label: 'Plumber' },
  { value: 'Electrician', label: 'Electrician' },
  { value: 'Carpenter', label: 'Carpenter' },
  { value: 'Locksmith', label: 'Locksmith' },
  { value: 'IT/Network Technician', label: 'IT/Network Technician' },
  { value: 'Appliance Technician', label: 'Appliance Technician' },
  { value: 'Pest Control', label: 'Pest Control' },
];

const availabilityOptions = [
  { value: 'all', label: 'All Availability' },
  { value: 'Available', label: 'Available' },
  { value: 'Unavailable', label: 'Unavailable' },
];

// --- STYLES ---
const purpleInputSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '50px', 
    '&.Mui-focused fieldset': {
      borderColor: `${PURPLE} !important`, 
    },
  },
  '& .MuiInputLabel-root.Mui-focused': {
    color: `${PURPLE} !important`, 
  }
};

const customTextFieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '50px',
    '& fieldset': { borderColor: '#B0B0B0' },
    '&:hover fieldset': { borderColor: 'black' },
    '&.Mui-focused': {
      ...purpleInputSx['& .MuiOutlinedInput-root'],
    },
    transition: 'border-color 0.2s',
  },
  '& .MuiInputLabel-root.Mui-focused': {
    color: PURPLE,
  },
};

const filterMenuItemSx = {
  '&.Mui-selected': {
      backgroundColor: '#e0e0e0 !important', 
      '&:hover': { backgroundColor: '#d5d5d5 !important' }
  },
  '&:hover': { backgroundColor: '#f5f5f5' }
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const TechnicianManagementPage: React.FC = () => {
  const router = useRouter(); 
  
  // --- 1. STATE MANAGEMENT ---
  
  // Auth & UI Layout State
  const [authLoading, setAuthLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [gridKey, setGridKey] = useState(0); // Used to force re-render if needed

  // Data State
  const [allTechnicians, setAllTechnicians] = useState<Technicians[]>([]);
  const [technicians, setTechnicians] = useState<Technicians[]>([]); // Filtered list
  const [loading, setLoading] = useState(true);
  
  // Filtering & Sorting State
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSpecialization, setFilterSpecialization] = useState('all');
  const [filterAvailability, setFilterAvailability] = useState('all');
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 5 });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  
  // Interaction State (Hovering)
  const [hoveredRowId, setHoveredRowId] = useState<string | null>(null);
  
  // Dialog Visibility State
  const [isAvailabilityDialogOpen, setIsAvailabilityDialogOpen] = useState(false);
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
  const [isAddEditDialogOpen, setIsAddEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  // Temporary/Form State
  const [tempFilterSpecialization, setTempFilterSpecialization] = useState('all');
  const [tempFilterAvailability, setTempFilterAvailability] = useState('all');
  const [technicianToUpdate, setTechnicianToUpdate] = useState<Technicians | null>(null);
  const [newAvailability, setNewAvailability] = useState<boolean | null>(null);
  const [deleteStaffId, setDeleteStaffId] = useState<number | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [showDeleteButton, setShowDeleteButton] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [formData, setFormData] = useState<TechnicianFormState>({
    tech_image_url: '',
    tech_name: '',
    staff_id: '',
    tech_phone: '',
    specialization: 'Plumber',
  });

  // --- 2. EFFECTS ---

  // Security: Check Admin Role
  useEffect(() => {
    const checkAdminAccess = async () => {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !session) {
        router.push('/'); 
        return;
      }
      const userRole = session.user.user_metadata?.role || session.user.app_metadata?.role;
      if (userRole !== 'admin') {
        router.push('/dashboard'); 
        return;
      }
      setAuthLoading(false); 
    };
    checkAdminAccess();
  }, [router]);

  // Initial Fetch & Resize Listener
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width < 768);
    };

    fetchTechnicians();
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Realtime Subscription (Listen for DB updates)
  useEffect(() => {
    const subscription = supabase
      .channel('public:technician')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'technician' },
        (payload: { new: Technicians }) => {
          setAllTechnicians((prev) => {
            const index = prev.findIndex(t => t.staff_id === payload.new.staff_id);
            if (index !== -1) {
              const updated = [...prev];
              updated[index] = payload.new;
              return updated;
            }
            return [...prev, payload.new];
          });
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(subscription); };
  }, []);

  // Filtering Logic
  useEffect(() => {
    let filtered = [...allTechnicians];
    
    // Search
    if (searchTerm) {
      const lt = searchTerm.toLowerCase().trim();
      filtered = filtered.filter(tech =>
        tech.tech_name?.toLowerCase().includes(lt) ||
        tech.staff_id?.toString().toLowerCase().includes(lt) ||
        tech.specialization?.toLowerCase().includes(lt)
      );
    }
    // Filter: Specialization
    if (filterSpecialization !== 'all') {
      filtered = filtered.filter(tech => tech.specialization === filterSpecialization);
    }
    // Filter: Availability
    if (filterAvailability !== 'all') {
      filtered = filtered.filter(tech => 
        (tech.availability ? 'Available' : 'Unavailable') === filterAvailability
      );
    }
    setTechnicians(filtered);
  }, [searchTerm, allTechnicians, filterSpecialization, filterAvailability]);

  // Auto-hide alerts
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  useEffect(() => {
    if (errorMessage) {
      const timer = setTimeout(() => setErrorMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [errorMessage]);

  // --- 3. DATABASE HANDLERS ---

  const fetchTechnicians = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('technician')
      .select('id, tech_image_url, tech_name, staff_id, specialization, tech_phone, availability');
      
    if (error) console.error('Error fetching technicians:', error);
    else if (data) setAllTechnicians(data as Technicians[]);
    
    setLoading(false);
  };

  const handleSaveTechnician = async () => {
    let error;
    if (isEditMode) {
      const { error: updateError } = await supabase
        .from('technician')
        .update({
          tech_image_url: formData.tech_image_url,
          tech_name: formData.tech_name,
          tech_phone: formData.tech_phone,
          specialization: formData.specialization,
        })
        .eq('staff_id', formData.staff_id);
      error = updateError;
    } else {
      const { error: insertError } = await supabase
        .from('technician')
        .insert({
          tech_image_url: formData.tech_image_url,
          tech_name: formData.tech_name,
          staff_id: formData.staff_id,
          tech_phone: formData.tech_phone,
          specialization: formData.specialization,
          availability: true, 
        });
      error = insertError;
    }

    if (error) {
      setErrorMessage(isEditMode ? 'Error updating technician' : 'Error adding technician');
    } else {
      fetchTechnicians();
      setSuccessMessage(isEditMode ? 'Technician updated successfully' : 'Technician added successfully');
      setIsAddEditDialogOpen(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (deleteStaffId === null) return;

    // --- STEP 1: SAFETY CHECK ---
    const { count: activeTasks } = await supabase
      .from('complaint_form')
      .select('*', { count: 'exact', head: true })
      .eq('technician_id', deleteStaffId);

    if (activeTasks && activeTasks > 0) {
      setErrorMessage('Cannot delete: Technician has associated records/tasks.');
      setIsDeleteDialogOpen(false);
      return;
    }

    // --- STEP 2: DELETE WITH COUNT CHECK ---
    const { error, count } = await supabase
      .from('technician')
      .delete({ count: 'exact' }) 
      .eq('id', deleteStaffId);

    if (error) {
      console.error('Delete error:', error);
      setErrorMessage('Database Error: ' + error.message);
    } else if (count === 0) {
      // <--- THIS CATCHES YOUR ISSUE
      setErrorMessage('Error: Failed to delete technician. Please try again.');
    } else {
      // Actually deleted
      fetchTechnicians();
      setSuccessMessage('Technician deleted successfully');
    }
    
    setIsDeleteDialogOpen(false);
  };

  const handleToggleAvailability = async (tech: Technicians) => {
    // Check for active tasks
    const { count, error } = await supabase
      .from('complaint_form')
      .select('*', { count: 'exact', head: true }) 
      .eq('technician_id', tech.id) 
      .neq('complaint_status', 'Closed Case')
      .neq('complaint_status', 'Request to Close Case');

    if (error) {
      setErrorMessage('System Error: Unable to verify technician activity.');
      return;
    }

    if (count !== null && count > 0) {
      setErrorMessage('Action Denied: This technician is currently busy with a task.');
      return; 
    }

    setTechnicianToUpdate(tech);
    setNewAvailability(!tech.availability);
    setIsAvailabilityDialogOpen(true);
  };

  const handleConfirmAvailabilityChange = async () => {
    if (technicianToUpdate && newAvailability !== null) {
      setIsAvailabilityDialogOpen(false);
      const { error } = await supabase
        .from('technician')
        .update({ availability: newAvailability })
        .eq('staff_id', technicianToUpdate.staff_id);

      if (error) {
        setErrorMessage('Error changing technician availability');
      } else {
        setAllTechnicians(prev => prev.map(t => 
          t.staff_id === technicianToUpdate.staff_id ? { ...t, availability: newAvailability } : t
        ));
        setSuccessMessage(`Technician availability changed to ${newAvailability ? 'Available' : 'Unavailable'}`);
      }
    }
  };

  // --- 4. FORM & UI HANDLERS ---

  const handleResetFilters = () => {
    setSearchTerm('');
    setFilterAvailability('all');
    setSortModel([]);
    setFilterSpecialization('all');
    setTempFilterAvailability('all');
    setTempFilterSpecialization('all');
  };

  const handleOpenAddDialog = () => {
    setFormData({
      tech_image_url: '',
      tech_name: '',
      staff_id: '',
      tech_phone: '',
      specialization: 'General Maintenance',
    });
    setIsEditMode(false);
    setIsAddEditDialogOpen(true);
    setShowDeleteButton(false);
  };

  const handleOpenEditDialog = (tech: Technicians) => {
    setFormData({
      tech_image_url: tech.tech_image_url,
      tech_name: tech.tech_name,
      staff_id: tech.staff_id,
      tech_phone: tech.tech_phone,
      specialization: tech.specialization,
    });
    setDeleteStaffId(tech.id);
    setIsEditMode(true);
    setIsAddEditDialogOpen(true);
    setShowDeleteButton(true);
  };

  const handleOpenDeleteDialog = (row: Technicians) => {
    setDeleteStaffId(row.id); // Pass only the 'id' (number)
    setIsDeleteDialogOpen(true);
    setIsAddEditDialogOpen(false);
  };

  // Input Validation Handlers
  const handleFullNameChange = (value: string) => {
    if (/^[A-Za-z\s]+$/.test(value) || value === '') {
      setFormData({ ...formData, tech_name: value });
    }
  };

  const handlePhoneChange = (value: string) => {
    if (/^(\d{0,3})(-?)(\d{0,7})$/.test(value) || value === '') {
      setFormData({ ...formData, tech_phone: value });
    }
  };

  const handleStaffIdChange = (value: string) => {
    if (/^\d{0,10}$/.test(value)) {
      setFormData({ ...formData, staff_id: value });
    }
  };

  // --- 5. GRID COLUMNS ---
  // Memoized to prevent re-creation on every render
  const columns: GridColDef[] = useMemo(() => {
    const commonButtonStyles = {
        minWidth: 'auto',
        padding: '6px 10px',
        textTransform: 'none',
        color: 'text.secondary',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 1,
        '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.05)' }
    };

    if (isMobile) {
      return [
        { field: 'tech_name', headerName: 'Full Name', flex: 1, display: 'flex', width: 100, alignItems: 'center' },
        { field: 'specialization', headerName: 'Specialization', flex: 1, display: 'flex', width: 100, alignItems: 'center' },
        {
          field: 'availability',
          headerName: 'Availability',
          width: 90, flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
          renderCell: (params: GridRenderCellParams) => {
            const isHovered = hoveredRowId === params.row.staff_id;
            const isAvailable = params.row.availability;
            const bgColor = isAvailable ? '#E8F5E9' : '#FFEBEE';
            const hoverColor = isAvailable ? '#cedecfff' : '#d3bbbfff';
            
            return (
              <Button
                size="small"
                onClick={() => handleToggleAvailability(params.row)}
                color={params.row.availability ? 'success' : 'error'}
                onMouseEnter={() => setHoveredRowId(params.row.staff_id)}
                onMouseLeave={() => setHoveredRowId(null)}
                style={{
                  backgroundColor: isHovered ? hoverColor : bgColor,
                  transition: 'background-color 0.3s',
                  borderRadius: '50px', fontSize: '12px', flex: 1, whiteSpace: 'nowrap',
                  textTransform: 'none', padding: '2px 5px', fontWeight: 'bold'
                }}
              >
                {params.row.availability ? 'Available' : 'Unavailable'}
              </Button>
            );
          },
        },
        {
          field: 'edit', headerName: 'Edit', width: 50, display: 'flex', alignItems: 'center', flex: 1,
          renderCell: (params: GridRenderCellParams) => (
            <Button size="small" sx={commonButtonStyles} onClick={() => handleOpenEditDialog(params.row)}>
              <FaEdit size={14} color="#000" />
              <Typography variant="body2" sx={{ color: 'black', fontWeight: 400, whiteSpace: 'nowrap' }}>Edit</Typography>
            </Button>
          )
        }
      ];
    }

    // Desktop Columns
    return [
      { 
        field: 'tech_image_url', 
        headerName: 'Profile', 
        width: 70, // FIX 1: Fixed width for the image column (won't shrink/grow)
        align: 'center', // Centers the content horizontally
        headerAlign: 'center', // Centers the header text
        sortable: false,
        renderCell: (params) => (
          // FIX 2: Wrapper div to force Vertical Centering
          <div style={{ 
            height: '100%',       // Takes full height of the row
            width: '100%',        
            display: 'flex',      // Enables flexbox
            alignItems: 'center', // Centers item Vertically
            justifyContent: 'center' 
          }}>
            <div style={{ 
              width: 40, 
              height: 40, 
              borderRadius: '50%', 
              backgroundColor: 'white', 
              padding: 2, 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center', 
              overflow: 'hidden',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)' // Optional: adds slight depth
            }}>
              <img 
                src={params.value} 
                alt={params.row.tech_name} 
                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} 
              />
            </div>
          </div>
        )
      },
      { 
        field: 'tech_name', 
        headerName: 'Full Name', 
        flex: 1.5, // FIX 3: Takes 1.5x more space than standard columns
        minWidth: 150, // Prevents it from getting too small
        display: 'flex', 
        alignItems: 'center' // Ensures text is vertically centered
      },
      { 
        field: 'staff_id', 
        headerName: 'Staff ID', 
        width: 120, // Fixed width (ID length is predictable)
        align: 'center',
        headerAlign: 'center',
        display: 'flex', 
        alignItems: 'center' 
      },
      { 
        field: 'specialization', 
        headerName: 'Specialization', 
        flex: 1.2, // Takes slightly more space than standard
        minWidth: 160,
        display: 'flex', 
        alignItems: 'center' 
      },
      { 
        field: 'tech_phone', 
        headerName: 'Phone Number', 
        width: 150, // Fixed width for phone numbers
        align: 'center',
        headerAlign: 'center',
        display: 'flex', 
        alignItems: 'center' 
      },
      {
        field: 'availability',
        headerName: 'Availability',
        width: 140, // Fixed width for the button
        align: 'center',
        headerAlign: 'center',
        display: 'flex', 
        alignItems: 'center',
        renderCell: (params: GridRenderCellParams) => {
            const isHovered = hoveredRowId === params.row.staff_id;
            const isAvailable = params.row.availability;
            const bgColor = isAvailable ? '#E8F5E9' : '#FFEBEE';
            const hoverColor = isAvailable ? '#cedecfff' : '#d3bbbfff';
          
          return (
            <Button
              size="small"
              onClick={() => handleToggleAvailability(params.row)}
              color={params.row.availability ? 'success' : 'error'}
              onMouseEnter={() => setHoveredRowId(params.row.staff_id)}
              onMouseLeave={() => setHoveredRowId(null)}
              style={{
                backgroundColor: isHovered ? hoverColor : bgColor,
                transition: 'background-color 0.3s',
                borderRadius: '50px', 
                fontSize: '12px', 
                width: '100%', // Button fills the allocated width
                whiteSpace: 'nowrap',
                textTransform: 'none', 
                padding: '2px 5px', 
                fontWeight: 'bold'
              }}
            >
              {params.row.availability ? 'Available' : 'Unavailable'}
            </Button>
          );
        },
      },
      {
        field: 'edit', 
        headerName: 'Edit', 
        width: 90, // Small fixed width
        sortable: false,
        align: 'center',
        headerAlign: 'center',
        display: 'flex', 
        alignItems: 'center',
        renderCell: (params: GridRenderCellParams) => (
          <Button size="small" sx={commonButtonStyles} onClick={() => handleOpenEditDialog(params.row)}>
            <FaEdit size={16} color="#000" />
            <Typography variant="body2" sx={{ color: 'black', fontWeight: 400, whiteSpace: 'nowrap' }}>Edit</Typography>
          </Button>
        )
      }
    ];
  }, [isMobile, hoveredRowId]);

  // --- RENDER LOADING STATE ---
  if (authLoading) {
    return (
      <Box sx={{ display: 'flex', height: '100vh', justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}>
        <CircularProgress sx={{ color: "#491d74", mb: 2 }} />
        <Typography sx={{ color: "#491d74", fontWeight: 'bold' }}>Validating Admin Access...</Typography>
      </Box>
    );
  }

  // --- MAIN RENDER ---
  return (
    <AdminLayout>     
        {/* Header Section */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap' }}>
            <h1 className="text-left text-xl font-bold">Technicians</h1>
            <Box
            onClick={handleOpenAddDialog}
            sx={{
                cursor: 'pointer', padding: '8px 16px', backgroundColor: '#FBDD50', color: 'black',
                borderRadius: '50px', fontSize: '15px', height: '40px', display: 'flex',
                typography: 'body1', textTransform: 'none', alignItems: 'center', justifyContent: 'center',
                mb: 1, width: 'auto', minWidth: '80px', boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
                transition: 'background-color 0.3s', '&:hover': { backgroundColor: '#d1b846ff' },
            }}
            >
            Add
            </Box>
        </Box>

        {/* Filters Section */}
        <Box sx={{ display: 'flex', flexDirection: 'column', flexWrap: 'wrap', gap: 2, mb: 2 }}>
            {!isMobile && (
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                <TextField
                variant="outlined" size="small" placeholder="Search by Full Name, Specialization, Staff ID..."
                value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                    startAdornment: (<InputAdornment position="start"><FaSearch size={20} color="grey" /></InputAdornment>),
                }}
                sx={{ flexGrow: 1, minWidth: '200px', ...purpleInputSx, '& input': { fontSize: '15px', fontFamily: 'YourFontFamily, Arial, sans-serif' } }}
                />
                
                <TextField select size="small" label="Specialization" value={filterSpecialization} onChange={(e) => setFilterSpecialization(e.target.value)}
                sx={{ ...purpleInputSx, minWidth: 180, fontFamily: 'Roboto, sans-serif', fontSize: '15px' }}>
                {specializationOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value} sx={{ fontFamily: 'Roboto, sans-serif', fontSize: '15px' }}>
                    {option.label}
                    </MenuItem>
                ))}
                </TextField>

                <TextField select size="small" label="Availability" value={filterAvailability} onChange={(e) => setFilterAvailability(e.target.value)}
                sx={{ ...purpleInputSx, minWidth: 180, fontFamily: 'Roboto, sans-serif', fontSize: '15px' }}>
                {availabilityOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value} sx={{ fontSize: '15px', fontFamily: 'Roboto, sans-serif' }}>
                    {option.label}
                    </MenuItem>
                ))}
                </TextField>

                <Button variant="contained" size="small" onClick={handleResetFilters} startIcon={<FaUndo size={20} />}
                sx={{ borderRadius: '50px', height: '40px', backgroundColor: '#491d74', color: '#FFFFFF', typography: 'body1', textTransform: 'none', '&:hover': { backgroundColor: '#371554' } }}
                >
                Reset Filter
                </Button>
            </Box>
            )}

            {isMobile && (
            <Box sx={{ display: 'flex', gap: 2, width: '100%', alignItems: 'center' }}>
                <TextField variant="outlined" size="small" placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{ startAdornment: (<InputAdornment position="start"><FaSearch size={20} color="grey" /></InputAdornment>) }}
                sx={{ ...purpleInputSx, flexGrow: 1, width: 'auto', '& input': { fontSize: '15px', fontFamily: 'YourFontFamily, Arial, sans-serif' } }} 
                />
                <IconButton onClick={() => { setIsFilterDialogOpen(true); }} sx={{ border: '1px solid rgba(0, 0, 0, 0.23)', borderRadius: '50%', height: 40, width: 40, color: 'text.secondary' }}>
                <FaFilter size={20} />
                </IconButton>
                <IconButton onClick={handleResetFilters} sx={{ borderRadius: '50%', height: 40, width: 40, backgroundColor: '#491d74', color: '#FFFFFF', '&:hover': { backgroundColor: '#371554' } }}>
                <FaUndo size={20} />
                </IconButton>
            </Box>
            )}
        </Box>
        
        {/* Data Grid */}
        <div style={{ width: '100%', minHeight: '300px', flex: 1 }}>
            <DataGrid
            key={gridKey}
            rows={technicians}
            columns={columns}
            getRowId={(row) => row.id}
            loading={loading}
            paginationMode="client"
            paginationModel={paginationModel}
            onPaginationModelChange={setPaginationModel}
            disableRowSelectionOnClick disableColumnResize disableColumnMenu
            getRowHeight={() => 50} sortingOrder={[]} sortModel={sortModel}
            onSortModelChange={setSortModel}
            sx={{
                border: 'none', borderRadius: 0, backgroundColor: 'rgba(0, 0, 0, 0.02)',
                '& .MuiDataGrid-columnHeaders': { backgroundColor: grey[300], borderBottom: '1px solid rgba(224, 224, 224, 1)' },
            }}
            />
        </div>

        {/* --- DIALOGS --- */}
        
        {/* 1. Availability Confirmation */}
        <Dialog open={isAvailabilityDialogOpen} onClose={() => setIsAvailabilityDialogOpen(false)}>
            <DialogContent style={{ padding: '25px' }}>
                <p>Change {technicianToUpdate?.tech_name}'s availability to {newAvailability ? 'Available' : 'Unavailable'}?</p>
            </DialogContent>
            <DialogActions sx={{ justifyContent: 'flex-end', padding: '16px 24px' }}>
                <Button onClick={() => setIsAvailabilityDialogOpen(false)} sx={{ color: 'gray', marginRight: 1, borderRadius: '50px', textTransform: 'none' }}>Cancel</Button>
                <Button onClick={handleConfirmAvailabilityChange} variant="contained" sx={{ bgcolor: '#491d74', borderRadius: '50px', textTransform: 'none' }}>Yes</Button>
            </DialogActions>
        </Dialog>

        {/* 2. Mobile Filter Dialog */}
        <Dialog open={isFilterDialogOpen} onClose={() => setIsFilterDialogOpen(false)} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ typography: 'h6' }}>Filters</DialogTitle>
            <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
                <TextField select label="Specialization" size="small" value={tempFilterSpecialization} onChange={(e) => setTempFilterSpecialization(e.target.value)} sx={{ ...customTextFieldSx, width: '100%' }}>
                {specializationOptions.map((option) => (<MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>{option.label}</MenuItem>))}
                </TextField>
                <TextField select label="Availability" size="small" value={tempFilterAvailability} onChange={(e) => setTempFilterAvailability(e.target.value)} sx={{ ...customTextFieldSx, width: '100%' }}>
                {availabilityOptions.map((option) => (<MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>{option.label}</MenuItem>))}
                </TextField>
            </Stack>
            </DialogContent>
            <DialogActions sx={{ justifyContent: 'flex-end', padding: '16px 24px' }}>
            <Box>
                <Button onClick={() => setIsFilterDialogOpen(false)} sx={{ color: 'gray', marginRight: 1, borderRadius: '50px', textTransform: 'none' }}>Cancel</Button>
                <Button
                onClick={() => {
                    setFilterSpecialization(tempFilterSpecialization);
                    setFilterAvailability(tempFilterAvailability);
                    setIsFilterDialogOpen(false);
                }}
                variant="contained" sx={{ bgcolor: '#491d74', borderRadius: '50px', textTransform: 'none' }}>Apply</Button>
            </Box>
            </DialogActions>
        </Dialog>

        {/* 3. Add/Edit Technician Dialog */}
        <Dialog open={isAddEditDialogOpen} onClose={() => setIsAddEditDialogOpen(false)} fullWidth maxWidth="sm">
            <DialogContent sx={{ padding: '25px' }}>
            <DialogTitle sx={{typography:'h6'}} gutterBottom>
                {isEditMode ? 'Edit Technician' : 'Add New Technician'}
            </DialogTitle>
            
            <TechnicianImageUpload 
                imageUrl={formData.tech_image_url} 
                onImageUpdate={(url) => setFormData(prev => ({ ...prev, tech_image_url: url }))} 
            />

            <TextField label="Full Name" fullWidth margin='normal' size='small' sx={{ ...customTextFieldSx, width: '100%' }}
                value={formData.tech_name} onChange={(e) => handleFullNameChange(e.target.value)}
                helperText="Letters and spaces only. No symbols or numbers." error={!/^[A-Za-z\s]*$/.test(formData.tech_name)} />
            
            <TextField label="Staff ID" fullWidth margin='normal' size='small' sx={{ ...customTextFieldSx, width: '100%' }}
                value={formData.staff_id} onChange={(e) => handleStaffIdChange(e.target.value)}
                helperText="Numbers only, max 10 digits." error={!!(formData.staff_id && !/^\d{1,10}$/.test(formData.staff_id))}
                disabled={isEditMode} />
            
            <TextField label="Phone Number" fullWidth margin='normal' size='small' sx={{ ...customTextFieldSx, width: '100%' }}
                value={formData.tech_phone} onChange={(e) => handlePhoneChange(e.target.value)}
                helperText="Format: 01X-XXXXXXX (e.g., 012-3456789)" error={!!(formData.tech_phone && !/^01\d-\d{7}$/.test(formData.tech_phone))} />
            
            <TextField select label="Specialization" fullWidth margin='normal' size='small' sx={{ ...customTextFieldSx, width: '100%' }}
                value={formData.specialization} onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}>
                {specializationOptions.slice(1).map((option) => (<MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>))}
            </TextField>
            </DialogContent>
            
            <DialogActions sx={{ justifyContent: 'flex-end', padding: '16px 24px' }}>
            <Button onClick={() => setIsAddEditDialogOpen(false)} sx={{ color: 'gray', marginRight: 1, borderRadius: '50px', textTransform: 'none' }}>Cancel</Button>
            {showDeleteButton && (
              <Button 
                onClick={() => {
                  setIsAddEditDialogOpen(false); // Close the Edit Dialog
                  setIsDeleteDialogOpen(true);   // Open the Delete Confirmation
                }} 
                variant="contained" 
                sx={{ bgcolor: 'red', borderRadius: '50px', textTransform: 'none' }}
              >
                Delete
              </Button>
            )}
            <Button onClick={handleSaveTechnician} variant="contained" sx={{ bgcolor: '#491d74', borderRadius: '50px', textTransform: 'none' }}>{isEditMode ? 'Save' : 'Add'}</Button>
            </DialogActions>
        </Dialog>

        {/* 4. Delete Confirmation Dialog */}
        <Dialog open={isDeleteDialogOpen} onClose={() => setIsDeleteDialogOpen(false)}>
            <DialogContent sx={{ padding: '20px' }}>
                <Typography>Are you sure you want to delete this technician? This action cannot be undone.</Typography>
            </DialogContent>
            <DialogActions>
              <Button 
                onClick={() => setIsDeleteDialogOpen(false)} 
                sx={{ color: 'gray', borderRadius: '50px', textTransform: 'none' }}
              >
                Cancel
              </Button>
              
              <Button 
                onClick={() => {
                  if (deleteStaffId) {
                    handleConfirmDelete();
                  }
                  setIsDeleteDialogOpen(false);
                }}
                variant="contained"
                sx={{ bgcolor: 'red', borderRadius: '50px', textTransform: 'none' }}
              >
                Delete
              </Button>
            </DialogActions>
        </Dialog>

        {/* --- GLOBAL ALERTS --- */}
        {successMessage && <AlertPopup message={successMessage} type="success" onClose={() => setSuccessMessage(null)} />}
        {errorMessage && <AlertPopup message={errorMessage} type="error" onClose={() => setErrorMessage(null)} />}

    </AdminLayout>
  );
};

export default TechnicianManagementPage;


// ============================================================================
// HELPER COMPONENTS (Can be moved to separate files)
// ============================================================================

const TechnicianImageUpload: React.FC<{ imageUrl: string; onImageUpdate: (url: string) => void }> = ({ imageUrl, onImageUpdate }) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleFile = (file: File) => {
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => onImageUpdate(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const dropZoneStyle: React.CSSProperties = {
    textAlign: 'center', padding: '30px 20px', border: `2px dashed ${PURPLE}`,
    borderRadius: '8px', cursor: 'pointer', transition: 'border-color 0.2s, background-color 0.2s',
    backgroundColor: (isDragOver || isHovered) ? '#f9f5fb' : 'white',
    marginTop: '10px', marginBottom: '10px', display: 'flex',
    flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
  };

  return (
    <>
      <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Profile Picture</label>
      <div style={dropZoneStyle}
        onClick={() => fileInputRef.current?.click()}
        onDrop={(e) => { e.preventDefault(); setIsDragOver(false); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); }}
        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
        onDragLeave={(e) => { e.preventDefault(); setIsDragOver(false); }}
        onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}
      >
        <input type="file" accept="image/*" ref={fileInputRef} style={{ display: 'none' }}
          onChange={(e) => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }} />
        
        {imageUrl ? (
          <>
            <img src={imageUrl} alt="Profile Preview" style={{ width: '100px', objectFit: 'cover', borderRadius: '8px', marginBottom: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }} />
            <p style={{ color: PURPLE, fontWeight: 'bold', margin: '0', fontSize: '0.9rem' }}>Click or Drop to Replace</p>
          </>
        ) : (
          <>
            <div style={{ fontSize: '2rem', marginBottom: '10px' }}>☁️</div>
            <p style={{ color: '#333', margin: '0', fontWeight: 'bold' }}>Click to upload or drag and drop</p>
            <p style={{ color: '#888', margin: '5px 0 0 0', fontSize: '0.8em' }}>PNG, JPG, GIF</p>
          </>
        )}
      </div>
    </>
  );
};

const AlertPopup: React.FC<{ message: string, type: 'success' | 'error', onClose: () => void }> = ({ message, type, onClose }) => (
  <div style={{
    position: 'fixed', bottom: 20, right: 20,
    backgroundColor: type === 'success' ? '#4BB543' : '#f44336',
    color: 'white', padding: '10px 20px', borderRadius: '8px',
    zIndex: 9999, boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
  }}>
    {message}
    <button style={{ marginLeft: 10, background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '16px' }} onClick={onClose}>&times;</button>
  </div>
);