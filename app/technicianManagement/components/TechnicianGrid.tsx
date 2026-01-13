import React, { useMemo } from 'react';
import { DataGrid, GridRenderCellParams, GridColDef, GridSortModel } from '@mui/x-data-grid';
import { Button, Typography } from '@mui/material';
import { FaEdit } from 'react-icons/fa';
import { Technicians } from '../types';
import { gridStyles } from '../constants';

interface Props {
  rows: Technicians[];
  loading: boolean;
  isMobile: boolean;
  paginationModel: { page: number; pageSize: number };
  setPaginationModel: (model: { page: number; pageSize: number }) => void;
  sortModel: GridSortModel;
  setSortModel: (model: GridSortModel) => void;
  hoveredRowId: string | null;
  setHoveredRowId: (id: string | null) => void;
  onToggleAvailability: (tech: Technicians) => void;
  onEdit: (tech: Technicians) => void;
}

const TechnicianGrid: React.FC<Props> = ({
  rows, loading, isMobile, paginationModel, setPaginationModel,
  sortModel, setSortModel, hoveredRowId, setHoveredRowId,
  onToggleAvailability, onEdit
}) => {

  const columns: GridColDef[] = useMemo(() => {
    const commonButtonStyles = {
        minWidth: 'auto', padding: '6px 10px', textTransform: 'none',
        color: 'text.secondary', display: 'inline-flex', alignItems: 'center',
        gap: 1, '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.05)' }
    };

    if (isMobile) {
      return [
        { field: 'tech_name', headerName: 'Full Name', flex: 1, display: 'flex', width: 100, alignItems: 'center' },
        { field: 'specialization', headerName: 'Specialization', flex: 1, display: 'flex', width: 100, alignItems: 'center' },
        {
          field: 'availability', headerName: 'Availability', width: 90, flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
          renderCell: (params: GridRenderCellParams) => {
            const isHovered = hoveredRowId === params.row.staff_id;
            const isAvailable = params.row.availability;
            const bgColor = isAvailable ? '#E8F5E9' : '#FFEBEE';
            const hoverColor = isAvailable ? '#cedecfff' : '#d3bbbfff';
            return (
              <Button size="small" onClick={() => onToggleAvailability(params.row)} color={params.row.availability ? 'success' : 'error'}
                onMouseEnter={() => setHoveredRowId(params.row.staff_id)} onMouseLeave={() => setHoveredRowId(null)}
                style={{ backgroundColor: isHovered ? hoverColor : bgColor, transition: 'background-color 0.3s', borderRadius: '50px', fontSize: '12px', flex: 1, whiteSpace: 'nowrap', textTransform: 'none', padding: '2px 5px', fontWeight: 'bold' }}>
                {params.row.availability ? 'Available' : 'Unavailable'}
              </Button>
            );
          },
        },
        {
          field: 'edit', headerName: 'Edit', width: 50, display: 'flex', alignItems: 'center', flex: 1,
          renderCell: (params: GridRenderCellParams) => (
            <Button size="small" sx={commonButtonStyles} onClick={() => onEdit(params.row)}>
              <FaEdit size={14} color="#000" />
              <Typography variant="body2" sx={{ color: 'black', fontWeight: 400, whiteSpace: 'nowrap' }}>Edit</Typography>
            </Button>
          )
        }
      ];
    }

    return [
      { 
        field: 'tech_image_url', headerName: 'Profile', width: 70, align: 'center', headerAlign: 'center', sortable: false,
        renderCell: (params) => (
          <div style={{ height: '100%', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: 40, height: 40, borderRadius: '50%', backgroundColor: 'white', padding: 2, display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
              <img src={params.value} alt={params.row.tech_name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
            </div>
          </div>
        )
      },
      { field: 'tech_name', headerName: 'Full Name', flex: 1.5, minWidth: 150, display: 'flex', alignItems: 'center' },
      { field: 'staff_id', headerName: 'Staff ID', width: 120, align: 'center', headerAlign: 'center', display: 'flex', alignItems: 'center' },
      { field: 'specialization', headerName: 'Specialization', flex: 1.2, minWidth: 160, display: 'flex', alignItems: 'center' },
      { field: 'tech_phone', headerName: 'Phone Number', width: 150, align: 'center', headerAlign: 'center', display: 'flex', alignItems: 'center' },
      {
        field: 'availability', headerName: 'Availability', 
        width: 140, align: 'center', headerAlign: 'center', 
        display: 'flex', alignItems: 'center',
        renderCell: (params: GridRenderCellParams) => {
            const isHovered = hoveredRowId === params.row.staff_id;
            const isAvailable = params.row.availability;
            const bgColor = isAvailable ? '#E8F5E9' : '#FFEBEE';
            const hoverColor = isAvailable ? '#cedecfff' : '#d3bbbfff';
          return (
            <Button size="small" onClick={() => onToggleAvailability(params.row)} 
              // Visual feedback: Green for Available, Red for Unavailable
              color={params.row.availability ? 'success' : 'error'}
              onMouseEnter={() => setHoveredRowId(params.row.staff_id)} 
              onMouseLeave={() => setHoveredRowId(null)}
              style={{ backgroundColor: isHovered ? hoverColor : bgColor, 
                  transition: 'background-color 0.3s', borderRadius: '50px', 
                  fontSize: '12px', width: '100%', whiteSpace: 'nowrap', 
                  textTransform: 'none', padding: '2px 5px', fontWeight: 'bold' }}>
              {params.row.availability ? 'Available' : 'Unavailable'}
            </Button>
          );
        },
      },
      {
        field: 'edit', headerName: 'Edit', width: 90, sortable: false, align: 'center', headerAlign: 'center', display: 'flex', alignItems: 'center',
        renderCell: (params: GridRenderCellParams) => (
          <Button size="small" sx={commonButtonStyles} onClick={() => onEdit(params.row)}>
            <FaEdit size={16} color="#000" />
            <Typography variant="body2" sx={{ color: 'black', fontWeight: 400, whiteSpace: 'nowrap' }}>Edit</Typography>
          </Button>
        )
      }
    ];
  }, [isMobile, hoveredRowId, onToggleAvailability, onEdit, setHoveredRowId]);

  return (
    <div style={{ width: '100%', minHeight: '300px', flex: 1 }}>
        <DataGrid
            rows={rows}
            columns={columns}
            getRowId={(row) => row.id}
            loading={loading}
            paginationMode="client"
            paginationModel={paginationModel}
            onPaginationModelChange={setPaginationModel}
            disableRowSelectionOnClick disableColumnResize disableColumnMenu
            getRowHeight={() => 50} sortingOrder={[]} sortModel={sortModel}
            onSortModelChange={setSortModel}
            sx={gridStyles}
        />
    </div>
  );
};

export default TechnicianGrid;