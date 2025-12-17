"use client";

import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { 
  FaArrowUp, 
  FaTags, 
  FaMapMarkerAlt, 
  FaSearch, 
  FaUndo, 
  FaFilter 
} from 'react-icons/fa';
import { supabase } from '../../lib/supabaseClient';
import { 
  Box, 
  DialogTitle,
  IconButton,
  Button, 
  Stack,
  Dialog, 
  DialogContent, 
  DialogActions, 
  TextField, 
  MenuItem,
  InputAdornment,
} from '@mui/material'; 
import StudentLayout from '../../components/studentLayout'; 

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
];

const sortOptions = [
  { label: 'All', value: 'All' },
  { label: 'Most Upvoted', value: 'most_upvoted' },
  { label: 'Oldest First', value: 'oldest' },
  { label: 'Newest First', value: 'newest' },
];

const DashboardPage: React.FC = () => {
    const router = useRouter(); 
    
    // AUTHENTICATION STATE
    const [authLoading, setAuthLoading] = useState(true);

    // UI STATE
    const [isMobile, setIsMobile] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('All');
    const [sortOrder, setSortOrder] = useState('All');
    const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
    const [tempFilterCategory, setTempFilterCategory] = useState('All');
    const [tempSortOrder, setTempSortOrder] = useState('All');

    // DATA STATE
    const [complaints, setComplaints] = useState<any[]>([]);
    const [userVotes, setUserVotes] = useState<{ [id: number]: boolean }>({});
    const [hoveredUpvote, setHoveredUpvote] = useState<{ [id: number]: boolean }>({});

    // --- 1. SESSION CHECK ---
    useEffect(() => {
        const checkUser = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) {
                router.push("/"); 
            } else {
                setAuthLoading(false);
            }
        };
        checkUser();
    }, [router]);

    // --- 2. FETCH COMPLAINTS ---
    useEffect(() => {
        if (authLoading) return;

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
    }, [authLoading]);

    // --- 3. RESPONSIVENESS & LOCAL STORAGE ---
    useEffect(() => {
        const storedVotes = localStorage.getItem('complaintVotes');
        if (storedVotes) {
            setUserVotes(JSON.parse(storedVotes));
        }

        const handleResize = () => {
            setIsMobile(window.innerWidth < 768);
        };

        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        localStorage.setItem('complaintVotes', JSON.stringify(userVotes));
    }, [userVotes]);

    // --- LOGIC FUNCTIONS ---
    const handleUpvote = async (complaintId: number, currentVotesCount: number) => {
        const hasUpvoted = userVotes[complaintId];
        setUserVotes(prev => ({ ...prev, [complaintId]: !hasUpvoted }));

        const newCount = hasUpvoted ? currentVotesCount - 1 : currentVotesCount + 1;
        const { error } = await supabase
            .from('complaint_form')
            .update({ complaint_upvote: newCount })
            .eq('id', complaintId);

        if (error) {
            setUserVotes(prev => ({ ...prev, [complaintId]: hasUpvoted }));
        } else {
            setComplaints(prev => prev.map(c => c.id === complaintId ? { ...c, complaint_upvote: newCount } : c));
        }
    };

    const getTimeAgoString = (createdAt: string) => {
        const diffMs = new Date().getTime() - new Date(createdAt).getTime();
        const seconds = Math.floor(diffMs / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (seconds < 60) return 'created just now';
        if (minutes < 60) return `created ${minutes}m ago`;
        if (hours < 24) return `created ${hours}h ago`;
        return `created ${days}d ago`;
    };

    // --- FILTERING & SORTING ---
    const filteredComplaints = complaints.filter((c) => {
        const matchesSearch = 
            c.complaint_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.complaint_category.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.complaint_desc.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = filterCategory === 'All' || c.complaint_category === filterCategory;
        return matchesSearch && matchesCategory;
    });

    const sortedComplaints = [...filteredComplaints].sort((a, b) => {
        if (sortOrder === 'most_upvoted') return b.complaint_upvote - a.complaint_upvote;
        if (sortOrder === 'oldest') return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    const purpleInputSx = {
        '& .MuiOutlinedInput-root': {
            borderRadius: '50px', 
            '&.Mui-focused fieldset': { borderColor: '#491d74 !important' },
        },
        '& .MuiInputLabel-root.Mui-focused': { color: '#491d74 !important' }
    };

    if (authLoading) return <div className="flex h-screen items-center justify-center">Verifying session...</div>;

    return (
        <StudentLayout>
            <h1 className="text-2xl font-bold mb-4">Dashboard</h1>

            {/* Search and Filters */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 4 }}>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                    <TextField
                        variant="outlined"
                        size="small"
                        placeholder="Search complaints..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        InputProps={{
                            startAdornment: (<InputAdornment position="start"><FaSearch /></InputAdornment>),
                        }}
                        sx={{ flexGrow: 1, ...purpleInputSx }}
                    />
                    {!isMobile ? (
                        <>
                            <TextField
                                select size="small" label="Category"
                                value={filterCategory}
                                onChange={(e) => setFilterCategory(e.target.value)}
                                sx={{ minWidth: 150, ...purpleInputSx }}
                            >
                                {categories.map(opt => <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>)}
                            </TextField>
                            <Button 
                                variant="contained" 
                                onClick={() => {setSearchTerm(''); setFilterCategory('All'); setSortOrder('All');}}
                                sx={{ borderRadius: '50px', bgcolor: '#491d74', textTransform: 'none', px: 3 }}
                            >
                                Reset
                            </Button>
                        </>
                    ) : (
                        <IconButton onClick={() => setIsFilterDialogOpen(true)} sx={{ border: '1px solid #ccc' }}>
                            <FaFilter size={18} />
                        </IconButton>
                    )}
                </Box>
            </Box>

            {/* Complaints List */}
            {sortedComplaints.length === 0 ? (
                <p className="text-gray-500">No complaints found matching your criteria.</p>
            ) : (
                sortedComplaints.map((complaint) => (
                    <div key={complaint.complaint_id} style={{ border: '1px solid #ccc', borderRadius: '12px', padding: '20px', marginBottom: '20px', background: 'white' }}>
                        <h2 className="text-xl font-semibold">{complaint.complaint_title}</h2>
                        <div style={{ display: 'flex', gap: '15px', color: 'gray', margin: '10px 0', fontSize: '14px' }}>
                            <span className="flex items-center gap-1"><FaTags /> {complaint.complaint_category}</span>
                            <span className="flex items-center gap-1"><FaMapMarkerAlt /> {complaint.complaint_location}</span>
                        </div>
                        <p className="my-3 text-gray-700">{complaint.complaint_desc}</p>
                        
                        {/* THE IMAGE FEATURE */}
                        {complaint.complaint_media_url && (
                            <div style={{ 
                                marginTop: '15px', 
                                marginBottom: '15px', 
                                borderRadius: '10px', 
                                backgroundColor: '#f9f9f9', 
                                display: 'flex', 
                                justifyContent: 'center',
                                border: '1px solid #eee',
                                overflow: 'hidden'
                            }}>
                                <img 
                                    src={complaint.complaint_media_url} 
                                    alt="Complaint Media" 
                                    style={{ maxWidth: '100%', maxHeight: '400px', objectFit: 'contain' }} 
                                />
                            </div>
                        )}
                        
                        <div className="flex justify-between items-center mt-4">
                            <div className="flex items-center gap-3">
                                <button
                                    onMouseEnter={() => setHoveredUpvote(prev => ({ ...prev, [complaint.id]: true }))}
                                    onMouseLeave={() => setHoveredUpvote(prev => ({ ...prev, [complaint.id]: false }))}
                                    onClick={() => handleUpvote(complaint.id, complaint.complaint_upvote)}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: '8px',
                                        backgroundColor: userVotes[complaint.id] ? '#fef08a' : '#f3f4f6',
                                        padding: '8px 16px', borderRadius: '50px', border: '1px solid #ddd', cursor: 'pointer',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    <FaArrowUp color={userVotes[complaint.id] ? 'black' : 'gray'} />
                                    <span className="font-bold">{complaint.complaint_upvote}</span>
                                </button>
                                {userVotes[complaint.id] && (
                                    <span className="text-xs text-green-600 font-semibold italic">Upvoted!</span>
                                )}
                            </div>
                            <span className="text-sm text-gray-400">{getTimeAgoString(complaint.created_at)}</span>
                        </div>
                    </div>
                ))
            )}

            {/* Mobile Filter Dialog */}
            <Dialog open={isFilterDialogOpen} onClose={() => setIsFilterDialogOpen(false)} fullWidth>
                <DialogTitle>Filter & Sort</DialogTitle>
                <DialogContent>
                    <Stack spacing={3} sx={{ mt: 1 }}>
                        <TextField
                            select label="Category"
                            value={tempFilterCategory}
                            onChange={(e) => setTempFilterCategory(e.target.value)}
                            fullWidth sx={purpleInputSx}
                        >
                            {categories.map(opt => <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>)}
                        </TextField>
                        <TextField
                            select label="Sort By"
                            value={tempSortOrder}
                            onChange={(e) => setTempSortOrder(e.target.value)}
                            fullWidth sx={purpleInputSx}
                        >
                            {sortOptions.map(opt => <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>)}
                        </TextField>
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setIsFilterDialogOpen(false)}>Cancel</Button>
                    <Button variant="contained" onClick={() => {
                        setFilterCategory(tempFilterCategory);
                        setSortOrder(tempSortOrder);
                        setIsFilterDialogOpen(false);
                    }} sx={{ bgcolor: '#491d74' }}>Apply</Button>
                </DialogActions>
            </Dialog>
        </StudentLayout>
    );
};

