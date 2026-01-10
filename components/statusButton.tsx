import React from 'react';
import { Chip } from '@mui/material';
import { grey } from '@mui/material/colors';

interface StatusChipProps {
  status: string | null;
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
        bgcolor: '#FCE4EC', // Light Pink 
        color: '#C2185B'    // Dark Pink text 
    },

    // 3. Assigned Technician (Blue) 
    'Assigned Technician': {
        bgcolor: '#E3F2FD', // Light Blue
        color: '#1565C0'    // Dark Blue text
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


const StatusChip: React.FC<StatusChipProps> = ({ status }) => {
  const { label, bgcolor, color } = getStatusProps(status);

  // Note: The FaCircle import and Box component are no longer required in this file
  // if this is the only place the dot was used.

  return (
    <Chip 
      // --- CHANGE IS HERE: Label is now just the text string ---
      label={label} 
      size="small" 
      sx={{ 
          width: 'fit-content', 
          minWidth: 140,        
          px: 2, 
          backgroundColor: bgcolor, 
          color: color,
          fontWeight: 600, 
          border: 'none', 
          textTransform: 'none',
          boxShadow: 'none',
      }}
    />
  );
};

export default StatusChip;