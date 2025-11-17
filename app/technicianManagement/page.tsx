"use client";

import { useRouter } from 'next/navigation';
import React, { useState, useEffect } from 'react';
import { FaBars, FaUserCircle, FaBell, FaSignOutAlt, FaTachometerAlt, FaHistory, FaClipboardList, FaCogs, FaEdit, FaSearch, FaUndo, FaFilter } from 'react-icons/fa';
import { 
  Box, 
  useMediaQuery,
  IconButton,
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
  InputAdornment,
} from '@mui/material'; 
import { grey } from '@mui/material/colors'; 
import { DataGrid, GridRenderCellParams, GridColDef, GridSortModel } from '@mui/x-data-grid';
import { supabase } from '../../lib/supabaseClient';
import moment from 'moment';
// copy this import
import { usePathname } from 'next/navigation';

interface Technicians {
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
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const headerHeight = 60; 
  const [isVerySmallScreen, setIsVerySmallScreen] = useState(false);
  const [hoveredIcon, setHoveredIcon] = React.useState<string | null>(null);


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

  const [isAddEditDialogOpen, setIsAddEditDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false); // true for edit, false for add
  const [formData, setFormData] = useState({
    tech_image_url: '',
    tech_name: '',
    staff_id: '',
    tech_phone: '',
    specialization: 'Plumber', // default
  });

  // COPY THISS
  const [gridKey, setGridKey] = useState(0);

  // COPY THIS AS WELL
  const handleSidebarToggle = () => {
    setSidebarOpen(prev => !prev);
    setGridKey(prev => prev + 1); // force remount
  };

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