export default DashboardPage;

//--------------------------------------------------------------------------------------------

//ORIGINAL CODE

// "use client";

// import { useRouter } from 'next/navigation';
// import React, { useEffect, useState } from 'react';
// import { FaBars, FaArrowUp, FaTags, FaMapMarkerAlt, FaUserCircle, FaBell, FaSignOutAlt, FaTachometerAlt, FaPlus, FaHistory, FaClipboardList, FaCogs, FaSearch, FaUndo, FaFilter } from 'react-icons/fa';
// import { usePathname } from 'next/navigation';
// import { supabase } from '../../lib/supabaseClient';
// import { 
//   Box, 
//   useMediaQuery,
//   DialogTitle,
//   IconButton,
//   Button, 
//   Stack,
//   Dialog, 
//   DialogContent, 
//   DialogActions, 
//   Typography,
//   FormGroup,
//   FormControlLabel,
//   Checkbox,
//   TextField, 
//   MenuItem,
//   InputAdornment,
// } from '@mui/material'; 
// import { grey } from '@mui/material/colors'; 
// import { DataGrid, GridRenderCellParams, GridColDef, GridSortModel } from '@mui/x-data-grid';
// import StudentLayout from '../../components/studentLayout'; 


// const categories = [
//   { value: 'All', label: 'All' },  
//   { value: 'Electrical', label: 'Electrical' },
//   { value: 'Plumbing', label: 'Plumbing' },
//   { value: 'Furniture', label: 'Furniture' },
//   { value: 'Locksmith', label: 'Locksmith' },
//   { value: 'Network', label: 'Network' },
//   { value: 'Application', label: 'Application' },
//   { value: 'General', label: 'General' },
//   { value: 'Pest', label: 'Pest' }
// ]

