import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Clock, MessageSquare, Paperclip, Send, 
  CheckCircle2, AlertCircle, User, Calendar, Tag,
  History, ShieldCheck, Loader2, Download, MoreHorizontal, FileText
} from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const RequirementDetail = () => {
  const { user } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const [requirement, setRequirement] = useState<any>(null);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [commenting, setCommenting] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const fetchDetail = async () => {
    try {
      const res = await api.get(`/requirements/${id}`);
      setRequirement(res.data);
    } catch (error) {
      console.error('Failed to fetch detail');
      navigate('/requirements');
    } finally {
      setLoading(false);
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setCommenting(true);
    try {
      await api.post(`/requirements/${id}/comment`, { content: newComment });
      setNewComment('');
      fetchDetail();
    } catch (error) {
      alert('Failed to post comment');
    } finally {
      setCommenting(false);
    }
  };

  const updateStatus = async (newStatus: string) => {
    setStatusLoading(true);
    try {
      await api.patch(`/requirements/${id}/status`, { status: newStatus });
      fetchDetail();
    } catch (error) {
      alert('Failed to update status');
    } finally {
      setStatusLoading(false);
    }
  };

  if (loading) return (
    <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
      <Loader2 size={32} className="text-primary animate-spin" />
      <p className="text-xs font-bold text-primary uppercase tracking-[0.3em]">Deciphering Encrypted Payload...</p>
    </div>
  );

  const statusSteps = ['SUBMITTED', 'REVIEW', 'IN_PROGRESS', 'COMPLETED'];
  const currentStepIndex = statusSteps.indexOf(requirement.status);

  return (
    <div className="space-y-8 pb-20">
      {/* Header & Status Stepper */}
      <div className="card !p-10 border-surface-bright relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
        
        <div className="flex flex-col lg:flex-row justify-between items-start gap-8 relative z-10">
          <div className="space-y-4">
            <button 
              onClick={() => navigate('/requirements')}
              className="flex items-center gap-2 text-[10px] font-bold text-marble/40 hover:text-primary transition-colors uppercase tracking-widest"
            >
              <ArrowLeft size={14} /> Back to Requirements
            </button>
            <div className="flex items-center gap-4">
              <h2 className="text-4xl font-black text-marble">{requirement.title}</h2>
              <span className={`px-4 py-1.5 rounded-full border text-[10px] font-black tracking-[0.2em] uppercase ${
                requirement.status === 'COMPLETED' ? 'text-success border-success/30 bg-success/5' : 'text-primary border-primary/30 bg-primary/5'
              }`}>
                {requirement.status}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-6 text-[10px] font-bold uppercase tracking-widest text-marble/40">
              <span className="flex items-center gap-2"><User size={14} /> {requirement.user?.name}</span>
              <span className="flex items-center gap-2"><Calendar size={14} /> Submitted: {new Date(requirement.createdAt).toLocaleDateString()}</span>
              <span className="flex items-center gap-2"><Tag size={14} /> Priority: <span className={requirement.priority === 'URGENT' ? 'text-error' : 'text-marble'}>{requirement.priority}</span></span>
            </div>
          </div>

          {/* Manager Controls */}
          <div className="flex gap-4">
            {requirement.status !== 'COMPLETED' && user?.role === 'ADMIN' && (
              <div className="flex gap-2">
                <button 
                  onClick={() => updateStatus('REVIEW')}
                  disabled={statusLoading}
                  className="px-4 py-2 rounded bg-surface border border-surface-bright text-[8px] font-bold text-marble hover:border-warning/50 hover:text-warning transition-all uppercase"
                >
                  Mark Review
                </button>
                <button 
                  onClick={() => updateStatus('IN_PROGRESS')}
                  disabled={statusLoading}
                  className="px-4 py-2 rounded bg-surface border border-surface-bright text-[8px] font-bold text-marble hover:border-secondary/50 hover:text-secondary transition-all uppercase"
                >
                  Approve Execution
                </button>
                <button 
                  onClick={() => updateStatus('COMPLETED')}
                  disabled={statusLoading}
                  className="px-4 py-2 rounded bg-primary text-surface text-[8px] font-bold hover:bg-success hover:shadow-lg hover:shadow-success/20 transition-all uppercase"
                >
                  Finalize Completion
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Visual Progress Tracker */}
        <div className="mt-12 pt-12 border-t border-surface-bright">
          <div className="flex justify-between items-center relative">
            <div className="absolute top-1/2 left-0 w-full h-[2px] bg-surface-bright -translate-y-1/2 z-0" />
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${(currentStepIndex / (statusSteps.length - 1)) * 100}%` }}
              className="absolute top-1/2 left-0 h-[2px] bg-primary -translate-y-1/2 z-1"
            />
            
            {statusSteps.map((step, i) => (
              <div key={step} className="relative z-10 flex flex-col items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${
                  i <= currentStepIndex ? 'bg-primary border-primary text-surface shadow-lg shadow-primary/20' : 'bg-surface border-surface-bright text-marble/20'
                }`}>
                  {i < currentStepIndex ? <CheckCircle2 size={20} /> : i === currentStepIndex ? <Clock size={20} className="animate-spin-slow" /> : <span>{i + 1}</span>}
                </div>
                <span className={`text-[10px] font-black tracking-widest uppercase transition-colors ${i <= currentStepIndex ? 'text-primary' : 'text-marble/20'}`}>
                  {step.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content: Description & Attachments */}
        <div className="lg:col-span-2 space-y-8">
          <div className="card p-10">
            <h4 className="text-xs font-black text-marble uppercase tracking-[0.3em] mb-8 flex items-center gap-2">
              <FileText size={16} className="text-primary" /> Technical Specifications
            </h4>
            <div className="prose prose-invert max-w-none">
              <p className="text-marble/80 text-sm leading-relaxed whitespace-pre-wrap uppercase tracking-widest font-medium">
                {requirement.description}
              </p>
            </div>
            
            {requirement.attachments?.length > 0 && (
              <div className="mt-12 pt-12 border-t border-surface-bright">
                <h4 className="text-[10px] font-black text-marble/40 uppercase tracking-widest mb-6">Linked Documentation</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {requirement.attachments.map((file: any) => (
                    <div key={file.id} className="p-4 rounded-industrial border border-surface-bright bg-white/5 flex items-center justify-between group hover:border-primary/30 transition-all">
                      <div className="flex items-center gap-4">
                        <div className="p-2 rounded bg-primary/10 text-primary">
                          <Paperclip size={18} />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-marble truncate max-w-[150px]">{file.fileName}</p>
                          <p className="text-[8px] text-marble/30 uppercase">{file.fileType}</p>
                        </div>
                      </div>
                      <button className="p-2 text-marble/20 hover:text-primary transition-colors">
                        <Download size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Collaborative Timeline & Comments */}
          <div className="card !p-0 overflow-hidden border-surface-bright">
            <div className="p-8 border-b border-surface-bright bg-surface-bright/10 flex justify-between items-center">
              <h4 className="text-xs font-black text-marble uppercase tracking-[0.3em] flex items-center gap-2">
                <MessageSquare size={16} className="text-secondary" /> Collaborative Ledger
              </h4>
              <span className="text-[10px] font-bold text-marble/20 uppercase tracking-widest">{requirement.comments?.length || 0} Entries</span>
            </div>
            
            <div className="p-8 space-y-8 max-h-[500px] overflow-y-auto custom-scrollbar">
              {requirement.comments?.map((comment: any, i: number) => (
                <div key={comment.id} className="flex gap-6">
                  <div className="w-10 h-10 rounded-industrial bg-surface-bright flex items-center justify-center text-marble/40 shrink-0">
                    <User size={20} />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[10px] font-black text-primary uppercase tracking-widest">
                        {comment.userId === requirement.userId ? 'CLIENT_REP' : 'PORTAL_ADMIN'}
                      </span>
                      <span className="text-[8px] font-mono text-marble/20">{new Date(comment.createdAt).toLocaleString()}</span>
                    </div>
                    <div className="p-5 rounded-industrial bg-surface border border-surface-bright text-xs text-marble/70 leading-relaxed uppercase tracking-widest font-medium">
                      {comment.content}
                    </div>
                  </div>
                </div>
              ))}

              {requirement.comments?.length === 0 && (
                <div className="text-center py-10">
                  <MessageSquare size={32} className="mx-auto text-marble/10 mb-4" />
                  <p className="text-[10px] font-bold text-marble/30 uppercase tracking-widest">No collaboration history found</p>
                </div>
              )}
            </div>

            <form onSubmit={handlePostComment} className="p-8 bg-surface border-t border-surface-bright">
              <div className="relative">
                <textarea 
                  rows={2}
                  className="input-field w-full pr-16 py-4 resize-none"
                  placeholder="Transmit communication to operations hub..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                />
                <button 
                  type="submit"
                  disabled={commenting || !newComment.trim()}
                  className="absolute right-4 bottom-4 p-3 bg-primary text-surface rounded-industrial hover:scale-110 transition-all disabled:opacity-50"
                >
                  {commenting ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Sidebar: Activity History */}
        <div className="space-y-8">
          <div className="card p-8">
            <h4 className="text-xs font-black text-marble uppercase tracking-[0.3em] mb-8 flex items-center gap-2">
              <History size={16} className="text-warning" /> Event Timeline
            </h4>
            <div className="space-y-8 relative">
              <div className="absolute top-0 left-[19px] w-[1px] h-full bg-surface-bright" />
              {requirement.activities?.map((activity: any, i: number) => (
                <div key={activity.id} className="relative z-10 flex gap-6">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border-4 border-surface ${
                    activity.action === 'STATUS_CHANGE' ? 'bg-secondary text-surface' : 'bg-surface-bright text-marble/40'
                  }`}>
                    {activity.action === 'SUBMITTED' ? <CheckCircle2 size={16} /> : <ShieldCheck size={16} />}
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-marble uppercase tracking-widest mb-1">{activity.action}</p>
                    <p className="text-[10px] text-marble/40 leading-relaxed uppercase mb-2">{activity.details}</p>
                    <p className="text-[8px] font-mono text-marble/20 uppercase">{new Date(activity.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-8 bg-gradient-to-br from-error/5 to-transparent border-error/10">
            <h4 className="text-xs font-black text-error uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
              <AlertCircle size={16} /> SLA Monitor
            </h4>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-marble/40 uppercase">Initial Response</span>
                <span className="text-[10px] font-black text-success uppercase">Verified</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-marble/40 uppercase">SLA Target</span>
                <span className="text-[10px] font-black text-marble uppercase">48 Hours</span>
              </div>
              <div className="h-1 bg-surface-bright rounded-full overflow-hidden mt-4">
                <div className="h-full bg-success w-[85%]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RequirementDetail;
