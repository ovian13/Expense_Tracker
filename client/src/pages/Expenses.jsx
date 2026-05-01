import { useState, useEffect, useCallback } from 'react';
import api from '../lib/axios';
import toast from 'react-hot-toast';
import ExpenseModal from '../components/ExpenseModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import LoadingSpinner from '../components/LoadingSpinner';
import { format } from 'date-fns';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash, HiOutlineSearch, HiOutlineFilter, HiOutlineX } from 'react-icons/hi';

const CATEGORIES = [
  { value: '', label: 'All Categories' },
  { value: 'FOOD', label: 'Food' },
  { value: 'TRANSPORT', label: 'Transport' },
  { value: 'SHOPPING', label: 'Shopping' },
  { value: 'HEALTH', label: 'Health' },
  { value: 'ENTERTAINMENT', label: 'Entertainment' },
  { value: 'UTILITIES', label: 'Utilities' },
  { value: 'OTHER', label: 'Other' },
];

const CATEGORY_COLORS = {
  FOOD: 'bg-orange-500/15 text-orange-400',
  TRANSPORT: 'bg-blue-500/15 text-blue-400',
  SHOPPING: 'bg-pink-500/15 text-pink-400',
  HEALTH: 'bg-emerald-500/15 text-emerald-400',
  ENTERTAINMENT: 'bg-violet-500/15 text-violet-400',
  UTILITIES: 'bg-amber-500/15 text-amber-400',
  OTHER: 'bg-gray-500/15 text-gray-400',
};

