import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import {
  fetchEmployeeById,
  createEmployeeThunk,
  updateEmployeeThunk,
  saveEmployeeDetailsThunk,
  fetchEmployeeSalaryThunk,
  saveEmployeeSalaryThunk,
  fetchEmployeePayrollThunk,
  saveEmployeePayrollThunk,
  clearSelectedEmployee,
  clearError,
} from '../features/employees/employeeSlice';
import type {
  CreateEmployeeDto,
  UpdateEmployeeDto,
  EmployeeDetailDto,
  EmployeeSalaryDto,
  EmployeePayrollDto,
} from '../types/employee.types';

/**
 * useEmployeeForm — feature hook for the 4-tab EmployeeMasterForm.
 *
 * Exposes:
 *  - selectedEmployee   : full Employee entity (for pre-filling edit)
 *  - createdEmployeeId  : the numeric id returned after Tab 1 CREATE
 *  - employeeDetail     : Tab 2 data
 *  - employeeSalary     : Tab 3 data
 *  - employeePayroll    : Tab 4 data
 *  - tabLoading         : per-tab save/load loading flag
 *  - error              : last error or null
 *
 *  - loadEmployee(id)   : fetch full employee by id (populates selectedEmployee)
 *  - createEmp(dto)     : Tab 1 — create (returns thunk Promise)
 *  - updateEmp(dto)     : Tab 1 — update (returns thunk Promise)
 *  - saveDetail(dto)    : Tab 2 — save employee details
 *  - loadSalary(id)     : Tab 3 — fetch salary
 *  - saveSalary(dto)    : Tab 3 — save salary
 *  - loadPayroll(id)    : Tab 4 — fetch payroll
 *  - savePayroll(dto)   : Tab 4 — save payroll
 *  - clearForm()        : reset all selected/form state
 *  - dismissError()
 */
const useEmployeeForm = () => {
  const dispatch = useAppDispatch();

  const selectedEmployee = useAppSelector((state) => state.employees.selectedEmployee);
  const createdEmployeeId = useAppSelector((state) => state.employees.createdEmployeeId);
  const employeeDetail = useAppSelector((state) => state.employees.employeeDetail);
  const employeeSalary = useAppSelector((state) => state.employees.employeeSalary);
  const employeePayroll = useAppSelector((state) => state.employees.employeePayroll);
  const tabLoading = useAppSelector((state) => state.employees.tabLoading);
  const error = useAppSelector((state) => state.employees.error);

  const loadEmployee = useCallback(
    (id: number) => dispatch(fetchEmployeeById(id)),
    [dispatch]
  );

  const createEmp = useCallback(
    (dto: CreateEmployeeDto) => dispatch(createEmployeeThunk(dto)),
    [dispatch]
  );

  const updateEmp = useCallback(
    (dto: UpdateEmployeeDto) => dispatch(updateEmployeeThunk(dto)),
    [dispatch]
  );

  const saveDetail = useCallback(
    (dto: EmployeeDetailDto) => dispatch(saveEmployeeDetailsThunk(dto)),
    [dispatch]
  );

  const loadSalary = useCallback(
    (id: number) => dispatch(fetchEmployeeSalaryThunk(id)),
    [dispatch]
  );

  const saveSalary = useCallback(
    (dto: EmployeeSalaryDto) => dispatch(saveEmployeeSalaryThunk(dto)),
    [dispatch]
  );

  const loadPayroll = useCallback(
    (id: number) => dispatch(fetchEmployeePayrollThunk(id)),
    [dispatch]
  );

  const savePayroll = useCallback(
    (dto: EmployeePayrollDto) => dispatch(saveEmployeePayrollThunk(dto)),
    [dispatch]
  );

  const clearForm = useCallback(
    () => dispatch(clearSelectedEmployee()),
    [dispatch]
  );

  const dismissError = useCallback(() => dispatch(clearError()), [dispatch]);

  return {
    selectedEmployee,
    createdEmployeeId,
    employeeDetail,
    employeeSalary,
    employeePayroll,
    tabLoading,
    error,
    loadEmployee,
    createEmp,
    updateEmp,
    saveDetail,
    loadSalary,
    saveSalary,
    loadPayroll,
    savePayroll,
    clearForm,
    dismissError,
  };
};

export default useEmployeeForm;
