import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import useEmployeeForm from '../hooks/useEmployeeForm';
import {
  createEmployeeThunk,
  updateEmployeeThunk,
  saveEmployeeDetailsThunk,
  saveEmployeeSalaryThunk,
  saveEmployeePayrollThunk,
} from '../features/employees/employeeSlice';
import type {
  Employee,
  CreateEmployeeDto,
  UpdateEmployeeDto,
  EmployeeDetailDto,
  EmployeeSalaryDto,
  EmployeePayrollDto,
  AllowanceDto,
} from '../types/employee.types';
import {
  Box,
  Typography,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  FormControlLabel,
  Checkbox,
  Button,
  Divider,
  Chip,
  Paper,
  Alert,
  Snackbar,
  InputAdornment,
  Tabs,
  Tab,
  Grid,
  CircularProgress,
  IconButton,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
} from '@mui/material';
import {
  Person,
  Work,
  AttachMoney,
  AccountBalance,
  Save,
  Refresh,
  Cancel,
  CheckCircle,
  Add,
  Delete,
} from '@mui/icons-material';

// ─── Constants ────────────────────────────────────────────────────────────────
const SECTIONS = [
  'Personal Details',
  'Employee Details',
  'Salary & Benefits',
  'Payroll & Other',
];
const sectionIcons = [
  <Person key="p" />,
  <Work key="w" />,
  <AttachMoney key="a" />,
  <AccountBalance key="b" />,
];

// ─── Shared field styles ──────────────────────────────────────────────────────
const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '10px',
    '&.Mui-focused fieldset': { borderColor: '#6C63FF', borderWidth: 2 },
  },
  '& .MuiInputLabel-root.Mui-focused': { color: '#6C63FF' },
};

// ─── Sub-components ───────────────────────────────────────────────────────────
const SectionCard: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({
  title, icon, children,
}) => (
  <Paper elevation={0} sx={{ border: '1px solid #EBEBEB', borderRadius: '16px', overflow: 'hidden', mb: 3 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 3, py: 2, background: 'linear-gradient(135deg, #6C63FF08, #8E7CFF05)', borderBottom: '1px solid #EBEBEB' }}>
      <Box sx={{ width: 34, height: 34, borderRadius: '10px', background: 'linear-gradient(135deg, #6C63FF, #8E7CFF)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
        {React.cloneElement(icon as React.ReactElement<{ sx?: object }>, { sx: { fontSize: 18 } })}
      </Box>
      <Typography sx={{ fontWeight: 700, fontSize: '0.92rem', color: '#2D2D2D' }}>{title}</Typography>
    </Box>
    <Box sx={{ p: 3 }}>{children}</Box>
  </Paper>
);

interface StyledSelectProps {
  id: string; label: string; value: string; options: string[];
  onChange: (v: string) => void; required?: boolean; disabled?: boolean;
}
const StyledSelect: React.FC<StyledSelectProps> = ({ id, label, value, options, onChange, required, disabled }) => (
  <FormControl fullWidth sx={fieldSx} required={required} size="small">
    <InputLabel id={`${id}-label`}>{label}</InputLabel>
    <Select labelId={`${id}-label`} id={id} value={value} label={label} onChange={(e) => onChange(e.target.value)} sx={{ borderRadius: '10px' }} disabled={disabled}>
      <MenuItem value=""><em>Select {label}</em></MenuItem>
      {options.map((o) => <MenuItem key={o} value={o}>{o}</MenuItem>)}
    </Select>
  </FormControl>
);

const CheckCard: React.FC<{ id: string; label: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }> = ({ id, label, checked, onChange, disabled }) => (
  <Box sx={{ display: 'inline-flex', alignItems: 'center', px: 2, py: 1, borderRadius: '10px', border: '1px solid #EBEBEB', background: checked ? '#6C63FF08' : 'transparent', transition: 'all 0.2s' }}>
    <FormControlLabel
      control={<Checkbox id={id} checked={checked} onChange={(e) => onChange(e.target.checked)} disabled={disabled} sx={{ color: '#D0D0D0', '&.Mui-checked': { color: '#6C63FF' } }} />}
      label={<Typography sx={{ fontSize: '0.85rem', fontWeight: 500, color: checked ? '#6C63FF' : '#2D2D2D' }}>{label}</Typography>}
      sx={{ m: 0 }}
    />
  </Box>
);

const MoneyField: React.FC<{ id: string; label: string; value: string; onChange: (v: string) => void; disabled?: boolean }> = ({ id, label, value, onChange, disabled }) => (
  <TextField id={id} fullWidth size="small" label={label} type="number" value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}
    slotProps={{ input: { startAdornment: <InputAdornment position="start">BHD</InputAdornment> } }}
    sx={fieldSx}
  />
);

const DateField: React.FC<{ id: string; label: string; value: string; onChange: (v: string) => void; disabled?: boolean }> = ({ id, label, value, onChange, disabled }) => (
  <TextField id={id} fullWidth size="small" label={label} type="date" value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}
    slotProps={{ inputLabel: { shrink: true } }}
    sx={fieldSx}
  />
);

// ─── Main Form Component ──────────────────────────────────────────────────────
interface Props {
  mode?: 'view' | 'create' | 'modify' | 'delete';
}

