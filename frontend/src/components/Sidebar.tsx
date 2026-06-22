import React from 'react';
import { NavLink, useNavigate, useLocation, matchPath } from 'react-router-dom';
import {
  LayoutDashboard, Scissors, Truck, Receipt, BarChart3,
  LogOut, UserSearch, Building, Image as ImageIcon,
  Bell, Zap, Headphones, X, ShoppingCart, Users as UsersIcon,
  Settings, ChevronDown, Shield, Megaphone, ListChecks, FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SidebarProps {
  onClose?: () => void;
}

// ─── Role definitions ───────────────────────────────────────────────────────
type Role = 'ADMIN' | 'MANAGER' | 'FINANCE' | 'OPERATIONS' | 'CUSTOMER';

interface MenuItem {
  icon: React.ElementType;
  label: string;
  path: string;
  roles?: Role[];        // undefined = all roles
  key: string;           // Unique key for permission check
}

interface MenuGroup {
  label: string;
  roles?: Role[];        // hides entire section if user lacks role
  items: MenuItem[];
}

const MENU_GROUPS: MenuGroup[] = [
  {
    label: 'Overview',
    items: [
      { key: 'dashboard', icon: LayoutDashboard, label: 'Dashboard', path: '/' },
      { key: 'notifications', icon: Bell,            label: 'Notifications', path: '/notifications' },
      { key: 'gallery', icon: ImageIcon,       label: 'Gallery',       path: '/gallery' },
    ],
  },
  {
    label: 'Management',
    roles: ['ADMIN', 'MANAGER'],
    items: [
      { key: 'projects', icon: Scissors,   label: 'Projects', path: '/projects',  roles: ['ADMIN', 'MANAGER'] },
      { key: 'leads', icon: UserSearch, label: 'Leads',    path: '/leads',     roles: ['ADMIN', 'MANAGER'] },
    ],
  },
  {
    label: 'Finance',
    roles: ['ADMIN', 'FINANCE'],
    items: [
      { key: 'finance', icon: Receipt,  label: 'Finance',           path: '/finance',   roles: ['ADMIN', 'FINANCE'] },
      { key: 'analytics', icon: BarChart3, label: 'Expense Analytics', path: '/analytics', roles: ['ADMIN', 'FINANCE'] },
    ],
  },
  {
    label: 'Operations',
    roles: ['ADMIN', 'MANAGER', 'OPERATIONS'],
    items: [
      { key: 'inventory', icon: Truck,        label: 'Inventory',   path: '/inventory',   roles: ['ADMIN', 'MANAGER', 'OPERATIONS'] },
      { key: 'procurement', icon: ShoppingCart, label: 'Procurement', path: '/procurement', roles: ['ADMIN', 'MANAGER', 'OPERATIONS'] },
      { key: 'operations', icon: Zap,          label: 'Operations',  path: '/operations',  roles: ['ADMIN', 'MANAGER', 'OPERATIONS'] },
      { key: 'studio', icon: Building,     label: 'Studio',      path: '/studio',      roles: ['ADMIN', 'OPERATIONS'] },
    ],
  },
  {
    label: 'Admin',
    roles: ['ADMIN'],
    items: [
      { key: 'users', icon: UsersIcon, label: 'Team Members',   path: '/users',    roles: ['ADMIN'] },
      { key: 'security-logs', icon: Shield,    label: 'Security Logs',  path: '/security-logs', roles: ['ADMIN'] },
      { key: 'broadcast', icon: Megaphone, label: 'Broadcast',      path: '/broadcast',     roles: ['ADMIN'] },
      { key: 'menu-management', icon: ListChecks, label: 'Menu Management', path: '/menu-management', roles: ['ADMIN'] },
      { key: 'settings', icon: Settings,  label: 'System Settings', path: '/settings', roles: ['ADMIN'] },
    ],
  },
  {
    label: 'Help',
    items: [
      { key: 'support', icon: Headphones, label: 'Support', path: '/support' },
      { key: 'requirements', icon: FileText, label: 'Project Requests', path: '/requirements' },
    ],
  },
];

const ROLE_COLORS: Record<string, string> = {
  ADMIN:      'bg-primary/20 text-primary border-primary/30',
  MANAGER:    'bg-success/20 text-success border-success/30',
  FINANCE:    'bg-blue-500/20 text-blue-400 border-blue-500/30',
  OPERATIONS: 'bg-warning/20 text-warning border-warning/30',
  CUSTOMER:   'bg-marble/10 text-marble/50 border-marble/20',
};

// ─── Component ───────────────────────────────────────────────────────────────
const Sidebar: React.FC<SidebarProps> = ({ onClose }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const role = (user?.role || 'CUSTOMER') as Role;

  const location = useLocation();

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return !!matchPath({ path, end: false }, location.pathname);
  };

  const [menuPerms, setMenuPerms] = React.useState<any[]>([]);

  React.useEffect(() => {
    const fetchPerms = async () => {
      try {
        const res = await api.get('/admin/menu/permissions');
        setMenuPerms(res.data);
      } catch (err) {
        console.error('Sidebar: Failed to fetch permissions');
      }
    };
    fetchPerms();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Filter groups & items the user can see
  const visibleGroups = MENU_GROUPS
    .filter(g => !g.roles || g.roles.includes(role))
    .map(g => ({
      ...g,
      items: g.items.filter(item => {
        // 1. Check Role constraint
        if (item.roles && !item.roles.includes(role)) return false;
        
        // 2. Check Dynamic Visibility (Menu Permissions)
        const perm = menuPerms.find(p => p.role === role && p.menuKey === item.key);
        if (perm && perm.isVisible === false) return false;
        
        return true;
      }),
    }))
    .filter(g => g.items.length > 0);

  return (
    <aside className="w-full h-screen bg-surface-container border-r border-surface-bright flex flex-col overflow-hidden">

      {/* Logo */}
      <div className="p-8 space-y-1 relative shrink-0">
        {onClose && (
          <button onClick={onClose}
            className="absolute top-6 right-6 p-2 text-marble/20 hover:text-primary lg:hidden transition-colors">
            <X size={20} />
          </button>
        )}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-industrial flex items-center justify-center shrink-0">
            <Building size={20} className="text-surface" />
          </div>
          <h1 className="text-marble font-bold text-lg tracking-tight truncate uppercase">STONE &amp; MACHINE</h1>
        </motion.div>
        <p className="text-[10px] text-primary font-bold uppercase tracking-[0.3em] pl-11">Enterprise Portal</p>
      </div>

      {/* Nav Groups */}
      <nav className="flex-1 px-4 py-2 space-y-1 overflow-y-auto">
        {visibleGroups.map((group, gi) => (
          <div key={group.label} className={gi > 0 ? 'mt-4' : ''}>
            {/* Section Label */}
            <p className="text-[8px] font-bold text-marble/20 uppercase tracking-[0.3em] px-3 py-2 select-none">
              {group.label}
            </p>

            {/* Items */}
            {group.items.map((item, idx) => {
              const active = isActive(item.path);
              return (
                <motion.div
                  key={item.path}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: (gi * 5 + idx) * 0.03 }}
                >
                  <NavLink
                    to={item.path}
                    onClick={onClose}
                    className={cn(
                      'flex items-center gap-3 px-4 py-2.5 rounded-industrial transition-all duration-200 group relative',
                      active
                        ? 'bg-primary/10 text-primary font-bold'
                        : 'text-marble/50 hover:text-marble hover:bg-surface-bright'
                    )}
                  >
                    {/* Active left bar */}
                    {active && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-primary rounded-r-full" />
                    )}
                    <item.icon
                      size={16}
                      className={cn(
                        'shrink-0 transition-transform',
                        active ? 'text-primary' : 'group-hover:scale-110'
                      )}
                    />
                    <span className="text-[11px] uppercase tracking-widest truncate">{item.label}</span>
                  </NavLink>
                </motion.div>
              );
            })}
          </div>
        ))}
      </nav>

      {/* User Card + Logout */}
      <div className="p-5 border-t border-surface-bright bg-surface/50 mt-auto shrink-0">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-full bg-surface-bright flex items-center justify-center text-primary font-bold text-xs border border-primary/20 shrink-0 uppercase overflow-hidden">
            {user?.profileImage ? (
              <img src={user.profileImage} alt={user?.name} className="w-full h-full object-cover" />
            ) : (
              user?.name?.charAt(0) || 'U'
            )}
          </div>
          <div className="overflow-hidden flex-1 min-w-0">
            <p className="text-[10px] font-bold text-marble truncate uppercase tracking-tighter">
              {user?.name || 'Anonymous User'}
            </p>
            <span className={cn(
              'text-[8px] font-bold px-2 py-0.5 rounded border uppercase tracking-widest inline-block mt-0.5',
              ROLE_COLORS[role] || ROLE_COLORS.CUSTOMER
            )}>
              {role}
            </span>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 w-full text-marble/40 hover:text-error hover:bg-error/5 transition-all rounded-industrial group"
        >
          <LogOut size={15} className="group-hover:-translate-x-0.5 transition-transform shrink-0" />
          <span className="text-[11px] uppercase tracking-widest">Logout Account</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
