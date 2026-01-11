import React from 'react';
import { Dialog, DialogTitle, DialogContent, Stack, TextField, MenuItem, DialogActions, Button, Box } from '@mui/material';
import { periodOptions, categoryOptions, statusOptions, VAR_PURPLE, VAR_HOVER_PURPLE } from '../constants';

interface Props {
  open: boolean;
  onClose: () => void;
  onApply: () => void;
  tempPeriod: string; setTempPeriod: (val: string) => void;
  tempCategory: string; setTempCategory: (val: string) => void;
  tempStatus: string; setTempStatus: (val: string) => void;
}

const FilterDialog: React.FC<Props> = ({ 
  open, onClose, onApply, 
  tempPeriod, setTempPeriod, 
  tempCategory, setTempCategory, 
  tempStatus, setTempStatus 
}) => {
  
  const filterInputSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '50px',
      '&:hover fieldset': { borderColor: 'black' },
      '&.Mui-focused fieldset': { borderColor: VAR_PURPLE },
    },
    '& .MuiInputLabel-root.Mui-focused': { color: VAR_PURPLE },
  };

  const filterMenuItemSx = {
    '&.Mui-selected': {
        backgroundColor: '#e0e0e0 !important', 
        '&:hover': { backgroundColor: '#d5d5d5 !important' }
    },
    '&:hover': { backgroundColor: '#f5f5f5' }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle sx={{ typography: 'h6' }}>Filters</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <TextField select label="Period" size="small" value={tempPeriod} onChange={(e) => setTempPeriod(e.target.value)} sx={{ ...filterInputSx, width: '100%' }}>
            {periodOptions.map((option) => <MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>{option.label}</MenuItem>)}
          </TextField>
          <TextField select label="Category" size="small" value={tempCategory} onChange={(e) => setTempCategory(e.target.value)} sx={{ ...filterInputSx, width: '100%' }}>
            {categoryOptions.map((option) => <MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>{option.label}</MenuItem>)}
          </TextField>
          <TextField select label="Status" size="small" value={tempStatus} onChange={(e) => setTempStatus(e.target.value)} sx={{ ...filterInputSx, width: '100%' }}>
            {statusOptions.map((option) => <MenuItem key={option.value} value={option.value} sx={filterMenuItemSx}>{option.label}</MenuItem>)}
          </TextField>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'flex-end', padding: '16px 24px' }}>
        <Box>
          <Button onClick={onClose} sx={{ color: 'gray', marginRight: 1, borderRadius: '50px', textTransform: 'none' }}>Cancel</Button>
          <Button onClick={onApply} variant="contained" sx={{ bgcolor: VAR_PURPLE, borderRadius: '50px', textTransform: 'none', '&:hover': { backgroundColor: VAR_HOVER_PURPLE } }}>Apply</Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default FilterDialog;