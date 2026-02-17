import React, { useMemo } from "react";
import PropTypes from "prop-types";

const formatCurrency = (value) => {
  if (typeof value !== "number") return value;
  return `$${value.toLocaleString()}`;
};

const InvestmentChart = ({ events }) => {
  const investmentPoints = useMemo(() => {
    let runningTotal = 0;
    const chronological = [...events].reverse();
    const points = [];

    chronological.forEach((event) => {
      if (!event || !event.type) return;
      let amount = null;
      let projectId = null;

      if (event.type === "investment_made" && typeof event?.data?.amount === "number") {
        amount = event.data.amount;
        projectId = event.data.project_id;
      } else if (event.type === "investment_confirmed" && typeof event?.data?.amount === "number") {
        amount = event.data.amount;
        projectId = event.data.project_id || event?.data?.confirmation?.project_id;
      }

      if (typeof amount === "number" && amount > 0) {
        runningTotal += amount;
        points.push({
          index: points.length,
          total: runningTotal,
          amount,
          projectId,
          timestamp: event.timestamp,
        });
      }
    });

    return points;
  }, [events]);

  const totalInvested = investmentPoints.length > 0 ? investmentPoints[investmentPoints.length - 1].total : 0;
  const maxValue = Math.max(...investmentPoints.map((point) => point.total), totalInvested, 1);

  return (
    <section className="flex h-full flex-col rounded-3xl bg-white shadow-xl ring-1 ring-slate-900/5 dark:bg-slate-900 dark:ring-slate-700">
      <header className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Capital Deployment</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Cumulative investments made by the autonomous investor agent
        </p>
      </header>
      <div className="flex flex-1 flex-col justify-between gap-6 p-6">
        <div>
          <span className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Total invested</span>
          <div className="text-3xl font-semibold text-brand">{formatCurrency(totalInvested)}</div>
        </div>
        <div className="flex-1">
          {investmentPoints.length === 0 ? (
            <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-slate-300 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
              No investments yet. When the investor agent runs, bars will appear here.
            </div>
          ) : (
            <div className="flex h-full items-end gap-2">
              {investmentPoints.map((point) => {
                const heightPercent = Math.max((point.total / maxValue) * 100, 4);
                return (
                  <div key={`${point.projectId}-${point.timestamp}`} className="group flex-1">
                    <div
                      className="relative flex h-full w-full items-end justify-center rounded-2xl bg-gradient-to-t from-indigo-500 via-indigo-400 to-indigo-300 shadow-lg transition group-hover:translate-y-1 group-hover:shadow-xl dark:from-indigo-400 dark:via-indigo-300 dark:to-indigo-200"
                      style={{ height: `${heightPercent}%` }}
                    >
                      <div className="absolute bottom-full mb-2 hidden w-32 rounded-xl bg-slate-900 px-3 py-2 text-center text-xs text-white shadow-xl group-hover:block">
                        <div className="font-semibold">{formatCurrency(point.amount)}</div>
                        <div className="text-slate-300">{point.projectId}</div>
                      </div>
                    </div>
                    <div className="mt-2 text-center text-[10px] uppercase tracking-wide text-slate-500">
                      {point.index + 1}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

InvestmentChart.propTypes = {
  events: PropTypes.arrayOf(PropTypes.object).isRequired,
};

export default InvestmentChart;
