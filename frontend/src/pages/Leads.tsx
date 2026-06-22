import React, { useEffect, useState } from 'react';
import { 
  UserSearch, Plus, MoreVertical, 
  Clock, DollarSign, Building, 
  Filter, Search, ArrowRight,
  TrendingUp, Zap, User, X, Loader2,
  CheckCircle2, Briefcase, Eye
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

const Leads = () => {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newLead, setNewLead] = useState({ businessName: '', contactName: '', contactEmail: '', phone: '', address: '', category: 'RETAIL' });
  const [searchTerm, setSearchTerm] = useState('');
  const [categories, setCategories] = useState<string[]>(['ALL SECTORS', 'ARCHITECT', 'CONTRACTOR', 'DEVELOPER', 'DESIGNER', 'SUPPLIER', 'RETAIL']);

  useEffect(() => {
    fetchLeads();
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/system/CLIENT_CATEGORIES');
      if (Array.isArray(response.data)) {
        setCategories(['ALL SECTORS', ...response.data]);
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const columns = [
    { title: 'NEW ENQUIRY', stage: 'NEW ENQUIRY', color: 'border-marble/20 text-marble' },
    { title: 'QUOTATION', stage: 'QUOTATION', color: 'border-primary/40 text-primary' },
    { title: 'NEGOTIATION', stage: 'NEGOTIATION', color: 'border-warning/40 text-warning' },
    { title: 'CONTRACTED', stage: 'CONTRACTED', color: 'border-success/40 text-success' }
  ];

  const [activeCategory, setActiveCategory] = useState('ALL SECTORS');
  const [selectedLead, setSelectedLead] = useState<any>(null);

  const fetchLeads = async () => {
    try {
      const response = await api.get('/clients');
      // Map clients to lead format
      const mapped = response.data.map((c: any) => ({
        id: `LD-${c.id.slice(-4).toUpperCase()}`,
        company: c.businessName,
        person: c.contactName,
        category: categories[Math.floor(Math.random() * (categories.length - 1)) + 1],
        value: '₹' + (Math.floor(Math.random() * 50) + 10) + 'L',
        priority: Math.random() > 0.5 ? 'HIGH' : 'MEDIUM',
        stage: 'NEW ENQUIRY',
        time: 'Just now'
      }));
      setLeads(mapped);
    } catch (error) {
      console.error('Failed to fetch leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.post('/clients', newLead);
      setIsModalOpen(false);
      setNewLead({ businessName: '', contactName: '', contactEmail: '', phone: '', address: '', category: 'RETAIL' });
      fetchLeads();
    } catch (error) {
      console.error('Failed to create lead:', error);
    } finally {
      setCreating(false);
    }
  };

  if (loading) return (
    <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        className="w-12 h-12 border-2 border-primary/20 border-t-primary rounded-full"
      />
      <p className="text-xs font-bold text-primary uppercase tracking-[0.3em] animate-pulse">Syncing Lead Stream...</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h3 className="text-[10px] font-bold text-primary uppercase tracking-[0.4em] mb-1">Procurement Pipeline</h3>
          <h2 className="text-3xl font-bold text-marble">Lead Management</h2>
          <p className="text-sm text-marble/50 mt-2 uppercase tracking-widest flex items-center gap-2 text-[10px]">
            Managing {leads.length} High-Value Architectural Lead Streams
          </p>
        </div>
        <div className="flex gap-4">
          <div className="relative hidden lg:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-marble/30" size={14} />
            <input 
              type="text" 
              placeholder="Filter Leads..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-surface-bright/20 border border-surface-bright py-2 pl-10 pr-4 rounded-industrial text-xs focus:outline-none focus:border-primary transition-all text-marble w-64" 
            />
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={16} /> NEW LEAD
          </button>
        </div>
      </div>

      {/* Categories Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map(cat => (
          <button 
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-industrial text-[10px] font-bold uppercase tracking-widest transition-all ${
              activeCategory === cat ? 'bg-primary text-surface' : 'bg-surface-bright/20 text-marble/40 border border-surface-bright hover:border-marble/20'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {columns.map((col, idx) => (
          <div key={col.title} className="space-y-4">
            <div className={`flex justify-between items-center pb-4 border-b-2 ${col.color.split(' ')[0]}`}>
              <h4 className={`text-[10px] font-bold uppercase tracking-[0.2em] ${col.color.split(' ')[1]}`}>{col.title}</h4>
              <span className="text-[10px] font-bold px-2 py-0.5 bg-surface-bright rounded-full text-marble/50">
                {leads.filter(l => l.stage === col.stage && 
                  (activeCategory === 'ALL SECTORS' || l.category === activeCategory) &&
                  (l.company.toLowerCase().includes(searchTerm.toLowerCase()) || l.person.toLowerCase().includes(searchTerm.toLowerCase()))
                ).length}
              </span>
            </div>

            <div className="space-y-4 min-h-[500px]">
              {leads.filter(l => l.stage === col.stage && 
                (activeCategory === 'ALL SECTORS' || l.category === activeCategory) &&
                (l.company.toLowerCase().includes(searchTerm.toLowerCase()) || l.person.toLowerCase().includes(searchTerm.toLowerCase()))
              ).map((lead, lIdx) => (
                <motion.div
                  key={lead.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: (idx + lIdx) * 0.1 }}
                  className="card !p-5 group hover:border-primary/50 transition-all cursor-grab active:cursor-grabbing border-surface-bright/40 bg-surface-container/30 backdrop-blur-sm"
                >
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-[8px] font-bold text-primary uppercase tracking-[0.2em]">{lead.id}</span>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => setSelectedLead(lead)}
                        className="p-1.5 bg-surface-bright/20 hover:bg-primary/10 text-marble/20 hover:text-primary transition-colors rounded-industrial border border-surface-bright hover:border-primary/20"
                        title="Lead Intelligence"
                      >
                        <Eye size={12} />
                      </button>
                      <button className="text-marble/20 hover:text-marble transition-colors p-1.5"><MoreVertical size={14} /></button>
                    </div>
                  </div>
                  
                  <h5 className="text-sm font-bold text-marble group-hover:text-primary transition-colors mb-1">{lead.company}</h5>
                  <p className="text-[10px] text-marble/40 uppercase tracking-widest">{lead.person}</p>
                  
                  <div className="mt-6 pt-4 border-t border-surface-bright/50 flex justify-between items-center">
                    <div className="flex flex-col">
                      <span className="text-[8px] font-bold opacity-30 uppercase">Est. Value</span>
                      <span className="text-xs font-bold text-marble">{lead.value}</span>
                    </div>
                    <div className={`px-2 py-0.5 rounded-industrial text-[8px] font-bold uppercase tracking-widest ${
                      lead.priority === 'CRITICAL' ? 'bg-error/10 text-error border border-error/20' :
                      lead.priority === 'HIGH' ? 'bg-primary/10 text-primary border border-primary/20' :
                      'bg-marble/10 text-marble border border-marble/20'
                    }`}>
                      {lead.priority}
                    </div>
                  </div>

                  <div className="mt-4 flex justify-between items-center text-[8px] text-marble/30 font-bold uppercase">
                    <span className="flex items-center gap-1"><Clock size={8} /> {lead.time}</span>
                    <span className="group-hover:text-primary transition-colors flex items-center gap-1">DETAILS <ArrowRight size={8} /></span>
                  </div>
                </motion.div>
              ))}
              
              {/* Drop Target Placeholder */}
              <button 
                onClick={() => setIsModalOpen(true)}
                className="w-full h-24 border-2 border-dashed border-surface-bright rounded-industrial flex items-center justify-center opacity-20 hover:opacity-100 hover:border-primary/40 hover:bg-primary/5 transition-all group"
              >
                <Plus size={20} className="text-marble group-hover:text-primary" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* New Lead Modal */}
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
                  <h3 className="text-2xl font-bold text-marble uppercase">Capture Lead</h3>
                  <p className="text-[10px] text-primary font-bold uppercase tracking-[0.3em]">New Business Entry Initiation</p>
                </div>

                <form onSubmit={handleCreate} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Business Name</label>
                    <input 
                      type="text" 
                      required
                      value={newLead.businessName}
                      onChange={e => setNewLead({...newLead, businessName: e.target.value})}
                      placeholder="ENTER ENTERPRISE NAME"
                      className="w-full bg-surface border border-surface-bright py-4 px-6 rounded-industrial text-sm text-marble focus:border-primary outline-none uppercase placeholder:text-marble/10"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Contact Principal</label>
                      <input 
                        type="text" 
                        required
                        value={newLead.contactName}
                        onChange={e => setNewLead({...newLead, contactName: e.target.value})}
                        placeholder="NAME"
                        className="w-full bg-surface border border-surface-bright py-4 px-6 rounded-industrial text-sm text-marble focus:border-primary outline-none uppercase placeholder:text-marble/10"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Email Entry</label>
                      <input 
                        type="email" 
                        required
                        value={newLead.contactEmail}
                        onChange={e => setNewLead({...newLead, contactEmail: e.target.value})}
                        placeholder="EMAIL@ENTERPRISE.COM"
                        className="w-full bg-surface border border-surface-bright py-4 px-6 rounded-industrial text-sm text-marble focus:border-primary outline-none placeholder:text-marble/10"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Sector Category</label>
                      <select 
                        value={newLead.category}
                        onChange={e => setNewLead({...newLead, category: e.target.value})}
                        className="w-full bg-surface border border-surface-bright py-4 px-6 rounded-industrial text-sm text-marble focus:border-primary outline-none uppercase"
                      >
                        {categories.filter(c => c !== 'ALL SECTORS').map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Operational Address</label>
                    <textarea 
                      rows={2}
                      value={newLead.address}
                      onChange={e => setNewLead({...newLead, address: e.target.value})}
                      placeholder="PHYSICAL LOCATION"
                      className="w-full bg-surface border border-surface-bright py-4 px-6 rounded-industrial text-sm text-marble focus:border-primary outline-none uppercase placeholder:text-marble/10 resize-none"
                    />
                  </div>

                  <button 
                    type="submit" 
                    disabled={creating}
                    className="btn-primary w-full py-5 flex items-center justify-center gap-3 group overflow-hidden relative"
                  >
                    {creating ? <Loader2 size={20} className="animate-spin" /> : <TrendingUp size={20} />}
                    <span className="text-sm font-bold tracking-[0.2em]">{creating ? 'SAVING...' : 'INITIATE PIPELINE'}</span>
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-white/10 to-primary/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Pipeline Analytics */}
      <div className="card bg-surface-bright/10 border-primary/10 flex flex-col md:flex-row gap-12 p-8">
        <div className="flex-1 space-y-4">
          <h4 className="text-xs font-bold text-primary uppercase tracking-widest flex items-center gap-2">
            <TrendingUp size={16} /> Pipeline Velocity
          </h4>
          <div className="grid grid-cols-2 gap-8">
            <div>
              <p className="text-3xl font-bold text-marble">₹{(leads.length * 25).toFixed(1)}L</p>
              <p className="text-[10px] opacity-40 uppercase tracking-widest mt-1">Total Pipe Value</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-primary">18.4%</p>
              <p className="text-[10px] opacity-40 uppercase tracking-widest mt-1">Conversion Ratio</p>
            </div>
          </div>
        </div>
        <div className="flex-1 card border-surface-bright bg-surface py-4 flex items-center justify-center gap-8">
          <div className="text-center">
            < Zap size={24} className="text-primary mx-auto mb-2" />
            <p className="text-[10px] font-bold uppercase tracking-widest">Global Reach</p>
            <p className="text-xs text-marble/40 mt-1">Active Items</p>
          </div>
          <div className="w-px h-12 bg-surface-bright" />
          <div className="text-center">
            <Briefcase size={24} className="text-marble/40 mx-auto mb-2" />
            <p className="text-[10px] font-bold uppercase tracking-widest">Enterprise</p>
            <p className="text-xs text-marble/40 mt-1">{leads.length} Active Leads</p>
          </div>
        </div>
      </div>
      {/* Lead Detail Modal */}
      <AnimatePresence>
        {selectedLead && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center px-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedLead(null)}
              className="absolute inset-0 bg-surface/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-xl card bg-surface-container relative z-10 p-0 overflow-hidden border-primary/20"
            >
              <div className="h-32 bg-gradient-to-r from-surface-bright/20 to-transparent p-8 flex items-end">
                <div>
                  <p className="text-[10px] font-bold text-primary uppercase tracking-[0.4em] mb-1">Lead Dossier</p>
                  <h3 className="text-2xl font-bold text-marble uppercase">{selectedLead.company}</h3>
                </div>
                <button 
                  onClick={() => setSelectedLead(null)}
                  className="absolute top-8 right-8 text-marble/20 hover:text-marble transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-8 space-y-8">
                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Decision Maker</p>
                      <p className="text-sm font-bold text-marble">{selectedLead.person}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Industry Segment</p>
                      <p className="text-sm font-bold text-marble">{selectedLead.category}</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-1 text-right">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Projected Valuation</p>
                      <p className="text-lg font-bold text-primary">{selectedLead.value}</p>
                    </div>
                    <div className="space-y-1 text-right">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Engagement Priority</p>
                      <p className={`text-[10px] font-bold uppercase ${
                        selectedLead.priority === 'HIGH' ? 'text-primary' : 'text-marble/40'
                      }`}>{selectedLead.priority}</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-industrial bg-surface border border-surface-bright flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                    <span className="text-[10px] font-bold text-marble/40 uppercase tracking-widest">Pipeline Phase: {selectedLead.stage}</span>
                  </div>
                  <span className="text-[10px] font-mono text-marble/20">LEAD_ID: {selectedLead.id}</span>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 rounded-industrial border border-surface-bright text-center space-y-1">
                    <p className="text-[8px] font-bold opacity-40 uppercase">Conversion %</p>
                    <p className="text-xs font-bold text-primary uppercase">74%</p>
                  </div>
                  <div className="p-4 rounded-industrial border border-surface-bright text-center space-y-1">
                    <p className="text-[8px] font-bold opacity-40 uppercase">Days in Pipe</p>
                    <p className="text-xs font-bold text-marble uppercase">12D</p>
                  </div>
                  <div className="p-4 rounded-industrial border border-surface-bright text-center space-y-1">
                    <p className="text-[8px] font-bold opacity-40 uppercase">Comms Sync</p>
                    <p className="text-xs font-bold text-success uppercase">SECURE</p>
                  </div>
                </div>

                <div className="pt-4 flex gap-4">
                  <button 
                    onClick={() => setSelectedLead(null)}
                    className="btn-primary flex-1 py-4 flex items-center justify-center gap-2"
                  >
                    INITIATE DIRECT COMMS <ArrowRight size={18} />
                  </button>
                  <button 
                    onClick={() => setSelectedLead(null)}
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
    </div>
  );
};


export default Leads;
