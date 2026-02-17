import React, { useCallback, useEffect, useMemo, useState } from "react";
import EventFeed from "../components/EventFeed.jsx";
import ProjectTable from "../components/ProjectTable.jsx";
import InvestmentChart from "../components/InvestmentChart.jsx";
import useEventStream from "../hooks/useEventStream.js";
import { getProjects } from "../services/api.js";

const LiveDemo = () => {
  const { events, connected } = useEventStream();
  const [projects, setProjects] = useState([]);
  const [offline, setOffline] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const totalRaised = useMemo(
    () => projects.reduce((sum, project) => sum + (project.raised || 0), 0),
    [projects],
  );

  const fetchProjects = useCallback(async () => {
    try {
      const data = await getProjects();
      setProjects(data);
      setOffline(false);
      setError(null);
      setLastUpdated(new Date());
    } catch (err) {
      setOffline(true);
      setError(err.message || "Unable to fetch projects from backend.");
    }
  }, []);

  useEffect(() => {
    fetchProjects();
    const timer = setInterval(fetchProjects, 8000);
    return () => clearInterval(timer);
  }, [fetchProjects]);

  useEffect(() => {
    if (events.length === 0) return;
    const { type } = events[0];
    if (type === "project_created" || type === "investment_made") {
      fetchProjects();
    }
  }, [events, fetchProjects]);

  return (
    <div className="space-y-8">
      <header className="rounded-3xl bg-gradient-to-r from-indigo-500 via-sky-500 to-blue-500 p-8 text-white shadow-xl">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-semibold leading-tight md:text-4xl">Autonomous Funding Loop</h1>
            <p className="mt-2 text-sm text-indigo-100/80">
              Watch the Founder and Investor agents create ventures and deploy capital in real-time.
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 px-5 py-3 text-sm shadow-inner">
            <div className="text-xs uppercase text-indigo-200/90">Total raised (all projects)</div>
            <div className="text-2xl font-semibold">${totalRaised.toLocaleString()}</div>
          </div>
        </div>
      </header>
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-4 text-sm text-red-700 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-200">
          {error}
        </div>
      )}
      <section className="grid gap-6 lg:grid-cols-[380px,1fr,340px] xl:grid-cols-[420px,1fr,360px]">
        <EventFeed events={events} connected={connected} />
        <ProjectTable projects={projects} offline={offline} lastUpdated={lastUpdated} />
        <InvestmentChart events={events} />
      </section>
    </div>
  );
};

export default LiveDemo;