// const sortOptions = [
//   { label: 'All', value: 'All' },
//   { label: 'Most Upvoted', value: 'most_upvoted' },
//   { label: 'Oldest First', value: 'oldest' },
//   { label: 'Newest First', value: 'newest' },
// ];

// const DashboardPage: React.FC = () => {
//   const router = useRouter(); 
//     const [isSidebarOpen, setSidebarOpen] = useState(false);
//     const [isMobile, setIsMobile] = useState(false);
//     const headerHeight = 60; 
//     const [isVerySmallScreen, setIsVerySmallScreen] = useState(false);
//     const [hoveredIcon, setHoveredIcon] = React.useState<string | null>(null);
    
  
//     const purpleInputSx = {
//     '& .MuiOutlinedInput-root': {
//       borderRadius: '50px', 
//       '&.Mui-focused fieldset': {
//         borderColor: '#491d74 !important', 
//       },
//     },
//     '& .MuiInputLabel-root.Mui-focused': {
//       color: '#491d74 !important', 
//     }
//   };

//    const filterInputSx = {
//     '& .MuiOutlinedInput-root': {
//       borderRadius: '50px',
//       '&:hover fieldset': { borderColor: '#B0B0B0' },
//       '&.Mui-focused fieldset': { borderColor: '#491d74' },
//     },
//     '& .MuiInputLabel-root.Mui-focused': { color: '#491d74' },
//   };

