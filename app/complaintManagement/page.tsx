"use client";

import React, { useState, useEffect, useCallback, Suspense } from 'react'; 
import { useRouter, useSearchParams } from 'next/navigation';
import { Box, TextField, MenuItem, Button, IconButton, Tooltip, CircularProgress, Typography, ToggleButtonGroup, ToggleButton, InputAdornment } from '@mui/material'; 
import { FaSearch, FaUndo, FaFilter } from 'react-icons/fa';
import moment from 'moment';
import { GridSortModel } from '@mui/x-data-grid';

import AdminLayout from '@/components/adminLayout';
import { supabase } from '../../lib/supabaseClient'; // Adjust path if needed
import { Complaint, Technician, Student } from './types';
import { periodOptions, categoryOptions, statusOptions, VAR_PURPLE, VAR_YELLOW, VAR_WHITE, VAR_BLACK } from './constants';
import { ComplaintDetailsDialog } from './components/ComplaintDetailsDialog';
import { ComplaintGrid } from './components/ComplaintGrid';
import { FilterDialog } from './components/FilterDialog';

export const dynamic = "force-dynamic";

const ComplaintManagementContent: React.FC = () => {
  const router = useRouter(); 
  const searchParams = useSearchParams();

  // --- STATE ---
  const [authLoading, setAuthLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  
  // Data State
  const [allComplaints, setAllComplaints] = useState<Complaint[]>([]); 
  const [complaints, setComplaints] = useState<Complaint[]>([]); 
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  
  // UI State
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [showResetText, setShowResetText] = useState(true);
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  
  // Filter/Sort State
  const [searchTerm, setSearchTerm] = useState('');
  const [visibility, setVisibility] = useState<'public' | 'private'>('public');
  const [filterPeriod, setFilterPeriod] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 5 });
  const [sortModel, setSortModel] = useState<GridSortModel>([{ field: 'created_at', sort: 'asc' }]);

  // Temp Filter State (for Mobile Dialog)
  const [tempFilterPeriod, setTempFilterPeriod] = useState('all');
  const [tempFilterCategory, setTempFilterCategory] = useState('all');
  const [tempFilterStatus, setTempFilterStatus] = useState('all');

  // Selected Item State
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [studentInfo, setStudentInfo] = useState<Student | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  // --- 1. AUTH CHECK ---
  useEffect(() => {
    const checkAdminAccess = async () => {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !session) { router.push('/'); return; }
      const userRole = session.user.user_metadata?.role || session.user.app_metadata?.role;
      console.log("Current User Email:", session.user.email, "Role:", userRole);
      if (userRole !== 'admin') { router.push('/dashboard'); return; }
      setAuthLoading(false); 
    };
    checkAdminAccess();
  }, [router]);

  // --- 2. DATA FETCHING ---
  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.from('complaint_form').select('*').order('created_at', { ascending: true }); 
    if (error) console.error('Error fetching complaints:', error);
    else if (data) setAllComplaints(data as Complaint[]); 
    setLoading(false);
  }, []);

  const fetchTechnicians = useCallback(async () => {
    const { data, error } = await supabase.from('technician').select('id, tech_name');
    if (error) console.error('Error fetching technicians:', error);
    else if (data) setTechnicians(data as Technician[]);
  }, []);

  useEffect(() => {
    if (!authLoading) {
      fetchComplaints();
      fetchTechnicians();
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
    }
  }, [authLoading, fetchComplaints, fetchTechnicians]);

  // --- 3. FILTERING LOGIC ---
  useEffect(() => {
    let filtered = [...allComplaints];
    const now = moment();

    filtered = filtered.filter(c => visibility === 'public' ? !c.complaint_is_private : c.complaint_is_private);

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

    filtered.sort((a, b) => moment(a.created_at).valueOf() - moment(b.created_at).valueOf());

    setComplaints(filtered); 
  }, [searchTerm, visibility, allComplaints, filterPeriod, filterCategory, filterStatus]); 

  // --- 4. DIALOG & ACTION HANDLERS ---
  const handleOpenDialog = async (complaint: Complaint) => {
    setDetailsLoading(true);
    setSelectedComplaint(complaint);
    setIsDialogOpen(true);

    if (complaint.user_uuid) {
      const { data, error } = await supabase.rpc('get_student_details', { target_uuid: complaint.user_uuid });
      if (error) { console.error('Error fetching student info:', error); setStudentInfo(null); }
      else if (data && data.length > 0) setStudentInfo({ user_name: data[0].user_name || 'N/A', user_matric: data[0].user_matric || 'N/A', user_email: data[0].user_email || 'N/A' });
      else setStudentInfo(null);
    } else { setStudentInfo(null); }
    setDetailsLoading(false);
  };

  // --- 5. DEEP LINK LISTENER ---
  useEffect(() => {
    const searchId = searchParams.get('search');
    
    if (searchId && allComplaints.length > 0) {
      const id = Number(searchId);
      const targetComplaint = allComplaints.find(c => c.complaint_id === id);
      
      if (targetComplaint) {
        if (!isDialogOpen || selectedComplaint?.complaint_id !== id) {
           handleOpenDialog(targetComplaint);
        }
      }
    }
  }, [searchParams, allComplaints]); 

  // --- 6. STATUS FILTER LISTENER ---
  useEffect(() => {
    const statusParam = searchParams.get('status');
    
    if (statusParam) {
      const decodedStatus = decodeURIComponent(statusParam);
    
      const isValidStatus = statusOptions.some(opt => opt.value === decodedStatus);
    
      if (isValidStatus) {
        setFilterStatus(decodedStatus);
      }
    }
  }, [searchParams]);

  const handleUpdateComplaint = async (techId: string, status: string, reason: string) => {
    if (!selectedComplaint) return;
    const updateData = { technician_id: techId || null, complaint_status: status, complaint_reason_stuck: status === 'Stuck' ? reason : null };
    const { error } = await supabase.from('complaint_form').update(updateData).eq('complaint_id', selectedComplaint.complaint_id);
    if (error) console.error('Error updating complaint:', error);
    else {
      if (searchParams.get('search')) { const params = new URLSearchParams(searchParams.toString()); params.delete('search'); router.replace(`/complaintManagement?${params.toString()}`); }
      await fetchComplaints(); 
      setIsDialogOpen(false);
    }
  };

  const handleResetFilters = () => {
    setSearchTerm(''); setFilterPeriod('all'); setFilterCategory('all'); setFilterStatus('all');
    setVisibility('public'); setSortModel([{ field: 'created_at', sort: 'asc' }]); 
    setTempFilterPeriod('all'); setTempFilterCategory('all'); setTempFilterStatus('all');
    setIsFilterOpen(false);
  };

  const handleApplyFilter = () => {
    setFilterPeriod(tempFilterPeriod); setFilterCategory(tempFilterCategory); setFilterStatus(tempFilterStatus);
    setIsFilterOpen(false);
  };

  // Styles
  const purpleInputSx = {
    '& .MuiOutlinedInput-root': { borderRadius: '35px', '&.Mui-focused fieldset': { borderColor: `${VAR_PURPLE} !important` } },
    '& .MuiInputLabel-root.Mui-focused': { color: `${VAR_PURPLE} !important` }
  };
  const grayMenuItemSx = { '&.Mui-selected': { backgroundColor: 'rgba(0, 0, 0, 0.08) !important', color: 'black', '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.12) !important' } } };

  if (authLoading) return <Box sx={{ display: 'flex', height: '100vh', justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}><CircularProgress sx={{ color: VAR_PURPLE, mb: 2 }} /><Typography sx={{ color: VAR_PURPLE, fontWeight: 'bold' }}>Validating Admin Access...</Typography></Box>;

  return (
    <AdminLayout>
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', maxWidth: '100%', mt: 0.75, overflowX: 'hidden' }}>
        
        {/* HEADER SECTION */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0, flexWrap: 'wrap' }}>
           <h1 className="text-left my-0 text-xl font-bold">Complaints</h1>
           <ToggleButtonGroup value={visibility} exclusive onChange={(e, newVis) => { if (newVis) setVisibility(newVis); }} aria-label="complaint visibility" size="small" sx={{ borderRadius: '50px', boxShadow: 1, backgroundColor: 'white', '& .MuiToggleButtonGroup-grouped': { border: '1px solid #e0e0e0', '&:first-of-type': { borderTopLeftRadius: '50px', borderBottomLeftRadius: '50px' }, '&:last-of-type': { borderTopRightRadius: '50px', borderBottomRightRadius: '50px' }, '&:not(:first-of-type)': { borderLeft: '1px solid transparent', marginLeft: '-1px' } } }}>
                <ToggleButton value="public" sx={{ width: '100px', height: '40px', typography: 'body1', textTransform: 'none', color: 'grey.600', '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: VAR_YELLOW, color: `${VAR_BLACK} !important`, borderColor: `${VAR_YELLOW} !important`, borderLeft: `1px solid ${VAR_YELLOW} !important`, zIndex: 1 } }}>Public</ToggleButton>
                <ToggleButton value="private" sx={{ width: '100px', height: '40px', typography: 'body1', textTransform: 'none', color: 'grey.600', '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: VAR_YELLOW, color: VAR_BLACK, borderColor: VAR_YELLOW, borderLeft: `1px solid ${VAR_YELLOW}`, zIndex: 1 } }}>Private</ToggleButton>
           </ToggleButtonGroup>
        </Box>

        {/* TOOLBAR CONTROLS */}
        <Box sx={{ display: 'flex', flexDirection: 'column', mt: 2.75, mb: 2, gap: 2, width: '100%' }}>
           {/* DESKTOP */}
           {!isMobile && !isTablet && (
             <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'nowrap', width: '100%' }}>
               <TextField variant="outlined" size="small" placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} InputProps={{ startAdornment: (<InputAdornment position="start"><FaSearch size={16} color="grey" /></InputAdornment>) }} sx={{ ...purpleInputSx, flex: 1, minWidth: '150px' }} />
               <TextField select size="small" label="Period" value={filterPeriod} onChange={(e) => setFilterPeriod(e.target.value)} sx={{ ...purpleInputSx, width: '160px', flexShrink: 0 }}>
                 {periodOptions.map((o) => <MenuItem key={o.value} value={o.value} sx={grayMenuItemSx}>{o.label}</MenuItem>)}
               </TextField>
               <TextField select size="small" label="Category" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} sx={{ ...purpleInputSx, width: '160px', flexShrink: 0 }}>
                 {categoryOptions.map((o) => <MenuItem key={o.value} value={o.value} sx={grayMenuItemSx}>{o.label}</MenuItem>)}
               </TextField>
               <TextField select size="small" label="Status" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} sx={{ ...purpleInputSx, width: '160px', flexShrink: 0 }}>
                 {statusOptions.map((o) => <MenuItem key={o.value} value={o.value} sx={grayMenuItemSx}>{o.label}</MenuItem>)}
               </TextField>
               {showResetText ? (
                  <Button variant="contained" size="small" onClick={handleResetFilters} startIcon={<FaUndo />} sx={{ borderRadius: '50px', height: '40px', backgroundColor: VAR_PURPLE, color: VAR_WHITE, fontSize: '16px', textTransform: 'none', whiteSpace: 'nowrap', flexShrink: 0, minWidth: 'auto', px: 2, '&:hover': { backgroundColor: '#371554' } }}>Reset Filter</Button>
               ) : (
                  <Tooltip title="Reset Filter"><IconButton onClick={handleResetFilters} sx={{ borderRadius: '50%', height: 40, width: 40, flexShrink: 0, backgroundColor: VAR_PURPLE, color: VAR_WHITE, '&:hover': { backgroundColor: '#371554' } }}><FaUndo size={16} /></IconButton></Tooltip>
               )}
             </Box>
           )}
           {/* MOBILE/TABLET */}
           {(isMobile || isTablet) && (
             <Box sx={{ display: 'flex', gap: 1.5, width: '100%', alignItems: 'center', flexWrap: 'nowrap' }}>
               <TextField variant="outlined" size="small" placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} InputProps={{ startAdornment: (<InputAdornment position="start"><FaSearch size={16} color="grey" /></InputAdornment>) }} sx={{ ...purpleInputSx, flexGrow: 1, width: 'auto' }} />
               <IconButton onClick={() => { setTempFilterPeriod(filterPeriod); setTempFilterCategory(filterCategory); setTempFilterStatus(filterStatus); setIsFilterOpen(true); }} sx={{ border: '1px solid rgba(0, 0, 0, 0.23)', borderRadius: '50%', height: 40, width: 40, flexShrink: 0, color: 'text.secondary' }}><FaFilter size={18} /></IconButton>
               <Tooltip title="Reset Filter"><IconButton onClick={handleResetFilters} sx={{ borderRadius: '50%', height: 40, width: 40, flexShrink: 0, backgroundColor: VAR_PURPLE, color: VAR_WHITE, '&:hover': { backgroundColor: '#371554' } }}><FaUndo size={16} /></IconButton></Tooltip>
             </Box>
           )}
        </Box>

        {/* DATA GRID */}
        <ComplaintGrid 
          rows={complaints}
          loading={loading}
          isMobile={isMobile}
          isTablet={isTablet}
          technicians={technicians}
          onEdit={handleOpenDialog}
          paginationModel={paginationModel}
          setPaginationModel={setPaginationModel}
          sortModel={sortModel}
          setSortModel={setSortModel}
        />

        {/* DIALOGS */}
        <ComplaintDetailsDialog 
          open={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
          complaint={selectedComplaint}
          loading={detailsLoading}
          studentInfo={studentInfo}
          technicians={technicians}
          onUpdate={handleUpdateComplaint}
          visibility={visibility}
        />

        <FilterDialog 
          open={isFilterOpen}
          onClose={() => setIsFilterOpen(false)}
          tempPeriod={tempFilterPeriod} setTempPeriod={setTempFilterPeriod}
          tempCategory={tempFilterCategory} setTempCategory={setTempFilterCategory}
          tempStatus={tempFilterStatus} setTempStatus={setTempFilterStatus}
          onApply={handleApplyFilter}
        />

      </Box>
    </AdminLayout>
  );
};

const ComplaintManagementPage: React.FC = () => {
  return (
    // The Suspense fallback shows a loading spinner while Vercel waits for URL params
    <Suspense fallback={
      <Box sx={{ display: 'flex', height: '100vh', justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}>
        <CircularProgress sx={{ color: VAR_PURPLE, mb: 2 }} />
        <Typography sx={{ color: VAR_PURPLE, fontWeight: 'bold' }}>Loading Complaints...</Typography>
      </Box>
    }>
      <ComplaintManagementContent />
    </Suspense>
  );
};

export default ComplaintManagementPage;