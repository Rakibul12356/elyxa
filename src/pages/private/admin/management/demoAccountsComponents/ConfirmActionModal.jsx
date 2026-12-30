import { AlertCircle, X } from 'lucide-react';

export default function ConfirmActionModal({
  isOpen,
  title,
  description,
  confirmLabel = 'Confirm',
  confirmTone = 'primary',
  loading = false,
  onClose,
  onConfirm,
}) {
  if (!isOpen) return null;

  const confirmClass =
    confirmTone === 'danger'
      ? 'bg-red-500 hover:bg-red-600 text-white'
      : confirmTone === 'warning'
        ? 'bg-amber-500 hover:bg-amber-600 text-white'
        : 'bg-[#8022fe] hover:bg-[#6b1ad9] text-white';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl border border-[#f2f2f2] bg-white p-6 shadow-xl dark:border-zinc-700 dark:bg-zinc-800">
        <div className="flex items-center justify-between border-b border-[#f2f2f2] pb-3 dark:border-zinc-700">
          <div className="flex items-center gap-2 text-[#8022fe] dark:text-violet-300">
            <AlertCircle size={20} />
            <h3 className="text-lg font-semibold text-[#181818] dark:text-white">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg p-1 text-[#a3a3a3] hover:bg-[#f2f2f2] disabled:opacity-50 dark:hover:bg-zinc-700"
          >
            <X size={16} />
          </button>
        </div>

        <p className="mt-4 text-sm text-[#5d5d5d] dark:text-gray-300">{description}</p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg border border-[#f2f2f2] bg-white px-4 py-2 text-sm font-medium text-[#5d5d5d] hover:bg-[#fcfcfc] disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition disabled:opacity-50 ${confirmClass}`}
          >
            {loading ? 'Working…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
