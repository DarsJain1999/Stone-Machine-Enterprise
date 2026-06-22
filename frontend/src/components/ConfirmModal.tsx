import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, X, ArrowRight, ShieldCheck } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({ isOpen, onClose, onConfirm, title, message }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-surface/80 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-lg card !p-0 overflow-hidden border-primary/30 shadow-[0_0_50px_rgba(255,209,101,0.05)] bg-surface-container"
          >
            <div className="p-12 space-y-8">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-primary/10 border border-primary/40 rounded-industrial flex items-center justify-center shrink-0">
                  <ShieldCheck size={32} className="text-primary" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-2xl font-bold text-marble uppercase tracking-tight">{title}</h3>
                  <p className="text-[10px] text-primary font-bold uppercase tracking-[0.3em]">Identity Verification Required</p>
                </div>
              </div>

              <div className="p-6 bg-surface border border-surface-bright rounded-industrial">
                <p className="text-xs text-marble/60 leading-relaxed uppercase tracking-widest text-[10px]">
                  {message}
                </p>
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={onClose}
                  className="flex-1 btn-secondary py-4"
                >
                  ABORT
                </button>
                <button 
                  onClick={onConfirm}
                  className="flex-1 btn-primary py-4 flex items-center justify-center gap-3 group"
                >
                  <span className="uppercase tracking-[0.2em]">Confirm Access</span>
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
            {/* Pattern Overlay */}
            <div className="absolute top-0 left-0 w-full h-1 bg-primary/40" />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ConfirmModal;
