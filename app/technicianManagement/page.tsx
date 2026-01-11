"use client";

import { useRouter } from 'next/navigation';
import React, { useState, useEffect, useRef, DragEvent, ChangeEvent } from 'react';
import { FaBars, FaUserCircle, FaBell, FaSignOutAlt, FaTachometerAlt, FaHistory, FaClipboardList, FaCogs, FaEdit, FaSearch, FaUndo, FaFilter } from 'react-icons/fa';
import { 
  Box, 
  useMediaQuery,
  IconButton,
  Stack,
  DialogTitle,
  Button, 
  Dialog, 
  DialogContent, 
  DialogActions, 
  Typography,
  FormGroup,
  FormControlLabel,
  Checkbox,
  TextField, 
  MenuItem,
  CircularProgress,
  InputAdornment,
} from '@mui/material'; 
import { grey } from '@mui/material/colors'; 
import { DataGrid, GridRenderCellParams, GridColDef, GridSortModel } from '@mui/x-data-grid';
import { supabase } from '../../lib/supabaseClient';
import moment from 'moment';
// copy this import
import { usePathname } from 'next/navigation';
import AdminLayout from '@/components/adminLayout';


interface Technicians {
  id: number;
  tech_image_url: string;
  staff_id: string;
  tech_name: string;
  specialization: string;
  tech_phone: string; 
  availability: boolean;
}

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


