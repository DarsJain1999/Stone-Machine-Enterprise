import React, { useEffect, useState } from 'react';
import { 
  Users as UsersIcon, Shield, Mail, Calendar, 
  Search, Filter, Plus, MoreVertical, 
  CheckCircle2, XCircle, Edit2, Trash2,
  Loader2, X, AlertCircle, Eye
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

const Users = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [selectedUser, setSelectedUser] = useState<any>(null);

  const roles = ['ADMIN', 'MANAGER', 'FINANCE', 'OPERATIONS', 'CUSTOMER'];

  useEffect(() => {
    fetchUsers();
  }, [activeFilter, roleFilter]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      let url = '/users?';
      if (activeFilter !== 'ALL') url += `active=${activeFilter === 'ACTIVE'}&`;
      if (roleFilter !== 'ALL') url += `role=${roleFilter}&`;
      if (searchTerm) url += `search=${searchTerm}`;
      
      const response = await api.get(url);
      setUsers(response.data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRole = async (userId: string, newRole: string) => {
    try {
      await api.put(`/users/${userId}`, { role: newRole });
      setMessage({ text: 'Role updated successfully', type: 'success' });
      fetchUsers();
    } catch (error) {
      setMessage({ text: 'Failed to update role', type: 'error' });
    }
  };

  const toggleUserStatus = async (user: any) => {
    try {
      await api.put(`/users/${user.id}`, { active: !user.active });
      setMessage({ text: `User ${user.active ? 'deactivated' : 'activated'}`, type: 'success' });
      fetchUsers();
    } catch (error) {
      setMessage({ text: 'Status update failed', type: 'error' });
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.delete(`/users/${id}`);
      setMessage({ text: 'User removed from system', type: 'success' });
      fetchUsers();
    } catch (error) {
      setMessage({ text: 'Deletion failed', type: 'error' });
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData(e.target as HTMLFormElement);
    const data = Object.fromEntries((formData as any).entries());

    try {
      await api.post('/users', data);
      setMessage({ text: 'New personnel onboarded successfully', type: 'success' });
      setIsModalOpen(false);
      fetchUsers();
    } catch (error) {
      setMessage({ text: 'Failed to create user account', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-surface border border-surface-bright rounded-industrial shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-surface-bright flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-marble uppercase">Add Team Member</h3>
                  <p className="text-[10px] text-marble/40 uppercase tracking-widest mt-1">Create new user profile</p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="text-marble/40 hover:text-marble">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleAddUser} className="p-6 space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest mb-2 block">Full Name</label>
                    <input 
                      name="name"
                      required
                      type="text" 
                      placeholder="e.g. John Smith"
                      className="w-full bg-surface-container border border-surface-bright p-3 rounded-industrial text-[10px] text-marble outline-none focus:border-primary transition-all uppercase tracking-widest"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest mb-2 block">Email Address</label>
                    <input 
                      name="email"
                      required
                      type="email" 
                      placeholder="john@equinox.com"
                      className="w-full bg-surface-container border border-surface-bright p-3 rounded-industrial text-[10px] text-marble outline-none focus:border-primary transition-all uppercase tracking-widest"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest mb-2 block">System Password</label>
                    <input 
                      name="password"
                      required
                      type="password" 
                      placeholder="••••••••"
                      className="w-full bg-surface-container border border-surface-bright p-3 rounded-industrial text-[10px] text-marble outline-none focus:border-primary transition-all uppercase tracking-widest"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest mb-2 block">System Role</label>
                    <select 
                      name="role"
                      required
                      className="w-full bg-surface-container border border-surface-bright p-3 rounded-industrial text-[10px] text-marble outline-none focus:border-primary transition-all uppercase tracking-widest"
                    >
                      {roles.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                </div>

                <div className="pt-4 flex gap-4">
                  <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-3 border border-surface-bright text-[10px] font-bold text-marble/40 uppercase tracking-widest rounded-industrial hover:bg-surface-bright transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={submitting}
                    className="flex-1 py-3 bg-primary text-surface text-[10px] font-bold uppercase tracking-widest rounded-industrial hover:opacity-90 transition-all flex items-center justify-center gap-2"
                  >
                    {submitting ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                    Create Account
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h3 className="text-[10px] font-bold text-primary uppercase tracking-[0.4em] mb-1">Access Control</h3>
          <h2 className="text-3xl font-bold text-marble uppercase">Account Management</h2>
          <p className="text-sm text-marble/50 mt-2 uppercase tracking-widest flex items-center gap-2 text-[10px]">
            Managing {users.length} Team Members & Access Levels
          </p>
        </div>

        <div className="flex gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-marble/30" size={14} />
            <input 
              type="text" 
              placeholder="Search Users..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-surface border border-surface-bright py-2 pl-10 pr-4 rounded-industrial text-[10px] text-marble w-64 focus:border-primary outline-none uppercase tracking-widest"
            />
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="btn-primary flex items-center gap-2 !py-2"
          >
            <Plus size={16} /> Add Member
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap items-center gap-6 p-6 card bg-surface-container/30 border-surface-bright/20">
        <div className="flex items-center gap-3">
          <Filter size={14} className="text-primary" />
          <span className="text-[10px] font-bold text-marble/40 uppercase tracking-widest">Filters:</span>
        </div>
        
        <div className="flex bg-surface rounded-industrial p-1 border border-surface-bright">
          {['ALL', 'ACTIVE', 'INACTIVE'].map(f => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-4 py-1.5 rounded-industrial text-[8px] font-bold uppercase tracking-widest transition-all ${
                activeFilter === f ? 'bg-primary text-surface' : 'text-marble/40 hover:text-marble'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="h-4 w-px bg-surface-bright" />

        <div className="flex items-center gap-2">
          <Shield size={14} className="text-marble/40" />
          <select 
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="bg-transparent text-[10px] font-bold text-marble uppercase tracking-widest outline-none cursor-pointer hover:text-primary transition-colors"
          >
            <option value="ALL">ALL ROLES</option>
            {roles.map(r => <option key={r} value={r} className="bg-surface-container">{r}</option>)}
          </select>
        </div>

        <AnimatePresence>
          {message.text && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className={`ml-auto flex items-center gap-2 px-4 py-1.5 rounded-industrial text-[8px] font-bold border ${
                message.type === 'success' ? 'bg-success/10 text-success border-success/20' : 'bg-error/10 text-error border-error/20'
              }`}
            >
              {message.type === 'success' ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
              {message.text.toUpperCase()}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Users Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card h-48 animate-pulse bg-surface-bright/10 border-surface-bright/20" />
          ))
        ) : filteredUsers.map((user, i) => (
          <motion.div
            key={user.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="group card !p-0 overflow-hidden border-surface-bright/40 hover:border-primary/40 transition-all relative"
          >
            <div className="p-6 space-y-6">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-industrial bg-surface-bright border border-primary/20 flex items-center justify-center overflow-hidden shrink-0">
                    {user.profileImage ? (
                      <img src={user.profileImage} className="w-full h-full object-cover" />
                    ) : (
                      <UsersIcon size={24} className="text-primary/40" />
                    )}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-marble group-hover:text-primary transition-colors truncate max-w-[150px] uppercase">
                      {user.name}
                    </h4>
                    <p className="text-[10px] text-marble/40 flex items-center gap-1 mt-1 truncate max-w-[150px]">
                      <Mail size={10} /> {user.email}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className={`px-2 py-1 rounded-industrial text-[8px] font-bold uppercase tracking-widest ${
                    user.active ? 'bg-success/10 text-success border border-success/20' : 'bg-error/10 text-error border border-error/20'
                  }`}>
                    {user.active ? 'ACTIVE' : 'LOCKED'}
                  </div>
                  <button 
                    onClick={() => setSelectedUser(user)}
                    className="p-2 bg-surface-bright/20 hover:bg-primary/10 text-marble/40 hover:text-primary transition-colors rounded-industrial border border-surface-bright hover:border-primary/20"
                    title="Detailed Profile"
                  >
                    <Eye size={14} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-surface-bright/50">
                <div className="space-y-1">
                  <p className="text-[8px] font-bold text-marble/30 uppercase tracking-widest">Assigned Role</p>
                  <div className="flex items-center gap-2">
                    <Shield size={12} className="text-primary" />
                    <select 
                      value={user.role}
                      onChange={(e) => handleUpdateRole(user.id, e.target.value)}
                      className="bg-transparent text-[10px] font-bold text-marble uppercase outline-none cursor-pointer hover:text-primary transition-colors"
                    >
                      {roles.map(r => <option key={r} value={r} className="bg-surface-container">{r}</option>)}
                    </select>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-[8px] font-bold text-marble/30 uppercase tracking-widest">Onboarded</p>
                  <p className="text-[10px] font-bold text-marble flex items-center gap-2">
                    <Calendar size={12} className="text-marble/30" />
                    {new Date(user.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex border-t border-surface-bright">
              <button 
                onClick={() => toggleUserStatus(user)}
                className={`flex-1 py-3 flex items-center justify-center gap-2 text-[8px] font-bold uppercase tracking-widest border-r border-surface-bright hover:bg-surface-bright transition-all ${
                  user.active ? 'text-error' : 'text-success'
                }`}
              >
                {user.active ? <XCircle size={14} /> : <CheckCircle2 size={14} />}
                {user.active ? 'Deactivate' : 'Activate'}
              </button>
              <button 
                onClick={() => handleDelete(user.id)}
                className="flex-1 py-3 flex items-center justify-center gap-2 text-[8px] font-bold uppercase tracking-widest text-marble/40 hover:text-error hover:bg-error/5 transition-all"
              >
                <Trash2 size={14} />
                Remove Account
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {!loading && filteredUsers.length === 0 && (
        <div className="card py-24 flex flex-col items-center justify-center gap-4 text-center">
          <UsersIcon size={48} className="text-marble/10" />
          <div>
            <h4 className="text-lg font-bold text-marble uppercase">No Personnel Found</h4>
            <p className="text-xs text-marble/40 uppercase tracking-widest mt-1">Refine your search query or filters</p>
          </div>
        </div>
      )}

      {/* User Detail Modal */}
      <AnimatePresence>
        {selectedUser && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center px-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedUser(null)}
              className="absolute inset-0 bg-surface/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-xl card bg-surface-container relative z-10 p-0 overflow-hidden border-primary/20"
            >
              <div className="h-32 bg-gradient-to-r from-surface-bright to-transparent p-8 flex items-center gap-6">
                <div className="w-20 h-20 rounded-industrial bg-surface border-2 border-primary/20 flex items-center justify-center overflow-hidden shrink-0">
                  {selectedUser.profileImage ? (
                    <img src={selectedUser.profileImage} className="w-full h-full object-cover" />
                  ) : (
                    <UsersIcon size={40} className="text-primary/40" />
                  )}
                </div>
                <div>
                  <p className="text-[10px] font-bold text-primary uppercase tracking-[0.4em] mb-1">Personnel Intelligence</p>
                  <h3 className="text-2xl font-bold text-marble uppercase">{selectedUser.name}</h3>
                  <p className="text-xs text-marble/40 mt-1">{selectedUser.email}</p>
                </div>
                <button 
                  onClick={() => setSelectedUser(null)}
                  className="absolute top-8 right-8 text-marble/20 hover:text-marble transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-8 space-y-8">
                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Internal ID</p>
                      <p className="text-sm font-bold text-marble font-mono">SYS-U-{selectedUser.id.substring(0, 8).toUpperCase()}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Access Authorization</p>
                      <p className="text-sm font-bold text-primary">{selectedUser.role}</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-1 text-right">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">System Status</p>
                      <p className={`text-sm font-bold ${selectedUser.active ? 'text-success' : 'text-error'}`}>
                        {selectedUser.active ? 'OPERATIONAL / ACTIVE' : 'LOCKED / DEACTIVATED'}
                      </p>
                    </div>
                    <div className="space-y-1 text-right">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Registration Date</p>
                      <p className="text-sm font-bold text-marble">{new Date(selectedUser.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-industrial bg-surface border border-surface-bright flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Shield size={16} className="text-primary" />
                    <span className="text-[10px] font-bold text-marble/40 uppercase tracking-widest">Security Clearance Level: {selectedUser.role}</span>
                  </div>
                  <div className={`w-2 h-2 rounded-full ${selectedUser.active ? 'bg-success animate-pulse' : 'bg-error'}`} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => {
                      toggleUserStatus(selectedUser);
                      setSelectedUser(null);
                    }}
                    className={`p-4 rounded-industrial border border-surface-bright flex items-center justify-center gap-3 transition-all ${
                      selectedUser.active ? 'hover:bg-error/5 hover:border-error/40 text-error/60' : 'hover:bg-success/5 hover:border-success/40 text-success/60'
                    }`}
                  >
                    {selectedUser.active ? <XCircle size={16} /> : <CheckCircle2 size={16} />}
                    <span className="text-[10px] font-bold uppercase tracking-widest">
                      {selectedUser.active ? 'Suspend Access' : 'Restore Access'}
                    </span>
                  </button>
                  <button 
                    onClick={() => {
                      handleDelete(selectedUser.id);
                      setSelectedUser(null);
                    }}
                    className="p-4 rounded-industrial border border-surface-bright flex items-center justify-center gap-3 text-marble/40 hover:bg-error/5 hover:border-error/40 hover:text-error transition-all"
                  >
                    <Trash2 size={16} />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Purge Account</span>
                  </button>
                </div>

                <button 
                  onClick={() => setSelectedUser(null)}
                  className="w-full btn-secondary py-4"
                >
                  CLOSE DOSSIER
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};


export default Users;
