import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../app/hooks';
import { addEmployee, updateEmployee, type Employee } from '../features/employees/employeeSlice';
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
} from '@mui/icons-material';

interface Props {
  mode?: 'view' | 'create' | 'modify' | 'delete';
}

const SECTIONS = ['Personal Details', 'Employee Details', 'Salary & Benefits', 'Payroll & Other'];
const sectionIcons = [<Person key="p" />, <Work key="w" />, <AttachMoney key="a" />, <AccountBalance key="b" />];

// ---- Shared field styles ----
const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '10px',
    '&.Mui-focused fieldset': { borderColor: '#6C63FF', borderWidth: 2 },
  },
  '& .MuiInputLabel-root.Mui-focused': { color: '#6C63FF' },
};

// ---- Section Card ----
const SectionCard: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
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

// ---- Reusable Select ----
interface StyledSelectProps {
  id: string; label: string; value: string; options: string[];
  onChange: (v: string) => void; required?: boolean;
}
const StyledSelect: React.FC<StyledSelectProps> = ({ id, label, value, options, onChange, required }) => (
  <FormControl fullWidth sx={fieldSx} required={required} size="small">
    <InputLabel id={`${id}-label`}>{label}</InputLabel>
    <Select labelId={`${id}-label`} id={id} value={value} label={label} onChange={(e) => onChange(e.target.value)} sx={{ borderRadius: '10px' }}>
      <MenuItem value=""><em>Select {label}</em></MenuItem>
      {options.map((o) => <MenuItem key={o} value={o}>{o}</MenuItem>)}
    </Select>
  </FormControl>
);

// ---- Checkbox Card ----
const CheckCard: React.FC<{ id: string; label: string; checked: boolean; onChange: (v: boolean) => void }> = ({ id, label, checked, onChange }) => (
  <Box sx={{ display: 'inline-flex', alignItems: 'center', px: 2, py: 1, borderRadius: '10px', border: '1px solid #EBEBEB', background: checked ? '#6C63FF08' : 'transparent', transition: 'all 0.2s' }}>
    <FormControlLabel
      control={<Checkbox id={id} checked={checked} onChange={(e) => onChange(e.target.checked)} sx={{ color: '#D0D0D0', '&.Mui-checked': { color: '#6C63FF' } }} />}
      label={<Typography sx={{ fontSize: '0.85rem', fontWeight: 500, color: checked ? '#6C63FF' : '#2D2D2D' }}>{label}</Typography>}
      sx={{ m: 0 }}
    />
  </Box>
);

// ---- BHD Money TextField ----
const MoneyField: React.FC<{ id: string; label: string; value: string; onChange: (v: string) => void }> = ({ id, label, value, onChange }) => (
  <TextField id={id} fullWidth size="small" label={label} type="number" value={value} onChange={(e) => onChange(e.target.value)}
    slotProps={{ input: { startAdornment: <InputAdornment position="start">BHD</InputAdornment> } }}
    sx={fieldSx}
  />
);

// ---- Date TextField ----
const DateField: React.FC<{ id: string; label: string; value: string; onChange: (v: string) => void }> = ({ id, label, value, onChange }) => (
  <TextField id={id} fullWidth size="small" label={label} type="date" value={value} onChange={(e) => onChange(e.target.value)}
    slotProps={{ inputLabel: { shrink: true } }}
    sx={fieldSx}
  />
);