const TechnicianManagementPage: React.FC = () => {
  // MAKE SURE TO COPY THIS
  const router = useRouter(); 
  const [authLoading, setAuthLoading] = useState(true);

  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const headerHeight = 60; 
  const [isVerySmallScreen, setIsVerySmallScreen] = useState(false);
  const [hoveredIcon, setHoveredIcon] = React.useState<string | null>(null);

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

  // COPY THISS
  // Toggle sidebar on small screens
  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };
  const [hoveredMenuItem, setHoveredMenuItem] = useState<string | null>(null);
  const pathname = usePathname();


  const [allTechnicians, setAllTechnicians] = useState<Technicians[]>([]);
  const [technicians, setTechnicians] = useState<Technicians[]>([]);
  const [loading, setLoading] = useState(true);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 5 });

  const [searchTerm, setSearchTerm] = useState('');
  const [filterSpecialization, setFilterSpecialization] = useState('all');
  const [filterAvailability, setFilterAvailability] = useState('all');

  const [sortModel, setSortModel] = useState<GridSortModel>([]);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedTechnician, setSelectedTechnician] = useState<Technicians | null>(null);

  const [isAvailabilityDialogOpen, setIsAvailabilityDialogOpen] = useState(false);
  const [technicianToUpdate, setTechnicianToUpdate] = useState<Technicians | null>(null);
  const [newAvailability, setNewAvailability] = useState<boolean | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [hoveredRowId, setHoveredRowId] = useState<string | null>(null);

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
  const [filterBySpecialization, setFilterBySpecialization] = useState(false);
  const [filterByAvailability, setFilterByAvailability] = useState(false);
  const [tempFilterSpecialization, setTempFilterSpecialization] = useState('all');
  const [tempFilterAvailability, setTempFilterAvailability] = useState('all');

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteStaffId, setDeleteStaffId] = useState<string | null>(null);

  const [isAddEditDialogOpen, setIsAddEditDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false); // true for edit, false for add
  const [formData, setFormData] = useState({
    tech_image_url: '',
    tech_name: '',
    staff_id: '',
    tech_phone: '',
    specialization: 'Plumber', // default
  });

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

   const filterInputSx = {
      '& .MuiOutlinedInput-root': {
        borderRadius: '50px',
        '&:hover fieldset': { borderColor: '#B0B0B0' },
        '&.Mui-focused fieldset': { borderColor: '#491d74' },
      },
      '& .MuiInputLabel-root.Mui-focused': { color: '#491d74' },
    };

    const customTextFieldSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '50px',

      // Default outline color
      '& fieldset': {
        borderColor: '#B0B0B0', // default border color
      },

      // Hover state
      '&:hover fieldset': {
        borderColor: 'black', // outline turns black on hover
      },

      // Focused state
      '&.Mui-focused': {
        ...purpleInputSx['& .MuiOutlinedInput-root'], // apply your purpleInputSx styles
      },

      // Optional: transition for smooth effect
      transition: 'border-color 0.2s',
    },

    // Label color when focused
    '& .MuiInputLabel-root.Mui-focused': {
      color: '#491d74',
    },
  };

  const PURPLE = '#491d74';

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleFileProcess = (file: File) => {
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, tech_image_url: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const onDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const onDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const dropZoneStyle: React.CSSProperties = {
    textAlign: 'center',
    padding: '30px 20px',
    border: `2px dashed ${PURPLE}`,
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'border-color 0.2s, background-color 0.2s',
    backgroundColor: (isDragOver || isHovered) ? '#f9f5fb' : 'white',
    marginTop: '10px',
    marginBottom: '10px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center'
  };
 

  // COPY THISS
  const [gridKey, setGridKey] = useState(0);

  // COPY THIS AS WELL
  const handleSidebarToggle = () => {
    setSidebarOpen(prev => !prev);
    setGridKey(prev => prev + 1); // force remount
  };

  // Inside your component, add this state:
const [showDeleteButton, setShowDeleteButton] = useState(false);


  const handleOpenEditDialog = (tech: Technicians) => {
    setFormData({
      tech_image_url: tech.tech_image_url,
      tech_name: tech.tech_name,
      staff_id: tech.staff_id,
      tech_phone: tech.tech_phone,
      specialization: tech.specialization,
    });
    setIsEditMode(true);
    setIsAddEditDialogOpen(true);
    setShowDeleteButton(true);
  };

  const handleOpenDialog = (tech: Technicians) => {
    setSelectedTechnician(tech);
    setIsDialogOpen(true);
  };
  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedTechnician(null);
  };

  const handleOpenFilter = () => {
    setTempFilterSpecialization(filterSpecialization);
    setTempFilterAvailability(filterAvailability);
    setIsFilterOpen(true);
  };
  const handleCloseFilter = () => {
    setIsFilterOpen(false);
  };
  const handleApplyFilter = () => {
    setFilterSpecialization(tempFilterSpecialization);
    setFilterAvailability(tempFilterAvailability);
    handleCloseFilter();
  };
  const handleResetFilters = () => {
    setSearchTerm('');
    setFilterAvailability('all');
    setSortModel([]);
    setFilterSpecialization('all');

    setTempFilterAvailability('all');
    setTempFilterSpecialization('all');
    setIsFilterOpen(false);
  };

  const handleToggleAvailability = async (tech: Technicians) => {
    // 1. Check Supabase for active tasks linked to this technician's ID
    const { count, error } = await supabase
      .from('complaint_form')
      .select('*', { count: 'exact', head: true }) 
      .eq('technician_id', tech.id) // Using the integer ID (e.g., 12)
      .neq('complaint_status', 'Closed Case')
      .neq('complaint_status', 'Request to Close Case');

    if (error) {
      console.error('Error checking technician status:', error);
      setErrorMessage('System Error: Unable to verify technician activity.');
      return;
    }

    // 2. If count > 0, they are busy. Block the action.
    if (count !== null && count > 0) {
      setErrorMessage('Action Denied: This technician is currently busy with a task.');
      return; 
    }

    // 3. If free, proceed to open the confirmation dialog
    setTechnicianToUpdate(tech);
    setNewAvailability(!tech.availability);
    setIsAvailabilityDialogOpen(true);
  };

