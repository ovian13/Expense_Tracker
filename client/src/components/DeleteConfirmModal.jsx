import { HiOutlineExclamation } from 'react-icons/hi';

export default function DeleteConfirmModal({ isOpen, onClose, onConfirm, isLoading = false, expenseDescription = '' }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-sm glass rounded-2xl shadow-2xl animate-fade-in">
        <div className="p-6 text-center">
          {/* Warning Icon */}
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-red-500/15 flex items-center justify-center">
            <HiOutlineExclamation className="w-7 h-7 text-red-400" />
          </div>

          <h3 className="text-lg font-semibold text-surface-100 mb-2">
            Delete Expense
          </h3>
          <p className="text-sm text-surface-400 mb-6">
            Are you sure you want to delete{' '}
            {expenseDescription ? (
              <span className="text-surface-300 font-medium">"{expenseDescription}"</span>
            ) : (
              'this expense'
            )}
            ? This action cannot be undone.
          </p>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-surface-700/50 text-surface-300 font-medium hover:bg-surface-700 transition-colors"
              id="cancel-delete-button"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={isLoading}
              className="flex-1 py-2.5 rounded-xl bg-red-500 text-white font-semibold hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              id="confirm-delete-button"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Deleting...
                </span>
              ) : (
                'Delete'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