const CATEGORY_LABELS = {
  FOOD: 'Food', TRANSPORT: 'Transport', SHOPPING: 'Shopping', HEALTH: 'Health',
  ENTERTAINMENT: 'Entertainment', UTILITIES: 'Utilities', OTHER: 'Other',
};

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState({ category: '', startDate: '', endDate: '', search: '' });
  const [showFilters, setShowFilters] = useState(false);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete state
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deletingExpense, setDeletingExpense] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchExpenses = useCallback(async (page = 1) => {
    setIsLoading(true);
    try {
      const params = { page, limit: 10 };
      if (filters.category) params.category = filters.category;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      if (filters.search) params.search = filters.search;

      const { data } = await api.get('/expenses', { params });
      setExpenses(data.expenses);
      setPagination(data.pagination);
    } catch {
      toast.error('Failed to load expenses');
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchExpenses(); }, [fetchExpenses]);

  const handleSubmit = async (formData) => {
    setIsSubmitting(true);
    try {
      if (editingExpense) {
        await api.put(`/expenses/${editingExpense.id}`, formData);
        toast.success('Expense updated!');
      } else {
        await api.post('/expenses', formData);
        toast.success('Expense added!');
      }
      setIsModalOpen(false);
      setEditingExpense(null);
      fetchExpenses(pagination.page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingExpense) return;
    setIsDeleting(true);
    try {
      await api.delete(`/expenses/${deletingExpense.id}`);
      toast.success('Expense deleted!');
      setIsDeleteOpen(false);
      setDeletingExpense(null);
      fetchExpenses(pagination.page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    } finally {
      setIsDeleting(false);
    }
  };

  const clearFilters = () => {
    setFilters({ category: '', startDate: '', endDate: '', search: '' });
  };

  const hasActiveFilters = filters.category || filters.startDate || filters.endDate || filters.search;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-surface-100">Expenses</h1>
          <p className="text-surface-400 mt-1 text-sm">{pagination.total} total entries</p>
        </div>
        <button onClick={() => { setEditingExpense(null); setIsModalOpen(true); }} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 text-white font-medium hover:from-primary-600 hover:to-primary-700 transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 shadow-lg shadow-primary-500/25 text-sm" id="add-expense-button">
          <HiOutlinePlus className="w-5 h-5" /> Add Expense
        </button>
      </div>

      {/* Filters */}
      <div className="glass rounded-2xl p-4">
        <div className="flex items-center gap-3 flex-wrap">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
            <input type="text" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} placeholder="Search expenses..." className="w-full pl-9 pr-4 py-2 rounded-xl bg-surface-800/80 border border-surface-600/50 text-surface-100 placeholder-surface-500 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition-all" id="search-expenses-input" />
          </div>

          <button onClick={() => setShowFilters(!showFilters)} className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${showFilters || hasActiveFilters ? 'bg-primary-500/15 text-primary-300' : 'bg-surface-800/50 text-surface-400 hover:text-surface-200'}`} id="toggle-filters-button">
            <HiOutlineFilter className="w-4 h-4" /> Filters {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-primary-400" />}
          </button>

          {hasActiveFilters && (
            <button onClick={clearFilters} className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs text-surface-400 hover:text-surface-200 bg-surface-800/50 transition-colors" id="clear-filters-button">
              <HiOutlineX className="w-3 h-3" /> Clear
            </button>
          )}
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 pt-4 border-t border-surface-700/50 animate-fade-in">
            <select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })} className="px-4 py-2 rounded-xl bg-surface-800/80 border border-surface-600/50 text-surface-100 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition-all" id="filter-category-select">
              {CATEGORIES.map((c) => (<option key={c.value} value={c.value}>{c.label}</option>))}
            </select>
            <input type="date" value={filters.startDate} onChange={(e) => setFilters({ ...filters, startDate: e.target.value })} className="px-4 py-2 rounded-xl bg-surface-800/80 border border-surface-600/50 text-surface-100 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition-all" id="filter-start-date" />
            <input type="date" value={filters.endDate} onChange={(e) => setFilters({ ...filters, endDate: e.target.value })} className="px-4 py-2 rounded-xl bg-surface-800/80 border border-surface-600/50 text-surface-100 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition-all" id="filter-end-date" />
          </div>
        )}
      </div>

      {/* Expense List */}
      {isLoading ? (
        <div className="flex justify-center py-12"><LoadingSpinner size="lg" text="Loading expenses..." /></div>
      ) : expenses.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <div className="text-5xl mb-4">💸</div>
          <h3 className="text-lg font-semibold text-surface-300 mb-2">No expenses found</h3>
          <p className="text-sm text-surface-500 mb-6">{hasActiveFilters ? 'Try adjusting your filters.' : 'Add your first expense to get started!'}</p>
          {!hasActiveFilters && (
            <button onClick={() => { setEditingExpense(null); setIsModalOpen(true); }} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-500/20 text-primary-300 font-medium hover:bg-primary-500/30 transition-colors text-sm">
              <HiOutlinePlus className="w-5 h-5" /> Add Expense
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {expenses.map((expense, index) => (
            <div key={expense.id} className="glass rounded-xl p-4 hover:border-surface-600/80 transition-all duration-200 group" style={{ animationDelay: `${index * 50}ms` }}>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${CATEGORY_COLORS[expense.category]}`}>
                    {CATEGORY_LABELS[expense.category]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-surface-200 truncate">{expense.description || 'No description'}</p>
                    <p className="text-xs text-surface-500 mt-0.5">{format(new Date(expense.date), 'MMM dd, yyyy')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold text-surface-100 whitespace-nowrap">${expense.amount.toFixed(2)}</span>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => { setEditingExpense(expense); setIsModalOpen(true); }} className="p-2 rounded-lg text-surface-400 hover:text-primary-400 hover:bg-primary-500/10 transition-all" id={`edit-expense-${expense.id}`}>
                      <HiOutlinePencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => { setDeletingExpense(expense); setIsDeleteOpen(true); }} className="p-2 rounded-lg text-surface-400 hover:text-red-400 hover:bg-red-500/10 transition-all" id={`delete-expense-${expense.id}`}>
                      <HiOutlineTrash className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => fetchExpenses(pagination.page - 1)} disabled={pagination.page <= 1} className="px-4 py-2 rounded-xl bg-surface-800/50 text-surface-300 text-sm font-medium hover:bg-surface-700/50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors" id="prev-page-button">
            Previous
          </button>
          <span className="px-4 py-2 text-sm text-surface-400">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button onClick={() => fetchExpenses(pagination.page + 1)} disabled={pagination.page >= pagination.totalPages} className="px-4 py-2 rounded-xl bg-surface-800/50 text-surface-300 text-sm font-medium hover:bg-surface-700/50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors" id="next-page-button">
            Next
          </button>
        </div>
      )}

      {/* Modals */}
      <ExpenseModal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setEditingExpense(null); }} onSubmit={handleSubmit} expense={editingExpense} isLoading={isSubmitting} />
      <DeleteConfirmModal isOpen={isDeleteOpen} onClose={() => { setIsDeleteOpen(false); setDeletingExpense(null); }} onConfirm={handleDelete} isLoading={isDeleting} expenseDescription={deletingExpense?.description} />

      {/* Mobile FAB */}
      <button onClick={() => { setEditingExpense(null); setIsModalOpen(true); }} className="fixed bottom-6 right-6 md:hidden w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 text-white shadow-xl shadow-primary-500/30 flex items-center justify-center hover:scale-110 active:scale-95 transition-transform z-40" id="mobile-add-fab">
        <HiOutlinePlus className="w-7 h-7" />
      </button>
    </div>
  );
}
