import React from 'react';
import { ToggleButton, ToggleButtonGroup, SxProps, Theme } from '@mui/material';
import { NotificationFilterType } from '../types';

interface NotificationFilterProps {
  value: NotificationFilterType;
  onChange: (event: React.MouseEvent<HTMLElement>, newFilter: NotificationFilterType | null) => void;
}

// define styles
const groupStyles: SxProps<Theme> = { 
    mb: 2, 
    alignSelf: 'flex-start', 
    borderRadius: '50px', 
    boxShadow: 1,
    backgroundColor: 'white',
    // custom rounding for the shape
    '& .MuiToggleButtonGroup-grouped': { 
        border: 0, 
        '&:first-of-type': { borderRadius: '50px 0 0 50px' }, 
        '&:last-of-type': { borderRadius: '0 50px 50px 0' } 
     } 
};

const buttonStyles: SxProps<Theme> = { 
    width: '100px', 
    textTransform: 'none', 
    '&.Mui-selected': { 
        backgroundColor: '#FBDD50', 
        color: 'black',
        // maintain background color on hover when selected
        '&:hover': { backgroundColor: '#e3c644' } 
    } 
};

// NotificationFilter Component
// to toggle between "All" and "Unread" notification lists
const NotificationFilter: React.FC<NotificationFilterProps> = ({ value, onChange }) => {
  return (
    <ToggleButtonGroup 
      value={value} 
      exclusive 
      onChange={onChange} 
      size="small" 
      aria-label="notification filter"
      sx={groupStyles}
    >
      <ToggleButton value="all" sx={buttonStyles}>All</ToggleButton>
      <ToggleButton value="unread" sx={buttonStyles}>Unread</ToggleButton>
    </ToggleButtonGroup>
  );
};

export default NotificationFilter;