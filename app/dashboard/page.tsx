"use client";

import { useRouter } from 'next/navigation';
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { 
  FaArrowUp, FaTags, FaMapMarkerAlt, FaSearch, FaUndo, FaFilter 
} from 'react-icons/fa';
import { supabase } from '../../lib/supabaseClient';
import { 
  Box, IconButton, Button, Stack, Dialog, 
  DialogContent, DialogActions, TextField, MenuItem, InputAdornment, DialogTitle 
} from '@mui/material'; 
import StudentLayout from '../../components/studentLayout';

// --- TYPES ---
interface Complaint {
  complaint_id: number;
  complaint_title: string;
  complaint_desc: string;
  complaint_category: string;
  complaint_location: string;
  complaint_media_url?: string;
  vote_count: number; // This is the new column from SQL
  created_at: string;
  hasUpvoted: boolean; // Calculated on client
}

// --- CONSTANTS ---
const CATEGORIES = [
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

const SORT_OPTIONS = [
  { label: 'All', value: 'All' },
  { label: 'Most Upvoted', value: 'most_upvoted' },
  { label: 'Oldest First', value: 'oldest' },
  { label: 'Newest First', value: 'newest' },
];

const purpleInputSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '50px', 
    '&.Mui-focused fieldset': { borderColor: '#491d74 !important' },
  },
  '& .MuiInputLabel-root.Mui-focused': { color: '#491d74 !important' }
};