//    const filterMenuItemSx = {
//     '&.Mui-selected': {
//         backgroundColor: '#e0e0e0 !important', 
//         '&:hover': { backgroundColor: '#d5d5d5 !important' }
//     },
//     '&:hover': { backgroundColor: '#f5f5f5' }
//   };
  
//     // COPY THISS
//     // Toggle sidebar on small screens
//     const toggleSidebar = () => {
//       setSidebarOpen(prev => !prev);
//     };
//     const [hoveredMenuItem, setHoveredMenuItem] = useState<string | null>(null);
//     const pathname = usePathname();

//   const [gridKey, setGridKey] = useState(0);
  
//     const handleSidebarToggle = () => {
//       setSidebarOpen(prev => !prev);
//       setGridKey(prev => prev + 1); // force remount
//     };

//     const getTimeAgoString = (createdAt: string) => {
//       const createdDate = new Date(createdAt);
//       const now = new Date();
//       const diffMs = now.getTime() - createdDate.getTime();

//       const seconds = Math.floor(diffMs / 1000);
//       const minutes = Math.floor(seconds / 60);
//       const hours = Math.floor(minutes / 60);
//       const days = Math.floor(hours / 24);
//       const months = Math.floor(days / 30);
//       const years = Math.floor(days / 365);

//       if (seconds < 60) {
//         return 'created just now';
//       } else if (minutes < 60) {
//         return `created ${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
//       } else if (hours < 24) {
//         return `created ${hours} hour${hours !== 1 ? 's' : ''} ago`;
//       } else if (days < 30) {
//         return `created ${days} day${days !== 1 ? 's' : ''} ago`;
//       } else if (months < 12) {
//         return `created ${months} month${months !== 1 ? 's' : ''} ago`;
//       } else {
//         return `created ${years} year${years !== 1 ? 's' : ''} ago`;
//       }
//     };

//     const [searchTerm, setSearchTerm] = useState('');
//     const [filterCategory, setFilterCategory] = useState('All'); // or 'all'
//     const [sortOrder, setSortOrder] = useState('All');
//     const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
//     const [tempFilterCategory, setTempFilterCategory] = useState('All');
//     const [tempSortOrder, setTempSortOrder] = useState('All'); // options: all, most_upvoted, oldest, newest


//   //dashboard page main content constants
//   const [complaints, setComplaints] = useState<any[]>([]);

//   useEffect(() => {
//     const fetchComplaints = async () => {
//       const { data, error } = await supabase
//         .from('complaint_form')
//         .select('*')
//         .eq('complaint_is_private', false)
//         .order('created_at', { ascending: false });
      
//       if (error) {
//         console.error('Error fetching complaints:', error);
//       } else {
//         setComplaints(data || []);
//       }
//     };

//     fetchComplaints();
//   }, []);

//   // Track which complaints the user has upvoted
//   const [userVotes, setUserVotes] = useState<{ [id: number]: boolean }>({});
//   const [hoveredUpvote, setHoveredUpvote] = useState<{ [id: number]: boolean }>({});

//   // Load user votes from local storage on mount
//   useEffect(() => {
//     const storedVotes = localStorage.getItem('complaintVotes');
//     if (storedVotes) {
//       setUserVotes(JSON.parse(storedVotes));
//     }
//   }, []);

//   // Save user votes to local storage whenever it changes
//   useEffect(() => {
//     localStorage.setItem('complaintVotes', JSON.stringify(userVotes));
//   }, [userVotes]);

//   const handleUpvote = async (complaintId: number, currentVotesCount: number) => {
//     const hasUpvoted = userVotes[complaintId];

//     // Optimistically update local state
//     setUserVotes(prev => ({ ...prev, [complaintId]: !hasUpvoted }));

//     // Update database
//     const newCount = hasUpvoted ? currentVotesCount - 1 : currentVotesCount + 1;

