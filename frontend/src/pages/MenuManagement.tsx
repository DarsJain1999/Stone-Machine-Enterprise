import React, { useState, useEffect } from 'react';
import { 
  Settings2, Shield, Eye, EyeOff, Save, 
  RefreshCcw, LayoutDashboard, Scissors, UserSearch,
  Receipt, BarChart3, Truck, ShoppingCart, Zap,
  Building, Users, ShieldAlert, Settings, Megaphone,
  Loader2, CheckCircle2, AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

const MenuManagement = () => {
  const [permissions, setPermissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const roles = ['ADMIN', 'MANAGER', 'FINANCE', 'OPERATIONS', 'CUSTOMER'];

  const menuItems = [
    { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { key: 'notifications', label: 'Notifications', icon: ShieldAlert },
    { key: 'gallery', label: 'Gallery', icon: Building },
    { key: 'projects', label: 'Projects', icon: Scissors },
    { key: 'leads', label: 'Leads', icon: UserSearch },
    { key: 'finance', label: 'Finance', icon: Receipt },
    { key: 'analytics', label: 'Expense Analytics', icon: BarChart3 },
    { key: 'inventory', label: 'Inventory', icon: Truck },
    { key: 'procurement', label: 'Procurement', icon: ShoppingCart },
    { key: 'operations', label: 'Operations', icon: Zap },
    { key: 'studio', label: 'Studio', icon: Building },
    { key: 'users', label: 'Team Members', icon: Users },
    { key: 'security-logs', label: 'Security Logs', icon: Shield },
    { key: 'broadcast', label: 'Broadcast', icon: Megaphone },
    { key: 'settings', label: 'System Settings', icon: Settings },
  ];

  useEffect(() => {
    fetchPermissions();
  }, []);

  const fetchPermissions = async () => {
    try {
      const response = await api.get('/admin/menu/permissions');
      setPermissions(response.data);
    } catch (error) {
      console.error('Failed to fetch permissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const isVisible = (role: string, menuKey: string) => {
    const perm = permissions.find(p => p.role === role && p.menuKey === menuKey);
    return perm ? perm.isVisible : true; // Default to true if not set
  };

  const toggleVisibility = async (role: string, menuKey: string) => {
    const currentVal = isVisible(role, menuKey);
    const newVal = !currentVal;

    // Optimistic update
    const updatedPerms = [...permissions];
    const index = updatedPerms.findIndex(p => p.role === role && p.menuKey === menuKey);
    if (index !== -1) {
      updatedPerms[index].isVisible = newVal;
    } else {
      updatedPerms.push({ role, menuKey, isVisible: newVal });
    }
    setPermissions(updatedPerms);

    try {
      await api.post('/admin/menu/permissions', { role, menuKey, isVisible: newVal });
    } catch (error) {
      setMessage({ text: 'Failed to update permission', type: 'error' });
      fetchPermissions(); // Revert on failure
    }
  };

  if (loading) return (
    <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
      <Loader2 size={32} className="text-primary animate-spin" />
      <p className="text-[10px] font-bold text-primary uppercase tracking-[0.3em]">Accessing Permission Matrix...</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h3 className="text-[10px] font-bold text-primary uppercase tracking-[0.4em] mb-1">Access Control</h3>
          <h2 className="text-3xl font-bold text-marble uppercase">Interface Permissions</h2>
          <p className="text-sm text-marble/40 mt-2 uppercase tracking-widest flex items-center gap-2 text-[10px]">
            <Settings2 size={14} className="text-primary/40" /> Configure dynamic menu visibility per organizational role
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

      <div className="card overflow-x-auto !p-0 border-surface-bright">
        <table className="w-full text-left border-collapse min-w-[1000px]">
          <thead>
            <tr className="border-b border-surface-bright bg-black/20">
              <th className="p-6 text-[10px] font-bold text-marble/40 uppercase tracking-[0.2em] w-64">Menu Module</th>
              {roles.map(role => (
                <th key={role} className="p-6 text-[10px] font-bold text-primary uppercase tracking-[0.2em] text-center border-l border-surface-bright/30">
                  {role}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {menuItems.map((item, idx) => (
              <tr key={item.key} className={`border-b border-surface-bright/30 hover:bg-white/[0.02] transition-colors ${idx % 2 === 0 ? 'bg-transparent' : 'bg-surface/10'}`}>
                <td className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 bg-surface-bright/50 rounded-industrial flex items-center justify-center text-marble/40 group-hover:text-primary transition-colors">
                      <item.icon size={16} />
                    </div>
                    <span className="text-xs font-bold text-marble uppercase tracking-widest">{item.label}</span>
                  </div>
                </td>
                {roles.map(role => {
                  const visible = isVisible(role, item.key);
                  return (
                    <td key={role} className="p-6 text-center border-l border-surface-bright/30">
                      <button
                        onClick={() => toggleVisibility(role, item.key)}
                        className={`group relative inline-flex items-center justify-center w-12 h-6 rounded-full transition-all duration-300 ${
                          visible ? 'bg-success/20 border border-success/30' : 'bg-error/10 border border-error/20'
                        }`}
                      >
                        <motion.div 
                          animate={{ x: visible ? 10 : -10 }}
                          className={`w-4 h-4 rounded-full flex items-center justify-center transition-colors ${
                            visible ? 'bg-success text-white' : 'bg-error text-white'
                          }`}
                        >
                          {visible ? <Eye size={10} /> : <EyeOff size={10} />}
                        </motion.div>
                        <span className={`absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-surface border border-surface-bright rounded text-[8px] font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap ${visible ? 'text-success' : 'text-error'}`}>
                          {visible ? 'VISIBLE' : 'HIDDEN'}
                        </span>
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card bg-primary/5 border-primary/20 p-8 flex items-center gap-6">
        <div className="w-12 h-12 bg-primary rounded-industrial flex items-center justify-center text-surface shrink-0">
          <Shield size={24} />
        </div>
        <div>
          <h4 className="text-lg font-bold text-marble uppercase tracking-tight">Security Protocol Override</h4>
          <p className="text-xs text-marble/40 uppercase tracking-widest leading-relaxed mt-1">
            Note: Visibility settings only control the UI navigation. Backend access remains protected by core role-based authentication (RBAC). 
            Restart the application after major permission changes to synchronize the client state.
          </p>
        </div>
      </div>
    </div>
  );
};

export default MenuManagement;