const EmployeeMasterForm: React.FC<Props> = ({ mode: propMode = 'create' }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const stateData = location.state as { mode?: string; employee?: Employee } | undefined;
  const currentMode = (stateData?.mode || propMode) as 'view' | 'create' | 'modify' | 'delete';
  const isView = currentMode === 'view';
  const isModify = currentMode === 'modify';

  const {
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
  } = useEmployeeForm();

  const [activeTab, setActiveTab] = useState(0);
  const [snackbar, setSnackbar] = useState<{ open: boolean; msg: string; severity: 'success' | 'error' }>({
    open: false, msg: '', severity: 'success',
  });

  // ── Resolved employee id (from create or passed-in edit) ──────────────────
  const passedEmployee = stateData?.employee;
  const [resolvedId, setResolvedId] = useState<number | null>(
    isModify || isView ? (passedEmployee?.id ?? null) : null
  );

  // ─ Sync created id back to resolvedId ────────────────────────────────────
  useEffect(() => {
    if (createdEmployeeId && !resolvedId) {
      setResolvedId(createdEmployeeId);
    }
  }, [createdEmployeeId, resolvedId]);

  // ─── TAB 1: Personal state ────────────────────────────────────────────────
  const [empName, setEmpName] = useState('');
  const [aliasName, setAliasName] = useState('');
  const [designation, setDesignation] = useState('');
  const [gender, setGender] = useState('');
  const [dob, setDob] = useState('');
  const [religion, setReligion] = useState('');
  const [maritalStatus, setMaritalStatus] = useState('');

  // Contacts sub-list
  const [contacts, setContacts] = useState([
    { type: '', mobileNo: '', telephoneNo: '', address: '', contactPerson: '' },
  ]);
  // Qualifications sub-list
  const [qualifications, setQualifications] = useState([
    { qualification: '', experience: '', certificatePath: '' },
  ]);

  // ─── TAB 2: Employee Details state ────────────────────────────────────────
  const [dateOfJoin, setDateOfJoin] = useState('');
  const [contractStart, setContractStart] = useState('');
  const [dateOfLeaving, setDateOfLeaving] = useState('');
  const [visaCategory, setVisaCategory] = useState('');
  const [noticePeriod, setNoticePeriod] = useState('');
  const [company, setCompany] = useState('');
  const [branch, setBranch] = useState('');
  const [division, setDivision] = useState('');
  const [department, setDepartment] = useState('');
  const [section, setSection] = useState('');
  const [workCategory, setWorkCategory] = useState('');
  const [cprNo, setCprNo] = useState('');
  const [cprExpiry, setCprExpiry] = useState('');
  const [designationAsPerId, setDesignationAsPerId] = useState('');
  const [nationality, setNationality] = useState('');
  const [passportNo, setPassportNo] = useState('');
  const [passportName, setPassportName] = useState('');
  const [passportExpiry, setPassportExpiry] = useState('');
  const [issuedPlace, setIssuedPlace] = useState('');
  const [rpSponsor, setRpSponsor] = useState('');
  const [rpNo, setRpNo] = useState('');
  const [rpExpiry, setRpExpiry] = useState('');
  const [gosiNo, setGosiNo] = useState('');
  const [gosiSalary, setGosiSalary] = useState('');
  const [lastVacationDate, setLastVacationDate] = useState('');
  const [vacationRejoinedDate, setVacationRejoinedDate] = useState('');

  // ─── TAB 3: Salary state ──────────────────────────────────────────────────
  const [grade, setGrade] = useState('');
  const [gradeLevel, setGradeLevel] = useState('');
  const [salaryType, setSalaryType] = useState('');
  const [basicSalary, setBasicSalary] = useState('');
  const [isOvertimeEligible, setIsOvertimeEligible] = useState(false);
  const [useFixedOvertimeRate, setUseFixedOvertimeRate] = useState(false);
  const [overtimeRate, setOvertimeRate] = useState('');
  const [supplier, setSupplier] = useState('');
  const [commission, setCommission] = useState('');
  const [allowances, setAllowances] = useState<AllowanceDto[]>([
    { allowanceName: 'Housing', value: 0 },
    { allowanceName: 'Transport', value: 0 },
  ]);

  // ─── TAB 4: Payroll state ─────────────────────────────────────────────────
  const [payrollGenerateAllowed, setPayrollGenerateAllowed] = useState(false);
  const [payslipPrintingAllowed, setPayslipPrintingAllowed] = useState(false);
  const [accrualsGenerateAllowed, setAccrualsGenerateAllowed] = useState(false);
  const [manageAttendance, setManageAttendance] = useState(false);
  const [canCheckAnytime, setCanCheckAnytime] = useState(false);
  const [ignoreBreakDuration, setIgnoreBreakDuration] = useState(false);
  const [ignoreLatAttendanceDeduction, setIgnoreLatAttendanceDeduction] = useState(false);
  const [workShift, setWorkShift] = useState('');
  const [modeOfPayment, setModeOfPayment] = useState('');
  const [bankACNo, setBankACNo] = useState('');
  const [bank, setBank] = useState('');
  const [salaryCurrency, setSalaryCurrency] = useState('');
  const [exchangeRate, setExchangeRate] = useState('');
  const [weekendsAllowed, setWeekendsAllowed] = useState(false);
  const [holidaysAllowed, setHolidaysAllowed] = useState(false);
  const [destinationCountry, setDestinationCountry] = useState('');
  const [airport, setAirport] = useState('');
  const [estimatedAirfare, setEstimatedAirfare] = useState('');
  const [airfareFrequencyMonths, setAirfareFrequencyMonths] = useState('');
  const [defaultOperationName, setDefaultOperationName] = useState('');
  const [defaultCostHead, setDefaultCostHead] = useState('');
  const [fileRef, setFileRef] = useState('');
  const [labourCamp, setLabourCamp] = useState('');
  const [isAccommodated, setIsAccommodated] = useState(false);
  const [manpowerCategory, setManpowerCategory] = useState('');
  const [payrollCategory, setPayrollCategory] = useState('');
  const [accrualsCategory, setAccrualsCategory] = useState('');
  const [otherCategory, setOtherCategory] = useState('');

  // ─── Pre-fill edit mode ───────────────────────────────────────────────────
  useEffect(() => {
    if (passedEmployee) {
      setEmpName(passedEmployee.empName || '');
      setAliasName(passedEmployee.aliasName || '');
      setDesignation(passedEmployee.designation || '');
      setGender(passedEmployee.gender || '');
      setDob(passedEmployee.dateOfBirth ? passedEmployee.dateOfBirth.split('T')[0] : '');
      setReligion(passedEmployee.religion || '');
      setMaritalStatus(passedEmployee.maritalStatus || '');
      if (passedEmployee.contacts?.length) setContacts(passedEmployee.contacts.map(c => ({ ...c })));
      if (passedEmployee.qualifications?.length) setQualifications(passedEmployee.qualifications.map(q => ({ ...q, certificatePath: q.certificatePath || '' })));
    }
  }, [passedEmployee]);

  // Pre-fill Tab 2 from Redux store
  useEffect(() => {
    if (employeeDetail) {
      setDateOfJoin(employeeDetail.dateOfJoin?.split('T')[0] || '');
      setContractStart(employeeDetail.contractStartDate?.split('T')[0] || '');
      setDateOfLeaving(employeeDetail.dateOfLeaving?.split('T')[0] || '');
      setVisaCategory(employeeDetail.visaCategory || '');
      setNoticePeriod(employeeDetail.noticePeriodDays?.toString() || '');
      setCompany(employeeDetail.company || '');
      setBranch(employeeDetail.branch || '');
      setDivision(employeeDetail.division || '');
      setDepartment(employeeDetail.department || '');
      setSection(employeeDetail.section || '');
      setWorkCategory(employeeDetail.workCategory || '');
      setCprNo(employeeDetail.cprNo || '');
      setCprExpiry(employeeDetail.cprExpiry?.split('T')[0] || '');
      setDesignationAsPerId(employeeDetail.designationAsPerId || '');
      setNationality(employeeDetail.nationality || '');
      setPassportNo(employeeDetail.passportNo || '');
      setPassportName(employeeDetail.passportName || '');
      setPassportExpiry(employeeDetail.passportExpiry?.split('T')[0] || '');
      setIssuedPlace(employeeDetail.issuedPlace || '');
      setRpSponsor(employeeDetail.rpSponsor || '');
      setRpNo(employeeDetail.rpNo || '');
      setRpExpiry(employeeDetail.rpExpiry?.split('T')[0] || '');
      setGosiNo(employeeDetail.gosiNo || '');
      setGosiSalary(employeeDetail.gosiSalary?.toString() || '');
      setLastVacationDate(employeeDetail.lastVacationDate?.split('T')[0] || '');
      setVacationRejoinedDate(employeeDetail.vacationRejoinedDate?.split('T')[0] || '');
    }
  }, [employeeDetail]);

  // Pre-fill Tab 3 from Redux store
  useEffect(() => {
    if (employeeSalary) {
      setGrade(employeeSalary.grade || '');
      setGradeLevel(employeeSalary.gradeLevel || '');
      setSalaryType(employeeSalary.salaryType || '');
      setBasicSalary(employeeSalary.basicSalary?.toString() || '');
      setIsOvertimeEligible(employeeSalary.isOvertimeEligible);
      setUseFixedOvertimeRate(employeeSalary.useFixedOvertimeRate);
      setOvertimeRate(employeeSalary.overtimeRate?.toString() || '');
      setSupplier(employeeSalary.supplier || '');
      setCommission(employeeSalary.commission?.toString() || '');
      if (employeeSalary.allowances?.length) setAllowances(employeeSalary.allowances);
    }
  }, [employeeSalary]);

  // Pre-fill Tab 4 from Redux store
  useEffect(() => {
    if (employeePayroll) {
      setPayrollGenerateAllowed(employeePayroll.payrollGenerateAllowed);
      setPayslipPrintingAllowed(employeePayroll.payslipPrintingAllowed);
      setAccrualsGenerateAllowed(employeePayroll.accrualsGenerateAllowed);
      setManageAttendance(employeePayroll.manageAttendance);
      setCanCheckAnytime(employeePayroll.canCheckAnytime);
      setIgnoreBreakDuration(employeePayroll.ignoreBreakDuration);
      setIgnoreLatAttendanceDeduction(employeePayroll.ignoreLatAttendanceDeduction);
      setWorkShift(employeePayroll.workShift || '');
      setModeOfPayment(employeePayroll.modeOfPayment || '');
      setBankACNo(employeePayroll.bankACNo || '');
      setBank(employeePayroll.bank || '');
      setSalaryCurrency(employeePayroll.salaryCurrency || '');
      setExchangeRate(employeePayroll.exchangeRate?.toString() || '');
      setWeekendsAllowed(employeePayroll.weekendsAllowed);
      setHolidaysAllowed(employeePayroll.holidaysAllowed);
      setDestinationCountry(employeePayroll.destinationCountry || '');
      setAirport(employeePayroll.airport || '');
      setEstimatedAirfare(employeePayroll.estimatedAirfare?.toString() || '');
      setAirfareFrequencyMonths(employeePayroll.airfareFrequencyMonths?.toString() || '');
      setDefaultOperationName(employeePayroll.defaultOperationName || '');
      setDefaultCostHead(employeePayroll.defaultCostHead || '');
      setFileRef(employeePayroll.fileRef || '');
      setLabourCamp(employeePayroll.labourCamp || '');
      setIsAccommodated(employeePayroll.isAccommodated);
      setManpowerCategory(employeePayroll.manpowerCategory || '');
      setPayrollCategory(employeePayroll.payrollCategory || '');
      setAccrualsCategory(employeePayroll.accrualsCategory || '');
      setOtherCategory(employeePayroll.otherCategory || '');
    }
  }, [employeePayroll]);

  // Load Tab 2/3/4 data when entering edit mode
  useEffect(() => {
    if (resolvedId && (isModify || isView)) {
      loadEmployee(resolvedId);
    }
  }, [resolvedId, isModify, isView]);  // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (resolvedId && activeTab === 2) loadSalary(resolvedId);
  }, [activeTab, resolvedId]);  // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (resolvedId && activeTab === 3) loadPayroll(resolvedId);
  }, [activeTab, resolvedId]);  // eslint-disable-line react-hooks/exhaustive-deps

  // ─── Helpers ──────────────────────────────────────────────────────────────
  const showSuccess = (msg: string) => setSnackbar({ open: true, msg, severity: 'success' });
  const showError = (msg: string) => setSnackbar({ open: true, msg, severity: 'error' });

  // ─── Tab 1 Save ───────────────────────────────────────────────────────────
  const handleSaveTab1 = async (): Promise<number | null> => {
    const cleanedContacts = contacts.filter(c => c.mobileNo || c.address);
    const cleanedQuals = qualifications.filter(q => q.qualification);

    if (isModify && resolvedId) {
      const dto: UpdateEmployeeDto = {
        id: resolvedId,
        empName, aliasName, designation, gender,
        dateOfBirth: dob,
        religion, maritalStatus,
        contacts: cleanedContacts,
        qualifications: cleanedQuals,
      };
      const result = await updateEmp(dto);
      if (updateEmployeeThunk.fulfilled.match(result)) {
        showSuccess('Personal details updated!');
        return resolvedId;
      }
      showError((result.payload as string) || 'Update failed');
      return null;
    } else {
      const dto: CreateEmployeeDto = {
        empName, aliasName, designation, gender,
        dateOfBirth: dob,
        religion, maritalStatus,
        contacts: cleanedContacts,
        qualifications: cleanedQuals,
      };
      const result = await createEmp(dto);
      if (createEmployeeThunk.fulfilled.match(result)) {
        const newId = (result.payload as { id: number }).id;
        setResolvedId(newId);
        showSuccess('Employee created!');
        return newId;
      }
      showError((result.payload as string) || 'Create failed');
      return null;
    }
  };

  // ─── Tab 2 Save ───────────────────────────────────────────────────────────
  const handleSaveTab2 = async (empId: number): Promise<boolean> => {
    const dto: EmployeeDetailDto = {
      employeeId: empId,
      dateOfJoin: dateOfJoin || null,
      contractStartDate: contractStart || null,
      dateOfLeaving: dateOfLeaving || null,
      visaCategory: visaCategory || null,
      noticePeriodDays: noticePeriod ? Number(noticePeriod) : null,
      company: company || null, branch: branch || null,
      division: division || null, department: department || null,
      section: section || null, workCategory: workCategory || null,
      cprNo: cprNo || null, cprExpiry: cprExpiry || null,
      designationAsPerId: designationAsPerId || null,
      nationality: nationality || null,
      passportNo: passportNo || null, passportName: passportName || null,
      passportExpiry: passportExpiry || null, issuedPlace: issuedPlace || null,
      rpSponsor: rpSponsor || null, rpNo: rpNo || null, rpExpiry: rpExpiry || null,
      gosiNo: gosiNo || null, gosiSalary: gosiSalary ? Number(gosiSalary) : null,
      lastVacationDate: lastVacationDate || null,
      vacationRejoinedDate: vacationRejoinedDate || null,
    };
    const result = await saveDetail(dto);
    if (saveEmployeeDetailsThunk.fulfilled.match(result)) {
      showSuccess('Employee details saved!');
      return true;
    }
    showError((result.payload as string) || 'Save failed');
    return false;
  };

  // ─── Tab 3 Save ───────────────────────────────────────────────────────────
  const handleSaveTab3 = async (empId: number): Promise<boolean> => {
    const dto: EmployeeSalaryDto = {
      employeeId: empId,
      grade: grade || null, gradeLevel: gradeLevel || null,
      salaryType: salaryType || null,
      basicSalary: basicSalary ? Number(basicSalary) : null,
      isOvertimeEligible, useFixedOvertimeRate,
      overtimeRate: overtimeRate ? Number(overtimeRate) : null,
      supplier: supplier || null,
      commission: commission ? Number(commission) : null,
      allowances: allowances.filter(a => a.allowanceName && a.value > 0),
      benefits: [],
    };
    const result = await saveSalary(dto);
    if (saveEmployeeSalaryThunk.fulfilled.match(result)) {
      showSuccess('Salary details saved!');
      return true;
    }
    showError((result.payload as string) || 'Save failed');
    return false;
  };

  // ─── Tab 4 Save ───────────────────────────────────────────────────────────
  const handleSaveTab4 = async (empId: number): Promise<boolean> => {
    const dto: EmployeePayrollDto = {
      employeeId: empId,
      payrollGenerateAllowed, payslipPrintingAllowed, accrualsGenerateAllowed,
      manageAttendance, canCheckAnytime, ignoreBreakDuration, ignoreLatAttendanceDeduction,
      workShift: workShift || null, modeOfPayment: modeOfPayment || null,
      bankACNo: bankACNo || null, bank: bank || null,
      salaryCurrency: salaryCurrency || null,
      exchangeRate: exchangeRate ? Number(exchangeRate) : null,
      weekendsAllowed, holidaysAllowed,
      destinationCountry: destinationCountry || null, airport: airport || null,
      estimatedAirfare: estimatedAirfare ? Number(estimatedAirfare) : null,
      airfareFrequencyMonths: airfareFrequencyMonths ? Number(airfareFrequencyMonths) : null,
      defaultOperationName: defaultOperationName || null,
      defaultCostHead: defaultCostHead || null,
      fileRef: fileRef || null, labourCamp: labourCamp || null,
      isAccommodated,
      manpowerCategory: manpowerCategory || null,
      payrollCategory: payrollCategory || null,
      accrualsCategory: accrualsCategory || null,
      otherCategory: otherCategory || null,
    };
    const result = await savePayroll(dto);
    if (saveEmployeePayrollThunk.fulfilled.match(result)) {
      showSuccess('Payroll details saved!');
      return true;
    }
    showError((result.payload as string) || 'Save failed');
    return false;
  };

  // ─── Next tab handler — saves current tab first ───────────────────────────
  const handleNext = async () => {
    if (isView) { setActiveTab((p) => p + 1); return; }

    if (activeTab === 0) {
      const id = await handleSaveTab1();
      if (id) setActiveTab(1);
    } else if (activeTab === 1) {
      if (!resolvedId) { showError('Please save personal details first.'); return; }
      const ok = await handleSaveTab2(resolvedId);
      if (ok) setActiveTab(2);
    } else if (activeTab === 2) {
      if (!resolvedId) { showError('Please save personal details first.'); return; }
      const ok = await handleSaveTab3(resolvedId);
      if (ok) setActiveTab(3);
    }
  };

  // ─── Final save on Tab 4 ──────────────────────────────────────────────────
  const handleFinalSave = async () => {
    if (!resolvedId) { showError('Please complete previous tabs first.'); return; }
    const ok = await handleSaveTab4(resolvedId);
    if (ok) {
      clearForm();
      setTimeout(() => navigate('/employee-master'), 1500);
    }
  };

  // ─── Reset ────────────────────────────────────────────────────────────────
  const handleReset = () => {
    setEmpName(''); setAliasName(''); setDesignation(''); setGender('');
    setDob(''); setReligion(''); setMaritalStatus('');
    setContacts([{ type: '', mobileNo: '', telephoneNo: '', address: '', contactPerson: '' }]);
    setQualifications([{ qualification: '', experience: '', certificatePath: '' }]);
    setDateOfJoin(''); setContractStart(''); setDateOfLeaving('');
    setVisaCategory(''); setNoticePeriod(''); setCompany(''); setBranch('');
    setDivision(''); setDepartment(''); setSection(''); setWorkCategory('');
    setCprNo(''); setCprExpiry(''); setDesignationAsPerId('');
    setNationality(''); setPassportNo(''); setPassportName('');
    setPassportExpiry(''); setIssuedPlace('');
    setRpSponsor(''); setRpNo(''); setRpExpiry('');
    setGosiNo(''); setGosiSalary('');
    setLastVacationDate(''); setVacationRejoinedDate('');
    setGrade(''); setGradeLevel(''); setSalaryType(''); setBasicSalary('');
    setIsOvertimeEligible(false); setUseFixedOvertimeRate(false); setOvertimeRate('');
    setSupplier(''); setCommission('');
    setAllowances([{ allowanceName: 'Housing', value: 0 }, { allowanceName: 'Transport', value: 0 }]);
    setWorkShift(''); setModeOfPayment(''); setBankACNo(''); setBank('');
    setSalaryCurrency(''); setExchangeRate('');
    setDestinationCountry(''); setAirport(''); setEstimatedAirfare('');
    setAirfareFrequencyMonths(''); setDefaultOperationName('');
    setDefaultCostHead(''); setFileRef(''); setLabourCamp('');
    setManpowerCategory(''); setPayrollCategory('');
    setAccrualsCategory(''); setOtherCategory('');
  };

  const modeColor: Record<string, string> = {
    view: '#6C63FF', create: '#22c55e', modify: '#f59e0b', delete: '#ef4444',
  };
  const modeLabel: Record<string, string> = {
    view: 'View Employee', create: 'Create Employee', modify: 'Modify Employee', delete: 'Delete Employee',
  };
  const outlinedBtnBase = { borderRadius: '10px', textTransform: 'none' as const, fontWeight: 600 };
  const grossSalary = Number(basicSalary || 0) + allowances.reduce((sum, a) => sum + (Number(a.value) || 0), 0);
  const showBankFields = modeOfPayment === 'Bank Transfer' || modeOfPayment === 'WPS';

  return (
    <Box>
      {/* ── Header ── */}
      <Box sx={{ display: 'flex', alignItems: { xs: 'flex-start', sm: 'center' }, flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', mb: 3, gap: 2 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800, color: '#2D2D2D', mb: 0.5 }}>Employee Master</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Chip label={modeLabel[currentMode]} size="small"
              sx={{ background: `${modeColor[currentMode]}18`, color: modeColor[currentMode], fontWeight: 600, fontSize: '0.72rem', borderRadius: '8px' }} />
            <Typography sx={{ fontSize: '0.82rem', color: '#7A7A7A' }}>Manage employee information and records</Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
          {tabLoading && <CircularProgress size={20} sx={{ color: '#6C63FF' }} />}
          <Button id="reset-btn" variant="outlined" startIcon={<Refresh />} onClick={handleReset}
            disabled={isView || tabLoading}
            sx={{ ...outlinedBtnBase, borderColor: '#E0E0E0', color: '#7A7A7A', '&:hover': { borderColor: '#6C63FF', color: '#6C63FF' } }}>Reset</Button>
          <Button id="cancel-btn" variant="outlined" startIcon={<Cancel />} onClick={() => { clearForm(); navigate('/employee-master'); }}
            sx={{ ...outlinedBtnBase, borderColor: '#FFCDD2', color: '#ef4444', '&:hover': { background: '#ef444410', borderColor: '#ef4444' } }}>Cancel</Button>
          {!isView && (
            <Button id="save-top-btn" variant="contained" startIcon={<Save />} disabled={tabLoading}
              onClick={activeTab < SECTIONS.length - 1 ? handleNext : handleFinalSave}
              sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700, background: 'linear-gradient(135deg, #6C63FF, #8E7CFF)', boxShadow: '0 4px 15px rgba(108,99,255,0.3)', '&:hover': { background: 'linear-gradient(135deg, #5a52e0, #7d6ee8)', transform: 'translateY(-1px)' }, transition: 'all 0.2s ease' }}>
              {activeTab < SECTIONS.length - 1 ? 'Save & Next' : 'Save Employee'}
            </Button>
          )}
        </Box>
      </Box>

      {/* ── Error Banner ── */}
      {error && (
        <Alert severity="error" onClose={dismissError} sx={{ mb: 2, borderRadius: '10px', fontWeight: 500 }}>
          {error}
        </Alert>
      )}

      {/* ── Tabs ── */}
      <Box sx={{ mb: 3, borderBottom: '1px solid #EBEBEB' }}>
        <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} variant="scrollable" scrollButtons="auto"
          sx={{ '& .MuiTab-root': { textTransform: 'none', fontWeight: 600, fontSize: '0.82rem', color: '#7A7A7A', minHeight: 48, '&.Mui-selected': { color: '#6C63FF' } }, '& .MuiTabs-indicator': { backgroundColor: '#6C63FF', height: 3, borderRadius: '3px 3px 0 0' } }}>
          {SECTIONS.map((sec, i) => (
            <Tab key={sec} id={`tab-${i}`} label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {React.cloneElement(sectionIcons[i] as React.ReactElement<{ sx?: object }>, { sx: { fontSize: 18 } })}
                {sec}
              </Box>
            } />
          ))}
        </Tabs>
      </Box>

      {/* ══════════════════════════════════════════════════════════════════════
          TAB 0 — PERSONAL DETAILS
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 0 && (
        <SectionCard title="Personal Details" icon={<Person />}>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField disabled={isView} id="emp-name" fullWidth required size="small" label="Employee Name" value={empName} onChange={(e) => setEmpName(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField disabled={isView} id="alias-name" fullWidth size="small" label="Alias Name" value={aliasName} onChange={(e) => setAliasName(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField disabled={isView} id="designation" fullWidth size="small" label="Designation" value={designation} onChange={(e) => setDesignation(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StyledSelect id="gender" label="Gender" value={gender} options={['Male', 'Female', 'Other']} onChange={setGender} disabled={isView} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <DateField id="date-of-birth" label="Date of Birth" value={dob} onChange={setDob} disabled={isView} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StyledSelect id="religion" label="Religion" value={religion} options={['Islam', 'Christianity', 'Hinduism', 'Buddhism', 'Other']} onChange={setReligion} disabled={isView} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StyledSelect id="marital-status" label="Marital Status" value={maritalStatus} options={['Single', 'Married', 'Divorced', 'Widowed']} onChange={setMaritalStatus} disabled={isView} />
            </Grid>
          </Grid>

          {/* ── Contacts ── */}
          <Box sx={{ mt: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Typography sx={{ fontWeight: 600, fontSize: '0.85rem', color: '#4B5563' }}>Contacts</Typography>
              {!isView && (
                <Button id="add-contact-btn" size="small" startIcon={<Add />}
                  onClick={() => setContacts(prev => [...prev, { type: '', mobileNo: '', telephoneNo: '', address: '', contactPerson: '' }])}
                  sx={{ textTransform: 'none', color: '#6C63FF', fontWeight: 600 }}>Add Contact</Button>
              )}
            </Box>
            {contacts.map((c, idx) => (
              <Box key={idx} sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 1.5, p: 2, borderRadius: '10px', border: '1px dashed #E0E0E0', position: 'relative' }}>
                {!isView && contacts.length > 1 && (
                  <IconButton size="small" sx={{ position: 'absolute', top: 4, right: 4, color: '#ef4444' }}
                    onClick={() => setContacts(prev => prev.filter((_, i) => i !== idx))}>
                    <Delete fontSize="small" />
                  </IconButton>
                )}
                <TextField disabled={isView} size="small" label="Type" value={c.type} onChange={e => setContacts(prev => prev.map((x, i) => i === idx ? { ...x, type: e.target.value } : x))} sx={{ ...fieldSx, minWidth: 120 }} />
                <TextField disabled={isView} size="small" label="Mobile No" value={c.mobileNo} onChange={e => setContacts(prev => prev.map((x, i) => i === idx ? { ...x, mobileNo: e.target.value } : x))} sx={{ ...fieldSx, minWidth: 140 }} />
                <TextField disabled={isView} size="small" label="Telephone No" value={c.telephoneNo} onChange={e => setContacts(prev => prev.map((x, i) => i === idx ? { ...x, telephoneNo: e.target.value } : x))} sx={{ ...fieldSx, minWidth: 140 }} />
                <TextField disabled={isView} size="small" label="Contact Person" value={c.contactPerson} onChange={e => setContacts(prev => prev.map((x, i) => i === idx ? { ...x, contactPerson: e.target.value } : x))} sx={{ ...fieldSx, minWidth: 140 }} />
                <TextField disabled={isView} size="small" label="Address" value={c.address} onChange={e => setContacts(prev => prev.map((x, i) => i === idx ? { ...x, address: e.target.value } : x))} sx={{ ...fieldSx, flex: 1, minWidth: 200 }} />
              </Box>
            ))}
          </Box>

          {/* ── Qualifications ── */}
          <Box sx={{ mt: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Typography sx={{ fontWeight: 600, fontSize: '0.85rem', color: '#4B5563' }}>Qualifications</Typography>
              {!isView && (
                <Button id="add-qual-btn" size="small" startIcon={<Add />}
                  onClick={() => setQualifications(prev => [...prev, { qualification: '', experience: '', certificatePath: '' }])}
                  sx={{ textTransform: 'none', color: '#6C63FF', fontWeight: 600 }}>Add Qualification</Button>
              )}
            </Box>
            {qualifications.map((q, idx) => (
              <Box key={idx} sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 1.5, p: 2, borderRadius: '10px', border: '1px dashed #E0E0E0', position: 'relative' }}>
                {!isView && qualifications.length > 1 && (
                  <IconButton size="small" sx={{ position: 'absolute', top: 4, right: 4, color: '#ef4444' }}
                    onClick={() => setQualifications(prev => prev.filter((_, i) => i !== idx))}>
                    <Delete fontSize="small" />
                  </IconButton>
                )}
                <TextField disabled={isView} size="small" label="Qualification" value={q.qualification} onChange={e => setQualifications(prev => prev.map((x, i) => i === idx ? { ...x, qualification: e.target.value } : x))} sx={{ ...fieldSx, flex: 1, minWidth: 160 }} />
                <TextField disabled={isView} size="small" label="Experience" value={q.experience} onChange={e => setQualifications(prev => prev.map((x, i) => i === idx ? { ...x, experience: e.target.value } : x))} sx={{ ...fieldSx, flex: 1, minWidth: 160 }} />
                <TextField disabled={isView} size="small" label="Certificate Path" value={q.certificatePath} onChange={e => setQualifications(prev => prev.map((x, i) => i === idx ? { ...x, certificatePath: e.target.value } : x))} sx={{ ...fieldSx, flex: 1, minWidth: 200 }} />
              </Box>
            ))}
          </Box>
        </SectionCard>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          TAB 1 — EMPLOYEE DETAILS
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 1 && (
        <SectionCard title="Employee Details" icon={<Work />}>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <DateField id="date-of-join" label="Date of Join" value={dateOfJoin} onChange={setDateOfJoin} disabled={isView} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <DateField id="contract-start" label="Contract Start Date" value={contractStart} onChange={setContractStart} disabled={isView} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <DateField id="date-of-leaving" label="Date of Leaving" value={dateOfLeaving} onChange={setDateOfLeaving} disabled={isView} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StyledSelect id="visa-category" label="Visa Category" value={visaCategory} options={['Work Visa', 'Business Visa', 'Dependent Visa', 'Tourist Visa', 'Residence Visa']} onChange={setVisaCategory} disabled={isView} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField id="notice-period" disabled={isView} fullWidth size="small" label="Notice Period (Days)" type="number" value={noticePeriod} onChange={(e) => setNoticePeriod(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Divider><Chip label="Organisation" size="small" sx={{ fontSize: '0.72rem', color: '#7A7A7A' }} /></Divider>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StyledSelect id="company" label="Company" value={company} options={['iStreams Technologies', 'iStreams Gulf', 'iStreams India', 'iStreams USA']} onChange={setCompany} disabled={isView} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StyledSelect id="branch" label="Branch" value={branch} options={['Head Office', 'Manama Branch', 'Riffa Branch', 'Muharraq Branch']} onChange={setBranch} disabled={isView} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField id="division" disabled={isView} fullWidth size="small" label="Division" value={division} onChange={(e) => setDivision(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StyledSelect id="department" label="Department" value={department} options={['HR', 'Finance', 'IT', 'Operations', 'Sales', 'Marketing', 'Legal']} onChange={setDepartment} disabled={isView} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField id="section" disabled={isView} fullWidth size="small" label="Section" value={section} onChange={(e) => setSection(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField id="work-category" disabled={isView} fullWidth size="small" label="Work Category" value={workCategory} onChange={(e) => setWorkCategory(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Divider><Chip label="CPR / Identification" size="small" sx={{ fontSize: '0.72rem', color: '#7A7A7A' }} /></Divider>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField id="cpr-no" disabled={isView} fullWidth size="small" label="CPR No" value={cprNo} onChange={(e) => setCprNo(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <DateField id="cpr-expiry" label="CPR Expiry" value={cprExpiry} onChange={setCprExpiry} disabled={isView} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField id="designation-as-per-id" disabled={isView} fullWidth size="small" label="Designation As Per ID" value={designationAsPerId} onChange={(e) => setDesignationAsPerId(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Divider><Chip label="Passport" size="small" sx={{ fontSize: '0.72rem', color: '#7A7A7A' }} /></Divider>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField id="nationality" disabled={isView} fullWidth size="small" label="Nationality" value={nationality} onChange={(e) => setNationality(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField id="passport-no" disabled={isView} fullWidth size="small" label="Passport No" value={passportNo} onChange={(e) => setPassportNo(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField id="passport-name" disabled={isView} fullWidth size="small" label="Name on Passport" value={passportName} onChange={(e) => setPassportName(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <DateField id="passport-expiry" label="Passport Expiry" value={passportExpiry} onChange={setPassportExpiry} disabled={isView} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField id="issued-place" disabled={isView} fullWidth size="small" label="Issued Place" value={issuedPlace} onChange={(e) => setIssuedPlace(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Divider><Chip label="Residence Permit (RP)" size="small" sx={{ fontSize: '0.72rem', color: '#7A7A7A' }} /></Divider>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField id="rp-sponsor" disabled={isView} fullWidth size="small" label="RP Sponsor" value={rpSponsor} onChange={(e) => setRpSponsor(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField id="rp-no" disabled={isView} fullWidth size="small" label="RP No" value={rpNo} onChange={(e) => setRpNo(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <DateField id="rp-expiry" label="RP Expiry" value={rpExpiry} onChange={setRpExpiry} disabled={isView} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Divider><Chip label="GOSI & Vacation" size="small" sx={{ fontSize: '0.72rem', color: '#7A7A7A' }} /></Divider>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField id="gosi-no" disabled={isView} fullWidth size="small" label="GOSI No" value={gosiNo} onChange={(e) => setGosiNo(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <MoneyField id="gosi-salary" label="GOSI Salary" value={gosiSalary} onChange={setGosiSalary} disabled={isView} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <DateField id="last-vacation-date" label="Last Vacation Date" value={lastVacationDate} onChange={setLastVacationDate} disabled={isView} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <DateField id="vacation-rejoined-date" label="Vacation Rejoined Date" value={vacationRejoinedDate} onChange={setVacationRejoinedDate} disabled={isView} />
            </Grid>
          </Grid>
        </SectionCard>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          TAB 2 — SALARY & BENEFITS
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 2 && (
        <SectionCard title="Salary & Benefits" icon={<AttachMoney />}>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StyledSelect id="grade" label="Grade" value={grade} options={['Grade A', 'Grade B', 'Grade C', 'Grade D', 'Grade E']} onChange={setGrade} disabled={isView} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField id="grade-level" disabled={isView} fullWidth size="small" label="Grade Level" value={gradeLevel} onChange={(e) => setGradeLevel(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StyledSelect id="salary-type" label="Salary Type" value={salaryType} options={['Monthly', 'Weekly', 'Daily', 'Hourly', 'Contract']} onChange={setSalaryType} disabled={isView} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <MoneyField id="basic-salary" label="Basic Salary" value={basicSalary} onChange={setBasicSalary} disabled={isView} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField id="supplier" disabled={isView} fullWidth size="small" label="Supplier" value={supplier} onChange={(e) => setSupplier(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <MoneyField id="commission" label="Commission" value={commission} onChange={setCommission} disabled={isView} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <CheckCard id="overtime-eligible" label="Overtime Eligible" checked={isOvertimeEligible} onChange={setIsOvertimeEligible} disabled={isView} />
                <CheckCard id="fixed-overtime-rate" label="Fixed Overtime Rate" checked={useFixedOvertimeRate} onChange={setUseFixedOvertimeRate} disabled={isView} />
              </Box>
            </Grid>
            {isOvertimeEligible && (
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <MoneyField id="overtime-rate" label="Overtime Rate" value={overtimeRate} onChange={setOvertimeRate} disabled={isView} />
              </Grid>
            )}
            <Grid size={{ xs: 12 }}>
              <Divider><Chip label="Allowances" size="small" sx={{ fontSize: '0.72rem', color: '#7A7A7A' }} /></Divider>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
                {!isView && (
                  <Button id="add-allowance-btn" size="small" startIcon={<Add />}
                    onClick={() => setAllowances(prev => [...prev, { allowanceName: '', value: 0 }])}
                    sx={{ textTransform: 'none', color: '#6C63FF', fontWeight: 600 }}>Add Allowance</Button>
                )}
              </Box>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ '& th': { fontWeight: 700, color: '#4B5563', fontSize: '0.8rem', background: '#F9FAFC' } }}>
                    <TableCell>Allowance Name</TableCell>
                    <TableCell>Value (BHD)</TableCell>
                    {!isView && <TableCell align="center">Action</TableCell>}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {allowances.map((a, idx) => (
                    <TableRow key={idx}>
                      <TableCell>
                        <TextField disabled={isView} size="small" value={a.allowanceName} onChange={e => setAllowances(prev => prev.map((x, i) => i === idx ? { ...x, allowanceName: e.target.value } : x))} sx={{ ...fieldSx, minWidth: 140 }} />
                      </TableCell>
                      <TableCell>
                        <TextField disabled={isView} size="small" type="number" value={a.value} onChange={e => setAllowances(prev => prev.map((x, i) => i === idx ? { ...x, value: Number(e.target.value) } : x))} sx={{ ...fieldSx, minWidth: 120 }}
                          slotProps={{ input: { startAdornment: <InputAdornment position="start">BHD</InputAdornment> } }} />
                      </TableCell>
                      {!isView && (
                        <TableCell align="center">
                          <IconButton size="small" sx={{ color: '#ef4444' }} onClick={() => setAllowances(prev => prev.filter((_, i) => i !== idx))}>
                            <Delete fontSize="small" />
                          </IconButton>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Grid>
            {basicSalary && (
              <Grid size={{ xs: 12 }}>
                <Box sx={{ p: 2.5, borderRadius: '12px', background: 'linear-gradient(135deg, #6C63FF08, #8E7CFF05)', border: '1px solid #6C63FF20', display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {[
                    { label: 'Basic Salary', value: Number(basicSalary) },
                    { label: 'Total Allowances', value: allowances.reduce((s, a) => s + (Number(a.value) || 0), 0) },
                    { label: 'Gross Salary', value: grossSalary },
                  ].map(({ label, value }) => (
                    <Box key={label}>
                      <Typography sx={{ fontSize: '0.72rem', color: '#7A7A7A' }}>{label}</Typography>
                      <Typography sx={{ fontWeight: 700, fontSize: '1.1rem', color: '#6C63FF' }}>BHD {value.toFixed(2)}</Typography>
                    </Box>
                  ))}
                </Box>
              </Grid>
            )}
          </Grid>
        </SectionCard>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          TAB 3 — PAYROLL & OTHER
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 3 && (
        <SectionCard title="Payroll & Other Details" icon={<AccountBalance />}>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12 }}>
              <Divider><Chip label="Payroll Permissions" size="small" sx={{ fontSize: '0.72rem', color: '#7A7A7A' }} /></Divider>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <CheckCard id="payroll-generate" label="Payroll Generate Allowed" checked={payrollGenerateAllowed} onChange={setPayrollGenerateAllowed} disabled={isView} />
                <CheckCard id="payslip-printing" label="Payslip Printing Allowed" checked={payslipPrintingAllowed} onChange={setPayslipPrintingAllowed} disabled={isView} />
                <CheckCard id="accruals-generate" label="Accruals Generate Allowed" checked={accrualsGenerateAllowed} onChange={setAccrualsGenerateAllowed} disabled={isView} />
                <CheckCard id="manage-attendance" label="Manage Attendance" checked={manageAttendance} onChange={setManageAttendance} disabled={isView} />
                <CheckCard id="can-check-anytime" label="Can Check Anytime" checked={canCheckAnytime} onChange={setCanCheckAnytime} disabled={isView} />
                <CheckCard id="ignore-break" label="Ignore Break Duration" checked={ignoreBreakDuration} onChange={setIgnoreBreakDuration} disabled={isView} />
                <CheckCard id="ignore-late" label="Ignore Late Attendance Deduction" checked={ignoreLatAttendanceDeduction} onChange={setIgnoreLatAttendanceDeduction} disabled={isView} />
              </Box>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Divider><Chip label="Payment Info" size="small" sx={{ fontSize: '0.72rem', color: '#7A7A7A' }} /></Divider>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StyledSelect id="work-shift" label="Work Shift" value={workShift} options={['Morning Shift', 'Evening Shift', 'Night Shift', 'Flexible', 'Rotational']} onChange={setWorkShift} disabled={isView} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StyledSelect id="mode-of-payment" label="Mode of Payment" value={modeOfPayment} options={['Bank Transfer', 'Cheque', 'Cash', 'WPS']} onChange={setModeOfPayment} disabled={isView} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField id="salary-currency" disabled={isView} fullWidth size="small" label="Salary Currency" value={salaryCurrency} onChange={e => setSalaryCurrency(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField id="exchange-rate" disabled={isView} fullWidth size="small" label="Exchange Rate" type="number" value={exchangeRate} onChange={e => setExchangeRate(e.target.value)} sx={fieldSx} />
            </Grid>
            {showBankFields && (
              <>
                <Grid size={{ xs: 12 }}>
                  <Divider><Chip label="Bank Details" size="small" sx={{ fontSize: '0.72rem', color: '#7A7A7A' }} /></Divider>
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <StyledSelect id="bank" label="Bank" value={bank} options={['National Bank of Bahrain', 'Bank of Bahrain & Kuwait', 'HSBC', 'Al Ahli Bank', 'Ithmaar Bank']} onChange={setBank} disabled={isView} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <TextField id="bank-ac-no" disabled={isView} fullWidth size="small" label="Account Number" value={bankACNo} onChange={e => setBankACNo(e.target.value)} sx={fieldSx} />
                </Grid>
              </>
            )}
            <Grid size={{ xs: 12 }}>
              <Divider><Chip label="Weekend / Holiday" size="small" sx={{ fontSize: '0.72rem', color: '#7A7A7A' }} /></Divider>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <CheckCard id="weekends-allowed" label="Weekends Allowed" checked={weekendsAllowed} onChange={setWeekendsAllowed} disabled={isView} />
                <CheckCard id="holidays-allowed" label="Holidays Allowed" checked={holidaysAllowed} onChange={setHolidaysAllowed} disabled={isView} />
              </Box>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Divider><Chip label="Airfare & Travel" size="small" sx={{ fontSize: '0.72rem', color: '#7A7A7A' }} /></Divider>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField id="destination-country" disabled={isView} fullWidth size="small" label="Destination Country" value={destinationCountry} onChange={e => setDestinationCountry(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField id="airport" disabled={isView} fullWidth size="small" label="Airport" value={airport} onChange={e => setAirport(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <MoneyField id="estimated-airfare" label="Estimated Airfare" value={estimatedAirfare} onChange={setEstimatedAirfare} disabled={isView} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField id="airfare-freq" disabled={isView} fullWidth size="small" label="Airfare Frequency (Months)" type="number" value={airfareFrequencyMonths} onChange={e => setAirfareFrequencyMonths(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Divider><Chip label="Operations & Categories" size="small" sx={{ fontSize: '0.72rem', color: '#7A7A7A' }} /></Divider>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField id="default-operation-name" disabled={isView} fullWidth size="small" label="Default Operation Name" value={defaultOperationName} onChange={e => setDefaultOperationName(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField id="default-cost-head" disabled={isView} fullWidth size="small" label="Default Cost Head" value={defaultCostHead} onChange={e => setDefaultCostHead(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField id="file-ref" disabled={isView} fullWidth size="small" label="File Reference" value={fileRef} onChange={e => setFileRef(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField id="labour-camp" disabled={isView} fullWidth size="small" label="Labour Camp" value={labourCamp} onChange={e => setLabourCamp(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <CheckCard id="is-accommodated" label="Is Accommodated" checked={isAccommodated} onChange={setIsAccommodated} disabled={isView} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField id="manpower-category" disabled={isView} fullWidth size="small" label="Manpower Category" value={manpowerCategory} onChange={e => setManpowerCategory(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField id="payroll-category" disabled={isView} fullWidth size="small" label="Payroll Category" value={payrollCategory} onChange={e => setPayrollCategory(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField id="accruals-category" disabled={isView} fullWidth size="small" label="Accruals Category" value={accrualsCategory} onChange={e => setAccrualsCategory(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField id="other-category" disabled={isView} fullWidth size="small" label="Other Category" value={otherCategory} onChange={e => setOtherCategory(e.target.value)} sx={fieldSx} />
            </Grid>
          </Grid>
        </SectionCard>
      )}

      {/* ── Footer Navigation ── */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
        <Button id="prev-tab-btn" variant="outlined" disabled={activeTab === 0} onClick={() => setActiveTab((p) => p - 1)}
          sx={{ ...outlinedBtnBase, borderColor: '#E0E0E0', color: '#7A7A7A', '&:hover': { borderColor: '#6C63FF', color: '#6C63FF' } }}>
          ← Previous
        </Button>
        {activeTab < SECTIONS.length - 1 ? (
          <Button id="next-tab-btn" variant="contained" disabled={tabLoading || isView} onClick={handleNext}
            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700, background: 'linear-gradient(135deg, #6C63FF, #8E7CFF)', boxShadow: '0 4px 12px rgba(108,99,255,0.25)', '&:hover': { background: 'linear-gradient(135deg, #5a52e0, #7d6ee8)' } }}>
            {tabLoading ? <CircularProgress size={20} sx={{ color: 'white' }} /> : 'Save & Next →'}
          </Button>
        ) : (
          <Button id="save-final-btn" variant="contained" startIcon={tabLoading ? <CircularProgress size={18} sx={{ color: 'white' }} /> : <Save />}
            disabled={tabLoading || isView} onClick={handleFinalSave}
            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700, background: 'linear-gradient(135deg, #22c55e, #16a34a)', boxShadow: '0 4px 12px rgba(34,197,94,0.25)', '&:hover': { background: 'linear-gradient(135deg, #16a34a, #15803d)' } }}>
            Save Employee
          </Button>
        )}
      </Box>

      {/* ── Snackbar ── */}
      <Snackbar open={snackbar.open} autoHideDuration={3500} onClose={() => setSnackbar(s => ({ ...s, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert onClose={() => setSnackbar(s => ({ ...s, open: false }))} severity={snackbar.severity} icon={<CheckCircle />} sx={{ borderRadius: '12px', fontWeight: 500 }}>
          {snackbar.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default EmployeeMasterForm;
