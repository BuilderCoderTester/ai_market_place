import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mail, 
  Lock, 
  User, 
  ArrowRight, 
  CheckCircle2, 
  Github, 
  Twitter,
  Eye,
  EyeOff,
  Sparkles
} from 'lucide-react';
import './AuthStyles.css';

// --- Types ---
type AuthMode = 'signin' | 'signup';

interface FormData {
  email: string;
  password: string;
  name: string;
}

// --- Components ---

const SocialButton = ({ icon: Icon, label }: { icon: any, label: string }) => (
  <button className="social-btn" type="button">
    <Icon size={20} />
    <span>{label}</span>
  </button>
);

const InputField = ({ 
  icon: Icon, 
  type, 
  placeholder, 
  value, 
  onChange, 
  error 
}: { 
  icon: any, 
  type: string, 
  placeholder: string, 
  value: string, 
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void,
  error?: string
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="input-group">
      <div className="input-wrapper">
        <Icon className="input-icon" size={20} />
        <input 
          type={inputType} 
          placeholder={placeholder} 
          value={value} 
          onChange={onChange}
          className={`form-input ${error ? 'input-error' : ''}`}
        />
        {isPassword && (
          <button 
            type="button" 
            className="toggle-password"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error && <span className="error-text">{error}</span>}
    </div>
  );
};

export default function AuthPage() {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<FormData>({ email: '', password: '', name: '' });
  const [errors, setErrors] = useState<Partial<FormData>>({});

  // Reset form when switching modes
  useEffect(() => {
    setFormData({ email: '', password: '', name: '' });
    setErrors({});
  }, [mode]);

  const validate = () => {
    const newErrors: Partial<FormData> = {};
    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    
    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';

    if (mode === 'signup' && !formData.name) newErrors.name = 'Name is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      alert(`Successfully ${mode === 'signin' ? 'signed in' : 'signed up'}!`);
    }, 1500);
  };

  return (
    <div className="auth-container">
      {/* Left Panel - Decorative & Info (Hidden on mobile) */}
      <div className="auth-hero">
        <div className="hero-content">
          <div className="logo-badge">
            <Sparkles className="logo-icon" />
            <span>Lumina</span>
          </div>
          <h1 className="hero-title">
            {mode === 'signin' ? 'Welcome Back!' : 'Join Our Community'}
          </h1>
          <p className="hero-description">
            {mode === 'signin' 
              ? 'To keep connected with us please login with your personal info.'
              : 'Enter your personal details and start your journey with us today.'}
          </p>
          
          <div className="feature-list">
            <div className="feature-item">
              <CheckCircle2 size={20} />
              <span>Secure & Encrypted</span>
            </div>
            <div className="feature-item">
              <CheckCircle2 size={20} />
              <span>24/7 Support</span>
            </div>
            <div className="feature-item">
              <CheckCircle2 size={20} />
              <span>Free Forever Tier</span>
            </div>
          </div>
        </div>
        
        {/* Abstract Background Shapes */}
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
        <div className="shape shape-3"></div>
      </div>

      {/* Right Panel - Form Area */}
      <div className="auth-form-container">
        <div className="form-header-mobile">
           <div className="logo-badge mobile-only">
            <Sparkles className="logo-icon" />
            <span>Lumina</span>
          </div>
        </div>

        <div className="form-wrapper">
          <div className="form-toggle">
            <button 
              className={`toggle-btn ${mode === 'signin' ? 'active' : ''}`}
              onClick={() => setMode('signin')}
            >
              Sign In
            </button>
            <button 
              className={`toggle-btn ${mode === 'signup' ? 'active' : ''}`}
              onClick={() => setMode('signup')}
            >
              Sign Up
            </button>
            <motion.div 
              className="toggle-slider"
              layoutId="toggle-slider"
              initial={false}
              animate={{ 
                x: mode === 'signin' ? 0 : '100%' 
              }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="form-content"
            >
              <h2 className="form-title">
                {mode === 'signin' ? 'Sign in to Account' : 'Create Account'}
              </h2>
              <p className="form-subtitle">
                {mode === 'signin' 
                  ? 'Enter your credentials to access your account.'
                  : 'Fill in the details below to get started.'}
              </p>

              <div className="social-login">
                <SocialButton icon={Github} label="GitHub" />
                <SocialButton icon={Twitter} label="Twitter" />
              </div>

              <div className="divider">
                <span>or continue with email</span>
              </div>

              <form onSubmit={handleSubmit} className="auth-form">
                {mode === 'signup' && (
                  <InputField 
                    icon={User} 
                    type="text" 
                    placeholder="Full Name" 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    error={errors.name}
                  />
                )}
                
                <InputField 
                  icon={Mail} 
                  type="email" 
                  placeholder="Email Address" 
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  error={errors.email}
                />
                
                <InputField 
                  icon={Lock} 
                  type="password" 
                  placeholder="Password" 
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  error={errors.password}
                />

                {mode === 'signin' && (
                  <div className="form-options">
                    <label className="checkbox-label">
                      <input type="checkbox" />
                      <span>Remember me</span>
                    </label>
                    <a href="#" className="forgot-link">Forgot Password?</a>
                  </div>
                )}

                <button 
                  type="submit" 
                  className={`submit-btn ${isLoading ? 'loading' : ''}`}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span className="loader"></span>
                  ) : (
                    <>
                      {mode === 'signin' ? 'Sign In' : 'Create Account'}
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </AnimatePresence>
          
          <p className="terms-text">
            By clicking continue, you agree to our <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
          </p>
        </div>
      </div>
    </div>
  );
}