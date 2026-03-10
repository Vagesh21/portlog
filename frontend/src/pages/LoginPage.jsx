import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Lock, User, LogIn, AlertCircle, Shield, RefreshCw } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { toast } from '../hooks/use-toast';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  
  // 2FA states
  const [requires2FA, setRequires2FA] = useState(false);
  const [partialToken, setPartialToken] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [resending, setResending] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json();

      if (data.success) {
        // Check if 2FA is required
        if (data.message === '2FA_REQUIRED') {
          setRequires2FA(true);
          setPartialToken(data.token);
          toast({
            title: "2FA Required",
            description: "A verification code has been sent to your email.",
          });
        } else if (data.token) {
          // Direct login (no 2FA)
          localStorage.setItem('admin_token', data.token);
          localStorage.setItem('admin_username', username);
          
          toast({
            title: "Login Successful",
            description: `Welcome back, ${username}!`,
          });

          navigate('/admin-analytics-dashboard');
        }
      } else {
        setError(data.message || 'Invalid credentials');
        toast({
          title: "Login Failed",
          description: data.message || 'Invalid credentials',
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Login error:', error);
      setError('Login failed. Please try again.');
      toast({
        title: "Error",
        description: "Login failed. Please check your connection.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API}/admin/2fa/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          otp_code: otpCode,
          partial_token: partialToken
        })
      });

      const data = await response.json();

      if (data.success && data.token) {
        localStorage.setItem('admin_token', data.token);
        localStorage.setItem('admin_username', username);
        
        toast({
          title: "Verification Successful",
          description: `Welcome back, ${username}!`,
        });

        navigate('/admin-analytics-dashboard');
      } else {
        setError(data.message || 'Invalid OTP code');
        toast({
          title: "Verification Failed",
          description: data.message || 'Invalid OTP code',
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('OTP verification error:', error);
      setError('Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setResending(true);
    try {
      const response = await fetch(`${API}/admin/2fa/resend`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ partial_token: partialToken })
      });

      const data = await response.json();
      
      if (data.success) {
        toast({
          title: "Code Sent",
          description: "A new verification code has been sent to your email.",
        });
      } else {
        toast({
          title: "Error",
          description: data.message || "Failed to resend code",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to resend code",
        variant: "destructive"
      });
    } finally {
      setResending(false);
    }
  };

  const handleBackToLogin = () => {
    setRequires2FA(false);
    setPartialToken('');
    setOtpCode('');
    setError('');
  };

  return (
    <div className="min-h-screen bg-[#0a0e27] flex items-center justify-center px-4 py-8">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            radial-gradient(circle at 20% 50%, rgba(0, 212, 255, 0.05) 0%, transparent 50%),
            radial-gradient(circle at 80% 80%, rgba(16, 185, 129, 0.05) 0%, transparent 50%)
          `
        }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md"
      >
        <Card className="bg-[#1a1f3a]/80 backdrop-blur-lg border-[#2a3150] p-8">
          {/* Logo/Title */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="inline-block mb-4"
            >
              <div className="w-20 h-20 bg-[#00d4ff]/10 rounded-full flex items-center justify-center border-2 border-[#00d4ff]/30 mx-auto">
                {requires2FA ? (
                  <Shield className="text-[#00d4ff]" size={36} />
                ) : (
                  <Lock className="text-[#00d4ff]" size={36} />
                )}
              </div>
            </motion.div>
            <h1 className="text-3xl font-bold text-[#e5e7eb] mb-2">
              {requires2FA ? '2FA Verification' : 'Admin Login'}
            </h1>
            <p className="text-[#9ca3af] text-sm">
              {requires2FA 
                ? 'Enter the 6-digit code sent to your email'
                : 'Enter your credentials to access the admin panel'}
            </p>
          </div>

          {/* Default credentials notice (only show on login screen) */}
          {!requires2FA && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mb-6 p-4 bg-[#00d4ff]/10 border border-[#00d4ff]/30 rounded-lg"
            >
              <p className="text-[#00d4ff] text-sm flex items-start gap-2">
                <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
                <span>
                  <strong>Default Credentials:</strong><br />
                  Username: <code className="bg-[#0a0e27] px-2 py-0.5 rounded">admin</code><br />
                  Password: <code className="bg-[#0a0e27] px-2 py-0.5 rounded">password</code>
                </span>
              </p>
            </motion.div>
          )}

          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-3 bg-[#ef4444]/10 border border-[#ef4444]/30 rounded-lg text-[#ef4444] text-sm"
            >
              {error}
            </motion.div>
          )}

          {/* Login Form */}
          {!requires2FA ? (
            <form onSubmit={handleLogin} className="space-y-6" data-testid="login-form">
              {/* Username */}
              <div>
                <label className="block text-sm font-medium text-[#9ca3af] mb-2">
                  <User size={16} className="inline mr-2" />
                  Username
                </label>
                <Input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  placeholder="Enter username"
                  className="bg-[#0a0e27]/50 border-[#2a3150] text-[#e5e7eb] focus:border-[#00d4ff] transition-colors"
                  disabled={loading}
                  data-testid="username-input"
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-[#9ca3af] mb-2">
                  <Lock size={16} className="inline mr-2" />
                  Password
                </label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter password"
                  className="bg-[#0a0e27]/50 border-[#2a3150] text-[#e5e7eb] focus:border-[#00d4ff] transition-colors"
                  disabled={loading}
                  data-testid="password-input"
                />
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-[#00d4ff] hover:bg-[#0ea5e9] text-[#0a0e27] font-semibold transition-all"
                data-testid="login-submit-btn"
              >
                {loading ? (
                  <>
                    <RefreshCw size={18} className="mr-2 animate-spin" />
                    Logging in...
                  </>
                ) : (
                  <>
                    <LogIn size={18} className="mr-2" />
                    Login
                  </>
                )}
              </Button>
            </form>
          ) : (
            /* 2FA Verification Form */
            <form onSubmit={handleVerifyOTP} className="space-y-6" data-testid="2fa-form">
              <div>
                <label className="block text-sm font-medium text-[#9ca3af] mb-2">
                  <Shield size={16} className="inline mr-2" />
                  Verification Code
                </label>
                <Input
                  type="text"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  required
                  maxLength={6}
                  placeholder="Enter 6-digit code"
                  className="bg-[#0a0e27]/50 border-[#2a3150] text-[#e5e7eb] text-center text-2xl tracking-widest font-mono focus:border-[#00d4ff] transition-colors"
                  disabled={loading}
                  data-testid="otp-input"
                />
                <p className="text-xs text-[#6b7280] mt-2 text-center">
                  Code expires in 10 minutes
                </p>
              </div>

              <Button
                type="submit"
                disabled={loading || otpCode.length !== 6}
                className="w-full bg-[#00d4ff] hover:bg-[#0ea5e9] text-[#0a0e27] font-semibold transition-all"
                data-testid="verify-otp-btn"
              >
                {loading ? (
                  <>
                    <RefreshCw size={18} className="mr-2 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <Shield size={18} className="mr-2" />
                    Verify Code
                  </>
                )}
              </Button>

              <div className="flex gap-3">
                <Button
                  type="button"
                  onClick={handleResendOTP}
                  disabled={resending}
                  variant="ghost"
                  className="flex-1 text-[#9ca3af] hover:text-[#00d4ff] border border-[#2a3150]"
                  data-testid="resend-otp-btn"
                >
                  {resending ? (
                    <RefreshCw size={16} className="mr-2 animate-spin" />
                  ) : (
                    <RefreshCw size={16} className="mr-2" />
                  )}
                  Resend Code
                </Button>
                <Button
                  type="button"
                  onClick={handleBackToLogin}
                  variant="ghost"
                  className="flex-1 text-[#9ca3af] hover:text-[#ef4444] border border-[#2a3150]"
                  data-testid="back-to-login-btn"
                >
                  Back to Login
                </Button>
              </div>
            </form>
          )}

          {/* Footer */}
          <div className="mt-6 text-center">
            <button
              onClick={() => navigate('/')}
              className="text-sm text-[#9ca3af] hover:text-[#00d4ff] transition-colors"
              data-testid="back-to-portfolio-link"
            >
              ← Back to Portfolio
            </button>
          </div>
        </Card>

        {/* Security Note */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-center text-xs text-[#6b7280] mt-4"
        >
          {requires2FA 
            ? "Don't share this code with anyone"
            : "Please change the default password after first login"}
        </motion.p>
      </motion.div>
    </div>
  );
};

export default LoginPage;
