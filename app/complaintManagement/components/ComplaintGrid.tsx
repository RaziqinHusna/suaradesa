import React, { useMemo } from 'react';
import { Box, Button, Typography } from '@mui/material';
import { DataGrid, GridColDef, GridRenderCellParams, GridSortModel } from '@mui/x-data-grid';
import { FaEdit } from 'react-icons/fa';
import moment from 'moment';
import StatusChip from '@/components/statusButton';
import { Complaint, Technician } from '../types';

interface Props {
  rows: Complaint[];
  loading: boolean;
  isMobile: boolean;
  isTablet: boolean;
  technicians: Technician[];
  onEdit: (complaint: Complaint) => void;
  paginationModel: { page: number; pageSize: number };
  setPaginationModel: (model: { page: number; pageSize: number }) => void;
  sortModel: GridSortModel;
  setSortModel: (model: GridSortModel) => void;
}

export const ComplaintGrid: React.FC<Props> = ({
  rows, loading, isMobile, isTablet, technicians, onEdit, 
  paginationModel, setPaginationModel, sortModel, setSortModel
}) => {
  
  const technicianMap = useMemo(() => 
    new Map(technicians.map(tech => [String(tech.id), tech.tech_name])), 
  [technicians]);

  // Define column logic
  const getColumns = (): GridColDef[] => {
    // Shared Actions Column
    const actionCol: GridColDef = {
      field: 'actions', headerName: 'Action', flex: 0.8, minWidth: 100, sortable: false, filterable: false,
      renderCell: (params: GridRenderCellParams) => (
        <Button size="small" onClick={() => onEdit(params.row as Complaint)} sx={{ gap: 1, minWidth: 'auto', textTransform: 'none', color: 'text.secondary', '&:hover': { backgroundColor: 'rgba(0,0,0,0.05)' } }}>
          <FaEdit size={16} color="black" />
          <Typography variant="body2" sx={{ color: 'black', fontWeight: 400 }}>Edit</Typography>
        </Button>
      )
    };

    const indexCol: GridColDef = {
      field: 'row_index', headerName: 'ID', flex: 0.5, minWidth: 50, sortable: false, filterable: false,
      renderCell: (p: GridRenderCellParams) => p.api.getRowIndexRelativeToVisibleRows(p.id) + (paginationModel.page * paginationModel.pageSize) + 1
    };

    // 1. MOBILE COLUMNS
    if (isMobile) {
      return [
        indexCol,
        { field: 'complaint_title', headerName: 'Title', flex: 2, minWidth: 100 },
        actionCol
      ];
    }
    
    // 2. TABLET COLUMNS
    if (isTablet) {
        return [
            indexCol,
            { field: 'complaint_title', headerName: 'Title', flex: 2, minWidth: 140 },
            { field: 'complaint_category', headerName: 'Category', flex: 0.8, minWidth: 90 },
            { 
                field: 'complaint_status', 
                headerName: 'Status', 
                flex: 1.5, 
                minWidth: 220, // Increased to fit the button
                renderCell: (p) => (
                    // Force width to 200px so all are same length
                    <StatusChip status={p.value as string} sx={{ width: '200px' }} /> 
                ) 
            },
            actionCol
        ];
    }

    // 3. DESKTOP COLUMNS (Default)
    return [
       { field: 'row_index', headerName: 'ID', flex: 0.5, minWidth: 80, sortable: false, filterable: false, renderCell: (p) => p.api.getRowIndexRelativeToVisibleRows(p.id) + (paginationModel.page * paginationModel.pageSize) + 1 },
       { field: 'created_at', headerName: 'Submitted', flex: 1, minWidth: 120, renderCell: (p) => moment(p.row.created_at).format('YYYY-MM-DD HH:mm') },
       { field: 'complaint_title', headerName: 'Title', flex: 2, minWidth: 120 },
       { field: 'complaint_category', headerName: 'Category', flex: 0.8, minWidth: 90 }, 
       { 
           field: 'complaint_status', 
           headerName: 'Status', 
           flex: 1.5, 
           minWidth: 220, // Increased to fit the button
           renderCell: (p) => (
             // Force width to 200px so all are same length
             <StatusChip status={p.value as string} sx={{ width: '200px' }} />
           ) 
       }, 
       { field: 'complaint_location', headerName: 'Location', flex: 1, minWidth: 90 },
       { field: 'technician_id', headerName: 'Technician', flex: 1, minWidth: 120, renderCell: (p) => !p.value ? 'Not Assigned' : (technicianMap.get(String(p.value)) || 'Invalid ID') },
       actionCol
    ];
  };

  return (
    <Box sx={{ flex: 1, width: '100%', minHeight: '300px', overflowX: 'hidden' }}>
      <DataGrid
        rows={rows}
        columns={getColumns()}
        getRowId={(row) => row.complaint_id}
        loading={loading}
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        sortModel={sortModel}
        onSortModelChange={setSortModel}
        disableRowSelectionOnClick
        disableColumnResize
        getRowHeight={() => 'auto'}
        sx={{
          border: 'none', borderRadius: 0, backgroundColor: 'var(--color-white)',
          '& .MuiDataGrid-virtualScroller': { overflowX: 'hidden' },
          '& .MuiDataGrid-columnHeaders': { backgroundColor: 'var(--color-white)', borderBottom: '1px solid rgba(224, 224, 224, 1)' },
          '& .MuiDataGrid-columnHeaderTitle': { fontWeight: 'bold' },
          '& .MuiDataGrid-cell': { display: 'flex', alignItems: 'center', py: 1, whiteSpace: 'normal !important', wordWrap: 'break-word !important', borderRight: 'none' },
          '& .MuiDataGrid-columnHeader': { borderRight: 'none' },
          '& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within, & .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within': { outline: 'none !important' },
          '& .MuiDataGrid-row': { backgroundColor: 'transparent', '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.05) !important' } }
        }}
      />
    </Box>
  );
};