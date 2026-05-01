import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/axios';
import { useAuth } from '../context/AuthContext';
import CategoryPieChart from '../components/charts/CategoryPieChart';
import MonthlyBarChart from '../components/charts/MonthlyBarChart';
import LoadingSpinner from '../components/LoadingSpinner';
import { HiOutlineCurrencyDollar, HiOutlineTag, HiOutlineDocumentText, HiOutlineArrowRight } from 'react-icons/hi';

const CATEGORY_LABELS = {
  FOOD: 'Food', TRANSPORT: 'Transport', SHOPPING: 'Shopping', HEALTH: 'Health',
  ENTERTAINMENT: 'Entertainment', UTILITIES: 'Utilities', OTHER: 'Other',
};

const CATEGORY_ICONS = {
  FOOD: '🍔', TRANSPORT: '🚗', SHOPPING: '🛍️', HEALTH: '💊',
  ENTERTAINMENT: '🎬', UTILITIES: '💡', OTHER: '📦',
};

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const { data } = await api.get('/expenses/summary');
        setSummary(data);
      } catch (err) {
        setError('Failed to load dashboard data.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchSummary();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <LoadingSpinner size="lg" text="Loading dashboard..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <p className="text-red-400">{error}</p>
        <button onClick={() => window.location.reload()} className="px-4 py-2 rounded-xl bg-primary-500/20 text-primary-300 hover:bg-primary-500/30 transition-colors">
          Retry
        </button>
      </div>
    );
  }

  const bigCat = summary?.currentMonth?.biggestCategory;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-surface-100">
            Welcome back, <span className="bg-gradient-to-r from-primary-300 to-primary-500 bg-clip-text text-transparent">{user?.name?.split(' ')[0]}</span>
          </h1>
          <p className="text-surface-400 mt-1 text-sm">Here's your financial overview</p>
        </div>
        <Link to="/expenses" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 text-white font-medium hover:from-primary-600 hover:to-primary-700 transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 shadow-lg shadow-primary-500/25 text-sm" id="view-expenses-link">
          View All Expenses <HiOutlineArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total This Month */}
        <div className="glass rounded-2xl p-5 group hover:border-primary-500/30 transition-all duration-300">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-surface-400 font-medium">This Month</p>
              <p className="text-3xl font-bold text-surface-100 mt-2">
                ${(summary?.currentMonth?.total || 0).toFixed(2)}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-primary-500/15 flex items-center justify-center group-hover:bg-primary-500/25 transition-colors">
              <HiOutlineCurrencyDollar className="w-6 h-6 text-primary-400" />
            </div>
          </div>
          <p className="text-xs text-surface-500 mt-3">Total spending</p>
        </div>

        {/* Biggest Category */}
        <div className="glass rounded-2xl p-5 group hover:border-amber-500/30 transition-all duration-300">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-surface-400 font-medium">Top Category</p>
              <p className="text-2xl font-bold text-surface-100 mt-2">
                {bigCat ? CATEGORY_LABELS[bigCat] : 'N/A'}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-amber-500/15 flex items-center justify-center text-2xl group-hover:bg-amber-500/25 transition-colors">
              {bigCat ? CATEGORY_ICONS[bigCat] : <HiOutlineTag className="w-6 h-6 text-amber-400" />}
            </div>
          </div>
          <p className="text-xs text-surface-500 mt-3">Highest spend this month</p>
        </div>

        {/* Transaction Count */}
        <div className="glass rounded-2xl p-5 group hover:border-emerald-500/30 transition-all duration-300">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-surface-400 font-medium">Transactions</p>
              <p className="text-3xl font-bold text-surface-100 mt-2">
                {summary?.currentMonth?.transactionCount || 0}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-500/15 flex items-center justify-center group-hover:bg-emerald-500/25 transition-colors">
              <HiOutlineDocumentText className="w-6 h-6 text-emerald-400" />
            </div>
          </div>
          <p className="text-xs text-surface-500 mt-3">This month's entries</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="glass rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-surface-200 mb-4">Spending by Category</h2>
          <CategoryPieChart data={summary?.categoryTotals || []} />
        </div>

        {/* Bar Chart */}
        <div className="glass rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-surface-200 mb-4">Monthly Spending</h2>
          <MonthlyBarChart data={summary?.monthlyTotals || []} />
        </div>
      </div>
    </div>
  );
}
