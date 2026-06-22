import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Activity, Cpu, Globe } from 'lucide-react';
import { motion } from 'framer-motion';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-8 relative overflow-hidden">
      {/* Background Cinematic Elements */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-5">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--color-error)_0%,_transparent_70%)]" />
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        >
          <ShieldAlert size={800} className="text-error opacity-20" />
        </motion.div>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-10 text-center space-y-12 max-w-2xl"
      >
        <div className="space-y-6">
          <div className="w-24 h-24 bg-error/10 border-2 border-error/40 rounded-industrial flex items-center justify-center mx-auto shadow-[0_0_50px_rgba(239,71,111,0.2)]">
            <ShieldAlert size={48} className="text-error animate-pulse" />
          </div>
          
          <div className="space-y-2">
            <h1 className="text-9xl font-bold text-marble tracking-tighter leading-none">404</h1>
            <p className="text-xl font-bold text-error uppercase tracking-[0.4em]">Sector Access Denied</p>
          </div>
        </div>

        <div className="card !p-8 bg-surface-container/50 border-error/20 space-y-6 text-left font-mono">
          <div className="flex items-center justify-between border-b border-surface-bright pb-4">
            <span className="text-[10px] text-error font-bold uppercase tracking-widest flex items-center gap-2">
              <Activity size={14} /> Diagnostic Activity
            </span>
            <span className="text-[10px] text-marble/20 uppercase">ERR_SME_0404</span>
          </div>
          
          <div className="space-y-2 text-[10px] text-marble/40 uppercase leading-relaxed">
            <p className="text-error">&gt; CRITICAL_FAILURE: Requested sector coordinate not found in global Entry matrix.</p>
            <p>&gt; LATENCY: 0.002ms</p>
            <p>&gt; ORIGIN: Zurich Operational Center</p>
            <p>&gt; STATUS: Returning to primary command hub is advised.</p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-center gap-6 pt-8">
          <Link to="/gateway" className="btn-primary py-4 px-12 flex items-center gap-3 w-full md:w-auto">
            <ArrowLeft size={18} /> RETURN TO BASE
          </Link>
          <div className="flex items-center gap-3 px-6 py-3 border border-surface-bright rounded-industrial bg-surface/50">
            <Globe size={14} className="text-primary" />
            <span className="text-[10px] font-bold text-marble/40 uppercase tracking-widest">Global Sync Active</span>
          </div>
        </div>
      </motion.div>

      {/* Decorative Corner Activity */}
      <div className="absolute top-12 left-12 opacity-10 pointer-events-none">
        <Cpu size={120} className="text-marble" />
      </div>
    </div>
  );
};

export default NotFound;
