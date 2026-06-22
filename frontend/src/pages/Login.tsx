import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Building, Lock, User, ArrowRight, 
  ShieldCheck, Globe, Cpu, Zap, 
  Eye, EyeOff, Loader2 
} from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState('admin@stoneportal.com');
  const [password, setPassword] = useState('admin123');
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaToken, setMfaToken] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('CUSTOMER');
  const navigate = useNavigate();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      if (isLogin) {
        const response = await api.post('/auth/login', { email, password });
        
        if (response.data.mfaRequired) {
          setMfaRequired(true);
          setMfaToken(response.data.mfaToken);
          setLoading(false);
          return;
        }

        const { token, user } = response.data;
        login(token, user);
        setTimeout(() => navigate('/gateway'), 1000);
      } else {
        await api.post('/auth/register', { name, email, password, role });
        setError(null);
        setIsLogin(true); // Switch to login after successful registration
        setError('Account Created. Please Login.');
        setLoading(false);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'System Handshake Failed');
      setLoading(false);
    }
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/auth/verify-mfa', { mfaToken, code: mfaCode });
      const { token, user } = response.data;
      login(token, user);
      setTimeout(() => navigate('/gateway'), 1000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'MFA Verification Failed');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Cinematic Elements */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--color-primary)_0%,_transparent_70%)] opacity-[0.05]" />
        <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-lg"
      >
        <div className="card !p-12 space-y-12 bg-surface-container/50 backdrop-blur-2xl border-primary/20 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
          {/* Header */}
          <div className="text-center space-y-4">
            <motion.div 
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="w-20 h-20 bg-primary rounded-industrial flex items-center justify-center mx-auto shadow-[0_0_40px_rgba(255,209,101,0.2)] mb-8"
            >
              <Building size={40} className="text-surface" />
            </motion.div>
            <h1 className="text-3xl font-bold text-marble tracking-tight uppercase">
              {mfaRequired ? 'Security Challenge' : isLogin ? 'System Access' : 'Entry Registration'}
            </h1>
            <p className="text-[10px] text-primary font-bold uppercase tracking-[0.4em]">
              {mfaRequired ? 'AUTHENTICATOR CODE REQUIRED' : 'Stone & Machine Enterprise'}
            </p>
          </div>

          {mfaRequired ? (
            <form onSubmit={handleMfaSubmit} className="space-y-8">
              {error && (
                <div className="p-3 border border-error/20 bg-error/10 rounded-industrial text-[10px] font-bold uppercase tracking-widest text-center text-error">
                  {error}
                </div>
              )}
              
              <div className="space-y-4 text-center">
                <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest">Enter 6-Digit Code</label>
                <input 
                  type="text" 
                  maxLength={6}
                  autoFocus
                  placeholder="000 000"
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  className="w-full bg-surface border border-surface-bright py-6 px-4 rounded-industrial text-3xl text-center font-mono tracking-[0.5em] text-primary focus:border-primary outline-none transition-all"
                />
                <p className="text-[10px] text-marble/30 uppercase tracking-[0.1em] leading-relaxed">
                  Check your authenticator app for the current sequence.
                </p>
              </div>

              <button 
                type="submit" 
                disabled={loading || mfaCode.length < 6}
                className="w-full btn-primary py-4 flex items-center justify-center gap-3"
              >
                {loading ? <Loader2 size={20} className="animate-spin" /> : <ShieldCheck size={20} />}
                <span className="uppercase tracking-[0.3em] text-xs">Verify Access</span>
              </button>

              <button 
                type="button"
                onClick={() => {
                  setMfaRequired(false);
                  setMfaCode('');
                  setMfaToken('');
                }}
                className="w-full text-center text-[10px] font-bold text-marble/40 hover:text-primary uppercase tracking-widest transition-colors"
              >
                Back to Login
              </button>
            </form>
          ) : (
            <form onSubmit={handleAuth} className="space-y-6">
            {error && (
              <div className={`p-3 border rounded-industrial text-[10px] font-bold uppercase tracking-widest text-center ${error.includes('Created') ? 'bg-success/10 border-success/20 text-success' : 'bg-error/10 border-error/20 text-error'}`}>
                {error}
              </div>
            )}
            
            {!isLogin && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-6 overflow-hidden"
              >
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Full Name</label>
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-marble/20 group-focus-within:text-primary transition-colors" size={18} />
                    <input 
                      type="text" 
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="ENTER FULL NAME"
                      className="w-full bg-surface border border-surface-bright py-3.5 pl-12 pr-4 rounded-industrial text-sm text-marble focus:outline-none focus:border-primary transition-all placeholder:text-marble/10 uppercase"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Assign Entry Role</label>
                  <div className="relative group">
                    <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-marble/20 group-focus-within:text-primary transition-colors" size={18} />
                    <select 
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full bg-surface border border-surface-bright py-3.5 pl-12 pr-4 rounded-industrial text-sm text-marble focus:outline-none focus:border-primary transition-all appearance-none uppercase"
                    >
                      <option value="ADMIN">ADMIN (System Core)</option>
                      <option value="MANAGER">MANAGER (Ops & Projects)</option>
                      <option value="FINANCE">FINANCE (Records & Analytics)</option>
                      <option value="OPERATIONS">OPERATIONS (Asset & Studio)</option>
                      <option value="CUSTOMER">CUSTOMER (External View)</option>
                    </select>
                  </div>
                </div>
              </motion.div>
            )}

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Personnel ID (Email)</label>
              <div className="relative group">
                <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-marble/20 group-focus-within:text-primary transition-colors" size={18} />
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@stoneportal.com"
                  className="w-full bg-surface border border-surface-bright py-3.5 pl-12 pr-4 rounded-industrial text-sm text-marble focus:outline-none focus:border-primary transition-all placeholder:text-marble/10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-end pl-1">
                <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest">Access Key</label>
                {isLogin && <Link to="/forgot-password" className="text-[8px] font-bold text-primary hover:underline uppercase tracking-widest">Lost Key?</Link>}
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-marble/20 group-focus-within:text-primary transition-colors" size={18} />
                <input 
                  type={showPassword ? "text" : "password"} 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-surface border border-surface-bright py-3.5 pl-12 pr-12 rounded-industrial text-sm text-marble focus:outline-none focus:border-primary transition-all placeholder:text-marble/10"
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-marble/20 hover:text-marble transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="pt-4">
              <button 
                type="submit" 
                disabled={loading}
                className="w-full btn-primary py-4 flex items-center justify-center gap-3 relative overflow-hidden group/btn"
              >
                {loading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    <span className="uppercase tracking-[0.2em] text-xs">Processing...</span>
                  </>
                ) : (
                  <>
                    <span className="uppercase tracking-[0.3em] text-xs relative z-10">
                      {isLogin ? 'Log In' : 'Create Access Entry'}
                    </span>
                    <ArrowRight size={18} className="relative z-10 group-hover/btn:translate-x-2 transition-transform" />
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-white/10 to-primary/0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000" />
                  </>
                )}
              </button>
            </div>

            <button 
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="w-full text-center text-[10px] font-bold text-marble/40 hover:text-primary uppercase tracking-widest transition-colors"
            >
              {isLogin ? "No Access ID? Request New Entry" : "Already Registered? Enter System"}
            </button>
          </form>
        )}

          {/* Footer Security Status */}
          <div className="pt-8 border-t border-surface-bright flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ShieldCheck size={14} className="text-success" />
                <span className="text-[10px] font-bold text-marble/40 uppercase tracking-widest">L3 Encryption Active</span>
              </div>
              <div className="flex items-center gap-3">
                <Globe size={14} className="text-primary" />
                <span className="text-[10px] font-bold text-marble/40 uppercase tracking-widest">Zurich Entry</span>
              </div>
            </div>
            <p className="text-[8px] text-marble/20 text-center uppercase tracking-widest">
              Access Restricted to Authorized Personnel Only.<br/>
              All login attempts are logged in the global audit trail.
            </p>
          </div>
        </div>

        {/* Decorative Corner Activity */}
        <div className="absolute top-[-60px] left-[-60px] opacity-10 pointer-events-none">
          <Cpu size={120} className="text-primary" />
        </div>
        <div className="absolute bottom-[-60px] right-[-60px] opacity-10 pointer-events-none">
          <Zap size={120} className="text-primary" />
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
