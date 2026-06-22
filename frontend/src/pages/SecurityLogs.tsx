import React, { useEffect, useState } from 'react';
import { Shield, Clock, Search, Filter, ShieldAlert, Globe, User, Info, Eye, Trash2, X, AlertCircle, Calendar, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

const SecurityLogs = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLog, setSelectedLog] = useState<any>(null);
  const [clearing, setClearing] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const response = await api.get('/security/audit/logs');
      setLogs(response.data);
    } catch (error) {
      console.error('Failed to fetch audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClearLogs = async () => {
    if (!window.confirm('CRITICAL: This will permanently delete all security audit logs from the ledger. Are you sure?')) return;
    setClearing(true);
    try {
      await api.post('/security/audit/clear');
      setLogs([]);
      setMessage({ text: 'Ledger Purged Successfully', type: 'success' });
    } catch (error: any) {
      console.error('Failed to clear logs:', error);
      setMessage({ text: error.response?.data?.message || 'Purge Failed', type: 'error' });
    } finally {
      setClearing(false);
      setTimeout(() => setMessage({ text: '', type: '' }), 5000);
    }
  };

  const getActionColor = (action: string) => {
    if (action.includes('FAILURE')) return 'text-error bg-error/10 border-error/20';
    if (action.includes('SUCCESS')) return 'text-success bg-success/10 border-success/20';
    if (action.includes('MFA')) return 'text-primary bg-primary/10 border-primary/20';
    return 'text-marble/60 bg-white/5 border-white/10';
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.user?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase());
    
    const logDate = new Date(log.createdAt);
    const matchesStartDate = !startDate || logDate >= new Date(startDate);
    const matchesEndDate = !endDate || logDate <= new Date(endDate + 'T23:59:59');

    return matchesSearch && matchesStartDate && matchesEndDate;
  });

  if (loading) return (
    <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
      <div className="w-12 h-12 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
      <p className="text-xs font-bold text-primary uppercase tracking-[0.3em]">Decoding Security Vault...</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
        <div>
          <h3 className="text-[10px] font-bold text-primary uppercase tracking-[0.4em] mb-1">Cyber-Security Office</h3>
          <h2 className="text-3xl font-bold text-marble">Security Audit Logs</h2>
          <p className="text-sm text-marble/40 mt-2 uppercase tracking-widest flex items-center gap-2 text-[10px]">
            <Shield size={14} className="text-primary/40" /> Forensic Trail of System-Wide Security Events
          </p>
        </div>


        <div className="flex flex-wrap items-center gap-4 w-full">
          <div className="relative flex-1 min-w-[300px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-marble/20" size={18} />
            <input 
              type="text" 
              placeholder="SEARCH LOGS, ACTIONS, OR USERS..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-surface border border-surface-bright py-4 pl-12 pr-4 rounded-industrial text-[10px] font-bold text-marble uppercase tracking-widest focus:border-primary outline-none transition-all placeholder:text-marble/10"
            />
          </div>
          
          <div className="flex items-center gap-3 bg-surface border border-surface-bright p-2 rounded-industrial">
            <Calendar className="text-primary/40 ml-2" size={14} />
            <input 
              type="date" 
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-transparent text-[10px] font-bold text-marble outline-none border-none p-2 uppercase"
            />
            <span className="text-marble/20">/</span>
            <input 
              type="date" 
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-transparent text-[10px] font-bold text-marble outline-none border-none p-2 uppercase"
            />
          </div>

          <button 
            onClick={handleClearLogs}
            disabled={clearing || logs.length === 0}
            className="btn-secondary !text-error hover:bg-error/5 border-error/10 hover:border-error/30 flex items-center justify-center gap-2 py-4 px-6"
          >
            <Trash2 size={16} /> 
            <span className="text-[10px] font-bold tracking-widest">{clearing ? 'PURGING...' : 'PURGE ALL RECORDS'}</span>
          </button>
        </div>
      </div>

      {message.text && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-industrial border flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest ${
            message.type === 'success' ? 'bg-success/10 border-success/20 text-success' : 'bg-error/10 border-error/20 text-error'
          }`}
        >
          {message.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          {message.text}
        </motion.div>
      )}

      <div className="card !p-0 border-surface-bright overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-surface-bright bg-white/5">
                <th className="px-8 py-4 text-left text-[10px] font-bold text-primary uppercase tracking-widest">Timestamp</th>
                <th className="px-8 py-4 text-left text-[10px] font-bold text-primary uppercase tracking-widest">Operator</th>
                <th className="px-8 py-4 text-left text-[10px] font-bold text-primary uppercase tracking-widest">Action</th>
                <th className="px-8 py-4 text-left text-[10px] font-bold text-primary uppercase tracking-widest">Event Details</th>
                <th className="px-8 py-4 text-left text-[10px] font-bold text-primary uppercase tracking-widest">Network Metadata</th>
                <th className="px-8 py-4 text-right text-[10px] font-bold text-primary uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredLogs.map((log, i) => (
                <motion.tr 
                  key={log.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="hover:bg-white/5 transition-colors group"
                >
                  <td className="px-8 py-6 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <Clock size={14} className="text-marble/20" />
                      <span className="text-[10px] font-mono text-marble/60">
                        {new Date(log.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-6 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary border border-primary/20">
                        {log.user?.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-marble">{log.user?.name}</p>
                        <p className="text-[8px] font-bold text-marble/30 uppercase">{log.user?.role}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 whitespace-nowrap">
                    <span className={`px-3 py-1 rounded-full text-[8px] font-bold tracking-widest border uppercase ${getActionColor(log.action)}`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <p className="text-[10px] text-marble/60 leading-relaxed max-w-md">
                      {log.details}
                    </p>
                  </td>
                  <td className="px-8 py-6 whitespace-nowrap">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-[8px] font-bold text-marble/40 uppercase tracking-widest">
                        <Globe size={10} /> IP: {log.ipAddress}
                      </div>
                      <div className="flex items-center gap-2 text-[8px] font-bold text-marble/20 uppercase tracking-widest truncate max-w-[150px]">
                        <Info size={10} /> {log.userAgent}
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <button 
                      onClick={() => setSelectedLog(log)}
                      className="p-2 bg-surface-bright/20 hover:bg-primary/10 text-marble/20 hover:text-primary transition-colors rounded-industrial border border-surface-bright hover:border-primary/20"
                      title="Inspect Event"
                    >
                      <Eye size={14} />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          {filteredLogs.length === 0 && (
            <div className="p-20 text-center">
              <ShieldAlert size={48} className="mx-auto text-marble/10 mb-4" />
              <p className="text-xs font-bold text-marble/40 uppercase tracking-widest">No security events found in the ledger</p>
            </div>
          )}
        </div>
      </div>

      {/* Log Detail Modal */}
      <AnimatePresence>
        {selectedLog && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center px-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedLog(null)}
              className="absolute inset-0 bg-surface/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-xl card bg-surface-container relative z-10 p-0 overflow-hidden border-primary/20"
            >
              <div className={`h-32 p-8 flex items-end justify-between ${getActionColor(selectedLog.action)} bg-opacity-5 border-b border-white/5`}>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.4em] mb-1 opacity-60">Security Event Forensic</p>
                  <h3 className="text-2xl font-bold uppercase">{selectedLog.action}</h3>
                </div>
                <button 
                  onClick={() => setSelectedLog(null)}
                  className="text-marble/20 hover:text-marble transition-colors mb-auto"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-8 space-y-8">
                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Initiator</p>
                      <p className="text-sm font-bold text-marble">{selectedLog.user?.name}</p>
                      <p className="text-[10px] text-marble/40 uppercase">{selectedLog.user?.email}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Network Source</p>
                      <p className="text-sm font-bold text-marble font-mono">{selectedLog.ipAddress}</p>
                    </div>
                  </div>
                  <div className="space-y-4 text-right">
                    <div className="space-y-1">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Timestamp</p>
                      <p className="text-sm font-bold text-marble">{new Date(selectedLog.createdAt).toLocaleString()}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Event ID</p>
                      <p className="text-[10px] font-mono text-marble/20">{selectedLog.id}</p>
                    </div>
                  </div>
                </div>

                <div className="p-6 rounded-industrial bg-surface border border-surface-bright space-y-3">
                  <p className="text-[8px] font-bold text-primary uppercase tracking-widest flex items-center gap-2">
                    <AlertCircle size={12} /> Detailed Payload
                  </p>
                  <p className="text-xs text-marble/80 leading-relaxed italic">
                    "{selectedLog.details}"
                  </p>
                </div>

                <div className="space-y-3">
                  <p className="text-[8px] font-bold text-marble/40 uppercase tracking-widest">User Agent Metadata</p>
                  <div className="p-4 rounded-industrial bg-surface-bright/5 border border-surface-bright text-[8px] font-mono text-marble/30 break-all leading-normal">
                    {selectedLog.userAgent}
                  </div>
                </div>

                <button 
                  onClick={() => setSelectedLog(null)}
                  className="w-full btn-secondary py-4 uppercase text-[10px] font-bold tracking-widest"
                >
                  CLOSE INSPECTION
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SecurityLogs;
