import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, Filter, Clock, CheckCircle2, 
  MessageSquare, FileText, AlertCircle, ChevronRight,
  Calendar, User, Tag, Loader2, Paperclip, Send,
  LayoutGrid, List as ListIcon, Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const ProjectRequirements = () => {
  const navigate = useNavigate();
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [requirements, setRequirements] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // New Requirement Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'MEDIUM',
    deadline: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [reqRes, statsRes] = await Promise.all([
        api.get('/requirements'),
        api.get('/requirements/stats')
      ]);
      setRequirements(reqRes.data);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Failed to fetch requirements');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/requirements', formData);
      setIsModalOpen(false);
      setFormData({ title: '', description: '', priority: 'MEDIUM', deadline: '' });
      fetchData();
    } catch (error) {
      alert('Failed to submit requirement');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SUBMITTED': return 'text-primary border-primary/20 bg-primary/5';
      case 'REVIEW': return 'text-warning border-warning/20 bg-warning/5';
      case 'IN_PROGRESS': return 'text-secondary border-secondary/20 bg-secondary/5';
      case 'COMPLETED': return 'text-success border-success/20 bg-success/5';
      default: return 'text-marble/40 border-surface-bright bg-surface-bright/10';
    }
  };

  const filteredRequirements = requirements.filter(r => 
    r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading && requirements.length === 0) return (
    <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
      <Loader2 size={32} className="text-primary animate-spin" />
      <p className="text-xs font-bold text-primary uppercase tracking-[0.3em]">Establishing Secure Connection...</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-12">
      {/* Header & Stats */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
        <div>
          <h3 className="text-[10px] font-bold text-primary uppercase tracking-[0.4em] mb-1">Service Management</h3>
          <h2 className="text-3xl font-bold text-marble">Project Requirements</h2>
          <p className="text-sm text-marble/50 mt-2 uppercase tracking-widest flex items-center gap-2 text-[10px]">
            Real-Time Tracking & Requirement Engineering
          </p>
        </div>

        <div className="flex gap-4">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={18} /> SUBMIT REQUIREMENT
          </button>
        </div>
      </div>

      {/* Analytics Snapshot */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Requests', value: stats?.total || 0, icon: FileText, color: 'text-marble' },
          { label: 'Pending Review', value: stats?.pending || 0, icon: Clock, color: 'text-warning' },
          { label: 'In Execution', value: stats?.active || 0, icon: Zap, color: 'text-secondary' },
          { label: 'SLA Completed', value: stats?.completed || 0, icon: CheckCircle2, color: 'text-success' },
        ].map((stat, i) => (
          <div key={i} className="card p-6 flex items-center justify-between group hover:border-primary/30 transition-all">
            <div>
              <p className="text-[10px] font-bold text-marble/40 uppercase tracking-widest mb-1">{stat.label}</p>
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            </div>
            <stat.icon size={24} className={`${stat.color} opacity-20 group-hover:opacity-100 transition-opacity`} />
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-marble/20" size={16} />
          <input 
            type="text" 
            placeholder="FILTER BY REQUIREMENT KEYWORD..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field w-full pl-12 text-[10px] tracking-widest"
          />
        </div>

        <div className="flex items-center gap-2 p-1 bg-surface-bright/20 rounded-industrial border border-surface-bright">
          <button 
            onClick={() => setView('grid')}
            className={`p-2 rounded-industrial transition-all ${view === 'grid' ? 'bg-primary text-surface shadow-lg shadow-primary/20' : 'text-marble/40 hover:text-marble'}`}
          >
            <LayoutGrid size={18} />
          </button>
          <button 
            onClick={() => setView('list')}
            className={`p-2 rounded-industrial transition-all ${view === 'list' ? 'bg-primary text-surface shadow-lg shadow-primary/20' : 'text-marble/40 hover:text-marble'}`}
          >
            <ListIcon size={18} />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <AnimatePresence mode="wait">
        {view === 'grid' ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredRequirements.map((req, i) => (
              <motion.div 
                key={req.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => navigate(`/requirements/${req.id}`)}
                className="card p-8 group cursor-pointer hover:border-primary/50 hover:shadow-2xl hover:shadow-primary/5 transition-all"
              >
                <div className="flex justify-between items-start mb-6">
                  <div className={`px-3 py-1 rounded-full border text-[8px] font-black tracking-[0.2em] uppercase ${getStatusColor(req.status)}`}>
                    {req.status}
                  </div>
                  <div className={`text-[8px] font-black tracking-[0.2em] uppercase px-2 py-1 rounded bg-white/5 ${
                    req.priority === 'URGENT' ? 'text-error' : req.priority === 'HIGH' ? 'text-warning' : 'text-marble/40'
                  }`}>
                    {req.priority}
                  </div>
                </div>

                <h4 className="text-xl font-bold text-marble mb-4 group-hover:text-primary transition-colors">{req.title}</h4>
                <p className="text-xs text-marble/40 line-clamp-3 leading-relaxed mb-8 uppercase tracking-widest font-medium">
                  {req.description}
                </p>

                <div className="flex items-center justify-between pt-6 border-t border-surface-bright">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-industrial bg-primary/10 flex items-center justify-center text-primary">
                      <User size={14} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-marble">{req.user?.name}</p>
                      <p className="text-[8px] text-marble/30 font-mono">CLIENT_SEC_ID</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-marble/40 uppercase tracking-widest mb-1">Comments</p>
                    <div className="flex items-center gap-2 text-primary font-bold">
                      <MessageSquare size={14} />
                      <span>{req._count?.comments || 0}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="card !p-0 overflow-hidden"
          >
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-bright/30 border-b border-surface-bright">
                  <th className="p-6 text-[10px] font-black text-marble/40 uppercase tracking-widest">Requirement Title</th>
                  <th className="p-6 text-[10px] font-black text-marble/40 uppercase tracking-widest">Priority</th>
                  <th className="p-6 text-[10px] font-black text-marble/40 uppercase tracking-widest">Status</th>
                  <th className="p-6 text-[10px] font-black text-marble/40 uppercase tracking-widest">Client</th>
                  <th className="p-6 text-[10px] font-black text-marble/40 uppercase tracking-widest">Timeline</th>
                  <th className="p-6"></th>
                </tr>
              </thead>
              <tbody>
                {filteredRequirements.map((req) => (
                  <tr 
                    key={req.id} 
                    onClick={() => navigate(`/requirements/${req.id}`)}
                    className="border-b border-surface-bright hover:bg-white/5 transition-colors cursor-pointer group"
                  >
                    <td className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-industrial bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-surface transition-all">
                          <FileText size={20} />
                        </div>
                        <div>
                          <h5 className="text-sm font-bold text-marble">{req.title}</h5>
                          <p className="text-[10px] text-marble/30 font-mono uppercase tracking-tighter">{req.id.split('-')[0]}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-6">
                      <span className={`text-[9px] font-bold tracking-widest px-2 py-1 rounded bg-white/5 ${
                        req.priority === 'URGENT' ? 'text-error' : req.priority === 'HIGH' ? 'text-warning' : 'text-marble/40'
                      }`}>
                        {req.priority}
                      </span>
                    </td>
                    <td className="p-6">
                      <span className={`text-[9px] font-bold tracking-widest px-3 py-1 rounded-full border ${getStatusColor(req.status)}`}>
                        {req.status}
                      </span>
                    </td>
                    <td className="p-6">
                      <div className="flex items-center gap-2">
                        <User size={12} className="text-primary" />
                        <span className="text-[10px] font-bold text-marble/60 uppercase">{req.user?.name}</span>
                      </div>
                    </td>
                    <td className="p-6">
                      <div className="flex items-center gap-2">
                        <Calendar size={12} className="text-marble/30" />
                        <span className="text-[10px] font-bold text-marble/40">{new Date(req.createdAt).toLocaleDateString()}</span>
                      </div>
                    </td>
                    <td className="p-6 text-right">
                      <ChevronRight size={18} className="text-marble/20 group-hover:text-primary transition-colors inline-block" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Submit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="absolute inset-0 bg-surface/80 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="max-w-2xl w-full bg-surface card border-surface-bright relative z-10 p-10 overflow-y-auto max-h-[90vh]"
          >
            <div className="flex justify-between items-start mb-8">
              <div>
                <h3 className="text-2xl font-bold text-marble">New Requirement</h3>
                <p className="text-[10px] text-marble/40 uppercase tracking-[0.3em] mt-1">Submit technical specifications for review</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-marble/20 hover:text-marble transition-colors">
                <AlertCircle size={24} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="label uppercase tracking-widest text-[10px]">Requirement Title</label>
                  <input 
                    required
                    className="input-field w-full" 
                    placeholder="E.G., REAR PANEL FABRICATION SPEC..."
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>
                
                <div>
                  <label className="label uppercase tracking-widest text-[10px]">Priority Level</label>
                  <select 
                    className="input-field w-full"
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                    <option value="URGENT">URGENT</option>
                  </select>
                </div>

                <div>
                  <label className="label uppercase tracking-widest text-[10px]">Target Deadline</label>
                  <input 
                    type="date"
                    className="input-field w-full"
                    value={formData.deadline}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="label uppercase tracking-widest text-[10px]">Detailed Specifications</label>
                  <textarea 
                    required
                    rows={6}
                    className="input-field w-full py-4 resize-none"
                    placeholder="PROVIDE COMPREHENSIVE TECHNICAL DETAILS, MATERIAL PREFERENCES, AND EXECUTION PARAMETERS..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>
              </div>

              <div className="pt-6 border-t border-surface-bright flex justify-end gap-4">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-8 py-4 rounded-industrial border border-surface-bright text-[10px] font-bold text-marble hover:bg-white/5 transition-all uppercase tracking-widest"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={loading}
                  className="btn-primary px-10 flex items-center gap-2"
                >
                  {loading ? <Loader2 className="animate-spin" size={18} /> : <><Send size={18} /> SUBMIT PROTOCOL</>}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default ProjectRequirements;