// --- SUB-COMPONENT: Complaint Card ---
const ComplaintCard = React.memo(({ complaint, onToggleUpvote }: { complaint: Complaint, onToggleUpvote: (id: number, status: boolean) => void }) => {
  
  const getTimeAgoString = (createdAt: string) => {
    const diffMs = new Date().getTime() - new Date(createdAt).getTime();
    const minutes = Math.floor(diffMs / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  return (
    <div className="bg-white border border-gray-300 rounded-xl p-5 mb-5 shadow-sm hover:shadow-md transition-shadow">
      <h2 className="text-xl font-semibold text-gray-800">{complaint.complaint_title}</h2>
      
      <div className="flex gap-4 text-gray-500 text-sm my-2">
        <span className="flex items-center gap-1"><FaTags /> {complaint.complaint_category}</span>
        <span className="flex items-center gap-1"><FaMapMarkerAlt /> {complaint.complaint_location}</span>
      </div>

      <p className="my-3 text-gray-700 leading-relaxed">{complaint.complaint_desc}</p>

      {complaint.complaint_media_url && (
        <div className="mt-4 mb-4 bg-gray-50 rounded-lg flex justify-center border border-gray-100 overflow-hidden h-64">
          <img 
            src={complaint.complaint_media_url} 
            alt="Complaint Attachment" 
            className="h-full w-full object-contain" 
          />
        </div>
      )}

      <div className="flex justify-between items-center mt-4 border-t pt-3 border-gray-100">
        <button
          onClick={() => onToggleUpvote(complaint.complaint_id, complaint.hasUpvoted)}
          className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all duration-200 ${
            complaint.hasUpvoted 
              ? 'bg-yellow-100 border-yellow-200 hover:bg-yellow-200' 
              : 'bg-gray-100 border-gray-200 hover:bg-gray-200'
          }`}
        >
          <FaArrowUp className={complaint.hasUpvoted ? "text-black" : "text-gray-500"} />
          <span className="font-bold text-gray-800">{complaint.vote_count}</span>
        </button>
        <span className="text-xs text-gray-400 font-medium">
          {getTimeAgoString(complaint.created_at)}
        </span>
      </div>
    </div>
  );
});

// --- MAIN PAGE COMPONENT ---
const DashboardPage: React.FC = () => {
  const router = useRouter(); 
  
  // State
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  
  // UI State
  const [isMobile, setIsMobile] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [sortOrder, setSortOrder] = useState('All');
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
  const [tempFilter, setTempFilter] = useState({ category: 'All', sort: 'All' });

  // 1. INITIAL FETCH
  useEffect(() => {
    let mounted = true;

    const initialize = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        router.replace("/");
        return;
      }

      const userId = session.user.id;
      if (mounted) setCurrentUserId(userId);

      // Fetch complaints AND check if I voted
      const { data, error } = await supabase
        .from('complaint_form')
        .select(`
          *,
          complaint_votes (user_id)
        `)
        .eq('complaint_is_private', false)
        .order('created_at', { ascending: false });

      if (!error && data && mounted) {
        const formatted: Complaint[] = data.map((c: any) => ({
          ...c,
          // If the nested array has my ID, I liked it
          hasUpvoted: c.complaint_votes?.some((v: any) => v.user_id === userId)
        }));
        setComplaints(formatted);
      }
      if (mounted) setLoading(false);
    };

    initialize();
    
    // Mobile check
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => {
      mounted = false;
      window.removeEventListener('resize', handleResize);
    };
  }, [router]);

// 2. REAL-TIME HANDLER
  useEffect(() => {
    if (!currentUserId) return;

    const channel = supabase
      .channel('dashboard_updates')
      
      // A. Listen for count changes (from the Trigger we made)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'complaint_form' }, (payload) => {
        const newComplaint = payload.new as Complaint;
        setComplaints(prev => prev.map(c => {
          if (c.complaint_id === newComplaint.complaint_id) {
            return {
              ...c,
              vote_count: newComplaint.vote_count, // Update the count for everyone!
              // IMPORTANT: Keep existing hasUpvoted status, don't overwrite it with DB data
              // because the DB update event doesn't know who "I" am.
              hasUpvoted: c.hasUpvoted 
            };
          }
          return c;
        }));
      })

      // B. Listen for insertions (new complaints)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'complaint_form' }, (payload) => {
        if (!payload.new.complaint_is_private) {
            setComplaints(prev => [{ ...payload.new, hasUpvoted: false } as Complaint, ...prev]);
        }
      })

      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [currentUserId]);


  // 3. HANDLE UPVOTE LOGIC
  const handleToggleUpvote = async (complaintId: number, currentHasUpvoted: boolean) => {
    if (!currentUserId) return;

    // A. Optimistic UI Update (Instant feedback)
    setComplaints(prev => prev.map(c => {
      if (c.complaint_id === complaintId) {
        return {
          ...c,
          hasUpvoted: !currentHasUpvoted,
          // We assume the DB trigger will work, but we update UI instantly to avoid lag
          vote_count: currentHasUpvoted ? c.vote_count - 1 : c.vote_count + 1
        };
      }
      return c;
    }));

    // B. Database Update (The Trigger will handle the counting)
    if (currentHasUpvoted) {
      // Remove vote
      await supabase.from('complaint_votes')
        .delete()
        .eq('complaint_id', complaintId)
        .eq('user_id', currentUserId);
    } else {
      // Add vote
      await supabase.from('complaint_votes')
        .insert({ complaint_id: complaintId, user_id: currentUserId });
    }
  };

  // 4. FILTERING & SORTING
  const processedComplaints = useMemo(() => {
    let result = complaints.filter(c => {
      const matchesSearch = 
        c.complaint_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.complaint_desc.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = filterCategory === 'All' || c.complaint_category === filterCategory;
      return matchesSearch && matchesCategory;
    });

    return result.sort((a, b) => {
      if (sortOrder === 'most_upvoted') return b.vote_count - a.vote_count;
      if (sortOrder === 'oldest') return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [complaints, searchTerm, filterCategory, sortOrder]);


  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  return (
    <StudentLayout>
      <h1 className="text-2xl font-bold mb-4 text-gray-800">Dashboard</h1>

      {/* SEARCH BAR & FILTERS */}
      <Box sx={{ display: 'flex', gap: 2, mb: 4, mt: 3, alignItems: 'center' }}>
        <TextField
          variant="outlined" size="small" placeholder="Search complaints..."
          value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (<InputAdornment position="start"><FaSearch color="gray" /></InputAdornment>),
          }}
          sx={{ flexGrow: 1, ...purpleInputSx }}
        />

        {!isMobile ? (
          <>
            <TextField
              select size="small" label="Category" value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              sx={{ minWidth: 150, ...purpleInputSx }}
            >
              {CATEGORIES.map(opt => <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>)}
            </TextField>

            <TextField
              select size="small" label="Sort By" value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              sx={{ minWidth: 150, ...purpleInputSx }}
            >
              {SORT_OPTIONS.map(opt => <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>)}
            </TextField>

            <Button
              variant="contained"
              onClick={() => { setSearchTerm(""); setFilterCategory("All"); setSortOrder("All"); }}
              startIcon={<FaUndo />}
              sx={{ borderRadius: "50px", bgcolor: "#491d74", textTransform: "none", height: "40px" }}
            >
              Reset
            </Button>
          </>
        ) : (
          <IconButton onClick={() => setIsFilterDialogOpen(true)} sx={{ border: "1px solid #ccc" }}>
            <FaFilter size={18} />
          </IconButton>
        )}
      </Box>

      {/* LIST OF COMPLAINTS */}
      <div className="flex flex-col">
        {processedComplaints.length === 0 ? (
          <div className="text-center py-10 text-gray-500">No complaints found.</div>
        ) : (
          processedComplaints.map(complaint => (
            <ComplaintCard 
              key={complaint.complaint_id} 
              complaint={complaint} 
              onToggleUpvote={handleToggleUpvote} 
            />
          ))
        )}
      </div>

      {/* MOBILE FILTER DIALOG */}
      <Dialog open={isFilterDialogOpen} onClose={() => setIsFilterDialogOpen(false)} fullWidth>
        <DialogTitle>Filter & Sort</DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 1 }}>
            <TextField
              select label="Category" value={tempFilter.category}
              onChange={(e) => setTempFilter({ ...tempFilter, category: e.target.value })}
              fullWidth sx={purpleInputSx}
            >
               {CATEGORIES.map(opt => <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>)}
            </TextField>
            <TextField
              select label="Sort By" value={tempFilter.sort}
              onChange={(e) => setTempFilter({ ...tempFilter, sort: e.target.value })}
              fullWidth sx={purpleInputSx}
            >
               {SORT_OPTIONS.map(opt => <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>)}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsFilterDialogOpen(false)}>Cancel</Button>
          <Button 
            variant="contained" 
            onClick={() => {
              setFilterCategory(tempFilter.category);
              setSortOrder(tempFilter.sort);
              setIsFilterDialogOpen(false);
            }} 
            sx={{ bgcolor: "#491d74" }}
          >
            Apply
          </Button>
        </DialogActions>
      </Dialog>
    </StudentLayout>
  );
};

export default DashboardPage;