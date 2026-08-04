import React, { useState } from 'react';
import { Expense, Subscription, SavingsGoal, UserProfile, MonthlyRecord } from '../types';
import { 
  Wallet, 
  TrendingUp, 
  Calendar, 
  Target, 
  Sparkles, 
  ArrowUpRight, 
  ArrowDownRight, 
  PieChart as PieIcon, 
  BarChart2, 
  CreditCard, 
  Plus, 
  CheckCircle2, 
  AlertTriangle,
  Clock,
  Download
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  CartesianGrid,
} from 'recharts';

interface DashboardProps {
  user: UserProfile;
  expenses: Expense[];
  subscriptions: Subscription[];
  savingsGoals: SavingsGoal[];
  monthlyRecords: MonthlyRecord[];
  onOpenAddExpense: () => void;
  onNavigateTab: (tab: string) => void;
  onExportPDF: () => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  'Food & Dining': '#06b6d4', // Cyan
  'Shopping': '#ec4899', // Pink
  'Housing & Rent': '#8b5cf6', // Violet
  'Utilities': '#f59e0b', // Amber
  'Transport': '#3b82f6', // Blue
  'Entertainment': '#10b981', // Emerald
  'Health & Fitness': '#f43f5e', // Rose
  'Subscriptions': '#6366f1', // Indigo
  'Investments': '#14b8a6', // Teal
  'Other': '#64748b', // Slate
};

