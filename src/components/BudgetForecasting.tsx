import React, { useState, useEffect } from 'react';
import { Expense, SavingsGoal, UserProfile, AIForecastResult, MonthlyRecord } from '../types';
import { 
  TrendingUp, 
  Sparkles, 
  Sliders, 
  Target, 
  ArrowUpRight, 
  ShieldCheck, 
  Calendar, 
  Zap, 
  BarChart2, 
  Clock 
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Legend
} from 'recharts';

interface BudgetForecastingProps {
  user: UserProfile;
  expenses: Expense[];
  savingsGoals: SavingsGoal[];
  monthlyRecords: MonthlyRecord[];
}

export const BudgetForecasting: React.FC<BudgetForecastingProps> = ({
  user,
  expenses,
  savingsGoals,
  monthlyRecords,
}) => {
  const symbol = user.currencySymbol || '$';

  const [forecastMonths, setForecastMonths] = useState<number>(6);
  const [loading, setLoading] = useState(false);
  const [forecastData, setForecastData] = useState<AIForecastResult | null>(null);

  // Scenario Simulator State
  const [diningCutPct, setDiningCutPct] = useState<number>(10); // 0-50%
  const [subscriptionCutCount, setSubscriptionCutCount] = useState<number>(1); // 0-3 subs
  const [monthlySavingsBoost, setMonthlySavingsBoost] = useState<number>(150);

  const fetchForecast = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai/forecast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          historicalData: monthlyRecords,
          targetMonths: forecastMonths,
          targetSavingsGoal: savingsGoals[0],
          currencySymbol: symbol,
        }),
      });
      const data = await res.json();
      setForecastData(data);
    } catch (err) {
      console.error('Failed to fetch AI forecast:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchForecast();
  }, [forecastMonths]);

  // Compute simulated numbers based on sliders
  const avgMonthly = forecastData?.expectedMonthlyAvg || 2200;
  const diningSavings = (avgMonthly * 0.25) * (diningCutPct / 100);
  const subSavings = subscriptionCutCount * 22;
  const totalSimulatedMonthlySavings = Math.round(diningSavings + subSavings + monthlySavingsBoost);
  const annualSimulatedSavings = totalSimulatedMonthlySavings * 12;

  // Chart data combining historical + future forecast
  const chartData = [
    ...(monthlyRecords.map((m) => ({
      month: m.month,
      spending: m.total,
      savings: m.savings,
      type: 'Historical',
    }))),
    ...(forecastData?.forecast || []).map((f) => {
      const simSpending = Math.max(800, f.projectedSpend - totalSimulatedMonthlySavings);
      return {
        month: `${f.month} (FC)`,
        spending: simSpending,
        savings: totalSimulatedMonthlySavings + 500,
        type: 'Forecasted',
      };
    }),
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Header Banner */}
      <div className="p-4 sm:p-6 rounded-3xl neu-flat flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full liquid-glow blur-3xl opacity-40 pointer-events-none" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full neu-pressed text-xs font-bold text-amber-500 mb-2">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>AI Predictive Financial Simulation</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Budget Forecasting & Savings Planner
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
            Project future monthly cashflows, model scenario adjustments, and accelerate your financial milestones.
          </p>
        </div>

        {/* Forecast Timeline Selector */}
        <div className="flex p-1 rounded-2xl neu-pressed bg-slate-200/50 dark:bg-slate-950/40 self-start sm:self-auto">
          {[3, 6, 12].map((m) => (
            <button
              key={m}
              onClick={() => setForecastMonths(m)}
              className={`px-3 sm:px-3.5 py-2 text-xs font-bold rounded-xl transition-all ${
                forecastMonths === m
                  ? 'neu-pill-active text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {m} Months
            </button>
          ))}
        </div>
      </div>

      {/* Metric Highlights Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
        
        <div className="p-4 sm:p-5 rounded-3xl neu-flat space-y-2">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Baseline Monthly Spend</span>
          <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            {symbol}{avgMonthly.toFixed(0)}<span className="text-xs font-normal text-slate-400">/mo</span>
          </div>
          <p className="text-[10px] text-slate-400">Calculated from historical run rate</p>
        </div>

        <div className="p-4 sm:p-5 rounded-3xl neu-flat space-y-2">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Simulated Monthly Savings</span>
          <div className="text-xl sm:text-2xl font-black text-emerald-500">
            +{symbol}{totalSimulatedMonthlySavings}<span className="text-xs font-normal text-slate-400">/mo</span>
          </div>
          <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
            {symbol}{annualSimulatedSavings.toLocaleString()} added savings per year
          </p>
        </div>

        <div className="p-4 sm:p-5 rounded-3xl neu-flat space-y-2 sm:col-span-2 md:col-span-1">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Goal Completion Horizon</span>
          <div className="text-xl sm:text-2xl font-black text-cyan-500">
            {Math.max(2, Math.ceil((savingsGoals[0]?.targetAmount - savingsGoals[0]?.currentAmount) / (totalSimulatedMonthlySavings || 200)))} Months
          </div>
          <p className="text-[10px] text-slate-400">To reach {savingsGoals[0]?.name || 'Primary Goal'}</p>
        </div>

      </div>

      {/* Forecast Visual Chart & Scenario Sliders Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Forecast Area Chart (2 cols) */}
        <div className="lg:col-span-2 p-6 rounded-3xl neu-flat space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-cyan-500" />
                <span>Historical vs. Projected Financial Trajectory</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {forecastMonths}-month forward projection incorporating scenario cuts
              </p>
            </div>
            {loading && (
              <span className="text-xs text-cyan-500 font-bold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 animate-spin" />
                <span>AI Forecasting...</span>
              </span>
            )}
          </div>

          <div className="h-80 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorSave" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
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
                  formatter={(val: any) => [`${symbol}${Number(val).toFixed(0)}`, 'Amount']}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Area
                  type="monotone"
                  name="Monthly Spending"
                  dataKey="spending"
                  stroke="#06b6d4"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorSpend)"
                />
                <Area
                  type="monotone"
                  name="Savings Contributions"
                  dataKey="savings"
                  stroke="#10b981"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorSave)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Interactive Scenario Simulator Sliders (1 col) */}
        <div className="p-6 rounded-3xl neu-flat space-y-5">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-cyan-500" />
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Scenario Simulator</h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Adjust spending parameters to immediately model future net worth impact
          </p>

          <div className="space-y-4 pt-2">
            
            {/* Slider 1: Cut Food/Dining */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                <span>Reduce Dining Out:</span>
                <span className="text-cyan-500 font-extrabold">{diningCutPct}% ({symbol}{diningSavings.toFixed(0)}/mo)</span>
              </div>
              <input
                type="range"
                min="0"
                max="50"
                step="5"
                value={diningCutPct}
                onChange={(e) => setDiningCutPct(parseInt(e.target.value, 10))}
                className="w-full accent-cyan-500 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer h-2"
              />
            </div>

            {/* Slider 2: Cancel Unused Subscriptions */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                <span>Cancel Subscriptions:</span>
                <span className="text-indigo-500 font-extrabold">{subscriptionCutCount} service(s) ({symbol}{subSavings}/mo)</span>
              </div>
              <input
                type="range"
                min="0"
                max="3"
                step="1"
                value={subscriptionCutCount}
                onChange={(e) => setSubscriptionCutCount(parseInt(e.target.value, 10))}
                className="w-full accent-indigo-500 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer h-2"
              />
            </div>

            {/* Slider 3: Direct Monthly Savings Boost */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                <span>Automated Savings Deposit:</span>
                <span className="text-emerald-500 font-extrabold">+{symbol}{monthlySavingsBoost}/mo</span>
              </div>
              <input
                type="range"
                min="0"
                max="500"
                step="25"
                value={monthlySavingsBoost}
                onChange={(e) => setMonthlySavingsBoost(parseInt(e.target.value, 10))}
                className="w-full accent-emerald-500 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer h-2"
              />
            </div>

          </div>

          {/* Simulator Summary Result Box */}
          <div className="p-4 rounded-2xl neu-pressed space-y-2 text-xs">
            <span className="font-bold text-slate-800 dark:text-slate-200">5-Year Growth Acceleration</span>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              By maintaining these scenario parameters, you will accumulate an extra <strong className="text-emerald-500 font-black">{symbol}{(annualSimulatedSavings * 5).toLocaleString()}</strong> in net worth over 5 years.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
};
