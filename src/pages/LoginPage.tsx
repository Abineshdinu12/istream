import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  IconButton,
  InputAdornment,
  FormControlLabel,
  Checkbox,
  Link,
  CircularProgress,
  Alert,
  Divider,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
  ArrowForward,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { loginStart, loginSuccess, loginFailure } from '../features/auth/authSlice';

const MOCK_USER = {
  email: 'admin@istreams.com',
  password: 'Admin@123',
};

const LoginPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading, error } = useAppSelector((s) => s.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const validate = () => {
    let valid = true;
    setEmailError('');
    setPasswordError('');
    if (!email.trim()) { setEmailError('Email is required'); valid = false; }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setEmailError('Enter a valid email address'); valid = false; }
    if (!password.trim()) { setPasswordError('Password is required'); valid = false; }
    else if (password.length < 6) { setPasswordError('Password must be at least 6 characters'); valid = false; }
    return valid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    dispatch(loginStart());
    await new Promise((r) => setTimeout(r, 1200));
    if (email === MOCK_USER.email && password === MOCK_USER.password) {
      dispatch(loginSuccess({ user: { id: '1', name: 'Admin User', email, role: 'Administrator' }, token: 'mock-jwt-token-12345' }));
      navigate('/employee-master');
    } else {
      dispatch(loginFailure('Invalid email or password. Try admin@istreams.com / Admin@123'));
    }
  };

  const inputSx = {
    mb: 2.5,
    '& .MuiOutlinedInput-root': {
      borderRadius: '12px',
      '&.Mui-focused fieldset': { borderColor: '#6C63FF', borderWidth: 2 },
    },
    '& .MuiInputLabel-root.Mui-focused': { color: '#6C63FF' },
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', background: '#F5F6FA', fontFamily: 'Inter, sans-serif' }}>
      {/* LEFT PANEL */}
      <Box
        sx={{
          flex: 1,
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          position: 'relative',
          overflow: 'hidden',
          background: 'linear-gradient(145deg, #1A1740 0%, #2D2A6E 50%, #6C63FF 100%)',
          p: 6,
        }}
      >
        {/* Decorative Blobs */}
        <Box sx={{ position: 'absolute', width: 420, height: 420, borderRadius: '50%', background: 'radial-gradient(circle, rgba(142,124,255,0.35) 0%, transparent 70%)', top: -80, right: -100 }} />
        <Box sx={{ position: 'absolute', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(108,99,255,0.4) 0%, transparent 70%)', bottom: -60, left: -80 }} />
        <Box sx={{ position: 'absolute', width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', top: '35%', left: '10%' }} />
        <Box sx={{ position: 'absolute', width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', top: '20%', right: '15%' }} />
        <Box sx={{ position: 'absolute', width: 180, height: 180, borderRadius: '30px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', transform: 'rotate(20deg)', bottom: '25%', right: '8%' }} />
        <Box sx={{ position: 'absolute', width: 80, height: 80, borderRadius: '16px', background: 'linear-gradient(135deg, rgba(108,99,255,0.5), rgba(142,124,255,0.3))', transform: 'rotate(-15deg)', top: '15%', left: '20%' }} />

        {/* Content */}
        <Box sx={{ position: 'relative', zIndex: 1, textAlign: 'center', maxWidth: 420 }}>
          <Box sx={{ width: 72, height: 72, borderRadius: '20px', background: 'linear-gradient(135deg, rgba(255,255,255,0.2), rgba(255,255,255,0.08))', border: '1px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', mx: 'auto', mb: 4, backdropFilter: 'blur(10px)', boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}>
            <Typography sx={{ fontWeight: 900, fontSize: '1.8rem', color: 'white' }}>iS</Typography>
          </Box>

          <Typography variant="h3" sx={{ fontWeight: 800, color: 'white', mb: 2, letterSpacing: '-0.5px', lineHeight: 1.2 }}>
            iStreams<br />ERP Solutions
          </Typography>

          <Typography sx={{ color: 'rgba(255,255,255,0.65)', fontSize: '1rem', lineHeight: 1.7, mb: 5 }}>
            Your complete enterprise ERP Solutions and employee management platform. Streamline operations with intelligent workflows.
          </Typography>

          {['Employee Management', 'Payroll Processing', 'HR Analytics'].map((feat) => (
            <Box key={feat} sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, px: 2, py: 0.75, borderRadius: '50px', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', mr: 1, mb: 1.5, backdropFilter: 'blur(4px)' }}>
              <Box sx={{ width: 7, height: 7, borderRadius: '50%', background: '#8E7CFF' }} />
              <Typography sx={{ color: 'white', fontSize: '0.75rem', fontWeight: 500 }}>{feat}</Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* RIGHT PANEL */}
      <Box sx={{ width: { xs: '100%', md: '480px' }, display: 'flex', alignItems: 'center', justifyContent: 'center', p: { xs: 3, sm: 5 }, background: '#FFFFFF' }}>
        <Box sx={{ width: '100%', maxWidth: 380 }}>
          {/* Mobile logo */}
          <Box sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center', gap: 1.5, mb: 4 }}>
            <Box sx={{ width: 40, height: 40, borderRadius: '12px', background: 'linear-gradient(135deg, #6C63FF, #8E7CFF)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Typography sx={{ fontWeight: 800, color: 'white', fontSize: '0.9rem' }}>iS</Typography>
            </Box>
            <Typography sx={{ fontWeight: 700, fontSize: '1.1rem', color: '#2D2D2D' }}>iStreams ERP Solutions</Typography>
          </Box>

          <Typography variant="h5" sx={{ fontWeight: 800, color: '#2D2D2D', mb: 0.5 }}>Welcome back 👋</Typography>
          <Typography sx={{ color: '#7A7A7A', fontSize: '0.9rem', mb: 4 }}>Sign in to your iStreams account</Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 3, borderRadius: '10px', fontSize: '0.82rem' }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            {/* Email */}
            <TextField
              id="login-email"
              fullWidth
              type="email"
              label="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={!!emailError}
              helperText={emailError}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Email sx={{ color: emailError ? '#d32f2f' : '#6C63FF', fontSize: 20 }} />
                    </InputAdornment>
                  ),
                },
              }}
              sx={inputSx}
            />

            {/* Password */}
            <TextField
              id="login-password"
              fullWidth
              type={showPassword ? 'text' : 'password'}
              label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={!!passwordError}
              helperText={passwordError}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock sx={{ color: passwordError ? '#d32f2f' : '#6C63FF', fontSize: 20 }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton id="toggle-password-visibility" onClick={() => setShowPassword(!showPassword)} edge="end" size="small">
                        {showPassword ? <VisibilityOff sx={{ fontSize: 18, color: '#7A7A7A' }} /> : <Visibility sx={{ fontSize: 18, color: '#7A7A7A' }} />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
              sx={{ ...inputSx, mb: 1.5 }}
            />

            {/* Remember + Forgot */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <FormControlLabel
                control={<Checkbox id="remember-me" size="small" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} sx={{ color: '#D0D0D0', '&.Mui-checked': { color: '#6C63FF' } }} />}
                label={<Typography sx={{ fontSize: '0.82rem', color: '#7A7A7A' }}>Remember me</Typography>}
              />
              <Link href="#" underline="hover" sx={{ fontSize: '0.82rem', color: '#6C63FF', fontWeight: 500 }}>
                Forgot password?
              </Link>
            </Box>

            {/* Sign In */}
            <Button
              id="sign-in-btn"
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading}
              endIcon={!loading ? <ArrowForward /> : undefined}
              sx={{ py: 1.5, borderRadius: '12px', background: 'linear-gradient(135deg, #6C63FF, #8E7CFF)', textTransform: 'none', fontWeight: 700, fontSize: '0.95rem', boxShadow: '0 6px 20px rgba(108,99,255,0.35)', '&:hover': { background: 'linear-gradient(135deg, #5a52e0, #7d6ee8)', boxShadow: '0 8px 25px rgba(108,99,255,0.45)', transform: 'translateY(-1px)' }, transition: 'all 0.2s ease', mb: 3 }}
            >
              {loading ? <CircularProgress size={22} sx={{ color: 'white' }} /> : 'Sign In'}
            </Button>

            <Divider sx={{ mb: 3 }}>
              <Typography sx={{ fontSize: '0.75rem', color: '#C0C0C0', px: 1 }}>New to iStreams?</Typography>
            </Divider>

            <Box sx={{ textAlign: 'center' }}>
              <Typography sx={{ fontSize: '0.85rem', color: '#7A7A7A', display: 'inline' }}>Don't have an account?{' '}</Typography>
              <Link href="#" underline="hover" sx={{ fontSize: '0.85rem', color: '#6C63FF', fontWeight: 600 }}>Sign Up</Link>
            </Box>
          </Box>

          {/* Demo hint */}
          <Box sx={{ mt: 4, p: 2, borderRadius: '10px', background: '#F5F6FA', border: '1px solid #EBEBEB' }}>
            <Typography sx={{ fontSize: '0.72rem', color: '#7A7A7A', textAlign: 'center' }}>
              Demo: <strong style={{ color: '#6C63FF' }}>admin@istreams.com</strong> / <strong style={{ color: '#6C63FF' }}>Admin@123</strong>
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default LoginPage;
