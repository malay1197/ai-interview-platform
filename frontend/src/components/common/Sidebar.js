import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  LayoutDashboard, FileText, MessageSquare, History,
  User, LogOut, Moon, Sun, Menu, X, BrainCircuit, ChevronRight
} from 'lucide-react';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/resume', icon: FileText, label: 'Resume Analyzer' },
  { to: '/interview', icon: MessageSquare, label: 'Mock Interview' },
  { to: '/history', icon: History, label: 'History' },
  { to: '/profile', icon: User, label: 'Profile' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { isDark, toggle } = useTheme();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };

  const SidebarContent = ({ mobile = false }) => (
    <div className={`flex flex-col h-full ${collapsed && !mobile ? 'items-center' : ''}`}>
      {/* Logo */}
      <div className={`flex items-center gap-3 mb-8 ${collapsed && !mobile ? 'justify-center' : ''}`}>
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-glow-sm flex-shrink-0">
          <BrainCircuit size={20} className="text-white" />
        </div>
        {(!collapsed || mobile) && (
          <div>
            <h1 className="font-bold text-lg gradient-text leading-none">PrepAI</h1>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Interview Platform</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => mobile && setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-sm font-medium group
              ${collapsed && !mobile ? 'justify-center w-10 h-10' : ''}
              ${isActive
                ? 'bg-gradient-to-r from-brand-500/20 to-brand-600/10 text-brand-500 border border-brand-500/20'
                : 'hover:bg-[var(--surface-3)]'
              }`
            }
            style={({ isActive }) => ({ color: isActive ? '#6272fa' : 'var(--text-muted)' })}
          >
            <Icon size={18} className="flex-shrink-0" />
            {(!collapsed || mobile) && <span>{label}</span>}
            {(!collapsed || mobile) && <ChevronRight size={14} className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />}
          </NavLink>
        ))}
      </nav>

      {/* Bottom section */}
      <div className="space-y-2 mt-4 pt-4" style={{ borderTop: '1px solid var(--border)' }}>
        {/* User info */}
        {(!collapsed || mobile) && (
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl" style={{ background: 'var(--surface-3)' }}>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold truncate" style={{ color: 'var(--text)' }}>{user?.name}</p>
              <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{user?.email}</p>
            </div>
          </div>
        )}

        {/* Theme toggle */}
        <button
          onClick={toggle}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl w-full transition-all hover:bg-[var(--surface-3)] text-sm font-medium ${collapsed && !mobile ? 'justify-center' : ''}`}
          style={{ color: 'var(--text-muted)' }}
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
          {(!collapsed || mobile) && <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>}
        </button>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl w-full transition-all hover:bg-red-50 dark:hover:bg-red-900/20 text-sm font-medium ${collapsed && !mobile ? 'justify-center' : ''}`}
          style={{ color: '#f43f5e' }}
        >
          <LogOut size={18} />
          {(!collapsed || mobile) && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex flex-col h-screen sticky top-0 p-4 transition-all duration-300 flex-shrink-0`}
        style={{
          width: collapsed ? '72px' : '240px',
          background: 'var(--surface-2)',
          borderRight: '1px solid var(--border)',
        }}
      >
        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-6 w-6 h-6 rounded-full flex items-center justify-center shadow-md z-10 transition-all hover:scale-110"
          style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}
        >
          <ChevronRight size={12} style={{ color: 'var(--text-muted)', transform: collapsed ? 'rotate(0)' : 'rotate(180deg)', transition: 'transform 0.3s' }} />
        </button>
        <SidebarContent />
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 px-4 py-3 flex items-center justify-between" style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
            <BrainCircuit size={16} className="text-white" />
          </div>
          <span className="font-bold gradient-text">PrepAI</span>
        </div>
        <button onClick={() => setMobileOpen(true)} style={{ color: 'var(--text)' }}>
          <Menu size={22} />
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="relative w-72 h-full p-4 flex flex-col" style={{ background: 'var(--surface-2)' }}>
            <button onClick={() => setMobileOpen(false)} className="absolute top-4 right-4" style={{ color: 'var(--text-muted)' }}>
              <X size={20} />
            </button>
            <SidebarContent mobile />
          </div>
        </div>
      )}
    </>
  );
}
