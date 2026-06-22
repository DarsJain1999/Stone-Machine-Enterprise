import React, { useEffect, useState } from 'react';
import { 
  Truck, CheckCircle2, AlertCircle, ShoppingCart, 
  ChevronRight, ArrowRight, Package, Box,
  Zap, Info, Filter, Search, Plus, X, Loader2,
  Trash2, TrendingUp, Minus, Eye
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';

const Inventory = () => {
  const [items, setItems] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>({
    totalAssets: 0,
    lowStockItems: 0,
    netAssetValue: 0
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newAsset, setNewAsset] = useState({ name: '', model: '', category: 'OTHER', stock_count: 0, min_stock: 5, price: '', image: '' });
  const [selectedItem, setSelectedItem] = useState<any>(null);

  const [categories, setCategories] = useState<string[]>(["CUTTING", "POLISHING", "ROUTING", "LOGISTICS", "OTHER"]);

  const machineryImages = [
    'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158',
    'https://images.unsplash.com/photo-1537462715879-360eeb61a0ad',
    'https://images.unsplash.com/photo-1565173293043-470a2569614c',
    'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122',
    'https://images.unsplash.com/photo-1518709268805-4e9042af9f23',
    'https://images.unsplash.com/photo-1513828583688-c52646db42da'
  ];

  useEffect(() => {
    fetchInventory();
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/system/MACHINERY_CATEGORIES');
      if (Array.isArray(response.data)) setCategories(response.data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchInventory = async () => {
    try {
      const response = await api.get('/machinery');
      // Defensive check: Handle both the new object format and the old array format
      const data = response.data;
      
      if (data.assets && Array.isArray(data.assets)) {
        setItems(data.assets);
        setSummary({
          totalAssets: data.totalAssets || 0,
          lowStockItems: data.lowStockItems || 0,
          netAssetValue: data.netAssetValue || 0
        });
      } else if (Array.isArray(data)) {
        setItems(data);
        // Fallback calculation for summary if backend is still on old version
        setSummary({
          totalAssets: data.reduce((acc: number, i: any) => acc + (i.stock_count || 0), 0),
          lowStockItems: data.filter((i: any) => (i.stock_count || 0) < 5).length,
          netAssetValue: data.reduce((acc: number, i: any) => acc + (Number(i.unit_price || 0) * (i.stock_count || 0)), 0)
        });
      }
    } catch (error: any) {
      console.error('Failed to fetch inventory:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // Increased limit but we will compress
        setMessage({ text: 'IMAGE EXCEEDS 5MB LIMIT', type: 'error' });
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 800;
          const MAX_HEIGHT = 800;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
          setNewAsset({ ...newAsset, image: compressedBase64 });
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAsset.name || !newAsset.price) {
      setMessage({ text: 'MANDATORY FIELDS MISSING', type: 'error' });
      return;
    }
    setCreating(true);
    try {
      // Create a clean payload without the 'price' string field
      const payload = {
        name: newAsset.name,
        model: newAsset.model,
        category: newAsset.category,
        stock_count: Number(newAsset.stock_count),
        min_stock: Number(newAsset.min_stock),
        unit_price: Number(newAsset.price),
        image: newAsset.image
      };

      const response = await api.post('/machinery/log', payload);
      setIsModalOpen(false);
      setNewAsset({ name: '', model: '', category: 'OTHER', stock_count: 0, min_stock: 5, price: '', image: '' });
      fetchInventory();
      setMessage({ text: response.data.toast || 'Asset Logged', type: 'success' });
    } catch (error: any) {
      console.error('Failed to log asset:', error);
      const errorMsg = error.response?.data?.details || 'ACQUISITION LOGGING FAILED';
      setMessage({ text: errorMsg.toUpperCase(), type: 'error' });
    } finally {
      setCreating(false);
      setTimeout(() => setMessage({ text: '', type: '' }), 6000);
    }
  };

  const updateStock = async (id: string, current: number, delta: number) => {
    try {
      const newCount = Math.max(0, current + delta);
      await api.put(`/machinery/${id}`, { stock_count: newCount });
      fetchInventory();
    } catch (error) {
      console.error('Failed to update stock:', error);
    }
  };

  if (loading) return (
    <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        className="w-12 h-12 border-2 border-primary/20 border-t-primary rounded-full"
      />
      <p className="text-xs font-bold text-primary uppercase tracking-[0.3em] animate-pulse">Syncing Asset Records...</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
        <div>
          <h3 className="text-[10px] font-bold text-primary uppercase tracking-[0.4em] mb-1">Asset Intelligence</h3>
          <h2 className="text-3xl font-bold text-marble uppercase">Operational Inventory</h2>
          <p className="text-sm text-marble/50 mt-2 uppercase tracking-widest flex items-center gap-2 text-[10px]">
            Managing {items.length} High-Precision Machinery & Structural Items
          </p>
        </div>
        
        <div className="flex-1 max-w-md">
          <AnimatePresence>
            {message.text && (
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className={`flex items-center gap-3 px-6 py-3 rounded-industrial text-xs font-bold border ${
                  message.type === 'success' ? 'bg-success/10 text-success border-success/20' : 'bg-error/10 text-error border-error/20'
                }`}
              >
                {message.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                {message.text.toUpperCase()}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex gap-4">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={18} /> Add New Asset
          </button>
        </div>
      </div>

      {/* Summary Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Assets', val: summary.totalAssets, color: 'text-marble' },
          { label: 'Critical Threshold', val: summary.lowStockItems + ' Items', color: 'text-error' },
          { label: 'Asset Classes', val: items.length + ' Categories', color: 'text-primary' },
          { label: 'Net Asset Value', val: `₹${(summary.netAssetValue / 10000000).toFixed(2)}Cr`, color: 'text-marble' },
        ].map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card !p-5 border-surface-bright/40 bg-surface-container/50 shadow-lg"
          >
            <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest mb-1">{stat.label}</p>
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.val}</p>
          </motion.div>
        ))}
      </div>

      {/* Assets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            className="group card !p-0 overflow-hidden flex flex-col justify-between hover:border-primary/40 transition-all duration-300 relative bg-surface-container/30 backdrop-blur-sm shadow-xl"
          >
            {/* Header / ID */}
            <div className="p-6 border-b border-surface-bright/50 flex justify-between items-start bg-gradient-to-br from-surface-bright/10 to-transparent">
              <div>
                <span className="text-[8px] font-bold text-primary/60 uppercase tracking-[0.2em] block mb-1">SM-{item.id.substring(0, 6).toUpperCase()}</span>
                <span className="text-[10px] font-bold text-marble uppercase tracking-widest opacity-40">{item.model || 'INDUSTRIAL GRADE'}</span>
              </div>
              <span className={`status-badge ${
                item.status === 'OPTIMAL' ? 'text-success border-success/20 bg-success/5' : 
                item.status === 'RE-STOCK' ? 'text-primary border-primary/20 bg-primary/5' : 'text-error border-error/20 bg-error/5'
              }`}>
                {item.status}
              </span>
            </div>

            {/* Visual Placeholder */}
            <div className="h-48 bg-black flex items-center justify-center relative overflow-hidden group">
              <img 
                src={item.image || (machineryImages[index % machineryImages.length] + '?auto=format&fit=crop&q=80')} 
                alt={item.name}
                className="absolute inset-0 w-full h-full object-cover opacity-40 grayscale group-hover:grayscale-0 group-hover:scale-110 group-hover:opacity-60 transition-all duration-1000"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent opacity-80" />
              <div className="absolute bottom-4 left-6 flex items-center gap-3 z-10">
                <div className="w-8 h-8 rounded-industrial bg-primary/10 border border-primary/20 flex items-center justify-center text-primary backdrop-blur-sm">
                  <Zap size={16} />
                </div>
                <div className="text-[10px] font-bold text-marble uppercase tracking-widest">
                  {item.status === 'RE-STOCK' ? 'CORE STATUS: CRITICAL' : 'CORE STATUS: NOMINAL'}
                </div>
              </div>
            </div>

            {/* Info */}
            <div className="p-6 space-y-4">
              <Link to={`/inventory/${item.id}`}>
                <h4 className="text-xl font-bold text-marble group-hover:text-primary transition-colors leading-tight uppercase">{item.name}</h4>
              </Link>
              
              <div className="flex items-center justify-between pt-4 border-t border-surface-bright/50">
                <div className="space-y-1">
                  <p className="text-[8px] font-bold opacity-30 uppercase tracking-widest">Unit Liquidity</p>
                  <p className="text-sm font-bold text-marble">₹{(Number(item.unit_price) || 0).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => updateStock(item.id, item.stock_count, -1)}
                    className="w-8 h-8 rounded-industrial border border-surface-bright flex items-center justify-center text-marble/40 hover:text-error hover:border-error transition-all"
                  >
                    <Minus size={14} />
                  </button>
                  <div className="text-center min-w-[32px]">
                    <p className="text-[8px] font-bold opacity-30 uppercase">Stock</p>
                    <p className="text-sm font-bold text-marble">{item.stock_count}</p>
                  </div>
                  <button 
                    onClick={() => updateStock(item.id, item.stock_count, 1)}
                    className="w-8 h-8 rounded-industrial border border-surface-bright flex items-center justify-center text-marble/40 hover:text-primary hover:border-primary transition-all"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="p-4 bg-surface-bright/10 flex gap-3">
              <Link to={`/inventory/${item.id}`} className="btn-secondary flex-1 py-3 flex items-center justify-center gap-2 group/btn">
                <span className="text-[10px] font-bold tracking-widest uppercase">View Center</span>
                <ArrowRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />
              </Link>
              <button 
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setSelectedItem(item);
                }}
                className="p-3 bg-surface-bright/20 hover:bg-primary/10 text-marble/40 hover:text-primary transition-colors rounded-industrial border border-surface-bright hover:border-primary/20"
                title="Quick View"
              >
                <Eye size={18} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Add New Asset Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center px-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-surface/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-xl card bg-surface-container relative z-10 p-12 border-primary/20"
            >
              <button 
                onClick={() => setIsModalOpen(false)}
                className="absolute top-8 right-8 text-marble/20 hover:text-marble transition-colors"
              >
                <X size={24} />
              </button>

              <div className="space-y-8">
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold text-marble uppercase">Add New Asset</h3>
                  <p className="text-[10px] text-primary font-bold uppercase tracking-[0.3em]">Inventory Records Entry</p>
                </div>

                <form onSubmit={handleCreate} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Asset Name</label>
                    <input 
                      type="text" 
                      required
                      value={newAsset.name}
                      onChange={e => setNewAsset({...newAsset, name: e.target.value})}
                      placeholder="ENTER MACHINERY OR MATERIAL TYPE"
                      className="w-full bg-surface border border-surface-bright py-4 px-6 rounded-industrial text-sm text-marble focus:border-primary outline-none uppercase placeholder:text-marble/10"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Model / Grade</label>
                      <input 
                        type="text" 
                        required
                        value={newAsset.model}
                        onChange={e => setNewAsset({...newAsset, model: e.target.value})}
                        placeholder="SPECIFICATION"
                        className="w-full bg-surface border border-surface-bright py-4 px-6 rounded-industrial text-sm text-marble focus:border-primary outline-none uppercase"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Category</label>
                      <select 
                        value={newAsset.category}
                        onChange={e => setNewAsset({...newAsset, category: e.target.value})}
                        className="w-full bg-surface border border-surface-bright py-4 px-6 rounded-industrial text-sm text-marble focus:border-primary outline-none uppercase"
                      >
                        {categories.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Initial Stock</label>
                      <input 
                        type="number" 
                        required
                        value={newAsset.stock_count}
                        onChange={e => setNewAsset({...newAsset, stock_count: Number(e.target.value)})}
                        className="w-full bg-surface border border-surface-bright py-4 px-6 rounded-industrial text-sm text-marble focus:border-primary outline-none uppercase"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Min Stock Threshold</label>
                      <input 
                        type="number" 
                        required
                        value={newAsset.min_stock}
                        onChange={e => setNewAsset({...newAsset, min_stock: Number(e.target.value)})}
                        className="w-full bg-surface border border-surface-bright py-4 px-6 rounded-industrial text-sm text-marble focus:border-primary outline-none uppercase"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Unit Price (₹)</label>
                      <input 
                        type="number" 
                        required
                        value={newAsset.price}
                        onChange={e => setNewAsset({...newAsset, price: e.target.value})}
                        placeholder="VALUE IN INR"
                        className="w-full bg-surface border border-surface-bright py-4 px-6 rounded-industrial text-sm text-marble focus:border-primary outline-none uppercase"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-marble/40 uppercase tracking-widest pl-1">Image Photo</label>
                      <div className="relative h-[54px]">
                        <input 
                          type="file" 
                          accept="image/*"
                          onChange={handleImageChange}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        />
                        <div className="w-full h-full bg-surface border border-surface-bright rounded-industrial flex items-center justify-center gap-2 text-marble/20 hover:text-primary hover:border-primary/40 transition-all overflow-hidden">
                          {newAsset.image ? (
                            <img src={newAsset.image} className="w-full h-full object-cover" alt="Preview" />
                          ) : (
                            <>
                              <Plus size={14} />
                              <span className="text-[8px] font-bold uppercase tracking-widest">Upload Photo</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    disabled={creating}
                    className="btn-primary w-full py-5 flex items-center justify-center gap-3 group overflow-hidden relative"
                  >
                    {creating ? <Loader2 size={20} className="animate-spin" /> : <TrendingUp size={20} />}
                    <span className="text-sm font-bold tracking-[0.2em]">{creating ? 'SAVING...' : 'SAVE TO INVENTORY'}</span>
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-white/10 to-primary/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
  
      {/* Detail View Modal */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center px-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedItem(null)}
              className="absolute inset-0 bg-surface/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-2xl card bg-surface-container relative z-10 p-0 overflow-hidden border-primary/20"
            >
              <div className="h-48 relative overflow-hidden">
                <img 
                  src={selectedItem.image || (machineryImages[items.indexOf(selectedItem) % machineryImages.length] + '?auto=format&fit=crop&q=80')} 
                  alt={selectedItem.name}
                  className="w-full h-full object-cover opacity-50"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface-container to-transparent" />
                <div className="absolute bottom-6 left-8">
                  <p className="text-[10px] font-bold text-primary uppercase tracking-[0.4em] mb-1">Asset Intelligence</p>
                  <h3 className="text-2xl font-bold text-marble uppercase">{selectedItem.name}</h3>
                </div>
                <button 
                  onClick={() => setSelectedItem(null)}
                  className="absolute top-8 right-8 text-marble/20 hover:text-marble transition-colors p-2 bg-black/20 rounded-full backdrop-blur-sm"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-8 space-y-8">
                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Model / Specification</p>
                      <p className="text-sm font-bold text-marble">{selectedItem.model || 'INDUSTRIAL GRADE'}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Asset Category</p>
                      <p className="text-sm font-bold text-marble">{selectedItem.category}</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-1 text-right">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Acquisition Value</p>
                      <p className="text-lg font-bold text-primary">₹{(Number(selectedItem.unit_price) || 0).toLocaleString()}</p>
                    </div>
                    <div className="space-y-1 text-right">
                      <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Last Maintenance</p>
                      <p className="text-sm font-bold text-marble">{new Date(selectedItem.updatedAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 rounded-industrial bg-surface border border-surface-bright text-center space-y-1">
                    <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Current Stock</p>
                    <p className="text-xl font-bold text-marble">{selectedItem.stock_count}</p>
                  </div>
                  <div className="p-4 rounded-industrial bg-surface border border-surface-bright text-center space-y-1">
                    <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Safety Limit</p>
                    <p className="text-xl font-bold text-marble">{selectedItem.min_stock}</p>
                  </div>
                  <div className="p-4 rounded-industrial bg-surface border border-surface-bright text-center space-y-1">
                    <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Asset Status</p>
                    <p className={`text-[10px] font-bold uppercase mt-1 ${
                      selectedItem.status === 'OPTIMAL' ? 'text-success' : 
                      selectedItem.status === 'RE-STOCK' ? 'text-primary' : 'text-error'
                    }`}>{selectedItem.status}</p>
                  </div>
                </div>

                <div className="pt-4 flex gap-4">
                  <Link 
                    to={`/inventory/${selectedItem.id}`}
                    className="btn-primary flex-1 py-4 flex items-center justify-center gap-2"
                  >
                    ACCESS ASSET CONTROL CENTER <ChevronRight size={18} />
                  </Link>
                  <button 
                    onClick={() => setSelectedItem(null)}
                    className="btn-secondary px-8 py-4"
                  >
                    CLOSE
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Inventory;