export const Dashboard: React.FC<DashboardProps> = ({
  user,
  expenses,
  subscriptions,
  savingsGoals,
  monthlyRecords,
  onOpenAddExpense,
  onNavigateTab,
  onExportPDF,
}) => {
  const [chartPeriod, setChartPeriod] = useState<'monthly' | 'categories' | 'payments'>('monthly');
  const symbol = user.currencySymbol || '$';

  // Calculations
  const currentMonthExpenses = expenses;
  const totalSpent = currentMonthExpenses.reduce((acc, e) => acc + Number(e.amount), 0);
  const budgetLimit = user.monthlyBudgetLimit || 3200;
  const budgetRemaining = Math.max(0, budgetLimit - totalSpent);
  const budgetPercentage = Math.min(100, Math.round((totalSpent / budgetLimit) * 100));

  const totalBalance = (budgetLimit * 3.8 + totalSpent * 0.5);

  const activeSubs = subscriptions.filter((s) => s.status === 'Active');
  const totalSubCost = activeSubs.reduce((acc, s) => acc + Number(s.amount), 0);

  const primaryGoal = savingsGoals[0] || {
    name: 'Europe 2026',
    targetAmount: 5000,
    currentAmount: 3600,
  };
  const goalPct = Math.min(100, Math.round((primaryGoal.currentAmount / primaryGoal.targetAmount) * 100));

  // Group by Category for Pie Chart
  const categoryDataMap: Record<string, number> = {};
  expenses.forEach((e) => {
    categoryDataMap[e.category] = (categoryDataMap[e.category] || 0) + Number(e.amount);
  });
  const categoryChartData = Object.keys(categoryDataMap).map((cat) => ({
    name: cat,
    value: categoryDataMap[cat],
    color: CATEGORY_COLORS[cat] || '#6366f1',
  }));

  // Group by Payment Method
  const paymentMethodMap: Record<string, number> = {};
  expenses.forEach((e) => {
    paymentMethodMap[e.paymentMethod] = (paymentMethodMap[e.paymentMethod] || 0) + Number(e.amount);
  });
  const paymentChartData = Object.keys(paymentMethodMap).map((pm) => ({
    name: pm,
    amount: paymentMethodMap[pm],
  }));

  return (
    <div className="space-y-4 sm:space-y-6 animate-in fade-in duration-300">
      
      {/* Top Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1 sm:px-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <span>TRACKSY</span>
            <span className="text-indigo-500 italic font-medium text-base sm:text-lg">Dashboard</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">
            Welcome back, {user.name.split(' ')[0]}. Your financial metrics are up-to-date.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onExportPDF}
            className="px-4 sm:px-6 py-2.5 neu-button text-slate-700 dark:text-slate-300 font-medium text-xs hover:text-indigo-400 transition-colors"
          >
            Export PDF
          </button>
          <button
            onClick={onOpenAddExpense}
            className="px-4 sm:px-6 py-2.5 bg-indigo-600 rounded-xl text-white text-xs font-semibold shadow-[0_8px_16px_-4px_rgba(79,70,229,0.4)] flex items-center gap-1.5 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>+ Expense</span>
          </button>
        </div>
      </div>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6">
        
        {/* Bento Item 1: Main Spending Trends Chart (8 Cols) */}
        <div className="md:col-span-12 lg:col-span-8 neu-flat p-4 sm:p-6 relative overflow-hidden flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div>
              <h3 className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white">Monthly Cashflow Trends</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Monthly velocity & spending distribution</p>
            </div>

            <div className="flex p-1 rounded-2xl neu-pressed bg-slate-200/50 dark:bg-[#0f172a] self-start sm:self-auto">
              <button
                onClick={() => setChartPeriod('monthly')}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${
                  chartPeriod === 'monthly' ? 'neu-pill-active text-white' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Trend
              </button>
              <button
                onClick={() => setChartPeriod('categories')}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${
                  chartPeriod === 'categories' ? 'neu-pill-active text-white' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Categories
              </button>
              <button
                onClick={() => setChartPeriod('payments')}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${
                  chartPeriod === 'payments' ? 'neu-pill-active text-white' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Payments
              </button>
            </div>
          </div>

          <div className="h-52 sm:h-60 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              {chartPeriod === 'monthly' ? (
                <AreaChart data={monthlyRecords}>
                  <defs>
                    <linearGradient id="colorBento" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '16px',
                      border: '1px solid rgba(255,255,255,0.1)',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                    formatter={(val: any) => [`${symbol}${Number(val).toFixed(2)}`, 'Spent']}
                  />
                  <Area
                    type="monotone"
                    dataKey="total"
                    stroke="#6366f1"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorBento)"
                  />
                </AreaChart>
              ) : chartPeriod === 'categories' ? (
                <PieChart>
                  <Pie
                    data={categoryChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {categoryChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '16px',
                      border: '1px solid rgba(255,255,255,0.1)',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              ) : (
                <BarChart data={paymentChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '16px',
                      border: '1px solid rgba(255,255,255,0.1)',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="amount" fill="#6366f1" radius={[8, 8, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800/60 gap-1 text-xs text-slate-500 dark:text-slate-400">
            <span>Current Month Spending: <strong className="text-slate-900 dark:text-white font-extrabold">{symbol}{totalSpent.toFixed(2)}</strong></span>
            <span className="text-indigo-500 font-bold">{budgetPercentage}% of {symbol}{budgetLimit.toLocaleString()} limit</span>
          </div>
        </div>

        {/* Bento Item 2: Total Balance Card (4 Cols) */}
        <div className="md:col-span-6 lg:col-span-4 neu-flat p-5 sm:p-6 flex flex-col justify-center space-y-4">
          <div>
            <p className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">Total Combined Balance</p>
            <h2 className="text-2xl xs:text-3xl sm:text-4xl font-black text-slate-900 dark:text-white mt-1">
              {symbol}{totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h2>
          </div>

          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-xs">
            <span className="px-2.5 py-1 bg-emerald-500/10 rounded-full font-bold">
              +12.4%
            </span>
            <span className="text-slate-500 dark:text-slate-400 font-medium">vs prior period</span>
          </div>

          <div className="p-3 rounded-2xl neu-pressed space-y-1 text-xs">
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Monthly Limit:</span>
              <span className="text-slate-900 dark:text-white font-bold">{symbol}{budgetLimit.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Remaining:</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">{symbol}{budgetRemaining.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Bento Item 3: Liquid AI Insight Card (4 Cols) */}
        <div className="md:col-span-6 lg:col-span-4 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl p-5 sm:p-6 text-white relative overflow-hidden shadow-xl flex flex-col justify-between space-y-4">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none" />
          
          <div>
            <div className="flex items-center gap-2 mb-2 sm:mb-3">
              <div className="p-2 bg-white/20 rounded-xl backdrop-blur-md text-white">
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <span className="font-extrabold tracking-wider uppercase text-xs">AI Smart Insight</span>
            </div>

            <p className="text-base sm:text-lg leading-snug font-semibold">
              You're spending <span className="underline decoration-white/40">12% more</span> on dining out. Cut back slightly to save <span className="font-black text-white">$84/mo</span>.
            </p>
          </div>

          <button 
            onClick={() => onNavigateTab('ai-insights')}
            className="self-start text-xs font-bold bg-white/20 hover:bg-white/30 px-4 sm:px-5 py-2.5 rounded-full backdrop-blur-md border border-white/20 transition-all active:scale-95 flex items-center gap-1.5"
          >
            <span>Diagnostics</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Bento Item 4: Subscriptions / Recurring Services (4 Cols) */}
        <div className="md:col-span-6 lg:col-span-4 neu-flat p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white">Recurring Bill Tracker</h3>
            <span className="text-xs text-indigo-500 font-bold px-2.5 py-1 bg-indigo-500/10 rounded-full">
              {activeSubs.length} ACTIVE
            </span>
          </div>

          <div className="space-y-2.5">
            {activeSubs.slice(0, 3).map((sub, idx) => {
              const bgColors = ['bg-rose-500', 'bg-blue-500', 'bg-emerald-500', 'bg-indigo-500'];
              return (
                <div 
                  key={sub.id} 
                  className="flex items-center gap-3 p-2.5 sm:p-3 neu-pressed rounded-2xl"
                >
                  <div className={`w-9 h-9 ${bgColors[idx % bgColors.length]} rounded-xl flex items-center justify-center font-bold text-white text-sm shadow-sm shrink-0`}>
                    {sub.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">{sub.name}</p>
                    <p className="text-[10px] text-slate-400">Next: {sub.nextBillingDate}</p>
                  </div>
                  <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">{symbol}{sub.amount.toFixed(2)}</p>
                </div>
              );
            })}
          </div>

          <button 
            onClick={() => onNavigateTab('subscriptions')}
            className="w-full py-2.5 neu-button text-xs font-bold text-indigo-500 dark:text-indigo-400 hover:text-indigo-600 flex items-center justify-center gap-1 transition-colors"
          >
            <span>Manage All Subscriptions ({symbol}{totalSubCost.toFixed(2)}/mo)</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Bento Item 5: Budget Forecast & Savings Goal (4 Cols) */}
        <div className="md:col-span-6 lg:col-span-4 neu-flat p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div>
            <h3 className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white mb-3">Goal Progress</h3>
            
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[10px]">Goal: {primaryGoal.name}</span>
                <span className="text-indigo-500 font-bold">{goalPct}%</span>
              </div>

              <div className="w-full h-3 rounded-full neu-pressed overflow-hidden p-0.5">
                <div 
                  className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-700" 
                  style={{ width: `${goalPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="p-3 sm:p-3.5 neu-pressed rounded-2xl space-y-1">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Accumulated Milestone</p>
            <p className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white flex items-baseline justify-between">
              <span>{symbol}{primaryGoal.currentAmount.toLocaleString()}</span>
              <span className="text-xs text-slate-400 font-medium">Target: {symbol}{primaryGoal.targetAmount.toLocaleString()}</span>
            </p>
          </div>

          <button
            onClick={() => onNavigateTab('forecasting')}
            className="w-full py-2.5 neu-button text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-indigo-500 flex items-center justify-center gap-1"
          >
            <span>Scenario Simulator</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Bento Item 6: Recent Transactions (12 Cols) */}
        <div className="col-span-12 neu-flat p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white">Recent Transactions</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Latest expense entries tracked across accounts</p>
            </div>
            <button
              onClick={() => onNavigateTab('expenses')}
              className="text-xs font-bold text-indigo-500 hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Desktop/Tablet Table View */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Title & Details</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Payment</th>
                  <th className="py-3 px-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60">
                {expenses.slice(0, 5).map((exp) => (
                  <tr key={exp.id} className="hover:bg-slate-200/40 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">{exp.date}</td>
                    <td className="py-3 px-3">
                      <p className="font-bold text-slate-900 dark:text-white">{exp.title}</p>
                      {exp.notes && <p className="text-[10px] text-slate-400 truncate max-w-xs">{exp.notes}</p>}
                    </td>
                    <td className="py-3 px-3">
                      <span 
                        className="px-2.5 py-1 rounded-full text-[10px] font-bold text-white shadow-sm inline-block"
                        style={{ backgroundColor: CATEGORY_COLORS[exp.category] || '#6366f1' }}
                      >
                        {exp.category}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{exp.paymentMethod}</td>
                    <td className="py-3 px-3 text-right font-black text-slate-900 dark:text-white">
                      {symbol}{Number(exp.amount).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Layout Fallback (< 640px) */}
          <div className="block sm:hidden space-y-2.5">
            {expenses.slice(0, 5).map((exp) => (
              <div key={exp.id} className="p-3.5 rounded-2xl neu-pressed flex items-center justify-between gap-3">
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span 
                      className="w-2 h-2 rounded-full shrink-0" 
                      style={{ backgroundColor: CATEGORY_COLORS[exp.category] || '#6366f1' }}
                    />
                    <p className="font-bold text-xs text-slate-900 dark:text-white truncate">{exp.title}</p>
                  </div>
                  <p className="text-[10px] text-slate-400">{exp.date} • {exp.paymentMethod}</p>
                </div>
                <span className="font-black text-xs text-slate-900 dark:text-white shrink-0">
                  {symbol}{Number(exp.amount).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

        </div>

      </div>

    </div>
  );
};
