import React, { useEffect, useState } from 'react';
import { 
  ChevronRight, Settings, Zap, Hammer, Activity, 
  Plus, X, Loader2, CheckCircle2, TrendingUp,
  Building, Layout, Trash2, Calendar, AlertTriangle, Eye
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import api from '../services/api';

const Projects = () => {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newProject, setNewProject] = useState({ title: '', clientId: '', budget: '', status: 'ENQUIRY', dueDate: '' });
  const [clients, setClients] = useState<any[]>([]);
  const [statuses, setStatuses] = useState<string[]>(['ENQUIRY', 'PROCESSING', 'INSTALLING', 'COMPLETED', 'CANCELLED']);
  const [selectedProject, setSelectedProject] = useState<any>(null);

  useEffect(() => {
    fetchData();
    fetchStatuses();
  }, []);

  const fetchStatuses = async () => {
    try {
      const response = await api.get('/system/PROJECT_STATUSES');
      if (Array.isArray(response.data)) {
        setStatuses(response.data);
        if (!response.data.includes(newProject.status)) {
           setNewProject(prev => ({ ...prev, status: response.data[0] || 'ENQUIRY' }));
        }
      }
    } catch (error) {
      console.error('Failed to fetch project statuses:', error);
    }
  };

  const fetchData = async () => {
    try {
      const [prjRes, cltRes] = await Promise.all([
        api.get('/projects'),
        api.get('/clients')
      ]);
      setProjects(prjRes.data);
      setClients(cltRes.data);
    } catch (error) {
      console.error('Failed to fetch project data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.post('/projects', {
        ...newProject,
        budget: Number(newProject.budget)
      });
      setIsModalOpen(false);
      setNewProject({ title: '', clientId: '', budget: '', status: 'PROCESSING', dueDate: '' });
      fetchData();
    } catch (error) {
      console.error('Failed to create project:', error);
    } finally {
      setCreating(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      await api.put(`/projects/${id}`, { status });
      fetchData();
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'PROCESSING': return 'text-primary border-primary/20 bg-primary/5';
      case 'INSTALLING': return 'text-success border-success/20 bg-success/5';
      case 'ENQUIRY': return 'text-marble border-marble/20 bg-marble/5';
      case 'COMPLETED': return 'text-success bg-success/20 border-success/40';
      default: return 'text-marble border-marble/20 bg-marble/5';
    }
  };

  const getSLAColor = (sla: string) => {
    switch (sla) {
      case 'BREACH': return 'text-error border-error/20 bg-error/10';
      case 'AT RISK': return 'text-warning border-warning/20 bg-warning/10';
      case 'FULFILLED': return 'text-success border-success/20 bg-success/10';
      default: return 'text-primary border-primary/20 bg-primary/10';
    }
  };

  const slaIndex = projects.length > 0 
    ? Math.round((projects.filter(p => p.slaStatus !== 'BREACH').length / projects.length) * 100) 
    : 100;

  if (loading) return (
    <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        className="w-12 h-12 border-2 border-primary/20 border-t-primary rounded-full"
      />
      <p className="text-xs font-bold text-primary uppercase tracking-[0.3em] animate-pulse">Scanning Operations Entry...</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h3 className="text-[10px] font-bold text-primary uppercase tracking-[0.4em] mb-1">Industrial Operations</h3>
          <h2 className="text-3xl font-bold text-marble">Project Portfolio</h2>
          <p className="text-sm text-marble/50 mt-2 uppercase tracking-widest flex items-center gap-2 text-[10px]">
            Tracking {projects.length} Active High-Scale Architectural Contracts
          </p>
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <div className="card hidden lg:flex !py-2 !px-4 items-center gap-4 bg-surface-bright/20">
            <div className="text-right border-r border-surface-bright pr-4">
              <p className="text-[8px] font-bold opacity-40 uppercase">SLA INDEX</p>
              <p className={`text-sm font-bold ${slaIndex > 90 ? 'text-success' : 'text-warning'}`}>{slaIndex}%</p>
            </div>
            <div className="text-right">
              <p className="text-[8px] font-bold opacity-40 uppercase">VELOCITY</p>
              <p className="text-sm font-bold text-primary uppercase">Nominal</p>
            </div>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="btn-primary flex items-center gap-2 flex-1 md:flex-none justify-center"
          >
            <Plus size={18} /> INITIATE CONTRACT
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {projects.map((prj, index) => (
          <motion.div
            key={prj.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="group card !p-0 overflow-hidden hover:border-primary/40 transition-all relative bg-surface-container/30 backdrop-blur-sm"
          >
            <Link to={`/projects/${prj.id}`} className="block">
              <div className="p-6 lg:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                {/* ID & Title */}
                <div className="flex gap-6 items-start">
                  <div className="w-12 h-12 bg-surface-bright flex flex-col items-center justify-center rounded-industrial border border-surface-bright group-hover:border-primary/20 transition-all">
                    <span className="text-[8px] font-bold opacity-40 uppercase">ID</span>
                    <span className="text-[10px] font-bold text-primary">{prj.id.slice(-4).toUpperCase()}</span>
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-marble group-hover:text-primary transition-colors uppercase tracking-tight">{prj.title}</h4>
                    <div className="flex items-center gap-3 mt-1">
                      <p className="text-[10px] text-marble/40 uppercase tracking-widest">{prj.client?.businessName || 'GENERIC CLIENT'}</p>
                      <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full border ${getSLAColor(prj.slaStatus)}`}>
                        SLA: {prj.slaStatus}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Progress System */}
                <div className="flex-1 max-w-sm">
                  <div className="flex justify-between items-center mb-2 text-marble">
                    <span className="text-[10px] font-bold opacity-40 uppercase tracking-widest flex items-center gap-2">
                      <Activity size={12} className="text-primary" /> Processing Pipeline
                    </span>
                    <span className="text-[10px] font-bold text-primary">
                      {prj.status === 'COMPLETED' ? '100' : prj.status === 'INSTALLING' ? '85' : prj.status === 'PROCESSING' ? '45' : prj.status === 'QUOTED' ? '25' : '10'}%
                    </span>
                  </div>
                  <div className="h-1 bg-surface-bright rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${prj.status === 'COMPLETED' ? '100' : prj.status === 'INSTALLING' ? '85' : prj.status === 'PROCESSING' ? '45' : prj.status === 'QUOTED' ? '25' : '10'}%` }}
                      transition={{ duration: 1, delay: 0.5 }}
                      className={`h-full ${prj.status === 'COMPLETED' ? 'bg-success' : 'bg-primary'}`}
                    />
                  </div>
                </div>

                {/* SLA & Status */}
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 items-center">
                  <div className="hidden lg:block">
                    <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest mb-1 text-marble">Contract Deadline</p>
                    <div className="flex items-center gap-2">
                      <Calendar size={12} className="text-primary/60" />
                      <p className="text-[10px] font-bold text-marble">{prj.slaDeadline}</p>
                    </div>
                  </div>
                  <div onClick={e => e.stopPropagation()}>
                    <select 
                      value={prj.status}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        e.stopPropagation();
                        updateStatus(prj.id, e.target.value);
                      }}
                      className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-industrial border focus:outline-none transition-all cursor-pointer w-full lg:w-auto ${getStatusStyle(prj.status)}`}
                    >
                      {statuses.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col items-end">
                    <p className="text-[8px] font-bold opacity-40 uppercase mb-1 text-marble">Log Entry</p>
                    <p className="text-[10px] font-mono text-marble/30">{new Date(prj.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                    <button 
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setSelectedProject(prj);
                      }}
                      className="p-2 bg-surface-bright/20 hover:bg-primary/10 text-marble/40 hover:text-primary transition-colors rounded-industrial border border-surface-bright hover:border-primary/20"
                      title="View Details"
                    >
                      <Eye size={18} />
                    </button>
                  </div>
                </div>

                {/* Action */}
                <div className="hidden lg:block lg:pl-8 lg:border-l border-surface-bright group-hover:translate-x-2 transition-transform">
                  <ChevronRight className="text-primary" size={24} />
                </div>
              </div>
            </Link>
            
            {/* SLA Breach Indicator */}
            {prj.slaStatus === 'BREACH' && (
              <div className="absolute top-0 right-0 p-2">
                <AlertTriangle className="text-error animate-pulse" size={16} />
              </div>
            )}

            {/* Hover Decorative Line */}
            <div className={`absolute bottom-0 left-0 h-0.5 ${prj.status === 'COMPLETED' ? 'bg-success' : 'bg-primary'} w-0 group-hover:w-full transition-all duration-500`} />
          </motion.div>
        ))}
      </div>

      {/* New Project Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center px-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-surface/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-xl card bg-surface-container relative z-10 p-12 border-primary/20"
            >
              <button 
                onClick={() => setIsModalOpen(false)}
                className="absolute top-8 right-8 text-marble/20 hover:text-marble transition-colors"
              >
                <X size={24} />
              </button>

              <div className="space-y-8">
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold text-marble uppercase">Initiate Contract</h3>
                  <p className="text-[10px] text-primary font-bold uppercase tracking-[0.3em]">Contract Deployment Entry</p>
                </div>

                <form onSubmit={handleCreate} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Project Title</label>
                    <input 
                      type="text" 
                      required
                      value={newProject.title}
                      onChange={e => setNewProject({...newProject, title: e.target.value})}
                      placeholder="ENTER ARCHITECTURAL TITLE"
                      className="w-full bg-surface border border-surface-bright py-4 px-6 rounded-industrial text-sm text-marble focus:border-primary outline-none uppercase placeholder:text-marble/10"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Target Client</label>
                      <select 
                        required
                        value={newProject.clientId}
                        onChange={e => setNewProject({...newProject, clientId: e.target.value})}
                        className="w-full bg-surface border border-surface-bright py-4 px-6 rounded-industrial text-sm text-marble focus:border-primary outline-none uppercase appearance-none"
                      >
                        <option value="">SELECT COUNTERPARTY</option>
                        {clients.map(c => (
                          <option key={c.id} value={c.id}>{c.businessName || c.contactName}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Target Deadline</label>
                      <input 
                        type="date" 
                        required
                        value={newProject.dueDate}
                        onChange={e => setNewProject({...newProject, dueDate: e.target.value})}
                        className="w-full bg-surface border border-surface-bright py-4 px-6 rounded-industrial text-sm text-marble focus:border-primary outline-none uppercase appearance-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Contract Status</label>
                    <select 
                      value={newProject.status}
                      onChange={e => setNewProject({...newProject, status: e.target.value})}
                      className="w-full bg-surface border border-surface-bright py-4 px-6 rounded-industrial text-sm text-marble focus:border-primary outline-none uppercase appearance-none"
                    >
                      {statuses.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Contract Budget (₹)</label>
                    <input 
                      type="number" 
                      required
                      value={newProject.budget}
                      onChange={e => setNewProject({...newProject, budget: e.target.value})}
                      placeholder="VALUE IN INR"
                      className="w-full bg-surface border border-surface-bright py-4 px-6 rounded-industrial text-sm text-marble focus:border-primary outline-none uppercase placeholder:text-marble/10"
                    />
                  </div>

                  <button 
                    type="submit" 
                    disabled={creating}
                    className="btn-primary w-full py-5 flex items-center justify-center gap-3 group overflow-hidden relative"
                  >
                    {creating ? <Loader2 size={20} className="animate-spin" /> : <TrendingUp size={20} />}
                    <span className="text-sm font-bold tracking-[0.2em]">{creating ? 'PROVISIONING...' : 'COMMIT CONTRACT'}</span>
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-white/10 to-primary/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
  
      {/* Detail View Modal */}
      <AnimatePresence>
        {selectedProject && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center px-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProject(null)}
              className="absolute inset-0 bg-surface/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-2xl card bg-surface-container relative z-10 p-0 overflow-hidden border-primary/20"
            >
              <div className="h-32 bg-gradient-to-r from-primary/20 to-transparent p-8 flex items-end">
                <div>
                  <p className="text-[10px] font-bold text-primary uppercase tracking-[0.4em] mb-1">Contract Intelligence</p>
                  <h3 className="text-2xl font-bold text-marble uppercase">{selectedProject.title}</h3>
                </div>
                <button 
                  onClick={() => setSelectedProject(null)}
                  className="absolute top-8 right-8 text-marble/20 hover:text-marble transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-8 space-y-8">
                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Client Organization</p>
                      <p className="text-sm font-bold text-marble">{selectedProject.client?.businessName || 'GENERIC'}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Contact Representative</p>
                      <p className="text-sm font-bold text-marble">{selectedProject.client?.contactName || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-1 text-right">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Financial Commitment</p>
                      <p className="text-lg font-bold text-primary">₹{Number(selectedProject.budget).toLocaleString()}</p>
                    </div>
                    <div className="space-y-1 text-right">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Target Delivery</p>
                      <p className="text-sm font-bold text-marble">{selectedProject.slaDeadline}</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-industrial bg-surface border border-surface-bright flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-3 h-3 rounded-full animate-pulse ${selectedProject.status === 'COMPLETED' ? 'bg-success' : 'bg-primary'}`} />
                    <span className="text-xs font-bold text-marble uppercase tracking-widest">{selectedProject.status} Phase Active</span>
                  </div>
                  <span className="text-[10px] font-mono text-marble/20">SYNC_ID: {selectedProject.id}</span>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 rounded-industrial border border-surface-bright text-center space-y-1">
                    <p className="text-[8px] font-bold opacity-40 uppercase">SLA Status</p>
                    <p className={`text-xs font-bold uppercase ${getSLAColor(selectedProject.slaStatus)}`}>{selectedProject.slaStatus}</p>
                  </div>
                  <div className="p-4 rounded-industrial border border-surface-bright text-center space-y-1">
                    <p className="text-[8px] font-bold opacity-40 uppercase">Sync State</p>
                    <p className="text-xs font-bold text-primary uppercase">{selectedProject.syncState}</p>
                  </div>
                  <div className="p-4 rounded-industrial border border-surface-bright text-center space-y-1">
                    <p className="text-[8px] font-bold opacity-40 uppercase">Secure Comms</p>
                    <p className="text-xs font-bold text-success uppercase">{selectedProject.secureCommsEnabled ? 'Active' : 'Disabled'}</p>
                  </div>
                </div>

                <div className="pt-4 flex gap-4">
                  <Link 
                    to={`/projects/${selectedProject.id}`}
                    className="btn-primary flex-1 py-4 flex items-center justify-center gap-2"
                  >
                    GO TO FULL PROJECT CENTER <ChevronRight size={18} />
                  </Link>
                  <button 
                    onClick={() => setSelectedProject(null)}
                    className="btn-secondary px-8 py-4"
                  >
                    CLOSE
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Industrial Footer Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12">
        <div className="card border-primary/10 bg-primary/5 flex items-center gap-4">
          <div className="w-10 h-10 bg-primary/10 text-primary rounded-industrial flex items-center justify-center">
            <Zap size={20} />
          </div>
          <div>
            <p className="text-xs font-bold text-marble uppercase">Real-Time Sync</p>
            <p className="text-[10px] text-marble/40">Latent operations active across {projects.length} Items.</p>
          </div>
        </div>
        <div className="card border-surface-bright flex items-center gap-4">
          <div className="w-10 h-10 bg-surface-bright text-marble rounded-industrial flex items-center justify-center">
            <Settings size={20} />
          </div>
          <div>
            <p className="text-xs font-bold text-marble uppercase">System Tolerance</p>
            <p className="text-[10px] text-marble/40">±0.005mm deviation monitoring enabled.</p>
          </div>
        </div>
        <div className="card border-surface-bright flex items-center gap-4">
          <div className="w-10 h-10 bg-surface-bright text-marble rounded-industrial flex items-center justify-center">
            <Hammer size={20} />
          </div>
          <div>
            <p className="text-xs font-bold text-marble uppercase">SLA Monitoring</p>
            <p className="text-[10px] text-marble/40">{projects.filter(p => p.slaStatus === 'BREACH').length} Contracts currently in breach.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Projects;
