"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabaseClient'; 
import AdminLayout from '@/components/adminLayout'; 
import { Box, CircularProgress, Typography } from '@mui/material';
import { GridSortModel } from '@mui/x-data-grid';

// Imports from local modules
import { Technicians, TechnicianFormState } from './types';
import TechnicianGrid from './components/TechnicianGrid';
import TechnicianFilters from './components/TechnicianFilters';
import TechnicianFormDialog from './components/TechnicianFormDialog';
import DeleteDialog from './components/DeleteDialog';
import AvailabilityDialog from './components/AvailabilityDialog';
import AlertPopup from './components/AlertPopup';

const TechnicianManagementPage: React.FC = () => {
  const router = useRouter(); 
  
  // --- 1. STATE MANAGEMENT ---
  const [authLoading, setAuthLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  // Data State
  const [allTechnicians, setAllTechnicians] = useState<Technicians[]>([]);
  const [technicians, setTechnicians] = useState<Technicians[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filtering & Sorting State
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSpecialization, setFilterSpecialization] = useState('all');
  const [filterAvailability, setFilterAvailability] = useState('all');
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 5 });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  
  // Interaction State
  const [hoveredRowId, setHoveredRowId] = useState<string | null>(null);
  
  // Dialog State
  const [isAvailabilityDialogOpen, setIsAvailabilityDialogOpen] = useState(false);
  const [isAddEditDialogOpen, setIsAddEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  // Form/Temp State
  const [technicianToUpdate, setTechnicianToUpdate] = useState<Technicians | null>(null);
  const [newAvailability, setNewAvailability] = useState<boolean | null>(null);
  const [deleteStaffId, setDeleteStaffId] = useState<number | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [showDeleteButton, setShowDeleteButton] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [formData, setFormData] = useState<TechnicianFormState>({
    tech_image_url: '', tech_name: '', staff_id: '', tech_phone: '', specialization: 'Plumber',
  });

  // --- 2. EFFECTS ---

  useEffect(() => {
    const checkAdminAccess = async () => {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !session) { router.push('/'); return; }
      const userRole = session.user.user_metadata?.role || session.user.app_metadata?.role;
      if (userRole !== 'admin') { router.push('/dashboard'); return; }
      setAuthLoading(false); 
    };
    checkAdminAccess();
  }, [router]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    fetchTechnicians();
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const subscription = supabase.channel('public:technician')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'technician' },
        (payload: { new: Technicians }) => {
          setAllTechnicians((prev) => {
            const index = prev.findIndex(t => t.staff_id === payload.new.staff_id);
            if (index !== -1) {
              const updated = [...prev]; updated[index] = payload.new; return updated;
            }
            return [...prev, payload.new];
          });
        }
      ).subscribe();
    return () => { supabase.removeChannel(subscription); };
  }, []);

  useEffect(() => {
    let filtered = [...allTechnicians];
    if (searchTerm) {
      const lt = searchTerm.toLowerCase().trim();
      filtered = filtered.filter(tech =>
        tech.tech_name?.toLowerCase().includes(lt) ||
        tech.staff_id?.toString().toLowerCase().includes(lt) ||
        tech.specialization?.toLowerCase().includes(lt)
      );
    }
    if (filterSpecialization !== 'all') filtered = filtered.filter(tech => tech.specialization === filterSpecialization);
    if (filterAvailability !== 'all') filtered = filtered.filter(tech => (tech.availability ? 'Available' : 'Unavailable') === filterAvailability);
    setTechnicians(filtered);
  }, [searchTerm, allTechnicians, filterSpecialization, filterAvailability]);

  // Alert timers
  useEffect(() => { if (successMessage) setTimeout(() => setSuccessMessage(null), 3000); }, [successMessage]);
  useEffect(() => { if (errorMessage) setTimeout(() => setErrorMessage(null), 5000); }, [errorMessage]);

  // --- 3. HANDLERS ---

  const fetchTechnicians = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('technician').select('*');
    if (error) console.error('Error:', error);
    else if (data) setAllTechnicians(data as Technicians[]);
    setLoading(false);
  };

  const handleSaveTechnician = async () => {
    let error;
    if (isEditMode) {
      const { error: uErr } = await supabase.from('technician').update({
        tech_image_url: formData.tech_image_url, tech_name: formData.tech_name,
        tech_phone: formData.tech_phone, specialization: formData.specialization,
      }).eq('staff_id', formData.staff_id);
      error = uErr;
    } else {
      const { error: iErr } = await supabase.from('technician').insert({
        tech_image_url: formData.tech_image_url, tech_name: formData.tech_name,
        staff_id: formData.staff_id, tech_phone: formData.tech_phone,
        specialization: formData.specialization, availability: true, 
      });
      error = iErr;
    }

    if (error) setErrorMessage(isEditMode ? 'Error updating' : 'Error adding');
    else {
      fetchTechnicians();
      setSuccessMessage(isEditMode ? 'Updated successfully' : 'Added successfully');
      setIsAddEditDialogOpen(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (deleteStaffId === null) return;
    // Check tasks
    const { count: activeTasks } = await supabase.from('complaint_form')
      .select('*', { count: 'exact', head: true }).eq('technician_id', deleteStaffId);

    if (activeTasks && activeTasks > 0) {
      setErrorMessage('Cannot delete: Technician has associated records.');
      setIsDeleteDialogOpen(false);
      return;
    }
    // Delete
    const { error, count } = await supabase.from('technician').delete({ count: 'exact' }).eq('id', deleteStaffId);
    
    if (error) setErrorMessage('Database Error: ' + error.message);
    else if (count === 0) setErrorMessage('Delete failed. Record missing or restricted.');
    else {
      fetchTechnicians();
      setSuccessMessage('Technician deleted successfully');
    }
    setIsDeleteDialogOpen(false);
  };

  const handleToggleAvailability = async (tech: Technicians) => {
    // Check against active jobs in the complaint table
    // Filter out closed cases to find ACTIVE jobs only
    const { count, error } = await supabase.from('complaint_form')
      .select('*', { count: 'exact', head: true })
      .eq('technician_id', tech.id) 
      .neq('complaint_status', 'Closed Case')
      .neq('complaint_status', 'Request to Close Case');

    // If active jobs exist, BLOCK the action
    if (error || (count && count > 0)) {
      setErrorMessage(error ? 'System Error' : 'Action Denied: Technician is busy.');
      return; 
    }

    // If validation passes, proceed to confirmation stage
    setTechnicianToUpdate(tech);
    setNewAvailability(!tech.availability);
    setIsAvailabilityDialogOpen(true);
  };

  const handleConfirmAvailabilityChange = async () => {
    if (!technicianToUpdate || newAvailability === null) return;
    setIsAvailabilityDialogOpen(false);

    // Commit to database
    const { error } = await supabase.from('technician')
      .update({ availability: newAvailability })
      .eq('staff_id', technicianToUpdate.staff_id);

    if (error) setErrorMessage('Error changing availability');
    else {
      // Update local state
      setAllTechnicians(prev => prev.map(t => 
        t.staff_id === technicianToUpdate.staff_id ? 
        { ...t, availability: newAvailability } : t));
      setSuccessMessage(`Availability changed to ${newAvailability ? 'Available' : 'Unavailable'}`);
    }
  };

  const handleResetFilters = () => {
    setSearchTerm(''); setFilterAvailability('all'); setSortModel([]); setFilterSpecialization('all');
  };

  const handleOpenAdd = () => {
    setFormData({ tech_image_url: '', tech_name: '', staff_id: '', tech_phone: '', specialization: 'General Maintenance' });
    setIsEditMode(false); setShowDeleteButton(false); setIsAddEditDialogOpen(true);
  };

  const handleOpenEdit = (tech: Technicians) => {
    setFormData({ ...tech });
    setDeleteStaffId(tech.id);
    setIsEditMode(true); setShowDeleteButton(true); setIsAddEditDialogOpen(true);
  };

  if (authLoading) return <Box sx={{ display: 'flex', height: '100vh', justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}><CircularProgress sx={{ color: "#491d74", mb: 2 }} /><Typography sx={{ color: "#491d74", fontWeight: 'bold' }}>Validating Admin Access...</Typography></Box>;

  return (
    <AdminLayout>     
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap' }}>
            <h1 className="text-left text-xl font-bold">Technicians</h1>
            <Box onClick={handleOpenAdd} sx={{ cursor: 'pointer', padding: '8px 16px', backgroundColor: '#FBDD50', color: 'black', borderRadius: '50px', fontSize: '15px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 1, boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)', transition: 'background-color 0.3s', '&:hover': { backgroundColor: '#d1b846ff' } }}>Add</Box>
        </Box>

        {/* Filters */}
        <Box sx={{ display: 'flex', flexDirection: 'column', flexWrap: 'wrap', gap: 2, mb: 2 }}>
            <TechnicianFilters 
                isMobile={isMobile}
                searchTerm={searchTerm} setSearchTerm={setSearchTerm}
                filterSpecialization={filterSpecialization} setFilterSpecialization={setFilterSpecialization}
                filterAvailability={filterAvailability} setFilterAvailability={setFilterAvailability}
                onReset={handleResetFilters}
            />
        </Box>
        
        {/* Data Grid */}
        <TechnicianGrid 
            rows={technicians} loading={loading} isMobile={isMobile}
            paginationModel={paginationModel} setPaginationModel={setPaginationModel}
            sortModel={sortModel} setSortModel={setSortModel}
            hoveredRowId={hoveredRowId} setHoveredRowId={setHoveredRowId}
            onToggleAvailability={handleToggleAvailability}
            onEdit={handleOpenEdit}
        />

        {/* Dialogs */}
        <AvailabilityDialog 
            open={isAvailabilityDialogOpen} 
            techName={technicianToUpdate?.tech_name} 
            newAvailability={newAvailability} 
            onClose={() => setIsAvailabilityDialogOpen(false)} 
            onConfirm={handleConfirmAvailabilityChange} 
        />

        <TechnicianFormDialog 
            open={isAddEditDialogOpen} 
            isEditMode={isEditMode} 
            formData={formData} 
            setFormData={setFormData} 
            onClose={() => setIsAddEditDialogOpen(false)} 
            onSave={handleSaveTechnician}
            showDeleteButton={showDeleteButton}
            onDeleteRequest={() => { setIsAddEditDialogOpen(false); setIsDeleteDialogOpen(true); }}
        />

        <DeleteDialog 
            open={isDeleteDialogOpen} 
            onClose={() => setIsDeleteDialogOpen(false)} 
            onConfirm={handleConfirmDelete} 
        />

        {/* Alerts */}
        {successMessage && <AlertPopup message={successMessage} type="success" onClose={() => setSuccessMessage(null)} />}
        {errorMessage && <AlertPopup message={errorMessage} type="error" onClose={() => setErrorMessage(null)} />}
    </AdminLayout>
  );
};

export default TechnicianManagementPage;