"use client";

import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { FaBars, FaArrowUp, FaTags, FaMapMarkerAlt, FaUserCircle, FaBell, FaSignOutAlt, FaTachometerAlt, FaPlus, FaHistory, FaClipboardList, FaCogs, FaSearch, FaUndo, FaFilter } from 'react-icons/fa';
import { usePathname } from 'next/navigation';
import { supabase } from '../../lib/supabaseClient';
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

const categories = [
  { value: 'All', label: 'All' },  
  { value: 'Electrical', label: 'Electrical' },
  { value: 'Plumbing', label: 'Plumbing' },
  { value: 'Furniture', label: 'Furniture' },
  { value: 'Locksmith', label: 'Locksmith' },
  { value: 'Network', label: 'Network' },
  { value: 'Application', label: 'Application' },
  { value: 'General', label: 'General' },
  { value: 'Pest', label: 'Pest' }
]

const sortOptions = [
  { label: 'All', value: 'All' },
  { label: 'Most Upvoted', value: 'most_upvoted' },
  { label: 'Oldest First', value: 'oldest' },
  { label: 'Newest First', value: 'newest' },
];

const DashboardPage: React.FC = () => {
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

  const [gridKey, setGridKey] = useState(0);
  
    const handleSidebarToggle = () => {
      setSidebarOpen(prev => !prev);
      setGridKey(prev => prev + 1); // force remount
    };

    const getTimeAgoString = (createdAt: string) => {
      const createdDate = new Date(createdAt);
      const now = new Date();
      const diffMs = now.getTime() - createdDate.getTime();

      const seconds = Math.floor(diffMs / 1000);
      const minutes = Math.floor(seconds / 60);
      const hours = Math.floor(minutes / 60);
      const days = Math.floor(hours / 24);
      const months = Math.floor(days / 30);
      const years = Math.floor(days / 365);

      if (seconds < 60) {
        return 'created just now';
      } else if (minutes < 60) {
        return `created ${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
      } else if (hours < 24) {
        return `created ${hours} hour${hours !== 1 ? 's' : ''} ago`;
      } else if (days < 30) {
        return `created ${days} day${days !== 1 ? 's' : ''} ago`;
      } else if (months < 12) {
        return `created ${months} month${months !== 1 ? 's' : ''} ago`;
      } else {
        return `created ${years} year${years !== 1 ? 's' : ''} ago`;
      }
    };

    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('All'); // or 'all'
    const [sortOrder, setSortOrder] = useState('All');
    const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
    const [tempFilterCategory, setTempFilterCategory] = useState('All');
    const [tempSortOrder, setTempSortOrder] = useState('All'); // options: all, most_upvoted, oldest, newest


  //dashboard page main content constants
  const [complaints, setComplaints] = useState<any[]>([]);

  useEffect(() => {
    const fetchComplaints = async () => {
      const { data, error } = await supabase
        .from('complaint_form')
        .select('*')
        .eq('complaint_is_private', false)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching complaints:', error);
      } else {
        setComplaints(data || []);
      }
    };

    fetchComplaints();
  }, []);

  // Track which complaints the user has upvoted
  const [userVotes, setUserVotes] = useState<{ [id: number]: boolean }>({});
  const [hoveredUpvote, setHoveredUpvote] = useState<{ [id: number]: boolean }>({});

  // Load user votes from local storage on mount
  useEffect(() => {
    const storedVotes = localStorage.getItem('complaintVotes');
    if (storedVotes) {
      setUserVotes(JSON.parse(storedVotes));
    }
  }, []);

  // Save user votes to local storage whenever it changes
  useEffect(() => {
    localStorage.setItem('complaintVotes', JSON.stringify(userVotes));
  }, [userVotes]);

  const handleUpvote = async (complaintId: number, currentVotesCount: number) => {
    const hasUpvoted = userVotes[complaintId];

    // Optimistically update local state
    setUserVotes(prev => ({ ...prev, [complaintId]: !hasUpvoted }));

    // Update database
    const newCount = hasUpvoted ? currentVotesCount - 1 : currentVotesCount + 1;

    const { error } = await supabase
      .from('complaint_form')
      .update({ complaint_upvote: newCount })
      .eq('id', complaintId);

    if (error) {
      console.error('Error updating upvote:', error);
      // Revert local state if error occurs
      setUserVotes(prev => ({ ...prev, [complaintId]: hasUpvoted }));
    } else {
      // Update the local complaints list to reflect new count
      setComplaints(prevComplaints =>
        prevComplaints.map(c =>
          c.id === complaintId ? { ...c, complaint_upvote: newCount } : c
        )
      );
    }
  };

  // Helper to get user ID (local)
  const getUserId = () => {
    let userId = localStorage.getItem('anon_user_id');
    if (!userId) {
      userId = crypto.randomUUID();
      localStorage.setItem('anon_user_id', userId);
    }
    return userId;
  };

  const filteredComplaints = complaints.filter((complaint) => {
  const matchesSearch =
    complaint.complaint_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    complaint.complaint_category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    complaint.complaint_desc.toLowerCase().includes(searchTerm.toLowerCase()) ||
    complaint.complaint_location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    String(complaint.id).includes(searchTerm);

  const matchesCategory =
    !filterCategory || filterCategory === 'All' || complaint.complaint_category === filterCategory;

  
  return matchesSearch && matchesCategory;
});

const sortedComplaints = [...filteredComplaints];

  switch (sortOrder) {
    case 'most_upvoted':
      sortedComplaints.sort((a, b) => b.complaint_upvote - a.complaint_upvote);
      break;
    case 'oldest':
      sortedComplaints.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
      break;
    case 'newest':
      sortedComplaints.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      break;
    default:
      // default order (most recent first)
      sortedComplaints.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      break;
  }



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
            padding: '20px 60px',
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
          <h1>Dashboard</h1>

          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              flexWrap: 'wrap',
              gap: 2,
              mb: 2,
              mt: 2.75
            }}
          >
            {!isMobile && (
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', borderRadius: '50px' }}>
                {/* Search Box */}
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
                    borderRadius: '50px', // this affects the outer container
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '50px', // ensure the input field itself is rounded
                    }
                  }}

                />

                {/* Category Filter */}
                <TextField
                  select
                  size="small"
                  label="Category"
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  sx={{ minWidth: 180, borderRadius: '50px',
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '50px', // ensure the input field itself is rounded
                    } }}
                >
                  {categories.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  select
                  size="small"
                  label="Sort By"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  sx={{ minWidth: 180, borderRadius: '50px',
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '50px', // ensure the input field itself is rounded
                    } }}
                >
                  {sortOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>

                {/* Reset Button */}
                <Button
                  variant="contained"
                  size="small"
                  onClick={() => {
                    setSearchTerm('');
                    setFilterCategory('All');
                    setSortOrder('All');
                  }}
                  startIcon={<FaUndo size={20} />}
                  sx={{
                    borderRadius: '50px',
                    height: '40px',
                    backgroundColor: '#491d74',
                    color: '#FFFFFF',
                    textTransform: 'none',
                    '&:hover': { backgroundColor: '#371554' },
                  }}
                >
                  Reset Filter
                </Button>
              </Box>
            )}

            {/* Small screen filters (optional, same as above, adapted for mobile) */}
            {isMobile && (
              <Box sx={{ display: 'flex', gap: 2, width: '100%', alignItems: 'center' }}>
                {/* Search Box for mobile */}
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
                  sx={{ flexGrow: 1, width: 'auto',
                    borderRadius: '50px', // this affects the outer container
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '50px', // ensure the input field itself is rounded
                    }
                   }}
                />
                {/* filters */}
                <IconButton
                 onClick={() => {
                    setTempFilterCategory(filterCategory);
                    setTempSortOrder(sortOrder);
                    setIsFilterDialogOpen(true);
                  }}
                  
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
                {/* Reset Button for mobile */}
                <IconButton
                  onClick={() => {
                    setSearchTerm('');
                    setFilterCategory('All');
                    setSortOrder('All');
                  }}
                  sx={{
                    borderRadius: '50%',
                    height: 40,
                    width: 40,
                    backgroundColor: '#491d74',
                    color: '#FFFFFF',
                    '&:hover': { backgroundColor: '#371554' },
                  }}
                >
                  <FaUndo size={20} />
                </IconButton>
              </Box>
            )}
          </Box>
        {complaints.length === 0 ? (
          <p>Nothing to display.</p>
        ) : (
          sortedComplaints.map((complaint) => {
            const userHasUpvoted = userVotes[complaint.id] || false;
            return (
            <div key={complaint.id} style={{
              border: '1px solid #ccc',
              borderRadius: '8px',
              padding: '15px',
              marginTop: '15px',
              backgroundColor: 'transparent',
            }}>
              <h2>{complaint.complaint_title}</h2>
              <div style={{ display: 'flex', gap: '20px', marginTop: '10px', marginBottom: '10px' }}>
                {/* Category with icon */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontStyle: 'italic', color: 'gray' }}>
                  <FaTags size={20} color='gray'/>
                  <span>{complaint.complaint_category}</span>
                </div>
                {/* Location with icon */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontStyle: 'italic', color: 'gray' }}>
                  <FaMapMarkerAlt size={20} color='gray'/>
                  <span>{complaint.complaint_location}</span>
                </div>
              </div>
              <div style={{marginBottom: '10px'}}>
                <p>{complaint.complaint_desc}</p>
              </div>
              {complaint.complaint_media_url && (
                <div style={{ marginLeft: '20px', marginRight: '20px', borderRadius: '10px', backgroundColor: '#ccc', maxHeight: 'auto', maxWidth: 'auto', justifyContent: 'center', display: 'flex', marginTop: '10px'}}
                >
                {complaint.complaint_media_url && (
                  <img src={complaint.complaint_media_url} alt="Complaint Media" style={{ maxWidth: 'auto', maxHeight: '400px', justifyContent: 'center' }} />
                )}
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                {/* Upvote Button */}
                  <div style={{ marginTop: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button
                      onMouseEnter={() => setHoveredUpvote(prev => ({ ...prev, [complaint.id]: true }))}
                      onMouseLeave={() => setHoveredUpvote(prev => ({ ...prev, [complaint.id]: false }))}
                      onClick={() => handleUpvote(complaint.id, complaint.complaint_upvote)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        backgroundColor: hoveredUpvote[complaint.id]
                          ? userVotes[complaint.id]
                            ? '#e9d564ff' // Darker yellow for hovered yellow
                            : '#dededeff' // Gray if not upvoted
                          : userVotes[complaint.id]
                          ? 'var(--color-secondary-yellow)' 
                          : 'white',
                        padding: '8px 12px',
                        border: '1px solid #ccc',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                        justifyContent: 'center',
                        alignContent: 'center',
                        borderRadius: '50px',
                        cursor: 'pointer',
                        fontSize: '16px',
                      }}
                    >
                      <FaArrowUp style={{ marginRight: '5px', color: userHasUpvoted ? 'black' : 'gray' }} />
                      {complaint.complaint_upvote}
                    </button>
                    {userVotes[complaint.id] && (
                      <span style={{ fontSize: '14px', color: 'green' }}>You upvoted this complaint!</span>
                    )}
                  </div>
                  {/* Timestamp */}
                  <div style={{ fontSize: '14px', color: 'gray', marginTop: '20px' }}>
                    {getTimeAgoString(complaint.created_at)}
                  </div>
              </div>

            </div>
            );
          })
        )}
      </div>
      <Dialog open={isFilterDialogOpen} onClose={() => setIsFilterDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogContent sx={{ padding: '25px' }}>
          {/* Category Filter */}
          <Typography style={{ fontSize: '18px' }} fontWeight="bold" gutterBottom>
            Category
          </Typography>
          <FormGroup>
            <FormControlLabel
              control={
                <Checkbox style={{ color: '#491d74' }}
                  checked={tempFilterCategory === 'All'}
                  onChange={() => setTempFilterCategory('All')}
                  indeterminate={filterCategory !== 'All' && filterCategory !== 'none'}
                  disabled={false}
                />
              }
              label="All"
            />
            {categories.slice(1).map((option) => (
              <FormControlLabel
                key={option.value}
                control={
                  <Checkbox style={{ color: '#491d74' }}
                    checked={tempFilterCategory === option.value}
                    onChange={() => setTempFilterCategory(option.value)}
                  />
                }
                label={option.label}
              />
            ))}
          </FormGroup>

          {/* Sort By Filter */}
          <Typography style={{ fontSize: '18px' }} fontWeight="bold" gutterBottom>
            Sort By
          </Typography>
          <FormGroup>
            <FormControlLabel
              control={
                <Checkbox style={{ color: '#491d74' }}
                  checked={tempSortOrder === 'All'}
                  onChange={() => setTempSortOrder('All')}
                  indeterminate={sortOrder !== 'All' && sortOrder !== 'none'}
                  disabled={false}
                />
              }
              label="All"
            />
            {sortOptions.slice(1).map((option) => (
              <FormControlLabel
                key={option.value}
                control={
                  <Checkbox style={{ color: '#491d74' }}
                    checked={tempSortOrder === option.value}
                    onChange={() => setTempSortOrder(option.value)}
                  />
                }
                label={option.label}
              />
            ))}
          </FormGroup>
        </DialogContent>


        <DialogActions>
          <Button onClick={() => setIsFilterDialogOpen(false)} style={{ backgroundColor: 'gray', color: 'white' }} variant="contained">
            Cancel
          </Button>
          <Button
            onClick={() => {
              setFilterCategory(tempFilterCategory);
              setSortOrder(tempSortOrder);
              setIsFilterDialogOpen(false);
            }}
            style={{ backgroundColor: '#491d74', color: '#FFFFFF' }}
            variant="contained"
          >
            Apply
          </Button>
        </DialogActions>
      </Dialog>
    </div>
    </>
  );
};

export default DashboardPage;