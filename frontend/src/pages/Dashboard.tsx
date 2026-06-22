import React, { useEffect, useState } from 'react';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  PointElement, LineElement, Title, Tooltip, Legend, Filler, ArcElement
} from 'chart.js';
import api from '../services/api';
import { 
  Activity, Briefcase, Boxes, Users, Warehouse, 
  Lock, ChevronRight, HeartPulse, TrendingUp, 
  TrendingDown, DollarSign, Clock, AlertTriangle,
  Package, Receipt, ShoppingCart, UserCheck, 
  ShieldCheck, Loader2, Save, FileText, ShieldAlert as ShieldAlertIcon, ShieldOff
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

ChartJS.register(
  CategoryScale, LinearScale, BarElement, PointElement, 
  LineElement, Title, Tooltip, Legend, Filler, ArcElement
);

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [emergencyActive, setEmergencyActive] = useState(false);
  const [emergencyLoading, setEmergencyLoading] = useState(false);

  useEffect(() => {
    fetchDashboard();
    fetchEmergencyStatus();
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchEmergencyStatus = async () => {
    try {
      const res = await api.get('/admin/emergency/status');
      setEmergencyActive(res.data.status === 'ACTIVE');
    } catch (err) {
      console.error('Failed to fetch emergency status');
    }
  };

  const handleToggleEmergency = async () => {
    if (!window.confirm(`WARNING: You are about to ${emergencyActive ? 'DEACTIVATE' : 'ACTIVATE'} the System-wide Emergency Override. Continue?`)) return;
    
    setEmergencyLoading(true);
    try {
      const newStatus = emergencyActive ? 'INACTIVE' : 'ACTIVE';
      await api.post('/admin/emergency/toggle', { status: newStatus });
      setEmergencyActive(!emergencyActive);
    } catch (err) {
      alert('Override protocol failed. Manual intervention required.');
    } finally {
      setEmergencyLoading(false);
    }
  };

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/report'); // We'll use the new unified endpoint logic
      setData(response.data);
    } catch (err: any) {
      console.error('Failed to fetch dashboard telemetry:', err);
      setError('Connection to operational mainframe failed.');
    } finally {
      setLoading(false);
    }
  };

  const chartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#171f33',
        titleColor: '#ffd165',
        bodyColor: '#c3c7cb',
        borderColor: '#31394d',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 4,
        displayColors: false,
      }
    },
    scales: {
      x: { 
        grid: { display: false },
        ticks: { color: '#c3c7cb', font: { size: 10 } }
      },
      y: { 
        grid: { color: 'rgba(195, 199, 203, 0.05)' },
        ticks: { 
          color: '#c3c7cb', 
          font: { size: 10 },
          callback: (value: any) => `₹${value.toLocaleString()}`
        }
      }
    }
  };

  if (loading) return (
    <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
      <Loader2 size={32} className="text-primary animate-spin" />
      <p className="text-[10px] font-bold text-primary uppercase tracking-[0.3em] animate-pulse">Synchronizing Terminal...</p>
    </div>
  );

  if (error) return (
    <div className="h-[60vh] flex flex-col items-center justify-center gap-4 text-error">
      <AlertTriangle size={48} />
      <p className="text-sm font-bold uppercase tracking-widest">{error}</p>
      <button onClick={fetchDashboard} className="btn-secondary mt-4 text-[10px]">Retry Handshake</button>
    </div>
  );

  const getMetricIcon = (type: string) => {
    switch (type) {
      case 'CURRENCY': return DollarSign;
      case 'EXPENSE': return TrendingDown;
      case 'SUCCESS': return TrendingUp;
      case 'WARNING': return AlertTriangle;
      case 'ERROR': return ShieldCheck;
      default: return Activity;
    }
  };

  const getMetricColor = (type: string) => {
    switch (type) {
      case 'CURRENCY': return 'text-success border-success/20 bg-success/5';
      case 'EXPENSE': return 'text-error border-error/20 bg-error/5';
      case 'SUCCESS': return 'text-success border-success/20 bg-success/5';
      case 'WARNING': return 'text-warning border-warning/20 bg-warning/5';
      case 'ERROR': return 'text-error border-error/20 bg-error/5';
      default: return 'text-primary border-primary/20 bg-primary/5';
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h3 className="text-[10px] font-bold text-primary uppercase tracking-[0.4em] mb-1">Operational Matrix</h3>
          <h2 className="text-3xl font-bold text-marble uppercase flex items-center gap-4">
            <Activity className="text-primary" size={28} />
            {data?.role} Dashboard
          </h2>
          <p className="text-[10px] text-marble/40 uppercase tracking-widest mt-2 flex items-center gap-2">
            <span className="w-2 h-2 bg-success rounded-full animate-pulse" /> Live Telemetry for {user?.name}
          </p>
        </motion.div>

        <div className="flex gap-4">
          <div className="card !py-2 !px-4 bg-surface-bright/20 border-surface-bright flex items-center gap-3">
             <Clock size={14} className="text-primary/40" />
             <span className="text-[10px] font-bold text-marble uppercase tracking-widest">
               {currentTime.toLocaleTimeString()}
             </span>
          </div>
        </div>
      </div>

      {/* Dynamic Metric Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {data?.metrics?.map((metric: any, i: number) => {
          const Icon = getMetricIcon(metric.type);
          return (
            <motion.div 
              key={metric.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="card group hover:border-primary/20 transition-all cursor-default"
            >
              <div className="flex justify-between items-start mb-4">
                <div className={`w-10 h-10 rounded-industrial border flex items-center justify-center ${getMetricColor(metric.type)}`}>
                  <Icon size={18} />
                </div>
                {metric.trend && (
                  <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full ${metric.trend.startsWith('+') ? 'text-success bg-success/10' : 'text-error bg-error/10'}`}>
                    {metric.trend}
                  </span>
                )}
              </div>
              <p className="text-[10px] font-bold text-marble/40 uppercase tracking-widest">{metric.label}</p>
              <p className="text-2xl font-bold text-marble mt-1 tracking-tight">{metric.value}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Role-Specific Content Areas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* ADMIN VIEW */}
        {data?.role === 'ADMIN' && (
          <>
            <div className="lg:col-span-2 space-y-8">
              <div className="card !p-0 overflow-hidden">
                <div className="p-8 border-b border-surface-bright flex justify-between items-center bg-gradient-to-r from-primary/5 to-transparent">
                  <div>
                    <h4 className="text-xs font-bold text-marble uppercase tracking-[0.2em] flex items-center gap-2">
                      <TrendingUp size={16} className="text-primary" /> Financial Velocity
                    </h4>
                    <p className="text-[10px] text-marble/40 uppercase mt-1">Revenue vs Operating Costs — FY {new Date().getFullYear()}</p>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary" />
                      <span className="text-[8px] font-bold text-marble/40 uppercase">Revenue</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-error" />
                      <span className="text-[8px] font-bold text-marble/40 uppercase">Costs</span>
                    </div>
                  </div>
                </div>
                
                <div className="h-[300px] p-8">
                  {data.chartData && (
                    <Line 
                      options={chartOptions} 
                      data={{
                        labels: data.chartData.labels,
                        datasets: [
                          {
                            label: 'Revenue',
                            data: data.chartData.revenue,
                            borderColor: '#ffd165',
                            backgroundColor: 'rgba(255, 209, 101, 0.1)',
                            fill: true,
                            tension: 0.4,
                            borderWidth: 2,
                            pointRadius: 0,
                            pointHoverRadius: 6,
                          },
                          {
                            label: 'Costs',
                            data: data.chartData.expenses,
                            borderColor: '#ef476f',
                            backgroundColor: 'rgba(239, 71, 111, 0.1)',
                            fill: true,
                            tension: 0.4,
                            borderWidth: 2,
                            pointRadius: 0,
                            pointHoverRadius: 6,
                          }
                        ]
                      }} 
                    />
                  )}
                </div>
              </div>

              <div className="card">
                <div className="flex justify-between items-center mb-6">
                  <h4 className="text-xs font-bold text-marble uppercase tracking-[0.2em]">Active Project Pulse</h4>
                  <Link to="/projects" className="text-[10px] text-primary hover:underline font-bold uppercase">View All</Link>
                </div>
                <div className="space-y-4">
                  {data.projects?.map((p: any) => (
                    <div key={p.id} className="p-4 rounded-industrial bg-surface-bright/10 border border-surface-bright/30 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-8 h-8 bg-primary/10 rounded-industrial flex items-center justify-center text-primary">
                          <Briefcase size={14} />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-marble uppercase">{p.title}</p>
                          <p className="text-[8px] text-marble/40 uppercase">Status: {p.status}</p>
                        </div>
                      </div>
                      <Link to={`/projects/${p.id}`} className="p-2 hover:bg-primary/10 rounded-full text-marble/20 hover:text-primary transition-all">
                        <ChevronRight size={16} />
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-8">
              <div className="card">
                <h4 className="text-xs font-bold text-marble uppercase tracking-[0.2em] mb-6">System Health</h4>
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <ShieldCheck size={16} className="text-success" />
                      <span className="text-[10px] font-bold text-marble/60 uppercase">L3 Encryption</span>
                    </div>
                    <span className="text-[10px] font-bold text-success uppercase">Active</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <Lock size={16} className="text-primary" />
                      <span className="text-[10px] font-bold text-marble/60 uppercase">MFA Compliance</span>
                    </div>
                    <span className="text-[10px] font-bold text-primary uppercase">94%</span>
                  </div>
                  <div className="pt-4 border-t border-surface-bright">
                    <Link to="/security-logs" className="btn-secondary w-full text-center text-[10px] py-3">Security Ledger</Link>
                  </div>
                </div>
              </div>

              <div className="card bg-gradient-to-br from-primary/5 to-transparent">
                <h4 className="text-xs font-bold text-marble uppercase tracking-[0.2em] mb-4">Command Center</h4>
                <p className="text-[10px] text-marble/40 leading-relaxed uppercase mb-6">Direct access to administrative tools and portal configuration.</p>
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <Link to="/users" className="p-3 rounded-industrial bg-surface border border-surface-bright text-[8px] font-bold text-center hover:border-primary/30 transition-all uppercase">Users</Link>
                  <Link to="/broadcast" className="p-3 rounded-industrial bg-surface border border-surface-bright text-[8px] font-bold text-center hover:border-primary/30 transition-all uppercase">Broadcast</Link>
                  <Link to="/menu-management" className="p-3 rounded-industrial bg-surface border border-surface-bright text-[8px] font-bold text-center hover:border-primary/30 transition-all uppercase">Interface</Link>
                  <Link to="/settings" className="p-3 rounded-industrial bg-surface border border-surface-bright text-[8px] font-bold text-center hover:border-primary/30 transition-all uppercase">Config</Link>
                </div>
                
                <div className="pt-6 border-t border-surface-bright">
                  <button 
                    onClick={handleToggleEmergency}
                    disabled={emergencyLoading}
                    className={`w-full py-4 rounded-industrial flex flex-col items-center justify-center gap-2 transition-all ${
                      emergencyActive 
                        ? 'bg-success/20 border border-success/30 text-success' 
                        : 'bg-error/10 border border-error/20 text-error hover:bg-error/20'
                    }`}
                  >
                    {emergencyLoading ? (
                      <Loader2 className="animate-spin" size={24} />
                    ) : (
                      <>
                        {emergencyActive ? <ShieldOff size={24} /> : <ShieldAlertIcon size={24} />}
                        <span className="text-[10px] font-black uppercase tracking-[0.2em]">
                          {emergencyActive ? 'DEACTIVATE OVERRIDE' : 'EMERGENCY OVERRIDE'}
                        </span>
                        <span className="text-[8px] opacity-60 font-bold uppercase tracking-widest">
                          {emergencyActive ? 'System Unlocked' : 'Initiate Kill-Switch'}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        {/* MANAGER VIEW */}
        {data?.role === 'MANAGER' && (
          <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="card">
              <h4 className="text-xs font-bold text-marble uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                <UserCheck size={16} className="text-success" /> Recent Strategic Leads
              </h4>
              <div className="space-y-4">
                {data.leads?.map((lead: any) => (
                  <div key={lead.id} className="p-4 rounded-industrial bg-surface-bright/10 border border-surface-bright/30 flex justify-between items-center">
                    <div>
                      <p className="text-xs font-bold text-marble uppercase">{lead.businessName || lead.contactName}</p>
                      <p className="text-[8px] text-marble/40 uppercase">{lead.contactEmail}</p>
                    </div>
                    <span className="text-[8px] font-bold text-primary px-2 py-1 bg-primary/10 rounded">NEW</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <h4 className="text-xs font-bold text-marble uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                <HeartPulse size={16} className="text-error" /> SLA Risk Assessment
              </h4>
              <div className="space-y-4">
                {data.priorityProjects?.map((p: any) => (
                  <div key={p.id} className="p-4 rounded-industrial bg-surface-bright/10 border border-surface-bright/30">
                    <div className="flex justify-between items-start mb-2">
                      <p className="text-xs font-bold text-marble uppercase">{p.title}</p>
                      <AlertTriangle size={12} className="text-warning" />
                    </div>
                    <div className="w-full bg-surface-bright h-1 rounded-full overflow-hidden">
                      <div className="bg-warning h-full w-[65%]" />
                    </div>
                    <p className="text-[8px] text-marble/40 uppercase mt-2">Due Date: {new Date(p.dueDate).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* FINANCE VIEW */}
        {data?.role === 'FINANCE' && (
          <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="card">
              <h4 className="text-xs font-bold text-marble uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                <Receipt size={16} className="text-primary" /> Recent Ledger Entries
              </h4>
              <div className="space-y-4">
                {data.recentTransactions?.map((inv: any) => (
                  <div key={inv.id} className="p-4 rounded-industrial bg-surface-bright/10 border border-surface-bright/30 flex justify-between items-center">
                    <div>
                      <p className="text-xs font-bold text-marble uppercase">{inv.invoiceNumber}</p>
                      <p className="text-[8px] text-marble/40 uppercase">{inv.client?.businessName}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-marble">₹{Number(inv.total_amount).toLocaleString()}</p>
                      <p className={`text-[8px] font-bold uppercase ${inv.payment_status === 'PAID' ? 'text-success' : 'text-warning'}`}>{inv.payment_status}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <h4 className="text-xs font-bold text-marble uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                <TrendingDown size={16} className="text-error" /> Monthly Outflow
              </h4>
              <div className="space-y-4">
                {data.expenses?.map((exp: any) => (
                  <div key={exp.id} className="p-4 rounded-industrial bg-surface-bright/10 border border-surface-bright/30 flex justify-between items-center">
                    <div>
                      <p className="text-xs font-bold text-marble uppercase">{exp.description || exp.category}</p>
                      <p className="text-[8px] text-marble/40 uppercase">{new Date(exp.createdAt).toLocaleDateString()}</p>
                    </div>
                    <p className="text-xs font-bold text-error">- ₹{Number(exp.amount).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* OPERATIONS VIEW */}
        {data?.role === 'OPERATIONS' && (
          <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="card">
              <h4 className="text-xs font-bold text-marble uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                <Package size={16} className="text-error" /> Critical Inventory Alerts
              </h4>
              <div className="space-y-4">
                {data.inventoryAlerts?.map((item: any) => (
                  <div key={item.id} className="p-4 rounded-industrial bg-surface-bright/10 border border-surface-bright/30 flex justify-between items-center">
                    <div>
                      <p className="text-xs font-bold text-marble uppercase">{item.name}</p>
                      <p className="text-[8px] text-marble/40 uppercase">Stock: {item.stock_count} / Min: {item.min_stock}</p>
                    </div>
                    <span className="text-[8px] font-bold text-error px-2 py-1 bg-error/10 rounded uppercase">Low Stock</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <h4 className="text-xs font-bold text-marble uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                <ShoppingCart size={16} className="text-primary" /> Active Procurements
              </h4>
              <div className="space-y-4">
                {data.procurements?.map((proc: any) => (
                  <div key={proc.id} className="p-4 rounded-industrial bg-surface-bright/10 border border-surface-bright/30 flex justify-between items-center">
                    <div>
                      <p className="text-xs font-bold text-marble uppercase">{proc.materialName}</p>
                      <p className="text-[8px] text-marble/40 uppercase">Supplier: {proc.supplier}</p>
                    </div>
                    <span className="text-[8px] font-bold text-warning uppercase">{proc.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* CUSTOMER VIEW */}
        {data?.role === 'CUSTOMER' && (
          <div className="lg:col-span-3 space-y-8">
            <div className="card">
              <h4 className="text-xs font-bold text-marble uppercase tracking-[0.2em] mb-6">Your Project Portfolio</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {data.myProjects?.map((p: any) => (
                  <div key={p.id} className="p-6 rounded-industrial bg-surface-bright/10 border border-surface-bright/30 space-y-4">
                    <div className="flex justify-between items-start">
                      <h5 className="text-sm font-bold text-marble uppercase">{p.title}</h5>
                      <span className="text-[8px] font-bold text-primary border border-primary/30 px-2 py-0.5 rounded uppercase">{p.status}</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-[8px] font-bold uppercase text-marble/40">
                        <span>Progress</span>
                        <span>75%</span>
                      </div>
                      <div className="w-full bg-surface-bright h-1 rounded-full overflow-hidden">
                        <div className="bg-primary h-full w-[75%]" />
                      </div>
                    </div>
                    <div className="pt-4 flex justify-between items-center border-t border-white/5">
                      <p className="text-[8px] text-marble/40 uppercase">Last Update: Just Now</p>
                      <Link to={`/projects/${p.id}`} className="text-[8px] font-bold text-primary hover:underline uppercase">Full Tracker</Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Dashboard;
