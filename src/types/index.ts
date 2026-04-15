// Auth State Types
export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

// UI State Types
export interface UIState {
  sidebarOpen: boolean;
}

// Employee Form Types
export interface PersonalDetails {
  empName: string;
  aliasName: string;
  designation: string;
  gender: string;
  dateOfBirth: string | null;
  religion: string;
  maritalStatus: string;
}

export interface EmployeeDetails {
  dateOfJoin: string | null;
  contractStartDate: string | null;
  visaCategory: string;
  noticePeriod: string;
  idCprNo: string;
  passportNo: string;
  passportExpiry: string | null;
  company: string;
  branch: string;
  department: string;
}

export interface SalaryBenefits {
  grade: string;
  salaryType: string;
  basicSalary: string;
  housingAllowance: string;
  transportAllowance: string;
  otherAllowance: string;
  overtime: boolean;
}

export interface PayrollDetails {
  workShift: string;
  paymentMode: string;
  bankName: string;
  accountNo: string;
  iban: string;
  biometricAttendance: boolean;
  manualAttendance: boolean;
}

export interface EmployeeFormData {
  personal: PersonalDetails;
  employment: EmployeeDetails;
  salary: SalaryBenefits;
  payroll: PayrollDetails;
}
