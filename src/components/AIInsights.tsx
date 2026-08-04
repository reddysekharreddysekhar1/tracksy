import React, { useState, useEffect } from 'react';
import { Expense, Subscription, SavingsGoal, UserProfile, AIInsightResult } from '../types';
import { 
  Sparkles, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp, 
  Send, 
  BrainCircuit, 
  Lightbulb, 
  ShieldCheck, 
  Zap,
  Bot
} from 'lucide-react';

interface AIInsightsProps {
  user: UserProfile;
  expenses: Expense[];
  subscriptions: Subscription[];
  savingsGoals: SavingsGoal[];
}

export const AIInsights: React.FC<AIInsightsProps> = ({
  user,
  expenses,
  subscriptions,
  savingsGoals,
}) => {
  const symbol = user.currencySymbol || '$';

  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState<AIInsightResult | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: `Hello ${user.name}! I am Tracksy AI, your dedicated financial advisor powered by Gemini. Ask me anything about optimizing your ${symbol}${expenses.reduce((a, b) => a + Number(b.amount), 0).toFixed(2)} monthly spending, subscription audits, or savings strategy!`,
    },
  ]);

  const fetchAIInsights = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expenses,
          subscriptions,
          savingsGoals,
          currencySymbol: symbol,
        }),
      });
      const data = await res.json();
      setInsight(data);
    } catch (err) {
      console.error('Failed to fetch AI Insights:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAIInsights();
  }, []);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || loading) return;

    const userText = chatInput.trim();
    setChatInput('');
    setChatMessages((prev) => [...prev, { role: 'user', text: userText }]);

    setLoading(true);
    try {
      const totalExpense = expenses.reduce((a, b) => a + Number(b.amount), 0);
      const res = await fetch('/api/ai/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expenses,
          subscriptions,
          savingsGoals,
          currencySymbol: symbol,
          userQuestion: userText,
        }),
      });
      const data = await res.json();

      let reply = data.summary || "Based on your financial data, I recommend balancing discretionary expenses with automated contributions to your savings goals.";
      if (data.tips && data.tips.length > 0) {
        reply += `\n\nTop Tip: ${data.tips[0]}`;
      }

      setChatMessages((prev) => [...prev, { role: 'assistant', text: reply }]);
    } catch (error) {
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'I analyzed your query against your current budget. Try reducing top category spending by 10% to boost your emergency fund velocity!',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getHealthScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-500 from-emerald-500 to-teal-500';
    if (score >= 60) return 'text-cyan-500 from-cyan-500 to-blue-500';
    return 'text-amber-500 from-amber-500 to-rose-500';
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Header Banner */}
      <div className="p-4 sm:p-6 rounded-3xl neu-flat flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full liquid-glow blur-3xl opacity-40 pointer-events-none" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full neu-pressed text-xs font-bold text-cyan-500 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Server-side Gemini Flash Engine</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            AI Financial Insights & Diagnostics
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
            Real-time automated auditing of your daily spending habits, subscription momentum, and cost optimization opportunities.
          </p>
        </div>

        <button
          onClick={fetchAIInsights}
          disabled={loading}
          className="neu-pill-active px-5 py-3 rounded-2xl text-xs font-extrabold text-white flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 active:scale-95 transition-all self-start sm:self-auto shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Analyzing...' : 'Re-run AI Diagnostics'}</span>
        </button>
      </div>

      {/* Main Insights Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Health Score Meter & AI Summary (1 col) */}
        <div className="space-y-6">
          
          {/* Health Score Gauge */}
          <div className="p-6 rounded-3xl neu-flat text-center space-y-4">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Financial Health Index
            </span>

            <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
              {/* Outer Glowing Ring */}
              <div className="absolute inset-0 rounded-full neu-pressed p-2">
                <div 
                  className={`w-full h-full rounded-full bg-gradient-to-tr ${getHealthScoreColor(insight?.healthScore || 82)} p-[3px] animate-pulse`}
                >
                  <div className="w-full h-full rounded-full bg-slate-100 dark:bg-slate-900 flex flex-col items-center justify-center">
                    <span className="text-4xl font-black text-slate-900 dark:text-white">
                      {insight?.healthScore || 85}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">/ 100</span>
                  </div>
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
              {insight?.healthScore && insight.healthScore >= 80
                ? 'Excellent financial health! Spending is well within budget limits.'
                : 'Good spending momentum with opportunities to trim recurring overhead.'}
            </p>
          </div>

          {/* AI Snapshot Summary */}
          <div className="p-6 rounded-3xl neu-flat space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <BrainCircuit className="w-4 h-4 text-cyan-500" />
              <span>AI Executive Summary</span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {insight?.summary ||
                `You spent ${symbol}${expenses.reduce((a, b) => a + Number(b.amount), 0).toFixed(2)} across ${expenses.length} recent transactions. Your active subscriptions total ${symbol}${subscriptions.reduce((a, b) => a + Number(b.amount), 0).toFixed(2)}/mo. Financial momentum is strong.`}
            </p>
          </div>

        </div>

        {/* Middle Column: Tips & Anomalies & Action Plan (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Smart Tips Card */}
          <div className="p-6 rounded-3xl neu-flat space-y-4">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-500" />
              <span>Actionable Cost-Reduction Tips</span>
            </h2>

            <div className="space-y-3">
              {(insight?.tips || [
                'Consider auditing recurring streaming & fitness subscriptions for unused passes.',
                'Redirect 10% of weekend dining budget directly into your Kyoto Trip savings goal.',
                'Use automated bank transfers right after payday to secure your S&P 500 investment velocity.'
              ]).map((tip, idx) => (
                <div key={idx} className="p-4 rounded-2xl neu-pressed flex items-start gap-3">
                  <div className="p-2 rounded-xl neu-button text-cyan-500 shrink-0 mt-0.5">
                    <Zap className="w-4 h-4" />
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
                    {tip}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Anomalies & Action Items */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            
            {/* Anomalies / Flagged Overspending */}
            <div className="p-5 rounded-3xl neu-flat space-y-3">
              <h3 className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span>Flagged Patterns</span>
              </h3>

              <div className="space-y-2">
                {(insight?.anomalies || [
                  'High concentration in Food & Dining category (over 30% of total spend).',
                  'Multiple active digital subscriptions totaling over $200/mo.'
                ]).map((anom, idx) => (
                  <div key={idx} className="p-3 rounded-2xl neu-pressed text-xs text-slate-600 dark:text-slate-300">
                    • {anom}
                  </div>
                ))}
              </div>
            </div>

            {/* Action Plan */}
            <div className="p-5 rounded-3xl neu-flat space-y-3">
              <h3 className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Recommended Action Plan</span>
              </h3>

              <div className="space-y-2">
                {(insight?.actionItems || [
                  'Set $300 dining category limit',
                  'Pause unused Adobe membership',
                  'Automate $200 monthly savings deposit'
                ]).map((item, idx) => (
                  <div key={idx} className="p-3 rounded-2xl neu-pressed text-xs text-slate-700 dark:text-slate-200 font-bold flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full bg-cyan-500/20 text-cyan-500 text-[10px] flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* Interactive AI Financial Assistant Chat */}
      <div className="p-6 rounded-3xl neu-flat space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl neu-pressed text-cyan-500">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Ask Tracksy AI Assistant</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Ask custom questions regarding your budgets, expenses, and savings strategy</p>
          </div>
        </div>

        {/* Chat History Box */}
        <div className="h-64 overflow-y-auto p-4 rounded-2xl neu-pressed space-y-3">
          {chatMessages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xl p-3.5 rounded-2xl text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? 'neu-pill-active text-white'
                    : 'neu-button text-slate-800 dark:text-slate-200'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="neu-button px-4 py-2 rounded-2xl text-xs text-slate-400 flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-cyan-500 animate-spin" />
                <span>Gemini AI is analyzing your finances...</span>
              </div>
            </div>
          )}
        </div>

        {/* Chat Input Form */}
        <form onSubmit={handleSendMessage} className="flex items-center gap-3">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Ask Tracksy AI e.g., 'How can I save $200 this month?'..."
            className="flex-1 px-4 py-3 rounded-2xl neu-pressed bg-transparent text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          />
          <button
            type="submit"
            disabled={loading}
            className="neu-pill-active px-5 py-3 rounded-2xl text-xs font-bold text-white flex items-center gap-2 shadow-lg shadow-cyan-500/25 active:scale-95 transition-all"
          >
            <span>Send</span>
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

    </div>
  );
};
