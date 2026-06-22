import React, { useState, useEffect, useRef } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Bell, ShieldCheck, Globe, Menu, X, Loader2, ArrowRight, Box, User, Briefcase } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Layout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user } = useAuth();
  
  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000); // Poll every 30s
    return () => clearInterval(interval);
  }, []);

  const fetchUnreadCount = async () => {
    try {
      const response = await api.get('/notifications');
      const unread = response.data.filter((n: any) => !n.read).length;
      setUnreadCount(unread);
    } catch (error) {
      console.error('Failed to fetch notifications count:', error);
    }
  };
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.length > 1) {
        setIsSearching(true);
        try {
          const response = await api.get(`/admin/search?q=${searchQuery}`);
          setSearchResults(response.data.results);
          setShowResults(true);
        } catch (error) {
          console.error('Search failed:', error);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults([]);
        setShowResults(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handleResultClick = (path: string) => {
    navigate(path);
    setShowResults(false);
    setSearchQuery('');
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'PROJECT': return <Briefcase size={14} className="text-primary" />;
      case 'ASSET': return <Box size={14} className="text-primary" />;
      case 'CLIENT': return <User size={14} className="text-primary" />;
      default: return <Search size={14} />;
    }
  };

  return (
    <div className="flex h-screen bg-surface overflow-hidden">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block w-72 h-full shrink-0">
        <Sidebar />
      </div>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-surface/80 backdrop-blur-md z-[60] lg:hidden"
            />
            <motion.div
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-72 z-[70] lg:hidden"
            >
              <Sidebar onClose={() => setIsMobileMenuOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>
      
      <main className="flex-1 flex flex-col min-w-0 h-full relative">
        {/* Premium Header */}
        <header className="h-20 border-b border-surface-bright bg-surface-container/50 backdrop-blur-md shrink-0 z-50 px-4 md:px-8 flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 text-marble/60 hover:text-primary transition-colors lg:hidden"
            >
              <Menu size={24} />
            </button>

            <div className="hidden sm:flex flex-1 max-w-xl relative" ref={searchRef}>
              <div className="relative group w-full">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-marble/30 group-focus-within:text-primary transition-colors">
                  {isSearching ? <Loader2 size={18} className="animate-spin text-primary" /> : <Search size={18} />}
                </div>
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => searchQuery.length > 1 && setShowResults(true)}
                  placeholder="Search Portal (Projects, Assets, Clients)..." 
                  className="w-full bg-surface border border-surface-bright py-2.5 pl-12 pr-4 rounded-industrial focus:outline-none focus:border-primary transition-all text-sm placeholder:text-marble/20"
                />
              </div>

              {/* Search Results Dropdown */}
              <AnimatePresence>
                {showResults && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 right-0 mt-2 card !p-2 bg-surface-container border-surface-bright shadow-2xl max-h-[400px] overflow-y-auto z-[100]"
                  >
                    {searchResults.length > 0 ? (
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold text-marble/40 uppercase tracking-widest p-3">System Search Results</p>
                        {searchResults.map((result) => (
                          <button
                            key={`${result.type}-${result.id}`}
                            onClick={() => handleResultClick(result.path)}
                            className="w-full flex items-center justify-between p-3 rounded-industrial hover:bg-surface-bright transition-all group text-left"
                          >
                            <div className="flex items-center gap-4">
                              <div className="w-8 h-8 rounded-industrial bg-surface flex items-center justify-center border border-surface-bright group-hover:border-primary/20">
                                {getIcon(result.type)}
                              </div>
                              <div>
                                <p className="text-xs font-bold text-marble group-hover:text-primary transition-colors">{result.title}</p>
                                <p className="text-[10px] text-marble/40 uppercase tracking-widest">{result.type} • {result.sub}</p>
                              </div>
                            </div>
                            <ArrowRight size={14} className="text-marble/20 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="p-8 text-center">
                        <Search size={32} className="mx-auto text-marble/10 mb-4" />
                        <p className="text-xs font-bold text-marble/40 uppercase tracking-widest">No matching nodes found</p>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-6 pl-4">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-industrial bg-success/10 border border-success/20">
              <ShieldCheck size={14} className="text-success" />
              <span className="text-[10px] font-bold text-success uppercase tracking-widest">Secure Node</span>
            </div>
            
            <div className="flex items-center gap-2 md:gap-4 text-marble/40">
              <Link to="/notifications" className="hover:text-primary transition-colors relative p-2">
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full" />
                )}
              </Link>
              <button className="hidden sm:block hover:text-primary transition-colors p-2">
                <Globe size={20} />
              </button>
            </div>

            <div className="h-8 w-px bg-surface-bright mx-1 md:mx-2" />

            <Link to="/profile" className="flex items-center gap-3 md:gap-4 group">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-marble group-hover:text-primary transition-colors uppercase truncate max-w-[120px]">{user?.name || 'Personnel'}</p>
                <p className="text-[10px] text-marble/40 uppercase tracking-widest">{user?.role || 'Admin'}</p>
              </div>
              <div className="w-10 h-10 rounded-industrial bg-surface-bright border border-primary/20 flex items-center justify-center overflow-hidden group-hover:border-primary transition-all shrink-0">
                {user?.profileImage ? (
                  <img src={user.profileImage} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-primary/20 to-transparent flex items-center justify-center text-primary font-bold uppercase">
                    {user?.name?.charAt(0) || 'U'}
                  </div>
                )}
              </div>
            </Link>
          </div>
        </header>

        {/* Page Content with Scroll */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

export default Layout;
