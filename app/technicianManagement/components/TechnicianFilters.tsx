import React, { useState } from 'react';
import { Box, TextField, MenuItem, Button, IconButton, InputAdornment, Dialog, DialogTitle, DialogContent, DialogActions, Stack } from '@mui/material';
import { FaSearch, FaUndo, FaFilter } from 'react-icons/fa';
import { purpleInputSx, customTextFieldSx, filterMenuItemSx, specializationOptions, availabilityOptions } from '../constants';

interface Props {
  isMobile: boolean;
  searchTerm: string;
  setSearchTerm: (val: string) => void;
  filterSpecialization: string;
  setFilterSpecialization: (val: string) => void;
  filterAvailability: string;
  setFilterAvailability: (val: string) => void;
  onReset: () => void;
}

const TechnicianFilters: React.FC<Props> = ({ 
  isMobile, searchTerm, setSearchTerm, filterSpecialization, setFilterSpecialization, 
  filterAvailability, setFilterAvailability, onReset 
}) => {
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
  const [tempSpec, setTempSpec] = useState(filterSpecialization);
  const [tempAvail, setTempAvail] = useState(filterAvailability);

  // Desktop View
  if (!isMobile) {
    return (
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
        <TextField
          variant="outlined" size="small" placeholder="Search by Full Name, Specialization, Staff ID..."
          value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{ startAdornment: (<InputAdornment position="start"><FaSearch size={20} color="grey" /></InputAdornment>) }}
          sx={{ flexGrow: 1, minWidth: '200px', ...purpleInputSx, '& input': { fontSize: '15px' } }}
        />
        <TextField select size="small" label="Specialization" value={filterSpecialization} onChange={(e) => setFilterSpecialization(e.target.value)}
          sx={{ ...purpleInputSx, minWidth: 180 }}>
          {specializationOptions.map((opt) => (<MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>))}
        </TextField>
        <TextField select size="small" label="Availability" value={filterAvailability} onChange={(e) => setFilterAvailability(e.target.value)}
          sx={{ ...purpleInputSx, minWidth: 180 }}>
          {availabilityOptions.map((opt) => (<MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>))}
        </TextField>
        <Button variant="contained" size="small" onClick={onReset} startIcon={<FaUndo size={20} />}
          sx={{ borderRadius: '50px', height: '40px', backgroundColor: '#491d74', color: '#FFFFFF', textTransform: 'none', '&:hover': { backgroundColor: '#371554' } }}>
          Reset Filter
        </Button>
      </Box>
    );
  }

  // Mobile View
  return (
    <>
      <Box sx={{ display: 'flex', gap: 2, width: '100%', alignItems: 'center' }}>
        <TextField variant="outlined" size="small" placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{ startAdornment: (<InputAdornment position="start"><FaSearch size={20} color="grey" /></InputAdornment>) }}
          sx={{ ...purpleInputSx, flexGrow: 1, width: 'auto', '& input': { fontSize: '15px' } }} 
        />
        <IconButton onClick={() => { setTempSpec(filterSpecialization); setTempAvail(filterAvailability); setIsFilterDialogOpen(true); }} sx={{ border: '1px solid rgba(0, 0, 0, 0.23)', borderRadius: '50%', height: 40, width: 40, color: 'text.secondary' }}>
          <FaFilter size={20} />
        </IconButton>
        <IconButton onClick={onReset} sx={{ borderRadius: '50%', height: 40, width: 40, backgroundColor: '#491d74', color: '#FFFFFF', '&:hover': { backgroundColor: '#371554' } }}>
          <FaUndo size={20} />
        </IconButton>
      </Box>

      {/* Mobile Filter Dialog */}
      <Dialog open={isFilterDialogOpen} onClose={() => setIsFilterDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ typography: 'h6' }}>Filters</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField select label="Specialization" size="small" value={tempSpec} onChange={(e) => setTempSpec(e.target.value)} sx={{ ...customTextFieldSx, width: '100%' }}>
              {specializationOptions.map((opt) => (<MenuItem key={opt.value} value={opt.value} sx={filterMenuItemSx}>{opt.label}</MenuItem>))}
            </TextField>
            <TextField select label="Availability" size="small" value={tempAvail} onChange={(e) => setTempAvail(e.target.value)} sx={{ ...customTextFieldSx, width: '100%' }}>
              {availabilityOptions.map((opt) => (<MenuItem key={opt.value} value={opt.value} sx={filterMenuItemSx}>{opt.label}</MenuItem>))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'flex-end', padding: '16px 24px' }}>
          <Button onClick={() => setIsFilterDialogOpen(false)} sx={{ color: 'gray', marginRight: 1, borderRadius: '50px', textTransform: 'none' }}>Cancel</Button>
          <Button onClick={() => { setFilterSpecialization(tempSpec); setFilterAvailability(tempAvail); setIsFilterDialogOpen(false); }} variant="contained" sx={{ bgcolor: '#491d74', borderRadius: '50px', textTransform: 'none' }}>Apply</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default TechnicianFilters;