import React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Stack, TextField, MenuItem, Button, Box } from '@mui/material';
import { periodOptions, categoryOptions, statusOptions, VAR_PURPLE, VAR_WHITE } from '../constants';

interface Props {
  open: boolean;
  onClose: () => void;
  tempPeriod: string; setTempPeriod: (val: string) => void;
  tempCategory: string; setTempCategory: (val: string) => void;
  tempStatus: string; setTempStatus: (val: string) => void;
  onApply: () => void;
}

export const FilterDialog: React.FC<Props> = ({
  open, onClose, tempPeriod, setTempPeriod, tempCategory, setTempCategory, tempStatus, setTempStatus, onApply
}) => {
  const purpleInputSx = {
    '& .MuiOutlinedInput-root': { borderRadius: '35px', '&.Mui-focused fieldset': { borderColor: `${VAR_PURPLE} !important` } },
    '& .MuiInputLabel-root.Mui-focused': { color: `${VAR_PURPLE} !important` }
  };
  const grayMenuItemSx = {
    '&.Mui-selected': { backgroundColor: 'rgba(0, 0, 0, 0.08) !important', color: 'black', '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.12) !important' } },
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle sx={{ typography: 'h6' }}>Filters</DialogTitle> 
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}> 
          <TextField select label="Period" size="small" value={tempPeriod} onChange={(e) => setTempPeriod(e.target.value)} sx={{ ...purpleInputSx, width: '100%' }}>
            {periodOptions.map((option) => <MenuItem key={option.value} value={option.value} sx={grayMenuItemSx}>{option.label}</MenuItem>)}
          </TextField>
          <TextField select label="Category" size="small" value={tempCategory} onChange={(e) => setTempCategory(e.target.value)} sx={{ ...purpleInputSx, width: '100%' }}>
            {categoryOptions.map((option) => <MenuItem key={option.value} value={option.value} sx={grayMenuItemSx}>{option.label}</MenuItem>)}
          </TextField>
          <TextField select label="Status" size="small" value={tempStatus} onChange={(e) => setTempStatus(e.target.value)} sx={{ ...purpleInputSx, width: '100%' }}>
            {statusOptions.map((option) => <MenuItem key={option.value} value={option.value} sx={grayMenuItemSx}>{option.label}</MenuItem>)}
          </TextField>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'flex-end', padding: '16px 24px' }}>
          <Box>
              <Button onClick={onClose} sx={{ color: 'gray', marginRight: 1, borderRadius: '50px', textTransform: 'none' }}>Cancel</Button>
              <Button onClick={onApply} variant="contained" sx={{ bgcolor: VAR_PURPLE, borderRadius: '50px', textTransform: 'none', color: VAR_WHITE, '&:hover': { backgroundColor: '#371554' } }}>Apply</Button>
          </Box>
      </DialogActions>
    </Dialog>
  );
};