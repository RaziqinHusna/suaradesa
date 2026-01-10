import React from 'react';
import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import { NotificationFilterType } from '../types';

interface NotificationFilterProps {
  value: NotificationFilterType;
  onChange: (event: React.MouseEvent<HTMLElement>, newFilter: NotificationFilterType | null) => void;
}

const toggleGroupSx = { 
    mb: 2, 
    alignSelf: 'flex-start', 
    borderRadius: '50px', 
    boxShadow: 1,
    backgroundColor: 'white',
    '& .MuiToggleButtonGroup-grouped': { 
        border: 0, 
        '&:first-of-type': { borderRadius: '50px 0 0 50px' }, 
        '&:last-of-type': { borderRadius: '0 50px 50px 0' } 
     } 
};

const btnSx = { width: '100px', textTransform: 'none', '&.Mui-selected': { backgroundColor: '#FBDD50', color: 'black' } };

const NotificationFilter: React.FC<NotificationFilterProps> = ({ value, onChange }) => {
  return (
    <ToggleButtonGroup value={value} exclusive onChange={onChange} size="small" sx={toggleGroupSx}>
      <ToggleButton value="all" sx={btnSx}>All</ToggleButton>
      <ToggleButton value="unread" sx={btnSx}>Unread</ToggleButton>
    </ToggleButtonGroup>
  );
};

export default NotificationFilter;