//     const { error } = await supabase
//       .from('complaint_form')
//       .update({ complaint_upvote: newCount })
//       .eq('id', complaintId);

//     if (error) {
//       console.error('Error updating upvote:', error);
//       // Revert local state if error occurs
//       setUserVotes(prev => ({ ...prev, [complaintId]: hasUpvoted }));
//     } else {
//       // Update the local complaints list to reflect new count
//       setComplaints(prevComplaints =>
//         prevComplaints.map(c =>
//           c.id === complaintId ? { ...c, complaint_upvote: newCount } : c
//         )
//       );
//     }
//   };

//   // Helper to get user ID (local)
//   const getUserId = () => {
//     let userId = localStorage.getItem('anon_user_id');
//     if (!userId) {
//       userId = crypto.randomUUID();
//       localStorage.setItem('anon_user_id', userId);
//     }
//     return userId;
//   };

//   const filteredComplaints = complaints.filter((complaint) => {
//   const matchesSearch =
//     complaint.complaint_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     complaint.complaint_category.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     complaint.complaint_desc.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     complaint.complaint_location.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     String(complaint.id).includes(searchTerm);

//   const matchesCategory =
//     !filterCategory || filterCategory === 'All' || complaint.complaint_category === filterCategory;

  
//   return matchesSearch && matchesCategory;
// });

// const sortedComplaints = [...filteredComplaints];

//   switch (sortOrder) {
//     case 'most_upvoted':
//       sortedComplaints.sort((a, b) => b.complaint_upvote - a.complaint_upvote);
//       break;
//     case 'oldest':
//       sortedComplaints.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
//       break;
//     case 'newest':
//       sortedComplaints.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
//       break;
//     default:
//       // default order (most recent first)
//       sortedComplaints.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
//       break;
//   }



//   // Detect window size for responsiveness
//   useEffect(() => {
//       // Handle resize
//       const handleResize = () => {
//         const width = window.innerWidth;
//           if (width < 768) {
//             setIsMobile(true);
//           } else {
//             setIsMobile(false);
//           }
//           setIsVerySmallScreen(width < 480); // For example, less than 480px is very small
//         };


//     handleResize();
//     window.addEventListener('resize', handleResize);
//     return () => window.removeEventListener('resize', handleResize);
//   }, []);

//   return (
//     <StudentLayout>
//           <h1>Dashboard</h1>

//           <Box
//             sx={{
//               display: 'flex',
//               flexDirection: 'column',
//               flexWrap: 'wrap',
//               gap: 2,
//               mb: 2,
//               mt: 2.75
//             }}
//           >
//             {!isMobile && (
//               <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', borderRadius: '50px' }}>
//                 {/* Search Box */}
//                 <TextField
//                   variant="outlined"
//                   size="small"
//                   placeholder="Search by title, ID, category..."
//                   value={searchTerm}
//                   onChange={(e) => setSearchTerm(e.target.value)}
//                   InputProps={{
//                     startAdornment: (
//                       <InputAdornment position="start">
//                         <FaSearch size={20} color="grey" />
//                       </InputAdornment>
//                     ),
//                   }}
//                   sx={{
//                     flexGrow: 1,
//                     minWidth: '200px',
//                     ...purpleInputSx,
//                     borderRadius: '50px', // this affects the outer container
                    
//                   }}

//                 />

//                 {/* Category Filter */}
//                 <TextField
//                   select
//                   size="small"
//                   label="Category"
//                   value={filterCategory}
//                   onChange={(e) => setFilterCategory(e.target.value)}
//                   sx={{ minWidth: 180, borderRadius: '50px',
//                     ...purpleInputSx,
//                      }}
//                 >
//                   {categories.map((option) => (
//                     <MenuItem key={option.value} value={option.value}>
//                       {option.label}
//                     </MenuItem>
//                   ))}
//                 </TextField>

//                 <TextField
//                   select
//                   size="small"
//                   label="Sort By"
//                   value={sortOrder}
//                   onChange={(e) => setSortOrder(e.target.value)}
//                   sx={{ minWidth: 180, borderRadius: '50px',
//                     ...purpleInputSx,
//                      }}
//                 >
//                   {sortOptions.map((option) => (
//                     <MenuItem key={option.value} value={option.value}>
//                       {option.label}
//                     </MenuItem>
//                   ))}
//                 </TextField>

