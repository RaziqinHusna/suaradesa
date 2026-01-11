import React from 'react';
import { Box, Button, Typography } from '@mui/material';
import { DataGrid, GridRenderCellParams, GridColDef, GridSortModel } from '@mui/x-data-grid';
import moment from 'moment';
import { FaEye } from 'react-icons/fa';
import StatusChip from '@/components/statusButton';
import { Complaint } from '../types';

interface Props {
  complaints: Complaint[];
  loading: boolean;
  isMobile: boolean;
  isTablet: boolean;
  onView: (complaint: Complaint) => void;
  paginationModel: { page: number; pageSize: number };
  setPaginationModel: (model: { page: number; pageSize: number }) => void;
  sortModel: GridSortModel;
  setSortModel: (model: GridSortModel) => void;
}

const ComplaintGrid: React.FC<Props> = ({ 
  complaints, loading, isMobile, isTablet, onView, 
  paginationModel, setPaginationModel, sortModel, setSortModel 
}) => {

  const getColumns = (): GridColDef[] => {
    // 1. Action Column
    const actionColumn: GridColDef = {
      field: 'actions',
      headerName: 'Action', 
      flex: isMobile || isTablet ? 1 : 0.8,
      sortable: false,
      filterable: false,
      minWidth: isTablet ? 90 : 100, 
      headerClassName: 'bold-header',
      renderCell: (params: GridRenderCellParams) => (
        <Button
          size="small"
          sx={{
            minWidth: 'auto',
            padding: '6px 10px',
            textTransform: 'none',
            color: '#000000', 
            display: 'inline-flex',
            alignItems: 'center',
            gap: 1, 
            '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.05)' }
          }}
          onClick={() => onView(params.row as Complaint)}
        >
          <FaEye size={16} /> 
          <Typography variant="body2" sx={{ fontWeight: 400 }}>View</Typography>
        </Button>
      )
    };

    // 2. Status Column (UPDATED)
    const statusColumn: GridColDef = {
      field: 'complaint_status', 
      headerName: 'Status', 
      flex: 1.5, // Increased flex slightly
      minWidth: 220, // Increased width to fit the button
      headerClassName: 'bold-header',
      renderCell: (params: GridRenderCellParams) => (
        <StatusChip 
            status={params.value as string} 
            sx={{ width: '200px' }} // Force fixed width
        />
      ),
    };

    // 3. Title Column
    const titleColumn: GridColDef = { 
      field: 'complaint_title', 
      headerName: 'Title', 
      flex: isMobile ? 2 : (isTablet ? 1.5 : 2),
      minWidth: isMobile ? 100 : 140,
      headerClassName: 'bold-header' 
    };

    // --- Column Layouts ---

    if (isMobile) {
      return [titleColumn, statusColumn, actionColumn];
    } 
    
    else if (isTablet) {
      return [
        titleColumn,
        { field: 'complaint_category', headerName: 'Category', flex: 0.8, minWidth: 90 },
        statusColumn,
        actionColumn
      ];
    } 
    
    else {
      // Desktop
      return [
        titleColumn,
        { field: 'complaint_category', headerName: 'Category', flex: 0.8, minWidth: 90 },
        statusColumn,
        { field: 'created_at', headerName: 'Submitted', flex: 1, minWidth: 150, renderCell: (params: GridRenderCellParams) => moment(params.row.created_at).format('YYYY-MM-DD HH:mm') },
        actionColumn
      ];
    }
  };

  return (
    <Box sx={{ flex: 1, width: '100%', minHeight: '300px' }}>
      <DataGrid
        key={isMobile ? 'mobile-grid' : 'desktop-grid'} 
        rows={complaints}
        columns={getColumns()}
        getRowId={(row) => row.complaint_id}
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        loading={loading}
        disableRowSelectionOnClick
        disableColumnResize 
        getRowHeight={() => 'auto'} 
        sortModel={sortModel}
        onSortModelChange={setSortModel}
        sx={{
          border: 'none', borderRadius: 0, backgroundColor: 'var(--color-white)', 
          '& .MuiDataGrid-columnHeaders': { backgroundColor: 'var(--color-white)', borderBottom: '1px solid rgba(224, 224, 224, 1)' },
          '& .MuiDataGrid-columnHeaderTitle': { fontWeight: 'bold' },
          '& .MuiDataGrid-cell': { display: 'flex', alignItems: 'center', py: 1, whiteSpace: 'normal !important', wordWrap: 'break-word !important', borderRight: 'none' },
          '& .MuiDataGrid-columnHeader': { borderRight: 'none' },
          '& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within, & .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within': { outline: 'none !important' },
          '& .MuiDataGrid-footerContainer': { backgroundColor: 'var(--color-white)', borderTop: '1px solid rgba(224, 224, 224, 1)', color: 'var(--color-black)' },
          '& .MuiDataGrid-row': { backgroundColor: 'var(--color-white)', '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.05) !important' } }
        }}
      />
    </Box>
  );
};

export default ComplaintGrid;