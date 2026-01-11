"use client";
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Button, TextField, InputAdornment, MenuItem, IconButton, Tooltip } from '@mui/material';
import { FaSearch, FaUndo, FaFilter } from 'react-icons/fa';
import { GridSortModel } from '@mui/x-data-grid';
import moment from 'moment';

import { supabase } from '../../lib/supabaseClient'; 
import StudentLayout from '../../components/studentLayout'; 
import { Complaint } from './types';
import { periodOptions, categoryOptions, statusOptions, VAR_PURPLE, VAR_HOVER_PURPLE } from './constants';

// Child Components
import ComplaintGrid from './components/ComplaintGrid';
import ComplaintDetailsDialog from './components/ComplaintDetailsDialog';
import ConfirmationDialog from './components/ConfirmationDialog';
import FilterDialog from './components/FilterDialog';

const TrackPage: React.FC = () => {
  const router = useRouter();
  const [authLoading, setAuthLoading] = useState(true); 

  // --- Local Responsive State ---
  const [isMobile, setIsMobile] = useState(false); 
  const [isTablet, setIsTablet] = useState(false);
  const [showResetText, setShowResetText] = useState(true); 

  // --- DATA ---
  const [allComplaints, setAllComplaints] = useState<Complaint[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 5 });

  // --- FILTERS & SEARCH ---
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPeriod, setFilterPeriod] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all'); 
  const [sortModel, setSortModel] = useState<GridSortModel>([]);

  // --- DIALOGS STATE ---
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [tempFilterPeriod, setTempFilterPeriod] = useState('all');
  const [tempFilterCategory, setTempFilterCategory] = useState('all');
  const [tempFilterStatus, setTempFilterStatus] = useState('all');

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  // --- AUTH CHECK ---
  useEffect(() => {
      const checkUser = async () => {
          const { data: { session } } = await supabase.auth.getSession();
          if (!session) {
              router.push("/"); 
          } else {
              const role = session.user.user_metadata?.role || session.user.app_metadata?.role;
              if (role === 'admin') router.push("/adminDashboard"); 
              else setAuthLoading(false);
          }
      };
      checkUser();
  }, [router]);

  // --- RESIZE HANDLER ---
  useEffect(() => {
    const handleResize = () => {
        const width = window.innerWidth;
        document.body.style.overflowX = 'hidden';
        if (width < 768) { setIsMobile(true); setIsTablet(false); setShowResetText(false); } 
        else if (width >= 768 && width < 1100) { setIsMobile(false); setIsTablet(true); setShowResetText(false); } 
        else { setIsMobile(false); setIsTablet(false); setShowResetText(width >= 1450); }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => { window.removeEventListener('resize', handleResize); document.body.style.overflowX = 'auto'; };
  }, []);

  // --- DATA FETCHING ---
  useEffect(() => {
    async function fetchComplaints() {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { setLoading(false); return; }

      const { data, error } = await supabase
        .from('complaint_form')
        .select('*')
        .eq('user_uuid', session.user.id) 
        .order('created_at', { ascending: false });

      if (error) console.error('Error fetching complaints:', error);
      else if (data) setAllComplaints(data as Complaint[]);
      setLoading(false);
    }
    fetchComplaints();
  }, []); 

  // --- FILTERING LOGIC ---
  useEffect(() => {
    let filtered = [...allComplaints];
    const now = moment();

    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      filtered = filtered.filter(c => c.complaint_title.toLowerCase().includes(lower) || c.complaint_id.toString().includes(lower) || c.complaint_category.toLowerCase().includes(lower));
    }

    if (filterPeriod !== 'all') {
      filtered = filtered.filter(c => {
        const date = moment(c.created_at);
        if (filterPeriod === '24hours') return date.isAfter(now.clone().subtract(24, 'hours'));
        if (filterPeriod === 'thisWeek') return date.isSame(now, 'week');
        if (filterPeriod === 'thisMonth') return date.isSame(now, 'month');
        if (filterPeriod === 'thisYear') return date.isSame(now, 'year');
        return true;
      });
    }

    if (filterCategory !== 'all') filtered = filtered.filter(c => c.complaint_category === filterCategory);
    if (filterStatus !== 'all') filtered = filtered.filter(c => c.complaint_status === filterStatus);

    setComplaints(filtered);
  }, [searchTerm, allComplaints, filterPeriod, filterCategory, filterStatus]);

  // --- ACTIONS ---
  const handleConfirmCloseCase = async () => {
    if (!selectedComplaint) return;

    try {
      const { data, error } = await supabase
        .from('complaint_form')
        .update({ complaint_status: 'Closed Case' })
        .eq('complaint_id', selectedComplaint.complaint_id)
        .select(); 

      if (error) { alert(`Error: ${error.message}`); return; }
      if (!data || data.length === 0) { alert("Update failed. Permission denied."); return; }

      const updatedList = allComplaints.map(item => item.complaint_id === selectedComplaint.complaint_id ? { ...item, complaint_status: 'Closed Case' } : item);
      setAllComplaints(updatedList);
      setIsConfirmOpen(false);
      setIsDialogOpen(false); 
      setSelectedComplaint(null);
    } catch (error) { console.error("Unexpected error:", error); alert("An unexpected error occurred."); }
  };

  const handleApplyFilter = () => {
    setFilterPeriod(tempFilterPeriod);
    setFilterCategory(tempFilterCategory);
    setFilterStatus(tempFilterStatus);
    setIsFilterOpen(false);
  };

  const handleResetFilters = () => {
    setSearchTerm(''); setFilterPeriod('all'); setFilterCategory('all'); setFilterStatus('all'); setSortModel([]); 
    setTempFilterPeriod('all'); setTempFilterCategory('all'); setTempFilterStatus('all'); setIsFilterOpen(false);
  };

  // --- STYLES ---
  const filterInputSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '50px',
      '&:hover fieldset': { borderColor: 'black' },
      '&.Mui-focused fieldset': { borderColor: VAR_PURPLE },
    },
    '& .MuiInputLabel-root.Mui-focused': { color: VAR_PURPLE },
  };

  const filterMenuItemSx = { '&.Mui-selected': { backgroundColor: '#e0e0e0 !important', '&:hover': { backgroundColor: '#d5d5d5 !important' } }, '&:hover': { backgroundColor: '#f5f5f5' } };

  if (authLoading) return <div className="flex h-screen items-center justify-center">Verifying session...</div>;

  return (
      <StudentLayout>
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', mt: 0.75, overflowX: 'hidden' }}>
          <h1 className="text-left text-xl font-bold">Track My Complaints</h1>
          
          {/* --- CONTROLS BOX --- */}
          <Box key={isMobile ? 'mobile-controls' : 'desktop-controls'} sx={{ display: 'flex', flexDirection: 'column', mt: 2.75, mb: 2, gap: 2, width: '100%' }}>
            {/* DESKTOP */}
            {!isMobile && !isTablet && (
              <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'nowrap', width: '100%' }}>
                <TextField variant="outlined" size="small" placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} InputProps={{ startAdornment: (<InputAdornment position="start"><FaSearch size={16} color="grey" /></InputAdornment>) }} sx={{ ...filterInputSx, flex: 1, minWidth: '150px' }} />
                <TextField select size="small" label="Period" value={filterPeriod} onChange={(e) => setFilterPeriod(e.target.value)} sx={{ ...filterInputSx, width: '160px', flexShrink: 0 }}>
                  {periodOptions.map((o) => <MenuItem key={o.value} value={o.value} sx={filterMenuItemSx}>{o.label}</MenuItem>)}
                </TextField>
                <TextField select size="small" label="Category" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} sx={{ ...filterInputSx, width: '160px', flexShrink: 0 }}>
                  {categoryOptions.map((o) => <MenuItem key={o.value} value={o.value} sx={filterMenuItemSx}>{o.label}</MenuItem>)}
                </TextField>
                <TextField select size="small" label="Status" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} sx={{ ...filterInputSx, width: '160px', flexShrink: 0 }}>
                  {statusOptions.map((o) => <MenuItem key={o.value} value={o.value} sx={filterMenuItemSx}>{o.label}</MenuItem>)}
                </TextField>
                {showResetText ? (
                  <Button variant="contained" size="small" onClick={handleResetFilters} startIcon={<FaUndo />} sx={{ borderRadius: '50px', height: '40px', backgroundColor: VAR_PURPLE, fontSize: '16px', color: 'white', textTransform: 'none', whiteSpace: 'nowrap', flexShrink: 0, minWidth: 'auto', px: 2, '&:hover': { backgroundColor: VAR_HOVER_PURPLE } }}>Reset Filter</Button>
                ) : (
                  <Tooltip title="Reset Filter"><IconButton onClick={handleResetFilters} sx={{ borderRadius: '50%', height: 40, width: 40, flexShrink: 0, backgroundColor: VAR_PURPLE, color: 'white', '&:hover': { backgroundColor: VAR_HOVER_PURPLE } }}><FaUndo size={16} /></IconButton></Tooltip>
                )}
              </Box>
            )}

            {/* MOBILE & TABLET */}
            {(isMobile || isTablet) && (
              <Box sx={{ display: 'flex', gap: 1.5, width: '100%', alignItems: 'center', flexWrap: 'nowrap' }}>
                <TextField variant="outlined" size="small" placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} InputProps={{ startAdornment: <InputAdornment position="start"><FaSearch size={16} color="grey" /></InputAdornment> }} sx={{ ...filterInputSx, flexGrow: 1 }} />
                <IconButton onClick={() => { setTempFilterPeriod(filterPeriod); setTempFilterCategory(filterCategory); setTempFilterStatus(filterStatus); setIsFilterOpen(true); }} sx={{ border: '1px solid rgba(0, 0, 0, 0.23)', borderRadius: '50%', height: 40, width: 40, flexShrink: 0, color: 'text.secondary' }}><FaFilter size={18} /></IconButton>
                <Tooltip title="Reset Filter"><IconButton onClick={handleResetFilters} sx={{ borderRadius: '50%', height: 40, width: 40, flexShrink: 0, backgroundColor: VAR_PURPLE, color: 'white', '&:hover': { backgroundColor: VAR_HOVER_PURPLE } }}><FaUndo size={16} /></IconButton></Tooltip>
              </Box>
            )}
          </Box>
          
          {/* DataGrid */}
          <ComplaintGrid 
            complaints={complaints}
            loading={loading}
            isMobile={isMobile}
            isTablet={isTablet}
            onView={(complaint) => { setSelectedComplaint(complaint); setIsDialogOpen(true); }}
            paginationModel={paginationModel}
            setPaginationModel={setPaginationModel}
            sortModel={sortModel}
            setSortModel={setSortModel}
          />
        </Box>

        {/* DIALOGS */}
        <ComplaintDetailsDialog 
          open={isDialogOpen} 
          complaint={selectedComplaint} 
          onClose={() => { setIsDialogOpen(false); setSelectedComplaint(null); }} 
          onRequestCloseCase={() => setIsConfirmOpen(true)}
        />

        <ConfirmationDialog 
          open={isConfirmOpen} 
          onClose={() => setIsConfirmOpen(false)} 
          onConfirm={handleConfirmCloseCase} 
          complaint={selectedComplaint} 
        />

        <FilterDialog 
          open={isFilterOpen} 
          onClose={() => setIsFilterOpen(false)} 
          onApply={handleApplyFilter}
          tempPeriod={tempFilterPeriod} setTempPeriod={setTempFilterPeriod}
          tempCategory={tempFilterCategory} setTempCategory={setTempFilterCategory}
          tempStatus={tempFilterStatus} setTempStatus={setTempFilterStatus}
        />
      </StudentLayout>
  );
};

export default TrackPage;