import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, Shield, Mail, Calendar, 
  MapPin, Settings, Key, Globe,
  CheckCircle2, AlertCircle, Edit2, Save, X, 
  Loader2, Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Moon, Sun, Monitor } from 'lucide-react';

const Profile = () => {
  const { user, refreshUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', email: '', password: '' });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [mfaSetup, setMfaSetup] = useState<{ qrCode: string, secret: string } | null>(null);
  const [mfaToken, setMfaToken] = useState('');
  const [showMfaModal, setShowMfaModal] = useState(false);

  const initiateMFA = async () => {
    try {
      const response = await api.post('/security/mfa/setup');
      setMfaSetup(response.data);
      setShowMfaModal(true);
    } catch (error) {
      setMessage({ text: 'Failed to initiate MFA', type: 'error' });
    }
  };

  const verifyMFA = async () => {
    try {
      setSaving(true);
      await api.post('/security/mfa/verify', { token: mfaToken });
      setMfaSetup(null);
      setMfaToken('');
      setShowMfaModal(false);
      fetchProfile();
      setMessage({ text: 'MFA ENABLED SUCCESSFULLY', type: 'success' });
    } catch (error) {
      setMessage({ text: 'Invalid verification code', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const disableMFA = async () => {
    if (!window.confirm('Are you sure you want to disable Multi-Factor Authentication? This will reduce your account security.')) return;
    try {
      await api.post('/security/mfa/disable');
      fetchProfile();
      setMessage({ text: 'MFA DISABLED', type: 'info' });
    } catch (error) {
      setMessage({ text: 'Failed to disable MFA', type: 'error' });
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await api.get('/auth/profile');
      setProfileData(response.data);
      setEditForm({ 
        name: response.data.name, 
        email: response.data.email,
        password: '' 
      });
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setMessage({ text: 'IMAGE EXCEEDS 5MB LIMIT', type: 'error' });
        return;
      }

      const reader = new FileReader();
      reader.onloadend = async () => {
        const img = new Image();
        img.onload = async () => {
          const canvas = document.createElement('canvas');
          const MAX_SIZE = 400; // Profile photos don't need to be huge
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_SIZE) {
              height *= MAX_SIZE / width;
              width = MAX_SIZE;
            }
          } else {
            if (height > MAX_SIZE) {
              width *= MAX_SIZE / height;
              height = MAX_SIZE;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.8);
          try {
            setSaving(true);
            const response = await api.put('/auth/profile', { profileImage: compressedBase64 });
            setProfileData(response.data);
            await refreshUser();
            setMessage({ text: 'Profile Photo Updated', type: 'success' });
          } catch (error) {
            setMessage({ text: 'Photo upload failed', type: 'error' });
          } finally {
            setSaving(false);
            setTimeout(() => setMessage({ text: '', type: '' }), 4000);
          }
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ text: '', type: '' });
    try {
      const data: any = { name: editForm.name, email: editForm.email };
      if (editForm.password) data.password = editForm.password;
      
      const response = await api.put('/auth/profile', data);
      setProfileData(response.data);
      await refreshUser(); // Sync global auth context
      setIsEditing(false);
      setMessage({ text: 'Profile Updated Successfully', type: 'success' });
    } catch (error: any) {
      setMessage({ text: error.response?.data?.error || 'Update failed', type: 'error' });
    } finally {
      setSaving(false);
      setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    }
  };

  if (loading) return (
    <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
      <div className="w-12 h-12 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
      <p className="text-xs font-bold text-primary uppercase tracking-[0.3em]">Loading Account...</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-12 max-w-5xl mx-auto">
      {/* Header Profile Section */}
      <div className="card !p-0 overflow-hidden relative border-surface-bright">
        <div className="h-48 bg-gradient-to-r from-primary/20 via-surface-bright to-transparent relative">
          <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />
        </div>
        
        <div className="px-12 pb-12 relative">
          <div className="flex flex-col md:flex-row items-end gap-8 -mt-16">
            <div 
              className="w-32 h-32 rounded-industrial bg-surface border-4 border-surface flex items-center justify-center overflow-hidden shadow-2xl relative group cursor-pointer"
              onClick={() => document.getElementById('profile-upload')?.click()}
            >
              {profileData?.profileImage ? (
                <img src={profileData.profileImage} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-primary/40 to-surface-bright flex items-center justify-center text-4xl font-bold text-primary uppercase">
                  {profileData?.name?.charAt(0)}
                </div>
              )}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Edit2 size={24} className="text-primary" />
              </div>
              <input 
                type="file" 
                id="profile-upload" 
                className="hidden" 
                accept="image/*"
                onChange={handleImageChange}
              />
            </div>
            
            <div className="flex-1 space-y-2 mb-2">
              <div className="flex items-center gap-4">
                <h2 className="text-4xl font-bold text-marble uppercase tracking-tight">{profileData?.name}</h2>
                <span className="px-3 py-1 rounded-industrial bg-primary/10 border border-primary/20 text-primary text-[10px] font-bold tracking-[0.2em] uppercase">
                  {profileData?.role}
                </span>
              </div>
              <p className="text-sm text-marble/40 uppercase tracking-widest flex items-center gap-2">
                <Globe size={14} className="text-primary/40" /> Account ID: SM-{profileData?.id?.slice(0, 8).toUpperCase()}
              </p>
            </div>

            <button 
              onClick={() => setIsEditing(!isEditing)}
              className={`btn-${isEditing ? 'secondary' : 'primary'} !px-8 !py-4 flex items-center gap-3`}
            >
              {isEditing ? <X size={18} /> : <Settings size={18} />}
              {isEditing ? 'CANCEL EDIT' : 'PROFILE SETTINGS'}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Info Panel */}
        <div className="space-y-6">
          <div className="card space-y-6">
            <h3 className="text-xs font-bold text-primary uppercase tracking-widest flex items-center gap-2">
              <User size={14} /> Identity Details
            </h3>
            
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-3 rounded-industrial bg-surface-bright/20 border border-surface-bright/50">
                <Mail size={16} className="text-marble/40" />
                <div>
                  <p className="text-[8px] font-bold opacity-40 uppercase">Email Address</p>
                  <p className="text-xs font-bold text-marble">{profileData?.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-3 rounded-industrial bg-surface-bright/20 border border-surface-bright/50">
                <Shield size={16} className="text-marble/40" />
                <div>
                  <p className="text-[8px] font-bold opacity-40 uppercase">Access Level</p>
                  <p className="text-xs font-bold text-marble">{profileData?.role} CLEARANCE</p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-3 rounded-industrial bg-surface-bright/20 border border-surface-bright/50">
                <Calendar size={16} className="text-marble/40" />
                <div>
                  <p className="text-[8px] font-bold opacity-40 uppercase">Provisioned On</p>
                  <p className="text-xs font-bold text-marble">{new Date(profileData?.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          </div>

          {message.text && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-4 rounded-industrial border flex items-center gap-3 text-xs font-bold ${
                message.type === 'success' ? 'bg-success/10 border-success/20 text-success' : 'bg-error/10 border-error/20 text-error'
              }`}
            >
              {message.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
              {message.text.toUpperCase()}
            </motion.div>
          )}
        </div>

        {/* Center/Right Panel: Settings or Stats */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {isEditing ? (
              <motion.div 
                key="edit"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="card h-full"
              >
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-sm font-bold text-marble uppercase tracking-widest flex items-center gap-2">
                    <Settings size={18} className="text-primary" /> Account Settings
                  </h3>
                  <span className="text-[8px] font-mono text-marble/20 uppercase tracking-[0.3em]">UPDATE_PROFILE</span>
                </div>

                <form onSubmit={handleUpdate} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Display Name</label>
                      <input 
                        type="text" 
                        value={editForm.name}
                        onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                        className="w-full bg-surface border border-surface-bright py-3 px-4 rounded-industrial text-sm text-marble focus:border-primary outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Email Address</label>
                      <input 
                        type="email" 
                        value={editForm.email}
                        onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                        className="w-full bg-surface border border-surface-bright py-3 px-4 rounded-industrial text-sm text-marble focus:border-primary outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Reset Password (Password)</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-marble/20" size={16} />
                      <input 
                        type="password" 
                        placeholder="•••••••• (LEAVE BLANK TO KEEP CURRENT)"
                        value={editForm.password}
                        onChange={(e) => setEditForm({...editForm, password: e.target.value})}
                        className="w-full bg-surface border border-surface-bright py-3 pl-12 pr-4 rounded-industrial text-sm text-marble focus:border-primary outline-none transition-all placeholder:text-marble/10"
                      />
                    </div>
                  </div>




                  <div className="pt-8 flex gap-4">
                    <button 
                      type="submit" 
                      disabled={saving}
                      className="btn-primary flex-1 py-4 flex items-center justify-center gap-3 group relative overflow-hidden"
                    >
                      {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                      <span className="text-sm font-bold tracking-widest">{saving ? 'SAVING...' : 'SAVE CHANGES'}</span>
                      <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-white/10 to-primary/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                    </button>
                    <button 
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="btn-secondary px-8 py-4"
                    >
                      DISCARD
                    </button>
                  </div>
                </form>
              </motion.div>
            ) : (
              <motion.div 
                key="stats"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-6"
              >
                <div className="card border-primary/20 bg-primary/5">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xs font-bold text-primary uppercase tracking-widest flex items-center gap-2">
                      <Monitor size={14} /> System Aesthetics
                    </h3>
                    <span className="text-[8px] font-mono text-primary/40 uppercase tracking-widest">Environment_Config</span>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { id: 'LIGHT', icon: <Sun size={18} />, label: 'Light' },
                      { id: 'DARK', icon: <Moon size={18} />, label: 'Dark' },
                      { id: 'SYSTEM', icon: <Monitor size={18} />, label: 'System' }
                    ].map((t) => (
                      <button
                        key={t.id}
                        onClick={() => setTheme(t.id as any)}
                        className={`flex flex-col items-center gap-3 p-4 rounded-industrial border transition-all ${
                          theme === t.id 
                            ? 'bg-primary/20 border-primary text-primary shadow-lg shadow-primary/10' 
                            : 'bg-surface border-surface-bright text-marble/40 hover:border-marble/20 hover:text-marble/60'
                        }`}
                      >
                        {t.icon}
                        <span className="text-[10px] font-bold uppercase tracking-widest">{t.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="card">
                  <h3 className="text-xs font-bold text-marble uppercase tracking-widest mb-8">Access Token Security</h3>
                  <div className="space-y-6">
                    <div className="flex justify-between items-center p-4 bg-surface-bright/20 border border-surface-bright/50 rounded-industrial">
                      <div className="flex items-center gap-4">
                        <Key size={18} className={`transition-colors ${profileData?.mfaEnabled ? 'text-success' : 'text-primary'}`} />
                        <div>
                          <p className="text-xs font-bold text-marble">Multi-Factor Authentication</p>
                          <p className="text-[10px] text-marble/40 uppercase">
                            {profileData?.mfaEnabled ? 'STATUS: ACTIVE & SECURED' : 'STATUS: INACTIVE (RECOMMENDED)'}
                          </p>
                        </div>
                      </div>
                      <div 
                        onClick={() => profileData?.mfaEnabled ? disableMFA() : initiateMFA()}
                        className={`w-12 h-6 rounded-full relative p-1 cursor-pointer transition-all ${profileData?.mfaEnabled ? 'bg-success/20' : 'bg-surface-bright'}`}
                      >
                        <motion.div 
                          animate={{ x: profileData?.mfaEnabled ? 24 : 0 }}
                          className={`w-4 h-4 rounded-full shadow-lg ${profileData?.mfaEnabled ? 'bg-success' : 'bg-marble/40'}`} 
                        />
                      </div>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-surface-bright/20 border border-surface-bright/50 rounded-industrial">
                      <div className="flex items-center gap-4">
                        <Shield size={18} className="text-success" />
                        <div>
                          <p className="text-xs font-bold text-marble">Security Audit Log</p>
                          <p className="text-[10px] text-marble/40 uppercase">View all login history</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => navigate('/security-logs')}
                        className="text-[10px] font-bold text-primary uppercase tracking-widest hover:underline"
                      >
                        View Logs
                      </button>
                    </div>
                  </div>
                </div>

                <div className="card bg-primary/5 border-primary/20 p-8 flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em]">Account Status</p>
                    <h4 className="text-xl font-bold text-marble uppercase">Encrypted & Verified</h4>
                  </div>
                  <Shield size={40} className="text-primary opacity-20" />
                </div>

                {/* MFA MODAL */}
                <AnimatePresence>
                  {showMfaModal && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm"
                    >
                      <motion.div 
                        initial={{ scale: 0.9, y: 20 }}
                        animate={{ scale: 1, y: 0 }}
                        className="card max-w-md w-full p-8 space-y-8"
                      >
                        <div className="text-center space-y-2">
                          <Shield size={48} className="mx-auto text-primary" />
                          <h3 className="text-xl font-bold text-marble uppercase">Setup Authenticator</h3>
                          <p className="text-xs text-marble/60 uppercase tracking-widest leading-relaxed">
                            Scan the QR code below using Google Authenticator or Authy to secure your account.
                          </p>
                        </div>

                        <div className="bg-white p-4 rounded-industrial w-fit mx-auto">
                          {mfaSetup?.qrCode && <img src={mfaSetup.qrCode} alt="QR Code" className="w-48 h-48" />}
                        </div>

                        <div className="space-y-4">
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest">Verification Code</label>
                            <input 
                              type="text" 
                              maxLength={6}
                              placeholder="000 000"
                              value={mfaToken}
                              onChange={(e) => setMfaToken(e.target.value)}
                              className="w-full bg-surface border border-surface-bright py-4 px-4 rounded-industrial text-2xl text-center font-mono tracking-[0.5em] text-primary focus:border-primary outline-none"
                            />
                          </div>
                          <div className="flex gap-4">
                            <button 
                              onClick={verifyMFA}
                              disabled={saving || mfaToken.length < 6}
                              className="btn-primary flex-1 py-4 font-bold tracking-widest"
                            >
                              {saving ? 'VERIFYING...' : 'ENABLE MFA'}
                            </button>
                            <button 
                              onClick={() => setShowMfaModal(false)}
                              className="btn-secondary px-6"
                            >
                              CANCEL
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default Profile;
