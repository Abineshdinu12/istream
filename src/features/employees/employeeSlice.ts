import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type {
  Employee,
  EmployeeResponseDto,
  CreateEmployeeDto,
  UpdateEmployeeDto,
  EmployeeDetailDto,
  EmployeeSalaryDto,
  EmployeePayrollDto,
} from '../../types/employee.types';
import * as api from '../../services/employeeApi';

// ─── Thunks ───────────────────────────────────────────────────────────────────

export const fetchAllEmployees = createAsyncThunk(
  'employees/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await api.getAllEmployees();
    } catch (e) {
      return rejectWithValue((e as Error).message);
    }
  }
);

export const fetchEmployeeById = createAsyncThunk(
  'employees/fetchById',
  async (id: number, { rejectWithValue }) => {
    try {
      return await api.getEmployeeById(id);
    } catch (e) {
      return rejectWithValue((e as Error).message);
    }
  }
);

export const createEmployeeThunk = createAsyncThunk(
  'employees/create',
  async (dto: CreateEmployeeDto, { rejectWithValue }) => {
    try {
      return await api.createEmployee(dto);
    } catch (e) {
      return rejectWithValue((e as Error).message);
    }
  }
);

export const updateEmployeeThunk = createAsyncThunk(
  'employees/update',
  async (dto: UpdateEmployeeDto, { rejectWithValue }) => {
    try {
      return await api.updateEmployee(dto);
    } catch (e) {
      return rejectWithValue((e as Error).message);
    }
  }
);

export const deleteEmployeeThunk = createAsyncThunk(
  'employees/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      await api.deleteAllEmployeeData(id);
      return id;
    } catch (e) {
      return rejectWithValue((e as Error).message);
    }
  }
);

export const saveEmployeeDetailsThunk = createAsyncThunk(
  'employees/saveDetails',
  async (dto: EmployeeDetailDto, { rejectWithValue }) => {
    try {
      return await api.saveEmployeeDetails(dto);
    } catch (e) {
      return rejectWithValue((e as Error).message);
    }
  }
);

export const fetchEmployeeSalaryThunk = createAsyncThunk(
  'employees/fetchSalary',
  async (employeeId: number, { rejectWithValue }) => {
    try {
      return await api.getEmployeeSalary(employeeId);
    } catch (e) {
      return rejectWithValue((e as Error).message);
    }
  }
);

export const saveEmployeeSalaryThunk = createAsyncThunk(
  'employees/saveSalary',
  async (dto: EmployeeSalaryDto, { rejectWithValue }) => {
    try {
      await api.saveEmployeeSalary(dto);
      return dto;
    } catch (e) {
      return rejectWithValue((e as Error).message);
    }
  }
);

export const fetchEmployeePayrollThunk = createAsyncThunk(
  'employees/fetchPayroll',
  async (employeeId: number, { rejectWithValue }) => {
    try {
      return await api.getEmployeePayroll(employeeId);
    } catch (e) {
      return rejectWithValue((e as Error).message);
    }
  }
);

export const saveEmployeePayrollThunk = createAsyncThunk(
  'employees/savePayroll',
  async (dto: EmployeePayrollDto, { rejectWithValue }) => {
    try {
      await api.saveEmployeePayroll(dto);
      return dto;
    } catch (e) {
      return rejectWithValue((e as Error).message);
    }
  }
);

// ─── State ────────────────────────────────────────────────────────────────────

interface EmployeeState {
  list: Employee[];
  selectedEmployee: Employee | null;
  createdEmployeeId: number | null; // tracks id after Tab 1 create
  employeeDetail: EmployeeDetailDto | null;
  employeeSalary: EmployeeSalaryDto | null;
  employeePayroll: EmployeePayrollDto | null;
  loading: boolean;
  tabLoading: boolean; // per-tab save indicator
  error: string | null;
}

const initialState: EmployeeState = {
  list: [],
  selectedEmployee: null,
  createdEmployeeId: null,
  employeeDetail: null,
  employeeSalary: null,
  employeePayroll: null,
  loading: false,
  tabLoading: false,
  error: null,
};

// ─── Slice ────────────────────────────────────────────────────────────────────