//                 {/* Reset Button */}
//                 <Button
//                   variant="contained"
//                   size="small"
//                   onClick={() => {
//                     setSearchTerm('');
//                     setFilterCategory('All');
//                     setSortOrder('All');
//                   }}
//                   startIcon={<FaUndo size={20} />}
//                   sx={{
//                     borderRadius: '50px', 
//                     height: '40px', 
//                     backgroundColor: '#491d74', 
//                     color: '#FFFFFF', 
//                     typography: 'body1', 
//                     textTransform: 'none', 
//                     '&:hover': {
//                       backgroundColor: '#371554' 
//                     }
//                   }}
//                 >
//                   Reset Filter
//                 </Button>
//               </Box>
//             )}

//             {/* Small screen filters (optional, same as above, adapted for mobile) */}
//             {isMobile && (
//               <Box sx={{ display: 'flex', gap: 2, width: '100%', alignItems: 'center' }}>
//                 {/* Search Box for mobile */}
//                 <TextField
//                   variant="outlined"
//                   size="small"
//                   placeholder="Search..."
//                   value={searchTerm}
//                   onChange={(e) => setSearchTerm(e.target.value)}
//                   InputProps={{
//                     startAdornment: (
//                       <InputAdornment position="start">
//                         <FaSearch size={20} color="grey" />
//                       </InputAdornment>
//                     ),
//                   }}
//                   sx={{ 
//                     ...purpleInputSx,

//                     flexGrow: 1, width: 'auto',
//                     borderRadius: '50px', // this affects the outer container
                    
//                    }}
//                 />
//                 {/* filters */}
//                 <IconButton
//                  onClick={() => {
//                     setTempFilterCategory(filterCategory);
//                     setTempSortOrder(sortOrder);
//                     setIsFilterDialogOpen(true);
//                   }}
                  
//                   sx={{
//                     border: '1px solid rgba(0, 0, 0, 0.23)',
//                     borderRadius: '50%',
//                     height: 40,
//                     width: 40,
//                     color: 'text.secondary'
//                   }}
//                   aria-label="filter"
//                  >
//                     <FaFilter size={20} />
//                 </IconButton> 
//                 {/* Reset Button for mobile */}
//                 <IconButton
//                   onClick={() => {
//                     setSearchTerm('');
//                     setFilterCategory('All');
//                     setSortOrder('All');
//                   }}
//                   sx={{
//                     borderRadius: '50%',
//                     height: 40,
//                     width: 40,
//                     backgroundColor: '#491d74',
//                     color: '#FFFFFF',
//                     '&:hover': { backgroundColor: '#371554' },
//                   }}
//                 >
//                   <FaUndo size={20} />
//                 </IconButton>
//               </Box>
//             )}
//           </Box>
//         {complaints.length === 0 ? (
//           <p>Nothing to display.</p>
//         ) : (
//           sortedComplaints.map((complaint) => {
//             const userHasUpvoted = userVotes[complaint.id] || false;
//             return (
//             <div key={complaint.id} style={{
//               border: '1px solid #ccc',
//               borderRadius: '8px',
//               padding: '15px',
//               marginTop: '15px',
//               backgroundColor: 'transparent',
//             }}>
//               <h2>{complaint.complaint_title}</h2>
//               <div style={{ display: 'flex', gap: '20px', marginTop: '10px', marginBottom: '10px' }}>
//                 {/* Category with icon */}
//                 <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontStyle: 'italic', color: 'gray' }}>
//                   <FaTags size={20} color='gray'/>
//                   <span>{complaint.complaint_category}</span>
//                 </div>
//                 {/* Location with icon */}
//                 <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontStyle: 'italic', color: 'gray' }}>
//                   <FaMapMarkerAlt size={20} color='gray'/>
//                   <span>{complaint.complaint_location}</span>
//                 </div>
//               </div>
//               <div style={{marginBottom: '10px'}}>
//                 <p>{complaint.complaint_desc}</p>
//               </div>
//               {complaint.complaint_media_url && (
//                 <div style={{ marginLeft: '20px', marginRight: '20px', borderRadius: '10px', backgroundColor: '#ccc', maxHeight: 'auto', maxWidth: 'auto', justifyContent: 'center', display: 'flex', marginTop: '10px'}}
//                 >
//                 {complaint.complaint_media_url && (
//                   <img src={complaint.complaint_media_url} alt="Complaint Media" style={{ maxWidth: 'auto', maxHeight: '400px', justifyContent: 'center' }} />
//                 )}
//                 </div>
//               )}
//               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
//                 {/* Upvote Button */}
//                   <div style={{ marginTop: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
//                     <button
//                       onMouseEnter={() => setHoveredUpvote(prev => ({ ...prev, [complaint.id]: true }))}
//                       onMouseLeave={() => setHoveredUpvote(prev => ({ ...prev, [complaint.id]: false }))}
//                       onClick={() => handleUpvote(complaint.id, complaint.complaint_upvote)}
//                       style={{
//                         display: 'flex',
//                         alignItems: 'center',
//                         backgroundColor: hoveredUpvote[complaint.id]
//                           ? userVotes[complaint.id]
//                             ? '#e9d564ff' // Darker yellow for hovered yellow
//                             : '#dededeff' // Gray if not upvoted
//                           : userVotes[complaint.id]
//                           ? 'var(--color-secondary-yellow)' 
//                           : 'white',
//                         padding: '8px 12px',
//                         border: '1px solid #ccc',
//                         boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
//                         justifyContent: 'center',
//                         alignContent: 'center',
//                         borderRadius: '50px',
//                         cursor: 'pointer',
//                         fontSize: '16px',
//                       }}
//                     >
//                       <FaArrowUp style={{ marginRight: '5px', color: userHasUpvoted ? 'black' : 'gray' }} />
//                       {complaint.complaint_upvote}
//                     </button>
//                     {userVotes[complaint.id] && (
//                       <span style={{ fontSize: '14px', color: 'green' }}>You upvoted this complaint!</span>
//                     )}
//                   </div>
//                   {/* Timestamp */}
//                   <div style={{ fontSize: '14px', color: 'gray', marginTop: '20px' }}>
//                     {getTimeAgoString(complaint.created_at)}
//                   </div>
//               </div>

