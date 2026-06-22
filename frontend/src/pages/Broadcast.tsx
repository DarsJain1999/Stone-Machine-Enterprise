import React, { useState, useEffect } from 'react';
import { 
  Megaphone, Send, Clock, Users, Shield, 
  Info, AlertCircle, CheckCircle2, History,
  Filter, Trash2, Loader2, Search, ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

const Broadcast = () => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState('INFO');
  const [target, setTarget] = useState('ALL');
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [status, setStatus] = useState({ text: '', type: '' });

  const types = [
    { value: 'INFO', label: 'Information', icon: Info, color: 'text-primary' },
    { value: 'SUCCESS', label: 'Success', icon: CheckCircle2, color: 'text-success' },
    { value: 'WARNING', label: 'Warning', icon: AlertCircle, color: 'text-warning' },
    { value: 'ERROR', label: 'Critical', icon: AlertCircle, color: 'text-error' },
  ];

  const targets = [
    { value: 'ALL', label: 'Everyone' },
    { value: 'CUSTOMER', label: 'Customers Only' },
    { value: 'OPERATIONS', label: 'Operations Team' },
    { value: 'FINANCE', label: 'Finance Department' },
    { value: 'MANAGER', label: 'Management' },
    { value: 'ADMIN', label: 'Administrators' },
  ];

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await api.get('/admin/broadcast/history');
      setHistory(response.data);
    } catch (error) {
      console.error('Failed to fetch broadcast history:', error);
    } finally {
      setFetching(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !message) return;

    setLoading(true);
    try {
      await api.post('/admin/broadcast', { title, message, type, target });
      setStatus({ text: 'Broadcast Dispatched Successfully', type: 'success' });
      setTitle('');
      setMessage('');
      fetchHistory();
    } catch (error) {
      setStatus({ text: 'Failed to Send Broadcast', type: 'error' });
    } finally {
      setLoading(false);
      setTimeout(() => setStatus({ text: '', type: '' }), 5000);
    }
  };

  const getStatusColor = (type: string) => {
    switch (type) {
      case 'SUCCESS': return 'text-success bg-success/10 border-success/20';
      case 'WARNING': return 'text-warning bg-warning/10 border-warning/20';
      case 'ERROR': return 'text-error bg-error/10 border-error/20';
      default: return 'text-primary bg-primary/10 border-primary/20';
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h3 className="text-[10px] font-bold text-primary uppercase tracking-[0.4em] mb-1">Global Communication</h3>
          <h2 className="text-3xl font-bold text-marble uppercase">Broadcast Command</h2>
          <p className="text-sm text-marble/40 mt-2 uppercase tracking-widest flex items-center gap-2 text-[10px]">
            <Megaphone size={14} className="text-primary/40" /> Site-Wide Administrative Message Distribution
          </p>
        </div>

        <AnimatePresence>
          {status.text && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`flex items-center gap-3 px-6 py-3 rounded-industrial text-xs font-bold border ${
                status.type === 'success' ? 'bg-success/10 text-success border-success/20' : 'bg-error/10 text-error border-error/20'
              }`}
            >
              {status.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
              {status.text}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Drafting Station */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card space-y-8">
            <div className="flex items-center gap-3 border-b border-surface-bright pb-6">
              <div className="w-10 h-10 bg-primary/10 rounded-industrial flex items-center justify-center text-primary">
                <Send size={20} />
              </div>
              <div>
                <h4 className="text-lg font-bold text-marble">Compose Message</h4>
                <p className="text-[10px] text-marble/40 uppercase tracking-widest">Prepare industrial-grade announcement</p>
              </div>
            </div>

            <form onSubmit={handleSend} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest">Message Priority</label>
                  <div className="grid grid-cols-2 gap-2">
                    {types.map((t) => (
                      <button
                        key={t.value}
                        type="button"
                        onClick={() => setType(t.value)}
                        className={`flex items-center gap-3 p-3 border rounded-industrial transition-all ${
                          type === t.value ? 'border-primary bg-primary/5' : 'border-surface-bright hover:border-marble/20'
                        }`}
                      >
                        <t.icon size={14} className={t.color} />
                        <span className={`text-[10px] font-bold uppercase tracking-widest ${type === t.value ? 'text-marble' : 'text-marble/40'}`}>
                          {t.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest">Target Demographic</label>
                  <select 
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                    className="w-full bg-surface border border-surface-bright p-3 rounded-industrial text-[10px] text-marble font-bold uppercase tracking-widest outline-none focus:border-primary transition-all"
                  >
                    {targets.map(t => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest">Broadcast Title</label>
                <input 
                  type="text" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., SYSTEM MAINTENANCE SCHEDULED"
                  className="w-full bg-surface border border-surface-bright p-4 rounded-industrial text-[12px] font-bold text-marble uppercase tracking-widest outline-none focus:border-primary transition-all placeholder:text-marble/10"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest">Announcement Payload</label>
                <textarea 
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Enter message details here..."
                  rows={6}
                  className="w-full bg-surface border border-surface-bright p-4 rounded-industrial text-[12px] text-marble uppercase tracking-widest outline-none focus:border-primary transition-all placeholder:text-marble/10 resize-none"
                />
              </div>

              <div className="pt-4 flex justify-end">
                <button 
                  type="submit"
                  disabled={loading || !title || !message}
                  className="btn-primary flex items-center gap-3 px-8 py-4 group"
                >
                  {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />}
                  <span className="text-[12px] font-bold tracking-[0.2em]">DISPATCH BROADCAST</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Live History */}
        <div className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h4 className="text-xs font-bold text-primary uppercase tracking-widest flex items-center gap-2">
              <History size={14} /> Transmission Log
            </h4>
            <span className="text-[8px] font-bold text-marble/20 uppercase tracking-widest">Recent 50</span>
          </div>

          <div className="card !p-0 border-surface-bright bg-black overflow-hidden flex flex-col h-[650px]">
            <div className="overflow-y-auto custom-scrollbar flex-1">
              {fetching ? (
                <div className="h-full flex items-center justify-center">
                  <Loader2 size={24} className="text-primary/20 animate-spin" />
                </div>
              ) : history.length > 0 ? (
                history.map((log, i) => (
                  <motion.div 
                    key={log.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="p-6 border-b border-surface-bright/30 hover:bg-white/5 transition-all group"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest border ${getStatusColor(log.type)}`}>
                        {log.type}
                      </span>
                      <span className="text-[8px] font-mono text-marble/20 uppercase">
                        {new Date(log.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h5 className="text-sm font-bold text-marble mb-1 group-hover:text-primary transition-colors">{log.title}</h5>
                    <p className="text-[10px] text-marble/40 line-clamp-2 uppercase leading-relaxed mb-4">{log.message}</p>
                    
                    <div className="flex items-center justify-between pt-4 border-t border-white/5">
                      <div className="flex items-center gap-2">
                        <Users size={10} className="text-marble/20" />
                        <span className="text-[8px] font-bold text-marble/30 uppercase tracking-widest">Target: {log.target}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Shield size={10} className="text-marble/20" />
                        <span className="text-[8px] font-bold text-marble/30 uppercase tracking-widest">{log.sender?.name}</span>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center gap-4 opacity-20">
                  <Megaphone size={48} />
                  <p className="text-[10px] font-bold uppercase tracking-widest">No transmissions recorded</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Broadcast;
