import React, { useState } from 'react';
import { Subscription, CategoryType, UserProfile } from '../types';
import { 
  Calendar, 
  Plus, 
  Bell, 
  Pause, 
  Play, 
  Trash2, 
  Edit3, 
  X, 
  Check, 
  AlertCircle, 
  Sparkles,
  Clock,
  Tv,
  Music,
  Dumbbell,
  Cloud,
  Palette,
  ShieldAlert
} from 'lucide-react';

interface SubscriptionManagerProps {
  user: UserProfile;
  subscriptions: Subscription[];
  onAddSubscription: (sub: Omit<Subscription, 'id'>) => void;
  onToggleSubscriptionStatus: (id: string) => void;
  onDeleteSubscription: (id: string) => void;
}

const CATEGORIES: CategoryType[] = [
  'Subscriptions',
  'Entertainment',
  'Health & Fitness',
  'Utilities',
  'Other',
];

export const SubscriptionManager: React.FC<SubscriptionManagerProps> = ({
  user,
  subscriptions,
  onAddSubscription,
  onToggleSubscriptionStatus,
  onDeleteSubscription,
}) => {
  const symbol = user.currencySymbol || '$';
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [billingCycle, setBillingCycle] = useState<'Monthly' | 'Yearly'>('Monthly');
  const [nextBillingDate, setNextBillingDate] = useState(
    new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10)
  );
  const [category, setCategory] = useState<CategoryType>('Subscriptions');
  const [notifyDaysBefore, setNotifyDaysBefore] = useState('3');

  const activeSubs = subscriptions.filter((s) => s.status === 'Active');
  const pausedSubs = subscriptions.filter((s) => s.status === 'Paused');

  const totalMonthlyCost = activeSubs.reduce((acc, s) => {
    const amt = Number(s.amount);
    return acc + (s.billingCycle === 'Yearly' ? amt / 12 : amt);
  }, 0);

  const totalAnnualCost = totalMonthlyCost * 12;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !amount) return;

    onAddSubscription({
      name: name.trim(),
      amount: parseFloat(amount),
      billingCycle,
      nextBillingDate,
      category,
      status: 'Active',
      notifyDaysBefore: parseInt(notifyDaysBefore, 10) || 3,
    });

    setName('');
    setAmount('');
    setIsModalOpen(false);
  };

  const getDaysUntilRenewal = (dateStr: string) => {
    const today = new Date();
    const nextDate = new Date(dateStr);
    const diffTime = nextDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 3600 * 24));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Header Banner */}
      <div className="p-4 sm:p-6 rounded-3xl neu-flat flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full neu-pressed text-xs font-bold text-indigo-500 mb-2">
            <Calendar className="w-3.5 h-3.5" />
            <span>Recurring Bill Optimizer</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Subscriptions & Recurring Services
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Track, audit, and get push notification reminders before auto-renewals trigger
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="neu-pill-active px-5 py-3 rounded-2xl text-xs font-extrabold text-white flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25 active:scale-95 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>+ Subscription</span>
        </button>
      </div>

      {/* Subscription Cost Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
        <div className="p-4 sm:p-5 rounded-3xl neu-flat space-y-2">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Monthly Overhead</span>
          <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            {symbol}{totalMonthlyCost.toFixed(2)}<span className="text-xs font-normal text-slate-400">/mo</span>
          </div>
          <p className="text-[10px] text-slate-400">{activeSubs.length} active recurring charges</p>
        </div>

        <div className="p-4 sm:p-5 rounded-3xl neu-flat space-y-2">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Annual Run-Rate</span>
          <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            {symbol}{totalAnnualCost.toFixed(2)}<span className="text-xs font-normal text-slate-400">/yr</span>
          </div>
          <p className="text-[10px] text-slate-400">Total projected annual cost</p>
        </div>

        <div className="p-4 sm:p-5 rounded-3xl neu-flat space-y-2 sm:col-span-2 md:col-span-1">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Notification Status</span>
          <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 pt-1">
            <Bell className="w-4 h-4 text-emerald-500 animate-pulse" />
            <span>Push Reminders Active</span>
          </div>
          <p className="text-[10px] text-slate-400">Alerts sent prior to billing date</p>
        </div>
      </div>

      {/* Active Subscriptions Grid */}
      <div className="space-y-4">
        <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-500" />
          <span>Active Subscriptions ({activeSubs.length})</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {activeSubs.map((sub) => {
            const daysLeft = getDaysUntilRenewal(sub.nextBillingDate);
            const isUrgent = daysLeft >= 0 && daysLeft <= 3;

            return (
              <div key={sub.id} className="p-5 rounded-3xl neu-flat space-y-4 relative overflow-hidden">
                {isUrgent && (
                  <div className="absolute top-0 right-0 px-3 py-1 rounded-bl-2xl bg-rose-500 text-white text-[9px] font-black uppercase flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3" />
                    <span>Renews Soon ({daysLeft}d)</span>
                  </div>
                )}

                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">{sub.name}</h3>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-200/60 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 font-bold mt-1 inline-block">
                      {sub.billingCycle}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-lg font-black text-slate-900 dark:text-white">
                      {symbol}{sub.amount.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-2xl neu-pressed space-y-1 text-xs">
                  <div className="flex justify-between text-slate-500 dark:text-slate-400 text-[11px]">
                    <span>Next Billing:</span>
                    <strong className="text-slate-900 dark:text-white font-bold">{sub.nextBillingDate}</strong>
                  </div>
                  <div className="flex justify-between text-slate-500 dark:text-slate-400 text-[11px]">
                    <span>Reminder:</span>
                    <span className="text-cyan-600 dark:text-cyan-400 font-bold">{sub.notifyDaysBefore} days before</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between pt-1">
                  <button
                    onClick={() => onToggleSubscriptionStatus(sub.id)}
                    className="neu-button px-3 py-1.5 rounded-xl text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1.5"
                  >
                    <Pause className="w-3.5 h-3.5" />
                    <span>Pause</span>
                  </button>

                  <button
                    onClick={() => onDeleteSubscription(sub.id)}
                    className="neu-button p-2 rounded-xl text-slate-400 hover:text-rose-500 transition-colors"
                    title="Delete Subscription"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Paused Subscriptions */}
      {pausedSubs.length > 0 && (
        <div className="space-y-4 pt-4 border-t border-slate-200/50 dark:border-slate-800/50">
          <h2 className="text-base font-extrabold text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <Pause className="w-4 h-4 text-amber-500" />
            <span>Paused / Inactive Subscriptions ({pausedSubs.length})</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {pausedSubs.map((sub) => (
              <div key={sub.id} className="p-5 rounded-3xl neu-flat opacity-75 hover:opacity-100 transition-opacity space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-slate-700 dark:text-slate-300">{sub.name}</h3>
                    <span className="text-[10px] text-amber-500 font-bold uppercase">Paused</span>
                  </div>
                  <span className="text-sm font-bold text-slate-500">{symbol}{sub.amount.toFixed(2)}</span>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={() => onToggleSubscriptionStatus(sub.id)}
                    className="neu-button px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Resume</span>
                  </button>

                  <button
                    onClick={() => onDeleteSubscription(sub.id)}
                    className="neu-button p-2 rounded-xl text-slate-400 hover:text-rose-500 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Subscription Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg p-6 sm:p-8 rounded-3xl neu-flat border border-slate-200/50 dark:border-slate-800/50 shadow-2xl">
            
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl neu-button text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-black text-slate-900 dark:text-white mb-5 flex items-center gap-2">
              <Plus className="w-5 h-5 text-indigo-500" />
              <span>Track New Subscription</span>
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Subscription Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Netflix, Spotify, Gym, ChatGPT"
                  className="w-full px-4 py-2.5 rounded-2xl neu-pressed bg-transparent text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Amount ({symbol}) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full px-4 py-2.5 rounded-2xl neu-pressed bg-transparent text-xs text-slate-900 dark:text-white font-bold placeholder-slate-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Billing Cycle
                  </label>
                  <select
                    value={billingCycle}
                    onChange={(e) => setBillingCycle(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-2xl neu-pressed bg-slate-100 dark:bg-slate-900 text-xs font-bold text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="Monthly">Monthly</option>
                    <option value="Yearly">Yearly</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Next Billing Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={nextBillingDate}
                    onChange={(e) => setNextBillingDate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl neu-pressed bg-transparent text-xs text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Reminder Notice
                  </label>
                  <select
                    value={notifyDaysBefore}
                    onChange={(e) => setNotifyDaysBefore(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-2xl neu-pressed bg-slate-100 dark:bg-slate-900 text-xs font-bold text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="1">1 day before</option>
                    <option value="2">2 days before</option>
                    <option value="3">3 days before</option>
                    <option value="5">5 days before</option>
                    <option value="7">7 days before</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-2xl neu-button text-xs font-bold text-slate-600 dark:text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-2xl neu-pill-active text-xs font-extrabold text-white shadow-lg active:scale-95 transition-transform"
                >
                  Save Subscription
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
