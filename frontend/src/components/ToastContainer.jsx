import React from "react";
import PropTypes from "prop-types";
import { XMarkIcon } from "@heroicons/react/24/outline";

const variantStyles = {
  success: "bg-emerald-500/90 text-white",
  error: "bg-rose-500/90 text-white",
  info: "bg-slate-800/90 text-white",
};

const ToastContainer = ({ toasts, onDismiss }) => {
  return (
    <div className="fixed inset-x-0 top-4 z-[9999] flex flex-col items-center space-y-3 px-4 sm:px-0 pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex w-full max-w-sm items-start justify-between rounded-xl px-4 py-3 shadow-lg ring-1 ring-black/5 ${variantStyles[toast.type] ?? variantStyles.info}`}
        >
          <div className="flex flex-col">
            {toast.title && <span className="text-sm font-semibold">{toast.title}</span>}
            {toast.message && <span className="mt-1 text-sm opacity-90">{toast.message}</span>}
          </div>
          <button
            type="button"
            className="ml-3 rounded-full p-1 transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            onClick={() => onDismiss(toast.id)}
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
      ))}
    </div>
  );
};

ToastContainer.propTypes = {
  toasts: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      title: PropTypes.string,
      message: PropTypes.string,
      type: PropTypes.oneOf(["success", "error", "info"]),
    }),
  ).isRequired,
  onDismiss: PropTypes.func.isRequired,
};

export default ToastContainer;