//             </div>
//             );
//           })
//         )}


//       <Dialog open={isFilterDialogOpen} onClose={() => setIsFilterDialogOpen(false)} maxWidth="sm" fullWidth>
//         <DialogTitle sx={{ typography: 'h6' }}>Filters</DialogTitle>
//         <DialogContent>
//             <Stack spacing={2} sx={{ pt: 1 }}>
//               <TextField
//                 select
//                 label="Category"
//                 size="small"
//                 value={tempFilterCategory}
//                 onChange={(e) => setTempFilterCategory(e.target.value)}
//                 sx={{ ...purpleInputSx, width: '100%' }}
//               >
//                 {categories.map((option) => (
//                 <MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>
//                   {option.label}
//                 </MenuItem>
//                 ))}
//               </TextField>

//               <TextField
//                 select
//                 label="Sort By"
//                 size="small"
//                 value={tempSortOrder}
//                 onChange={(e) => setTempSortOrder(e.target.value)}
//                 sx={{ ...purpleInputSx, width: '100%' }}
//               >
//                 {sortOptions.map((option) => (
//                   <MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>
//                     {option.label}
//                   </MenuItem>
//                 ))}
//               </TextField>
//             </Stack>
//           </DialogContent>


//         <DialogActions sx={{ justifyContent: 'flex-end', padding: '16px 24px' }}>
//           <Button onClick={() => setIsFilterDialogOpen(false)} 
//           sx={{ color: 'gray', marginRight: 1, borderRadius: '50px', textTransform: 'none' }}
//           >
//             Cancel
//           </Button>
//           <Button
//             onClick={() => {
//               setFilterCategory(tempFilterCategory);
//               setSortOrder(tempSortOrder);
//               setIsFilterDialogOpen(false);
//             }}
//             variant="contained" 
//                 sx={{ 
//                   bgcolor: '#491d74', 
//                   borderRadius: '50px', 
//                   textTransform: 'none',
//                 }}
//           >
//             Apply
//           </Button>
//         </DialogActions>
//       </Dialog>
//     </StudentLayout>
//   );
// };

// export default DashboardPage;