import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  History, 
  TrendingUp, 
  Settings, 
  LogOut, 
  Sun, 
  Moon, 
  Menu, 
  X,
  School
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Sidebar({ currentPage, onNavigate }) {
  const { user, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false); // Mobile sidebar drawer state

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'create', label: 'Create Summary', icon: PlusCircle },
    { id: 'history', label: 'History & Records', icon: History },
    { id: 'insights', label: 'AI Insights', icon: TrendingUp },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    onNavigate('landing');
  };

  const SidebarContent = () => (
    <div className="h-full flex flex-col justify-between bg-slate-900 text-slate-100 border-r border-slate-800">
      {/* Brand Header */}
      <div>
        <div className="h-16 flex items-center px-6 border-b border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-550 to-accent-500 flex items-center justify-center font-bold text-white shadow-md shadow-brand-550/20">
              P
            </div>
            <span className="text-lg font-bold tracking-tight text-white">
              ParentConnect <span className="text-accent-400">AI</span>
            </span>
          </div>
        </div>

        {/* Demo Mode Notice */}
        {user?.isDemo && (
          <div className="mx-4 mt-4 px-3 py-2 bg-violet-950/40 border border-violet-500/20 rounded-xl text-[10px] text-violet-300 font-light flex items-center space-x-1.5 animate-pulse">
            <span className="w-1.5 h-1.5 bg-violet-400 rounded-full shrink-0" />
            <span>Running in Demo Mode</span>
          </div>
        )}

        {/* Navigation Items */}
        <nav className="mt-6 px-4 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition duration-150 ${
                  isActive
                    ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/10'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Profile & Controls */}
      <div className="p-4 border-t border-slate-800 space-y-4">
        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="w-full flex items-center justify-between px-3 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-xs text-slate-400 hover:text-white transition duration-150"
        >
          <span className="font-medium">Dark Mode</span>
          {isDarkMode ? (
            <Moon className="w-4 h-4 text-accent-400" />
          ) : (
            <Sun className="w-4 h-4 text-amber-400" />
          )}
        </button>

        {/* Profile Card */}
        <div className="flex items-center space-x-3 bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/80">
          {user?.schoolLogo ? (
            <img src={user.schoolLogo} alt="Logo" className="w-9 h-9 rounded-lg bg-slate-800 object-cover border border-slate-700" />
          ) : (
            <div className="w-9 h-9 rounded-lg bg-slate-800 flex items-center justify-center font-bold text-sm text-brand-400 border border-slate-700 shrink-0 uppercase">
              {user?.displayName ? user.displayName.substring(0, 2) : 'TE'}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h4 className="text-xs font-semibold text-white truncate">{user?.displayName || 'Educator'}</h4>
            <p className="text-[10px] text-slate-500 truncate flex items-center space-x-0.5">
              <School className="w-3 h-3 text-slate-500 shrink-0" />
              <span className="truncate">{user?.schoolName || 'St. Mary School'}</span>
            </p>
          </div>
          
          {/* Logout Button */}
          <button
            onClick={handleLogout}
            title="Log Out"
            className="text-slate-500 hover:text-rose-400 transition p-1 rounded-md"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Navbar */}
      <div className="md:hidden h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 sticky top-0 z-40">
        <div className="flex items-center space-x-2">
          <div className="w-7 h-7 rounded-md bg-gradient-to-tr from-brand-550 to-accent-500 flex items-center justify-center font-bold text-white text-xs">
            P
          </div>
          <span className="font-bold text-slate-200 text-sm">ParentConnect AI</span>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="text-slate-400 hover:text-white p-1"
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Desktop Sidebar (Permanent) */}
      <div className="hidden md:block w-64 h-screen fixed top-0 left-0 z-30 shrink-0">
        <SidebarContent />
      </div>

      {/* Mobile Sidebar Overlay Drawer */}
      {isOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          {/* Backdrop */}
          <div className="fixed inset-0 bg-black/60" onClick={() => setIsOpen(false)} />
          {/* Drawer content */}
          <div className="relative w-64 max-w-xs h-full flex-col z-50">
            <SidebarContent />
          </div>
        </div>
      )}
    </>
  );
}
