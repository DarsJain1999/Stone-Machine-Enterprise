import React, { useEffect, useState } from 'react';
import { 
  Receipt, DollarSign, TrendingUp, TrendingDown, 
  ArrowUpRight, ArrowDownRight, CreditCard,
  Download, Filter, Search, MoreVertical,
  CheckCircle2, Clock, ShieldCheck, AlertTriangle,
  X, Loader2, Plus, Briefcase, User, Eye,
  Banknote
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

const Finance = () => {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newInvoice, setNewInvoice] = useState({ 
    invoiceNumber: 'INV-' + Math.floor(Math.random() * 9000 + 1000),
    clientId: '', 
    projectId: '', 
    total_amount: '', 
    payment_status: 'PENDING' 
  });
  const [clients, setClients] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);

  useEffect(() => {
    fetchFinanceData();
  }, []);

  const fetchFinanceData = async () => {
    try {
      const [invRes, cltRes, prjRes] = await Promise.all([
        api.get('/invoices'),
        api.get('/clients'),
        api.get('/projects')
      ]);
      setInvoices(invRes.data);
      setClients(cltRes.data);
      setProjects(prjRes.data);
    } catch (error) {
      console.error('Failed to fetch finance data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.post('/invoices', {
        ...newInvoice,
        total_amount: Number(newInvoice.total_amount),
        paid_amount: 0,
        balance_due: Number(newInvoice.total_amount)
      });
      setIsModalOpen(false);
      setNewInvoice({ 
        invoiceNumber: 'INV-' + Math.floor(Math.random() * 9000 + 1000),
        clientId: '', 
        projectId: '', 
        total_amount: '', 
        payment_status: 'PENDING' 
      });
      fetchFinanceData();
    } catch (error) {
      console.error('Failed to create invoice:', error);
    } finally {
      setCreating(false);
    }
  };

  const handleMarkAsPaid = async (id: string, total: number) => {
    setProcessingId(id);
    try {
      await api.put(`/invoices/${id}`, { additional_payment: total });
      fetchFinanceData();
    } catch (error) {
      console.error('Failed to update payment:', error);
    } finally {
      setProcessingId(null);
    }
  };

  const stats = {
    totalReceivables: invoices.reduce((acc, inv) => acc + Number(inv.total_amount), 0),
    netLiquidity: invoices.reduce((acc, inv) => acc + Number(inv.paid_amount), 0),
    outstandingDebt: invoices.reduce((acc, inv) => acc + Number(inv.balance_due), 0),
    count: invoices.length
  };

  if (loading) return (
    <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        className="w-12 h-12 border-2 border-primary/20 border-t-primary rounded-full"
      />
      <p className="text-xs font-bold text-primary uppercase tracking-[0.3em] animate-pulse">Syncing Financial Records...</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h3 className="text-[10px] font-bold text-primary uppercase tracking-[0.4em] mb-1">Financial Intelligence</h3>
          <h2 className="text-3xl font-bold text-marble">Billing Records</h2>
          <p className="text-sm text-marble/50 mt-2 uppercase tracking-widest flex items-center gap-2 text-[10px]">
            Managing {invoices.length} High-Liquidity Industrial Transactions
          </p>
        </div>
        <div className="flex gap-4">
          <button className="btn-secondary hidden sm:flex items-center gap-2">
            <Download size={14} /> EXPORT
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="btn-primary flex items-center gap-2"
          >
            <CreditCard size={16} /> NEW INVOICE
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { label: 'Total Receivables', val: `₹${(stats.totalReceivables / 100000).toFixed(2)}L`, trend: '+12.4%', up: true },
          { label: 'Net Liquidity', val: `₹${(stats.netLiquidity / 100000).toFixed(2)}L`, trend: '+5.2%', up: true },
          { label: 'Outstanding Debt', val: `₹${(stats.outstandingDebt / 100000).toFixed(2)}L`, trend: '-2.1%', up: false },
          { label: 'Active Invoices', val: stats.count.toString(), trend: 'LIVE', up: null },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card bg-surface-bright/20 border-surface-bright/40 p-6"
          >
            <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest mb-2 text-marble">{stat.label}</p>
            <div className="flex justify-between items-end">
              <p className="text-2xl font-bold text-marble">{stat.val}</p>
              {stat.up !== null && (
                <div className={`hidden sm:flex items-center gap-1 text-[10px] font-bold ${stat.up ? 'text-success' : 'text-error'}`}>
                  {stat.up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                  {stat.trend}
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Records Table */}
      <div className="card !p-0 overflow-hidden border-surface-bright/40 bg-surface-container/30 backdrop-blur-sm">
        <div className="p-6 border-b border-surface-bright flex flex-col md:flex-row justify-between items-center gap-4 bg-surface-bright/10">
          <div className="flex items-center gap-6">
            <h4 className="text-xs font-bold uppercase tracking-widest text-primary whitespace-nowrap">Transaction History</h4>
          </div>
          <div className="flex gap-4 w-full md:w-auto">
            <div className="relative flex-1 md:flex-none">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-marble/30" size={12} />
              <input 
                type="text" 
                placeholder="Search Records..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-surface border border-surface-bright py-1.5 pl-8 pr-4 rounded-industrial text-[10px] text-marble w-full md:w-48 focus:border-primary outline-none" 
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-surface-bright text-[10px] font-bold uppercase tracking-[0.2em] text-marble/40">
                <th className="px-8 py-5">Reference</th>
                <th className="px-8 py-5">Counterparty</th>
                <th className="px-8 py-5">Value</th>
                <th className="px-8 py-5">Balance</th>
                <th className="px-8 py-5 text-center">Status</th>
                <th className="px-8 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-bright/50">
              {invoices.filter(inv => 
                inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (inv.client?.businessName || inv.client?.name || '').toLowerCase().includes(searchTerm.toLowerCase())
              ).map((inv, idx) => (
                <motion.tr 
                  key={inv.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 + (idx * 0.05) }}
                  className="hover:bg-primary/5 transition-colors group"
                >
                  <td className="px-8 py-5">
                    <span className="text-xs font-mono font-bold text-primary">{inv.invoiceNumber}</span>
                  </td>
                  <td className="px-8 py-5">
                    <p className="text-xs font-bold text-marble">{inv.client?.name || inv.client?.businessName || 'GENERIC CLIENT'}</p>
                    <p className="text-[8px] text-marble/40 uppercase tracking-widest mt-1">{inv.project?.title || 'GENERAL SERVICE'}</p>
                  </td>
                  <td className="px-8 py-5">
                    <span className="text-xs font-bold text-marble">₹{(inv.total_amount || 0).toLocaleString()}</span>
                  </td>
                  <td className="px-8 py-5">
                    <span className={`text-xs font-bold ${inv.balance_due > 0 ? 'text-warning' : 'text-success/40'}`}>
                      ₹{(inv.balance_due || 0).toLocaleString()}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-center">
                    <span className={`status-badge ${
                      inv.payment_status === 'PAID' ? 'text-success border-success/20 bg-success/5' :
                      inv.payment_status === 'PARTIAL' ? 'text-primary border-primary/20 bg-primary/5' :
                      'text-error border-error/20 bg-error/5'
                    }`}>
                      {inv.payment_status}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <div className="flex justify-end gap-2">
                      {inv.payment_status !== 'PAID' && (
                        <button 
                          onClick={() => handleMarkAsPaid(inv.id, inv.balance_due)}
                          disabled={processingId === inv.id}
                          className="p-2 border border-success/20 text-success hover:bg-success/10 rounded-industrial transition-all"
                          title="Settle Invoice"
                        >
                          {processingId === inv.id ? <Loader2 size={14} className="animate-spin" /> : <Banknote size={14} />}
                        </button>
                      )}
                      <button 
                        onClick={() => setSelectedInvoice(inv)}
                        className="p-2 border border-surface-bright text-marble/20 hover:text-marble hover:border-marble/40 rounded-industrial transition-all"
                        title="Transaction Detail"
                      >
                        <Eye size={14} />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
              {invoices.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-8 py-20 text-center">
                    <p className="text-[10px] text-marble/20 uppercase tracking-[0.4em]">No financial cycles recorded in this Entry.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 bg-surface-bright/10 flex justify-between items-center">
          <p className="text-[10px] text-marble/40 uppercase tracking-[0.2em] flex items-center gap-2">
            <ShieldCheck size={12} className="text-success" /> Encrypted Transaction Entry
          </p>
        </div>
      </div>

      {/* New Invoice Modal */}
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
                  <h3 className="text-2xl font-bold text-marble uppercase">Issue Invoice</h3>
                  <p className="text-[10px] text-primary font-bold uppercase tracking-[0.3em]">Financial Entry Reconciliation</p>
                </div>

                <form onSubmit={handleCreate} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Invoice Reference</label>
                    <input 
                      type="text" 
                      readOnly
                      value={newInvoice.invoiceNumber}
                      className="w-full bg-surface/50 border border-surface-bright py-4 px-6 rounded-industrial text-sm text-primary font-mono outline-none"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Select Client</label>
                      <select 
                        required
                        value={newInvoice.clientId}
                        onChange={e => setNewInvoice({...newInvoice, clientId: e.target.value})}
                        className="w-full bg-surface border border-surface-bright py-4 px-6 rounded-industrial text-sm text-marble focus:border-primary outline-none uppercase"
                      >
                        <option value="">CHOOSE COUNTERPARTY</option>
                        {clients.map(c => (
                          <option key={c.id} value={c.id}>{c.name || c.businessName}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Link Project</label>
                      <select 
                        value={newInvoice.projectId}
                        onChange={e => setNewInvoice({...newInvoice, projectId: e.target.value})}
                        className="w-full bg-surface border border-surface-bright py-4 px-6 rounded-industrial text-sm text-marble focus:border-primary outline-none uppercase"
                      >
                        <option value="">GENERAL BILLING</option>
                        {projects.map(p => (
                          <option key={p.id} value={p.id}>{p.title}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Total Amount (₹)</label>
                    <input 
                      type="number" 
                      required
                      value={newInvoice.total_amount}
                      onChange={e => setNewInvoice({...newInvoice, total_amount: e.target.value})}
                      placeholder="ENTER TRANSACTION VALUE"
                      className="w-full bg-surface border border-surface-bright py-4 px-6 rounded-industrial text-sm text-marble focus:border-primary outline-none uppercase"
                    />
                  </div>

                  <button 
                    type="submit" 
                    disabled={creating}
                    className="btn-primary w-full py-5 flex items-center justify-center gap-3 group overflow-hidden relative"
                  >
                    {creating ? <Loader2 size={20} className="animate-spin" /> : <TrendingUp size={20} />}
                    <span className="text-sm font-bold tracking-[0.2em]">{creating ? 'RECONCILING...' : 'COMMIT TRANSACTION'}</span>
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-white/10 to-primary/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Transaction Detail Modal */}
      <AnimatePresence>
        {selectedInvoice && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center px-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedInvoice(null)}
              className="absolute inset-0 bg-surface/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-xl card bg-surface-container relative z-10 p-0 overflow-hidden border-primary/20"
            >
              <div className="h-32 bg-gradient-to-r from-primary/10 to-transparent p-8 flex items-end justify-between">
                <div>
                  <p className="text-[10px] font-bold text-primary uppercase tracking-[0.4em] mb-1">Financial Intelligence Dossier</p>
                  <h3 className="text-2xl font-bold text-marble uppercase">{selectedInvoice.invoiceNumber}</h3>
                </div>
                <button 
                  onClick={() => setSelectedInvoice(null)}
                  className="absolute top-8 right-8 text-marble/20 hover:text-marble transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-8 space-y-8">
                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Counterparty</p>
                      <p className="text-sm font-bold text-marble">{selectedInvoice.client?.name || selectedInvoice.client?.businessName || 'GENERIC CLIENT'}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Allocated Project</p>
                      <p className="text-sm font-bold text-primary">{selectedInvoice.project?.title || 'GENERAL SERVICES'}</p>
                    </div>
                  </div>
                  <div className="space-y-4 text-right">
                    <div className="space-y-1">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Total Transaction Value</p>
                      <p className="text-xl font-bold text-marble">₹{(selectedInvoice.total_amount || 0).toLocaleString()}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Settlement Status</p>
                      <p className={`text-[10px] font-bold uppercase tracking-widest ${
                        selectedInvoice.payment_status === 'PAID' ? 'text-success' : 'text-error'
                      }`}>{selectedInvoice.payment_status}</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-industrial bg-surface border border-surface-bright flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <ShieldCheck size={16} className="text-success" />
                    <span className="text-[10px] font-bold text-marble/40 uppercase tracking-widest">Secure Ledger Entry: Verified</span>
                  </div>
                  <span className="text-[10px] font-mono text-marble/20">UUID: {selectedInvoice.id}</span>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 rounded-industrial border border-surface-bright text-center space-y-1">
                    <p className="text-[8px] font-bold opacity-40 uppercase">Net Paid</p>
                    <p className="text-xs font-bold text-success uppercase">₹{(selectedInvoice.paid_amount || 0).toLocaleString()}</p>
                  </div>
                  <div className="p-4 rounded-industrial border border-surface-bright text-center space-y-1">
                    <p className="text-[8px] font-bold opacity-40 uppercase">Balance Due</p>
                    <p className="text-xs font-bold text-error uppercase">₹{(selectedInvoice.balance_due || 0).toLocaleString()}</p>
                  </div>
                  <div className="p-4 rounded-industrial border border-surface-bright text-center space-y-1">
                    <p className="text-[8px] font-bold opacity-40 uppercase">Tax Schema</p>
                    <p className="text-xs font-bold text-primary uppercase">IGST 18%</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  {selectedInvoice.payment_status !== 'PAID' && (
                    <button 
                      onClick={() => {
                        handleMarkAsPaid(selectedInvoice.id, selectedInvoice.balance_due);
                        setSelectedInvoice(null);
                      }}
                      className="btn-primary flex-1 py-4 flex items-center justify-center gap-2"
                    >
                      <Banknote size={18} /> SETTLE FULL BALANCE
                    </button>
                  )}
                  <button 
                    onClick={() => setSelectedInvoice(null)}
                    className="btn-secondary px-8 py-4 uppercase text-[10px] font-bold tracking-widest"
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

export default Finance;
