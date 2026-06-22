import React, { useEffect, useState } from 'react';
import { 
  Bell, AlertCircle, Info, CheckCircle2, 
  Cpu, Globe, UserCheck, ShieldAlert,
  Clock, ArrowRight, Zap, Settings,
  Activity, Radio, Trash2
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const Notifications = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [activityFeed, setActivityFeed] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [notifRes, activityRes] = await Promise.all([
        api.get('/notifications'),
        api.get('/admin/activity')
      ]);
      setNotifications(notifRes.data);
      setActivityFeed(activityRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const markRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      fetchData();
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const markAllRead = async () => {
    try {
      await api.post('/notifications/read-all');
      fetchData();
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  const purgeNotifications = async () => {
    if (!window.confirm('CRITICAL: Permanent deletion of notification ledger. Continue?')) return;
    try {
      await api.delete('/notifications/purge');
      setNotifications([]);
    } catch (error) {
      console.error('Failed to purge notifications:', error);
    }
  };

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Zap': return Zap;
      case 'Globe': return Globe;
      case 'ShieldAlert': return ShieldAlert;
      case 'UserCheck': return UserCheck;
      case 'Settings': return Settings;
      default: return Activity;
    }
  };

  const formatTime = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  const handleAction = (type: string) => {
    const t = type.toUpperCase();
    if (t.includes('STUDIO') || t.includes('DESIGN')) navigate('/studio');
    else if (t === 'SUCCESS' || t === 'GALLERY' || t.includes('PHOTO')) navigate('/gallery');
    else if (t === 'INVOICE' || t.includes('PAYMENT') || t.includes('FINANCE')) navigate('/finance');
    else if (t === 'PROJECT' || t.includes('MILESTONE')) navigate('/projects');
    else if (t.includes('PROCUREMENT') || t.includes('ASSET')) navigate('/procurement');
    else if (t.includes('LEAD')) navigate('/leads');
    else if (t.includes('BROADCAST')) navigate('/notifications');
    else navigate('/');
  };

  const onNotificationClick = async (alert: any) => {
    if (!alert.read) {
      await markRead(alert.id);
    }
    handleAction(alert.type);
  };

  if (loading) return (
    <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        className="w-12 h-12 border-2 border-primary/20 border-t-primary rounded-full"
      />
      <p className="text-xs font-bold text-primary uppercase tracking-[0.3em] animate-pulse">Syncing Activity Stream...</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-12">
      {/* Header with Live Stats */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
        <div>
          <h3 className="text-[10px] font-bold text-primary uppercase tracking-[0.4em] mb-1">System Activity</h3>
          <h2 className="text-3xl font-bold text-marble">Notification Center</h2>
          <p className="text-sm text-marble/50 mt-2 uppercase tracking-widest flex items-center gap-2 text-[10px]">
            Real-Time Status Monitoring & Alert Streams
          </p>
        </div>
        
        <div className="flex gap-4">
          <button 
            onClick={markAllRead}
            className="btn-secondary flex items-center gap-2"
          >
            <CheckCircle2 size={16} /> MARK ALL READ
          </button>
          <button 
            onClick={purgeNotifications}
            className="px-6 py-3 rounded-industrial bg-error/10 border border-error/20 text-error text-[10px] font-bold hover:bg-error/20 transition-all flex items-center gap-2"
          >
            <Trash2 size={16} /> CLEAR ALL
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Alerts Stream */}
        <div className="lg:col-span-2 space-y-6">
          <h4 className="text-xs font-bold text-primary uppercase tracking-widest flex items-center gap-2">
            <ShieldAlert size={14} /> Active Notifications
          </h4>
          
          <div className="space-y-4">
            {notifications.length > 0 ? (
              notifications.map((alert, i) => (
                <motion.div 
                  key={alert.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  onClick={() => onNotificationClick(alert)}
                  className={`card border-l-4 p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-8 cursor-pointer transition-all ${
                    alert.read ? 'opacity-50 grayscale border-surface-bright bg-surface-bright/10' :
                    alert.type === 'ERROR' ? 'text-error border-error/20 bg-error/5' : 
                    alert.type === 'SUCCESS' ? 'text-success border-success/20 bg-success/5' : 
                    'text-primary border-primary/20 bg-primary/5'
                  }`}
                >
                  <div className="flex gap-6 items-start">
                    <div className={`w-12 h-12 rounded-industrial flex items-center justify-center shrink-0 bg-white/5`}>
                      {alert.type === 'ERROR' ? <AlertCircle size={24} /> : alert.type === 'SUCCESS' ? <CheckCircle2 size={24} /> : <Bell size={24} />}
                    </div>
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">{alert.type}</span>
                        <span className="w-1 h-1 bg-white/20 rounded-full" />
                        <span className="text-[10px] font-mono opacity-40 uppercase">{new Date(alert.createdAt).toLocaleString()}</span>
                      </div>
                      <h5 className="text-lg font-bold text-marble mb-2">{alert.title}</h5>
                      <p className="text-xs text-marble/60 leading-relaxed max-w-xl">{alert.message}</p>
                    </div>
                  </div>
                  {!alert.read && (
                    <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                  )}
                </motion.div>
              ))
            ) : (
              <div className="card p-20 text-center">
                <Bell size={48} className="mx-auto text-marble/10 mb-4" />
                <p className="text-xs font-bold text-marble/40 uppercase tracking-widest">No active notifications found</p>
              </div>
            )}
          </div>
        </div>

        {/* Activity Feed */}
        <div className="space-y-6">
          <h4 className="text-xs font-bold text-primary uppercase tracking-widest flex items-center gap-2">
            <Clock size={14} /> Activity Feed
          </h4>
          
          <div className="card !p-0 border-surface-bright overflow-hidden">
            <div className="max-h-[600px] overflow-y-auto custom-scrollbar">
              {activityFeed.map((activity, i) => {
                const Icon = getIcon(activity.icon);
                return (
                  <div key={i} className="group p-6 border-b border-surface-bright last:border-0 hover:bg-surface-bright/20 transition-all cursor-pointer">
                    <div className="flex gap-4">
                      <div className="text-primary mt-1 group-hover:scale-110 transition-transform">
                        <Icon size={18} />
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-1">
                          <h5 className="text-sm font-bold text-marble group-hover:text-primary transition-colors">{activity.title}</h5>
                          <span className="text-[10px] font-mono text-marble/40">{formatTime(activity.time)}</span>
                        </div>
                        <p className="text-[10px] text-marble/60 uppercase tracking-widest leading-relaxed mb-3">{activity.sub}</p>
                        <div className="flex items-center gap-2 text-[8px] font-bold text-marble/30 uppercase tracking-[0.2em] pt-3 border-t border-white/5">
                          <Info size={10} /> {activity.meta}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Response SLA Indicator */}
          <div className="card border-primary/20 bg-primary/5 p-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Radio size={20} className="text-primary animate-pulse" />
              <div>
                <p className="text-[10px] font-bold text-primary uppercase tracking-widest">Response SLA</p>
                <p className="text-xs text-marble/60">Tier-1 Priority Active</p>
              </div>
            </div>
            <p className="text-sm font-bold text-marble">&lt; 15m</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notifications;