const employeeSlice = createSlice({
  name: 'employees',
  initialState,
  reducers: {
    clearSelectedEmployee(state) {
      state.selectedEmployee = null;
      state.createdEmployeeId = null;
      state.employeeDetail = null;
      state.employeeSalary = null;
      state.employeePayroll = null;
      state.error = null;
    },
    setCreatedEmployeeId(state, action) {
      state.createdEmployeeId = action.payload;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // ── fetchAll ──────────────────────────────────────────────────────────────
    builder
      .addCase(fetchAllEmployees.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllEmployees.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchAllEmployees.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // ── fetchById ─────────────────────────────────────────────────────────────
    builder
      .addCase(fetchEmployeeById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEmployeeById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedEmployee = action.payload;
      })
      .addCase(fetchEmployeeById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // ── create ──────────────────────────────────────────────────────────────
    builder
      .addCase(createEmployeeThunk.pending, (state) => {
        state.tabLoading = true;
        state.error = null;
      })
      .addCase(createEmployeeThunk.fulfilled, (state, action) => {
        state.tabLoading = false;
        state.createdEmployeeId = (action.payload as EmployeeResponseDto).id;
      })
      .addCase(createEmployeeThunk.rejected, (state, action) => {
        state.tabLoading = false;
        state.error = action.payload as string;
      });

    // ── update ─────────────────────────────────────────────────────────────
    builder
      .addCase(updateEmployeeThunk.pending, (state) => {
        state.tabLoading = true;
        state.error = null;
      })
      .addCase(updateEmployeeThunk.fulfilled, (state, action) => {
        state.tabLoading = false;
        const updated = action.payload as EmployeeResponseDto;
        const idx = state.list.findIndex((e) => e.id === updated.id);
        if (idx !== -1) {
          state.list[idx] = { ...state.list[idx], ...updated };
        }
        state.createdEmployeeId = updated.id;
      })
      .addCase(updateEmployeeThunk.rejected, (state, action) => {
        state.tabLoading = false;
        state.error = action.payload as string;
      });

    // ── delete ─────────────────────────────────────────────────────────────
    builder
      .addCase(deleteEmployeeThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteEmployeeThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.list = state.list.filter((e) => e.id !== (action.payload as number));
      })
      .addCase(deleteEmployeeThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // ── saveDetails ────────────────────────────────────────────────────────
    builder
      .addCase(saveEmployeeDetailsThunk.pending, (state) => {
        state.tabLoading = true;
        state.error = null;
      })
      .addCase(saveEmployeeDetailsThunk.fulfilled, (state, action) => {
        state.tabLoading = false;
        state.employeeDetail = action.payload as EmployeeDetailDto;
      })
      .addCase(saveEmployeeDetailsThunk.rejected, (state, action) => {
        state.tabLoading = false;
        state.error = action.payload as string;
      });

    // ── fetchSalary ────────────────────────────────────────────────────────
    builder
      .addCase(fetchEmployeeSalaryThunk.pending, (state) => {
        state.tabLoading = true;
        state.error = null;
      })
      .addCase(fetchEmployeeSalaryThunk.fulfilled, (state, action) => {
        state.tabLoading = false;
        state.employeeSalary = action.payload as EmployeeSalaryDto;
      })
      .addCase(fetchEmployeeSalaryThunk.rejected, (state, action) => {
        state.tabLoading = false;
        state.error = action.payload as string;
      });

    // ── saveSalary ─────────────────────────────────────────────────────────
    builder
      .addCase(saveEmployeeSalaryThunk.pending, (state) => {
        state.tabLoading = true;
        state.error = null;
      })
      .addCase(saveEmployeeSalaryThunk.fulfilled, (state, action) => {
        state.tabLoading = false;
        state.employeeSalary = action.payload as EmployeeSalaryDto;
      })
      .addCase(saveEmployeeSalaryThunk.rejected, (state, action) => {
        state.tabLoading = false;
        state.error = action.payload as string;
      });

    // ── fetchPayroll ───────────────────────────────────────────────────────
    builder
      .addCase(fetchEmployeePayrollThunk.pending, (state) => {
        state.tabLoading = true;
        state.error = null;
      })
      .addCase(fetchEmployeePayrollThunk.fulfilled, (state, action) => {
        state.tabLoading = false;
        state.employeePayroll = action.payload as EmployeePayrollDto;
      })
      .addCase(fetchEmployeePayrollThunk.rejected, (state, action) => {
        state.tabLoading = false;
        state.error = action.payload as string;
      });

    // ── savePayroll ────────────────────────────────────────────────────────
    builder
      .addCase(saveEmployeePayrollThunk.pending, (state) => {
        state.tabLoading = true;
        state.error = null;
      })
      .addCase(saveEmployeePayrollThunk.fulfilled, (state, action) => {
        state.tabLoading = false;
        state.employeePayroll = action.payload as EmployeePayrollDto;
      })
      .addCase(saveEmployeePayrollThunk.rejected, (state, action) => {
        state.tabLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearSelectedEmployee, setCreatedEmployeeId, clearError } =
  employeeSlice.actions;

export default employeeSlice.reducer;

// ─── Re-export types for convenience ─────────────────────────────────────────
export type { Employee };
