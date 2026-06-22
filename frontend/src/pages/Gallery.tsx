import React, { useState, useEffect } from 'react';
import { 
  Image as ImageIcon, Search, Filter, 
  Maximize2, Share2, Heart, Download,
  Layers, Globe, Building, ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import api from '../services/api';

const Gallery = () => {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const stableImages = [
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c',
    'https://images.unsplash.com/photo-1600607687940-c52af096999c',
    'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b',
    'https://images.unsplash.com/photo-1600121848594-d8644e57abab',
    'https://images.unsplash.com/photo-1600573472591-ee6b68d14c68',
    'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0',
    'https://images.unsplash.com/photo-1600566753190-17f0bcd0a6d4',
    'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde',
    'https://images.unsplash.com/photo-1600585154542-6379b7478bad',
    'https://images.unsplash.com/photo-1600607687644-c7171b42498f'
  ];

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await api.get('/projects');
        setProjects(response.data);
      } catch (error) {
        console.error('Failed to fetch projects:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const galleries = [
    { 
      id: 1, 
      title: 'Architectural Marble', 
      count: 12, 
      img: stableImages[0] + '?auto=format&fit=crop&q=80',
      tag: 'FINISHING'
    },
    { 
      id: 2, 
      title: 'Industrial Granite', 
      count: 8, 
      img: stableImages[1] + '?auto=format&fit=crop&q=80',
      tag: 'STRUCTURAL'
    },
    { 
      id: 3, 
      title: 'Luxury Onyx', 
      count: 5, 
      img: stableImages[2] + '?auto=format&fit=crop&q=80',
      tag: 'AESTHETIC'
    },
    { 
      id: 4, 
      title: 'Limestone Façades', 
      count: 15, 
      img: stableImages[3] + '?auto=format&fit=crop&q=80',
      tag: 'EXTERIOR'
    },
  ];

  if (loading) return (
    <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
      <div className="w-12 h-12 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
      <p className="text-xs font-bold text-primary uppercase tracking-[0.3em]">Loading Visual Matrix...</p>
    </div>
  );

  return (
    <div className="space-y-12 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h3 className="text-[10px] font-bold text-primary uppercase tracking-[0.4em] mb-1">Visual Repository</h3>
          <h2 className="text-3xl font-bold text-marble uppercase">Project Showcases</h2>
          <p className="text-sm text-marble/50 mt-2 uppercase tracking-widest flex items-center gap-2 text-[10px]">
            High-Resolution Architectural Documentation Records
          </p>
        </div>
        <div className="flex gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-marble/30" size={14} />
            <input 
              type="text" 
              placeholder="Query Visuals..." 
              className="bg-surface border border-surface-bright py-2 pl-10 pr-4 rounded-industrial text-[10px] text-marble w-64 focus:border-primary outline-none uppercase tracking-widest"
            />
          </div>
          <button className="btn-secondary !p-2">
            <Filter size={18} />
          </button>
        </div>
      </div>

      {/* Featured Collections */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {galleries.map((g, i) => (
          <motion.div
            key={g.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="group card !p-0 overflow-hidden relative h-[300px] border-surface-bright/40 hover:border-primary/40 transition-all cursor-pointer shadow-xl"
          >
            <img src={g.img} alt={g.title} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80" />
            
            <div className="absolute top-4 right-4">
              <span className="text-[8px] font-bold bg-primary text-surface px-2 py-1 rounded-industrial uppercase tracking-widest">{g.tag}</span>
            </div>

            <div className="absolute bottom-6 left-6 right-6">
              <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] mb-1">{g.count} Visuals</p>
              <h4 className="text-lg font-bold text-marble uppercase leading-tight group-hover:text-primary transition-colors">{g.title}</h4>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Live Project Feed */}
      <div className="space-y-6 pt-12">
        <div className="flex items-center gap-4 mb-8">
          <h3 className="text-xs font-bold text-marble uppercase tracking-[0.3em]">Active Project Feed</h3>
          <div className="h-px flex-1 bg-surface-bright" />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {projects.map((prj, i) => (
            <motion.div
              key={prj.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + (i * 0.05) }}
              className="group aspect-square relative rounded-industrial overflow-hidden border border-surface-bright hover:border-primary/40 transition-all shadow-lg"
            >
              <Link to={`/projects/${prj.id}`}>
                <img 
                  src={prj.siteVisuals || (stableImages[i % stableImages.length] + '?auto=format&fit=crop&q=80')} 
                  alt={prj.title}
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                  <Maximize2 size={24} className="text-primary" />
                  <span className="text-[8px] font-bold text-marble uppercase tracking-widest">View Details</span>
                </div>
                <div className="absolute bottom-3 left-3 right-3">
                  <div className="bg-surface/90 backdrop-blur-md p-2 rounded-industrial border border-surface-bright group-hover:border-primary/20 transition-all">
                    <p className="text-[8px] font-bold text-marble uppercase truncate">{prj.title}</p>
                    <p className="text-[6px] text-primary font-bold uppercase tracking-widest mt-0.5">{prj.status}</p>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}

          {/* Empty State Fillers if few projects */}
          {projects.length < 5 && Array.from({ length: 5 - projects.length }).map((_, i) => (
            <div key={i} className="aspect-square bg-surface-bright/20 rounded-industrial border border-dashed border-surface-bright/20 flex flex-col items-center justify-center gap-2 grayscale opacity-40">
              <ImageIcon size={24} className="text-marble/10" />
              <span className="text-[6px] font-bold uppercase tracking-widest">Entry Pending</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Gallery;
