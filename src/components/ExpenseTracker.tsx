import React, { useState } from 'react';
import { Expense, CategoryType, UserProfile } from '../types';
import { 
  Plus, 
  Search, 
  Filter, 
  Trash2, 
  Edit3, 
  X, 
  Calendar, 
  Tag, 
  Wallet, 
  DollarSign, 
  Check, 
  Download,
  ArrowUpDown
} from 'lucide-react';

interface ExpenseTrackerProps {
  user: UserProfile;
  expenses: Expense[];
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
  onEditExpense: (id: string, updated: Partial<Expense>) => void;
  onDeleteExpense: (id: string) => void;
  isAddModalOpen: boolean;
  setIsAddModalOpen: (open: boolean) => void;
}

const CATEGORIES: CategoryType[] = [
  'Food & Dining',
  'Shopping',
  'Housing & Rent',
  'Utilities',
  'Transport',
  'Entertainment',
  'Health & Fitness',
  'Subscriptions',
  'Investments',
  'Other',
];

const PAYMENT_METHODS = [
  'Credit Card',
  'Debit Card',
  'Cash',
  'UPI/Bank Transfer',
  'Wallet',
] as const;

export const ExpenseTracker: React.FC<ExpenseTrackerProps> = ({
  user,
  expenses,
  onAddExpense,
  onEditExpense,
  onDeleteExpense,
  isAddModalOpen,
  setIsAddModalOpen,
}) => {
  const symbol = user.currencySymbol || '$';

  // State for form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<CategoryType>('Food & Dining');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [paymentMethod, setPaymentMethod] = useState<typeof PAYMENT_METHODS[number]>('Credit Card');
  const [notes, setNotes] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc'>('date-desc');

  const handleOpenAddModal = () => {
    setEditingId(null);
    setTitle('');
    setAmount('');
    setCategory('Food & Dining');
    setDate(new Date().toISOString().slice(0, 10));
    setPaymentMethod('Credit Card');
    setNotes('');
    setIsRecurring(false);
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (exp: Expense) => {
    setEditingId(exp.id);
    setTitle(exp.title);
    setAmount(exp.amount.toString());
    setCategory(exp.category);
    setDate(exp.date);
    setPaymentMethod(exp.paymentMethod);
    setNotes(exp.notes || '');
    setIsRecurring(!!exp.isRecurring);
    setIsAddModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !amount) return;

    if (editingId) {
      onEditExpense(editingId, {
        title: title.trim(),
        amount: parseFloat(amount),
        category,
        date,
        paymentMethod,
        notes: notes.trim(),
        isRecurring,
      });
    } else {
      onAddExpense({
        title: title.trim(),
        amount: parseFloat(amount),
        category,
        date,
        paymentMethod,
        notes: notes.trim(),
        isRecurring,
      });
    }

    setIsAddModalOpen(false);
  };

  // Filtered & Sorted Expenses
  const filteredExpenses = expenses.filter((e) => {
    const matchesSearch = e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (e.notes || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategoryFilter === 'All' || e.category === selectedCategoryFilter;
    return matchesSearch && matchesCategory;
  }).sort((a, b) => {
    if (sortBy === 'date-desc') return new Date(b.date).getTime() - new Date(a.date).getTime();
    if (sortBy === 'date-asc') return new Date(a.date).getTime() - new Date(b.date).getTime();
    if (sortBy === 'amount-desc') return b.amount - a.amount;
    if (sortBy === 'amount-asc') return a.amount - b.amount;
    return 0;
  });

  const totalFilteredAmount = filteredExpenses.reduce((sum, e) => sum + Number(e.amount), 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Header & Quick Action Bar */}
      <div className="p-6 rounded-3xl neu-flat flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Wallet className="w-6 h-6 text-cyan-500" />
            <span>Daily Expenses Tracker</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Record, organize, and filter all your everyday purchases with full precision
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="neu-pill-active px-5 py-3 rounded-2xl text-xs font-extrabold text-white flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>New Expense</span>
        </button>
      </div>

      {/* Filter & Search Controls */}
      <div className="p-5 rounded-3xl neu-flat space-y-4">
        <div className="flex flex-col md:flex-row items-center gap-3">
          
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search expenses by keyword, store, or notes..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl neu-pressed bg-transparent text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            />
          </div>

          {/* Category Filter Dropdown */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <Filter className="w-4 h-4 text-slate-400 hidden sm:block" />
            <select
              value={selectedCategoryFilter}
              onChange={(e) => setSelectedCategoryFilter(e.target.value)}
              className="w-full md:w-48 px-3 py-2.5 rounded-2xl neu-pressed bg-slate-100 dark:bg-slate-900 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <ArrowUpDown className="w-4 h-4 text-slate-400 hidden sm:block" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full md:w-44 px-3 py-2.5 rounded-2xl neu-pressed bg-slate-100 dark:bg-slate-900 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none"
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="amount-desc">Amount: High to Low</option>
              <option value="amount-asc">Amount: Low to High</option>
            </select>
          </div>

        </div>

        {/* Category Pills Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pt-2 no-scrollbar">
          <button
            onClick={() => setSelectedCategoryFilter('All')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all ${
              selectedCategoryFilter === 'All'
                ? 'neu-pill-active text-white'
                : 'neu-button text-slate-600 dark:text-slate-400'
            }`}
          >
            All ({expenses.length})
          </button>
          {CATEGORIES.map((cat) => {
            const count = expenses.filter((e) => e.category === cat).length;
            if (count === 0) return null;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  selectedCategoryFilter === cat
                    ? 'neu-pill-active text-white'
                    : 'neu-button text-slate-600 dark:text-slate-400'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Summary Metrics of Current Filter */}
      <div className="p-4 rounded-2xl neu-pressed flex items-center justify-between text-xs">
        <span className="text-slate-500 dark:text-slate-400">
          Showing <strong className="text-slate-900 dark:text-white">{filteredExpenses.length}</strong> transactions
        </span>
        <span className="font-bold text-slate-800 dark:text-slate-200">
          Filtered Total: <strong className="text-cyan-500 font-black text-sm">{symbol}{totalFilteredAmount.toFixed(2)}</strong>
        </span>
      </div>

      {/* Expenses Table / Cards */}
      <div className="p-4 sm:p-6 rounded-3xl neu-flat space-y-3">
        {filteredExpenses.length > 0 ? (
          <>
            {/* Desktop and Tablet Table View */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-3">Date</th>
                    <th className="py-3 px-3">Transaction</th>
                    <th className="py-3 px-3">Category</th>
                    <th className="py-3 px-3">Method</th>
                    <th className="py-3 px-3 text-right">Amount</th>
                    <th className="py-3 px-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/50 dark:divide-slate-800/50">
                  {filteredExpenses.map((exp) => (
                    <tr key={exp.id} className="hover:bg-slate-200/30 dark:hover:bg-slate-800/30 transition-colors">
                      <td className="py-3 px-3 text-slate-500 dark:text-slate-400 whitespace-nowrap font-medium">{exp.date}</td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white">{exp.title}</p>
                            {exp.notes && <p className="text-[10px] text-slate-400 truncate max-w-xs">{exp.notes}</p>}
                          </div>
                          {exp.isRecurring && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-indigo-500/10 text-indigo-500 font-bold uppercase">
                              Recurring
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 inline-block">
                          {exp.category}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300 font-medium">{exp.paymentMethod}</td>
                      <td className="py-3 px-3 text-right font-black text-slate-900 dark:text-white text-sm">
                        {symbol}{Number(exp.amount).toFixed(2)}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleOpenEditModal(exp)}
                            className="p-1.5 rounded-lg neu-button text-slate-500 hover:text-cyan-500 transition-colors"
                            title="Edit Expense"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDeleteExpense(exp.id)}
                            className="p-1.5 rounded-lg neu-button text-slate-500 hover:text-rose-500 transition-colors"
                            title="Delete Expense"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card Layout View (< 640px) */}
            <div className="block sm:hidden space-y-3">
              {filteredExpenses.map((exp) => (
                <div key={exp.id} className="p-4 rounded-2xl neu-pressed flex items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-sm text-slate-900 dark:text-white truncate">{exp.title}</p>
                      {exp.isRecurring && (
                        <span className="text-[8px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-400 font-bold uppercase">
                          Rec
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-wrap text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-500 font-bold text-[10px]">
                        {exp.category}
                      </span>
                      <span>• {exp.date}</span>
                      <span>• {exp.paymentMethod}</span>
                    </div>
                    {exp.notes && (
                      <p className="text-[11px] text-slate-400 italic truncate">{exp.notes}</p>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span className="font-black text-sm text-slate-900 dark:text-white">
                      {symbol}{Number(exp.amount).toFixed(2)}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEditModal(exp)}
                        className="p-1.5 rounded-lg neu-button text-slate-500 hover:text-cyan-500"
                        title="Edit Expense"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteExpense(exp.id)}
                        className="p-1.5 rounded-lg neu-button text-slate-500 hover:text-rose-500"
                        title="Delete Expense"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="py-12 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-2xl neu-pressed flex items-center justify-center text-slate-400">
              <Wallet className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-slate-700 dark:text-slate-300">No expenses found</p>
            <p className="text-xs text-slate-400">Try clearing filters or click "New Expense" to record a purchase.</p>
          </div>
        )}
      </div>

      {/* Add / Edit Expense Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto p-5 sm:p-8 rounded-3xl neu-flat border border-slate-200/50 dark:border-slate-800/50 shadow-2xl">
            
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-4 right-4 sm:top-5 sm:right-5 p-2 rounded-xl neu-button text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white mb-5 flex items-center gap-2">
              <Plus className="w-5 h-5 text-cyan-500" />
              <span>{editingId ? 'Edit Expense Record' : 'Record New Expense'}</span>
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Title Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Expense Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Whole Foods Organic Groceries"
                  className="w-full px-4 py-2.5 rounded-2xl neu-pressed bg-transparent text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                />
              </div>

              {/* Amount & Category Grid */}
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
                    className="w-full px-4 py-2.5 rounded-2xl neu-pressed bg-transparent text-xs text-slate-900 dark:text-white font-bold placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as CategoryType)}
                    className="w-full px-3 py-2.5 rounded-2xl neu-pressed bg-slate-100 dark:bg-slate-900 text-xs font-bold text-slate-900 dark:text-white focus:outline-none"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Date & Payment Method */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl neu-pressed bg-transparent text-xs text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-2xl neu-pressed bg-slate-100 dark:bg-slate-900 text-xs font-bold text-slate-900 dark:text-white focus:outline-none"
                  >
                    {PAYMENT_METHODS.map((pm) => (
                      <option key={pm} value={pm}>
                        {pm}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Notes Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Notes / Receipt Details (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Purchased with 5% cashback reward card..."
                  className="w-full px-4 py-2.5 rounded-2xl neu-pressed bg-transparent text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
                />
              </div>

              {/* Recurring Checkbox */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="isRecurring"
                  checked={isRecurring}
                  onChange={(e) => setIsRecurring(e.target.checked)}
                  className="w-4 h-4 rounded text-cyan-500 focus:ring-cyan-500 bg-transparent border-slate-300"
                />
                <label htmlFor="isRecurring" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Mark as recurring monthly expense
                </label>
              </div>

              {/* Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-2xl neu-button text-xs font-bold text-slate-600 dark:text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-2xl neu-pill-active text-xs font-extrabold text-white shadow-lg shadow-cyan-500/25 active:scale-95 transition-transform"
                >
                  {editingId ? 'Save Changes' : 'Add Expense'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
