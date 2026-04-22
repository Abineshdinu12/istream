import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import {
  fetchAllEmployees,
  createEmployeeThunk,
  updateEmployeeThunk,
  deleteEmployeeThunk,
  clearError,
} from '../features/employees/employeeSlice';
import type { CreateEmployeeDto, UpdateEmployeeDto } from '../types/employee.types';

/**
 * useEmployee — feature hook for the Employee list / grid page.
 *
 * Exposes:
 *  - employees   : Employee[] from the Redux store
 *  - loading     : global list loading flag
 *  - error       : last error message or null
 *  - fetchAll()  : load all employees from the API
 *  - createEmp() : POST to CreateEMP endpoint
 *  - updateEmp() : PUT to UpdateById endpoint
 *  - deleteEmp() : DELETE all employee data by id
 *  - dismissError()
 */
const useEmployee = () => {
  const dispatch = useAppDispatch();

  const employees = useAppSelector((state) => state.employees.list);
  const loading = useAppSelector((state) => state.employees.loading);
  const error = useAppSelector((state) => state.employees.error);

  const fetchAll = useCallback(() => {
    dispatch(fetchAllEmployees());
  }, [dispatch]);

  const createEmp = useCallback(
    (dto: CreateEmployeeDto) => dispatch(createEmployeeThunk(dto)),
    [dispatch]
  );

  const updateEmp = useCallback(
    (dto: UpdateEmployeeDto) => dispatch(updateEmployeeThunk(dto)),
    [dispatch]
  );

  const deleteEmp = useCallback(
    (id: number) => dispatch(deleteEmployeeThunk(id)),
    [dispatch]
  );

  const dismissError = useCallback(() => dispatch(clearError()), [dispatch]);

  return { employees, loading, error, fetchAll, createEmp, updateEmp, deleteEmp, dismissError };
};

export default useEmployee;
