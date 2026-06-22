import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Scissors, ShieldCheck, Zap, Ruler, 
  ArrowLeft, ShoppingCart, Info, Activity,
  Cpu, Box, ChevronRight, Gauge, Plus, Minus,
  Loader2, CheckCircle2, Package
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState('');

  const machineryImages = [
    'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158', // Industrial machine
    'https://images.unsplash.com/photo-1537462715879-360eeb61a0ad', // Engine
    'https://images.unsplash.com/photo-1565173293043-470a2569614c', // Gears
    'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122'  // Factory
  ];

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const response = await api.get(`/machinery/${id}`);
      setProduct(response.data);
    } catch (error) {
      console.error('Failed to fetch product:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStockUpdate = async (type: 'INC' | 'DEC') => {
    setUpdating(true);
    try {
      const newCount = type === 'INC' ? product.stock_count + 1 : Math.max(0, product.stock_count - 1);
      const response = await api.patch(`/machinery/${id}`, { stock_count: newCount });
      setProduct(response.data);
      setMessage('Records Sync Successful');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Failed to update stock:', error);
    } finally {
      setUpdating(false);
    }
  };

  const handleProcurement = async () => {
    setUpdating(true);
    try {
      await api.post(`/machinery/${id}/procure`, { 
        quantity: 10,
        notes: 'AUTOMATED_RE_STOCK_INITIATED'
      });
      setMessage('Procurement Request Logged');
      fetchProduct();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Procurement failed:', error);
    } finally {
      setUpdating(false);
    }
  };

  const specs = [
    { label: 'Stabilization', val: 'Dual-Axis Hydraulic', meta: 'Precision Control' },
    { label: 'Blade Matrix', val: 'Synthetic Diamond Grade A', meta: 'Ultra-Durability' },
    { label: 'Tolerance', val: '±0.005mm Precision', meta: 'Zero Deviation' },
    { label: 'Max Slab Width', val: '3200mm (Industrial)', meta: 'Heavy Scale' },
  ];

  if (loading) return (
    <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
      <div className="w-12 h-12 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
      <p className="text-xs font-bold text-primary uppercase tracking-[0.3em]">Querying Asset Metadata...</p>
    </div>
  );

  if (!product) return (
    <div className="text-center p-20">
      <h2 className="text-2xl font-bold text-marble uppercase">ASSET NOT FOUND</h2>
      <Link to="/inventory" className="btn-primary mt-8 inline-block">RETURN TO Records</Link>
    </div>
  );

  return (
    <div className="space-y-12 max-w-7xl mx-auto pb-12">
      {/* Breadcrumb / Nav */}
      <div className="flex justify-between items-center">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Link to="/inventory" className="inline-flex items-center gap-3 text-[10px] font-bold text-marble/40 hover:text-primary transition-colors uppercase tracking-[0.3em] group">
            <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> Back to Asset Records
          </Link>
        </motion.div>
        
        <AnimatePresence>
          {message && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex items-center gap-2 px-4 py-2 rounded-industrial bg-success/10 border border-success/20 text-success text-[10px] font-bold uppercase tracking-widest"
            >
              <CheckCircle2 size={14} /> {message}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
        {/* Visual System */}
        <div className="space-y-8">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card h-[600px] bg-black border-primary/20 flex flex-col items-center justify-center relative overflow-hidden group shadow-[0_0_50px_rgba(255,209,101,0.05)]"
          >
            <img 
              src={product.image || (machineryImages[Math.floor(Math.random() * machineryImages.length)] + '?auto=format&fit=crop&q=80')} 
              alt="Machinery" 
              className="absolute inset-0 w-full h-full object-cover opacity-20 grayscale group-hover:opacity-40 group-hover:grayscale-0 transition-all duration-1000"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-transparent z-10" />
            
            {/* Animated Scanning Line */}
            <motion.div 
              animate={{ top: ['0%', '100%', '0%'] }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              className="absolute left-0 w-full h-[1px] bg-primary/40 z-20 shadow-[0_0_15px_rgba(255,209,101,1)]"
            />

            <Box size={240} className="text-primary opacity-5 group-hover:opacity-20 transition-all duration-1000 rotate-12 group-hover:rotate-0 group-hover:scale-110 z-0" />
            
            {/* Live Activity Overlay */}
            <div className="absolute bottom-12 left-12 right-12 space-y-6 z-30">
              <div className="flex justify-between items-end">
                <div className="space-y-1">
                  <p className="text-[10px] font-mono text-primary font-bold uppercase tracking-widest">Asset Serial</p>
                  <p className="text-2xl font-mono font-bold text-marble">SM-{product.id.substring(0, 8).toUpperCase()}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-mono text-success font-bold uppercase tracking-widest">Core Status</p>
                  <p className="text-sm font-mono font-bold text-success">NOMINAL</p>
                </div>
              </div>
              <div className="h-1 bg-white/5 rounded-full overflow-hidden border border-white/5">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: product.stock_count > 0 ? '75%' : '0%' }}
                  transition={{ duration: 2, delay: 0.5 }}
                  className="h-full bg-primary shadow-[0_0_10px_rgba(255,209,101,0.8)]"
                />
              </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-3 gap-6">
            {[
              { icon: Activity, label: 'Vibration', val: '0.002mm' },
              { icon: Gauge, label: 'Blade Speed', val: '4,200 RPM' },
              { icon: Cpu, label: 'AI Logic', val: 'Ver. 4.8.2' },
            ].map(m => (
              <div key={m.label} className="card !p-4 bg-surface-bright/20 border-surface-bright flex flex-col items-center gap-2">
                <m.icon size={16} className="text-primary/60" />
                <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">{m.label}</p>
                <p className="text-xs font-bold text-marble">{m.val}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Info System */}
        <div className="space-y-12">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-4">
              <span className="text-[10px] font-bold text-primary uppercase tracking-[0.4em] bg-primary/10 px-3 py-1 rounded-industrial border border-primary/20">Architectural Series</span>
              <div className="h-px flex-1 bg-surface-bright" />
            </div>
            <h1 className="text-6xl font-bold text-marble tracking-tight leading-none uppercase">{product.name}<br/><span className="text-primary">{product.model || 'INDUSTRIAL GRADE'}</span></h1>
            <p className="text-sm text-marble/60 leading-relaxed max-w-xl">
              Engineered for high-volume architectural masonry. Calibrated for zero-tolerance finishing on marble, granite, and engineered stone.
            </p>
          </motion.div>

          <div className="grid grid-cols-2 gap-12 pb-12 border-b border-surface-bright">
            <div className="space-y-2">
              <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest">Acquisition Cost</p>
              <div className="flex items-baseline gap-2">
                <p className="text-4xl font-bold text-primary">₹{(Number(product.unit_price) || 0).toLocaleString()}</p>
                <p className="text-[10px] text-marble/30 font-bold uppercase">Unit Price</p>
              </div>
            </div>
            <div className="space-y-4">
              <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest">Fleet Control</p>
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => handleStockUpdate('DEC')}
                    disabled={updating}
                    className="w-10 h-10 rounded-industrial border border-surface-bright flex items-center justify-center text-marble hover:text-error hover:border-error transition-all disabled:opacity-20"
                  >
                    <Minus size={20} />
                  </button>
                  <div className="flex flex-col items-center min-w-[80px]">
                    <span className="text-[10px] font-bold text-marble/20 uppercase">Units</span>
                    <span className="text-3xl font-bold text-marble">{product.stock_count}</span>
                  </div>
                  <button 
                    onClick={() => handleStockUpdate('INC')}
                    disabled={updating}
                    className="w-10 h-10 rounded-industrial border border-surface-bright flex items-center justify-center text-marble hover:text-primary hover:border-primary transition-all disabled:opacity-20"
                  >
                    <Plus size={20} />
                  </button>
                </div>
                {updating && <Loader2 size={20} className="animate-spin text-primary" />}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <h4 className="text-xs font-bold text-primary uppercase tracking-widest flex items-center gap-2">
              <ShieldCheck size={16} /> Technical Specifications
            </h4>
            <div className="grid grid-cols-1 gap-4">
              {specs.map((spec, i) => (
                <motion.div 
                  key={spec.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + (i * 0.1) }}
                  className="flex justify-between items-center p-5 bg-surface-bright/20 border border-surface-bright/50 rounded-industrial group hover:border-primary/40 hover:bg-primary/5 transition-all cursor-default"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-industrial bg-surface flex items-center justify-center border border-surface-bright group-hover:border-primary/20">
                      <Box size={14} className="text-marble/20 group-hover:text-primary transition-colors" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-marble uppercase tracking-widest group-hover:text-primary transition-colors">{spec.label}</p>
                      <p className="text-[8px] text-marble/40 uppercase mt-1">{spec.meta}</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-marble group-hover:text-primary transition-colors">{spec.val}</span>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="flex gap-6 pt-6">
            <button 
              onClick={handleProcurement}
              disabled={updating}
              className="btn-primary flex-1 py-5 flex items-center justify-center gap-3 group/btn overflow-hidden relative disabled:opacity-20"
            >
              <Package size={20} className="relative z-10" />
              <span className="relative z-10 text-sm font-bold tracking-widest">{updating ? 'PROCESSING...' : 'INITIATE PROCUREMENT'}</span>
              <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-white/10 to-primary/0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000" />
            </button>
            <button className="btn-secondary px-8 py-5 group/info">
              <Zap size={24} className="group-hover:text-primary transition-colors" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