// ============================================================
const EmployeeMasterForm: React.FC<Props> = ({ mode: propMode = 'create' }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  
  const stateData = location.state as { mode?: string; employee?: Employee } | undefined;
  const currentMode = stateData?.mode || propMode;
  const isView = currentMode === 'view';

  const [activeTab, setActiveTab] = useState(0);
  const [snackbar, setSnackbar] = useState(false);

  // Personal
  const [id, setId] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('Active');
  const [empName, setEmpName] = useState('');
  const [aliasName, setAliasName] = useState('');
  const [designation, setDesignation] = useState('');
  const [gender, setGender] = useState('');
  const [dob, setDob] = useState('');
  const [religion, setReligion] = useState('');
  const [maritalStatus, setMaritalStatus] = useState('');

  useEffect(() => {
    if (stateData?.employee) {
      const emp = stateData.employee;
      setId(emp.id || '');
      setEmail(emp.email || '');
      setStatus(emp.status || 'Active');
      setEmpName(emp.empName || '');
      setAliasName(emp.aliasName || '');
      setDesignation(emp.designation || '');
      setGender(emp.gender || '');
    }
  }, [stateData]);

  // Employment
  const [dateOfJoin, setDateOfJoin] = useState('');
  const [contractStart, setContractStart] = useState('');
  const [visaCategory, setVisaCategory] = useState('');
  const [noticePeriod, setNoticePeriod] = useState('');
  const [idCprNo, setIdCprNo] = useState('');
  const [passportNo, setPassportNo] = useState('');
  const [passportExpiry, setPassportExpiry] = useState('');
  const [company, setCompany] = useState('');
  const [branch, setBranch] = useState('');
  const [department, setDepartment] = useState('');

  // Salary
  const [grade, setGrade] = useState('');
  const [salaryType, setSalaryType] = useState('');
  const [basicSalary, setBasicSalary] = useState('');
  const [housingAllowance, setHousingAllowance] = useState('');
  const [transportAllowance, setTransportAllowance] = useState('');
  const [otherAllowance, setOtherAllowance] = useState('');
  const [overtime, setOvertime] = useState(false);

  // Payroll
  const [workShift, setWorkShift] = useState('');
  const [paymentMode, setPaymentMode] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNo, setAccountNo] = useState('');
  const [iban, setIban] = useState('');
  const [biometric, setBiometric] = useState(false);
  const [manual, setManual] = useState(false);

  const handleReset = () => {
    setEmpName(''); setAliasName(''); setDesignation(''); setGender('');
    setDob(''); setReligion(''); setMaritalStatus('');
    setDateOfJoin(''); setContractStart(''); setVisaCategory('');
    setNoticePeriod(''); setIdCprNo(''); setPassportNo('');
    setPassportExpiry(''); setCompany(''); setBranch(''); setDepartment('');
    setGrade(''); setSalaryType(''); setBasicSalary('');
    setHousingAllowance(''); setTransportAllowance(''); setOtherAllowance('');
    setOvertime(false);
    setWorkShift(''); setPaymentMode(''); setBankName('');
    setAccountNo(''); setIban(''); setBiometric(false); setManual(false);
  };

  const modeColor: Record<string, string> = {
    view: '#6C63FF', create: '#22c55e', modify: '#f59e0b', delete: '#ef4444',
  };
  const modeLabel: Record<string, string> = {
    view: 'View Employee', create: 'Create Employee', modify: 'Modify Employee', delete: 'Delete Employee',
  };

  const grossSalary = Number(basicSalary || 0) + Number(housingAllowance || 0) + Number(transportAllowance || 0) + Number(otherAllowance || 0);
  const totalAllowances = Number(housingAllowance || 0) + Number(transportAllowance || 0) + Number(otherAllowance || 0);
  const showBankFields = paymentMode === 'Bank Transfer' || paymentMode === 'WPS';

  const outlinedBtnBase = { borderRadius: '10px', textTransform: 'none' as const, fontWeight: 600 };

  return (
    <Box>
      {/* Page Header */}
      <Box sx={{ display: 'flex', alignItems: { xs: 'flex-start', sm: 'center' }, flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', mb: 3, gap: 2 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800, color: '#2D2D2D', mb: 0.5 }}>Employee Master</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Chip label={modeLabel[currentMode]} size="small" sx={{ background: `${modeColor[currentMode]}18`, color: modeColor[currentMode], fontWeight: 600, fontSize: '0.72rem', borderRadius: '8px' }} />
            <Typography sx={{ fontSize: '0.82rem', color: '#7A7A7A' }}>Manage employee information and records</Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <Button id="reset-btn" variant="outlined" startIcon={<Refresh />} onClick={handleReset}
            sx={{ ...outlinedBtnBase, borderColor: '#E0E0E0', color: '#7A7A7A', '&:hover': { borderColor: '#6C63FF', color: '#6C63FF' } }}>Reset</Button>
          <Button id="cancel-btn" variant="outlined" startIcon={<Cancel />} onClick={() => navigate('/employee-master')}
            sx={{ ...outlinedBtnBase, borderColor: '#FFCDD2', color: '#ef4444', '&:hover': { background: '#ef444410', borderColor: '#ef4444' } }}>Cancel</Button>
          <Button id="save-btn" variant="contained" startIcon={<Save />} disabled={isView} onClick={() => {
              if (currentMode === 'create' || !id) {
                dispatch(addEmployee({ id, empName, email, designation, status, gender }));
              } else {
                dispatch(updateEmployee({ id, empName, email, designation, status, gender }));
              }
              setSnackbar(true);
              setTimeout(() => navigate('/employee-master'), 1500);
            }}
            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700, background: 'linear-gradient(135deg, #6C63FF, #8E7CFF)', boxShadow: '0 4px 15px rgba(108,99,255,0.3)', '&:hover': { background: 'linear-gradient(135deg, #5a52e0, #7d6ee8)', transform: 'translateY(-1px)' }, transition: 'all 0.2s ease' }}>
            Save Employee
          </Button>
        </Box>
      </Box>

      {/* Tabs */}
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

      {/* ===== PANEL A: PERSONAL DETAILS ===== */}
      {activeTab === 0 && (
        <SectionCard title="Personal Details" icon={<Person />}>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField disabled={isView} id="emp-name" fullWidth required size="small" label="Employee Name" value={empName} onChange={(e) => setEmpName(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField disabled={isView} id="email" fullWidth required size="small" type="email" label="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField disabled={isView} id="designation" fullWidth size="small" label="Role / Designation" value={designation} onChange={(e) => setDesignation(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField disabled={isView} id="alias-name" fullWidth size="small" label="Alias Name" value={aliasName} onChange={(e) => setAliasName(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StyledSelect id="status" label="Status" value={status} options={['Active', 'Inactive']} onChange={setStatus} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StyledSelect id="gender" label="Gender" value={gender} options={['Male', 'Female', 'Other']} onChange={setGender} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <DateField id="date-of-birth" label="Date of Birth" value={dob} onChange={setDob} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StyledSelect id="religion" label="Religion" value={religion} options={['Islam', 'Christianity', 'Hinduism', 'Buddhism', 'Other']} onChange={setReligion} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StyledSelect id="marital-status" label="Marital Status" value={maritalStatus} options={['Single', 'Married', 'Divorced', 'Widowed']} onChange={setMaritalStatus} />
            </Grid>
          </Grid>
        </SectionCard>
      )}

      {/* ===== PANEL B: EMPLOYEE DETAILS ===== */}
      {activeTab === 1 && (
        <SectionCard title="Employee Details" icon={<Work />}>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <DateField id="date-of-join" label="Date of Join" value={dateOfJoin} onChange={setDateOfJoin} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <DateField id="contract-start" label="Contract Start Date" value={contractStart} onChange={setContractStart} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StyledSelect id="visa-category" label="Visa Category" value={visaCategory} options={['Work Visa', 'Business Visa', 'Dependent Visa', 'Tourist Visa', 'Residence Visa']} onChange={setVisaCategory} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField id="notice-period" fullWidth size="small" label="Notice Period (Days)" type="number" value={noticePeriod} onChange={(e) => setNoticePeriod(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField id="id-cpr-no" fullWidth size="small" label="ID / CPR No" value={idCprNo} onChange={(e) => setIdCprNo(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <TextField id="passport-no" fullWidth size="small" label="Passport No" value={passportNo} onChange={(e) => setPassportNo(e.target.value)} sx={fieldSx} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <DateField id="passport-expiry" label="Passport Expiry Date" value={passportExpiry} onChange={setPassportExpiry} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Divider><Chip label="Organizational Details" size="small" sx={{ fontSize: '0.72rem', color: '#7A7A7A' }} /></Divider>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StyledSelect id="company" label="Company" value={company} options={['iStreams Technologies', 'iStreams Gulf', 'iStreams India', 'iStreams USA']} onChange={setCompany} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StyledSelect id="branch" label="Branch" value={branch} options={['Head Office', 'Manama Branch', 'Riffa Branch', 'Muharraq Branch']} onChange={setBranch} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StyledSelect id="department" label="Department" value={department} options={['HR', 'Finance', 'IT', 'Operations', 'Sales', 'Marketing', 'Legal']} onChange={setDepartment} />
            </Grid>
          </Grid>
        </SectionCard>
      )}

      {/* ===== PANEL C: SALARY & BENEFITS ===== */}
      {activeTab === 2 && (
        <SectionCard title="Salary & Benefits" icon={<AttachMoney />}>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StyledSelect id="grade" label="Grade" value={grade} options={['Grade A', 'Grade B', 'Grade C', 'Grade D', 'Grade E']} onChange={setGrade} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StyledSelect id="salary-type" label="Salary Type" value={salaryType} options={['Monthly', 'Weekly', 'Daily', 'Hourly', 'Contract']} onChange={setSalaryType} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <MoneyField id="basic-salary" label="Basic Salary" value={basicSalary} onChange={setBasicSalary} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Divider><Chip label="Allowances" size="small" sx={{ fontSize: '0.72rem', color: '#7A7A7A' }} /></Divider>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <MoneyField id="housing-allowance" label="Housing Allowance" value={housingAllowance} onChange={setHousingAllowance} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <MoneyField id="transport-allowance" label="Transport Allowance" value={transportAllowance} onChange={setTransportAllowance} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <MoneyField id="other-allowance" label="Other Allowance" value={otherAllowance} onChange={setOtherAllowance} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <CheckCard id="overtime-check" label="Eligible for Overtime" checked={overtime} onChange={setOvertime} />
            </Grid>
            {basicSalary && (
              <Grid size={{ xs: 12 }}>
                <Box sx={{ p: 2.5, borderRadius: '12px', background: 'linear-gradient(135deg, #6C63FF08, #8E7CFF05)', border: '1px solid #6C63FF20', display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {[{ label: 'Basic Salary', value: Number(basicSalary) }, { label: 'Total Allowances', value: totalAllowances }, { label: 'Gross Salary', value: grossSalary }].map(({ label, value }) => (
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

      {/* ===== PANEL D: PAYROLL & OTHER ===== */}
      {activeTab === 3 && (
        <SectionCard title="Payroll & Other Details" icon={<AccountBalance />}>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StyledSelect id="work-shift" label="Work Shift" value={workShift} options={['Morning Shift', 'Evening Shift', 'Night Shift', 'Flexible', 'Rotational']} onChange={setWorkShift} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StyledSelect id="payment-mode" label="Payment Mode" value={paymentMode} options={['Bank Transfer', 'Cheque', 'Cash', 'WPS']} onChange={setPaymentMode} />
            </Grid>
            {showBankFields && (
              <>
                <Grid size={{ xs: 12 }}>
                  <Divider><Chip label="Bank Details" size="small" sx={{ fontSize: '0.72rem', color: '#7A7A7A' }} /></Divider>
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <StyledSelect id="bank-name" label="Bank Name" value={bankName} options={['National Bank of Bahrain', 'Bank of Bahrain & Kuwait', 'HSBC', 'Al Ahli Bank', 'Ithmaar Bank']} onChange={setBankName} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <TextField id="account-no" fullWidth size="small" label="Account Number" value={accountNo} onChange={(e) => setAccountNo(e.target.value)} sx={fieldSx} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <TextField id="iban" fullWidth size="small" label="IBAN" value={iban} onChange={(e) => setIban(e.target.value)} placeholder="BH00XXXX0000000000XX" sx={fieldSx} />
                </Grid>
              </>
            )}
            <Grid size={{ xs: 12 }}>
              <Divider><Chip label="Attendance Options" size="small" sx={{ fontSize: '0.72rem', color: '#7A7A7A' }} /></Divider>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <CheckCard id="biometric-check" label="Biometric Attendance" checked={biometric} onChange={setBiometric} />
                <CheckCard id="manual-check" label="Manual Attendance" checked={manual} onChange={setManual} />
              </Box>
            </Grid>
          </Grid>
        </SectionCard>
      )}

      {/* Footer Navigation */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
        <Button id="prev-tab-btn" variant="outlined" disabled={activeTab === 0} onClick={() => setActiveTab((p) => p - 1)}
          sx={{ ...outlinedBtnBase, borderColor: '#E0E0E0', color: '#7A7A7A', '&:hover': { borderColor: '#6C63FF', color: '#6C63FF' } }}>
          ← Previous
        </Button>
        {activeTab < SECTIONS.length - 1 ? (
          <Button id="next-tab-btn" variant="contained" onClick={() => setActiveTab((p) => p + 1)}
            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700, background: 'linear-gradient(135deg, #6C63FF, #8E7CFF)', boxShadow: '0 4px 12px rgba(108,99,255,0.25)', '&:hover': { background: 'linear-gradient(135deg, #5a52e0, #7d6ee8)' } }}>
            Next →
          </Button>
        ) : (
          <Button id="save-final-btn" variant="contained" startIcon={<Save />} disabled={isView} onClick={() => {
              if (currentMode === 'create' || !id) {
                dispatch(addEmployee({ id, empName, email, designation, status, gender }));
              } else {
                dispatch(updateEmployee({ id, empName, email, designation, status, gender }));
              }
              setSnackbar(true);
              setTimeout(() => navigate('/employee-master'), 1500);
            }}
            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700, background: 'linear-gradient(135deg, #22c55e, #16a34a)', boxShadow: '0 4px 12px rgba(34,197,94,0.25)', '&:hover': { background: 'linear-gradient(135deg, #16a34a, #15803d)' } }}>
            Save Employee
          </Button>
        )}
      </Box>

      <Snackbar open={snackbar} autoHideDuration={3000} onClose={() => setSnackbar(false)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert onClose={() => setSnackbar(false)} severity="success" icon={<CheckCircle />} sx={{ borderRadius: '12px', fontWeight: 500 }}>
          Employee record saved successfully!
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default EmployeeMasterForm;
