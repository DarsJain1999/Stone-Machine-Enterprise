import { useState, useEffect } from 'react';
import { 
  Package, ShoppingCart, Truck, 
  Plus, Search, Filter, TrendingUp,
  History, DollarSign, Box, CheckCircle2,
  AlertCircle, Loader2, Calendar, User,
  FileText, Briefcase, Eye, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

const Procurement = () => {
  const [procurements, setProcurements] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [analytics, setAnalytics] = useState({ totalSpend: 0, itemCount: 0 });
  const [formData, setFormData] = useState({
    materialName: '',
    quantity: '',
    unit: 'SQFT',
    unitPrice: '',
    supplier: '',
    projectId: '',
    status: 'RECEIVED'
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedProjectId, setSelectedProjectId] = useState('ALL');
  const [selectedProcurement, setSelectedProcurement] = useState<any>(null);

  const fetchData = async () => {
    try {
      const params: any = {};
      if (searchTerm) params.search = searchTerm;
      if (selectedStatus !== 'ALL') params.status = selectedStatus;
      if (selectedProjectId !== 'ALL') params.projectId = selectedProjectId;

      const [procRes, projRes, anaRes] = await Promise.all([
        api.get('/procurement', { params }),
        api.get('/projects'),
        api.get('/procurement/analytics')
      ]);
      setProcurements(procRes.data);
      setProjects(projRes.data);
      setAnalytics(anaRes.data);
    } catch (error) {
      console.error('Failed to fetch procurement data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchData();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, selectedStatus, selectedProjectId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/procurement', formData);
      setShowAddModal(false);
      setFormData({
        materialName: '',
        quantity: '',
        unit: 'SQFT',
        unitPrice: '',
        supplier: '',
        projectId: '',
        status: 'RECEIVED'
      });
      fetchData();
    } catch (error) {
      console.error('Failed to log procurement:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading && procurements.length === 0) return (
    <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        className="w-12 h-12 border-2 border-primary/20 border-t-primary rounded-full"
      />
      <p className="text-xs font-bold text-primary uppercase tracking-[0.3em] animate-pulse">Syncing Procurement Records...</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h3 className="text-[10px] font-bold text-primary uppercase tracking-[0.4em] mb-1">Resource Acquisition</h3>
          <h2 className="text-3xl font-bold text-marble">Material Procurement</h2>
          <p className="text-sm text-marble/50 mt-2 uppercase tracking-widest flex items-center gap-2 text-[10px]">
            Enterprise Supply Chain & Project Allocation Records
          </p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => setShowAddModal(true)}
            className="btn-primary flex items-center gap-2 text-[10px]"
          >
            <Plus size={14} /> LOG ACQUISITION
          </button>
        </div>
      </div>

      {/* Analytics Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card border-primary/20 bg-primary/5 flex items-center gap-6">
          <div className="w-12 h-12 bg-primary/10 rounded-industrial flex items-center justify-center text-primary border border-primary/20">
            <DollarSign size={20} />
          </div>
          <div>
            <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest">Global Material Spend</p>
            <p className="text-2xl font-bold text-marble">₹{analytics.totalSpend.toLocaleString()}</p>
          </div>
        </div>
        <div className="card border-surface-bright bg-surface-container/20 flex items-center gap-6">
          <div className="w-12 h-12 bg-surface-bright rounded-industrial flex items-center justify-center text-marble/40 border border-surface-bright">
            <Box size={20} />
          </div>
          <div>
            <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest">Active Acquisitions</p>
            <p className="text-2xl font-bold text-marble">{analytics.itemCount} Items</p>
          </div>
        </div>
        <div className="card border-success/20 bg-success/5 flex items-center gap-6">
          <div className="w-12 h-12 bg-success/10 rounded-industrial flex items-center justify-center text-success border border-success/20">
            <Truck size={20} />
          </div>
          <div>
            <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest">Supply Chain Velocity</p>
            <p className="text-2xl font-bold text-success">98.2%</p>
          </div>
        </div>
      </div>

      {/* Procurement Records */}
      <div className="card !p-0 border-surface-bright overflow-hidden">
        <div className="p-6 border-b border-surface-bright bg-surface-bright/5 flex justify-between items-center">
          <h4 className="text-[10px] font-bold text-marble/40 uppercase tracking-widest flex items-center gap-2">
            <History size={14} className="text-primary" /> Acquisition History
          </h4>
          <div className="flex items-center gap-3">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-marble/20" size={14} />
              <input 
                type="text" 
                placeholder="SEARCH Records..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-surface border border-surface-bright rounded-industrial pl-10 pr-4 py-2 text-[10px] font-bold text-marble outline-none focus:border-primary/40 w-64 uppercase tracking-widest"
              />
            </div>
            <select 
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-surface border border-surface-bright rounded-industrial px-4 py-2 text-[10px] font-bold text-marble outline-none focus:border-primary/40 uppercase tracking-widest"
            >
              <option value="ALL">ALL STATUS</option>
              <option value="RECEIVED">RECEIVED</option>
              <option value="PENDING">PENDING</option>
              <option value="ORDERED">ORDERED</option>
              <option value="TRANSIT">TRANSIT</option>
            </select>
            <select 
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="bg-surface border border-surface-bright rounded-industrial px-4 py-2 text-[10px] font-bold text-marble outline-none focus:border-primary/40 uppercase tracking-widest max-w-[150px]"
            >
              <option value="ALL">ALL PROJECTS</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-surface-bright bg-surface/30">
                <th className="px-6 py-4 text-[8px] font-bold text-marble/40 uppercase tracking-[0.2em]">Material</th>
                <th className="px-6 py-4 text-[8px] font-bold text-marble/40 uppercase tracking-[0.2em]">Supplier</th>
                <th className="px-6 py-4 text-[8px] font-bold text-marble/40 uppercase tracking-[0.2em]">Project Mapping</th>
                <th className="px-6 py-4 text-[8px] font-bold text-marble/40 uppercase tracking-[0.2em]">Volume</th>
                <th className="px-6 py-4 text-[8px] font-bold text-marble/40 uppercase tracking-[0.2em]">Total Value</th>
                <th className="px-6 py-4 text-[8px] font-bold text-marble/40 uppercase tracking-[0.2em]">Status</th>
                <th className="px-6 py-4 text-[8px] font-bold text-marble/40 uppercase tracking-[0.2em]">Timestamp</th>
                <th className="px-6 py-4 text-[8px] font-bold text-marble/40 uppercase tracking-[0.2em]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-bright">
              {procurements.map((p) => (
                <tr key={p.id} className="group hover:bg-primary/[0.02] transition-colors">
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-xs font-bold text-marble uppercase tracking-tight">{p.materialName}</p>
                      <p className="text-[8px] text-marble/20 font-mono mt-1">ID: {p.id.slice(0, 8).toUpperCase()}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-surface-bright flex items-center justify-center text-[8px] font-bold text-marble/40">
                        {p.supplier[0]}
                      </div>
                      <span className="text-xs font-bold text-marble/60 uppercase">{p.supplier}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {p.project ? (
                      <span className="text-[10px] font-bold text-primary bg-primary/5 border border-primary/20 px-2 py-1 rounded-industrial uppercase">
                        {p.project.title}
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-marble/20 uppercase tracking-widest italic">UNALLOCATED</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-bold text-marble">{p.quantity} {p.unit}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-bold text-marble">₹{Number(p.totalPrice).toLocaleString()}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-[8px] font-bold px-2 py-1 rounded-industrial border uppercase tracking-widest ${
                      p.status === 'RECEIVED' ? 'text-success border-success/20 bg-success/5' : 'text-warning border-warning/20 bg-warning/5'
                    }`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[10px] font-mono text-marble/40">{new Date(p.createdAt).toLocaleDateString()}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => setSelectedProcurement(p)}
                      className="p-2 bg-surface-bright/20 hover:bg-primary/10 text-marble/40 hover:text-primary transition-colors rounded-industrial border border-surface-bright hover:border-primary/20"
                      title="View Analysis"
                    >
                      <Eye size={14} />
                    </button>
                  </td>
                </tr>
              ))}
              {procurements.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <p className="text-[10px] text-marble/20 uppercase tracking-[0.4em]">No procurement cycles match your search parameters.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Procurement Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="absolute inset-0 bg-surface/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-xl card border-primary/20 shadow-2xl p-0 overflow-hidden"
            >
              <div className="p-6 border-b border-surface-bright bg-primary/5 flex justify-between items-center">
                <div>
                  <h4 className="text-lg font-bold text-marble uppercase">Log Material Acquisition</h4>
                  <p className="text-[10px] text-primary font-bold uppercase tracking-widest mt-1">Acquisition Cycle Initiation</p>
                </div>
                <Package className="text-primary" size={24} />
              </div>
              
              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2 col-span-2">
                    <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest">Material Nomenclature</label>
                    <input 
                      type="text" 
                      required
                      value={formData.materialName}
                      onChange={e => setFormData({...formData, materialName: e.target.value})}
                      className="w-full bg-surface border border-surface-bright p-4 rounded-industrial text-sm text-marble outline-none focus:border-primary/40 uppercase"
                      placeholder="e.g. NERO ASSOLUTO SLABS"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest">Quantity</label>
                    <input 
                      type="number" 
                      required
                      value={formData.quantity}
                      onChange={e => setFormData({...formData, quantity: e.target.value})}
                      className="w-full bg-surface border border-surface-bright p-4 rounded-industrial text-sm text-marble outline-none focus:border-primary/40"
                      placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest">Unit</label>
                    <select 
                      value={formData.unit}
                      onChange={e => setFormData({...formData, unit: e.target.value})}
                      className="w-full bg-surface border border-surface-bright p-4 rounded-industrial text-sm text-marble outline-none focus:border-primary/40"
                    >
                      <option value="SQFT">SQFT</option>
                      <option value="UNITS">UNITS</option>
                      <option value="TONS">TONS</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest">Unit Price (₹)</label>
                    <input 
                      type="number" 
                      required
                      value={formData.unitPrice}
                      onChange={e => setFormData({...formData, unitPrice: e.target.value})}
                      className="w-full bg-surface border border-surface-bright p-4 rounded-industrial text-sm text-marble outline-none focus:border-primary/40"
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest">Supplier Entity</label>
                    <input 
                      type="text" 
                      required
                      value={formData.supplier}
                      onChange={e => setFormData({...formData, supplier: e.target.value})}
                      className="w-full bg-surface border border-surface-bright p-4 rounded-industrial text-sm text-marble outline-none focus:border-primary/40 uppercase"
                      placeholder="SUPPLIER NAME"
                    />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest">Project Allocation (Optional)</label>
                    <select 
                      value={formData.projectId}
                      onChange={e => setFormData({...formData, projectId: e.target.value})}
                      className="w-full bg-surface border border-surface-bright p-4 rounded-industrial text-sm text-marble outline-none focus:border-primary/40"
                    >
                      <option value="">SELECT Project...</option>
                      {projects.map(p => (
                        <option key={p.id} value={p.id}>{p.title}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="pt-6 flex gap-4">
                  <button 
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="btn-secondary flex-1 py-4 uppercase text-xs font-bold"
                  >
                    ABORT CYCLE
                  </button>
                  <button 
                    type="submit"
                    className="btn-primary flex-1 py-4 uppercase text-xs font-bold"
                    disabled={loading}
                  >
                    {loading ? <Loader2 className="animate-spin inline" size={16} /> : 'SAVE TO INVENTORY'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Procurement Detail Modal */}
      <AnimatePresence>
        {selectedProcurement && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center px-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProcurement(null)}
              className="absolute inset-0 bg-surface/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-xl card bg-surface-container relative z-10 p-0 overflow-hidden border-primary/20"
            >
              <div className="h-32 bg-gradient-to-r from-primary/10 to-transparent p-8 flex items-end">
                <div>
                  <p className="text-[10px] font-bold text-primary uppercase tracking-[0.4em] mb-1">Acquisition Dossier</p>
                  <h3 className="text-2xl font-bold text-marble uppercase">{selectedProcurement.materialName}</h3>
                </div>
                <button 
                  onClick={() => setSelectedProcurement(null)}
                  className="absolute top-8 right-8 text-marble/20 hover:text-marble transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-8 space-y-8">
                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Supplier Entity</p>
                      <p className="text-sm font-bold text-marble">{selectedProcurement.supplier}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Project Mapping</p>
                      <p className="text-sm font-bold text-primary">{selectedProcurement.project?.title || 'UNALLOCATED'}</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-1 text-right">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Acquisition Value</p>
                      <p className="text-lg font-bold text-primary">₹{Number(selectedProcurement.totalPrice).toLocaleString()}</p>
                    </div>
                    <div className="space-y-1 text-right">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Volume Received</p>
                      <p className="text-sm font-bold text-marble">{selectedProcurement.quantity} {selectedProcurement.unit}</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-industrial bg-surface border border-surface-bright flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <CheckCircle2 size={16} className="text-success" />
                    <span className="text-[10px] font-bold text-marble/40 uppercase tracking-widest">Acquisition Status: {selectedProcurement.status}</span>
                  </div>
                  <div className={`w-2 h-2 rounded-full ${selectedProcurement.status === 'RECEIVED' ? 'bg-success animate-pulse' : 'bg-warning animate-pulse'}`} />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 rounded-industrial border border-surface-bright text-center space-y-1">
                    <p className="text-[8px] font-bold opacity-40 uppercase">Tax Rate</p>
                    <p className="text-xs font-bold text-marble uppercase">18% GST</p>
                  </div>
                  <div className="p-4 rounded-industrial border border-surface-bright text-center space-y-1">
                    <p className="text-[8px] font-bold opacity-40 uppercase">Ledger State</p>
                    <p className="text-xs font-bold text-primary uppercase">SYNCED</p>
                  </div>
                  <div className="p-4 rounded-industrial border border-surface-bright text-center space-y-1">
                    <p className="text-[8px] font-bold opacity-40 uppercase">Audit ID</p>
                    <p className="text-[8px] font-mono text-marble/30 uppercase">{selectedProcurement.id.slice(0, 8)}</p>
                  </div>
                </div>

                <button 
                  onClick={() => setSelectedProcurement(null)}
                  className="w-full btn-secondary py-4 uppercase text-[10px] font-bold tracking-widest"
                >
                  CLOSE ANALYSIS
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};


export default Procurement;