  const handleToggleAvailability = (tech: Technicians) => {
  setTechnicianToUpdate(tech);
  setNewAvailability(!tech.availability);
  setIsAvailabilityDialogOpen(true);
};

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
        alert('Error updating availability');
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
        alert('Error updating technician');
      } else {
        // Refresh list
        fetchTechnicians();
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
        alert('Error adding technician');
      } else {
        // Refresh list
        fetchTechnicians();
        setIsAddEditDialogOpen(false);
      }
    }
  };

  const handleDeleteTechnician = async (staffId: string) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this technician? Click OK to confirm, Cancel to abort.");
    if (!confirmDelete) return;

    // Double confirmation
    const secondConfirm = window.confirm("This action cannot be undone. Confirm delete?");
    if (!secondConfirm) return;

    // Proceed with delete
    const { error } = await supabase
      .from('technician')
      .delete()
      .eq('staff_id', staffId);

    if (error) {
      alert('Error deleting technician');
    } else {
      // Refresh list after delete
      fetchTechnicians();
      alert('Technician deleted successfully');
    }
  };

  async function fetchTechnicians() {
      setLoading(true);
      const { data, error } = await supabase
        .from('technician')
        .select('tech_image_url, tech_name, staff_id, specialization, tech_phone, availability');
      if (error) {
        console.error('Error fetching technicians:', error);
      } else if (data) {
        setAllTechnicians(data as Technicians[]);
      }
      setLoading(false);
    }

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
   { field: 'tech_image_url', headerName: 'Profile', flex: 0.5, width: 50, renderCell: (params) => (
      <div style={{
        width: 30,
        height: 30,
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
    { field: 'tech_name', headerName: 'Full Name', flex: 1, display: 'flex', width: '100%',  alignItems: 'center', overflow: 'hidden' },
    { field: 'specialization', headerName: 'Specialization', flex: 1, display: 'flex', width: '100%', alignItems: 'center', overflow: 'hidden' },
    {
      field: 'availability',
      headerName: 'Availability',
      width: 130, flex: 1, display: 'flex',  alignItems: 'center', overflow: 'hidden', justifyContent: 'center',
      renderCell: (params: GridRenderCellParams) => {
        const isHovered = hoveredRowId === params.row.staff_id;
        const backgroundColor = isHovered
          ? (params.row.availability ?  '#A8E6A1' : '#F7A8A8')
          : 'transparent';

        return (
          <Button
            variant="outlined"
            size="small"
            onClick={() => handleToggleAvailability(params.row)}
            color={params.row.availability ? 'success' : 'error'}
            onMouseEnter={() => setHoveredRowId(params.row.staff_id)}
            onMouseLeave={() => setHoveredRowId(null)}
            style={{
              backgroundColor: backgroundColor,
              transition: 'background-color 0.3s',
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
      renderCell: (params: GridRenderCellParams) => (
        <Button
          variant="contained"
          size="small"
          style={{ backgroundColor: '#FBDD50', minWidth: 'auto', padding: '6px 8px' }}
          onClick={() => handleOpenEditDialog(params.row)}
          aria-label="view details"
        >
          <FaEdit size={14} color="#000" />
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
        const backgroundColor = isHovered
          ? (params.row.availability ? '#A8E6A1' : '#F7A8A8')
          : 'transparent';

        return (
          <Button
            variant="outlined"
            size="small"
            onClick={() => handleToggleAvailability(params.row)}
            color={params.row.availability ? 'success' : 'error'}
            onMouseEnter={() => setHoveredRowId(params.row.staff_id)}
            onMouseLeave={() => setHoveredRowId(null)}
            style={{
              backgroundColor: backgroundColor,
              transition: 'background-color 0.3s',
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
          variant="contained"
          size="small"
          style={{ backgroundColor: '#FBDD50', minWidth: 'auto', padding: '6px 8px' }}
          onClick={() => handleOpenEditDialog(params.row)}
          aria-label="view details"
        >
          <FaEdit size={20} color="#000" />
        </Button>
      )
    }
  ];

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
      {/* COPY FROM THIS FOR SAME HEADER AND SIDEBAR */}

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
            onClick={() => router.push('/dashboard')}
          >
            Student Page
          </div>
          <FaBell size={20} style={{ cursor: 'pointer', color: hoveredIcon === 'bell' ? '#ccc' : 'white', }} 
            onMouseEnter={() => setHoveredIcon('bell')}
            onMouseLeave={() => setHoveredIcon(null)}
            onClick={() => router.push('/adminNotification')} />
          <FaUserCircle size={20} style={{ cursor: 'pointer', color: hoveredIcon === 'profile' ? '#ccc' : 'white', }} 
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
            {/* Sidebar content */}
            <div style={{ paddingBottom: '50px' }}> 
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                <li
                  style={{ padding: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center',
                    backgroundColor: pathname === '/adminDashboard'
                          ? '#491d74' // active page: purple background
                          : hoveredMenuItem === 'Dashboard'
                            ? '#e0e0e0' // hover: gray background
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
                            ? '#491d74' // active page: purple background
                            : hoveredMenuItem === 'Complaint Management'
                              ? '#e0e0e0' // hover: gray background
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
                          ? '#491d74' // active page: purple background
                          : hoveredMenuItem === 'Technician Management'
                            ? '#e0e0e0' // hover: gray background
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
                          ? '#491d74' // active page: purple background
                          : hoveredMenuItem === 'Setting'
                            ? '#e0e0e0' // hover: gray background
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

        {/* STOP COPY UNTIL THIS FOR SAME HEADER AND SIDEBAR */}

        {/* Main Content */}
        <div style={{ 
          padding: '20px',
           marginLeft: (isSidebarOpen || !isMobile) ? '250px' : '0',
           marginTop: 60,
            transition: 'margin-left 0.3s ease',
            display: 'flex',
            flexDirection: 'column',
            height: 'calc(100vh - 60px)',
            boxSizing: 'border-box',
            flex: 1 
          }}>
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
                placeholder="Search by title, ID, category..."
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
                ...filterInputSx,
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
                  ...filterInputSx, minWidth: 180,
                  fontFamily: 'Roboto, sans-serif',
                  fontSize: '15px',
                }}
              >
                {specializationOptions.map((option) => (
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

              {/* Filter: Availability */}
              <TextField
                select
                size="small"
                label="Availability"
                value={filterAvailability}
                onChange={(e) => setFilterAvailability(e.target.value)}
                sx={{
                  ...filterInputSx, minWidth: 180, fontFamily: 'Roboto, sans-serif',
                  fontSize: '15px',
                }}
              >
                {availabilityOptions.map((option) => (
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
                Reset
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
                      ...filterInputSx, 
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
      </div>

        {/* Availability Changes Dialog */}
        <Dialog open={isAvailabilityDialogOpen} onClose={handleCancelChange} >
          <DialogContent style={{ padding: '25px' }}>
            <p>
              Change {technicianToUpdate?.tech_name}'s availability to {newAvailability ? 'Available' : 'Unavailable'}?
            </p>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCancelChange} style={{ backgroundColor: 'gray', color: 'white', marginRight: '8px', marginBottom: '8px' }} variant="contained">
              Cancel
            </Button>
            <Button onClick={handleConfirmChange} style={{ backgroundColor: '#491d74', color: '#FFFFFF', marginRight: '8px', marginBottom: '8px' }} variant="contained">
              Yes
            </Button>
          </DialogActions>
        </Dialog>

        {/* Filter for smaller screen Dialog */}
        <Dialog open={isFilterDialogOpen} onClose={() => setIsFilterDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogContent sx={{ padding: '25px' }}>
            
            {/* Specialization Filter */}
            <Typography style={{fontSize: '18px'}} fontWeight="bold" gutterBottom>
              Specialization
            </Typography>
            <FormGroup>
              <FormControlLabel 
                control={
                  <Checkbox style={{color: '#491d74'}}
                    checked={tempFilterSpecialization === 'all'}
                    onChange={() => setTempFilterSpecialization('all')}
                    indeterminate={filterSpecialization !== 'all' && filterSpecialization !== 'none'}
                    disabled={false}
                  />
                }
                label="All"
              />
              {specializationOptions.slice(1).map((option) => (
                <FormControlLabel
                  key={option.value}
                  control={
                    <Checkbox style={{color: '#491d74'}}
                      checked={tempFilterSpecialization === option.value}
                      onChange={() => setTempFilterSpecialization(option.value)}
                    />
                  }
                  label={option.label}
                />
              ))}
            </FormGroup>
            
            {/* Availability Filter */}
            <Typography style={{fontSize: '18px'}} fontWeight="bold" gutterBottom>
              Availability
            </Typography>
            <FormGroup>
              <FormControlLabel
                control={
                  <Checkbox style={{color: '#491d74'}}
                    checked={tempFilterAvailability === 'all'}
                    onChange={() => setTempFilterAvailability('all')}
                    indeterminate={filterAvailability !== 'all' && filterAvailability !== 'none'}
                    disabled={false}
                  />
                }
                label="All"
              />
              <FormControlLabel
                control={
                  <Checkbox style={{color: '#491d74'}}
                    checked={tempFilterAvailability === 'Available'}
                    onChange={() => setTempFilterAvailability('Available')}
                  />
                }
                label="Available"
              />
              <FormControlLabel
                control={
                  <Checkbox style={{color: '#491d74'}}
                    checked={tempFilterAvailability === 'Unavailable'}
                    onChange={() => setTempFilterAvailability('Unavailable')}
                  />
                }
                label="Unavailable"
              />
            </FormGroup>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setIsFilterDialogOpen(false)} style={{ backgroundColor: 'gray', color: 'white', marginRight: '8px', marginBottom: '8px' }} variant="contained">
              Cancel
            </Button>
            <Button
              onClick={() => {
                setFilterSpecialization(tempFilterSpecialization);
                setFilterAvailability(tempFilterAvailability);
                setIsFilterDialogOpen(false);
              }}
              style={{ backgroundColor: '#491d74', color: '#FFFFFF', marginRight: '8px', marginBottom: '8px' }} variant="contained"
            >
              Apply
            </Button>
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
            <Typography style={{fontSize: '18px'}} fontWeight="bold" gutterBottom>
              {isEditMode ? 'Edit Technician' : 'Add New Technician'}
            </Typography>
            {/* Profile Image URL */}
            <TextField
              label="Profile Image"
              fullWidth
              margin="normal"
              value={formData.tech_image_url}
              onChange={(e) => setFormData({ ...formData, tech_image_url: e.target.value })}
            />
            {/* Show image preview with default placeholder */}
            <div style={{ marginTop: '10px' }}>
              {formData.tech_image_url && (
                <div style={{ marginTop: '10px' }}>
                  <img
                    src={formData.tech_image_url}
                    alt="Profile Preview"
                    style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '8px' }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://via.placeholder.com/100?text=Example';
                    }}
                  />
                </div>
              )}
            </div>
            {/* Full Name */}
            <TextField
              label="Full Name"
              fullWidth
              margin="normal"
              value={formData.tech_name}
              onChange={(e) => handleFullNameChange(e.target.value)}
              helperText="Letters and spaces only. No symbols or numbers."
              error={!/^[A-Za-z\s]*$/.test(formData.tech_name)}
            />
            {/* Staff ID */}
            <TextField
              label="Staff ID"
              fullWidth
              margin="normal"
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
              margin="normal"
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
              margin="normal"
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
          <DialogActions>
            <Button
              onClick={() => setIsAddEditDialogOpen(false)}
              style={{ backgroundColor: 'gray', color: 'white', marginRight: '8px', marginBottom: '8px' }}
              variant="contained"
            >
              Cancel
            </Button>
            <Button
              onClick={() => handleDeleteTechnician(formData.staff_id)}
              style={{ backgroundColor: 'red', color: 'white', marginRight: '8px', marginBottom: '8px' }}
              variant="contained"
            >
              Delete
            </Button>
            <Button
              onClick={handleSaveTechnician}
              style={{ backgroundColor: '#491d74', color: 'white', marginRight: '8px', marginBottom: '8px' }}
              variant="contained"
            >
              {isEditMode ? 'Save' : 'Add'}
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
        
    </div>
    </>

  );
};

export default TechnicianManagementPage;