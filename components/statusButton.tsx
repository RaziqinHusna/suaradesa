import React from 'react';
import { Chip, SxProps, Theme } from '@mui/material';
import { grey } from '@mui/material/colors';

interface StatusChipProps {
  status: string | null;
  // Add support for custom styles passed from parent (e.g., width)
  sx?: SxProps<Theme>; 
}

// Custom configuration mapping status names to specific colors
const CUSTOM_STATUS_MAP = {
    // 1. Case Submitted (Light Purple) 
    'Case Submitted': { 
        bgcolor: 'rgba(73, 29, 116, 0.1)', 
        color: '#491D74' 
    },

    // 2. In Review (Pink) 
    'In Review': {
        bgcolor: '#FCE4EC', 
        color: '#C2185B' 
    },

    // 3. Assigned Technician (Blue) 
    'Assigned Technician': {
        bgcolor: '#E3F2FD', 
        color: '#1565C0' 
    },

    // 4. In Progress (Yellow)
    'In Progress': {
        bgcolor: 'rgba(255, 226, 130, 0.5)', 
        color: '#ec9e00ff' 
    },

    // 5. Success/Complete (Green) 
    'Closed Case': {
        bgcolor: '#E8F5E9', 
        color: '#2E7D32' 
    },

    // 6. Warning/Escalation (Orange) 
    'Request to Close Case': {
        bgcolor: '#FFF3E0', 
        color: '#F9A825' 
    },

    // 7. Alert/Stuck (Red) 
    'Stuck': {
        bgcolor: '#FFEBEE', 
        color: '#D32F2F' 
    },
};

const getStatusProps = (status: string | null) => {
  if (!status) {
    return { label: 'N/A', bgcolor: grey[100], color: grey[700] };
  }

  const customProps = CUSTOM_STATUS_MAP[status as keyof typeof CUSTOM_STATUS_MAP];
  
  if (customProps) {
      return { label: status, ...customProps };
  }
  
  // Fallback default
  return { label: status, bgcolor: grey[100], color: grey[700] };
};

const StatusChip: React.FC<StatusChipProps> = ({ status, sx }) => {
  const { label, bgcolor, color } = getStatusProps(status);

  return (
    <Chip 
      label={label} 
      size="small" 
      sx={{ 
          // Default styles
          width: 'fit-content', 
          minWidth: 140,        
          px: 2, 
          backgroundColor: bgcolor, 
          color: color,
          fontWeight: 600, 
          border: 'none', 
          textTransform: 'none',
          boxShadow: 'none',
          
          // Spread incoming styles (like width: '200px') here to override defaults
          ...sx 
      }}
    />
  );
};

export default StatusChip;