import React from "react";
import PropTypes from "prop-types";
import { ArrowUpRightIcon, TrashIcon } from "@heroicons/react/24/outline";

const ProjectCard = ({ project, onInvest, onDelete, mode, isDeleting }) => {
  const progress = Math.min(100, Math.round((project.raised / project.asking) * 100));
  return (
    <article className="group flex flex-col rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900/70">
      <header className="mb-4 flex items-center justify-between">
        <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold uppercase text-brand dark:bg-brand/20">
          {project.category}
        </span>
        <span className="inline-flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
          <ArrowUpRightIcon className="h-4 w-4" />
          Score {project.score}
        </span>
      </header>
      <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100">{project.name}</h3>
      <p className="mt-3 flex-1 text-sm text-slate-600 dark:text-slate-300">{project.description}</p>
      <div className="mt-6 space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-slate-700 dark:text-slate-200">
            ${project.raised.toLocaleString()} raised
          </span>
          <span className="text-slate-500 dark:text-slate-400">Goal ${project.asking.toLocaleString()}</span>
        </div>
        <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700">
          <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${progress}%` }} />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-brand">
            {progress}% funded
          </span>
          {mode === "entrepreneur" ? (
            <button
              type="button"
              onClick={() => onDelete(project)}
              disabled={isDeleting}
              className="inline-flex items-center gap-1 rounded-full border border-rose-500/50 bg-rose-500 px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:-translate-y-0.5 hover:border-rose-600/70 hover:bg-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 disabled:cursor-not-allowed disabled:opacity-70"
            >
              <TrashIcon className="h-4 w-4" />
              {isDeleting ? "Removing..." : "Remove"}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onInvest(project)}
              className="rounded-full border border-brand bg-brand px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:-translate-y-0.5 hover:border-brand-dark hover:bg-brand-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-light"
            >
              Invest
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

ProjectCard.propTypes = {
  project: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    category: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired,
    score: PropTypes.number.isRequired,
    asking: PropTypes.number.isRequired,
    raised: PropTypes.number.isRequired,
  }).isRequired,
  onInvest: PropTypes.func,
  onDelete: PropTypes.func,
  mode: PropTypes.oneOf(["investor", "entrepreneur"]),
  isDeleting: PropTypes.bool,
};

ProjectCard.defaultProps = {
  onInvest: () => {},
  onDelete: () => {},
  mode: "investor",
  isDeleting: false,
};

export default ProjectCard;
