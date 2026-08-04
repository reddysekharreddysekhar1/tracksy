import React, { useState } from 'react';
import { UserProfile } from '../types';
import { AVATAR_OPTIONS } from '../data/mockData';
import { X, User, Mail, DollarSign, Camera, Bell, Moon, Sun, Shield, Check, Trash2 } from 'lucide-react';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onUpdateUser: (updated: Partial<UserProfile>) => void;
  onResetAllData: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  user,
  onUpdateUser,
  onResetAllData,
}) => {
  if (!isOpen) return null;

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl);
  const [budgetLimit, setBudgetLimit] = useState(user.monthlyBudgetLimit.toString());
  const [currencySymbol, setCurrencySymbol] = useState(user.currencySymbol);
  const [pushNotificationsEnabled, setPushNotificationsEnabled] = useState(user.pushNotificationsEnabled);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser({
      name,
      email,
      avatarUrl,
      monthlyBudgetLimit: parseFloat(budgetLimit) || 3200,
      currencySymbol,
      pushNotificationsEnabled,
    });
    onClose();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (reader.result) {
          setAvatarUrl(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg p-6 sm:p-8 rounded-3xl neu-flat border border-slate-200/50 dark:border-slate-800/50 shadow-2xl overflow-y-auto max-h-[90vh]">
        
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl neu-button text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-xl font-black text-slate-900 dark:text-white mb-6 flex items-center gap-2">
          <User className="w-5 h-5 text-cyan-500" />
          <span>User Profile & Account Preferences</span>
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Avatar Header & Selector */}
          <div className="flex flex-col items-center justify-center space-y-3 p-4 rounded-2xl neu-pressed">
            <div className="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-cyan-500 shadow-xl">
              <img src={avatarUrl} alt={name} className="w-full h-full object-cover" />
            </div>

            <div className="flex items-center gap-2">
              <label className="cursor-pointer neu-button px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-cyan-500" />
                <span>Change Picture</span>
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>

            {/* Quick Preset Avatars */}
            <div className="flex items-center gap-2 pt-1">
              {AVATAR_OPTIONS.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setAvatarUrl(img)}
                  className={`w-7 h-7 rounded-lg overflow-hidden border ${avatarUrl === img ? 'border-cyan-500 ring-2 ring-cyan-500/50' : 'border-transparent opacity-60'}`}
                >
                  <img src={img} alt="avatar option" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Name & Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl neu-pressed bg-transparent text-xs text-slate-900 dark:text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl neu-pressed bg-transparent text-xs text-slate-900 dark:text-white focus:outline-none"
              />
            </div>
          </div>

          {/* Monthly Budget & Currency */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Monthly Spending Budget Limit
              </label>
              <input
                type="number"
                min="100"
                step="50"
                required
                value={budgetLimit}
                onChange={(e) => setBudgetLimit(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl neu-pressed bg-transparent text-xs text-slate-900 dark:text-white font-bold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Currency Symbol
              </label>
              <select
                value={currencySymbol}
                onChange={(e) => setCurrencySymbol(e.target.value)}
                className="w-full px-3 py-2.5 rounded-2xl neu-pressed bg-slate-100 dark:bg-slate-900 text-xs font-bold text-slate-900 dark:text-white focus:outline-none"
              >
                <option value="$">USD ($)</option>
                <option value="€">EUR (€)</option>
                <option value="£">GBP (£)</option>
                <option value="₹">INR (₹)</option>
                <option value="¥">JPY (¥)</option>
                <option value="C$">CAD (C$)</option>
              </select>
            </div>
          </div>

          {/* Notifications Toggle */}
          <div className="p-4 rounded-2xl neu-pressed flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-cyan-500" />
              <div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Push Notification Reminders</p>
                <p className="text-[10px] text-slate-400">Get alerts for recurring subscription renewals & budget thresholds</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={pushNotificationsEnabled}
              onChange={(e) => setPushNotificationsEnabled(e.target.checked)}
              className="w-5 h-5 rounded text-cyan-500 focus:ring-cyan-500 bg-transparent"
            />
          </div>

          {/* Submit & Reset Buttons */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={onResetAllData}
              className="px-4 py-2.5 rounded-2xl neu-button text-xs font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1.5 hover:bg-rose-500/10 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Reset Data</span>
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-2xl neu-button text-xs font-bold text-slate-600 dark:text-slate-400"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-2xl neu-pill-active text-xs font-extrabold text-white shadow-lg active:scale-95 transition-transform"
              >
                Save Profile
              </button>
            </div>
          </div>

        </form>
      </div>
    </div>
  );
};
