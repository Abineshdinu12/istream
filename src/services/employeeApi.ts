import apiClient from './apiClient';
import type {
  ApiResponse,
  Employee,
  EmployeeResponseDto,
  CreateEmployeeDto,
  UpdateEmployeeDto,
  EmployeeDetailDto,
  EmployeeSalaryDto,
  EmployeePayrollDto,
} from '../types/employee.types';

// ─── Tab 1: Personal CRUD ──────────────────────────────────────────────────────

export const getAllEmployees = async (): Promise<Employee[]> => {
  const res = await apiClient.get<ApiResponse<Employee[]>>('/Getall');
  return res.data.data ?? [];
};

export const getEmployeeById = async (id: number): Promise<Employee | null> => {
  const res = await apiClient.get<ApiResponse<Employee>>(`/GetbyId/${id}`);
  return res.data.data ?? null;
};

export const createEmployee = async (
  dto: CreateEmployeeDto
): Promise<EmployeeResponseDto> => {
  const res = await apiClient.post<ApiResponse<EmployeeResponseDto>>('/CreateEMP', dto);
  if (!res.data.data) throw new Error('No data returned from Create');
  return res.data.data;
};

export const updateEmployee = async (
  dto: UpdateEmployeeDto
): Promise<EmployeeResponseDto> => {
  const res = await apiClient.put<ApiResponse<EmployeeResponseDto>>('/UpdateById', dto);
  if (!res.data.data) throw new Error('No data returned from Update');
  return res.data.data;
};

export const deleteEmployee = async (id: number): Promise<void> => {
  await apiClient.delete(`/DeleteBy/${id}`);
};

export const deleteAllEmployeeData = async (id: number): Promise<void> => {
  await apiClient.delete(`/deleteemployeeData/${id}`);
};

// ─── Tab 2: Employee Details ───────────────────────────────────────────────────

export const saveEmployeeDetails = async (
  dto: EmployeeDetailDto
): Promise<EmployeeDetailDto> => {
  const res = await apiClient.post<ApiResponse<EmployeeDetailDto>>(
    '/saveemployeedetails',
    dto
  );
  if (!res.data.data) throw new Error('No data returned from SaveEmployeeDetails');
  return res.data.data;
};

// ─── Tab 3: Salary & Benefits ─────────────────────────────────────────────────

export const saveEmployeeSalary = async (
  dto: EmployeeSalaryDto
): Promise<void> => {
  await apiClient.post<ApiResponse<EmployeeSalaryDto>>('/saveemployeesalary', dto);
};

export const getEmployeeSalary = async (
  employeeId: number
): Promise<EmployeeSalaryDto | null> => {
  const res = await apiClient.get<ApiResponse<EmployeeSalaryDto>>(
    `/getemployeesalary/${employeeId}`
  );
  return res.data.data ?? null;
};

export const updateEmployeeSalary = async (
  dto: EmployeeSalaryDto
): Promise<void> => {
  await apiClient.put<ApiResponse<null>>('/updateemployeesalary', dto);
};

// ─── Tab 4: Payroll & Other ───────────────────────────────────────────────────

export const saveEmployeePayroll = async (
  dto: EmployeePayrollDto
): Promise<void> => {
  await apiClient.post<ApiResponse<null>>('/saveemployeepayroll', dto);
};

export const getEmployeePayroll = async (
  employeeId: number
): Promise<EmployeePayrollDto | null> => {
  const res = await apiClient.get<ApiResponse<EmployeePayrollDto>>(
    `/getemployeepayroll/${employeeId}`
  );
  return res.data.data ?? null;
};
