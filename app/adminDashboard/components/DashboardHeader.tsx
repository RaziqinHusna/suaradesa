import React from 'react';
import { Box, TextField, MenuItem } from '@mui/material';
import { grey } from '@mui/material/colors';
import { TIME_PERIOD_OPTIONS, COLORS } from '../constants/themeConstants';

interface DashboardHeaderProps {
  timePeriod: string;
  onPeriodChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const filterInputStyles = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '50px',
    height: '40px',
    '&.Mui-focused fieldset': { borderColor: `${COLORS.PURPLE} !important` },
  },
  '& .MuiInputLabel-root.Mui-focused': { color: `${COLORS.PURPLE} !important` }
};

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ 
  timePeriod, 
  onPeriodChange 
}) => {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, height: '40px' }}>
      <h1 style={{ margin: 0, color: COLORS.BLACK }}>Dashboard</h1>
      
      <TextField
        select
        size="small"
        label="Period"
        value={timePeriod}
        onChange={onPeriodChange}
        sx={{ ...filterInputStyles, width: '160px' }}
      >
        {TIME_PERIOD_OPTIONS.map((option) => (
          <MenuItem 
            key={option.value} 
            value={option.value}
            sx={{ fontSize: '14px', backgroundColor: option.value === timePeriod ? grey[200] : 'inherit' }}
          >
            {option.label}
          </MenuItem>
        ))}
      </TextField>
    </Box>
  );
};