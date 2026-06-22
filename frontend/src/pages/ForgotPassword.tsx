import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Loader2, CheckCircle2, Lock, Mail, Key } from 'lucide-react';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';

const ForgotPassword = () => {
  const [step, setStep] = useState(1); // 1: Request Token, 2: Reset Password
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const handleRequestToken = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', type: '' });
    try {
      const response = await api.post('/auth/forgot-password', { email });
      setMessage({ text: response.data.message, type: 'success' });
      // In dev mode we might get the token back if we want to bypass email
      if (response.data.dev_token) {
        console.log('DEV_TOKEN:', response.data.dev_token);
      }
      setStep(2);
    } catch (err: any) {
      setMessage({ 
        text: err.response?.data?.error || 'Security protocol failure. Access denied.', 
        type: 'error' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', type: '' });
    try {
      const response = await api.post('/auth/reset-password', { 
        email, 
        token, 
        newPassword 
      });
      setMessage({ text: response.data.message, type: 'success' });
      setTimeout(() => {
        window.location.href = '/login';
      }, 2000);
    } catch (err: any) {
      setMessage({ 
        text: err.response?.data?.error || 'Invalid token or security breach detected.', 
        type: 'error' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-4 relative overflow-hidden">
      {/* Background aesthetic elements */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full card space-y-8 relative z-10 border-surface-bright"
      >
        <div className="text-center">
          <motion.div 
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="w-20 h-20 bg-primary/10 text-primary rounded-industrial flex items-center justify-center mx-auto mb-6 border border-primary/20"
          >
            <ShieldAlert size={40} />
          </motion.div>
          <h1 className="text-primary font-bold text-3xl tracking-[0.2em] uppercase">Recover Access</h1>
          <p className="text-marble opacity-40 mt-2 uppercase tracking-[0.3em] text-[10px] font-bold">
            {step === 1 ? 'Identity Verification Required' : 'Access Restoration in Progress'}
          </p>
        </div>

        <AnimatePresence mode="wait">
          {message.text && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className={`p-4 rounded-industrial text-[10px] font-bold uppercase tracking-widest border flex items-center gap-3 ${
                message.type === 'success' ? 'bg-success/10 text-success border-success/20' : 'bg-error/10 text-error border-error/20'
              }`}
            >
              {message.type === 'success' ? <CheckCircle2 size={16} /> : <ShieldAlert size={16} />}
              {message.text}
            </motion.div>
          )}
        </AnimatePresence>

        {step === 1 ? (
          <form onSubmit={handleRequestToken} className="space-y-6">
            <p className="text-[10px] text-marble/40 text-center uppercase tracking-widest leading-relaxed">
              Enter your registered security email to initiate the token generation protocol.
            </p>
            <div className="space-y-4">
              <div className="relative">
                <label className="block text-[10px] font-bold text-marble/40 uppercase mb-2 ml-1 tracking-widest">Security Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-marble/20" size={16} />
                  <input 
                    required
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input-field w-full pl-12" 
                    placeholder="ADMIN@STONEPORTAL.COM" 
                  />
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="btn-primary w-full py-4 text-xs font-bold tracking-[0.2em] flex items-center justify-center gap-3 group"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                <>INITIATE RECOVERY <ArrowLeft className="rotate-180 group-hover:translate-x-1 transition-transform" size={16} /></>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="space-y-6">
            <p className="text-[10px] text-marble/40 text-center uppercase tracking-widest leading-relaxed">
              Input the 6-digit verification token and establish a new encrypted access key.
            </p>
            <div className="space-y-5">
              <div className="relative">
                <label className="block text-[10px] font-bold text-marble/40 uppercase mb-2 ml-1 tracking-widest">Verification Token</label>
                <div className="relative">
                  <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-marble/20" size={16} />
                  <input 
                    required
                    type="text" 
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    className="input-field w-full pl-12 tracking-[1em] font-mono text-center" 
                    placeholder="000000" 
                    maxLength={6}
                  />
                </div>
              </div>

              <div className="relative">
                <label className="block text-[10px] font-bold text-marble/40 uppercase mb-2 ml-1 tracking-widest">New Access Key</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-marble/20" size={16} />
                  <input 
                    required
                    type="password" 
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="input-field w-full pl-12" 
                    placeholder="••••••••" 
                  />
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="btn-primary w-full py-4 text-xs font-bold tracking-[0.2em] flex items-center justify-center gap-3"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                <>AUTHORIZE RESET <CheckCircle2 size={16} /></>
              )}
            </button>

            <button 
              type="button" 
              onClick={() => setStep(1)}
              className="w-full text-[8px] font-bold text-marble/30 uppercase tracking-[0.3em] hover:text-primary transition-colors"
            >
              Request New Token
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-surface-bright flex flex-col items-center gap-6">
          <Link to="/login" className="flex items-center justify-center gap-2 text-[10px] font-bold text-marble/40 hover:text-primary transition-colors uppercase tracking-widest">
            <ArrowLeft size={14} /> Back to Terminal Login
          </Link>
          
          <p className="text-[8px] text-marble/20 uppercase tracking-[0.3em] text-center">
            Secured by Stone & Machine L3 Protocol
          </p>
        </div>
      </motion.div>

      {/* Aesthetic decorative bars */}
      <div className="absolute bottom-0 right-0 p-8 flex gap-1 opacity-10">
        {[1,2,3,4,5].map(i => (
          <div key={i} className="w-1 h-8 bg-primary" style={{ height: `${i * 4}px` }} />
        ))}
      </div>
    </div>
  );
};

export default ForgotPassword;
