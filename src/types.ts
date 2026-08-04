export type CategoryType = 
  | 'Food & Dining' 
  | 'Shopping' 
  | 'Housing & Rent' 
  | 'Utilities' 
  | 'Transport' 
  | 'Entertainment' 
  | 'Health & Fitness' 
  | 'Subscriptions' 
  | 'Investments' 
  | 'Other';

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: CategoryType;
  date: string; // YYYY-MM-DD
  paymentMethod: 'Credit Card' | 'Debit Card' | 'Cash' | 'UPI/Bank Transfer' | 'Wallet';
  notes?: string;
  tags?: string[];
  isRecurring?: boolean;
}

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  billingCycle: 'Monthly' | 'Yearly';
  nextBillingDate: string; // YYYY-MM-DD
  category: CategoryType;
  status: 'Active' | 'Paused';
  notifyDaysBefore: number; // e.g. 3 days before
  iconName?: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string; // YYYY-MM-DD
  category: string;
  color: string; // e.g. hex or tailwind class
  notes?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  currencySymbol: string;
  currencyCode: string;
  monthlyBudgetLimit: number;
  darkTheme: boolean;
  pushNotificationsEnabled: boolean;
  emailNotificationsEnabled: boolean;
  isLoggedIn: boolean;
}

export interface AIInsightResult {
  summary: string;
  healthScore: number; // 0 - 100
  tips: string[];
  anomalies: string[];
  actionItems: string[];
}

export interface AIForecastMonth {
  month: string;
  projectedSpend: number;
  confidence: 'High' | 'Medium' | 'Low';
  categoryBreakdown: Record<string, number>;
}

export interface AIForecastResult {
  forecast: AIForecastMonth[];
  expectedMonthlyAvg: number;
  forecastInsight: string;
  recommendedMonthlySavings: number;
  growthEstimateMonths: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
  type: 'subscription' | 'budget' | 'ai' | 'goal';
}

export interface MonthlyRecord {
  month: string; // e.g., 'Jan 2026'
  total: number;
  savings: number;
}
