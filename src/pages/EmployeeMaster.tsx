import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert,
  Snackbar,
} from '@mui/material';
import { DataGrid, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import useEmployee from '../hooks/useEmployee';
import type { Employee } from '../types/employee.types';

const EmployeeMaster: React.FC = () => {
  const navigate = useNavigate();
  const { employees, loading, error, fetchAll, deleteEmp, dismissError } = useEmployee();

  const [searchText, setSearchText] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState<number | null>(null);
  const [successMsg, setSuccessMsg] = useState('');

  // Load all employees on mount
  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleAddNew = () => {
    navigate('/employee-master/form', { state: { mode: 'create' } });
  };

  const handleEdit = (employee: Employee) => {
    navigate('/employee-master/form', { state: { mode: 'modify', employee } });
  };

  const handleView = (employee: Employee) => {
    navigate('/employee-master/form', { state: { mode: 'view', employee } });
  };

  const handleDeleteClick = (id: number) => {
    setEmployeeToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (employeeToDelete !== null) {
      const result = await deleteEmp(employeeToDelete);
      if (deleteEmp.fulfilled.match(result)) {
        setSuccessMsg('Employee deleted successfully.');
      }
    }
    setDeleteDialogOpen(false);
    setEmployeeToDelete(null);
  };

  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch =
      emp.empName?.toLowerCase().includes(searchText.toLowerCase()) ||
      emp.designation?.toLowerCase().includes(searchText.toLowerCase());
    const matchesRole = roleFilter ? emp.designation === roleFilter : true;
    const matchesStatus = statusFilter ? emp.gender === statusFilter : true;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const columns: GridColDef[] = [
    {
      field: 'id',
      headerName: 'ID',
      width: 80,
      headerAlign: 'center',
      align: 'center',
    },
    { field: 'empName', headerName: 'Employee Name', flex: 1 },
    { field: 'aliasName', headerName: 'Alias', flex: 1 },
    { field: 'designation', headerName: 'Designation', flex: 1 },
    {
      field: 'gender',
      headerName: 'Gender',
      width: 100,
    },
    {
      field: 'maritalStatus',
      headerName: 'Marital Status',
      width: 140,
      renderCell: (params: GridRenderCellParams) => (
        <Chip
          label={params.value || '—'}
          size="small"
          sx={{
            fontWeight: 600,
            fontSize: '0.72rem',
            borderRadius: '6px',
            color: '#6C63FF',
            backgroundColor: '#6C63FF18',
          }}
        />
      ),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 160,
      headerAlign: 'center',
      align: 'center',
      sortable: false,
      renderCell: (params: GridRenderCellParams) => {
        const emp = params.row as Employee;
        return (
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            <IconButton
              id={`view-btn-${emp.id}`}
              onClick={() => handleView(emp)}
              size="small"
              sx={{ color: '#6C63FF' }}
              title="View"
            >
              <ViewIcon fontSize="small" />
            </IconButton>
            <IconButton
              id={`edit-btn-${emp.id}`}
              onClick={() => handleEdit(emp)}
              size="small"
              sx={{ color: '#f59e0b' }}
              title="Edit"
            >
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton
              id={`delete-btn-${emp.id}`}
              onClick={() => handleDeleteClick(emp.id)}
              size="small"
              sx={{ color: '#ef4444' }}
              title="Delete"
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Box>
        );
      },
    },
  ];

  const uniqueRoles = Array.from(
    new Set(employees.map((e) => e.designation).filter(Boolean))
  );

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 3 }}>
      {/* ── Header ── */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800, color: '#2D2D2D' }}>
            Employee Master
          </Typography>
          <Typography sx={{ fontSize: '0.85rem', color: '#7A7A7A' }}>
            Manage and view all employee records
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            id="refresh-btn"
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={fetchAll}
            disabled={loading}
            sx={{
              borderRadius: '10px',
              textTransform: 'none',
              fontWeight: 600,
              borderColor: '#E0E0E0',
              color: '#7A7A7A',
              '&:hover': { borderColor: '#6C63FF', color: '#6C63FF' },
            }}
          >
            Refresh
          </Button>
          <Button
            id="add-employee-btn"
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAddNew}
            sx={{
              borderRadius: '10px',
              textTransform: 'none',
              fontWeight: 700,
              background: 'linear-gradient(135deg, #6C63FF, #8E7CFF)',
              boxShadow: '0 4px 15px rgba(108,99,255,0.3)',
              '&:hover': { background: 'linear-gradient(135deg, #5a52e0, #7d6ee8)' },
            }}
          >
            Add New Employee
          </Button>
        </Box>
      </Box>

      {/* ── API Error Banner ── */}
      {error && (
        <Alert
          severity="error"
          onClose={dismissError}
          sx={{ borderRadius: '10px', fontWeight: 500 }}
        >
          {error}
        </Alert>
      )}

      {/* ── Filters ── */}
      <Box
        sx={{
          display: 'flex',
          gap: 2,
          flexWrap: 'wrap',
          p: 2,
          bgcolor: 'white',
          borderRadius: '12px',
          border: '1px solid #EBEBEB',
        }}
      >
        <TextField
          id="search-input"
          size="small"
          placeholder="Search by Name or Designation"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          slotProps={{
            input: {
              startAdornment: <SearchIcon sx={{ color: '#7A7A7A', mr: 1, fontSize: 20 }} />,
            },
          }}
          sx={{ flex: 1, minWidth: 200, '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
        />
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel id="filter-role-label">Designation</InputLabel>
          <Select
            labelId="filter-role-label"
            id="filter-role"
            value={roleFilter}
            label="Designation"
            onChange={(e) => setRoleFilter(e.target.value)}
            sx={{ borderRadius: '8px' }}
          >
            <MenuItem value=""><em>All</em></MenuItem>
            {uniqueRoles.map((role) => (
              <MenuItem key={role} value={role}>
                {role}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel id="filter-gender-label">Gender</InputLabel>
          <Select
            labelId="filter-gender-label"
            id="filter-gender"
            value={statusFilter}
            label="Gender"
            onChange={(e) => setStatusFilter(e.target.value)}
            sx={{ borderRadius: '8px' }}
          >
            <MenuItem value=""><em>All</em></MenuItem>
            <MenuItem value="Male">Male</MenuItem>
            <MenuItem value="Female">Female</MenuItem>
            <MenuItem value="Other">Other</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* ── Data Grid ── */}
      <Box
        sx={{
          flex: 1,
          minHeight: 400,
          bgcolor: 'white',
          borderRadius: '12px',
          overflow: 'hidden',
          border: '1px solid #EBEBEB',
          position: 'relative',
        }}
      >
        {loading && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: 'rgba(255,255,255,0.7)',
              zIndex: 10,
              borderRadius: '12px',
            }}
          >
            <CircularProgress size={36} sx={{ color: '#6C63FF' }} />
          </Box>
        )}
        <DataGrid
          rows={filteredEmployees}
          columns={columns}
          autoPageSize
          disableRowSelectionOnClick
          sx={{
            border: 'none',
            '& .MuiDataGrid-columnHeaders': {
              backgroundColor: '#F9FAFC',
              borderBottom: '1px solid #EBEBEB',
              color: '#4B5563',
              fontWeight: 700,
            },
            '& .MuiDataGrid-cell': {
              borderBottom: '1px solid #f3f4f6',
            },
            '& .MuiDataGrid-row:hover': {
              backgroundColor: '#f9fafb',
            },
          }}
        />
      </Box>

      {/* ── Delete Confirmation Dialog ── */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        sx={{ '& .MuiDialog-paper': { borderRadius: '12px', p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Confirm Deletion</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to permanently delete this employee and all associated
            records? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            id="cancel-delete-btn"
            onClick={() => setDeleteDialogOpen(false)}
            sx={{ color: '#7A7A7A', textTransform: 'none', fontWeight: 600 }}
          >
            Cancel
          </Button>
          <Button
            id="confirm-delete-btn"
            onClick={confirmDelete}
            variant="contained"
            color="error"
            sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600 }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Success Snackbar ── */}
      <Snackbar
        open={!!successMsg}
        autoHideDuration={3000}
        onClose={() => setSuccessMsg('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity="success"
          onClose={() => setSuccessMsg('')}
          sx={{ borderRadius: '12px', fontWeight: 500 }}
        >
          {successMsg}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default EmployeeMaster;
