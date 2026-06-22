import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, X, ArrowRight } from 'lucide-react';

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
}

const SuccessModal: React.FC<SuccessModalProps> = ({ isOpen, onClose, title, message }) => {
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
            className="relative w-full max-w-md card !p-0 overflow-hidden border-success/30 shadow-[0_0_50px_rgba(82,183,136,0.1)] bg-surface-container"
          >
            <div className="p-12 text-center space-y-6">
              <div className="w-20 h-20 bg-success/10 border-2 border-success/40 rounded-full flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(82,183,136,0.2)]">
                <ShieldCheck size={40} className="text-success" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-marble uppercase tracking-tight">{title}</h3>
                <p className="text-sm text-marble/40 leading-relaxed uppercase tracking-widest text-[10px]">
                  {message}
                </p>
              </div>
              <div className="pt-4">
                <button 
                  onClick={onClose}
                  className="w-full btn-primary !bg-success !text-surface !hover:bg-success/90 py-4 flex items-center justify-center gap-3 group"
                >
                  <span className="uppercase tracking-[0.2em]">Close Terminal</span>
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
            {/* Pattern Overlay */}
            <div className="absolute top-0 left-0 w-full h-1 bg-success/40" />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default SuccessModal;
