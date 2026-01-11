import React, { useState } from 'react';
import { Box, TextField, InputAdornment, MenuItem, Button, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Stack } from '@mui/material';
import { FaSearch, FaUndo, FaFilter } from 'react-icons/fa';
import { CATEGORIES, SORT_OPTIONS, purpleInputSx } from '../constants';

interface Props {
  isMobile: boolean;
  searchTerm: string;
  setSearchTerm: (val: string) => void;
  filterCategory: string;
  setFilterCategory: (val: string) => void;
  sortOrder: string;
  setSortOrder: (val: string) => void;
  onReset: () => void;
}

const DashboardFilters: React.FC<Props> = ({
  isMobile, searchTerm, setSearchTerm, filterCategory, 
  setFilterCategory, sortOrder, setSortOrder, onReset
}) => {
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
  const [tempFilter, setTempFilter] = useState({ category: filterCategory, sort: sortOrder });

  return (
    <>
      <Box sx={{ display: 'flex', gap: 2, mb: 4, mt: 3, alignItems: 'center' }}>
        <TextField
          variant="outlined" size="small" placeholder="Search complaints..."
          value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (<InputAdornment position="start"><FaSearch color="gray" /></InputAdornment>),
          }}
          sx={{ flexGrow: 1, ...purpleInputSx }}
        />

        {!isMobile ? (
          <>
            <TextField select size="small" label="Category" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} sx={{ minWidth: 150, ...purpleInputSx }}>
              {CATEGORIES.map(opt => <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>)}
            </TextField>

            <TextField select size="small" label="Sort By" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} sx={{ minWidth: 150, ...purpleInputSx }}>
              {SORT_OPTIONS.map(opt => <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>)}
            </TextField>

            <Button variant="contained" onClick={onReset} startIcon={<FaUndo />} sx={{ borderRadius: "50px", bgcolor: "#491d74", textTransform: "none", height: "40px" }}>
              Reset
            </Button>
          </>
        ) : (
          <IconButton onClick={() => { setTempFilter({ category: filterCategory, sort: sortOrder }); setIsFilterDialogOpen(true); }} sx={{ border: "1px solid #ccc" }}>
            <FaFilter size={18} />
          </IconButton>
        )}
      </Box>

      {/* Mobile Dialog */}
      <Dialog open={isFilterDialogOpen} onClose={() => setIsFilterDialogOpen(false)} fullWidth>
        <DialogTitle>Filter & Sort</DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 1 }}>
            <TextField select label="Category" value={tempFilter.category} onChange={(e) => setTempFilter({ ...tempFilter, category: e.target.value })} fullWidth sx={purpleInputSx}>
               {CATEGORIES.map(opt => <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>)}
            </TextField>
            <TextField select label="Sort By" value={tempFilter.sort} onChange={(e) => setTempFilter({ ...tempFilter, sort: e.target.value })} fullWidth sx={purpleInputSx}>
               {SORT_OPTIONS.map(opt => <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>)}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsFilterDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={() => { setFilterCategory(tempFilter.category); setSortOrder(tempFilter.sort); setIsFilterDialogOpen(false); }} sx={{ bgcolor: "#491d74" }}>
            Apply
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default DashboardFilters;