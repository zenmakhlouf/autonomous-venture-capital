import React, { useState } from "react";
import PropTypes from "prop-types";
import { XMarkIcon } from "@heroicons/react/24/outline";

const InvestModal = ({ project, onClose, onConfirm, isSubmitting }) => {
  const [amount, setAmount] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const parsed = parseFloat(amount);
    if (Number.isNaN(parsed)) {
      return;
    }
    onConfirm(parsed);
  };

  if (!project) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 px-4 py-8">
      <div className="w-full max-w-lg rounded-3xl bg-white p-8 shadow-2xl dark:bg-slate-900">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-sm font-semibold uppercase tracking-wide text-brand">{project.category}</span>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{project.name}</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">
              Goal ${project.asking.toLocaleString()} • Currently ${project.raised.toLocaleString()} funded
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label htmlFor="amount" className="block text-sm font-medium text-slate-600 dark:text-slate-200">
              Investment amount
            </label>
            <div className="mt-2 flex rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/40 dark:border-slate-700 dark:bg-slate-800">
              <span className="self-center pr-2 text-slate-400 dark:text-slate-500">$</span>
              <input
                id="amount"
                name="amount"
                type="number"
                min="1"
                step="0.01"
                required
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="500.00"
                className="w-full bg-transparent text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
              />
            </div>
            <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
              Transactions simulate FastAPI backend updates and return blockchain-style receipts.
            </p>
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-transparent px-5 py-2 text-sm font-semibold text-slate-500 transition hover:border-slate-200 hover:bg-slate-100 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-2 text-sm font-semibold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-brand-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? "Processing..." : "Confirm Investment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

InvestModal.propTypes = {
  project: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    category: PropTypes.string.isRequired,
    asking: PropTypes.number.isRequired,
    raised: PropTypes.number.isRequired,
  }),
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
  isSubmitting: PropTypes.bool,
};

InvestModal.defaultProps = {
  project: null,
  isSubmitting: false,
};

export default InvestModal;
