import React from "react";
import PropTypes from "prop-types";

const formatCurrency = (value) => {
  if (typeof value !== "number") return value;
  return `$${value.toLocaleString()}`;
};

const ProjectTable = ({ projects, offline, lastUpdated }) => {
  return (
    <section className="rounded-3xl bg-white shadow-xl ring-1 ring-slate-900/5 dark:bg-slate-900 dark:ring-slate-700">
      <header className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Active Projects</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {offline ? "Offline mode: showing cached data" : "Live data pulled every few seconds"}
          </p>
        </div>
        <span className="text-xs text-slate-400 dark:text-slate-500">
          {lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString()}` : "Loading…"}
        </span>
      </header>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
          <thead className="bg-slate-50 dark:bg-slate-800/40">
            <tr>
              <th className="px-6 py-3 text-left font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">
                Project
              </th>
              <th className="px-6 py-3 text-left font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">
                Category
              </th>
              <th className="px-6 py-3 text-left font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">
                Raised
              </th>
              <th className="px-6 py-3 text-left font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">
                Goal
              </th>
              <th className="px-6 py-3 text-left font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">
                Progress
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
            {projects.map((project) => {
              const progress = Math.min(100, Math.round((project.raised / project.asking) * 100));
              return (
                <tr key={project.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50">
                  <td className="px-6 py-3 text-slate-900 dark:text-slate-100">
                    <div className="font-medium">{project.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{project.description}</div>
                  </td>
                  <td className="px-6 py-3 text-slate-600 dark:text-slate-300">{project.category}</td>
                  <td className="px-6 py-3 text-slate-900 dark:text-slate-100">{formatCurrency(project.raised)}</td>
                  <td className="px-6 py-3 text-slate-900 dark:text-slate-100">{formatCurrency(project.asking)}</td>
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className="h-2 rounded-full bg-brand transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <span className="w-12 text-right text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {progress}%
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {projects.length === 0 && (
          <div className="px-6 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No projects yet. Bring the founder agent online to seed the marketplace.
          </div>
        )}
      </div>
    </section>
  );
};

ProjectTable.propTypes = {
  projects: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      description: PropTypes.string,
      category: PropTypes.string,
      raised: PropTypes.number.isRequired,
      asking: PropTypes.number.isRequired,
    }),
  ).isRequired,
  offline: PropTypes.bool,
  lastUpdated: PropTypes.instanceOf(Date),
};

ProjectTable.defaultProps = {
  offline: false,
  lastUpdated: null,
};

export default ProjectTable;
