import React from 'react';
import { NotificationItem } from '../types';
import { Bell, X, CheckCheck, Calendar, Wallet, Sparkles, Target, Trash2 } from 'lucide-react';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  onMarkAsRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkAsRead,
  onMarkAllRead,
  onClearAll,
}) => {
  if (!isOpen) return null;

  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'subscription':
        return <Calendar className="w-4 h-4 text-indigo-500" />;
      case 'budget':
        return <Wallet className="w-4 h-4 text-amber-500" />;
      case 'ai':
        return <Sparkles className="w-4 h-4 text-cyan-500" />;
      case 'goal':
        return <Target className="w-4 h-4 text-emerald-500" />;
      default:
        return <Bell className="w-4 h-4 text-cyan-500" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md h-full p-6 neu-flat border-l border-slate-200/50 dark:border-slate-800/50 flex flex-col justify-between shadow-2xl animate-in slide-in-from-right duration-300">
        
        {/* Header */}
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-slate-200/50 dark:border-slate-800/50">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-cyan-500" />
              <h2 className="text-base font-black text-slate-900 dark:text-white">Push Notifications</h2>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl neu-button text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between py-3 text-xs">
            <button
              onClick={onMarkAllRead}
              className="font-bold text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark all read</span>
            </button>

            <button
              onClick={onClearAll}
              className="font-bold text-slate-400 hover:text-rose-500 flex items-center gap-1 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear all</span>
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto my-2 space-y-3 pr-1">
          {notifications.length > 0 ? (
            notifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => onMarkAsRead(notif.id)}
                className={`p-4 rounded-2xl cursor-pointer transition-all ${
                  notif.read
                    ? 'neu-button opacity-70'
                    : 'neu-pressed border-l-4 border-cyan-500'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl neu-flat shrink-0 mt-0.5">
                    {getIcon(notif.type)}
                  </div>

                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-extrabold text-xs text-slate-900 dark:text-white">{notif.title}</h4>
                      <span className="text-[9px] text-slate-400">{notif.date}</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{notif.message}</p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="py-16 text-center space-y-2 text-slate-400">
              <Bell className="w-8 h-8 mx-auto opacity-40" />
              <p className="text-xs font-bold">No active notifications</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-200/50 dark:border-slate-800/50 text-center">
          <p className="text-[10px] text-slate-400">Tracksy Smart Notification Reminders Engine</p>
        </div>

      </div>
    </div>
  );
};
