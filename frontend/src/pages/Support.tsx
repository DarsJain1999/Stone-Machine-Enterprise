import React, { useState, useEffect } from 'react';
import { Phone, MessageSquare, Ticket, BookOpen,
  ShieldCheck, Clock, MapPin, ArrowRight, Radio, ShieldAlert,
  Headset, Activity, X, Send, Loader2, CheckCircle2,
  Search, Tag, Eye, ChevronDown, ChevronUp, Filter,
  AlertTriangle, BarChart2, FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import SupportChat from '../components/SupportChat';
import AdminChatManager from '../components/AdminChatManager';

const CATEGORIES = ['ALL', 'GENERAL', 'OPERATIONS', 'BILLING', 'SAFETY', 'MAINTENANCE'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

const priorityColor: Record<string, string> = {
  LOW: 'text-marble border-marble/20 bg-marble/5',
  MEDIUM: 'text-primary border-primary/20 bg-primary/5',
  HIGH: 'text-warning border-warning/20 bg-warning/5',
  CRITICAL: 'text-error border-error/20 bg-error/5',
};

const statusColor: Record<string, string> = {
  OPEN: 'text-primary',
  IN_PROGRESS: 'text-warning',
  RESOLVED: 'text-success',
  CLOSED: 'text-marble/40',
};

const Support = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  // Modal state
  const [isTicketOpen, setIsTicketOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [ticketId, setTicketId] = useState('');
  const [form, setForm] = useState({ subject: '', message: '', priority: 'MEDIUM', category: 'GENERAL' });

  // Knowledge base state
  const [articles, setArticles] = useState<any[]>([]);
  const [artLoading, setArtLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [search, setSearch] = useState('');
  const [expandedArticle, setExpandedArticle] = useState<string | null>(null);
  const [articleContent, setArticleContent] = useState<Record<string, string>>({});

  // My tickets state
  const [myTickets, setMyTickets] = useState<any[]>([]);
  const [ticketsLoading, setTicketsLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const fetchArticles = async () => {
    setArtLoading(true);
    try {
      const params: any = {};
      if (selectedCategory !== 'ALL') params.category = selectedCategory;
      if (search) params.search = search;
      const res = await api.get('/support/knowledge', { params });
      setArticles(res.data);
    } catch {
      setArticles([]);
    } finally {
      setArtLoading(false);
    }
  };

  const fetchMyTickets = async () => {
    setTicketsLoading(true);
    try {
      const res = await api.get('/support/tickets/my');
      setMyTickets(res.data);
    } catch {
      setMyTickets([]);
    } finally {
      setTicketsLoading(false);
    }
  };

  useEffect(() => { fetchArticles(); }, [selectedCategory, search]);
  useEffect(() => { fetchMyTickets(); }, [submitted]);

  const handleExpandArticle = async (slug: string) => {
    if (expandedArticle === slug) { setExpandedArticle(null); return; }
    setExpandedArticle(slug);
    if (!articleContent[slug]) {
      try {
        const res = await api.get(`/support/knowledge/${slug}`);
        setArticleContent(prev => ({ ...prev, [slug]: res.data.content }));
      } catch {}
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/support/tickets', form);
      setTicketId(res.data.ticket.ticketNumber);
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setIsTicketOpen(false);
        setForm({ subject: '', message: '', priority: 'MEDIUM', category: 'GENERAL' });
        setTicketId('');
      }, 4000);
    } catch {
      alert('Failed to submit request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSeedKB = async () => {
    setSeeding(true);
    try {
      const res = await api.post('/support/knowledge/seed');
      alert(res.data.message);
      fetchArticles();
    } catch {
      alert('Seed failed');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-12 max-w-6xl mx-auto pb-12">

      {/* Hero */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8 relative overflow-hidden p-12 border border-primary/20 rounded-industrial bg-gradient-to-br from-primary/5 to-transparent">
        <div className="absolute top-0 right-0 p-12 opacity-5"><Headset size={300} /></div>
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-12 h-px bg-primary" />
            <span className="text-[10px] font-bold text-primary uppercase tracking-[0.4em]">Elite Response Team</span>
          </div>
          <h1 className="text-5xl font-bold text-marble tracking-tight uppercase">Support Centre</h1>
          <p className="text-[10px] text-marble/60 leading-relaxed uppercase tracking-widest max-w-2xl">
            Priority support for enterprise operations. Browse the knowledge repository or raise a support request.
          </p>
        </div>
        <div className="relative z-10 card !p-6 border-primary/40 bg-surface-bright/20 backdrop-blur-md">
          <div className="flex items-center gap-4 mb-4">
            <ShieldCheck size={24} className="text-primary" />
            <div>
              <p className="text-[8px] font-bold text-marble/40 uppercase tracking-widest">Verified User</p>
              <p className="text-xs font-bold text-marble">SM-{user?.id?.slice(0, 8).toUpperCase()} • {user?.role}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 pt-4 border-t border-white/5">
            <Radio size={14} className="text-success animate-pulse" />
            <span className="text-[10px] font-bold text-success uppercase tracking-widest">Priority Access Channel Active</span>
          </div>
        </div>
      </div>

      {/* Support Channels */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { icon: Phone, title: 'Direct Support Line', sub: 'Technical Resolution', desc: 'Speak directly with a senior engineer for immediate assistance.', action: 'Call Support' },
          { icon: MessageSquare, title: 'Live Chat', sub: 'Operational Guidance', desc: 'Real-time guidance for field teams and control room operators.', action: 'Start Chat', onClick: () => setIsChatOpen(true) },
          { icon: Ticket, title: 'Support Request', sub: 'Scheduling & Inquiries', desc: 'Log detailed requests for non-critical enterprise scheduling.', action: 'Generate Request', onClick: () => setIsTicketOpen(true) },
        ].map((ch, i) => (
          <motion.div key={ch.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            onClick={ch.onClick}
            className="group card hover:border-primary transition-all duration-500 cursor-pointer p-8 space-y-8 bg-surface-container/50">
            <div className="w-16 h-16 bg-primary/10 text-primary rounded-industrial flex items-center justify-center group-hover:scale-110 group-hover:bg-primary group-hover:text-surface transition-all duration-500">
              <ch.icon size={32} />
            </div>
            <div>
              <span className="text-[8px] font-bold text-primary uppercase tracking-[0.2em]">{ch.sub}</span>
              <h3 className="text-xl font-bold text-marble mb-4 mt-1">{ch.title}</h3>
              <p className="text-xs text-marble/60 leading-relaxed min-h-[48px]">{ch.desc}</p>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-bold text-primary uppercase tracking-[0.3em] group-hover:gap-4 transition-all pt-4 border-t border-white/5">
              {ch.action} <ArrowRight size={14} />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Admin Chat Management */}
      {isAdmin && (
        <div className="space-y-6 pt-12 border-t border-surface-bright">
          <div className="flex flex-col space-y-2">
            <h3 className="text-2xl font-bold text-marble uppercase">Ops Communication Deck</h3>
            <p className="text-[10px] text-primary font-bold uppercase tracking-[0.3em]">Real-Time Support Oversight</p>
          </div>
          <AdminChatManager />
        </div>
      )}

      {/* Knowledge Repository */}
      <div className="space-y-6 pt-12 border-t border-surface-bright">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h4 className="text-xs font-bold text-primary uppercase tracking-widest flex items-center gap-2">
            <BookOpen size={16} /> Knowledge Repository
          </h4>
          <div className="flex items-center gap-3">
            {isAdmin && (
              <button onClick={handleSeedKB} disabled={seeding}
                className="text-[10px] font-bold text-marble/40 hover:text-primary border border-surface-bright px-4 py-2 rounded-industrial transition-colors flex items-center gap-2">
                {seeding ? <Loader2 size={12} className="animate-spin" /> : <FileText size={12} />}
                Seed Articles
              </button>
            )}
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-marble/20" />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search articles..."
                className="bg-surface border border-surface-bright pl-9 pr-4 py-2 rounded-industrial text-[10px] text-marble outline-none focus:border-primary transition-all w-48 uppercase tracking-widest placeholder:text-marble/20" />
            </div>
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex gap-2 flex-wrap">
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setSelectedCategory(cat)}
              className={`text-[9px] font-bold uppercase tracking-widest px-4 py-2 rounded-industrial border transition-all ${selectedCategory === cat ? 'bg-primary text-surface border-primary' : 'border-surface-bright text-marble/40 hover:text-primary hover:border-primary'}`}>
              {cat}
            </button>
          ))}
        </div>

        {artLoading ? (
          <div className="flex items-center justify-center py-16 gap-3">
            <Loader2 size={20} className="animate-spin text-primary" />
            <span className="text-[10px] font-bold text-marble/40 uppercase tracking-widest">Loading Articles...</span>
          </div>
        ) : articles.length === 0 ? (
          <div className="text-center py-16 card border-surface-bright">
            <BookOpen size={40} className="text-marble/10 mx-auto mb-4" />
            <p className="text-marble/40 text-[10px] uppercase tracking-widest">No articles found.</p>
            {isAdmin && <p className="text-marble/20 text-[9px] uppercase tracking-widest mt-2">Click "Seed Articles" to populate the knowledge base.</p>}
          </div>
        ) : (
          <div className="space-y-3">
            {articles.map((article, i) => (
              <motion.div key={article.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className="card border-surface-bright bg-surface-container/30 overflow-hidden">
                <div className="flex items-start justify-between p-6 cursor-pointer gap-4"
                  onClick={() => handleExpandArticle(article.slug)}>
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className={`text-[8px] font-bold px-2 py-0.5 rounded border ${
                        article.category === 'SAFETY' ? 'text-error border-error/20 bg-error/5' :
                        article.category === 'BILLING' ? 'text-primary border-primary/20 bg-primary/5' :
                        article.category === 'OPERATIONS' ? 'text-success border-success/20 bg-success/5' :
                        'text-marble/40 border-marble/10 bg-marble/5'
                      } uppercase tracking-widest`}>{article.category}</span>
                      <span className="text-[8px] text-marble/20 uppercase tracking-widest flex items-center gap-1">
                        <Eye size={10} /> {article.views} views
                      </span>
                    </div>
                    <h5 className="text-base font-bold text-marble group-hover:text-primary transition-colors">{article.title}</h5>
                    <p className="text-[10px] text-marble/50 leading-relaxed">{article.summary}</p>
                    {article.tags && (
                      <div className="flex gap-1 flex-wrap pt-1">
                        {article.tags.split(',').map((tag: string) => (
                          <span key={tag} className="text-[8px] text-primary/60 bg-primary/5 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <Tag size={8} />{tag.trim()}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="text-marble/20 shrink-0 mt-1">
                    {expandedArticle === article.slug ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </div>
                </div>

                <AnimatePresence>
                  {expandedArticle === article.slug && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }}>
                      <div className="px-6 pb-6 border-t border-surface-bright/50 pt-4">
                        {articleContent[article.slug] ? (
                          <div className="text-[11px] text-marble/70 leading-loose whitespace-pre-wrap font-mono bg-surface/50 p-4 rounded-industrial border border-surface-bright/30">
                            {articleContent[article.slug]}
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 py-4">
                            <Loader2 size={14} className="animate-spin text-primary" />
                            <span className="text-[10px] text-marble/40 uppercase tracking-widest">Loading content...</span>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* My Tickets */}
      <div className="space-y-6 pt-12 border-t border-surface-bright">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-primary uppercase tracking-widest flex items-center gap-2">
            <BarChart2 size={16} /> My Support Requests
          </h4>
          <button onClick={() => setIsTicketOpen(true)}
            className="btn-primary text-[10px] py-2 px-4 flex items-center gap-2">
            <Ticket size={14} /> New Request
          </button>
        </div>

        {ticketsLoading ? (
          <div className="flex items-center gap-2 py-8">
            <Loader2 size={16} className="animate-spin text-primary" />
            <span className="text-[10px] text-marble/40 uppercase tracking-widest">Loading requests...</span>
          </div>
        ) : myTickets.length === 0 ? (
          <div className="card border-surface-bright text-center py-12">
            <Ticket size={32} className="text-marble/10 mx-auto mb-3" />
            <p className="text-marble/40 text-[10px] uppercase tracking-widest">No support requests yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {myTickets.map((ticket, i) => (
              <motion.div key={ticket.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                className="card border-surface-bright bg-surface-container/20 p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-[9px] font-mono font-bold text-primary">{ticket.ticketNumber}</span>
                      <span className={`text-[8px] font-bold px-2 py-0.5 rounded border uppercase tracking-widest ${priorityColor[ticket.priority] || 'text-marble'}`}>{ticket.priority}</span>
                      <span className={`text-[9px] font-bold uppercase tracking-widest ${statusColor[ticket.status] || 'text-marble'}`}>{ticket.status.replace('_', ' ')}</span>
                    </div>
                    <p className="text-sm font-bold text-marble">{ticket.subject}</p>
                    <p className="text-[10px] text-marble/40 leading-relaxed">{ticket.message.slice(0, 120)}{ticket.message.length > 120 ? '...' : ''}</p>
                    {ticket.response && (
                      <div className="mt-2 p-3 bg-success/5 border border-success/20 rounded-industrial">
                        <p className="text-[8px] font-bold text-success uppercase tracking-widest mb-1">Team Response</p>
                        <p className="text-[10px] text-marble/70">{ticket.response}</p>
                      </div>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[8px] text-marble/20 uppercase tracking-widest">
                      {new Date(ticket.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </p>
                    <p className="text-[8px] text-marble/20 uppercase tracking-widest">{ticket.category}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* SLA Metrics */}
      <div className="space-y-6 pt-12 border-t border-surface-bright">
        <h4 className="text-xs font-bold text-primary uppercase tracking-widest flex items-center gap-2">
          <Activity size={16} /> Service Level Metrics
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { icon: Clock, label: 'Response Target', val: 'UNDER 15 MINUTES', sub: 'Priority Queue T1' },
            { icon: MapPin, label: 'Central Command', val: 'ZURICH OPS CENTER', sub: 'Global HQ • 24/7' },
            { icon: ShieldCheck, label: 'Security Grade', val: 'TIER-1 ARCHITECTURAL', sub: 'Encrypted Comms' },
          ].map(sla => (
            <div key={sla.label} className="flex items-center justify-between p-6 bg-surface-bright/30 rounded-industrial border border-surface-bright/50">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                  <sla.icon size={20} />
                </div>
                <div>
                  <p className="text-[8px] font-bold text-marble/40 uppercase tracking-widest mb-1">{sla.label}</p>
                  <p className="text-[10px] font-bold text-marble uppercase tracking-widest">{sla.val}</p>
                </div>
              </div>
              <span className="text-[10px] font-mono text-primary font-bold">{sla.sub}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Emergency Section */}
      <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
        className="card border-error/40 bg-error/5 p-12 flex flex-col md:flex-row justify-between items-center gap-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-error/40 to-transparent" />
        <div className="flex items-center gap-8 relative z-10">
          <div className="w-16 h-16 bg-error/10 text-error rounded-full flex items-center justify-center animate-pulse border border-error/20">
            <ShieldAlert size={32} />
          </div>
          <div>
            <h4 className="text-2xl font-bold text-marble uppercase">Emergency Override</h4>
            <p className="text-[10px] text-marble/40 uppercase tracking-widest mt-2">Only initiate for catastrophic structural or machinery failure.</p>
          </div>
        </div>
        <button className="relative z-10 text-xs font-bold text-error border-2 border-error/40 px-12 py-4 rounded-industrial hover:bg-error hover:text-white transition-all uppercase tracking-[0.3em] active:scale-95">
          Initiate Override
        </button>
      </motion.div>

      {/* Generate Request Modal */}
      <AnimatePresence>
        {isTicketOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center px-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsTicketOpen(false)}
              className="absolute inset-0 bg-surface/80 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-xl card bg-surface-container relative z-10 p-10 border-primary/20">
              <button onClick={() => setIsTicketOpen(false)} className="absolute top-8 right-8 text-marble/20 hover:text-marble transition-colors">
                <X size={24} />
              </button>

              {submitted ? (
                <div className="py-12 text-center space-y-6">
                  <div className="w-20 h-20 bg-success/10 text-success rounded-full flex items-center justify-center mx-auto border border-success/20">
                    <CheckCircle2 size={40} />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold text-marble uppercase">Request Submitted</h3>
                    <p className="text-xs text-marble/40 uppercase tracking-widest leading-relaxed">
                      Your support request has been logged successfully.<br />
                      Tracking ID: <span className="text-primary font-bold">{ticketId}</span>
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-8">
                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold text-marble uppercase">Generate Request</h3>
                    <p className="text-[10px] text-primary font-bold uppercase tracking-[0.3em]">Log Support Entry</p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Subject</label>
                      <input type="text" required value={form.subject} onChange={e => setForm({...form, subject: e.target.value})}
                        placeholder="Describe the issue or inquiry"
                        className="w-full bg-surface border border-surface-bright py-4 px-6 rounded-industrial text-sm text-marble focus:border-primary outline-none uppercase placeholder:text-marble/10" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Priority</label>
                        <select value={form.priority} onChange={e => setForm({...form, priority: e.target.value})}
                          className="w-full bg-surface border border-surface-bright py-4 px-4 rounded-industrial text-sm text-marble focus:border-primary outline-none uppercase appearance-none">
                          <option value="LOW">Low</option>
                          <option value="MEDIUM">Medium</option>
                          <option value="HIGH">High</option>
                          <option value="CRITICAL">Critical</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Category</label>
                        <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}
                          className="w-full bg-surface border border-surface-bright py-4 px-4 rounded-industrial text-sm text-marble focus:border-primary outline-none uppercase appearance-none">
                          <option value="GENERAL">General</option>
                          <option value="BILLING">Billing</option>
                          <option value="TECHNICAL">Technical</option>
                          <option value="OPERATIONAL">Operational</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Details</label>
                      <textarea required rows={4} value={form.message} onChange={e => setForm({...form, message: e.target.value})}
                        placeholder="Provide a detailed description of the issue"
                        className="w-full bg-surface border border-surface-bright py-4 px-6 rounded-industrial text-sm text-marble focus:border-primary outline-none uppercase placeholder:text-marble/10 resize-none" />
                    </div>

                    <button type="submit" disabled={loading}
                      className="btn-primary w-full py-5 flex items-center justify-center gap-3 group overflow-hidden relative">
                      {loading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
                      <span className="text-sm font-bold tracking-[0.2em]">{loading ? 'SUBMITTING...' : 'SUBMIT REQUEST'}</span>
                      <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-white/10 to-primary/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                    </button>
                  </form>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <SupportChat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </div>
  );
};

export default Support;
