import React, { useEffect, useState } from 'react';
import { 
  Settings, Save, Plus, X, List, 
  Cpu, Layout, Users, ShoppingCart, Box,
  Loader2, CheckCircle2, AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

const SystemSettings = () => {
  const [options, setOptions] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [newOptions, setNewOptions] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await api.get('/system');
      setOptions(response.data);
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddOption = (key: string) => {
    const val = (newOptions[key] || '').trim();
    if (!val) return;
    
    const current = Array.isArray(options[key]) ? options[key] : (options[key]?.options || []);
    if (current.includes(val.toUpperCase())) {
      setMessage({ text: 'Option already exists', type: 'error' });
      return;
    }
    
    setOptions({
      ...options,
      [key]: [...current, val.toUpperCase()]
    });
    
    setNewOptions({
      ...newOptions,
      [key]: ''
    });
  };

  const handleRemoveOption = (key: string, opt: string) => {
    const current = Array.isArray(options[key]) ? options[key] : (options[key]?.options || []);
    setOptions({
      ...options,
      [key]: current.filter((o: string) => o !== opt)
    });
  };

  const saveOptions = async (key: string) => {
    setSaving(key);
    try {
      await api.post(`/system/${key}`, options[key]);
      setMessage({ text: `${key.replace('_', ' ')} UPDATED`, type: 'success' });
    } catch (error) {
      setMessage({ text: 'SAVE FAILED', type: 'error' });
    } finally {
      setSaving(null);
      setTimeout(() => setMessage({ text: '', type: '' }), 3000);
    }
  };

  if (loading) return (
    <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
      <div className="w-12 h-12 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
      <p className="text-xs font-bold text-primary uppercase tracking-[0.3em]">Initializing Core Configuration...</p>
    </div>
  );

  const sections = [
    { key: 'MACHINERY_CATEGORIES', label: 'Inventory Categories', icon: Cpu, desc: 'Global categories for the machinery Records' },
    { key: 'PROJECT_STATUSES', label: 'Project Statuses', icon: Layout, desc: 'Lifecycle stages for architectural projects' },
    { key: 'CLIENT_CATEGORIES', label: 'Client Types', icon: Users, desc: 'Client classification for lead management' },
    { key: 'PROCUREMENT_UNITS', label: 'Supply Units', icon: ShoppingCart, desc: 'Measurement units for procurement orders' },
    { key: 'MATERIAL_TYPES', label: 'Material Portfolio', icon: Box, desc: 'Available structural substrate for projects' }
  ];

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h3 className="text-[10px] font-bold text-primary uppercase tracking-[0.4em] mb-1">System Architecture</h3>
          <h2 className="text-3xl font-bold text-marble uppercase">Global Configuration</h2>
          <p className="text-sm text-marble/50 mt-2 uppercase tracking-widest flex items-center gap-2 text-[10px]">
            Dynamic Option Management & Site-Wide Constant Control
          </p>
        </div>

        <AnimatePresence>
          {message.text && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`flex items-center gap-3 px-6 py-3 rounded-industrial text-xs font-bold border ${
                message.type === 'success' ? 'bg-success/10 text-success border-success/20' : 'bg-error/10 text-error border-error/20'
              }`}
            >
              {message.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
              {message.text}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {sections.map((section) => (
          <motion.div 
            key={section.key}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card space-y-6"
          >
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-primary/10 rounded-industrial flex items-center justify-center text-primary">
                  <section.icon size={20} />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-marble">{section.label}</h4>
                  <p className="text-[10px] text-marble/40 uppercase tracking-widest">{section.desc}</p>
                </div>
              </div>
              <button 
                onClick={() => saveOptions(section.key)}
                disabled={saving === section.key}
                className="btn-primary !py-2 !px-4 flex items-center gap-2 text-[10px]"
              >
                {saving === section.key ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                SAVE
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {(Array.isArray(options[section.key]) ? options[section.key] : (options[section.key]?.options || [])).map((opt: string) => (
                <div 
                  key={opt}
                  className="flex items-center gap-2 bg-surface-bright/30 border border-surface-bright py-2 px-4 rounded-industrial text-[10px] font-bold text-marble group"
                >
                  {opt}
                  <button 
                    onClick={() => handleRemoveOption(section.key, opt)}
                    className="text-marble/20 hover:text-error transition-colors"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2 pt-4 border-t border-surface-bright/50">
              <input 
                type="text" 
                value={newOptions[section.key] || ''}
                onChange={(e) => setNewOptions({ ...newOptions, [section.key]: e.target.value })}
                onKeyDown={(e) => e.key === 'Enter' && handleAddOption(section.key)}
                placeholder="New Option Value..."
                className="flex-1 bg-surface border border-surface-bright py-3 px-4 rounded-industrial text-[10px] text-marble focus:border-primary outline-none uppercase tracking-widest"
              />
              <button 
                onClick={() => handleAddOption(section.key)}
                className="btn-secondary !p-3"
              >
                <Plus size={18} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default SystemSettings;
