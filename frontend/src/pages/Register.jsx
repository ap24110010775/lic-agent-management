import { useState, useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Shield, ArrowRight, Loader2, KeyRound, ArrowLeft, RefreshCw, Mail, CheckCircle2, AlertTriangle, Eye, EyeOff, Copy } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Register = () => {
  const [step, setStep] = useState('details'); // 'details' | 'otp'
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    agencyCode: ''
  });
  
  // OTP stage states
  const [userOtp, setUserOtp] = useState('');
  const [serverOtp, setServerOtp] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [isGmail, setIsGmail] = useState(false);
  const [otpSentMessage, setOtpSentMessage] = useState('');
  const [resendCountdown, setResendCountdown] = useState(0);
  const [revealOtp, setRevealOtp] = useState(false);
  const [copied, setCopied] = useState(false);

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  // Countdown timer logic for OTP resend
  useEffect(() => {
    let timer;
    if (resendCountdown > 0) {
      timer = setTimeout(() => setResendCountdown(resendCountdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [resendCountdown]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    setError('');
    setIsSubmitting(true);

    // Strict validation to ensure a legitimate email format is supplied
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid, existing email address (e.g. agent@gmail.com).');
      setIsSubmitting(false);
      return;
    }

    // Block standard placeholder domains to keep database entries clean
    const emailParts = formData.email.split('@');
    const domain = emailParts[1].toLowerCase();
    const suspiciousDomains = ['test.com', 'example.com', 'fake.com', 'abc.com', 'xyz.com'];
    if (suspiciousDomains.includes(domain)) {
      setError('Registration is restricted to real, active email domains. Please use a legitimate email address.');
      setIsSubmitting(false);
      return;
    }

    try {
      // Trigger Nodemailer OTP generation in the backend
      const res = await axios.post('http://localhost:5000/api/auth/send-otp', { email: formData.email });
      
      if (res.data.success) {
        setServerOtp(res.data.otp);
        setIsGmail(res.data.isGmail);
        setPreviewUrl(res.data.previewUrl || '');
        setOtpSentMessage(`A secure 6-digit OTP code has been generated and dispatched to ${formData.email}.`);
        setResendCountdown(60); // 60-second cooldown
        setStep('otp');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to dispatch verification email. Please check your network and email details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyAndRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (userOtp.trim().length !== 6) {
      setError('Please enter the full 6-digit verification code.');
      return;
    }

    if (userOtp.trim() !== serverOtp) {
      setError('Invalid verification code. Please check your email and try again.');
      return;
    }

    setIsSubmitting(true);
    try {
      // Direct, standard register call to backend server now that email is verified
      await register(formData.name, formData.email, formData.password, formData.agencyCode);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(serverOtp);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      
      {/* Decorative background elements */}
      <div className="absolute top-[-5%] right-[-5%] w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse-subtle"></div>
      <div className="absolute bottom-[-5%] left-[-5%] w-72 h-72 bg-lic-yellow rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse-subtle"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md z-10">
        <Link to="/" className="flex justify-center items-center gap-2 mb-6 hover:opacity-80 transition-opacity">
          <Shield className="h-10 w-10 text-lic-blue" />
          <h2 className="text-3xl font-extrabold text-gray-900">LIC Tracker</h2>
        </Link>
        <h2 className="mt-2 text-center text-2xl font-bold text-gray-900">
          Create your agent account
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-lic-blue hover:text-blue-800 transition-colors">
            Sign in here
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md z-10">
        <div className="glass-panel py-8 px-4 sm:rounded-2xl sm:px-10 border border-white/40 shadow-xl relative overflow-hidden">
          
          <AnimatePresence mode="wait">
            {step === 'details' ? (
              <motion.div
                key="details-form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
              >
                <form className="space-y-6" onSubmit={handleSendOtp}>
                  {error && (
                    <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm text-center font-medium">
                      {error}
                    </div>
                  )}
                  
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                      Full Name
                    </label>
                    <div className="mt-1">
                      <input
                        id="name"
                        name="name"
                        type="text"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        className="appearance-none block w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-lic-blue focus:border-lic-blue sm:text-sm transition-colors"
                        placeholder="Ramesh Kumar"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="agencyCode" className="block text-sm font-medium text-gray-700">
                      Agency Code
                    </label>
                    <div className="mt-1">
                      <input
                        id="agencyCode"
                        name="agencyCode"
                        type="text"
                        required
                        value={formData.agencyCode}
                        onChange={handleChange}
                        className="appearance-none block w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-lic-blue focus:border-lic-blue sm:text-sm transition-colors"
                        placeholder="LIC-12345"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                      Email Address
                    </label>
                    <div className="mt-1">
                      <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        className="appearance-none block w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-lic-blue focus:border-lic-blue sm:text-sm transition-colors"
                        placeholder="agent@gmail.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                      Password
                    </label>
                    <div className="mt-1">
                      <input
                        id="password"
                        name="password"
                        type="password"
                        required
                        value={formData.password}
                        onChange={handleChange}
                        className="appearance-none block w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-lic-blue focus:border-lic-blue sm:text-sm transition-colors"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>

                  <div>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-md text-sm font-medium text-white bg-lic-blue hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-lic-blue transition-all disabled:opacity-70 disabled:cursor-not-allowed group"
                    >
                      {isSubmitting ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <>
                          Send Verification Code
                          <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="otp-form"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 text-lic-blue mb-4">
                    <KeyRound className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900">Verify Your Email</h3>
                  <p className="mt-2 text-sm text-gray-500">
                    {otpSentMessage}
                  </p>
                </div>

                <form className="space-y-6" onSubmit={handleVerifyAndRegister}>
                  {error && (
                    <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm text-center font-medium">
                      {error}
                    </div>
                  )}

                  <div>
                    <label htmlFor="otp" className="block text-sm font-medium text-gray-700 text-center">
                      Enter 6-Digit OTP Code
                    </label>
                    <div className="mt-3 flex justify-center">
                      <input
                        id="otp"
                        type="text"
                        maxLength="6"
                        required
                        value={userOtp}
                        onChange={(e) => setUserOtp(e.target.value.replace(/\D/g, ''))}
                        className="appearance-none block w-56 text-center px-4 py-3 border border-gray-300 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-lic-blue focus:border-lic-blue text-2xl font-bold tracking-widest sm:text-2xl transition-colors"
                        placeholder="000000"
                        autoFocus
                      />
                    </div>
                  </div>

                  <div>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-md text-sm font-medium text-white bg-lic-blue hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-lic-blue transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <>
                          <CheckCircle2 className="mr-2 h-5 w-5" />
                          Verify & Create Account
                        </>
                      )}
                    </button>
                  </div>
                </form>

                {/* dynamic ethereal notifications / preview section */}
                {!isGmail && previewUrl && (
                  <div className="bg-yellow-50/50 border border-yellow-200 rounded-xl p-4 text-sm text-yellow-800">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-yellow-900">Running in Testing Sandbox Mode</p>
                        <p className="mt-1">
                          No real Gmail settings detected in `.env`. The email was successfully redirected to an Ethereal sandbox.
                        </p>
                        <a 
                          href={previewUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 mt-2 text-lic-blue hover:underline font-medium"
                        >
                          <Mail className="h-4 w-4" />
                          Open Sandbox Inbox Preview
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                {/* Developer bypass OTP reveal helper (from user request) */}
                <div className="border-t border-gray-200 pt-4 text-center">
                  <button
                    type="button"
                    onClick={() => setRevealOtp(!revealOtp)}
                    className="text-xs text-gray-500 hover:text-lic-blue transition-colors inline-flex items-center gap-1"
                  >
                    {revealOtp ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                    {revealOtp ? 'Hide test credentials' : 'Reveal OTP Code (For Testing)'}
                  </button>

                  <AnimatePresence>
                    {revealOtp && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="bg-blue-50/50 border border-blue-200 rounded-xl p-3 mt-3 text-xs text-blue-800 relative"
                      >
                        <p className="font-semibold text-blue-900">🔧 Developer OTP Code Bypass</p>
                        <div className="mt-2 flex items-center justify-center gap-2">
                          <span className="font-mono text-lg font-bold text-lic-blue bg-white border border-blue-200 px-3 py-1 rounded-lg">
                            {serverOtp}
                          </span>
                          <button
                            type="button"
                            onClick={copyToClipboard}
                            className="p-1 hover:bg-blue-100 rounded-md transition-colors"
                            title="Copy code"
                          >
                            <Copy className="h-4 w-4 text-lic-blue" />
                          </button>
                        </div>
                        {copied && <span className="text-[10px] text-green-600 block mt-1">Copied successfully!</span>}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="flex flex-col sm:flex-row justify-between items-center text-sm gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep('details')}
                    className="text-gray-500 hover:text-gray-800 transition-colors inline-flex items-center gap-1"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Edit Info
                  </button>

                  <button
                    type="button"
                    disabled={resendCountdown > 0 || isSubmitting}
                    onClick={() => handleSendOtp()}
                    className="text-lic-blue hover:text-blue-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-1 font-medium"
                  >
                    <RefreshCw className={`h-4 w-4 ${isSubmitting ? 'animate-spin' : ''}`} />
                    {resendCountdown > 0 ? `Resend Code (${resendCountdown}s)` : 'Resend Verification Code'}
                  </button>
                </div>

              </motion.div>
            )}
          </AnimatePresence>
          
        </div>
      </div>
    </div>
  );
};

export default Register;
