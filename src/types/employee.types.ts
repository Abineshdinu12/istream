// ─── Generic API Response wrapper ────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T | null;
}

// ─── Tab 1: Personal + Contacts + Qualifications ─────────────────────────────
export interface ContactDto {
  type: string;
  mobileNo: string;
  telephoneNo: string;
  address: string;
  contactPerson: string;
}

export interface QualificationDto {
  qualification: string;
  experience: string;
  certificatePath?: string | null;
}

export interface CreateEmployeeDto {
  empName: string;
  aliasName: string;
  designation: string;
  gender: string;
  dateOfBirth: string; // ISO date string
  religion: string;
  maritalStatus: string;
  contacts: ContactDto[];
  qualifications: QualificationDto[];
}

export interface UpdateEmployeeDto {
  id: number;
  empName: string;
  aliasName?: string;
  designation?: string;
  gender?: string;
  dateOfBirth: string;
  religion?: string;
  maritalStatus?: string;
  contacts: ContactDto[];
  qualifications: QualificationDto[];
}

export interface EmployeeResponseDto {
  id: number;
  empName: string;
  aliasName: string;
  designation: string;
  gender: string;
  dateOfBirth: string;
  religion: string;
  maritalStatus: string;
  contacts: ContactDto[];
  qualifications: QualificationDto[];
}

// Full Employee entity (used in GetAll / GetById)
export interface Employee {
  id: number;
  empName: string;
  aliasName: string;
  designation: string;
  gender: string;
  dateOfBirth: string;
  religion: string;
  maritalStatus: string;
  contacts: ContactDto[];
  qualifications: QualificationDto[];
  employeeDetail?: EmployeeDetailDto | null;
  employeeSalary?: EmployeeSalaryDto | null;
  employeePayrollDetail?: EmployeePayrollDto | null;
}

// ─── Tab 2: Employee Details ──────────────────────────────────────────────────
export interface EmployeeDetailDto {
  employeeId: number;
  dateOfJoin?: string | null;
  contractStartDate?: string | null;
  dateOfLeaving?: string | null;
  visaCategory?: string | null;
  noticePeriodDays?: number | null;
  // Organisation
  company?: string | null;
  branch?: string | null;
  division?: string | null;
  department?: string | null;
  section?: string | null;
  workCategory?: string | null;
  // CPR
  cprNo?: string | null;
  cprExpiry?: string | null;
  designationAsPerId?: string | null;
  // Passport
  nationality?: string | null;
  passportNo?: string | null;
  passportName?: string | null;
  passportExpiry?: string | null;
  issuedPlace?: string | null;
  // RP
  rpSponsor?: string | null;
  rpNo?: string | null;
  rpExpiry?: string | null;
  // GOSI
  gosiNo?: string | null;
  gosiSalary?: number | null;
  // Vacation
  lastVacationDate?: string | null;
  vacationRejoinedDate?: string | null;
}

// ─── Tab 3: Salary & Benefits ─────────────────────────────────────────────────
export interface AllowanceDto {
  allowanceName: string;
  value: number;
}

export interface BenefitDto {
  benefitName: string;
  benefitValue: number;
  percentageByCompany: number;
  deductionAmount: number;
  deductionType: number; // enum value
}

export interface EmployeeSalaryDto {
  employeeId: number;
  grade?: string | null;
  gradeLevel?: string | null;
  salaryType?: string | null;
  basicSalary?: number | null;
  isOvertimeEligible: boolean;
  useFixedOvertimeRate: boolean;
  overtimeRate?: number | null;
  supplier?: string | null;
  commission?: number | null;
  allowances: AllowanceDto[];
  benefits: BenefitDto[];
}

// ─── Tab 4: Payroll & Other ───────────────────────────────────────────────────
export interface EmployeePayrollDto {
  employeeId: number;
  payrollGenerateAllowed: boolean;
  payslipPrintingAllowed: boolean;
  accrualsGenerateAllowed: boolean;
  manageAttendance: boolean;
  canCheckAnytime: boolean;
  ignoreBreakDuration: boolean;
  ignoreLatAttendanceDeduction: boolean;
  workShift?: string | null;
  modeOfPayment?: string | null;
  bankACNo?: string | null;
  bank?: string | null;
  salaryCurrency?: string | null;
  exchangeRate?: number | null;
  weekendsAllowed: boolean;
  holidaysAllowed: boolean;
  destinationCountry?: string | null;
  airport?: string | null;
  estimatedAirfare?: number | null;
  airfareFrequencyMonths?: number | null;
  defaultOperationName?: string | null;
  defaultCostHead?: string | null;
  fileRef?: string | null;
  labourCamp?: string | null;
  isAccommodated: boolean;
  manpowerCategory?: string | null;
  payrollCategory?: string | null;
  accrualsCategory?: string | null;
  otherCategory?: string | null;
}
