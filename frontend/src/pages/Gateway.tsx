import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Building, Scissors, ArrowRight, 
  ShieldCheck, Globe, Zap, Cpu,
  Layers, Hammer, Box
} from 'lucide-react';
import { motion } from 'framer-motion';

const Gateway = () => {
  const navigate = useNavigate();

  const hubs = [
    {
      id: 'STONE',
      title: 'Architectural Stone',
      sub: 'Gallery & Requirement Studio',
      desc: 'Access the high-fidelity portfolio and automated structural assessment engine for geological configurations.',
      icon: Building,
      color: 'border-marble/20 hover:border-primary/50',
      accent: 'text-primary',
      path: '/gallery'
    },
    {
      id: 'MACHINE',
      title: 'Industrial Machinery',
      sub: 'Inventory & Operational Activity',
      desc: 'Monitor heavy asset performance, procurement cycles, and real-time quarry rig diagnostics.',
      icon: Scissors,
      color: 'border-marble/20 hover:border-primary/50',
      accent: 'text-primary',
      path: '/'
    }
  ];

  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-8 relative overflow-hidden">
      {/* Background Cinematic Elements */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--color-primary)_0%,_transparent_70%)] opacity-[0.03]" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')] opacity-20" />
        
        {/* Floating Industrial Icons */}
        <motion.div 
          animate={{ y: [0, -20, 0], rotate: [0, 10, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-24 left-[15%] text-primary/10"
        >
          <Cpu size={120} />
        </motion.div>
        <motion.div 
          animate={{ y: [0, 20, 0], rotate: [0, -10, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-24 right-[15%] text-primary/10"
        >
          <Hammer size={120} />
        </motion.div>
      </div>

      <div className="relative z-10 w-full max-w-6xl flex flex-col items-center gap-16">
        {/* Logo & Intro */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <div className="flex items-center justify-center gap-4 mb-8">
            <div className="w-16 h-16 bg-primary rounded-industrial flex items-center justify-center shadow-[0_0_30px_rgba(255,209,101,0.3)]">
              <Building size={40} className="text-surface" />
            </div>
            <div className="text-left">
              <h1 className="text-4xl font-bold text-marble tracking-tight uppercase leading-none">Stone & Machine</h1>
              <p className="text-sm text-primary font-bold uppercase tracking-[0.4em] mt-1">Enterprise Global Portal</p>
            </div>
          </div>
          <p className="text-marble/40 uppercase tracking-[0.2em] text-xs max-w-lg mx-auto leading-relaxed">
            Identity Verified: Julian Thorne • Access Level Level 3<br/>
            Zurich Module Active
          </p>
        </motion.div>

        {/* Hub Selection Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
          {hubs.map((hub, idx) => (
            <motion.div
              key={hub.id}
              initial={{ opacity: 0, x: idx === 0 ? -40 : 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              onClick={() => navigate(hub.path)}
              className={`group card !p-0 overflow-hidden cursor-pointer bg-surface-container/50 backdrop-blur-xl border-2 transition-all duration-500 hover:-translate-y-2 ${hub.color}`}
            >
              <div className="p-12 h-full flex flex-col justify-between relative min-h-[400px]">
                {/* Hub Pattern */}
                <div className="absolute top-0 right-0 p-12 opacity-[0.02] group-hover:opacity-10 transition-opacity duration-700 pointer-events-none">
                  <hub.icon size={200} />
                </div>

                <div className="space-y-8 relative z-10">
                  <div className={`w-16 h-16 rounded-industrial flex items-center justify-center border-2 border-current transition-all duration-500 group-hover:bg-primary group-hover:text-surface ${hub.accent}`}>
                    <hub.icon size={32} />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-px bg-primary/40" />
                      <span className="text-[10px] font-bold text-primary uppercase tracking-[0.3em]">{hub.id} HUB</span>
                    </div>
                    <h2 className="text-4xl font-bold text-marble group-hover:text-primary transition-colors">{hub.title}</h2>
                    <p className="text-sm font-bold text-marble/60 uppercase tracking-widest">{hub.sub}</p>
                  </div>
                  <p className="text-xs text-marble/40 leading-relaxed max-w-sm uppercase tracking-widest">
                    {hub.desc}
                  </p>
                </div>

                <div className="relative z-10 flex items-center gap-3 text-[10px] font-bold text-primary uppercase tracking-[0.4em] group-hover:gap-6 transition-all duration-500 pt-12 border-t border-white/5">
                  Enter Command Center <ArrowRight size={18} />
                </div>

                {/* Decorative Elements */}
                <div className="absolute bottom-0 left-0 w-0 h-1 bg-primary group-hover:w-full transition-all duration-700" />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Global Stats Footer */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="flex gap-12 pt-8"
        >
          <div className="flex items-center gap-3 text-marble/40">
            <Globe size={16} className="text-primary" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Global Sector Sync Active</span>
          </div>
          <div className="flex items-center gap-3 text-marble/40">
            <ShieldCheck size={16} className="text-success" />
            <span className="text-[10px] font-bold uppercase tracking-widest">L3 Secure Link</span>
          </div>
          <div className="flex items-center gap-3 text-marble/40">
            <Zap size={16} className="text-primary" />
            <span className="text-[10px] font-bold uppercase tracking-widest">System Load: 2.4%</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Gateway;
