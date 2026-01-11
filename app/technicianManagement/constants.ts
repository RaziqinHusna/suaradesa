import { grey } from '@mui/material/colors';

export const PURPLE = '#491d74';

export const specializationOptions = [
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

export const availabilityOptions = [
  { value: 'all', label: 'All Availability' },
  { value: 'Available', label: 'Available' },
  { value: 'Unavailable', label: 'Unavailable' },
];

// --- STYLES ---
export const purpleInputSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '50px',
    '&.Mui-focused fieldset': {
      borderColor: `${PURPLE} !important`,
    },
  },
  '& .MuiInputLabel-root.Mui-focused': {
    color: `${PURPLE} !important`,
  }
};

export const customTextFieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '50px',
    '& fieldset': { borderColor: '#B0B0B0' },
    '&:hover fieldset': { borderColor: 'black' },
    '&.Mui-focused': {
      ...purpleInputSx['& .MuiOutlinedInput-root'],
    },
    transition: 'border-color 0.2s',
  },
  '& .MuiInputLabel-root.Mui-focused': {
    color: PURPLE,
  },
};

export const filterMenuItemSx = {
  '&.Mui-selected': {
      backgroundColor: '#e0e0e0 !important',
      '&:hover': { backgroundColor: '#d5d5d5 !important' }
  },
  '&:hover': { backgroundColor: '#f5f5f5' }
};

export const gridStyles = {
    border: 'none', 
    borderRadius: 0, 
    backgroundColor: 'rgba(0, 0, 0, 0.02)',
    '& .MuiDataGrid-columnHeaders': { 
        backgroundColor: grey[300], 
        borderBottom: '1px solid rgba(224, 224, 224, 1)' 
    },
};