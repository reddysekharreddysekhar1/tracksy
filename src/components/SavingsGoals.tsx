import React, { useState } from 'react';
import { SavingsGoal, UserProfile } from '../types';
import { 
  Target, 
  Plus, 
  Sparkles, 
  TrendingUp, 
  CheckCircle2, 
  X, 
  DollarSign, 
  Calendar,
  Award,
  PlusCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface SavingsGoalsProps {
  user: UserProfile;
  goals: SavingsGoal[];
  onAddGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  onContributeGoal: (id: string, amount: number) => void;
  onDeleteGoal: (id: string) => void;
}

export const SavingsGoals: React.FC<SavingsGoalsProps> = ({
  user,
  goals,
  onAddGoal,
  onContributeGoal,
  onDeleteGoal,
}) => {
  const symbol = user.currencySymbol || '$';

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [contributeModalGoal, setContributeModalGoal] = useState<SavingsGoal | null>(null);
  const [contributionInput, setContributionInput] = useState('');

  // Form state for new goal
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [initialAmount, setInitialAmount] = useState('0');
  const [targetDate, setTargetDate] = useState('2026-12-31');
  const [category, setCategory] = useState('General');

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !targetAmount) return;

    onAddGoal({
      name: name.trim(),
      targetAmount: parseFloat(targetAmount),
      currentAmount: parseFloat(initialAmount) || 0,
      targetDate,
      category,
      color: 'from-cyan-500 to-blue-600',
    });

    setName('');
    setTargetAmount('');
    setIsModalOpen(false);
  };

  const handleContributionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contributeModalGoal || !contributionInput) return;

    const amt = parseFloat(contributionInput);
    if (isNaN(amt) || amt <= 0) return;

    const newCurrent = contributeModalGoal.currentAmount + amt;
    onContributeGoal(contributeModalGoal.id, amt);

    // Trigger confetti celebration if goal reaches 100%!
    if (newCurrent >= contributeModalGoal.targetAmount) {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
      });
    }

    setContributeModalGoal(null);
    setContributionInput('');
  };

  const totalSaved = goals.reduce((a, g) => a + Number(g.currentAmount), 0);
  const totalTarget = goals.reduce((a, g) => a + Number(g.targetAmount), 0);
  const overallPct = Math.min(100, Math.round((totalSaved / (totalTarget || 1)) * 100));

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Header Banner */}
      <div className="p-4 sm:p-6 rounded-3xl neu-flat flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full liquid-glow blur-3xl opacity-40 pointer-events-none" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full neu-pressed text-xs font-bold text-emerald-500 mb-2">
            <Target className="w-3.5 h-3.5" />
            <span>Financial Growth Trackers</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Savings Goals & Milestones
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
            Set target funds, track liquid progress, and celebrate your financial growth over time.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="neu-pill-active px-5 py-3 rounded-2xl text-xs font-extrabold text-white flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 active:scale-95 transition-all self-start sm:self-auto shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Create Goal</span>
        </button>
      </div>

      {/* Overview Progress Summary */}
      <div className="p-4 sm:p-6 rounded-3xl neu-flat space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Cumulative Vault Progress
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {symbol}{totalSaved.toLocaleString()} accumulated towards {symbol}{totalTarget.toLocaleString()} combined goals
            </p>
          </div>
          <span className="text-lg sm:text-xl font-black text-emerald-500">{overallPct}% Completed</span>
        </div>

        <div className="w-full h-3 rounded-full neu-pressed overflow-hidden p-0.5">
          <div 
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 transition-all duration-700"
            style={{ width: `${overallPct}%` }}
          />
        </div>
      </div>

      {/* Goal Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {goals.map((goal) => {
          const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
          const isCompleted = goal.currentAmount >= goal.targetAmount;

          return (
            <div key={goal.id} className="p-6 rounded-3xl neu-flat space-y-4 relative overflow-hidden flex flex-col justify-between">
              
              {isCompleted && (
                <div className="absolute top-0 right-0 px-3 py-1 bg-emerald-500 text-white text-[9px] font-black uppercase rounded-bl-2xl flex items-center gap-1 shadow-md">
                  <Award className="w-3 h-3" />
                  <span>Goal Achieved!</span>
                </div>
              )}

              <div className="space-y-2">
                <span className="text-[10px] px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-500 font-bold uppercase inline-block">
                  {goal.category}
                </span>

                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                  {goal.name}
                </h3>

                {goal.notes && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    {goal.notes}
                  </p>
                )}
              </div>

              {/* Liquid Progress Bar */}
              <div className="space-y-2 pt-2">
                <div className="flex justify-between items-baseline text-xs">
                  <span className="font-extrabold text-slate-900 dark:text-white text-lg">
                    {symbol}{goal.currentAmount.toLocaleString()}
                  </span>
                  <span className="text-slate-400 font-bold">
                    Target: {symbol}{goal.targetAmount.toLocaleString()}
                  </span>
                </div>

                <div className="w-full h-2.5 rounded-full neu-pressed overflow-hidden p-0.5">
                  <div 
                    className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 transition-all duration-700"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>Target Date: {goal.targetDate}</span>
                  <span className="font-bold text-cyan-500">{pct}% Complete</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={() => {
                    setContributeModalGoal(goal);
                    setContributionInput('100');
                  }}
                  className="flex-1 py-2.5 rounded-2xl neu-pill-active text-xs font-bold text-white flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-transform"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Add Funds</span>
                </button>

                <button
                  onClick={() => onDeleteGoal(goal.id)}
                  className="neu-button p-2.5 rounded-2xl text-slate-400 hover:text-rose-500 transition-colors"
                  title="Delete Goal"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

            </div>
          );
        })}
      </div>

      {/* Create Goal Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto p-5 sm:p-8 rounded-3xl neu-flat border border-slate-200/50 dark:border-slate-800/50 shadow-2xl">
            
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 sm:top-5 sm:right-5 p-2 rounded-xl neu-button text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-black text-slate-900 dark:text-white mb-5 flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-500" />
              <span>Create New Savings Goal</span>
            </h2>

            <form onSubmit={handleCreateGoal} className="space-y-4">
              
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Goal Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Emergency Fund, Japan Trip 2027, New Laptop"
                  className="w-full px-4 py-2.5 rounded-2xl neu-pressed bg-transparent text-xs text-slate-900 dark:text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Target Amount ({symbol}) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    placeholder="5000"
                    className="w-full px-4 py-2.5 rounded-2xl neu-pressed bg-transparent text-xs text-slate-900 dark:text-white font-bold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Initial Deposit ({symbol})
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={initialAmount}
                    onChange={(e) => setInitialAmount(e.target.value)}
                    placeholder="0"
                    className="w-full px-4 py-2.5 rounded-2xl neu-pressed bg-transparent text-xs text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Target Completion Date
                  </label>
                  <input
                    type="date"
                    required
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl neu-pressed bg-transparent text-xs text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Travel, Tech, Emergency"
                    className="w-full px-4 py-2.5 rounded-2xl neu-pressed bg-transparent text-xs text-slate-900 dark:text-white focus:outline-none"
                  />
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
                  Save Goal
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Contribute Funds Modal */}
      {contributeModalGoal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-sm p-6 rounded-3xl neu-flat border border-slate-200/50 dark:border-slate-800/50 shadow-2xl">
            <button
              onClick={() => setContributeModalGoal(null)}
              className="absolute top-4 right-4 p-2 rounded-xl neu-button text-slate-500"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-extrabold text-slate-900 dark:text-white mb-2">
              Add Funds to {contributeModalGoal.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Current: {symbol}{contributeModalGoal.currentAmount.toLocaleString()} / {symbol}{contributeModalGoal.targetAmount.toLocaleString()}
            </p>

            <form onSubmit={handleContributionSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Contribution Amount ({symbol})
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={contributionInput}
                  onChange={(e) => setContributionInput(e.target.value)}
                  placeholder="100"
                  className="w-full px-4 py-2.5 rounded-2xl neu-pressed bg-transparent text-sm font-extrabold text-slate-900 dark:text-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-2xl neu-pill-active text-xs font-extrabold text-white shadow-lg"
              >
                Deposit Funds
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
