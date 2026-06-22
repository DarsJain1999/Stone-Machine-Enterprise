import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, MapPin, ImageIcon, FileText, MessageSquare,
  TrendingUp, ShieldCheck, Briefcase, Clock, Building,
  CheckCircle2, ChevronRight, Activity, Gauge, Globe,
  Plus, Loader2, Calendar, AlertTriangle, Truck, Receipt,
  Zap, Package, ShieldAlert
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

const ProjectDetail = () => {
  const { id } = useParams();
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [addingMilestone, setAddingMilestone] = useState(false);
  const [newMilestone, setNewMilestone] = useState({ title: '', dueDate: '' });
  const [activeTab, setActiveTab] = useState<'timeline' | 'financial' | 'supply'>('timeline');

  const stableImages = [
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c',
    'https://images.unsplash.com/photo-1600607687940-c52af096999c',
    'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b',
    'https://images.unsplash.com/photo-1600121848594-d8644e57abab'
  ];

  const fetchData = async () => {
    try {
      const response = await api.get(`/projects/${id}`);
      setProject(response.data);
    } catch (error) {
      console.error('Failed to fetch project:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingMilestone(true);
    try {
      await api.post(`/projects/${id}/milestones`, newMilestone);
      setNewMilestone({ title: '', dueDate: '' });
      fetchData();
    } catch (error) {
      console.error('Failed to add milestone:', error);
    } finally {
      setAddingMilestone(false);
    }
  };

  const toggleMilestone = async (mId: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
      await api.patch(`/projects/milestones/${mId}`, { status: newStatus });
      fetchData();
    } catch (error) {
      console.error('Failed to update milestone:', error);
    }
  };

  const handleSyncState = async () => {
    try {
      const nextState = project.syncState === 'ACTIVE' ? 'IDLE' : 'ACTIVE';
      const response = await api.put(`/projects/${id}`, { syncState: nextState });
      setProject({ ...project, syncState: response.data.syncState });
    } catch (error) {
      console.error('Failed to sync state:', error);
    }
  };

  const toggleSecureComms = async () => {
    try {
      const response = await api.put(`/projects/${id}`, { secureCommsEnabled: !project.secureCommsEnabled });
      setProject({ ...project, secureCommsEnabled: response.data.secureCommsEnabled });
    } catch (error) {
      console.error('Failed to toggle secure comms:', error);
    }
  };

  if (loading) return (
    <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        className="w-12 h-12 border-2 border-primary/20 border-t-primary rounded-full"
      />
      <p className="text-xs font-bold text-primary uppercase tracking-[0.3em] animate-pulse">Decrypting Project...</p>
    </div>
  );

  if (!project) return (
    <div className="text-center p-20">
      <h2 className="text-2xl font-bold text-marble uppercase">Project NOT FOUND</h2>
      <Link to="/projects" className="btn-primary mt-8 inline-block">RETURN TO PORTFOLIO</Link>
    </div>
  );

  const tabs = [
    { id: 'timeline', label: 'Execution Timeline', icon: Clock },
    { id: 'financial', label: 'Financial Records', icon: Receipt },
    { id: 'supply', label: 'Supply Chain', icon: Truck },
  ];

  return (
    <div className="space-y-12 pb-12 max-w-7xl mx-auto px-4 md:px-0">
      {/* Back Nav */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Link to="/projects" className="inline-flex items-center gap-3 text-[10px] font-bold text-marble/40 hover:text-primary transition-colors uppercase tracking-[0.3em] group">
          <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> Back to Project Portfolio
        </Link>
      </motion.div>

      {/* Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className={`text-[10px] font-bold uppercase tracking-[0.4em] px-3 py-1 rounded-industrial border ${
                project.status === 'COMPLETED' ? 'text-success border-success/20 bg-success/5' : 'text-primary border-primary/20 bg-primary/5'
              }`}>
                {project.status}
              </span>
              <div className="h-px w-12 bg-surface-bright hidden md:block" />
              <span className="text-[10px] font-mono text-marble/30">ID: {project.id.toUpperCase()}</span>
              {project.slaStatus === 'BREACH' && (
                <span className="flex items-center gap-2 text-[10px] font-bold text-error bg-error/10 border border-error/20 px-3 py-1 rounded-industrial animate-pulse">
                  <AlertTriangle size={12} /> SLA BREACH
                </span>
              )}
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-marble tracking-tight uppercase leading-none">
              {project.title}
            </h1>
            <p className="text-sm text-marble/50 uppercase tracking-widest flex items-center gap-2">
              <MapPin size={14} className="text-primary" /> {project.client?.businessName || 'GLOBAL HUB'}
            </p>
          </motion.div>

          {/* Project Gallery */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-auto md:h-[500px]">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-industrial overflow-hidden relative group cursor-zoom-in border border-surface-bright shadow-2xl h-[300px] md:h-full"
            >
              <img src={project.siteVisuals || (stableImages[0] + '?auto=format&fit=crop&q=80')} alt="Hero" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent opacity-60" />
              <div className="absolute bottom-6 left-6 flex items-center gap-3">
                <ImageIcon size={18} className="text-primary" />
                <span className="text-[10px] font-bold text-marble uppercase tracking-widest">Architectural Entry Beta-1</span>
              </div>
            </motion.div>
            <div className="grid grid-rows-2 gap-4 h-[300px] md:h-full">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                className="rounded-industrial overflow-hidden border border-surface-bright shadow-xl relative group"
              >
                <img src={stableImages[1] + '?auto=format&fit=crop&q=80'} alt="Sub" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
              </motion.div>
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="rounded-industrial overflow-hidden border border-surface-bright shadow-xl relative group"
              >
                <img src={stableImages[2] + '?auto=format&fit=crop&q=80'} alt="Sub" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
              </motion.div>
            </div>
          </div>

          {/* Dynamic Intelligence Tabs */}
          <div className="space-y-8 pt-12">
            <div className="flex border-b border-surface-bright">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-8 py-4 text-[10px] font-bold uppercase tracking-widest transition-all relative ${
                    activeTab === tab.id ? 'text-primary' : 'text-marble/40 hover:text-marble/60'
                  }`}
                >
                  <tab.icon size={14} />
                  {tab.label}
                  {activeTab === tab.id && (
                    <motion.div 
                      layoutId="activeTab"
                      className="absolute bottom-0 left-0 w-full h-[2px] bg-primary"
                    />
                  )}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {activeTab === 'timeline' && (
                <motion.div 
                  key="timeline"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="flex justify-between items-center">
                    <h4 className="text-[10px] font-bold text-marble/60 uppercase tracking-widest">Execution Path</h4>
                    <button 
                      onClick={() => setAddingMilestone(!addingMilestone)}
                      className="text-[8px] font-bold text-primary hover:text-marble transition-colors uppercase tracking-widest flex items-center gap-2"
                    >
                      <Plus size={12} /> Add Objective
                    </button>
                  </div>

                  {addingMilestone && (
                    <motion.form 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      onSubmit={handleAddMilestone}
                      className="card bg-surface-container/50 border-primary/20 p-6 flex flex-col md:flex-row gap-4 items-end"
                    >
                      <div className="flex-1 space-y-2 w-full">
                        <label className="text-[8px] font-bold text-marble/40 uppercase">Objective Title</label>
                        <input 
                          type="text"
                          required
                          value={newMilestone.title}
                          onChange={e => setNewMilestone({...newMilestone, title: e.target.value})}
                          className="w-full bg-surface border border-surface-bright p-3 rounded-industrial text-xs text-marble outline-none focus:border-primary uppercase"
                        />
                      </div>
                      <div className="space-y-2 w-full md:w-auto">
                        <label className="text-[8px] font-bold text-marble/40 uppercase">Target Date</label>
                        <input 
                          type="date"
                          value={newMilestone.dueDate}
                          onChange={e => setNewMilestone({...newMilestone, dueDate: e.target.value})}
                          className="w-full bg-surface border border-surface-bright p-3 rounded-industrial text-xs text-marble outline-none focus:border-primary"
                        />
                      </div>
                      <button className="btn-primary py-3 px-6 text-[10px] w-full md:w-auto">INITIATE</button>
                    </motion.form>
                  )}

                  <div className="relative pl-8 border-l border-surface-bright space-y-8">
                    {(project.milestones || []).map((m: any, i: number) => (
                      <div key={m.id} className="relative">
                        <div className={`absolute -left-10 top-0 w-4 h-4 rounded-full border-2 transition-all ${
                          m.status === 'COMPLETED' ? 'bg-success border-success' : 'bg-surface border-surface-bright'
                        }`} />
                        <div className="card !p-6 flex items-center justify-between border-surface-bright hover:border-primary/20 transition-all bg-surface-container/20 group">
                          <div>
                            <p className={`text-sm font-bold ${m.status === 'COMPLETED' ? 'text-marble/40' : 'text-marble'} uppercase tracking-tight`}>{m.title}</p>
                            <div className="flex items-center gap-3 mt-1">
                              <span className="text-[8px] text-marble/30 flex items-center gap-1 uppercase">
                                <Calendar size={10} /> {m.dueDate ? new Date(m.dueDate).toLocaleDateString() : 'NO DEADLINE'}
                              </span>
                              <span className={`text-[8px] font-bold uppercase tracking-widest ${m.status === 'COMPLETED' ? 'text-success' : 'text-warning'}`}>
                                {m.status}
                              </span>
                            </div>
                          </div>
                          <button 
                            onClick={() => toggleMilestone(m.id, m.status)}
                            className="btn-secondary !py-2 !px-4 text-[8px]"
                          >
                            {m.status === 'COMPLETED' ? 'ROLLBACK' : 'FINALIZE'}
                          </button>
                        </div>
                      </div>
                    ))}
                    {(!project.milestones || project.milestones.length === 0) && (
                      <div className="p-12 text-center border-2 border-dashed border-surface-bright rounded-industrial">
                        <p className="text-[10px] text-marble/20 uppercase tracking-[0.4em]">No objectives logged.</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {activeTab === 'financial' && (
                <motion.div 
                  key="financial"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="card bg-primary/5 border-primary/20 p-6 space-y-2">
                      <p className="text-[8px] font-bold text-primary uppercase tracking-widest">Total Contract Value</p>
                      <p className="text-xl font-bold text-marble tracking-tighter">₹{(project.budget || 0).toLocaleString()}</p>
                    </div>
                    <div className="card bg-success/5 border-success/20 p-6 space-y-2">
                      <p className="text-[8px] font-bold text-success uppercase tracking-widest">Invoiced Assets</p>
                      <p className="text-xl font-bold text-marble tracking-tighter">
                        ₹{(project.invoices?.reduce((sum: number, inv: any) => sum + Number(inv.amount), 0) || 0).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {(project.invoices || []).map((inv: any) => (
                      <div key={inv.id} className="card p-5 border-surface-bright bg-surface/30 flex justify-between items-center group">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-industrial bg-surface-bright flex items-center justify-center text-marble/40">
                            <Receipt size={18} />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-marble uppercase">INV-{inv.id.slice(0, 8).toUpperCase()}</p>
                            <p className="text-[8px] text-marble/40 uppercase mt-0.5">{new Date(inv.createdAt).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-bold text-marble">₹{Number(inv.amount).toLocaleString()}</p>
                          <span className={`text-[8px] font-bold uppercase tracking-widest ${inv.status === 'PAID' ? 'text-success' : 'text-warning'}`}>
                            {inv.status}
                          </span>
                        </div>
                      </div>
                    ))}
                    {(!project.invoices || project.invoices.length === 0) && (
                      <div className="p-12 text-center border-2 border-dashed border-surface-bright rounded-industrial">
                        <p className="text-[10px] text-marble/20 uppercase tracking-[0.4em]">No financial records found.</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {activeTab === 'supply' && (
                <motion.div 
                  key="supply"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="card bg-surface-bright/20 p-6 space-y-2">
                      <p className="text-[8px] font-bold text-primary uppercase tracking-widest">Materials In-Transit</p>
                      <p className="text-xl font-bold text-marble tracking-tighter">
                        {project.procurements?.filter((p: any) => p.status === 'TRANSIT').length || 0} Items
                      </p>
                    </div>
                    <div className="card bg-surface-bright/20 p-6 space-y-2">
                      <p className="text-[8px] font-bold text-primary uppercase tracking-widest">Fulfilled Acquisitions</p>
                      <p className="text-xl font-bold text-marble tracking-tighter">
                        {project.procurements?.filter((p: any) => p.status === 'DELIVERED').length || 0} Items
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {(project.procurements || []).map((proc: any) => (
                      <div key={proc.id} className="card p-5 border-surface-bright bg-surface/30 flex justify-between items-center">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-industrial bg-surface-bright flex items-center justify-center text-primary">
                            <Package size={18} />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-marble uppercase">{proc.materialName}</p>
                            <p className="text-[8px] text-marble/40 uppercase mt-0.5">Quantity: {proc.quantity}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-bold text-marble">₹{Number(proc.totalCost).toLocaleString()}</p>
                          <span className={`text-[8px] font-bold uppercase tracking-widest ${proc.status === 'DELIVERED' ? 'text-success' : 'text-primary'}`}>
                            {proc.status}
                          </span>
                        </div>
                      </div>
                    ))}
                    {(!project.procurements || project.procurements.length === 0) && (
                      <div className="p-12 text-center border-2 border-dashed border-surface-bright rounded-industrial">
                        <p className="text-[10px] text-marble/20 uppercase tracking-[0.4em]">No procurement entries recorded.</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-8">
          <div className="card border-primary/20 bg-primary/5 p-8 md:p-10 space-y-8 shadow-[0_20px_50px_rgba(255,209,101,0.05)] sticky top-24">
            <div className="space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-white/5">
                <p className="text-[10px] font-bold text-primary uppercase tracking-widest">Contract Budget</p>
                <p className="text-2xl font-bold text-marble tracking-tighter">₹{(project.budget || 0).toLocaleString()}</p>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-white/5">
                <p className="text-[10px] font-bold text-primary uppercase tracking-widest">Enterprise Principal</p>
                <p className="text-sm font-bold text-marble uppercase truncate max-w-[150px]">{project.client?.businessName || 'GENERIC CORP'}</p>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-white/5">
                <p className="text-[10px] font-bold text-primary uppercase tracking-widest">Target Deadline</p>
                <p className="text-sm font-bold text-marble">{project.dueDate ? new Date(project.dueDate).toLocaleDateString() : 'TBD'}</p>
              </div>
              <div className="flex justify-between items-center">
                <p className="text-[10px] font-bold text-primary uppercase tracking-widest">Operational Lead</p>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center text-xs font-bold text-primary uppercase">SM</div>
                  <p className="text-sm font-bold text-marble uppercase tracking-tighter">Stone Master</p>
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-4">
              <button 
                onClick={handleSyncState}
                className={`w-full py-5 flex items-center justify-center gap-3 group relative overflow-hidden transition-all rounded-industrial font-bold uppercase text-sm tracking-widest ${
                  project.syncState === 'ACTIVE' ? 'bg-primary text-surface shadow-[0_0_20px_rgba(255,209,101,0.3)]' : 'bg-surface-bright/20 text-marble/60 border border-surface-bright'
                }`}
              >
                <Zap size={18} className={project.syncState === 'ACTIVE' ? 'animate-pulse' : ''} /> 
                <span>{project.syncState === 'ACTIVE' ? 'Entry_SYNC: ACTIVE' : 'Sync Entry State'}</span>
                {project.syncState === 'ACTIVE' && (
                  <div className="absolute inset-0 bg-white/10 -translate-x-full group-hover:translate-x-0 transition-transform duration-500" />
                )}
              </button>
              <button 
                onClick={toggleSecureComms}
                className={`w-full py-5 flex items-center justify-center gap-3 rounded-industrial uppercase text-sm tracking-widest font-bold transition-all ${
                  project.secureCommsEnabled ? 'bg-success/20 text-success border border-success/40' : 'bg-surface-bright/20 text-marble/40 border border-surface-bright'
                }`}
              >
                {project.secureCommsEnabled ? <ShieldCheck size={18} /> : <ShieldAlert size={18} />}
                {project.secureCommsEnabled ? 'COMMS: ENCRYPTED' : 'Secure Comms'}
              </button>
            </div>
          </div>

          <div className="card border-surface-bright space-y-6 bg-surface-container/30">
            <h4 className="text-[10px] font-bold text-marble/40 uppercase tracking-widest flex items-center gap-2">
              <Activity size={14} className="text-primary" /> Operational Activity
            </h4>
            <div className="space-y-6">
              {[
                { label: 'SLA COMPLIANCE', val: project.slaStatus === 'BREACH' ? 12 : 98, color: project.slaStatus === 'BREACH' ? 'bg-error' : 'bg-primary' },
                { label: 'OBJECTIVE COMPLETION', val: project.milestones?.length ? Math.round((project.milestones.filter((m:any) => m.status === 'COMPLETED').length / project.milestones.length) * 100) : 0, color: 'bg-primary' },
                { label: 'FINANCIAL SYNC', val: project.budget > 0 ? Math.min(100, Math.round(((project.invoices?.reduce((sum:any, i:any) => sum + Number(i.amount), 0) || 0) / Number(project.budget)) * 100)) : 0, color: 'bg-success' },
              ].map(item => (
                <div key={item.label} className="space-y-2">
                  <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-marble/60">
                    <span>{item.label}</span>
                    <span>{item.val}%</span>
                  </div>
                  <div className="h-1 bg-surface-bright rounded-full overflow-hidden border border-white/5">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${item.val}%` }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                      className={`h-full ${item.color}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Intel */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 border-t border-surface-bright pt-12">
        <div className="space-y-3">
          <p className="text-[10px] font-bold text-primary uppercase tracking-[0.3em]">Structural Grade</p>
          <div className="flex items-center gap-3 text-sm font-bold text-marble uppercase">
            <ShieldCheck size={18} className="text-success" /> Tier-1 Alpha
          </div>
          <p className="text-[10px] text-marble/40 leading-relaxed uppercase">Certified for High-Volume Architectural Load</p>
        </div>
        <div className="space-y-3">
          <p className="text-[10px] font-bold text-primary uppercase tracking-[0.3em]">Execution Phase</p>
          <div className="flex items-center gap-3 text-sm font-bold text-marble uppercase">
            <Gauge size={18} className="text-primary" /> {project.status} Active
          </div>
          <p className="text-[10px] text-marble/40 leading-relaxed uppercase">Real-time Entry Monitoring Enabled</p>
        </div>
        <div className="space-y-3">
          <p className="text-[10px] font-bold text-primary uppercase tracking-[0.3em]">Market Sector</p>
          <div className="flex items-center gap-3 text-sm font-bold text-marble uppercase">
            <Building size={18} /> High-Scale Commercial
          </div>
          <p className="text-[10px] text-marble/40 leading-relaxed uppercase">Infrastructure Segment B-42</p>
        </div>
        <div className="space-y-3">
          <p className="text-[10px] font-bold text-primary uppercase tracking-[0.3em]">Regional Hub</p>
          <div className="flex items-center gap-3 text-sm font-bold text-marble uppercase">
            <Globe size={18} /> EU Central Entry
          </div>
          <p className="text-[10px] text-marble/40 leading-relaxed uppercase">Sync Frequency: 2ms Latency</p>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetail;