const [errorMessage, setErrorMessage] = useState<string | null>(null);
const handleConfirmChange = async () => {
  if (technicianToUpdate && newAvailability !== null) {
    // Close dialog
    setIsAvailabilityDialogOpen(false);
    // Update in database
    const { error } = await supabase
      .from('technician')
      .update({ availability: newAvailability })
      .eq('staff_id', technicianToUpdate.staff_id);
    if (error) {
      setErrorMessage('Error changing technician availability');
    } else {
      // Update local state
      setAllTechnicians(prev => prev.map(t => t.staff_id === technicianToUpdate.staff_id ? { ...t, availability: newAvailability } : t));
      // Show success message
      setSuccessMessage(`Technician availability changed to ${newAvailability ? 'Available' : 'Unavailable'}`);
    }
  }
};
  const handleCancelChange = () => {
    setIsAvailabilityDialogOpen(false);
  };

  const handleOpenFilterDialog = () => {
    setFilterBySpecialization(false);
    setFilterByAvailability(false);
    setIsFilterDialogOpen(true);
  };

  
  const handleOpenAddDialog = () => {
    setFormData({
      tech_image_url: '',
      tech_name: '',
      staff_id: '',
      tech_phone: '',
      specialization: 'General Maintenance', // default
    });
    setIsEditMode(false);
    setIsAddEditDialogOpen(true);
    setShowDeleteButton(false);
  };

  const handleFullNameChange = (value) => {
    const regex = /^[A-Za-z\s]+$/; // only letters and spaces
    if (regex.test(value) || value === '') {
      setFormData({ ...formData, tech_name: value });
    }
  };

  const handlePhoneChange = (value) => {
    const regex = /^(\d{0,3})(-?)(\d{0,7})$/; // Partial validation
    if (regex.test(value) || value === '') {
      setFormData({ ...formData, tech_phone: value });
    }
  };

  const handleStaffIdChange = (value) => {
    const regex = /^\d{0,10}$/; // only digits, max 10
    if (regex.test(value)) {
      setFormData({ ...formData, staff_id: value });
    }
  };

  const handleSaveTechnician = async () => {
    if (isEditMode) {
      // Update existing
      const { error } = await supabase
        .from('technician')
        .update({
          tech_image_url: formData.tech_image_url,
          tech_name: formData.tech_name,
          tech_phone: formData.tech_phone,
          specialization: formData.specialization,
        })
        .eq('staff_id', formData.staff_id);
      if (error) {
        setErrorMessage('Error updating technician');
      } else {
        // Refresh list
        fetchTechnicians();
        setSuccessMessage('Technician updated successfully');
        setIsAddEditDialogOpen(false);
      }
    } else {
      // Insert new
      const { error } = await supabase
        .from('technician')
        .insert({
          tech_image_url: formData.tech_image_url,
          tech_name: formData.tech_name,
          staff_id: formData.staff_id,
          tech_phone: formData.tech_phone,
          specialization: formData.specialization,
          availability: true, // default to "Available"
        });
      if (error) {
        setErrorMessage('Error adding technician');
      } else {
        // Refresh list
        fetchTechnicians();
        setSuccessMessage('Technician added successfully');
        setIsAddEditDialogOpen(false);
      }
    }
  };

  const handleDeleteTechnician = async (staffId: string) => {
  console.log('Attempting to delete staff_id:', staffId);
  const confirmDelete = window.confirm("Are you sure you want to delete this technician? Click OK to confirm, Cancel to abort.");
  if (!confirmDelete) return;

  // Double confirmation
  const secondConfirm = window.confirm("This action cannot be undone. Confirm delete?");
  if (!secondConfirm) return;

  // Call delete
  const { error } = await supabase
    .from('technician')
    .delete()
    .eq('staff_id', staffId);

  if (error) {
    console.error('Delete error:', error);
    alert('Error deleting technician');
  } else {
    console.log('Deleted staff_id:', staffId);
    // Refresh the list
    fetchTechnicians();
    alert('Technician deleted successfully');
  }
};

  async function fetchTechnicians() {
    setLoading(true);
    // ADD 'id' TO THE SELECT LIST BELOW
    const { data, error } = await supabase
      .from('technician')
      .select('id, tech_image_url, tech_name, staff_id, specialization, tech_phone, availability');
      
    if (error) {
      console.error('Error fetching technicians:', error);
    } else if (data) {
      setAllTechnicians(data as Technicians[]);
    }
    setLoading(false);
  }

  const handleOpenDeleteDialog = (staffId: string) => {
    setDeleteStaffId(staffId);
    setIsDeleteDialogOpen(true);
    setIsAddEditDialogOpen(false);

  };

  const handleConfirmDelete = async (staffId: string) => {
    console.log('Confirmed delete for staff_id:', staffId);
    const { error } = await supabase
      .from('technician')
      .delete()
      .eq('staff_id', staffId);
    if (error) {
      console.error('Delete error:', error);
      setErrorMessage('Error deleting technician');
    } else {
      fetchTechnicians();
      setSuccessMessage('Technician deleted successfully');
    }
  };
  
  {/* COPY THIS USE EFFECT */}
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

    

    fetchTechnicians();
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage(null);
      }, 3000); // 3 seconds
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  useEffect(() => {
    if (errorMessage) {
      const timer = setTimeout(() => {
        setErrorMessage(null);
      }, 5000); // 5 seconds
      return () => clearTimeout(timer);
    }
  }, [errorMessage]);

  useEffect(() => {
  const subscription = supabase
    .channel('public:technician')
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'technician',
      },
      (payload: { new: Technicians }) => {
        setAllTechnicians((prevTechnicians: Technicians[]) => {
          const index = prevTechnicians.findIndex(t => t.staff_id === payload.new.staff_id);
          if (index !== -1) {
            const updatedTechnicians = [...prevTechnicians];
            updatedTechnicians[index] = payload.new;
            return updatedTechnicians;
          } else {
            return [...prevTechnicians, payload.new];
          }
        });
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(subscription);
  };
}, []);

  useEffect(() => {
    // Filter logic
    let filtered = [...allTechnicians];
    const now = new Date();

    // Example: No specific filtering on date for technicians unless added
    // Add filtering logic here if needed

    // Filter by search term
    if (searchTerm) {
      const lt = searchTerm.toLowerCase().trim();
      filtered = filtered.filter(tech =>
        tech.tech_name?.toLowerCase().includes(lt) ||
        tech.staff_id?.toString().toLowerCase().includes(lt) ||
        tech.specialization?.toLowerCase().includes(lt)
      );
    }
    // Filter by specialization
    if (filterSpecialization !== 'all') {
      filtered = filtered.filter(tech => tech.specialization === filterSpecialization);
    }

    // Filter by availability
    if (filterAvailability !== 'all') {
      filtered = filtered.filter(tech => 
        (tech.availability ? 'Available' : 'Unavailable') === filterAvailability
      );
    }

    setTechnicians(filtered);
  }, [searchTerm, allTechnicians, filterSpecialization, filterAvailability]);

  


  // Define columns for DataGrid
  const columns: GridColDef[] = isMobile ? [
    { field: 'tech_name', headerName: 'Full Name', flex: 1, display: 'flex', width: '100%',  alignItems: 'center', overflow: 'hidden' },
    { field: 'specialization', headerName: 'Specialization', flex: 1, display: 'flex', width: '100%', alignItems: 'center', overflow: 'hidden' },
    {
      field: 'availability',
      headerName: 'Availability',
      width: 90, flex: 1, display: 'flex',  alignItems: 'center', overflow: 'hidden', justifyContent: 'center',
      renderCell: (params: GridRenderCellParams) => {
        const isHovered = hoveredRowId === params.row.staff_id;
        const isAvailable = params.row.availability;

        // Define background colors
        const bgColor = isAvailable ? '#E8F5E9' : '#FFEBEE'; // Green / Red
        const hoverColor = isAvailable ? '#cedecfff' : '#d3bbbfff'; // Darker shades

        const backgroundColor = isHovered ? hoverColor : bgColor;

        return (
          <Button
            size="small"
            onClick={() => handleToggleAvailability(params.row)}
            color={params.row.availability ? 'success' : 'error'}
            onMouseEnter={() => setHoveredRowId(params.row.staff_id)}
            onMouseLeave={() => setHoveredRowId(null)}
            style={{
              backgroundColor: backgroundColor,
              transition: 'background-color 0.3s',
              borderRadius: '50px',
              fontSize: '12px',
              flex: 1,
              whiteSpace: 'nowrap', // Keep text on one line
              overflow: 'hidden',   // Hide overflow
              textOverflow: 'ellipsis',
              display: 'flex',
              fontWeight: 'bold',
              justifyContent: 'center',
              alignItems: 'center',
              textTransform: 'none',
              padding: '2px 5px'
            }}
          >
            {params.row.availability ? 'Available' : 'Unavailable'}
          </Button>
        );
      },
      sortable: false,
      filterable: false,
    },
    {
      field: 'edit',
      headerName: 'Edit',
      width: 50, 
      display: 'flex', alignItems: 'center', overflow: 'hidden',
      sortable: false,
      filterable: false,
      flex: 1,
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
          onClick={() => handleOpenEditDialog(params.row)}
        >
          <FaEdit size={14} color="#000" />
          <Typography variant="body2" sx={{ color: 'black', fontWeight: 400, whiteSpace: 'nowrap' }}>Edit</Typography>
        </Button>
      )
    }
  ] : [
    { field: 'tech_image_url', headerName: 'Profile', flex: 0.5, minWidth: 80, renderCell: (params) => (
      <div style={{
        width: 40,
        height: 40,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        borderRadius: '50%',
        padding: 2, 
        boxSizing: 'border-box',
        backgroundColor: 'white', 
      }}>
        <img
          src={params.value}
          alt={params.row.tech_name}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            borderRadius: '50%',
          }}
        />
      </div>
    )},
    { field: 'tech_name', headerName: 'Full Name', flex: 1, display: 'flex', width: '100%', alignItems: 'center', overflow: 'hidden' },
    { field: 'staff_id', headerName: 'Staff ID', flex: 1, display: 'flex', width: '100%', alignItems: 'center', overflow: 'hidden' },
    { field: 'specialization', headerName: 'Specialization', flex: 1, display: 'flex', width: '100%', alignItems: 'center', overflow: 'hidden' },
    { field: 'tech_phone', headerName: 'Phone Number', flex: 1, display: 'flex', width: '100%', alignItems: 'center', overflow: 'hidden' },
    {
      field: 'availability',
      headerName: 'Availability',
      width: 130, flex: 1, display: 'flex',  alignItems: 'center', overflow: 'hidden', justifyContent: 'center',
      renderCell: (params: GridRenderCellParams) => {
        const isHovered = hoveredRowId === params.row.staff_id;
        const isAvailable = params.row.availability;

        // Define background colors
        const bgColor = isAvailable ? '#E8F5E9' : '#FFEBEE'; // Green / Red
        const hoverColor = isAvailable ? '#cedecfff' : '#d3bbbfff'; // Darker shades

        const backgroundColor = isHovered ? hoverColor : bgColor;

        return (
          <Button
            size="small"
            onClick={() => handleToggleAvailability(params.row)}
            color={params.row.availability ? 'success' : 'error'}
            onMouseEnter={() => setHoveredRowId(params.row.staff_id)}
            onMouseLeave={() => setHoveredRowId(null)}
            style={{
              backgroundColor: backgroundColor,
              transition: 'background-color 0.3s',
              borderRadius: '50px',
              fontSize: '12px',
              flex: 1,
              whiteSpace: 'nowrap', // Keep text on one line
              overflow: 'hidden',   // Hide overflow
              textOverflow: 'ellipsis',
              display: 'flex',
              fontWeight: 'bold',
              justifyContent: 'center',
              alignItems: 'center',
              textTransform: 'none',
              padding: '2px 5px'
            }}
          >
            {params.row.availability ? 'Available' : 'Unavailable'}
          </Button>
        );
      },
      sortable: false,
      filterable: false,
    },
    {
      field: 'edit',
      headerName: 'Edit',
      width: 80,
      display: 'flex', alignItems: 'center', overflow: 'hidden',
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
          onClick={() => handleOpenEditDialog(params.row)}
        >
          <FaEdit size={16} color="#000" />
          <Typography variant="body2" sx={{ color: 'black', fontWeight: 400, whiteSpace: 'nowrap' }}>Edit</Typography>
        </Button>
      )
    }
  ];


   const filterMenuItemSx = {
    '&.Mui-selected': {
        backgroundColor: '#e0e0e0 !important', 
        '&:hover': { backgroundColor: '#d5d5d5 !important' }
    },
    '&:hover': { backgroundColor: '#f5f5f5' }
  };

  // --- AUTH LOADING RENDER ---
    if (authLoading) {
      return (
        <Box sx={{ display: 'flex', height: '100vh', justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}>
          <CircularProgress sx={{ color: "#491d74", mb: 2 }} />
          <Typography sx={{ color: "#491d74", fontWeight: 'bold' }}>Validating Admin Access...</Typography>
        </Box>
      );
    }

  return (
    <AdminLayout>     
     
        {/* Main Content */}
        <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              mb: 2, // Margin below this row
              flexWrap: 'wrap', // Allow wrap just in case
            }}>
              <h1 className="text-left text-xl font-bold">Technicians</h1>
              <Box
                onClick={handleOpenAddDialog}
                sx={{
                  cursor: 'pointer',
                  padding: '8px 16px',
                  backgroundColor: '#FBDD50',
                  color: 'black',
                  borderRadius: '50px',
                  fontSize: '15px',
                  height: '40px',
                  display: 'flex',
                  typography: 'body1', 
                  textTransform: 'none', 
                  alignItems: 'center',
                  justifyContent: 'center',
                  mb: 1,
                  width: 'auto',
                  minWidth: '80px',
                  boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
                  transition: 'background-color 0.3s',
                  '&:hover': {
                    backgroundColor: '#d1b846ff',
                  },
                }}
              >
                Add
              </Box>
        </Box>

        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            flexWrap: 'wrap',
            gap: 2,
            mb: 2,
          }}
        >
          {/*BIG SCREEN FOR SEARCH FILTER RESET*/}
          {!isMobile && (
            <>
            {/* Search Bar */}
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <TextField
                variant="outlined"
                size="small"
                placeholder="Search by Full Name, Specialization, Staff ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                startAdornment: (
                <InputAdornment position="start">
                  <FaSearch size={20} color="grey" />
                </InputAdornment>
                ),
              }}
              sx={{
                flexGrow: 1,
                minWidth: '200px',
                ...purpleInputSx,
                '& input': {
                fontSize: '15px', // target the input element directly
                fontFamily: 'YourFontFamily, Arial, sans-serif', // if needed
              },
              }}
              />
              {/* Filter: Specialization */}
              <TextField
                select
                size="small"
                label="Specialization"
                value={filterSpecialization}
                onChange={(e) => setFilterSpecialization(e.target.value)}
                sx={{
                  ...purpleInputSx, 
                  minWidth: 180,
                  fontFamily: 'Roboto, sans-serif',
                  fontSize: '15px',
                }}
              >
                {specializationOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}
                    sx={{
                        fontFamily: 'Roboto, sans-serif',
                        fontSize: '15px',
                      }}
                    >
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>

              {/* Filter: Availability */}
              <TextField
                select
                size="small"
                label="Availability"
                value={filterAvailability}
                onChange={(e) => setFilterAvailability(e.target.value)}
                sx={{
                  ...purpleInputSx, 
                  minWidth: 180,
                  fontFamily: 'Roboto, sans-serif',
                  fontSize: '15px',
                }}
              >
                {availabilityOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}
                  sx={{
                      fontSize: '15px',
                      fontFamily: 'Roboto, sans-serif',
                    }}
                  >
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>

              {/* Reset Button */}
              <Button
                  variant="contained" 
                  size="small"
                  onClick={handleResetFilters}
                  startIcon={<FaUndo size={20} />}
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
            </>
          )}

          {/*SMALL SCREEN FOR SEARCH FILTER RESET*/}
          {isMobile && (
            <Box sx={{ display: 'flex', gap: 2, width: '100%', alignItems: 'center' }}>
              {/*Search Bar*/}
              <TextField
                variant="outlined"
                size="small"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <FaSearch size={20} color="grey" />
                    </InputAdornment>
                  ),
                }}

                sx={{ 
                      ...purpleInputSx, 
                      flexGrow: 1, 
                      width: 'auto', 
                      '& input': {
                      fontSize: '15px', // target the input element directly
                      fontFamily: 'YourFontFamily, Arial, sans-serif', // if needed
                    },
                    }} 
              />
                  {/*Filter Specialization*/}
                  {/*Filter Availability*/}
                  <IconButton
                    onClick={handleOpenFilterDialog}
                    sx={{
                      border: '1px solid rgba(0, 0, 0, 0.23)',
                      borderRadius: '50%',
                      height: 40,
                      width: 40,
                      color: 'text.secondary'
                    }}
                    aria-label="filter"
                  >
                    <FaFilter size={20} />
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
            getRowId={(row) => row.staff_id}
            loading={loading}
            paginationMode="client"
            paginationModel={paginationModel}
            onPaginationModelChange={(newModel) => setPaginationModel(newModel)}
            disableRowSelectionOnClick
            disableColumnResize 
            disableColumnMenu
            getRowHeight={() => 'auto'} 
            sortingOrder={[]}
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
            }}
          />
        </div>
        {/* Availability Changes Dialog */}
        <Dialog open={isAvailabilityDialogOpen} onClose={handleCancelChange} >
          <DialogContent style={{ padding: '25px' }}>
            <p>
              Change {technicianToUpdate?.tech_name}'s availability to {newAvailability ? 'Available' : 'Unavailable'}?
            </p>
          </DialogContent>
          <DialogActions sx={{ justifyContent: 'flex-end', padding: '16px 24px' }}>
            <Button onClick={handleCancelChange} sx={{ color: 'gray', marginRight: 1, borderRadius: '50px', textTransform: 'none' }} >
              Cancel
            </Button>
            <Button onClick={handleConfirmChange}
              variant="contained" 
                sx={{ 
                  bgcolor: '#491d74', 
                  borderRadius: '50px', 
                  textTransform: 'none',
                }}
            >
              Yes
            </Button>
          </DialogActions>
        </Dialog>

        {/* Filter for smaller screen Dialog */}
        <Dialog open={isFilterDialogOpen} onClose={() => setIsFilterDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ typography: 'h6' }}>Filters</DialogTitle>
        <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <TextField
                select
                label="Specialization"
                size="small"
                value={tempFilterSpecialization}
                onChange={(e) => setTempFilterSpecialization(e.target.value)}
                sx={{ ...customTextFieldSx, width: '100%' }}
              >
                {specializationOptions.map((option) => (
                <MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>
                  {option.label}
                </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                label="Availability"
                size="small"
                value={tempFilterAvailability}
                onChange={(e) => setTempFilterAvailability(e.target.value)}
                sx={{ ...customTextFieldSx, width: '100%' }}
              >
                {availabilityOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ justifyContent: 'flex-end', padding: '16px 24px' }}>
            <Box>
              <Button onClick={() => setIsFilterDialogOpen(false)} 
                sx={{ color: 'gray', marginRight: 1, borderRadius: '50px', textTransform: 'none' }}                
                >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setFilterSpecialization(tempFilterSpecialization);
                  setFilterAvailability(tempFilterAvailability);
                  setIsFilterDialogOpen(false);
                }}
                variant="contained" 
                sx={{ 
                  bgcolor: '#491d74', 
                  borderRadius: '50px', 
                  textTransform: 'none',
                }}
              >
                Apply
              </Button>
            </Box>
          </DialogActions>
        </Dialog>

        {/* Dialog for Add/Edit Technician */}
        <Dialog
          open={isAddEditDialogOpen}
          onClose={() => setIsAddEditDialogOpen(false)}
          fullWidth
          maxWidth="sm"
        >
          <DialogContent sx={{ padding: '25px' }}>
            <DialogTitle sx={{typography:'h6'}} gutterBottom>
              {isEditMode ? 'Edit Technician' : 'Add New Technician'}
            </DialogTitle>
            {/* Profile Image */}
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
            Profile Picture
          </label>

          <div
            style={dropZoneStyle}
            onClick={() => fileInputRef.current?.click()}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              style={{ display: 'none' }}
              onChange={(e: ChangeEvent<HTMLInputElement>) => {
                if (e.target.files && e.target.files[0]) {
                  handleFileProcess(e.target.files[0]);
                }
              }}
            />

            {formData.tech_image_url ? (
              <>
                <img
                  src={formData.tech_image_url}
                  alt="Profile Preview"
                  style={{
                    width: '100px',
                    objectFit: 'cover',
                    borderRadius: '8px',
                    marginBottom: '10px',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                  }}
                />
                <p style={{ color: PURPLE, fontWeight: 'bold', margin: '0', fontSize: '0.9rem' }}>
                  Click or Drop to Replace
                </p>
              </>
            ) : (
              <>
                <div style={{ fontSize: '2rem', marginBottom: '10px' }}>
                  ☁️
                </div>
                <p style={{ color: '#333', margin: '0', fontWeight: 'bold' }}>
                  Click to upload or drag and drop
                </p>
                <p style={{ color: '#888', margin: '5px 0 0 0', fontSize: '0.8em' }}>
                  PNG, JPG, GIF
                </p>
              </>
            )}
          </div>


            {/* Full Name */}
            <TextField
              label="Full Name"
              fullWidth
              margin='normal'
              size='small'
              sx={{ ...customTextFieldSx, width: '100%' }}
              value={formData.tech_name}
              onChange={(e) => handleFullNameChange(e.target.value)}
              helperText="Letters and spaces only. No symbols or numbers."
              error={!/^[A-Za-z\s]*$/.test(formData.tech_name)}
            />
            {/* Staff ID */}
            <TextField
              label="Staff ID"
              fullWidth
              margin='normal'
              size='small'
              sx={{ ...customTextFieldSx, width: '100%' }}
              value={formData.staff_id}
              onChange={(e) => handleStaffIdChange(e.target.value)}
              helperText="Numbers only, max 10 digits."
              error={formData.staff_id && !/^\d{1,10}$/.test(formData.staff_id)}
              disabled={isEditMode} // Staff ID shouldn't change on edit
              
            />
            {/* Phone Number */}
            <TextField
              label="Phone Number"
              fullWidth
              margin='normal'
              size='small'
              sx={{ ...customTextFieldSx, width: '100%' }}
              value={formData.tech_phone}
              onChange={(e) => handlePhoneChange(e.target.value)}
              helperText="Format: 01X-XXXXXXX (e.g., 012-3456789)"
              error={formData.tech_phone && !/^01\d-\d{7}$/.test(formData.tech_phone)}
            />
            {/* Specialization Dropdown */}
            <TextField
              select
              label="Specialization"
              fullWidth
              margin='normal'
              size='small'
              sx={{ ...customTextFieldSx, width: '100%' }}
              value={formData.specialization}
              onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
            >
              {specializationOptions.slice(1).map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
          </DialogContent>
          <DialogActions sx={{ justifyContent: 'flex-end', padding: '16px 24px' }}>
            <Button
              onClick={() => setIsAddEditDialogOpen(false)}
              sx={{ color: 'gray', marginRight: 1, borderRadius: '50px', textTransform: 'none' }}
            >
              Cancel
            </Button>
            {showDeleteButton && (
              <Button
                onClick={() => handleOpenDeleteDialog(formData.staff_id)}
                variant="contained" 
                sx={{ 
                  bgcolor: 'red', 
                  borderRadius: '50px', 
                  textTransform: 'none',
                }}
              >
                Delete
              </Button>
            )}
            <Button
              onClick={handleSaveTechnician}
              variant="contained" 
                sx={{ 
                  bgcolor: '#491d74', 
                  borderRadius: '50px', 
                  textTransform: 'none',
                }}
            >
              {isEditMode ? 'Save' : 'Add'}
            </Button>
          </DialogActions>
        </Dialog>
        <Dialog
          open={isDeleteDialogOpen}
          onClose={() => setIsDeleteDialogOpen(false)}
        >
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
                  handleConfirmDelete(deleteStaffId);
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

        {/* Success message popup after change availability */}
        {successMessage && (
          <div style={{
            position: 'fixed',
            bottom: 20,
            right: 20,
            backgroundColor: '#4BB543',
            color: 'white',
            padding: '10px 20px',
            borderRadius: '8px',
            zIndex: 9999,
            boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
          }}>
            {successMessage}
            <button
              style={{
                marginLeft: 10,
                background: 'none',
                border: 'none',
                color: 'white',
                cursor: 'pointer',
                fontSize: '16px',
              }}
              onClick={() => setSuccessMessage(null)}
              aria-label="Close"
            >
              &times;
            </button>
          </div>
        )}

        {errorMessage && (
          <div style={{
            position: 'fixed',
            bottom: 20,
            right: 20,
            backgroundColor: '#f44336', // red color
            color: 'white',
            padding: '10px 20px',
            borderRadius: '8px',
            zIndex: 9999,
            boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
          }}>
            {errorMessage}
            <button
              style={{
                marginLeft: 10,
                background: 'none',
                border: 'none',
                color: 'white',
                cursor: 'pointer',
                fontSize: '16px',
              }}
              onClick={() => setErrorMessage(null)}
              aria-label="Close"
            >
              &times;
            </button>
          </div>
        )}
    </AdminLayout>
  );
};

export default TechnicianManagementPage;