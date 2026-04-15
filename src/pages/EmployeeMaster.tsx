import React, { useState } from 'react';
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
} from '@mui/material';
import { DataGrid, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../app/hooks';
import { deleteEmployee, type Employee } from '../features/employees/employeeSlice';

const EmployeeMaster: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const employees = useAppSelector((state) => state.employees.list);

  const [searchText, setSearchText] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState<string | null>(null);

  const handleAddNew = () => {
    navigate('/employee-master/form', { state: { mode: 'create' } });
  };

  const handleEdit = (employee: Employee) => {
    navigate('/employee-master/form', { state: { mode: 'modify', employee } });
  };

  const handleView = (employee: Employee) => {
    navigate('/employee-master/form', { state: { mode: 'view', employee } });
  };

  const handleDeleteClick = (id: string) => {
    setEmployeeToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (employeeToDelete) {
      dispatch(deleteEmployee(employeeToDelete));
    }
    setDeleteDialogOpen(false);
    setEmployeeToDelete(null);
  };

  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch =
      emp.empName?.toLowerCase().includes(searchText.toLowerCase()) ||
      emp.email?.toLowerCase().includes(searchText.toLowerCase());
    const matchesRole = roleFilter ? emp.designation === roleFilter : true;
    const matchesStatus = statusFilter ? emp.status === statusFilter : true;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 120, headerAlign: 'center', align: 'center' },
    { field: 'empName', headerName: 'Employee Name', flex: 1 },
    { field: 'email', headerName: 'Email', flex: 1 },
    { field: 'designation', headerName: 'Role', flex: 1 },
    {
      field: 'status',
      headerName: 'Status',
      width: 140,
      renderCell: (params: GridRenderCellParams) => (
        <Chip
          label={params.value}
          size="small"
          sx={{
            fontWeight: 600,
            color: params.value === 'Active' ? '#16a34a' : '#ef4444',
            backgroundColor: params.value === 'Active' ? '#dcfce7' : '#fee2e2',
            borderRadius: '6px',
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
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton onClick={() => handleView(emp)} size="small" sx={{ color: '#6C63FF' }}>
              <ViewIcon fontSize="small" />
            </IconButton>
            <IconButton onClick={() => handleEdit(emp)} size="small" sx={{ color: '#f59e0b' }}>
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton onClick={() => handleDeleteClick(emp.id)} size="small" sx={{ color: '#ef4444' }}>
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Box>
        );
      },
    },
  ];

  const uniqueRoles = Array.from(new Set(employees.map((e) => e.designation).filter(Boolean)));

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800, color: '#2D2D2D' }}>
            Employee Master
          </Typography>
          <Typography sx={{ fontSize: '0.85rem', color: '#7A7A7A' }}>
            Manage and view all employee records
          </Typography>
        </Box>
        <Button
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

      {/* Filters */}
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', p: 2, bgcolor: 'white', borderRadius: '12px', border: '1px solid #EBEBEB' }}>
        <TextField
          size="small"
          placeholder="Search by Name or Email"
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
          <InputLabel id="filter-role-label">Role</InputLabel>
          <Select
            labelId="filter-role-label"
            value={roleFilter}
            label="Role"
            onChange={(e) => setRoleFilter(e.target.value)}
            sx={{ borderRadius: '8px' }}
          >
            <MenuItem value=""><em>All Roles</em></MenuItem>
            {uniqueRoles.map((role) => (
              <MenuItem key={role} value={role}>{role}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel id="filter-status-label">Status</InputLabel>
          <Select
            labelId="filter-status-label"
            value={statusFilter}
            label="Status"
            onChange={(e) => setStatusFilter(e.target.value)}
            sx={{ borderRadius: '8px' }}
          >
            <MenuItem value=""><em>All Statuses</em></MenuItem>
            <MenuItem value="Active">Active</MenuItem>
            <MenuItem value="Inactive">Inactive</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Grid */}
      <Box sx={{ flex: 1, minHeight: 400, bgcolor: 'white', borderRadius: '12px', overflow: 'hidden', border: '1px solid #EBEBEB' }}>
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

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} sx={{ '& .MuiDialog-paper': { borderRadius: '12px', p: 1 } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>Confirm Deletion</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this employee? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)} sx={{ color: '#7A7A7A', textTransform: 'none', fontWeight: 600 }}>Cancel</Button>
          <Button onClick={confirmDelete} variant="contained" color="error" sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600 }}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default EmployeeMaster;
