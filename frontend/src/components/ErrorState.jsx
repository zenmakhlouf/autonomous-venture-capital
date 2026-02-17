import React from "react";
import PropTypes from "prop-types";
import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";

const ErrorState = ({ message, onRetry }) => (
  <div className="rounded-3xl border border-rose-200 bg-rose-50 px-6 py-10 text-center dark:border-rose-900/60 dark:bg-rose-900/20">
    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/10 text-rose-500">
      <ExclamationTriangleIcon className="h-6 w-6" />
    </div>
    <h3 className="mt-4 text-lg font-semibold text-rose-600 dark:text-rose-300">Unable to load projects</h3>
    <p className="mt-2 text-sm text-rose-500 dark:text-rose-200">{message}</p>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="mt-6 rounded-full bg-rose-500 px-6 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
      >
        Try again
      </button>
    )}
  </div>
);

ErrorState.propTypes = {
  message: PropTypes.string.isRequired,
  onRetry: PropTypes.func,
};

ErrorState.defaultProps = {
  onRetry: null,
};

export default ErrorState;
