import React, { useState } from 'react';
import { 
  Wallet, 
  Sparkles, 
  Bell, 
  Moon, 
  Sun, 
  User, 
  Plus, 
  Download, 
  PieChart, 
  TrendingUp, 
  Calendar, 
  Target, 
  LogOut, 
  ShieldCheck 
} from 'lucide-react';
import { UserProfile, NotificationItem } from '../types';

interface HeaderProps {
  user: UserProfile;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onToggleTheme: () => void;
  onOpenAddExpense: () => void;
  onOpenProfile: () => void;
  onOpenAuth: () => void;
  onExportPDF: () => void;
  notifications: NotificationItem[];
  onOpenNotifications: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  activeTab,
  setActiveTab,
  onToggleTheme,
  onOpenAddExpense,
  onOpenProfile,
  onOpenAuth,
  onExportPDF,
  notifications,
  onOpenNotifications,
}) => {
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: PieChart },
    { id: 'expenses', label: 'Expenses', icon: Wallet },
    { id: 'subscriptions', label: 'Subscriptions', icon: Calendar },
    { id: 'ai-insights', label: 'AI Insights', icon: Sparkles, badge: 'AI' },
    { id: 'forecasting', label: 'Forecast', icon: TrendingUp },
    { id: 'goals', label: 'Goals', icon: Target },
  ];

  return (
    <header className="sticky top-0 z-30 transition-all duration-300 backdrop-blur-xl bg-slate-100/90 dark:bg-slate-900/90 border-b border-slate-200/60 dark:border-slate-800/60 px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
        
        {/* Brand Logo */}
        <div className="flex items-center gap-2.5 cursor-pointer shrink-0" onClick={() => setActiveTab('dashboard')}>
          <div className="w-9 h-9 sm:w-11 sm:h-11 bg-indigo-600 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-[0_8px_16px_-4px_rgba(79,70,229,0.4)] text-white font-black text-lg sm:text-xl">
            T
          </div>
          <div>
            <h1 className="text-lg sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
              <span>TRACKSY</span>
              <span className="text-indigo-500 italic font-medium text-xs sm:text-base hidden xs:inline">Suite</span>
            </h1>
            <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-medium hidden md:block">
              Bento Financial Suite
            </p>
          </div>
        </div>

        {/* Desktop & Tablet Navigation Bar */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-1.5 p-1 rounded-2xl neu-pressed bg-slate-200/50 dark:bg-[#0f172a] max-w-full overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative flex items-center gap-1.5 px-2.5 lg:px-3.5 py-2 rounded-xl text-[11px] lg:text-xs font-semibold transition-all duration-200 whitespace-nowrap ${
                  isActive
                    ? 'neu-pill-active font-bold text-white shadow-[0_10px_20px_-5px_rgba(79,70,229,0.4)]'
                    : 'text-slate-600 dark:text-slate-400 hover:text-indigo-400 hover:bg-slate-300/40 dark:hover:bg-slate-800/40'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 lg:w-4 lg:h-4 ${isActive ? 'text-white' : item.id === 'ai-insights' ? 'text-indigo-400' : ''}`} />
                <span>{item.label}</span>
                {item.badge && (
                  <span className={`text-[8px] lg:text-[9px] px-1 py-0.2 rounded font-bold uppercase ${isActive ? 'bg-white/20 text-white' : 'bg-indigo-500/20 text-indigo-400'}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Action Icons */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          
          {/* Quick Add Expense */}
          <button
            onClick={onOpenAddExpense}
            className="px-3 sm:px-4 py-2 sm:py-2.5 bg-indigo-600 rounded-xl text-white text-xs font-semibold shadow-[0_8px_16px_-4px_rgba(79,70,229,0.4)] flex items-center gap-1.5 active:scale-95 transition-all shrink-0 min-h-[38px] min-w-[38px] justify-center"
            title="Add New Expense"
          >
            <Plus className="w-4 h-4 text-white" />
            <span className="hidden sm:inline">+ Expense</span>
          </button>

          {/* Export PDF */}
          <button
            onClick={onExportPDF}
            className="neu-button px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:text-indigo-400 transition-colors hidden lg:block"
            title="Export PDF Report"
          >
            Export PDF
          </button>

          {/* Notifications Trigger */}
          <button
            onClick={onOpenNotifications}
            className="relative neu-button p-2 sm:p-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors min-h-[38px] min-w-[38px] flex items-center justify-center"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white text-[9px] font-extrabold flex items-center justify-center rounded-full animate-bounce shadow-md">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Theme Switcher */}
          <button
            onClick={onToggleTheme}
            className="neu-button p-2 sm:p-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:text-amber-500 dark:hover:text-amber-400 transition-colors min-h-[38px] min-w-[38px] flex items-center justify-center"
            title="Toggle Light/Dark Theme"
          >
            {user.darkTheme ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          {/* Profile Avatar / Auth Trigger */}
          <div className="relative">
            <button
              onClick={() => setShowUserDropdown(!showUserDropdown)}
              className="flex items-center gap-2 p-1 rounded-2xl neu-button hover:ring-2 ring-indigo-500/50 transition-all"
            >
              {user.isLoggedIn ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl object-cover border border-indigo-500/30"
                />
              ) : (
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-slate-300 dark:bg-slate-700 flex items-center justify-center">
                  <User className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                </div>
              )}
            </button>

            {/* Dropdown Menu */}
            {showUserDropdown && (
              <div 
                className="absolute right-0 mt-2 w-56 rounded-2xl p-2 neu-flat border border-slate-200/50 dark:border-slate-800/50 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                onMouseLeave={() => setShowUserDropdown(false)}
              >
                <div className="p-3 border-b border-slate-200 dark:border-slate-800 mb-1">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{user.name}</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                  <div className="mt-1.5 flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Verified Tracksy Account</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setShowUserDropdown(false);
                    onOpenProfile();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 rounded-xl transition-colors"
                >
                  <User className="w-4 h-4 text-indigo-400" />
                  <span>Profile Settings</span>
                </button>

                {user.isLoggedIn ? (
                  <button
                    onClick={() => {
                      setShowUserDropdown(false);
                      onOpenAuth();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setShowUserDropdown(false);
                      onOpenAuth();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-indigo-400 hover:bg-indigo-500/10 rounded-xl transition-colors"
                  >
                    <User className="w-4 h-4" />
                    <span>Sign In / Sign Up</span>
                  </button>
                )}
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Mobile Scrollable Tab Bar (visible on < 768px screens) */}
      <div className="flex md:hidden items-center gap-1.5 mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-800/60 overflow-x-auto no-scrollbar pb-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                isActive
                  ? 'neu-pill-active font-bold text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 bg-slate-200/40 dark:bg-slate-800/40'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};

