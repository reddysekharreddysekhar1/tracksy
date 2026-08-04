import React, { useState, useEffect } from 'react';
import { 
  Expense, 
  Subscription, 
  SavingsGoal, 
  UserProfile, 
  MonthlyRecord, 
  NotificationItem 
} from './types';
import { 
  INITIAL_EXPENSES, 
  INITIAL_SUBSCRIPTIONS, 
  INITIAL_SAVINGS_GOALS, 
  INITIAL_PROFILE, 
  INITIAL_MONTHLY_RECORDS, 
  INITIAL_NOTIFICATIONS 
} from './data/mockData';
import { Header } from './components/Header';
import { AuthModal } from './components/AuthModal';
import { Dashboard } from './components/Dashboard';
import { ExpenseTracker } from './components/ExpenseTracker';
import { SubscriptionManager } from './components/SubscriptionManager';
import { AIInsights } from './components/AIInsights';
import { BudgetForecasting } from './components/BudgetForecasting';
import { SavingsGoals } from './components/SavingsGoals';
import { UserProfileModal } from './components/UserProfileModal';
import { NotificationDrawer } from './components/NotificationDrawer';
import { generateFinancialReportPDF } from './utils/pdfExporter';

export default function App() {
  // Theme state
  const [darkTheme, setDarkTheme] = useState<boolean>(() => {
    const saved = localStorage.getItem('tracksy_theme');
    return saved !== null ? JSON.parse(saved) : true;
  });

  useEffect(() => {
    localStorage.setItem('tracksy_theme', JSON.stringify(darkTheme));
    if (darkTheme) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkTheme]);

  // User Profile state
  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('tracksy_user');
    return saved ? JSON.parse(saved) : { ...INITIAL_PROFILE, darkTheme };
  });

  useEffect(() => {
    localStorage.setItem('tracksy_user', JSON.stringify({ ...user, darkTheme }));
  }, [user, darkTheme]);

  // Expenses state
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('tracksy_expenses');
    return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
  });

  useEffect(() => {
    localStorage.setItem('tracksy_expenses', JSON.stringify(expenses));
  }, [expenses]);

  // Subscriptions state
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(() => {
    const saved = localStorage.getItem('tracksy_subscriptions');
    return saved ? JSON.parse(saved) : INITIAL_SUBSCRIPTIONS;
  });

  useEffect(() => {
    localStorage.setItem('tracksy_subscriptions', JSON.stringify(subscriptions));
  }, [subscriptions]);

  // Savings Goals state
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>(() => {
    const saved = localStorage.getItem('tracksy_goals');
    return saved ? JSON.parse(saved) : INITIAL_SAVINGS_GOALS;
  });

  useEffect(() => {
    localStorage.setItem('tracksy_goals', JSON.stringify(savingsGoals));
  }, [savingsGoals]);

  // Monthly Records state
  const [monthlyRecords, setMonthlyRecords] = useState<MonthlyRecord[]>(INITIAL_MONTHLY_RECORDS);

  // Notifications state
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem('tracksy_notifications');
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  useEffect(() => {
    localStorage.setItem('tracksy_notifications', JSON.stringify(notifications));
  }, [notifications]);

  // Navigation & Modals state
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAddExpenseModalOpen, setIsAddExpenseModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isNotificationDrawerOpen, setIsNotificationDrawerOpen] = useState(false);

  // Handlers
  const handleToggleTheme = () => {
    setDarkTheme((prev) => !prev);
  };

  const handleUpdateUser = (updated: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...updated }));
  };

  const handleAddExpense = (newExp: Omit<Expense, 'id'>) => {
    const created: Expense = {
      ...newExp,
      id: `exp_${Date.now()}`,
    };
    setExpenses((prev) => [created, ...prev]);

    // Check budget limit alert
    const newTotal = [created, ...expenses].reduce((acc, e) => acc + Number(e.amount), 0);
    if (newTotal > user.monthlyBudgetLimit * 0.9) {
      const notif: NotificationItem = {
        id: `notif_${Date.now()}`,
        title: 'Budget Alert',
        message: `You have reached ${Math.round((newTotal / user.monthlyBudgetLimit) * 100)}% of your monthly limit!`,
        date: new Date().toISOString().slice(0, 16).replace('T', ' '),
        read: false,
        type: 'budget',
      };
      setNotifications((prev) => [notif, ...prev]);
    }
  };

  const handleEditExpense = (id: string, updated: Partial<Expense>) => {
    setExpenses((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...updated } : e))
    );
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  };

  const handleAddSubscription = (newSub: Omit<Subscription, 'id'>) => {
    const created: Subscription = {
      ...newSub,
      id: `sub_${Date.now()}`,
    };
    setSubscriptions((prev) => [created, ...prev]);

    // Push notification reminder confirmation
    const notif: NotificationItem = {
      id: `notif_${Date.now()}`,
      title: 'Subscription Reminder Enabled',
      message: `Push notifications configured for ${created.name} (${user.currencySymbol}${created.amount}/mo) ${created.notifyDaysBefore} days before renewal.`,
      date: new Date().toISOString().slice(0, 16).replace('T', ' '),
      read: false,
      type: 'subscription',
    };
    setNotifications((prev) => [notif, ...prev]);
  };

  const handleToggleSubscriptionStatus = (id: string) => {
    setSubscriptions((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, status: s.status === 'Active' ? 'Paused' : 'Active' } : s
      )
    );
  };

  const handleDeleteSubscription = (id: string) => {
    setSubscriptions((prev) => prev.filter((s) => s.id !== id));
  };

  const handleAddGoal = (newGoal: Omit<SavingsGoal, 'id'>) => {
    const created: SavingsGoal = {
      ...newGoal,
      id: `goal_${Date.now()}`,
    };
    setSavingsGoals((prev) => [created, ...prev]);
  };

  const handleContributeGoal = (id: string, amount: number) => {
    setSavingsGoals((prev) =>
      prev.map((g) =>
        g.id === id ? { ...g, currentAmount: g.currentAmount + amount } : g
      )
    );
  };

  const handleDeleteGoal = (id: string) => {
    setSavingsGoals((prev) => prev.filter((g) => g.id !== id));
  };

  const handleExportPDF = () => {
    generateFinancialReportPDF(user, expenses, subscriptions, savingsGoals);
  };

  const handleResetAllData = () => {
    if (window.confirm('Are you sure you want to reset all data back to defaults?')) {
      localStorage.clear();
      setExpenses(INITIAL_EXPENSES);
      setSubscriptions(INITIAL_SUBSCRIPTIONS);
      setSavingsGoals(INITIAL_SAVINGS_GOALS);
      setUser(INITIAL_PROFILE);
      setNotifications(INITIAL_NOTIFICATIONS);
      setIsProfileModalOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#eaf0f6] dark:bg-[#0b0e14] text-slate-900 dark:text-slate-100 transition-colors duration-300 flex flex-col font-sans">
      
      {/* Top Navbar */}
      <Header
        user={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onToggleTheme={handleToggleTheme}
        onOpenAddExpense={() => setIsAddExpenseModalOpen(true)}
        onOpenProfile={() => setIsProfileModalOpen(true)}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onExportPDF={handleExportPDF}
        notifications={notifications}
        onOpenNotifications={() => setIsNotificationDrawerOpen(true)}
      />

      {/* Main View Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-8 space-y-6">
        {activeTab === 'dashboard' && (
          <Dashboard
            user={user}
            expenses={expenses}
            subscriptions={subscriptions}
            savingsGoals={savingsGoals}
            monthlyRecords={monthlyRecords}
            onOpenAddExpense={() => setIsAddExpenseModalOpen(true)}
            onNavigateTab={setActiveTab}
            onExportPDF={handleExportPDF}
          />
        )}

        {activeTab === 'expenses' && (
          <ExpenseTracker
            user={user}
            expenses={expenses}
            onAddExpense={handleAddExpense}
            onEditExpense={handleEditExpense}
            onDeleteExpense={handleDeleteExpense}
            isAddModalOpen={isAddExpenseModalOpen}
            setIsAddModalOpen={setIsAddExpenseModalOpen}
          />
        )}

        {activeTab === 'subscriptions' && (
          <SubscriptionManager
            user={user}
            subscriptions={subscriptions}
            onAddSubscription={handleAddSubscription}
            onToggleSubscriptionStatus={handleToggleSubscriptionStatus}
            onDeleteSubscription={handleDeleteSubscription}
          />
        )}

        {activeTab === 'ai-insights' && (
          <AIInsights
            user={user}
            expenses={expenses}
            subscriptions={subscriptions}
            savingsGoals={savingsGoals}
          />
        )}

        {activeTab === 'forecasting' && (
          <BudgetForecasting
            user={user}
            expenses={expenses}
            savingsGoals={savingsGoals}
            monthlyRecords={monthlyRecords}
          />
        )}

        {activeTab === 'goals' && (
          <SavingsGoals
            user={user}
            goals={savingsGoals}
            onAddGoal={handleAddGoal}
            onContributeGoal={handleContributeGoal}
            onDeleteGoal={handleDeleteGoal}
          />
        )}
      </main>

      {/* Modals & Drawers */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        user={user}
        onUpdateUser={handleUpdateUser}
      />

      <UserProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        user={user}
        onUpdateUser={handleUpdateUser}
        onResetAllData={handleResetAllData}
      />

      <NotificationDrawer
        isOpen={isNotificationDrawerOpen}
        onClose={() => setIsNotificationDrawerOpen(false)}
        notifications={notifications}
        onMarkAsRead={(id) =>
          setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n))
          )
        }
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        }
        onClearAll={() => setNotifications([])}
      />

      {/* Footer */}
      <footer className="py-6 border-t border-slate-200/50 dark:border-slate-800/50 text-center text-xs text-slate-500 dark:text-slate-400 mt-12">
        <p>Tracksy Liquid Neumorphic Expense Tracker & Financial Growth Suite © 2026</p>
      </footer>

    </div>
  );
}
